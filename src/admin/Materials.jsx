import { useState } from 'react'
import { saveMaterial, deleteMaterial, setPublished, uploadImage } from './api.js'
import { validateMaterial } from '../data/validate.js'
const bq = () => ({ text: '', explanation: '', image_url: '', difficulty: 1, options: ['', '', ''], correct: 0 })
const blank = d => ({ title: '', kingdom_id: d.kingdoms[0]?.id, level_id: d.levels.find(l => l.kingdom_id === d.kingdoms[0]?.id)?.id || '', category_id: '', published: false, questions: [bq()] })
const fromRow = m => ({ id: m.id, title: m.title, kingdom_id: m.kingdom_id, level_id: m.level_id, category_id: m.category_id || '', published: m.published,
  questions: m.questions.map(q => ({ id: q.id, text: q.text, explanation: q.explanation || '', image_url: q.image_url || '', difficulty: q.difficulty, options: q.answer_options.map(o => o.text), correct: Math.max(0, q.answer_options.findIndex(o => o.is_correct)) })) })
function Form({ d, init, done }) {
  const [m, setM] = useState(init), [err, setErr] = useState([]), [busy, setBusy] = useState(false)
  const set = (k, v) => setM(x => ({ ...x, [k]: v }))
  const setQ = (i, p) => setM(x => ({ ...x, questions: x.questions.map((q, j) => j === i ? { ...q, ...p } : q) }))
  const lv = d.levels.filter(l => l.kingdom_id === m.kingdom_id)
  const save = async () => { const e = validateMaterial(m); setErr(e); if (e.length) return; setBusy(true); try { await saveMaterial(m); done(true) } catch (x) { setErr([x.message]) } setBusy(false) }
  const up = async (i, f) => { if (!f) return; try { setQ(i, { image_url: await uploadImage(f) }) } catch (x) { setErr([x.message]) } }
  return <div className="card"><h3>{m.id ? '✏️ Edit Materi' : '➕ Materi Baru'}</h3>
    <label>Judul materi<input value={m.title} onChange={e => set('title', e.target.value)} maxLength={80} /></label>
    <div className="row"><label>Kerajaan<select value={m.kingdom_id} onChange={e => setM(x => ({ ...x, kingdom_id: e.target.value, level_id: d.levels.find(l => l.kingdom_id === e.target.value)?.id || '' }))}>{d.kingdoms.map(k => <option key={k.id} value={k.id}>{k.name}</option>)}</select></label>
      <label>Level<select value={m.level_id} onChange={e => set('level_id', e.target.value)}><option value="">— pilih —</option>{lv.map(l => <option key={l.id} value={l.id}>Level {l.number}{l.title ? ' – ' + l.title : ''}</option>)}</select></label>
      <label>Kategori<select value={m.category_id} onChange={e => set('category_id', e.target.value)}><option value="">(tanpa)</option>{d.cats.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}</select></label></div>
    <label className="chk"><input type="checkbox" checked={m.published} onChange={e => set('published', e.target.checked)} /> Publikasikan (tampil untuk pemain)</label>
    {m.questions.map((q, i) => <div className="q" key={i}><b>Soal {i + 1}</b> <button className="b r" onClick={() => setM(x => ({ ...x, questions: x.questions.filter((_, j) => j !== i) }))}>Hapus soal</button>
      <label>Pertanyaan<textarea rows={2} value={q.text} maxLength={300} onChange={e => setQ(i, { text: e.target.value })} /></label>
      <small>Pilihan jawaban (bulatan = jawaban benar)</small>
      {q.options.map((o, j) => <div className="row" key={j}><input type="radio" checked={q.correct === j} onChange={() => setQ(i, { correct: j })} /><input value={o} maxLength={60} onChange={e => setQ(i, { options: q.options.map((x, k) => k === j ? e.target.value : x) })} /><button className="b r" disabled={q.options.length <= 2} onClick={() => setQ(i, { options: q.options.filter((_, k) => k !== j), correct: q.correct === j ? 0 : q.correct > j ? q.correct - 1 : q.correct })}>✖</button></div>)}
      <button className="b" disabled={q.options.length >= 6} onClick={() => setQ(i, { options: [...q.options, ''] })}>➕ Pilihan</button>
      <label>Penjelasan setelah menjawab<textarea rows={2} value={q.explanation} maxLength={300} onChange={e => setQ(i, { explanation: e.target.value })} /></label>
      <label>Gambar: emoji, alamat https, atau unggah (≤512 KB)<input value={q.image_url} onChange={e => setQ(i, { image_url: e.target.value })} placeholder="🐙 atau https://…" /><input type="file" accept="image/*" onChange={e => up(i, e.target.files[0])} /></label>
      <label>Kesulitan<select value={q.difficulty} onChange={e => setQ(i, { difficulty: +e.target.value })}><option value={1}>Mudah</option><option value={2}>Sedang</option><option value={3}>Sulit</option></select></label></div>)}
    <button className="b" onClick={() => setM(x => ({ ...x, questions: [...x.questions, bq()] }))}>➕ Tambah soal</button>
    {err.length > 0 && <ul className="err">{err.map((e, i) => <li key={i}>{e}</li>)}</ul>}
    <div><button className="b g" disabled={busy} onClick={save}>{busy ? 'Menyimpan…' : '💾 Simpan'}</button> <button className="b" onClick={() => done(false)}>Batal</button></div></div>
}
export default function Materials({ d, reload }) {
  const [f, setF] = useState(null), [msg, setMsg] = useState(''), [ask, setAsk] = useState('')
  const run = async fn => { try { await fn(); await reload() } catch (e) { setMsg(e.message) } }
  if (f) return <Form d={d} init={f} done={ok => { setF(null); if (ok) reload() }} />
  const kn = id => d.kingdoms.find(k => k.id === id)?.name, ln = id => d.levels.find(l => l.id === id)?.number
  return <div><button className="b g" onClick={() => setF(blank(d))}>➕ Materi Baru</button>{msg && <p className="err">{msg}</p>}
    <p>{d.mats.length} materi · {d.mats.filter(m => m.published).length} terpublikasi</p>
    <div className="list">{d.mats.map(m => <div className="item" key={m.id}><div><b>{m.published ? '🟢' : '⚪'} {m.title}</b><br /><small>{kn(m.kingdom_id)} · Level {ln(m.level_id)} · {m.questions.length} soal</small></div>
      <div><button className="b" onClick={() => run(() => setPublished(m.id, !m.published))}>{m.published ? 'Tarik' : 'Publikasikan'}</button> <button className="b" onClick={() => setF(fromRow(m))}>Edit</button>
        <button className="b r" onClick={() => ask === m.id ? run(async () => { await deleteMaterial(m.id); setAsk('') }) : setAsk(m.id)}>{ask === m.id ? 'Yakin hapus?' : 'Hapus'}</button></div></div>)}</div></div>
}
