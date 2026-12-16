/**
 * Every HTTP route the site and the dashboard use.
 *
 * Read routes are public and only ever return published rows. Write routes sit
 * behind requireAdmin (see policies.js). Uploads land on disk and are served
 * from /media.
 */
import { mkdir, writeFile, unlink } from 'node:fs/promises'
import { join, extname, resolve } from 'node:path'
import { randomUUID } from 'node:crypto'
import { query } from './db.js'
import {
  createSession,
  destroySession,
  hashPassword,
  verifyPassword,
  COOKIE_NAME,
  cookieOptions
} from './auth.js'
import { pick, requireAdmin } from './policies.js'

const UPLOAD_DIR = resolve(process.env.UPLOAD_DIR || './uploads')
const MAX_UPLOAD = 10 * 1024 * 1024
const ALLOWED_MIME = new Set([
  'image/jpeg', 'image/png', 'image/webp', 'image/avif', 'image/svg+xml', 'image/gif'
])
const EXT_BY_MIME = {
  'image/jpeg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
  'image/avif': '.avif',
  'image/svg+xml': '.svg',
  'image/gif': '.gif'
}

const CONTENT = {
  projects: { order: 'display_order asc, created_at desc' },
  posts: { order: 'created_at desc' },
  team_members: { order: 'display_order asc, created_at asc' }
}

