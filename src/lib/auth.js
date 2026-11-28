import { useEffect, useState } from 'react'
import { supabase } from './supabase.js'

// ===================================
// KONFIGURASI AKUN ADMIN
// ===================================
const ADMIN_USERNAME = 'admin'
const ADMIN_EMAIL = 'admin@petualangancerdas.com'

// ===================================
// MEMERIKSA STATUS LOGIN ADMIN
// ===================================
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

    const checkAdmin = async (session) => {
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
      checkAdmin(data.session)
    })

    const { data: subscription } =
      supabase.auth.onAuthStateChange(
        (_event, session) => {
          checkAdmin(session)
        }
      )

    return () => {
      active = false
      subscription.subscription.unsubscribe()
    }
  }, [])

  return st
}

// ===================================
// LOGIN ADMIN
// Username: admin
// Password: password akun Supabase
// ===================================
export async function signIn(username, password) {
  if (!supabase) {
    return {
      error: new Error('Supabase belum dikonfigurasi.')
    }
  }

  const login = username.trim().toLowerCase()

  if (login !== ADMIN_USERNAME) {
    return {
      error: new Error('Username atau kata sandi salah.')
    }
  }

  if (!password) {
    return {
      error: new Error('Kata sandi wajib diisi.')
    }
  }

  const result = await supabase.auth.signInWithPassword({
    email: ADMIN_EMAIL,
    password
  })

  return result
}

// ===================================
// LOGOUT ADMIN
// ===================================
export async function signOut() {
  if (!supabase) return

  return await supabase.auth.signOut()
}
