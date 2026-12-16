/**
 * Apply the SQL files in schema/ in order.
 *
 * Every file is written to be safe to run twice (CREATE ... IF NOT EXISTS), so
 * running this on a live database only adds what is missing.
 */
import { readdir, readFile } from 'node:fs/promises'
import { join, dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
import { pool } from '../db.js'

const here = dirname(fileURLToPath(import.meta.url))
const schemaDir = resolve(here, '../../schema')

const files = (await readdir(schemaDir)).filter((f) => f.endsWith('.sql')).sort()
for (const file of files) {
  const sql = await readFile(join(schemaDir, file), 'utf8')
  process.stdout.write(`applying ${file} ... `)
  await pool.query(sql)
  console.log('ok')
}
await pool.end()
console.log('schema is up to date')
