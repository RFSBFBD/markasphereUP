/**
 * Home page feeds.
 *
 * The two card sections on the home page (selected work, insights) read from
 * the database so a project or article added in the dashboard shows up without
 * a deploy. They keep the copy from the content file as the fallback: if the
 * database is empty, unreachable, or still being set up, the page shows exactly
 * what it showed before. Nothing on the home page can break because a query
 * failed.
 *
 * Order of work items: the projects marked `featured` in the dashboard, and if
 * none is marked, the three newest published ones. Posts have no featured flag,
 * so they are the three newest published articles.
 */
import { ref, computed, onMounted } from 'vue'
import { useI18n } from 'vue-i18n'
import { supabase } from '@/lib/supabase'
import { useHomeList } from '@/composables/home/useHomeList'

const LIMIT = 3

/** Category slugs the dashboard writes, with a label per language. */
const CATEGORY_LABELS = {
  'visual-identity': { ar: 'الهوية البصرية', en: 'Visual identity' },
  'brand-strategy': { ar: 'استراتيجية العلامة', en: 'Brand strategy' },
  'digital-marketing': { ar: 'التسويق الرقمي', en: 'Digital marketing' },
  'web-development': { ar: 'تصميم وتطوير المواقع', en: 'Web design & development' },
  'content-creation': { ar: 'المحتوى', en: 'Content' },
  'ui-ux-design': { ar: 'تجربة المستخدم', en: 'UI/UX design' }
}

function categoryLabel(value, locale) {
  if (!value) return ''
  const entry = CATEGORY_LABELS[value]
  if (entry) return locale === 'en' ? entry.en : entry.ar
  // Unknown slug: show it as it was written rather than inventing a label.
  return String(value).replace(/-/g, ' ')
}

/** Pick the field for the current language, falling back to the other one. */
function pick(row, field, locale) {
  const primary = locale === 'en' ? row[`${field}_en`] : row[`${field}_ar`]
  const secondary = locale === 'en' ? row[`${field}_ar`] : row[`${field}_en`]
  return (primary || secondary || '').trim()
}

async function fetchProjects() {
  const base = () =>
    supabase
      .from('projects')
      .select('id, slug, title_ar, title_en, excerpt_ar, excerpt_en, category, featured')
      .eq('published', true)
      .is('deleted_at', null)

  // Featured first; if the dashboard has marked none, the newest three.
  const featured = await base().eq('featured', true).order('display_order', { ascending: true }).limit(LIMIT)
  if (featured.error) throw featured.error
  if (featured.data?.length) return featured.data

  const latest = await base().order('created_at', { ascending: false }).limit(LIMIT)
  if (latest.error) throw latest.error
  return latest.data || []
}

async function fetchPosts() {
  const { data, error } = await supabase
    .from('posts')
    .select('id, slug, title_ar, title_en')
    .eq('published', true)
    .order('created_at', { ascending: false })
    .limit(LIMIT)
  if (error) throw error
  return data || []
}

/** Selected work: dashboard projects, or the content file's list. */
export function useHomeWork() {
  const { locale } = useI18n()
  const fallback = useHomeList('home.work.items')
  const rows = ref([])

  onMounted(async () => {
    try {
      const data = await fetchProjects()
      rows.value = data.map((row) => ({
        category: categoryLabel(row.category, locale.value),
        title: pick(row, 'title', locale.value),
        text: pick(row, 'excerpt', locale.value),
        to: `/portfolio/${row.slug}`
      }))
    } catch {
      // Keep the content file's list.
      rows.value = []
    }
  })

  return computed(() => (rows.value.length ? rows.value : fallback.value))
}

/** Insights: the newest published articles, or the content file's list. */
export function useHomeArticles() {
  const { locale } = useI18n()
  const fallback = useHomeList('home.insights.items')
  const rows = ref([])

  onMounted(async () => {
    try {
      const data = await fetchPosts()
      rows.value = data.map((row) => ({
        title: pick(row, 'title', locale.value),
        to: `/blog/${row.slug}`
      }))
    } catch {
      rows.value = []
    }
  })

  return computed(() => (rows.value.length ? rows.value : fallback.value))
}
