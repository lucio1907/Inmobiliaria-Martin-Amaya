# Feature: site-polish
Objective: brand logo motion and CTA logo, copy cleanup (premium, window title), footer social links.
Branches (local only, from `development`): `style/brand-logo-motion` (PR A), `style/copy-cleanup` (PR B), `feat/footer-socials` (PR C) · Delivery: one PR per branch, user-requested split · Test runner: Vitest + Testing Library (jsdom).

## Specs
- S1 — "en la seccion de nosotros la animacion quiero que sea un poco mas lenta asi se puede apreciar bien el logo dibujandose"
  - Correction (L4): "con la animacion de que se dibukje el logo me referia a la animacion del cuadro que sea un ppco mas lenta, no la animcaion del logo, la velocidad de la animacion del logo estaba bien"
- S2 — "en el CTA que dice buscas vender o alquilar arriba del boton de contactar ahora ponele el logo"
- S3 — "a los textos que dicen premium sacales el premium siento que no quedan muy bien"
- S4 — "no pongas en la ventana propiedades de lujo, ponele propiedades solo o alguna otra cosa"
- S5 — "en el footer si hay alguna red social que no esta cargada desde el admin elimina el icono"
  - Assumption: a profile counts as not loaded when it is empty or only the network's home page (the old defaults, e.g. `https://tiktok.com`), since that link leads to no profile.
- S6 — "al icono de tiktok ponele el de tiktok no el icono de musica"
- S7 — "por cada feature nueva agrega un test que pase con criterio y no hardcodeado"
- S8 — "Dividi todo lo que te estoy pidiendo en tareas y prs para estar mas organizados"

## Tasks
| ID | Specs | PR | Route | Status | Commit |
|----|-------|----|-------|--------|--------|
| T1 | S1 S7 | A | inline | done (redone after L4) | e5b09f9 |
| T2 | S2 S7 | A | inline | done | e9a0b50 |
| T3 | S3 S7 | B | inline | done (code); stored admin summary still says premium | 5303d05 |
| T4 | S4 S7 | B | inline | done | ff51da9 |
| T5 | S5 S7 | C | inline | done | abbbad1 |
| T6 | S6 S7 | C | inline | done | abbbad1 |

## Log
- L1 (2026-12-11) — User request: "necesito ajustar unas cosas, lo primero en la seccion de nosotros la animacion quiero que sea un poco mas lenta asi se puede apreciar bien el logo dibujandose, en el CTA que dice buscas vender o alquilar arriba del boton de contactar ahora ponele el logo, a los textos que dicen premium sacales el premium siento que no quedan muy bien y por ultimo no pongas en la ventana propiedades de lujo, ponele propiedades solo o alguna otra cosa, por cada feature nueva agrega un test que pase con criterio y no hardcodeado. Tambien en el footer si hay alguna red social que no esta cargada desde el admin elimina el icono y al icono de tiktok ponele el de tiktok no el icono de musica. Dividi todo lo que te estoy pidiendo en tareas y prs para estar mas organizados"
- L2 — Branch policy (2026-12-11): only `main` and `development` live on the remote; feature branches stay local. How the PRs get opened is pending a user decision.
- L3 — Route: all tasks inline (small, understood units; no writer trigger).
- L4 (2026-12-11) — User correction: "con la animacion de que se dibukje el logo me referia a la animacion del cuadro que sea un ppco mas lenta, no la animcaion del logo, la velocidad de la animacion del logo estaba bien". T1 redone: LogoMark untouched, ImageReveal gets a duration prop and the about box opens at 1.75x the default curtain duration.
- L5 — Branches are stacked to avoid conflicts (T2 moved the CTA copy that T3 edits): development ← style/brand-logo-motion (T1, T2) ← style/copy-cleanup (T3, T4) ← feat/footer-socials (T5, T6).
- L6 — Evidence: full suite 272 passed, tsc and eslint clean. Local server: tab title "J. Martin Amaya | Inmobiliaria", no social icons rendered because Firestore stores bare home pages (e.g. https://facebook.com). The about summary stored in Firestore still contains "premium"; it has to be edited from the admin (Configuraciones → Sobre Nosotros).
- Next: user decides how to open the PRs given the local-only branch policy.
