/**
 * The dashboard's database client, talking to our own API.
 *
 * The screens were written against Supabase's client. This file speaks the
 * same small language (`from(table).select().eq().order().single()`) and sends
 * it to /api/rest, so no screen had to be rewritten. Everything here maps one
 * to one onto an endpoint we own:
 *
 *   from(t).select(...)   -> GET    /api/rest/t?col=eq.value&order=...&limit=...
 *   from(t).insert(row)   -> POST   /api/rest/t
 *   from(t).update(row)   -> PATCH  /api/rest/t?col=eq.value
 *   from(t).delete()      -> DELETE /api/rest/t?col=eq.value
 *   auth.*                -> /api/auth/*
 *   storage.from(b).*     -> /api/media
 *   rpc('is_admin')       -> /api/auth/me
 *
 * If something is not supported it throws with a clear message, instead of
 * quietly returning empty data that would look like "no projects yet".
 */

const BASE = (import.meta.env.VITE_API_BASE || '').replace(/\/$/, '')

/** One place for fetch, so cookies, JSON and errors behave the same everywhere. */
async function request(path, { method = 'GET', body, form } = {}) {
  const options = {
    method,
    credentials: 'include',
    headers: {}
  }
  if (form) {
    options.body = form
  } else if (body !== undefined) {
    options.headers['content-type'] = 'application/json'
    options.body = JSON.stringify(body)
  }

  const response = await fetch(`${BASE}${path}`, options)
  const text = await response.text()
  const payload = text ? safeJson(text) : null

  if (!response.ok) {
    const message = payload?.error || `HTTP ${response.status}`
    const error = new Error(message)
    error.status = response.status
    throw error
  }
  return payload
}

const safeJson = (text) => {
  try {
    return JSON.parse(text)
  } catch {
    return null
  }
}

/** `{data, error}` is what every caller destructures. */
const ok = (data, count = null) => ({ data, error: null, count })
const fail = (error) => ({ data: null, error, count: null })

/* ------------------------------- queries ------------------------------- */

class QueryBuilder {
  constructor(table) {
    this.table = table
    this.params = new URLSearchParams()
    this.method = 'GET'
    this.payload = undefined
    this.wantSingle = false
    this.maybe = false
    this.wantRows = false
  }

  select(_columns = '*', options = {}) {
    // The API returns whole rows; `columns` is accepted and ignored, which is
    // safe because every caller that passes columns also handles extra fields.
    if (options.count) this.params.set('count', options.count)
    if (options.head) this.head = true
    if (this.method !== 'GET') this.wantRows = true
    return this
  }

  insert(rows) {
    this.method = 'POST'
    this.payload = rows
    return this
  }

  update(values) {
    this.method = 'PATCH'
    this.payload = values
    return this
  }

  delete() {
    this.method = 'DELETE'
    return this
  }

  eq(column, value) {
    this.params.append(column, `eq.${value}`)
    return this
  }

  in(column, values) {
    this.params.append(column, `in.(${values.join(',')})`)
    return this
  }

  is(column, value) {
    this.params.append(column, `is.${value === null ? 'null' : value}`)
    return this
  }

  not(column, operator, value) {
    if (operator === 'is' && value === null) {
      this.params.append(column, 'not.is.null')
      return this
    }
    throw new Error(`not(${operator}) غير مدعوم`)
  }

  order(column, { ascending = true } = {}) {
    const current = this.params.get('order')
    const piece = `${column}.${ascending ? 'asc' : 'desc'}`
    this.params.set('order', current ? `${current},${piece}` : piece)
    return this
  }

  limit(count) {
    this.params.set('limit', String(count))
    return this
  }

  range(from, to) {
    this.params.set('offset', String(from))
    this.params.set('limit', String(to - from + 1))
    return this
  }

  single() {
    this.wantSingle = true
    return this
  }

  maybeSingle() {
    this.wantSingle = true
    this.maybe = true
    return this
  }

