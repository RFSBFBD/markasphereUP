/**
 * Sessions and passwords.
 *
 * Passwords: argon2id, the current recommendation, with the parameters written
 * down here so they can be reviewed. Sessions: a random id in a database row,
 * handed to the browser as an httpOnly cookie. Not a JWT, because a session
 * must be revocable the moment an account is closed or a laptop is lost.
 */
import argon2 from 'argon2'
import { randomBytes } from 'node:crypto'
import { query } from './db.js'

export const COOKIE_NAME = 'ms_session'
const SESSION_DAYS = 30

const ARGON = {
  type: argon2.argon2id,
  memoryCost: 65536, // 64 MB
  timeCost: 3,
  parallelism: 4
}

export const hashPassword = (plain) => argon2.hash(plain, ARGON)

export const verifyPassword = (hash, plain) => argon2.verify(hash, plain).catch(() => false)

export async function createSession(userId, { ip = '', userAgent = '' } = {}) {
  const id = randomBytes(32).toString('hex')
  const expires = new Date(Date.now() + SESSION_DAYS * 24 * 60 * 60 * 1000)
  await query(
    'INSERT INTO sessions (id, user_id, expires_at, ip, user_agent) VALUES ($1, $2, $3, $4, $5)',
    [id, userId, expires, ip, userAgent.slice(0, 300)]
  )
  return { id, expires }
}

export async function readSession(id) {
  if (!id) return null
  const { rows } = await query(
    `SELECT s.id, s.user_id, s.expires_at, u.email, u.name, u.is_admin
       FROM sessions s JOIN users u ON u.id = s.user_id
      WHERE s.id = $1 AND s.expires_at > now()`,
    [id]
  )
  return rows[0] || null
}

export async function destroySession(id) {
  if (!id) return
  await query('DELETE FROM sessions WHERE id = $1', [id])
}

/** Housekeeping: drop expired rows. Called on boot and once a day. */
export async function purgeExpiredSessions() {
  const { rowCount } = await query('DELETE FROM sessions WHERE expires_at <= now()')
  return rowCount
}

export const cookieOptions = (secure) => ({
  httpOnly: true,
  sameSite: 'lax',
  secure,
  path: '/',
  maxAge: SESSION_DAYS * 24 * 60 * 60
})
