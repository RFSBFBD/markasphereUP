/**
 * Authorisation and the column whitelist.
 *
 * This file is the replacement for the database policies: it is the one place
 * that decides who may read what and who may write. Two rules, no exceptions:
 *
 *   1. A visitor may read published rows, and nothing else.
 *   2. Only a signed-in admin may write, and only through these routes.
 *
 * The database itself is never reachable from a browser, so there is no second
 * path that could skip this check.
 */
import { query } from './db.js'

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

/**
 * Columns the client may never set, whatever table it asks for.
 * `id` and `created_at` are the database's own; `password_hash` lives on
 * users, which is not reachable through these routes at all.
 */
const NEVER_WRITABLE = new Set(['id', 'created_at', 'password_hash'])

const columnCache = new Map()

/**
 * The real column list, read from the database once per table.
 *
 * Reading it from the database instead of keeping a list in code means the
 * whitelist can never drift from the schema: a column that does not exist is
 * silently dropped, and a new column is accepted the moment it is migrated.
 */
export async function columnsOf(table) {
  if (columnCache.has(table)) return columnCache.get(table)
  const { rows } = await query(
    `SELECT column_name FROM information_schema.columns
      WHERE table_schema = 'public' AND table_name = $1`,
    [table]
  )
  const columns = rows.map((row) => row.column_name).filter((name) => !NEVER_WRITABLE.has(name))
  columnCache.set(table, columns)
  return columns
}

/** Keep only real columns, and drop undefined values. */
export async function pick(table, body) {
  const columns = await columnsOf(table)
  const out = {}
  for (const key of columns) {
    if (Object.prototype.hasOwnProperty.call(body || {}, key) && body[key] !== undefined) {
      out[key] = body[key]
    }
  }
  return out
}

/** Does this table have a `published` column? Used to filter public reads. */
export async function hasColumn(table, column) {
  return (await columnsOf(table)).includes(column)
}
