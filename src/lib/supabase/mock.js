/**
 * A stand-in for Supabase when no project is configured.
 *
 * Why it exists: the app used to throw `supabaseUrl is required` at import time
 * when the environment variables were missing, which left the page completely
 * blank. That is a bad way to meet a missing setting.
 *
 * With this, a checkout with no `.env` renders the whole public site from the
 * content file and shows empty lists in the dashboard, and it says so once in
 * the console. Real data appears the moment `VITE_SUPABASE_URL` and
 * `VITE_SUPABASE_ANON_KEY` are set.
 *
 * It never throws: every query resolves with an empty result.
 */

const warnOnce = () => {
  if (warnOnce.done) return
  warnOnce.done = true
  console.warn(
    '[MarkaSphere] No Supabase configuration found (VITE_SUPABASE_URL / VITE_SUPABASE_ANON_KEY). ' +
      'Running in demo mode: the public pages use the content file and the dashboard lists are empty.'
  )
}

/** A chainable query builder that always resolves to an empty result. */
function createQuery() {
  const result = { data: [], error: null, count: 0, status: 200, statusText: 'OK' }
  const builder = {
    select: () => builder,
    insert: () => builder,
    update: () => builder,
    upsert: () => builder,
    delete: () => builder,
    eq: () => builder,
    neq: () => builder,
    in: () => builder,
    is: () => builder,
    not: () => builder,
    or: () => builder,
    order: () => builder,
    limit: () => builder,
    range: () => builder,
    single: () => Promise.resolve({ data: null, error: null }),
    maybeSingle: () => Promise.resolve({ data: null, error: null }),
    then: (resolve) => Promise.resolve(result).then(resolve),
    catch: (reject) => Promise.resolve(result).catch(reject),
    finally: (done) => Promise.resolve(result).finally(done)
  }
  return builder
}

const noopSubscription = { unsubscribe: () => {} }

export const mockSupabase = {
  from() {
    warnOnce()
    return createQuery()
  },
  rpc() {
    warnOnce()
    return Promise.resolve({ data: false, error: null })
  },
  auth: {
    getSession: () => Promise.resolve({ data: { session: null }, error: null }),
    getUser: () => Promise.resolve({ data: { user: null }, error: null }),
    signInWithPassword: () =>
      Promise.resolve({ data: null, error: new Error('لا يوجد اتصال بقاعدة بيانات في هذا الوضع.') }),
    signOut: () => Promise.resolve({ error: null }),
    onAuthStateChange: () => ({ data: { subscription: noopSubscription } })
  },
  storage: {
    from() {
      warnOnce()
      return {
        upload: () => Promise.resolve({ data: null, error: new Error('التخزين غير متاح في هذا الوضع.') }),
        remove: () => Promise.resolve({ data: null, error: null }),
        getPublicUrl: (path) => ({ data: { publicUrl: path } }),
        createSignedUrl: () => Promise.resolve({ data: null, error: null }),
        list: () => Promise.resolve({ data: [], error: null })
      }
    }
  },
  channel: () => ({
    on() {
      return this
    },
    subscribe: () => ({ unsubscribe: () => {} })
  }),
  removeChannel: () => Promise.resolve()
}
