/**
 * Demo content, so a fresh install has something to look at.
 *
 * Everything here is marked as demo in its own text. It is not the real
 * portfolio: real projects have no images or dates in the content files yet,
 * and nothing here invents them.
 *
 *   node src/cli/seed.js
 *
 * Safe to run twice: it skips rows whose slug already exists.
 */
import { pool, query } from '../db.js'

const projects = [
  {
    slug: 'demo-visual-identity',
    title_ar: 'هوية بصرية (نموذج تجريبي)',
    title_en: 'Visual identity (demo)',
    excerpt_ar: 'نموذج تجريبي لمشروع هوية: ألوان، خطوط، وشعار.',
    excerpt_en: 'A demo identity project: colour, type and a mark.',
    content_ar: 'ده محتوى تجريبي بيتحط في الداتابيز أول مرة عشان تشوف الداشبورد شغالة. امسحه وأضف مشاريعك الحقيقية.',
    content_en: 'Demo content seeded on first run so the dashboard has something to show. Replace it with real projects.',
    category: 'branding',
    client: 'نموذج',
    featured: true,
    published: true,
    display_order: 1,
    services: ['الهوية البصرية', 'دليل العلامة']
  },
  {
    slug: 'demo-web-design',
    title_ar: 'تصميم موقع (نموذج تجريبي)',
    title_en: 'Website design (demo)',
    excerpt_ar: 'نموذج تجريبي لواجهة موقع: صفحات، حركة، وتجربة استخدام.',
    excerpt_en: 'A demo site build: pages, motion and usability.',
    content_ar: 'محتوى تجريبي. استبدله بمشروع حقيقي من الداشبورد.',
    content_en: 'Demo content. Replace it from the dashboard.',
    category: 'web',
    client: 'نموذج',
    featured: true,
    published: true,
    display_order: 2,
    services: ['تصميم واجهات', 'تطوير']
  },
  {
    slug: 'demo-campaign',
    title_ar: 'حملة تسويقية (نموذج تجريبي)',
    title_en: 'Marketing campaign (demo)',
    excerpt_ar: 'نموذج تجريبي لحملة: رسالة، محتوى، وقياس.',
    excerpt_en: 'A demo campaign: message, content and measurement.',
    content_ar: 'محتوى تجريبي. استبدله بحملة حقيقية من الداشبورد.',
    content_en: 'Demo content. Replace it from the dashboard.',
    category: 'marketing',
    client: 'نموذج',
    featured: false,
    published: true,
    display_order: 3,
    services: ['استراتيجية', 'محتوى']
  }
]

const posts = [
  {
    slug: 'demo-post-identity',
    title_ar: 'إزاي تبني هوية بصرية تعيش (نموذج)',
    title_en: 'How to build an identity that lasts (demo)',
    excerpt_ar: 'مقال تجريبي عن أساسيات الهوية البصرية.',
    excerpt_en: 'A demo article about the basics of visual identity.',
    content_ar: 'ده مقال تجريبي بيتحط أول مرة عشان تشوف المدونة شغالة. اكتب مقالاتك الحقيقية من الداشبورد.',
    content_en: 'Demo article seeded on first run. Write real articles from the dashboard.',
    category: 'branding',
    featured: true,
    published: true,
    display_order: 1
  },
  {
    slug: 'demo-post-design',
    title_ar: 'التصميم اللي بيتباع (نموذج)',
    title_en: 'Design that sells (demo)',
    excerpt_ar: 'مقال تجريبي عن الفرق بين الشكل والنتيجة.',
    excerpt_en: 'A demo article on the difference between looks and results.',
    content_ar: 'محتوى تجريبي. استبدله بمقال حقيقي.',
    content_en: 'Demo content. Replace it with a real article.',
    category: 'design',
    featured: false,
    published: true,
    display_order: 2
  },
  {
    slug: 'demo-post-marketing',
    title_ar: 'خطة تسويق في صفحة واحدة (نموذج)',
    title_en: 'A marketing plan on one page (demo)',
    excerpt_ar: 'مقال تجريبي عن ترتيب أولويات التسويق.',
    excerpt_en: 'A demo article on prioritising marketing work.',
    content_ar: 'محتوى تجريبي. استبدله بمقال حقيقي.',
    content_en: 'Demo content. Replace it with a real article.',
    category: 'marketing',
    featured: false,
    published: true,
    display_order: 3
  }
]

let inserted = 0
for (const project of projects) {
  const { rowCount } = await query(
    `insert into projects (slug, title_ar, title_en, excerpt_ar, excerpt_en, content_ar, content_en,
                           category, client, featured, published, display_order, services)
     values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13)
     on conflict (slug) do nothing`,
    [project.slug, project.title_ar, project.title_en, project.excerpt_ar, project.excerpt_en,
      project.content_ar, project.content_en, project.category, project.client, project.featured,
      project.published, project.display_order, JSON.stringify(project.services)]
  )
  inserted += rowCount
}

for (const post of posts) {
  const { rowCount } = await query(
    `insert into posts (slug, title_ar, title_en, excerpt_ar, excerpt_en, content_ar, content_en,
                        category, featured, published, display_order, published_at)
     values ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11, now())
     on conflict (slug) do nothing`,
    [post.slug, post.title_ar, post.title_en, post.excerpt_ar, post.excerpt_en, post.content_ar,
      post.content_en, post.category, post.featured, post.published, post.display_order]
  )
  inserted += rowCount
}

const { rows: settings } = await query('select count(*)::int as n from site_settings')
if (settings[0].n === 0) {
  await query(
    `insert into site_settings (site_name_ar, site_name_en, email, description_ar, description_en)
     values ($1,$2,$3,$4,$5)`,
    ['ماركا سفير', 'MarkaSphere', 'markasphere@gmail.com',
      'استوديو هوية وتصميم.', 'A brand and design studio.']
  )
}

console.log(`seed done: ${inserted} new rows (existing slugs were skipped)`)
await pool.end()
