import { computed } from 'vue'
import { useI18n } from 'vue-i18n'

/**
 * Reads a localized list from the `home` namespace.
 * Handles both plain string arrays (marquee, sectors) and
 * arrays of objects (process steps, questions, work items...).
 */
export function useHomeList(key) {
  const { tm, rt } = useI18n()

  return computed(() => {
    const list = tm(key)
    if (!Array.isArray(list)) return []

    return list.map((entry) => {
      if (typeof entry === 'string') return rt(entry)
      if (typeof entry === 'number') return String(entry)

      const resolved = {}
      for (const field of Object.keys(entry)) {
        resolved[field] = rt(entry[field])
      }
      return resolved
    })
  })
}
