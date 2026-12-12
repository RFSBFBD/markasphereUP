import { createClient } from '@supabase/supabase-js'
import { mockSupabase } from './mock'
import { apiClient } from '@/lib/api/client'

/**
 * One Supabase client for the whole app.
 *
 * If the project is not configured, the app runs in demo mode instead of
 * crashing: the public pages read the content file, the dashboard lists are
 * empty, and the console says so once. See ./mock.js for why.
 */
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL
const supabaseKey = import.meta.env.VITE_SUPABASE_ANON_KEY || ''

export const isConfigured = Boolean(supabaseUrl)

/**
 * Which backend the app talks to.
 *
 * 1. Supabase, if a project URL is configured (the old deployment).
 * 2. Our own API, which is the same origin by default (see src/lib/api/client.js).
 * 3. The demo client, only if neither answers — so a page never dies blank.
 */
export const usingOwnApi = !isConfigured

export const supabase = isConfigured
  ? createClient(supabaseUrl, supabaseKey, {
      auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: false }
    })
  : apiClient

export { mockSupabase }
