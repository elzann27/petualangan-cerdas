import { createClient } from '@supabase/supabase-js'
const url = import.meta.env.VITE_SUPABASE_URL
const key = import.meta.env.VITE_SUPABASE_ANON_KEY // kunci publik (anon) saja
export const configured = Boolean(url && key)
export const supabase = configured ? createClient(url, key) : null
