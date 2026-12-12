/**
 * MarkaSphere — visual compositions generator.
 *
 * The site's decorative images are drawn, not photographed: seven abstract
 * compositions built from the identity palette and the same hairline/grid
 * language the layout uses. Nothing here imitates a real project, a real
 * person or a stock photograph.
 *
 * Every colour is read from `src/styles/tokens/_colors.scss`, so the artwork
 * can never drift from the design tokens. Run `npm run visuals` after a token
 * change and commit the regenerated files in `public/visuals/`.
 *
 * Each composition carries one idea:
 *   1. hero-orbit        the brand's orbit — one accent arc leaving a calm field
 *   2. svc-identity      the seal — nested marks narrowing to one solid form
 *   3. svc-profile       the dossier — a cascade of sheets, the front one filled
 *   4. svc-web           the frame — a viewport divided on the layout grid
 *   5. svc-mobile        the device — one column held between two margins
 *   6. work-structure    the structure — modular blocks on a 100px grid
 *   7. insights-signal   the signal — a rising series, one bar in accent
 */
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import { dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..')
const tokensSource = readFileSync(resolve(root, 'src/styles/tokens/_colors.scss'), 'utf8')

/** Read one palette value out of the token file. */
function token(name) {
  const match = tokensSource.match(new RegExp(`--${name}:\\s*(#[0-9a-fA-F]{6})`))
  if (!match) throw new Error(`Colour token not found in _colors.scss: --${name}`)
  return match[1].toLowerCase()
}

const C = {
  midnight: token('ms-midnight'),
  ivory: token('ms-ivory'),
  ink: token('ms-ink'),
  accent: token('ms-accent'),
  silver: token('ms-silver')
}

const out = resolve(root, 'public/visuals')
mkdirSync(out, { recursive: true })

/** Round coordinates so the output stays short. */
const n = (value) => Number(value.toFixed(2))

/** A line of the shared hairline grid. */
const vline = (x, height, opacity, color = C.ink) =>
  `<path d="M${n(x)} 0V${n(height)}" stroke="${color}" stroke-opacity="${opacity}"/>`

const hline = (y, width, opacity, color = C.ink) =>
  `<path d="M0 ${n(y)}H${n(width)}" stroke="${color}" stroke-opacity="${opacity}"/>`

const svg = (width, height, body) =>
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}" width="${width}" height="${height}" fill="none">${body}</svg>\n`

const files = {}

/* ------------------------------------------------------------------ */
/* 1. hero-orbit — 1600×900                                            */
/* ------------------------------------------------------------------ */
{
  const W = 1600
  const H = 900
  const cx = 800
  const cy = 400
  const rings = [150, 250, 350, 450]
  const arcs = rings
    .map((r, i) => `<circle cx="${cx}" cy="${cy}" r="${r}" stroke="${C.ivory}" stroke-opacity="${(0.16 - i * 0.03).toFixed(2)}"/>`)
    .join('')
  // One accent arc, from -35° to +45°, on the third ring.
  const r = 350
  const a0 = (-35 * Math.PI) / 180
  const a1 = (45 * Math.PI) / 180
  const arc =
    `M${n(cx + r * Math.cos(a0))} ${n(cy + r * Math.sin(a0))}` +
    `A${r} ${r} 0 0 1 ${n(cx + r * Math.cos(a1))} ${n(cy + r * Math.sin(a1))}`
  const dot = `<circle cx="${n(cx + r * Math.cos(a1))}" cy="${n(cy + r * Math.sin(a1))}" r="4.5" fill="${C.accent}"/>`
  const grid = [200, 400, 600, 800, 1000, 1200, 1400].map((x) => vline(x, H, 0.05, C.ivory)).join('')
  const rule = hline(772, W, 0.1, C.ivory)
  // Transparent background: the composition sits on the hero's own midnight
  // gradient, and on the 404 panel's midnight surface.
  files['hero-orbit.svg'] = svg(
    W,
    H,
    grid +
      arcs +
      `<path d="${arc}" stroke="${C.accent}" stroke-opacity="0.65" stroke-width="2"/>` +
      dot +
      rule
  )
}

