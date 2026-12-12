import { createClient } from '@supabase/supabase-js'
import { mockSupabase } from './mock'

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

export const supabase = isConfigured
  ? createClient(supabaseUrl, supabaseKey, {
      auth: { persistSession: true, autoRefreshToken: true, detectSessionInUrl: false }
    })
  : mockSupabase
