# Feature: tests-and-ci
Objective: unit test suite for the web app, CI on pull requests, then PR feature → development and development → main.
Branch: `feat/minimal-redesign` (all session work) · Delivery: user-requested single PR to `development`, then `development` → `main` · Test runner: Vitest + Testing Library (jsdom).

## Specs
- S1 — User request (verbatim): "necesito que generes todos los tests unitarios de la web y que no pasen con datos hardcodeados o datos de prueba, sino que con criterio para no tener problemas mas adelante"
  - Interpretation: tests assert behavioral rules through public interfaces (rendered UI, exported functions), with typed factories for inputs; no assertions that merely echo fixture constants; no snapshot tests.
- S2 — User request (verbatim): "tambien necesito que configures ci cd en el repositorio para los PRs"
  - CD already exists: Vercel GitHub integration (vercel[bot] deployments: Preview per PR, Production on main). CI to add: GitHub Actions on pull_request to `development` and `main` running lint, typecheck and unit tests. Production build stays validated by the Vercel check (it has the Firebase env; CI has no secrets).
- S3 — User request (verbatim): "una vez que tengas todo hace PR a development de todos estos cambios para luego abrir otro a main ya con todos los cambios realizados"
- S4 — No behavior changes to the app except extracting pure logic for testability (assumption: slug generation and detail specs move to `src/lib` unchanged in behavior).

## Tasks
| ID | Specs | Route | Status | Commit |
|----|-------|-------|--------|--------|
| T1 | S1 S4 | inline — test infra (vitest config, setup, factories, scripts), extract pure helpers | done | 0865a65, cc93851 |
| T2 | S1 | delegated (parallel unit A) — lib + server actions tests (Firestore/Cloudinary/next-cache mocked at module boundary) | done | 828e8fd |
| T3 | S1 | delegated (parallel unit B) — component tests (Select, PropertyForm, SearchHero, PropertyCard, ContactForm, Navbar, Logo/SettingsProvider, admin modals) | done | f440031 |
| T4 | S2 | inline — GitHub Actions CI workflow | done | 656853c |
| T5 | S1–S3 | inline — full verification, PR to development, PR development → main | in progress (RDD consent pending) | — |

Route evidence: T2 and T3 are independent units with disjoint edit surfaces (tests under different folders), each several hundred lines → Writer trigger (a) parallelism. T1 lands first (shared config/factories).

## Log
- L1 (2026-12-10) User request: "necesito que generes todos los tests unitarios de la web y que no pasen con datos hardcodeados o datos de prueba, sino que con criterio para no tener problemas mas adelante, tambien necesito que configures ci cd en el repositorio para los PRs, una vez que tengas todo hace PR a development de todos estos cambios para luego abrir otro a main ya con todos los cambios realizados"
- L2 Findings: no test runner installed; `development` == `main`; branch is 25 commits ahead; Vercel handles deployments; firebase-admin throws without credentials (CI cannot build without secrets); ContactForm submit is simulated (no real delivery) — tests document current behavior, flagged to user.
- L3 T1: @types/node bumped ^20→^22 to match Node 22 runtime (Vitest 5 peer). slugify extracted to src/lib/slug.ts and fixed to fold accents (old algorithm: 'Departamento céntrico en Ñuñoa' → 'departamento-cntrico-en-uoa', RED proven); manual slugs also sanitized on submit. buildPropertySpecs extracted to src/lib/property-specs.ts.
- L4 T4: CI uses actions/checkout@v7 + actions/setup-node@v7 (latest, verified inputs), Node from .nvmrc (22); lint, typecheck, test on PR/push to development and main. Build left to Vercel preview check.
- L5 Bugs found by tests and fixed (RED→GREEN): one property without createdAt emptied the whole listing (5d21371, shared src/lib/dates.ts toIsoDate, also used by admin edit page); editing wrote id + createdAt back to Firestore (257e6cd, stripped in form state and in updateProperty); a11y: admin form labels linked, icon-only buttons named (5059c16).
- L6 Open product decision for user: deleteProperty deletes the Firestore doc even if Cloudinary image deletion fails (orphaned images).
- L7 Verification: clean-worktree CI simulation (npm ci, lint, typecheck, 221 tests) passed without secrets; production build green. RDD assess: high (ci.yml shell + item 5), review_due; START returned consent/v3 envelope → relayed to user.
- L8 Independent verifier: no blockers (CI, deps, data writes, settings flow PASS; clean install without secrets OK). Advisories fixed RED→GREEN: unchanged slug on edit is kept as-is (published URLs keep working); symbols-only slug falls back to title. Suite: 223 tests. Remaining advisory (accepted): CI concurrency also cancels superseded push runs on development/main.
