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
 *   7. insight-decision  the decision — many marks, one filled
 *   8. insight-check     the check — a list narrowing to one verdict
 *   9. insight-fork      the fork — one start, two directions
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
  const diamonds = [280, 380, 480]
    .map(
      (size, i) =>
        `<rect x="${n(cx - size / 2)}" y="${n(cy - size / 2)}" width="${size}" height="${size}" stroke="${C.ink}" stroke-opacity="${(0.16 - i * 0.045).toFixed(3)}" transform="rotate(45 ${cx} ${cy})"/>`
    )
    .join('')
  const solid = `<rect x="${cx - 60}" y="${cy - 60}" width="120" height="120" fill="${C.midnight}" transform="rotate(45 ${cx} ${cy})"/>`
  const ring = `<circle cx="${cx}" cy="${cy}" r="106" stroke="${C.accent}" stroke-opacity="0.75" stroke-width="1.5"/>`
  files['svc-identity.svg'] = svg(W, H, `<rect width="${W}" height="${H}" fill="${C.ivory}"/>` + diamonds + ring + solid)
}

/* ------------------------------------------------------------------ */
/* 3. svc-profile — 800×500                                            */
/* ------------------------------------------------------------------ */
{
  const W = 800
  const H = 500
  const sheet = (x, y, attrs) => `<rect x="${x}" y="${y}" width="300" height="400" rx="10" ${attrs}/>`
  const back = sheet(140, 70, `fill="${C.ivory}" stroke="${C.ink}" stroke-opacity="0.12"`)
  const mid = sheet(215, 50, `fill="#ffffff" stroke="${C.ink}" stroke-opacity="0.14"`)
  const front = sheet(290, 30, `fill="${C.midnight}"`)
  // Content rules on the filled sheet.
  const rules = [0, 1, 2, 3, 4]
    .map((i) => `<path d="M330 ${96 + i * 30}H${i === 4 ? 450 : 540}" stroke="${C.ivory}" stroke-opacity="0.45"/>`)
    .join('')
  const block = `<rect x="330" y="280" width="110" height="110" fill="${C.ivory}" fill-opacity="0.1"/>`
  const accent = `<rect x="290" y="30" width="5" height="400" fill="${C.accent}"/>`
  files['svc-profile.svg'] = svg(W, H, `<rect width="${W}" height="${H}" fill="${C.ivory}"/>` + back + mid + front + rules + block + accent)
}

/* ------------------------------------------------------------------ */
/* 4. svc-web — 800×500                                                */
/* ------------------------------------------------------------------ */
{
  const W = 800
  const H = 500
  const frame = `<rect x="56" y="46" width="688" height="408" rx="14" fill="#ffffff" stroke="${C.ink}" stroke-opacity="0.16"/>`
  const bar = `<path d="M56 104H744" stroke="${C.ink}" stroke-opacity="0.12"/>`
  const dots = [88, 108, 128]
    .map((x) => `<circle cx="${x}" cy="76" r="4" fill="${C.ink}" fill-opacity="0.22"/>`)
    .join('')
  const columns = [300, 452, 604]
    .map((x) => `<path d="M${x} 104V454" stroke="${C.ink}" stroke-opacity="0.07"/>`)
    .join('')
  const hero = `<rect x="88" y="134" width="196" height="180" fill="${C.midnight}"/>`
  const accent = `<rect x="88" y="326" width="196" height="4" fill="${C.accent}"/>`
  const text = [0, 1, 2]
    .map((i) => `<path d="M88 ${362 + i * 24}H${i === 2 ? 220 : 268}" stroke="${C.ink}" stroke-opacity="0.16"/>`)
    .join('')
  const right = `<rect x="340" y="134" width="372" height="278" stroke="${C.ink}" stroke-opacity="0.12"/>`
  files['svc-web.svg'] = svg(W, H, `<rect width="${W}" height="${H}" fill="${C.ivory}"/>` + frame + bar + dots + columns + hero + accent + text + right)
}

