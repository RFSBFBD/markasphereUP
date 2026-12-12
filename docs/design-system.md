# MarkaSphere — Design System

The single reference for colour, type, spacing, motion and components on the public
site. Every value below comes from **«MarkaSphere — Color and Typography Guide v1.1»**
(the DOCX the client supplied). If a value is not in that guide, it is marked
*derived* and says what it is derived from.

Tokens live in `src/styles/tokens/`. Components read tokens only — no raw hex, no
raw pixel value inside a component. The UI primitives live in
`src/styles/components/_ui.scss` and are wrapped by components in
`src/components/base/`.

---

## 1. Colour

Source: `src/styles/tokens/_colors.scss` → `--ms-*`.

| Token | Value | Role in the guide |
| --- | --- | --- |
| `--ms-midnight` | `#111827` | Executive Midnight — hero, executive surfaces |
| `--ms-ivory` | `#F5F6F7` | Soft Ivory — main background |
| `--ms-ink` | `#1C1E22` | Charcoal Ink — main typography |
| `--ms-accent` | `#5B6CFF` | Steel Blue Accent — limited emphasis (~5% of the composition) |
| `--ms-action` | `#4C5CE0` | Action Blue — buttons with white text, links on light surfaces |
| `--ms-silver` | `#D6D9DF` | Muted Silver — borders and dividers |
| `--ms-slate` | `#2A3441` | Deep Slate — secondary dark surface |

Derived surfaces (tints of the palette, no new hues):

| Token | Value | Derivation |
| --- | --- | --- |
| `--ms-surface` | `#FFFFFF` | White card face |
| `--ms-surface-glass` | `rgba(255,255,255,0.75)` | The guide's standard card fill |
| `--ms-dark-card` | `#1A2433` | The guide's dark card |
| `--ms-hover-ink` | `rgba(17,24,39,0.04)` | The guide's secondary-button hover |
| `--ms-accent-tint` | `rgba(91,108,255,0.12)` | Accent wash for selection and badges |
| `--ms-text-muted` | `rgba(28,30,34,0.72)` | Charcoal Ink at reduced emphasis |
| `--ms-text-faint` | `rgba(28,30,34,0.52)` | Charcoal Ink at lower emphasis (indices, meta) |
| `--ms-text-on-dark` | `#F5F6F7` | Soft Ivory on dark surfaces |
| `--ms-border-on-dark` | `rgba(245,246,247,0.14)` | Divider on dark surfaces |

**Contrast (from the guide):** ink on ivory `15.43:1` · midnight on ivory `16.39:1` ·
white on action `5.36:1` · action on ivory `4.96:1`. Accent `#5B6CFF` is **not**
approved for body text or small white-text buttons (`4.17:1` / `3.86:1`), so it is
used only for dots, separators and small marks.

**Proportions (guide):** 60% ivory / white space · 20% midnight · 10% ink ·
5% deep slate · 5% blue accents.

---

## 2. Typography

Source: `src/styles/tokens/_typography.scss` → `--font-*`, `--fs-*`, `--lh-*`.

| Role | Family | Weight |
| --- | --- | --- |
| Short Arabic headings | Noto Kufi Arabic | 500 / 600 |
| Long Arabic headings, subtitles | Noto Sans Arabic | 500 / 600 |
| Arabic paragraphs | Noto Sans Arabic | 400 |
| Arabic buttons and menus | Noto Sans Arabic | 500 |
| English headings | Geist | 600 |
| English subtitles | Geist | 500 / 600 |
| English paragraphs | Geist | 400 |
| English buttons and menus | Geist | 500 |

Sizes, Arabic first / English second, as in the guide's site table:

| Token | AR | EN | Line height AR / EN |
| --- | --- | --- | --- |
| `--fs-h1` | 40px (28px mobile) | 44px (32px mobile) | 1.5 / 1.2 |
| `--fs-h2` | 24px | 24px | 1.5 / 1.3 |
| `--fs-body` | 18px | 16px | 1.8 / 1.6 |
| `--fs-btn` | 16px | 16px | 1.5 / 1.4 |

`--fs-display` (hero headline) is **one documented step above H1**: 40→72px (AR),
44→80px (EN), line height 1.35 AR / 1.08 EN. The guide sets the sizes as "a starting
point to be reviewed at real size", and the hero is the one place on the site that
carries a display treatment. Nothing else uses it.

Paragraph rhythm is `--paragraph-gap: 12px`, as the guide specifies.

### Font files

`src/assets/fonts/*.woff2` — eight files, 253,840 bytes total. Each face is subset
with `pyftsubset --layout-features='*'` so Arabic shaping, ligatures and mark
positioning survive, and every face declares a `unicode-range`: Arabic faces carry
the Arabic blocks, Geist carries Latin. A page therefore downloads only the script it
shows. Noto Kufi Arabic 800/900 and the Canela Trial file were removed — neither is in
the guide.

---

## 3. Spacing

Source: `src/styles/tokens/_spacing.scss`.

One scale: `--ms-space-1` 4 · `-2` 8 · `-3` 12 · `-4` 16 · `-5` 24 · `-6` 32 ·
`-7` 48 · `-8` 64 · `-9` 96 · `-10` 128.

Layout tokens built on it: `--ms-section-y`, `--ms-section-y-tight`,
`--ms-section-head-gap`, `--ms-gap-grid`, `--ms-gap-columns`, `--ms-card-pad`,
`--container-width` (1280px), `--container-padding`, `--ms-header-height` (72px).

