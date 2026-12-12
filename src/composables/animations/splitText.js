/**
 * Word splitting for large headings.
 *
 * The text is never duplicated and never leaves the document: the heading is
 * rebuilt as `<span class="ms-word"><span class="ms-word__i">word</span></span>`
 * with the original whitespace kept as text nodes between the words. So:
 *   - the words are in the HTML from the first paint (search engines and
 *     no-JS readers see the full heading),
 *   - selecting and copying returns the sentence exactly as written, because
 *     the spans add no characters,
 *   - screen readers read one continuous string, because nothing is hidden or
 *     duplicated,
 *   - Arabic shaping survives, because a word is never broken in the middle.
 *
 * Only plain-text headings are split. A heading that already contains markup is
 * returned untouched, so this can never corrupt an icon or a link.
 */

const WORD = 'ms-word'
const INNER = 'ms-word__i'

export function splitWords(el) {
  if (!el) return []

  // Already split (the reveal system can run twice on one page: once when the
  // shell mounts, once when a lazy route resolves). Hand back the words that
  // are already there instead of returning nothing and leaving them hidden.
  const existing = el.querySelectorAll(`.${INNER}`)
  if (existing.length && el.querySelectorAll(`.${WORD}`).length === existing.length) {
    return Array.from(existing)
  }

  // Plain text only: every child must be a text node.
  const children = Array.from(el.childNodes)
  const isPlain = children.length > 0 && children.every((node) => node.nodeType === Node.TEXT_NODE)
  if (!isPlain) return []

  const text = el.textContent
  if (!text || !text.trim()) return []

  const fragment = document.createDocumentFragment()
  const spans = []

  // Splitting on the whitespace keeps it, so line breaking stays identical.
  for (const token of text.split(/(\s+)/)) {
    if (!token) continue

    if (/^\s+$/.test(token)) {
      fragment.appendChild(document.createTextNode(token))
      continue
    }

    const outer = document.createElement('span')
    outer.className = WORD

    const inner = document.createElement('span')
    inner.className = INNER
    inner.textContent = token

    outer.appendChild(inner)
    fragment.appendChild(outer)
    spans.push(inner)
  }

  el.textContent = ''
  el.appendChild(fragment)
  return spans
}

/** Put the heading back the way it was (used when motion is switched off). */
export function restoreWords(el) {
  if (!el) return
  el.textContent = el.textContent
}
