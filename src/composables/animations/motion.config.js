export const MOTION = {
  /* Durations sit inside the identity guide's band (300–700ms). */
  hero: 0.6,
  card: 0.5,
  button: 0.34,
  hover: 0.2,
  section: 0.55,
  fast: 0.34,
  normal: 0.5,
  slow: 0.6,
  stagger: 0.06,
  staggerTight: 0.04,
  staggerWide: 0.08,
  /* Travel sits inside the guide's band (12–24px). */
  yDistance: 20,
  ease: {
    primary: 'power2.out',
    strong: 'power3.out',
    inOut: 'power2.inOut'
  }
}

export const DEVICE = {
  mobile: 640,
  tablet: 1024,
  hover: 768
}

export const isMobile = () => window.innerWidth <= DEVICE.mobile
export const isTablet = () => window.innerWidth <= DEVICE.tablet
export const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches
export const isTouch = () => 'ontouchstart' in window
/* Small screens keep most of the travel: below ~15px a reveal stops reading
   as movement and just looks like a flicker. */
export const mobileScale = (val) => (isMobile() ? val * 0.75 : isTablet() ? val * 0.85 : val)
