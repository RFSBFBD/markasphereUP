/**
 * The public site's scroll reveal system.
 *
 * One controller drives every reveal, so the rhythm is identical on every
 * page and lives in one file instead of inside each component. Components
 * only carry a class:
 *
 *   .reveal           the element arrives once, when it reaches the viewport
 *   .reveal--stagger  its direct children arrive in sequence
 *   [data-hero-item]  hero entrance, played once on load, never on scroll
 *
 * Timing sits inside the identity guide's bands: 12–24px of travel, 300–700ms,
 * ease-out, small stagger. No pinning, no scroll-jacking, no parallax.
 *
 * With `prefers-reduced-motion: reduce` nothing animates and the content is
 * simply visible: index.html only adds `html.ms-motion` when motion is
 * allowed, and that class is the only thing that hides a reveal before it
 * plays. If this module never runs, the class is dropped again after a few
 * seconds and the content shows itself.
 */
import gsap from 'gsap'
import ScrollTrigger from 'gsap/ScrollTrigger'
import { splitWords } from '@/composables/animations/splitText'

gsap.registerPlugin(ScrollTrigger)

export const REVEAL = {
  travel: 20,
  travelTight: 12,
  duration: 0.52,
  durationTight: 0.44,
  stagger: 0.06,
  staggerTight: 0.04,
  heroTravel: 24,
  heroDuration: 0.6,
  heroStagger: 0.08,
  /* Word reveal: 8-14px, 300-450ms, 20-30ms apart, ease-out. No blur, no rotate. */
  wordTravel: 12,
  wordDuration: 0.38,
  wordStagger: 0.024,
  ease: 'power2.out',
  /** Reveal starts when the element's top reaches 92% of the viewport. */
  start: 'top 92%'
}

let media = null

/**
 * Hide-then-reveal one element the first time it scrolls into view.
 * `fromTo` is deliberate: the CSS already sets opacity 0, and `fromTo` does
 * not read that value back as the animation target.
 */
function revealElement(el, { travel = REVEAL.travel, duration = REVEAL.duration } = {}) {
  gsap.fromTo(
    el,
    { y: travel, opacity: 0 },
    {
      y: 0,
      opacity: 1,
      duration,
      ease: REVEAL.ease,
      overwrite: 'auto',
      scrollTrigger: {
        trigger: el,
        start: REVEAL.start,
        once: true
      }
    }
  )
}

/** Same, for a group whose children arrive one after another. */
function revealChildren(parent, { travel = REVEAL.travelTight, duration = REVEAL.durationTight, stagger = REVEAL.stagger } = {}) {
  const children = Array.from(parent.children)
  if (!children.length) return

  gsap.fromTo(
    children,
    { y: travel, opacity: 0 },
    {
      y: 0,
      opacity: 1,
      duration,
      stagger,
      ease: REVEAL.ease,
      overwrite: 'auto',
      scrollTrigger: {
        trigger: parent,
        start: REVEAL.start,
        once: true
      }
    }
  )
}

/** One heading, word by word. Returns the words so a caller can time them. */
function animateWords(words, vars = {}) {
  if (!words.length) return null

  // will-change is set for the length of the animation only.
  words.forEach((word) => {
    word.style.willChange = 'transform, opacity'
  })

  return gsap.fromTo(
    words,
    { y: vars.travel ?? REVEAL.wordTravel, opacity: 0 },
    {
      y: 0,
      opacity: 1,
      duration: vars.duration ?? REVEAL.wordDuration,
      stagger: vars.stagger ?? REVEAL.wordStagger,
      ease: REVEAL.ease,
      delay: vars.delay ?? 0,
      overwrite: 'auto',
      ...(vars.scrollTrigger ? { scrollTrigger: vars.scrollTrigger } : {}),
      onComplete: () => {
        words.forEach((word) => {
          word.style.willChange = ''
        })
      }
    }
  )
}

