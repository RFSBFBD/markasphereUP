/**
 * Create (or reset) an admin account.
 *
 *   node src/cli/create-admin.js you@example.com 'a long password'
 *
 * The password is never logged and never stored in the repo. Argon2id does the
 * hashing, so a long sentence is a good password here.
 */
import { hashPassword } from '../auth.js'
import { pool, query } from '../db.js'

const [email, password] = process.argv.slice(2)

if (!email || !password) {
  console.error('usage: node src/cli/create-admin.js <email> <password>')
  process.exit(1)
}
if (password.length < 10) {
  console.error('password must be at least 10 characters')
  process.exit(1)
}

const hash = await hashPassword(password)
const { rows } = await query(
  `insert into users (email, password_hash, is_admin)
        values (lower($1), $2, true)
   on conflict (email) do update
        set password_hash = excluded.password_hash, is_admin = true
     returning id, email`,
  [email.trim(), hash]
)
console.log(`admin ready: ${rows[0].email} (${rows[0].id})`)
await pool.end()
