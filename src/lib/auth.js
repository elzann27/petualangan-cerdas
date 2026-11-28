
import { useEffect, useState } from 'react'
import { supabase } from './supabase.js'

// KONFIGURASI LOGIN ADMIN
const ADMIN_USERNAME = 'admin'

// Gunakan email akun admin yang sudah terdaftar
// di Supabase Authentication.
const ADMIN_EMAIL = 'admin@petualangancerdas.com'

// Memeriksa status login dan hak akses admin
export function useAdmin() {
  const [st, setSt] = useState({
    loading: true,
    session: null,
    isAdmin: false
  })

  useEffect(() => {
    if (!supabase) {
      setSt({
        loading: false,
        session: null,
        isAdmin: false
      })
      return
    }

    let active = true

    const chk = async (session) => {
      if (!session) {
        if (active) {
          setSt({
            loading: false,
            session: null,
            isAdmin: false
          })
        }
        return
      }

      const { data, error } = await supabase
        .from('admins')
        .select('user_id')
        .eq('user_id', session.user.id)
        .maybeSingle()

      if (active) {
        setSt({
          loading: false,
          session,
          isAdmin: !error && !!data
        })
      }
    }

    supabase.auth.getSession().then(({ data }) => {
      chk(data.session)
    })

    const { data: sub } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        chk(session)
      }
    )

    return () => {
      active = false
      sub.subscription.unsubscribe()
    }
  }, [])

  return st
}

// LOGIN MENGGUNAKAN USERNAME DAN PASSWORD
export async function signIn(username, password) {
  if (username.trim().toLowerCase() !== ADMIN_USERNAME) {
    return {
      error: new Error('Username atau kata sandi salah.')
    }
  }

  if (!supabase) {
    return {
      error: new Error('Supabase belum dikonfigurasi.')
    }
  }

  return await supabase.auth.signInWithPassword({
    email: ADMIN_EMAIL,
    password
  })
}

// LOGOUT ADMIN
export async function signOut() {
  if (!supabase) return
  return await supabase.auth.signOut()
}
