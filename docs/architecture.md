# MarkaSphere — Architecture

## Overview

```
markasphare/
├── src/               # Frontend (Vue 3 + Vite) — live website
├── shared/            # Shared types, constants, helpers (future)
├── docs/              # Architecture documentation
├── public/            # Static assets (favicon)
├── dist/              # Frontend build output
├── index.html         # Frontend entry
├── vite.config.js     # Frontend Vite config
└── package.json       # Frontend dependencies
```

## Frontend (`src/`)

The production website. Built with:
- **Vue 3** (Composition API, `<script setup>`)
- **Vue Router 4** (8 routes: home, about, services, portfolio, case study, blog, contact, 404)
- **Pinia** (state management)
- **vue-i18n** (Arabic/English bilingual, RTL-first)
- **GSAP** (animations — scroll reveal, hover, slider, stagger)
- **SASS/SCSS** (design tokens, component styles)

### Directory structure

```
src/
├── components/
│   ├── base/            # Base UI (BaseSection, BaseHeading, BaseSubtitle)
│   ├── blog/            # BlogCard
│   ├── layout/          # MainLayout, Header, Footer, MobileMenu, WhatsAppFAB
│   ├── portfolio/       # PortfolioCard, PremiumCaseStudy
│   ├── sections/        # Page sections (Hero, Portfolio, Services, etc.)
│   ├── shared/          # Shared cards (ServiceCard, TestimonialCard)
│   └── team/            # TeamCard
├── composables/
│   ├── animations/      # GSAP-driven motion system
│   ├── services/        # Business logic (PortfolioSlider, WhatsApp, image)
│   └── utils/           # Utilities (direction, cursor, header)
├── constants/           # Site-wide constants
├── data/                # Static content (projects, articles, team, partners)
│   ├── portfolio/
│   ├── projects/        # 14 project case studies
│   └── site/
├── locales/             # i18n JSON files (ar, en)
├── router/              # Vue Router configuration
├── styles/              # SCSS/CSS (tokens, base, components, sections, layout)
├── views/               # 8 route-level views
├── App.vue
├── main.js
└── i18n.js
```

## Dashboard (`src/dashboard/`)

The admin panel is a part of the same application, not a second build. It lives
under `src/dashboard/` and is served at `/dashboard` with its login at `/login`.

- Same Vue app, same router, same Supabase client as the public site
- Reached only through the router guard, which asks the database `is_admin()`
  before the dashboard shell is created (`docs/security-hardening.md`)
- Modules: projects, posts, team, media library, inbox, settings
- The old standalone `dashboard/` app was removed: nothing built or served it,
  and a second copy of the admin panel is a second place to leave a door open

## Shared (`shared/`)

Future home for cross-project sharing:

| Directory     | Purpose                          |
|---------------|----------------------------------|
| `types/`      | Shared TypeScript interfaces     |
| `validators/` | Shared validation logic          |
| `constants/`  | Shared constants (API URLs, etc.)|
| `services/`   | Shared services (Supabase, etc.) |
| `helpers/`    | Shared utility functions         |

## Key architectural decisions

1. **One build** — the public site and the dashboard ship together, so a change to the design tokens or the guard can never leave one of them behind.
2. **No Laravel** — Laravel backend was fully removed. The frontend had zero runtime dependency on it. Supabase will serve as the backend in the next phase.
3. **Interaction isolation** — Desktop and touch pointer events are split in `PortfolioSlider.js` using `(pointer: coarse)` media query.
4. **Performance-sensitive animations** — GSAP handles all animations; `will-change: transform` and composited-only properties are used throughout.
5. **Bilingual RTL-first** — Arabic is the default locale. Direction and language are stored in `localStorage` and set before page render to prevent FOUC.
