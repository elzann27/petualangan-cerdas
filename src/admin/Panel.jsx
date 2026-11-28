
import { useEffect, useState, useCallback } from 'react'
import { signOut } from '../lib/auth.js'
import { loadAll } from './api.js'
import Materials from './Materials.jsx'
import Structure from './Structure.jsx'
import JsonTools from './JsonTools.jsx'
import Results from './Results.jsx'

export default function Panel() {
  const [d, setD] = useState(null)
  const [tab, setTab] = useState('m')
  const [err, setErr] = useState('')

  const reload = useCallback(
    () => loadAll().then(setD).catch(e => setErr(e.message)),
    []
  )

  useEffect(() => {
    reload()
  }, [reload])

  const T = [
    ['m', '📝 Materi'],
    ['s', '🏰 Kerajaan, Level, Kategori'],
    ['j', '💾 Impor/Ekspor'],
    ['r', '📊 Hasil Pemain']
  ]

  return (
    <div className="adm">
      <div className="box wide">

        <div className="bar">
          <h2>Panel Admin – Petualangan Cerdas</h2>
          <span>
            <a href="#/">Game</a>
            <button className="b" onClick={signOut}>
              Keluar
            </button>
          </span>
        </div>

        <div className="tabs">
          {T.map(([k, n]) => (
            <button
              key={k}
              className={'b ' + (tab === k ? 'g' : '')}
              onClick={() => {
                setTab(k)
                setErr('')
              }}
            >
              {n}
            </button>
          ))}
        </div>

        {err && <p className="err">{err}</p>}

        {tab === 'r' ? (
          <Results />
        ) : !d ? (
          <p>Memuat…</p>
        ) : tab === 'm' ? (
          <Materials d={d} reload={reload} />
        ) : tab === 's' ? (
          <Structure d={d} reload={reload} />
        ) : (
          <JsonTools d={d} reload={reload} />
        )}

        <p className="wm">
          Created by Ahmad Fauzan · © 2026 Ahmad Fauzan.
          All Rights Reserved.
        </p>

      </div>
    </div>
  )
}
