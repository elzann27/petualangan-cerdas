import { supabase } from '../lib/supabase.js'
const CACHE = 'pc_content_cache' // cache materi (bukan progres pemain)
const cached = () => { try { return JSON.parse(localStorage.getItem(CACHE)) } catch { return null } }
// Hanya materi berstatus publish (fungsi RPC published_content di database).
export async function loadContent() {
  if (!supabase) return cached()
  try {
    const { data, error } = await supabase.rpc('published_content')
    if (error) throw error
    try { localStorage.setItem(CACHE, JSON.stringify(data)) } catch {}
    return data
  } catch { return cached() } // offline/gagal: pakai cache atau soal bawaan
}
