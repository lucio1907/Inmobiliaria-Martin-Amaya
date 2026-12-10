# Feature: minimal-redesign
Objective: full visual redesign of the site (public + admin) — minimalist, new palette, new animations. No behavior/data changes.
Branch: `feat/minimal-redesign` · Delivery: ask-on-risk · Test runner: none (no test suite); checks = `npm run lint` + `npm run build`.

## Specs
- S1 — User request (verbatim): "necesito que analices todo el proyecto y le implementemos un rediseño completo mas minimalista y con otros colores y animaciones".
- S2 — Palette (user choice, verbatim): "Claro cálido + verde (Recomendado)" — "Fondo off-white #FAFAF7, texto casi negro #111, acento verde oliva/salvia profundo. Editorial, mucho aire, transmite confianza y naturaleza."
- S3 — Scope: every page and component under `src/app` and `src/components` (public site and admin). Remove the old dark/gold/glassmorphism language (glows, mesh gradients, heavy blur, 2.5rem radii, `font-black` uppercase tracking everywhere).
- S4 — Design tokens live only in `src/app/globals.css` (`@theme`); components use semantic tokens (`canvas`, `surface`, `muted`, `line`, `ink`, `ink-soft`, `ink-faint`, `accent`, `accent-strong`, `accent-soft`, `danger`) instead of raw `slate-*` / hex / rgba colors.
- S5 — New animations: restrained, editorial motion (fade-rise reveals, masked text reveals, image curtain reveals, hover underline/scale), with `prefers-reduced-motion` respected.
- S6 — No functional regressions: data fetching, forms, auth, routing, Cloudinary, Firestore logic and all user-facing copy stay as they are (assumption: Spanish UI copy is kept; only styling/markup changes).

## Tasks
| ID | Specs | Route | Status | Commit |
|----|-------|-------|--------|--------|
| T1 | S2 S4 S5 | inline — foundation: tokens, fonts, motion primitives, layout shell (NavigationWrapper, Navbar, Logo, Footer, useScroll offset) | pending | — |
| T2 | S3 S5 S6 | delegated (parallel unit A) — home: page.tsx, SearchHero, Services, AboutUs, ContactSection, ContactForm | pending | — |
| T3 | S3 S5 S6 | delegated (parallel unit B) — catalog/detail: propiedades/page, propiedades/[slug]/page, PropertyCard, BentoGallery, SkeletonLoader, ui/Skeleton | pending | — |
| T4 | S3 S5 S6 | delegated (parallel unit C) — admin: admin/* pages + layout, components/admin/*, PropertyForm | pending | — |
| T5 | S1–S6 | inline — seam check (lint + build), grep for leftover legacy tokens | pending | — |

Route evidence: T2–T4 are independent units with disjoint edit surfaces, each ~500–900 changed lines → Writer trigger (a) parallelism. T1 must land first (shared tokens).

## Log
- L1 (2026-12-10) User request: "necesito que analices todo el proyecto y le implementemos un rediseño completo mas minimalista y con otros colores y animaciones"
- L2 (2026-12-10) User chose palette "Claro cálido + verde (Recomendado)".
- L3 Analysis: current look is dark slate-950 + champagne gold #c5a059, glassmorphism, colors hardcoded per component (28 files). Plan: semantic tokens first, then migrate components.
