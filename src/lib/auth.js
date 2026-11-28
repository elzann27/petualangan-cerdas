import { useEffect, useState } from 'react'
import { supabase } from './supabase.js'
// Status admin ditentukan DATABASE (tabel admins + RLS), bukan oleh tampilan.
export function useAdmin() {
  const [st, setSt] = useState({ loading: true, session: null, isAdmin: false })
  useEffect(() => {
    if (!supabase) { setSt({ loading: false, session: null, isAdmin: false }); return }
    const chk = async s => {
      if (!s) return setSt({ loading: false, session: null, isAdmin: false })
      const { data } = await supabase.from('admins').select('user_id').eq('user_id', s.user.id).maybeSingle()
      setSt({ loading: false, session: s, isAdmin: !!data })
    }
    supabase.auth.getSession().then(({ data }) => chk(data.session))
    const { data: sub } = supabase.auth.onAuthStateChange((_e, s) => { chk(s) })
    return () => sub.subscription.unsubscribe()
  }, [])
  return st
}
export const signIn = (email, password) => supabase.auth.signInWithPassword({ email, password })
export const signOut = () => supabase.auth.signOut()
