import { useEffect, useState } from 'react'
import { loadQuizResults } from './api.js'

export default function Results() {
  const [rows, setRows] = useState([])
  const [loading, setLoading] = useState(true)
  const [err, setErr] = useState('')
  const [selected, setSelected] = useState(null)

  async function reload() {
    setLoading(true)
    setErr('')
    try {
      const data = await loadQuizResults()
      setRows(data)
      setSelected(current => current ? data.find(r => r.id === current) || null : null)
    } catch (e) {
      setErr(e.message || 'Gagal memuat hasil permainan.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => { reload() }, [])

  const average = rows.length
    ? Math.round(rows.reduce((sum, r) => sum + (r.total_questions ? r.correct_count / r.total_questions * 100 : 0), 0) / rows.length)
    : 0

  return (
    <section>
      <h2>📊 Hasil Nilai & Jawaban Pemain</h2>
      <button className="b g" onClick={reload}>🔄 Refresh Data</button>
      {loading && <p>Memuat hasil...</p>}
      {err && <p className="err">{err}</p>}
      {!loading && !err && <>
        <div className="result-summary">
          <div><strong>{rows.length}</strong><span>Total permainan</span></div>
          <div><strong>{average}%</strong><span>Rata-rata nilai</span></div>
        </div>
        {rows.length === 0 ? <p>Belum ada hasil permainan.</p> : (
          <div style={{ overflowX: 'auto' }}>
            <table>
              <thead><tr>
                <th>Nama</th><th>Karakter</th><th>Kerajaan</th><th>Level</th>
                <th>Benar</th><th>Total Soal</th><th>Nilai</th><th>Bintang</th><th>Tanggal</th><th>Detail</th>
              </tr></thead>
              <tbody>{rows.map(r => (
                <tr key={r.id}>
                  <td>{r.player_name}</td><td>{r.character_name}</td><td>{r.kingdom_name}</td>
                  <td>{r.level_number}</td><td>{r.correct_count}</td><td>{r.total_questions}</td>
                  <td>{r.total_questions ? Math.round(r.correct_count / r.total_questions * 100) : 0}%</td>
                  <td>⭐ {r.score_stars}</td>
                  <td>{new Date(r.created_at).toLocaleString('id-ID')}</td>
                  <td><button className="b" onClick={() => setSelected(r.id)}>Lihat jawaban</button></td>
                </tr>
              ))}</tbody>
            </table>
          </div>
        )}
        {selected && (() => {
          const r = rows.find(x => x.id === selected)
          if (!r) return null
          const answers = r.quiz_result_answers || []
          return <div className="answer-detail">
            <div className="answer-detail-head">
              <div><h3>📝 Detail Jawaban: {r.player_name}</h3>
                <p>{r.kingdom_name} · Level {r.level_number} · {r.correct_count}/{r.total_questions} benar</p>
              </div>
              <button className="b" onClick={() => setSelected(null)}>Tutup ✕</button>
            </div>
            {answers.length === 0 ? <p>Detail jawaban belum tersedia untuk permainan ini. Hasil lama hanya menyimpan nilai ringkas.</p> : (
              <div style={{ overflowX: 'auto' }}><table>
                <thead><tr><th>No.</th><th>Pertanyaan</th><th>Jawaban pemain</th><th>Kunci jawaban</th><th>Hasil</th></tr></thead>
                <tbody>{answers.map(a => <tr key={a.id}>
                  <td>{a.question_number}</td><td>{a.question_text}</td>
                  <td>{a.player_answer}</td><td>{a.correct_answer}</td>
                  <td><strong className={a.is_correct ? 'answer-correct' : 'answer-wrong'}>{a.is_correct ? '✓ Benar' : '✕ Salah'}</strong></td>
                </tr>)}</tbody>
              </table></div>
            )}
          </div>
        })()}
      </>}
    </section>
  )
}
