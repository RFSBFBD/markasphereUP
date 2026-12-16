/**
 * Database access.
 *
 * One pooled connection for the whole process. The connection string points at
 * a unix socket on the VPS (`postgres:///markasphere?host=/var/run/postgresql`)
 * and at the compose service when running locally, so the same code works in
 * both places.
 */
import pg from 'pg'

const { Pool } = pg

const connectionString =
  process.env.DATABASE_URL || 'postgres://markasphere:markasphere@127.0.0.1:5432/markasphere'

export const pool = new Pool({
  connectionString,
  max: Number(process.env.PG_POOL_MAX || 10),
  idleTimeoutMillis: 30_000,
  // A unix-socket connection string needs the socket as the host, which the
  // string above already carries; no TLS is needed on a local socket.
  ssl: process.env.PGSSL === '1' ? { rejectUnauthorized: false } : undefined
})

export const query = (text, params) => pool.query(text, params)

/** Run a set of statements in one transaction. */
export async function transaction(fn) {
  const client = await pool.connect()
  try {
    await client.query('BEGIN')
    const result = await fn(client)
    await client.query('COMMIT')
    return result
  } catch (error) {
    await client.query('ROLLBACK').catch(() => {})
    throw error
  } finally {
    client.release()
  }
}
