
import { useState } from 'react'
import './admin.css'

import { configured } from '../lib/supabase.js'
import {
  useAdmin,
  signIn,
  signOut
} from '../lib/auth.js'

import Panel from './Panel.jsx'

// Tampilan kotak admin
const Box = ({ children }) => (
  <div className="adm">
    <div className="box">
      {children}

      <p className="wm">
        © 2026 Ahmad Fauzan. All Rights Reserved.
      </p>
    </div>
  </div>
)

// HALAMAN LOGIN ADMIN
function Login() {
  const [u, setU] = useState('')
  const [p, setP] = useState('')
  const [m, setM] = useState('')
  const [busy, setBusy] = useState(false)

  const go = async (ev) => {
    ev.preventDefault()

    setM('')
    setBusy(true)

    try {
      const { error } = await signIn(u, p)

      if (error) {
        setM('Username atau kata sandi salah.')
      }
    } catch (error) {
      setM(error.message || 'Login gagal. Coba lagi.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <Box>
      <h2>🔐 Login Admin</h2>

      <p>
        Silakan masuk untuk mengelola
        Game Petualangan Cerdas.
      </p>

      <form onSubmit={go}>
        <label>
          Username

          <input
            type="text"
            value={u}
            onChange={(e) => setU(e.target.value)}
            placeholder="Masukkan username"
            autoComplete="username"
            required
          />
        </label>

        <label>
          Kata sandi

          <input
            type="password"
            value={p}
            onChange={(e) => setP(e.target.value)}
            placeholder="Masukkan kata sandi"
            autoComplete="current-password"
            required
          />
        </label>

        <button
          className="b g"
          type="submit"
          disabled={busy}
        >
          {busy ? 'Memproses...' : '🔓 Masuk Admin'}
        </button>
      </form>

      {m && (
        <p className="err">
          {m}
        </p>
      )}

      <a href="#/">
        ⬅️ Kembali ke game
      </a>
    </Box>
  )
}

// APLIKASI ADMIN
export default function AdminApp() {
  const st = useAdmin()

  // Periksa konfigurasi Supabase
  if (!configured) {
    return (
      <Box>
        <h2>Belum dikonfigurasi</h2>

        <p>
          Isi VITE_SUPABASE_URL dan
          VITE_SUPABASE_ANON_KEY.
        </p>

        <a href="#/">
          ⬅️ Kembali ke game
        </a>
      </Box>
    )
  }

  // Memuat status login
  if (st.loading) {
    return (
      <Box>
        <p>Memuat...</p>
      </Box>
    )
  }

  // Jika belum login
  if (!st.session) {
    return <Login />
  }

  // Jika login tetapi bukan admin
  if (!st.isAdmin) {
    return (
      <Box>
        <h2>⛔ Akses Ditolak</h2>

        <p>
          Akun ini tidak memiliki hak akses admin.
        </p>

        <button
          className="b"
          onClick={signOut}
        >
          Keluar
        </button>

        <a href="#/">
          Game
        </a>
      </Box>
    )
  }

  // Jika berhasil login sebagai admin
  return <Panel />
}