/**
 * Start the reveal system for one page.
 * @param {Element} scope - container to scan; the page's <main> by default.
 * @returns {gsap.MatchMedia|null}
 */
export function initReveals(scope) {
  destroyReveals()

  const root = scope || document.querySelector('main') || document.body
  if (!root) return null

  media = gsap.matchMedia()

  // Motion allowed: hide, then reveal on scroll.
  media.add('(prefers-reduced-motion: no-preference)', () => {
    /* Headings that reveal word by word. Splitting happens here, so with
       reduced motion the heading is never touched at all. */
    const wordsByHeading = new Map()
    root.querySelectorAll('[data-split]').forEach((heading) => {
      const words = splitWords(heading)
      if (words.length) wordsByHeading.set(heading, words)
    })

    root.querySelectorAll('.reveal').forEach((el) => {
      // A single element inside a staggered group is handled by the group.
      if (el.closest('.reveal--stagger')) return
      // A block that holds a word-by-word heading is not faded as a block.
      if (el.querySelector('[data-split]')) return
      revealElement(el)
    })

    root.querySelectorAll('.reveal--stagger').forEach((group) => {
      const children = Array.from(group.children).filter((child) => !child.querySelector('[data-split]'))
      if (!children.length) return
      gsap.fromTo(
        children,
        { y: REVEAL.travelTight, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: REVEAL.durationTight,
          stagger: REVEAL.stagger,
          ease: REVEAL.ease,
          overwrite: 'auto',
          scrollTrigger: { trigger: group, start: REVEAL.start, once: true }
        }
      )
    })

    /* Section headings: words arrive as they reach the viewport. */
    wordsByHeading.forEach((words, heading) => {
      if (heading.hasAttribute('data-hero-item')) return
      animateWords(words, {
        scrollTrigger: { trigger: heading, start: REVEAL.start, once: true }
      })
    })

    /* Hero: one quiet entrance. The title arrives word by word, the rest as
       blocks, on the same timeline so the order reads naturally. */
    const heroItems = Array.from(root.querySelectorAll('[data-hero-item]'))
    if (heroItems.length) {
      const timeline = gsap.timeline({ delay: 0.05 })
      let at = 0

      heroItems.forEach((item) => {
        const words = wordsByHeading.get(item)
        if (words && words.length) {
          // The heading element itself is only a wrapper here: the words carry
          // the motion, so the wrapper must not stay hidden by the motion gate.
          gsap.set(item, { opacity: 1 })
          // Added straight to the timeline: a paused tween would never play.
          words.forEach((word) => {
            word.style.willChange = 'transform, opacity'
          })
          timeline.fromTo(
            words,
            { y: REVEAL.wordTravel, opacity: 0 },
            {
              y: 0,
              opacity: 1,
              duration: REVEAL.wordDuration,
              stagger: REVEAL.wordStagger,
              ease: REVEAL.ease,
              onComplete: () => {
                words.forEach((word) => {
                  word.style.willChange = ''
                })
              }
            },
            at
          )
          at += Math.min(REVEAL.wordDuration + words.length * REVEAL.wordStagger, 0.5) * 0.6
          return
        }

        timeline.fromTo(
          item,
          { y: REVEAL.heroTravel, opacity: 0 },
          { y: 0, opacity: 1, duration: REVEAL.heroDuration, ease: REVEAL.ease },
          at
        )
        at += 0.18
      })
    }
  })

  // Motion refused: the class that hides reveals is never added, so the
  // content is visible from the first paint. Nothing to animate.
  window.__msMotionReady = true
  ScrollTrigger.refresh()

  // Web fonts change the height of everything above the fold.
  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(() => ScrollTrigger.refresh())
  }

  return media
}

/** Kill every trigger and inline style this controller created. */
export function destroyReveals() {
  if (media) {
    media.revert()
    media = null
  }
}

/** Re-measure after a layout change (language switch, images loading). */
export function refreshReveals() {
  ScrollTrigger.refresh()
}