/* ------------------------------------------------------------------ */
/* 2. svc-identity — 800×500                                           */
/* ------------------------------------------------------------------ */
{
  const W = 800
  const H = 500
  const cx = 400
  const cy = 250
  const diamonds = [230, 320, 410]
    .map(
      (size, i) =>
        `<rect x="${n(cx - size / 2)}" y="${n(cy - size / 2)}" width="${size}" height="${size}" stroke="${C.ink}" stroke-opacity="${(0.16 - i * 0.045).toFixed(3)}" transform="rotate(45 ${cx} ${cy})"/>`
    )
    .join('')
  const solid = `<rect x="${cx - 31}" y="${cy - 31}" width="62" height="62" fill="${C.midnight}" transform="rotate(45 ${cx} ${cy})"/>`
  const ring = `<circle cx="${cx}" cy="${cy}" r="78" stroke="${C.accent}" stroke-opacity="0.7" stroke-width="1.5"/>`
  files['svc-identity.svg'] = svg(W, H, `<rect width="${W}" height="${H}" fill="${C.ivory}"/>` + diamonds + ring + solid)
}

/* ------------------------------------------------------------------ */
/* 3. svc-profile — 800×500                                            */
/* ------------------------------------------------------------------ */
{
  const W = 800
  const H = 500
  const sheet = (x, y, attrs) => `<rect x="${x}" y="${y}" width="230" height="300" rx="8" ${attrs}/>`
  const back = sheet(170, 105, `fill="${C.ivory}" stroke="${C.ink}" stroke-opacity="0.12"`)
  const mid = sheet(235, 80, `fill="#ffffff" stroke="${C.ink}" stroke-opacity="0.14"`)
  const front = sheet(300, 55, `fill="${C.midnight}"`)
  // Content rules on the filled sheet.
  const rules = [0, 1, 2, 3]
    .map((i) => `<path d="M330 ${110 + i * 26}H${i === 3 ? 420 : 500}" stroke="${C.ivory}" stroke-opacity="0.45"/>`)
    .join('')
  const block = `<rect x="330" y="230" width="70" height="70" fill="${C.ivory}" fill-opacity="0.12"/>`
  const accent = `<rect x="300" y="55" width="4" height="300" fill="${C.accent}"/>`
  files['svc-profile.svg'] = svg(W, H, `<rect width="${W}" height="${H}" fill="${C.ivory}"/>` + back + mid + front + rules + block + accent)
}

/* ------------------------------------------------------------------ */
/* 4. svc-web — 800×500                                                */
/* ------------------------------------------------------------------ */
{
  const W = 800
  const H = 500
  const frame = `<rect x="110" y="75" width="580" height="350" rx="12" fill="#ffffff" stroke="${C.ink}" stroke-opacity="0.16"/>`
  const bar = `<path d="M110 123H690" stroke="${C.ink}" stroke-opacity="0.12"/>`
  const dots = [140, 158, 176]
    .map((x) => `<circle cx="${x}" cy="99" r="3.5" fill="${C.ink}" fill-opacity="0.22"/>`)
    .join('')
  const columns = [255, 400, 545]
    .map((x) => `<path d="M${x} 123V425" stroke="${C.ink}" stroke-opacity="0.07"/>`)
    .join('')
  const hero = `<rect x="140" y="155" width="190" height="120" fill="${C.midnight}"/>`
  const accent = `<rect x="140" y="295" width="190" height="3" fill="${C.accent}"/>`
  const text = [0, 1, 2]
    .map((i) => `<path d="M140 ${322 + i * 20}H${i === 2 ? 250 : 320}" stroke="${C.ink}" stroke-opacity="0.14"/>`)
    .join('')
  const right = `<rect x="430" y="155" width="230" height="180" stroke="${C.ink}" stroke-opacity="0.12"/>`
  files['svc-web.svg'] = svg(W, H, `<rect width="${W}" height="${H}" fill="${C.ivory}"/>` + frame + bar + dots + columns + hero + accent + text + right)
}

