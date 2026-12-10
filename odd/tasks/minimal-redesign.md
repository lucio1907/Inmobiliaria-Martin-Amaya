# Feature: minimal-redesign
Objective: full visual redesign of the site (public + admin) — minimalist, new palette, new animations. No behavior/data changes.
Branch: `feat/minimal-redesign` · Delivery: ask-on-risk · Test runner: none (no test suite); checks = `npm run lint` + `npm run build`.

## Specs
- S1 — User request (verbatim): "necesito que analices todo el proyecto y le implementemos un rediseño completo mas minimalista y con otros colores y animaciones".
- S2 — Palette (user choice, verbatim): "Claro cálido + verde (Recomendado)" — "Fondo off-white #FAFAF7, texto casi negro #111, acento verde oliva/salvia profundo. Editorial, mucho aire, transmite confianza y naturaleza."
- S2b — Brand colors (user, 2026-12-10, verbatim): "los colores que usa son estos, quiero que se lo apliques a la pagina" (banner: navy #021525, gold #c6a065, white #f8faff). Application chosen: "Claro + bandas marino (Recomendado)" — light canvas, navy text, hero/CTA/footer as navy bands with gold. Supersedes the olive accent of S2.
- S3 — Scope: every page and component under `src/app` and `src/components` (public site and admin). Remove the old dark/gold/glassmorphism language (glows, mesh gradients, heavy blur, 2.5rem radii, `font-black` uppercase tracking everywhere).
- S4 — Design tokens live only in `src/app/globals.css` (`@theme`); components use semantic tokens (`canvas`, `surface`, `muted`, `line`, `ink`, `ink-soft`, `ink-faint`, `accent`, `accent-strong`, `accent-soft`, `danger`) instead of raw `slate-*` / hex / rgba colors.
- S5 — New animations: restrained, editorial motion (fade-rise reveals, masked text reveals, image curtain reveals, hover underline/scale), with `prefers-reduced-motion` respected.
- S6 — No functional regressions: data fetching, forms, auth, routing, Cloudinary, Firestore logic and all user-facing copy stay as they are (assumption: Spanish UI copy is kept; only styling/markup changes).

## Tasks
| ID | Specs | Route | Status | Commit |
|----|-------|-------|--------|--------|
| T1 | S2 S4 S5 | inline — foundation: tokens, fonts, motion primitives, layout shell (NavigationWrapper, Navbar, Logo, Footer, useScroll offset) | done (tsc, eslint, build green) | 8d7e56c |
| T2 | S3 S5 S6 | delegated (parallel unit A) — home: page.tsx, SearchHero, Services, AboutUs, ContactSection, ContactForm | done | 361354b |
| T3 | S3 S5 S6 | delegated (parallel unit B) — catalog/detail: propiedades/page, propiedades/[slug]/page, PropertyCard, BentoGallery, SkeletonLoader, ui/Skeleton | done | b36b9d1 |
| T4 | S3 S5 S6 | delegated (parallel unit C) — admin: admin/* pages + layout, components/admin/*, PropertyForm | done | b3ae99e |
| T5 | S1–S6 | inline — seam check (lint + build), grep for leftover legacy tokens | done (tsc ok, eslint 12 errors = baseline main 12, build ok, legacy grep 0) | — |

Route evidence: T2–T4 are independent units with disjoint edit surfaces, each ~500–900 changed lines → Writer trigger (a) parallelism. T1 must land first (shared tokens).

| T6 | S2 | inline — brand logo rebuilt as SVG mark + Bebas Neue wordmark (user supplied logo) | done | 308c447 |
| T7 | S2b | inline — brand navy+gold tokens, navy bands (hero, CTA, footer), Logo tone prop, btn-gold | done | (next commit) |

## Log
- L1 (2026-12-10) User request: "necesito que analices todo el proyecto y le implementemos un rediseño completo mas minimalista y con otros colores y animaciones"
- L2 (2026-12-10) User chose palette "Claro cálido + verde (Recomendado)".
- L3 Analysis: current look is dark slate-950 + champagne gold #c5a059, glassmorphism, colors hardcoded per component (28 files). Plan: semantic tokens first, then migrate components.
- L4 T1 done (8d7e56c): tokens in globals.css (canvas/surface/muted/line/ink/accent olive #435a3a), Inter + Instrument Serif via next/font, ScrollReveal + TextReveal + ImageReveal, MotionConfig reducedMotion=user, navbar h-20 → useScroll headerOffset 80. Gotcha: Tailwind v4 cannot @apply a custom class from @layer components → btn variants share one grouped selector. T2–T4 launched as parallel writers.
- L5 (2026-12-10) User: "este es el logo de la inmobiliaria" (amayalogo.png, white text on transparent, built for dark bg). Rebuilt as LogoMark SVG (currentColor, olive) + Bebas Neue wordmark; variants horizontal/stacked; stroke-draw animation in navbar and login.
- L6 Seam check: tsc ok; eslint 12 errors all pre-existing (baseline main also 12; warnings 10→4); build ok. Open follow-ups for user: AboutUs fallback summary renders literal <strong> markup (pre-existing); pre-existing lint `any` errors.
- L7 (2026-12-10) User: "los colores que usa son estos, quiero que se lo apliques a la pagina"; chose "Claro + bandas marino (Recomendado)". Gold #c6a065 is 2.3:1 on canvas (fails AA) → text accent on light uses deep gold #8a6a32 (4.8:1); brand gold only on navy (7.6:1); ink-faint raised to #6b7380 (4.6:1). Checks: tsc ok, eslint 12 errors = baseline, build ok, visual check of hero and footer in Chrome.