  async run() {
    const queryString = this.params.toString()
    const path = `/api/rest/${this.table}${queryString ? `?${queryString}` : ''}`
    let payload
    try {
      payload = await request(path, { method: this.method, body: this.payload })
    } catch (error) {
      if (this.maybe && error.status === 404) return ok(null)
      return fail(error)
    }

    if (this.head) return ok(null, payload?.count ?? 0)

    let data = payload?.data ?? null
    if (this.wantSingle) {
      const row = Array.isArray(data) ? data[0] : data
      if (!row && !this.maybe) {
        return fail(new Error('مفيش صف مطابق'))
      }
      data = row || null
    }
    return ok(data, payload?.count ?? (Array.isArray(data) ? data.length : null))
  }

  // So `await supabase.from(...)...` works without calling a method.
  then(resolve, reject) {
    return this.run().then(resolve, reject)
  }
}

/* -------------------------------- auth --------------------------------- */

let currentUser = null
const listeners = new Set()

function announce(event) {
  for (const listener of listeners) {
    try {
      listener(event, event === 'SIGNED_OUT' ? null : { user: currentUser })
    } catch {
      // a broken listener must not break sign-in
    }
  }
}

const auth = {
  async signInWithPassword({ email, password }) {
    try {
      const payload = await request('/api/auth/login', { method: 'POST', body: { email, password } })
      currentUser = payload.user
      announce('SIGNED_IN')
      return ok({ user: currentUser, session: { user: currentUser } })
    } catch (error) {
      return fail(error)
    }
  },

  async signOut() {
    try {
      await request('/api/auth/logout', { method: 'POST' })
    } catch {
      // already signed out is still signed out
    }
    currentUser = null
    announce('SIGNED_OUT')
    return ok(null)
  },

  async getSession() {
    try {
      const payload = await request('/api/auth/me')
      currentUser = payload.user
      return ok({ session: { user: currentUser } })
    } catch {
      currentUser = null
      return ok({ session: null })
    }
  },

  async getUser() {
    try {
      const payload = await request('/api/auth/me')
      currentUser = payload.user
      return ok({ user: currentUser })
    } catch {
      return ok({ user: null })
    }
  },

  onAuthStateChange(callback) {
    listeners.add(callback)
    return { data: { subscription: { unsubscribe: () => listeners.delete(callback) } } }
  }
}

/* ------------------------------- storage ------------------------------- */

const storage = {
  from(_bucket) {
    return {
      async upload(path, file) {
        const form = new FormData()
        form.append('file', file, file.name || path.split('/').pop())
        try {
          const payload = await request('/api/media', { method: 'POST', form })
          return ok({ path: payload.data.path, id: payload.data.id })
        } catch (error) {
          return fail(error)
        }
      },

      getPublicUrl(path) {
        return { data: { publicUrl: path.startsWith('/') ? path : `/media/${path}` } }
      },

      async remove(paths) {
        try {
          for (const path of paths) {
            const row = await request(`/api/rest/media?path=eq.${encodeURIComponent(path)}`)
            const id = row?.data?.[0]?.id
            if (id) await request(`/api/media/${id}`, { method: 'DELETE' })
          }
          return ok(null)
        } catch (error) {
          return fail(error)
        }
      },

      async list(folder) {
        const builder = new QueryBuilder('media').select('*')
        if (folder) builder.eq('folder', folder)
        builder.order('created_at', { ascending: false }).limit(100)
        const { data, error } = await builder
        if (error) return fail(error)
        return ok((data || []).map((row) => ({ name: row.name, id: row.id, url: row.url })))
      }
    }
  }
}

/* -------------------------------- client -------------------------------- */

export const apiClient = {
  from: (table) => new QueryBuilder(table),
  auth,
  storage,

  async rpc(name) {
    if (name !== 'is_admin') throw new Error(`rpc(${name}) غير مدعوم`)
    try {
      const payload = await request('/api/auth/me')
      return ok(Boolean(payload.user?.is_admin))
    } catch (error) {
      return fail(error)
    }
  }
}
