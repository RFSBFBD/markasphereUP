/**
 * The API process.
 *
 * Serves /api/* to the site and the dashboard, and /media/* for uploaded
 * images. It listens on 127.0.0.1 only: on the VPS nginx is the public door,
 * and in local docker the frontend container proxies to it.
 */
import Fastify from 'fastify'
import cookie from '@fastify/cookie'
import multipart from '@fastify/multipart'
import rateLimit from '@fastify/rate-limit'
import fastifyStatic from '@fastify/static'
import { resolve } from 'node:path'
import { mkdirSync } from 'node:fs'
import { readSession, purgeExpiredSessions } from './auth.js'
import { attachSession } from './policies.js'
import routes from './routes.js'
import restRoutes from './rest.js'

const PORT = Number(process.env.PORT || 3000)
const HOST = process.env.HOST || '127.0.0.1'
const UPLOAD_DIR = resolve(process.env.UPLOAD_DIR || './uploads')
// @fastify/static refuses to mount a folder that does not exist yet.
mkdirSync(UPLOAD_DIR, { recursive: true })

export async function buildApp() {
  const app = Fastify({
    logger: { level: process.env.LOG_LEVEL || 'info' },
    trustProxy: true,
    bodyLimit: 1024 * 1024
  })

  await app.register(cookie)
  await app.register(multipart)
  await app.register(rateLimit, { max: 120, timeWindow: '1 minute' })
  await app.register(fastifyStatic, {
    root: UPLOAD_DIR,
    prefix: '/media/',
    decorateReply: false
  })

  // One session lookup per request, before any handler runs.
  app.addHook('onRequest', attachSession(readSession))

  await app.register(routes)
  await app.register(restRoutes)

  app.setErrorHandler((error, request, reply) => {
    request.log.error({ err: error }, 'request failed')
    const status = error.statusCode && error.statusCode >= 400 ? error.statusCode : 500
    reply.code(status).send({
      error: status === 500 ? 'حصل خطأ في السيرفر' : error.message
    })
  })

  app.setNotFoundHandler((request, reply) => {
    reply.code(404).send({ error: 'المسار غير موجود' })
  })

  return app
}

// Only listen when run directly, so tests can import buildApp().
if (import.meta.url === `file://${process.argv[1]}`) {
  const app = await buildApp()
  await app.listen({ port: PORT, host: HOST })
  purgeExpiredSessions().catch(() => {})
  setInterval(() => purgeExpiredSessions().catch(() => {}), 24 * 60 * 60 * 1000).unref()
  app.log.info(`MarkaSphere API on http://${HOST}:${PORT}`)
}