---

## 4. Radius, shadow, motion

| Token | Value | Source |
| --- | --- | --- |
| `--ms-radius-card` | 24px | guide |
| `--ms-radius-btn` | 14px | guide |
| `--ms-shadow-soft` | `0 4px 20px rgba(17,24,39,0.04)` | guide |
| `--ms-shadow-depth` | `0 12px 40px rgba(17,24,39,0.08)` | guide |
| `--ms-dur-hover` | 200ms | derived — the guide forbids fast animation |
| `--ms-dur-state` | 320ms | derived |
| `--ms-dur-reveal` | 600ms | derived |
| `--ms-ease` | `cubic-bezier(0.22,1,0.36,1)` | ease-out family |
| `--ms-reveal-shift` | 16px | reveal travel |
| `--ms-reveal-stagger` | 60ms | per-child delay |

Hover travel on buttons and cards is 1–2px. There is no parallax and no looping
animation except the running line, which takes 64s for a full pass and pauses on
hover. `prefers-reduced-motion: reduce` removes reveals, the running line and every
transition.

---

## 5. Components

Wrappers in `src/components/base/`, styles in `src/styles/components/_ui.scss`.

| Component | Class | States |
| --- | --- | --- |
| `BaseButton` | `.ms-btn` + `.ms-btn--{primary,ghost,accent,on-dark,on-dark-outline}` | hover, focus-visible, active, disabled, block, small |
| `BaseCard` | `.ms-card` + `.ms-card--hover`, `.ms-card--flush` | hover, focus-within |
| `SectionHeading` | `.section-heading` | title + optional `aside` slot |
| `BaseBadge` | `.ms-badge` + `--accent`, `--on-dark` | static |

Also in the primitive layer: `.ms-eyebrow` (+ `__dot`, `--on-dark`), `.ms-h2`
(+ `--kufi`, `--on-dark`), `.ms-h3`, `.ms-body` (+ `--muted`, `--small`),
`.ms-link` (+ `--on-dark`), `.ms-index`, `.ms-section` (+ `--tight`), `.ms-rule`,
`.ms-marquee` (+ `__track`, `__item`, `__sep`).

Every interactive element has a visible `:focus-visible` ring built from
`--focus-ring` (ivory inner, action-blue outer). The questions block uses native
`<details>/<summary>`, so it is keyboard-operable without script.

There is no `Stat` component yet: the homepage copy carries no metrics, and the
client's rule is that no copy is written for them. The metric strip in the content
file belongs to the About page ("شريط المؤشرات ومنطقة الرسالة"), so `BaseStat` ships
with that page.

---

## 6. Rules from the guide, applied

Forbidden and enforced here: many gradients, dense accent use, heavy borders,
exaggerated shadows, high saturation, fast animation, excessive glassmorphism.
Required and applied: large whitespace, clear contrast, strong typography, calm
motion, editorial layouts.

Only two gradients exist: the executive hero gradient on the hero, and the editorial
white→ivory gradient token, which the homepage does not use.

---

## 7. Motion

One controller, `src/composables/animations/reveal.js`, drives every reveal on
the public site, so the rhythm cannot drift between sections. Components carry
a class and nothing else:

| Hook | Meaning |
| --- | --- |
| `.reveal` | arrives once when it reaches the viewport |
| `.reveal--stagger` | its direct children arrive in sequence |
| `[data-hero-item]` | hero entrance, once on load, never on scroll |

Values: 20px travel (12px inside staggered groups), 420–520ms, `power2.out`,
60ms stagger, start at 92% of the viewport. `gsap.matchMedia()` gates the whole
thing; under `prefers-reduced-motion: reduce` nothing animates and the content
is visible from the first paint. `index.html` adds `html.ms-motion` before paint
only when motion is allowed, and drops it again if the app never boots, so a
reveal can never leave content hidden.

### Word reveal

Large headings reveal word by word: the hero H1 and every section heading
(`[data-split]`). The heading is rebuilt as word spans by
`src/composables/animations/splitText.js`, with the original whitespace kept
as text nodes, so the words are in the HTML from the first paint, selection
and copy return the sentence exactly, and a screen reader reads one continuous
string. Words travel 12px, run 380ms, sit 24ms apart and ease out; no blur, no
rotation. `will-change` is set for the length of the animation and cleared on
completion. Only plain-text headings are split, and paragraphs are never split.
With reduced motion the heading is not split at all.

There is no pinning, no scroll-jacking and no parallax. The three rails
(partners, testimonials, portfolio slider) use ScrollTrigger for their
in-view gating, so the site has a single motion system.

`MOTION` in `src/composables/animations/motion.config.js` carries the same
bands for the older pages that still call the helpers directly.

## 8. Visual compositions

Nine abstract compositions live in `public/visuals/` and are generated from
`src/styles/tokens/_colors.scss` by `scripts/generate-visuals.mjs`
(`npm run visuals`): the hero orbit, four service marks (identity, profile,
web, mobile), the work plate, and three article marks (decision, check, fork).
Every card in the services and insights grids carries its own composition.

They are drawings, not photographs: no stock imagery, and nothing that could be
mistaken for a real project. Each composition carries one idea and uses only
the guide's palette plus hairlines. The work plate keeps the artwork's own 16:3
ratio so it is never cropped.
