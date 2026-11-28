import { useEffect, useState, lazy, Suspense } from 'react'
import GameApp from './game/GameApp.jsx'
// Panel admin dimuat terpisah. Keamanan sebenarnya ada di Supabase (RLS), bukan di sini.
const AdminApp = lazy(() => import('./admin/AdminApp.jsx'))
const route = () => (location.hash.startsWith('#/admin') ? 'admin' : 'game')
export default function App() {
  const [r, setR] = useState(route())
  useEffect(() => {
    const f = () => setR(route())
    addEventListener('hashchange', f)
    return () => removeEventListener('hashchange', f)
  }, [])
  return r === 'admin'
    ? <Suspense fallback={<p style={{ textAlign: 'center' }}>Memuat…</p>}><AdminApp /></Suspense>
    : <GameApp />
}