/* ------------------------------------------------------------------ */
/* 5. svc-mobile — 800×500                                             */
/* ------------------------------------------------------------------ */
{
  const W = 800
  const H = 500
  const margins = `<path d="M250 60V440M550 60V440" stroke="${C.ink}" stroke-opacity="0.07"/>`
  const device = `<rect x="300" y="60" width="200" height="380" rx="30" fill="#ffffff" stroke="${C.ink}" stroke-opacity="0.18"/>`
  const notch = `<rect x="370" y="80" width="60" height="7" rx="3.5" fill="${C.ink}" fill-opacity="0.16"/>`
  const screen = `<rect x="325" y="110" width="150" height="150" fill="${C.midnight}"/>`
  const rules = [0, 1, 2]
    .map((i) => `<path d="M325 ${285 + i * 22}H${i === 2 ? 410 : 475}" stroke="${C.ink}" stroke-opacity="0.14"/>`)
    .join('')
  const dot = `<circle cx="400" cy="390" r="5" fill="${C.accent}"/>`
  const bar = `<rect x="325" y="240" width="150" height="2" fill="${C.accent}"/>`
  files['svc-mobile.svg'] = svg(W, H, `<rect width="${W}" height="${H}" fill="${C.ivory}"/>` + margins + device + notch + screen + bar + rules + dot)
}

/* ------------------------------------------------------------------ */
/* 6. work-structure — 1600×300                                        */
/* ------------------------------------------------------------------ */
{
  const W = 1600
  const H = 300
  const grid = [100, 200, 300, 400, 500, 600, 700, 800, 900, 1000, 1100, 1200, 1300, 1400, 1500]
    .map((x) => vline(x, H, 0.05))
    .join('')
  const block = (x, y, w, h, attrs) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" ${attrs}/>`
  const outline = `stroke="${C.ink}" stroke-opacity="0.16"`
  const faint = `stroke="${C.ink}" stroke-opacity="0.09"`
  const body =
    block(100, 40, 220, 220, outline) +
    block(340, 40, 180, 100, `fill="${C.midnight}"`) +
    block(340, 160, 180, 100, `stroke="${C.accent}" stroke-opacity="0.55"`) +
    block(540, 40, 300, 220, faint) +
    block(860, 40, 140, 100, outline) +
    block(860, 160, 140, 100, `fill="${C.ink}" fill-opacity="0.06"`) +
    block(1020, 40, 260, 220, `stroke="${C.ink}" stroke-opacity="0.12"`) +
    block(1300, 40, 200, 100, `fill="${C.midnight}" fill-opacity="0.9"`) +
    block(1300, 160, 200, 100, outline)
  files['work-structure.svg'] = svg(W, H, `<rect width="${W}" height="${H}" fill="${C.ivory}"/>` + grid + body + hline(280, W, 0.08))
}

/* ------------------------------------------------------------------ */
/* 7. insights-signal — 1600×300                                       */
/* ------------------------------------------------------------------ */
{
  const W = 1600
  const H = 300
  const base = 262
  const bars = []
  for (let i = 0; i < 14; i += 1) {
    const height = 26 + i * 15 + (i % 3) * 5
    const x = 120 + i * 100
    const fill = i === 13 ? C.accent : i === 9 ? C.midnight : C.ink
    const opacity = i === 13 || i === 9 ? 1 : 0.1
    bars.push(`<rect x="${x}" y="${n(base - height)}" width="26" height="${n(height)}" fill="${fill}" fill-opacity="${opacity}"/>`)
  }
  const guides = hline(80, W, 0.06) + hline(170, W, 0.06)
  const baseline = hline(base, W, 0.14)
  const tip = `<circle cx="${120 + 13 * 100 + 13}" cy="${n(base - (26 + 13 * 15 + (13 % 3) * 5) - 12)}" r="4" fill="${C.accent}"/>`
  files['insights-signal.svg'] = svg(W, H, `<rect width="${W}" height="${H}" fill="${C.ivory}"/>` + guides + bars.join('') + baseline + tip)
}

/* ------------------------------------------------------------------ */
/* Write                                                                */
/* ------------------------------------------------------------------ */
let total = 0
for (const [name, content] of Object.entries(files)) {
  writeFileSync(resolve(out, name), content)
  total += Buffer.byteLength(content)
  console.log(`${name.padEnd(22)} ${String(Buffer.byteLength(content)).padStart(5)} B`)
}
console.log(`\n${Object.keys(files).length} compositions · ${total} B total`)