/* ------------------------------------------------------------------ */
/* 5. svc-mobile — 800×500                                             */
/* ------------------------------------------------------------------ */
{
  const W = 800
  const H = 500
  const margins = `<path d="M180 0V500M620 0V500" stroke="${C.ink}" stroke-opacity="0.07"/>`
  const device = `<rect x="272" y="66" width="256" height="500" rx="38" fill="#ffffff" stroke="${C.ink}" stroke-opacity="0.18"/>`
  const notch = `<rect x="368" y="88" width="64" height="8" rx="4" fill="${C.ink}" fill-opacity="0.16"/>`
  const screen = `<rect x="300" y="124" width="200" height="210" fill="${C.midnight}"/>`
  const rules = [0, 1, 2]
    .map((i) => `<path d="M300 ${372 + i * 26}H${i === 2 ? 400 : 470}" stroke="${C.ink}" stroke-opacity="0.16"/>`)
    .join('')
  const dot = `<circle cx="400" cy="486" r="6" fill="${C.accent}"/>`
  const bar = `<rect x="300" y="344" width="200" height="3" fill="${C.accent}"/>`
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
/* 7. insight-decision — 800×500                                       */
/* A full field of options with one chosen: the frame is the argument. */
/* ------------------------------------------------------------------ */
{
  const W = 800
  const H = 500
  const cell = 150
  const gap = 16
  const x0 = 76
  const y0 = 9
  const cells = []
  for (let row = 0; row < 3; row += 1) {
    for (let col = 0; col < 4; col += 1) {
      const x = x0 + col * (cell + gap)
      const y = y0 + row * (cell + gap)
      const chosen = row === 1 && col === 1
      const marked = row === 2 && col === 2
      const attrs = chosen
        ? `fill="${C.midnight}"`
        : marked
          ? `fill="none" stroke="${C.accent}" stroke-opacity="0.7"`
          : `fill="none" stroke="${C.ink}" stroke-opacity="0.13"`
      cells.push(`<rect x="${x}" y="${y}" width="${cell}" height="${cell}" ${attrs}/>`)
    }
  }
  // The chosen cell is underlined: the decision is the only marked element.
  const underline = `<rect x="${x0 + cell + gap}" y="${y0 + 2 * (cell + gap) - 3}" width="${cell}" height="3" fill="${C.accent}"/>`
  files['insight-decision.svg'] = svg(W, H, `<rect width="${W}" height="${H}" fill="${C.ivory}"/>` + cells.join('') + underline)
}

/* ------------------------------------------------------------------ */
/* 8. insight-check — 800×500                                          */
/* A solid standard, and a list measured against it.                   */
/* ------------------------------------------------------------------ */
{
  const W = 800
  const H = 500
  const band = `<rect width="${W}" height="180" fill="${C.midnight}"/>`
  const rules = [0, 1, 2]
    .map((i) => {
      const widths = [430, 300, 366]
      return `<rect x="64" y="${64 + i * 38}" width="${widths[i]}" height="12" fill="${C.ivory}" fill-opacity="${i === 0 ? 0.55 : 0.3}"/>`
    })
    .join('')
  const mark = `<rect x="700" y="64" width="36" height="36" fill="${C.accent}"/>`
  const rows = []
  for (let i = 0; i < 3; i += 1) {
    const y = 246 + i * 62
    const last = i === 2
    rows.push(
      `<rect x="64" y="${y}" width="16" height="16" fill="${last ? C.accent : C.ink}" fill-opacity="${last ? 1 : 0.2}"/>` +
        `<rect x="104" y="${y + 3}" width="${[360, 280, 320][i]}" height="10" fill="${last ? C.accent : C.ink}" fill-opacity="${last ? 0.75 : 0.14}"/>`
    )
  }
  const axis = `<path d="M64 216H736" stroke="${C.ink}" stroke-opacity="0.1"/>`
  files['insight-check.svg'] = svg(W, H, `<rect width="${W}" height="${H}" fill="${C.ivory}"/>` + band + rules + mark + axis + rows.join(''))
}

/* ------------------------------------------------------------------ */
/* 9. insight-fork — 800×500                                           */
/* One solid origin, two directions.                                   */
/* ------------------------------------------------------------------ */
{
  const W = 800
  const H = 500
  const wedge = `<path d="M0 78L430 250L0 422Z" fill="${C.midnight}"/>`
  const up = `<path d="M430 250C566 250 622 166 752 166" stroke="${C.accent}" stroke-opacity="0.85" stroke-width="2"/>`
  const down = `<path d="M430 250C566 250 622 342 752 342" stroke="${C.ink}" stroke-opacity="0.34" stroke-width="1.5"/>`
  const endA = `<rect x="750" y="155" width="20" height="20" fill="${C.midnight}"/>`
  const endB = `<rect x="750" y="331" width="20" height="20" fill="none" stroke="${C.ink}" stroke-opacity="0.4"/>`
  const vertex = `<circle cx="430" cy="250" r="5" fill="${C.ivory}"/>`
  files['insight-fork.svg'] = svg(W, H, `<rect width="${W}" height="${H}" fill="${C.ivory}"/>` + wedge + up + down + endA + endB + vertex)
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
