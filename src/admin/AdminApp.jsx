import { useState } from 'react'
import './admin.css'
import { configured } from '../lib/supabase.js'
import { useAdmin, signIn, signOut } from '../lib/auth.js'
import Panel from './Panel.jsx'
const Box = ({ children }) => <div className="adm"><div className="box">{children}<p className="wm">© 2026 Ahmad Fauzan. All Rights Reserved.</p></div></div>
function Login() {
  const [e, setE] = useState(''), [p, setP] = useState(''), [m, setM] = useState('')
  const go = async ev => { ev.preventDefault(); const { error } = await signIn(e, p); if (error) setM('Email atau kata sandi salah.') }
  return <Box><h2>🔧 Login Admin</h2><form onSubmit={go}>
    <label>Email<input type="email" value={e} onChange={x => setE(x.target.value)} required /></label>
    <label>Kata sandi<input type="password" value={p} onChange={x => setP(x.target.value)} required /></label>
    <button className="b g">Masuk</button></form>{m && <p className="err">{m}</p>}<a href="#/">⬅️ Kembali ke game</a></Box>
}
export default function AdminApp() {
  const st = useAdmin()
  if (!configured) return <Box><h2>Belum dikonfigurasi</h2><p>Isi VITE_SUPABASE_URL dan VITE_SUPABASE_ANON_KEY (lihat README).</p><a href="#/">⬅️ Kembali</a></Box>
  if (st.loading) return <Box><p>Memuat…</p></Box>
  if (!st.session) return <Login />
  if (!st.isAdmin) return <Box><h2>Akses ditolak</h2><p>Akun ini bukan admin.</p><button className="b" onClick={signOut}>Keluar</button> <a href="#/">Game</a></Box>
  return <Panel />
}
