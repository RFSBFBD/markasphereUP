/**
 * Authorisation.
 *
 * This file is the replacement for the database policies: it is the one place
 * that decides who may read what and who may write. It is small on purpose —
 * two rules, no exceptions:
 *
 *   1. A visitor may read published rows, and nothing else.
 *   2. Only a signed-in admin may write, and only through these routes.
 *
 * The database itself is never reachable from a browser, so there is no second
 * path that could skip this check.
 */

/** Attach the session (or null) to every request. */
export function attachSession(readSession) {
  return async function (request) {
    const id = request.cookies?.ms_session
    request.session = id ? await readSession(id) : null
  }
}

/** Reject anything that is not a signed-in admin. */
export async function requireAdmin(request, reply) {
  if (!request.session) {
    return reply.code(401).send({ error: 'مطلوب تسجيل الدخول' })
  }
  if (!request.session.is_admin) {
    return reply.code(403).send({ error: 'الحساب مش مصرّح له' })
  }
}

/** The columns a client is allowed to set, per table. Never trust the body. */
export const WRITABLE = {
  projects: [
    'slug', 'title_ar', 'title_en', 'excerpt_ar', 'excerpt_en', 'content_ar', 'content_en',
    'category', 'client', 'cover_image', 'gallery', 'services', 'featured', 'published',
    'display_order', 'seo_title', 'seo_description', 'deleted_at'
  ],
  posts: [
    'slug', 'title_ar', 'title_en', 'excerpt_ar', 'excerpt_en', 'content_ar', 'content_en',
    'category', 'cover_image', 'gallery', 'featured', 'published', 'display_order',
    'published_at', 'deleted_at'
  ],
  team_members: [
    'name_ar', 'name_en', 'position_ar', 'position_en', 'bio_ar', 'bio_en', 'photo',
    'linkedin', 'email', 'published', 'display_order'
  ],
  site_settings: [
    'site_name_ar', 'site_name_en', 'logo_url', 'description_ar', 'description_en',
    'email', 'phone', 'whatsapp', 'address_ar', 'address_en', 'social_links'
  ]
}

/** Keep only known columns, and drop undefined values. */
export function pick(table, body) {
  const allowed = WRITABLE[table] || []
  const out = {}
  for (const key of allowed) {
    if (Object.prototype.hasOwnProperty.call(body || {}, key)) out[key] = body[key]
  }
  return out
}
