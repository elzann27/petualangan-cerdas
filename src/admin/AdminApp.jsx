import { useState } from 'react'
import './admin.css'
import { configured } from '../lib/supabase.js'
import { useAdmin, signIn, signOut } from '../lib/auth.js'
import Panel from './Panel.jsx'
const Box = ({ children }) => <div className="adm"><div className="box">{children}<p className="wm">© 2026 Ahmad Fauzan. All Rights Reserved.</p></div></div>

function Login() {
  const [u, setU] = useState('')
  const [p, setP] = useState('')
  const [m, setM] = useState('')

  const go = async ev => {
    ev.preventDefault()
    setM('')

    const { error } = await signIn(u, p)

    if (error) {
      setM('Username atau kata sandi salah.')
    }
  }

  return (
    <Box>
      <h2>🔐 Login Admin</h2>

      <form onSubmit={go}>
        <label>
          Username
          <input
            type="text"
            value={u}
            onChange={x => setU(x.target.value)}
            placeholder="Username admin"
            required
          />
        </label>

        <label>
          Kata sandi
          <input
            type="password"
            value={p}
            onChange={x => setP(x.target.value)}
            placeholder="Kata sandi admin"
            required
          />
        </label>

        <button className="b g">Masuk</button>
      </form>

      {m && <p className="err">{m}</p>}

      <a href="#/">⬅️ Kembali ke game</a>
    </Box>
  )
}

export default function AdminApp() {
  const st = useAdmin()
  if (!configured) return <Box><h2>Belum dikonfigurasi</h2><p>Isi VITE_SUPABASE_URL dan VITE_SUPABASE_ANON_KEY (lihat README).</p><a href="#/">⬅️ Kembali</a></Box>
  if (st.loading) return <Box><p>Memuat…</p></Box>
  if (!st.session) return <Login />
  if (!st.isAdmin) return <Box><h2>Akses ditolak</h2><p>Akun ini bukan admin.</p><button className="b" onClick={signOut}>Keluar</button> <a href="#/">Game</a></Box>
  return <Panel />
}
