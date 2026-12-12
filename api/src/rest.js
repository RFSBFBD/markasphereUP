/**
 * A small, honest REST layer for the dashboard.
 *
 * The dashboard was written against Supabase's client, which speaks a query
 * language in the URL (`?id=eq.5&order=created_at.desc&limit=20`). Rather than
 * rewriting every screen, this file implements that same, small subset on our
 * own database: the browser sends the same URLs, the API answers the same
 * shapes, and the only thing that changed is who is behind it.
 *
 * What it deliberately does NOT support: joins, embedded selects, rpc, and
 * anything that would let a client choose SQL. Unknown operators are rejected
 * with a clear error instead of being ignored.
 */
import { query } from './db.js'
import { pick, requireAdmin, hasColumn } from './policies.js'

// Tables a signed-in admin may touch. Anything else is a 404.
const TABLES = new Set([
  'projects', 'posts', 'team_members', 'site_settings', 'media',
  'post_gallery', 'project_gallery', 'project_categories',
  'media_folders', 'media_usage', 'contact_messages'
])

// Tables a visitor may read (published rows only).
const PUBLIC_READ = new Set(['projects', 'posts', 'team_members', 'site_settings', 'project_categories'])

const COMPARE = { eq: '=', neq: '<>', gt: '>', gte: '>=', lt: '<', lte: '<=' }

/**
 * Turn `?id=eq.5&title=like.%a%` into a WHERE clause with parameters.
 * Every value is a parameter. No string from the client reaches the SQL text.
 */
function buildWhere(params, values, startIndex = 1) {
  const clauses = []
  let index = startIndex
  const reserved = new Set(['select', 'order', 'limit', 'offset', 'on_conflict', 'count'])

  for (const [column, raw] of Object.entries(params)) {
    if (reserved.has(column)) continue
    if (!/^[a-z_][a-z0-9_]*$/i.test(column)) throw new Error(`bad column: ${column}`)
    if (typeof raw !== 'string') throw new Error(`bad filter for ${column}`)

    const dot = raw.indexOf('.')
    const op = raw.slice(0, dot)
    const operand = raw.slice(dot + 1)

    if (op === 'is') {
      const value = operand.toLowerCase()
      if (value === 'null') clauses.push(`${column} IS NULL`)
      else if (value === 'true' || value === 'false') clauses.push(`${column} IS ${value.toUpperCase()}`)
      else throw new Error(`bad is filter: ${operand}`)
      continue
    }

    if (op === 'not' && operand === 'is.null') {
      clauses.push(`${column} IS NOT NULL`)
      continue
    }

    if (op === 'in') {
      const list = operand.replace(/^\(|\)$/g, '').split(',').filter(Boolean)
      clauses.push(`${column} = ANY($${index})`)
      values.push(list)
      index += 1
      continue
    }

    const sqlOp = COMPARE[op] || (op === 'like' ? 'LIKE' : op === 'ilike' ? 'ILIKE' : null)
    if (!sqlOp) throw new Error(`unsupported operator: ${op}`)
    clauses.push(`${column} ${sqlOp} $${index}`)
    values.push(operand)
    index += 1
  }

  return {
    sql: clauses.length ? clauses.join(' AND ') : 'TRUE',
    values,
    nextIndex: index
  }
}

function buildOrder(params) {
  const raw = params.order
  if (!raw || typeof raw !== 'string') return ''
  const parts = raw.split(',').map((piece) => {
    const [column, direction] = piece.trim().split('.')
    if (!/^[a-z_][a-z0-9_]*$/i.test(column)) throw new Error(`bad order column: ${column}`)
    return `${column} ${direction === 'desc' ? 'DESC' : 'ASC'}`
  })
  return ` ORDER BY ${parts.join(', ')}`
}

export default async function restRoutes(app) {
  const guard = async (request, reply) => {
    if (!TABLES.has(request.params.table)) {
      return reply.code(404).send({ error: 'الجدول غير موجود' })
    }
  }

  /* -------------------------------- read -------------------------------- */
  app.get('/api/rest/:table', { preHandler: guard }, async (request, reply) => {
    const table = request.params.table
    const admin = Boolean(request.session?.is_admin)
    if (!admin && !PUBLIC_READ.has(table)) {
      return reply.code(401).send({ error: 'مطلوب تسجيل الدخول' })
    }

    const values = []
    const where = buildWhere(request.query, values)
    const conditions = [where.sql]

    if (!admin) {
      // Visitors only ever see what is published and not in the bin.
      if (await hasColumn(table, 'published')) conditions.push('published = TRUE')
      if (await hasColumn(table, 'deleted_at')) conditions.push('deleted_at IS NULL')
    }

    const limit = Math.min(Number(request.query.limit) || 1000, 2000)
    const offset = Number(request.query.offset) || 0
    const sql =
      `SELECT * FROM ${table} WHERE ${conditions.join(' AND ')}` +
      buildOrder(request.query) +
      ` LIMIT ${limit} OFFSET ${offset}`

    const { rows } = await query(sql, values)
    const { rows: counted } = await query(
      `SELECT count(*)::int AS n FROM ${table} WHERE ${conditions.join(' AND ')}`,
      values
    )
    return { data: rows, count: counted[0].n }
  })

  /* ------------------------------- insert ------------------------------- */
  app.post('/api/rest/:table', { preHandler: requireAdmin }, async (request, reply) => {
    const table = request.params.table
    const body = request.body
    const rows = Array.isArray(body) ? body : [body]
    if (!rows.length) return reply.code(400).send({ error: 'مفيش بيانات' })

    const inserted = []
    for (const row of rows) {
      const clean = await pick(table, row)
      const keys = Object.keys(clean)
      if (!keys.length) return reply.code(400).send({ error: 'مفيش حقول مسموحة' })
      const { rows: out } = await query(
        `INSERT INTO ${table} (${keys.join(', ')}) VALUES (${keys.map((_, i) => `$${i + 1}`).join(', ')}) RETURNING *`,
        keys.map((k) => clean[k])
      )
      inserted.push(out[0])
    }
    return reply.code(201).send({ data: Array.isArray(body) ? inserted : inserted[0], count: inserted.length })
  })

  /* ------------------------------- update ------------------------------- */
  app.patch('/api/rest/:table', { preHandler: requireAdmin }, async (request, reply) => {
    const table = request.params.table
    const clean = await pick(table, request.body)
    const keys = Object.keys(clean)
    if (!keys.length) return reply.code(400).send({ error: 'مفيش حقول مسموحة' })

    const values = keys.map((k) => clean[k])
    const where = buildWhere(request.query, values, keys.length + 1)
    if (where.sql === 'TRUE') return reply.code(400).send({ error: 'الفلتر مطلوب للتعديل' })

    const { rows } = await query(
      `UPDATE ${table} SET ${keys.map((k, i) => `${k} = $${i + 1}`).join(', ')} WHERE ${where.sql} RETURNING *`,
      where.values
    )
    return { data: rows, count: rows.length }
  })

  /* ------------------------------- delete ------------------------------- */
  app.delete('/api/rest/:table', { preHandler: requireAdmin }, async (request, reply) => {
    const table = request.params.table
    const values = []
    const where = buildWhere(request.query, values)
    if (where.sql === 'TRUE') return reply.code(400).send({ error: 'الفلتر مطلوب للحذف' })
    const { rows } = await query(`DELETE FROM ${table} WHERE ${where.sql} RETURNING *`, values)
    return { data: rows, count: rows.length }
  })
}