export default async function routes(app) {
  /* ------------------------------ health ------------------------------ */
  app.get('/api/health', async () => {
    const { rows } = await query('select 1 as ok')
    return { ok: rows[0]?.ok === 1, version: '1.0.0' }
  })

  /* ------------------------------- auth ------------------------------- */
  app.post('/api/auth/login', {
    config: { rateLimit: { max: 5, timeWindow: '1 minute' } },
    schema: {
      body: {
        type: 'object',
        required: ['email', 'password'],
        properties: { email: { type: 'string' }, password: { type: 'string' } }
      }
    }
  }, async (request, reply) => {
    const { email, password } = request.body
    const { rows } = await query('select * from users where lower(email) = lower($1)', [email.trim()])
    const user = rows[0]
    // One message for both cases: never reveal which emails exist.
    const failed = () => reply.code(401).send({ error: 'البريد الإلكتروني أو كلمة المرور غير صحيحة' })
    if (!user) {
      await hashPassword('timing-equaliser') // keep the response time flat
      return failed()
    }
    const ok = await verifyPassword(user.password_hash, password)
    if (!ok) return failed()

    await query('update users set last_login_at = now() where id = $1', [user.id])
    const session = await createSession(user.id, {
      ip: request.ip,
      userAgent: request.headers['user-agent'] || ''
    })
    reply.setCookie(COOKIE_NAME, session.id, cookieOptions(process.env.NODE_ENV === 'production'))
    return {
      user: { id: user.id, email: user.email, name: user.name, is_admin: user.is_admin }
    }
  })

  app.post('/api/auth/logout', async (request, reply) => {
    await destroySession(request.cookies?.[COOKIE_NAME])
    reply.clearCookie(COOKIE_NAME, { path: '/' })
    return { ok: true }
  })

  app.get('/api/auth/me', async (request, reply) => {
    if (!request.session) return reply.code(401).send({ error: 'مفيش جلسة' })
    return {
      user: {
        id: request.session.user_id,
        email: request.session.email,
        name: request.session.name,
        is_admin: request.session.is_admin
      }
    }
  })

  /* ---------------------------- content CRUD --------------------------- */
  for (const [table, meta] of Object.entries(CONTENT)) {
    // Public list: published only.
    app.get(`/api/${table}`, async (request) => {
      const admin = Boolean(request.session?.is_admin)
      const where = admin ? 'TRUE' : 'published = TRUE AND deleted_at IS NULL'
      const { rows } = await query(`select * from ${table} where ${where} order by ${meta.order}`)
      return { data: rows, count: rows.length }
    })

    app.get(`/api/${table}/:id`, async (request, reply) => {
      const admin = Boolean(request.session?.is_admin)
      const { rows } = await query(`select * from ${table} where id = $1`, [request.params.id])
      const row = rows[0]
      if (!row) return reply.code(404).send({ error: 'غير موجود' })
      if (!admin && (!row.published || row.deleted_at)) return reply.code(404).send({ error: 'غير موجود' })
      return { data: row }
    })

    app.post(`/api/${table}`, { preHandler: requireAdmin }, async (request, reply) => {
      const body = await pick(table, request.body)
      if (!body.slug && table !== 'team_members') {
        return reply.code(400).send({ error: 'الـslug مطلوب' })
      }
      if (table === 'posts' && body.published && !body.published_at) body.published_at = new Date()
      const keys = Object.keys(body)
      if (!keys.length) return reply.code(400).send({ error: 'مفيش حقول' })
      const placeholders = keys.map((_, i) => `$${i + 1}`)
      const { rows } = await query(
        `insert into ${table} (${keys.join(', ')}) values (${placeholders.join(', ')}) returning *`,
        keys.map((k) => body[k])
      )
      return reply.code(201).send({ data: rows[0] })
    })

    app.patch(`/api/${table}/:id`, { preHandler: requireAdmin }, async (request, reply) => {
      const body = await pick(table, request.body)
      const keys = Object.keys(body)
      if (!keys.length) return reply.code(400).send({ error: 'مفيش حقول' })
      const sets = keys.map((k, i) => `${k} = $${i + 1}`)
      const { rows } = await query(
        `update ${table} set ${sets.join(', ')} where id = $${keys.length + 1} returning *`,
        [...keys.map((k) => body[k]), request.params.id]
      )
      if (!rows[0]) return reply.code(404).send({ error: 'غير موجود' })
      return { data: rows[0] }
    })

    app.delete(`/api/${table}/:id`, { preHandler: requireAdmin }, async (request, reply) => {
      const { rows } = await query(`delete from ${table} where id = $1 returning id`, [request.params.id])
      if (!rows[0]) return reply.code(404).send({ error: 'غير موجود' })
      return { ok: true }
    })
  }

  /* ------------------------------ settings ----------------------------- */
  app.get('/api/site_settings', async () => {
    const { rows } = await query('select * from site_settings limit 1')
    return { data: rows[0] || null }
  })

  app.put('/api/site_settings', { preHandler: requireAdmin }, async (request) => {
    const body = await pick('site_settings', request.body)
    const { rows: existing } = await query('select id from site_settings limit 1')
    if (!existing[0]) {
      const keys = Object.keys(body)
      const { rows } = await query(
        `insert into site_settings (${keys.join(', ')}) values (${keys.map((_, i) => `$${i + 1}`).join(', ')}) returning *`,
        keys.map((k) => body[k])
      )
      return { data: rows[0] }
    }
    const keys = Object.keys(body)
    const { rows } = await query(
      `update site_settings set ${keys.map((k, i) => `${k} = $${i + 1}`).join(', ')} where id = $${keys.length + 1} returning *`,
      [...keys.map((k) => body[k]), existing[0].id]
    )
    return { data: rows[0] }
  })

  /* -------------------------------- media ------------------------------ */
  app.get('/api/media', { preHandler: requireAdmin }, async () => {
    const { rows } = await query('select * from media order by created_at desc limit 500')
    return { data: rows, count: rows.length }
  })

  app.post('/api/media', { preHandler: requireAdmin }, async (request, reply) => {
    const file = await request.file({ limits: { fileSize: MAX_UPLOAD } })
    if (!file) return reply.code(400).send({ error: 'مفيش ملف' })
    if (!ALLOWED_MIME.has(file.mimetype)) {
      return reply.code(415).send({ error: 'نوع الملف مش مسموح' })
    }

    const now = new Date()
    const folder = `${now.getUTCFullYear()}/${String(now.getUTCMonth() + 1).padStart(2, '0')}`
    const dir = join(UPLOAD_DIR, folder)
    await mkdir(dir, { recursive: true })

    const ext = extname(file.filename || '') || EXT_BY_MIME[file.mimetype] || ''
    const name = `${randomUUID()}${ext.toLowerCase()}`
    const full = join(dir, name)
    const buffer = await file.toBuffer()
    if (buffer.length > MAX_UPLOAD) return reply.code(413).send({ error: 'الملف كبير' })
    await writeFile(full, buffer)

    const url = `/media/${folder}/${name}`
    const { rows } = await query(
      'insert into media (name, folder, url, path, size, mime) values ($1,$2,$3,$4,$5,$6) returning *',
      [file.filename || name, folder, url, `${folder}/${name}`, buffer.length, file.mimetype]
    )
    return reply.code(201).send({ data: rows[0] })
  })

  app.delete('/api/media/:id', { preHandler: requireAdmin }, async (request, reply) => {
    const { rows } = await query('delete from media where id = $1 returning path', [request.params.id])
    if (!rows[0]) return reply.code(404).send({ error: 'غير موجود' })
    await unlink(join(UPLOAD_DIR, rows[0].path)).catch(() => {})
    return { ok: true }
  })

  /* -------------------------------- inbox ------------------------------ */
  app.get('/api/contact_messages', { preHandler: requireAdmin }, async () => {
    const { rows } = await query('select * from contact_messages order by created_at desc limit 200')
    return { data: rows, count: rows.length }
  })

  app.patch('/api/contact_messages/:id', { preHandler: requireAdmin }, async (request, reply) => {
    const { rows } = await query(
      'update contact_messages set is_read = coalesce($1, is_read) where id = $2 returning *',
      [request.body?.is_read ?? null, request.params.id]
    )
    if (!rows[0]) return reply.code(404).send({ error: 'غير موجود' })
    return { data: rows[0] }
  })

  app.delete('/api/contact_messages/:id', { preHandler: requireAdmin }, async (request, reply) => {
    const { rows } = await query('delete from contact_messages where id = $1 returning id', [request.params.id])
    if (!rows[0]) return reply.code(404).send({ error: 'غير موجود' })
    return { ok: true }
  })

  /* ------------------------- public contact form ----------------------- */
  app.post('/api/contact', {
    config: { rateLimit: { max: 3, timeWindow: '10 minutes' } }
  }, async (request, reply) => {
    const { name = '', email = '', phone = '', subject = '', message = '' } = request.body || {}
    if (!message.trim() || !name.trim()) {
      return reply.code(400).send({ error: 'الاسم والرسالة مطلوبين' })
    }
    await query(
      'insert into contact_messages (name, email, phone, subject, message) values ($1,$2,$3,$4,$5)',
      [name.slice(0, 120), email.slice(0, 160), phone.slice(0, 40), subject.slice(0, 160), message.slice(0, 4000)]
    )
    return reply.code(201).send({ ok: true })
  })
}
