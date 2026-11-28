import { useState } from 'react'
import { supabase as sb } from '../lib/supabase.js'
import { saveMaterial, addLevel, addCategory, deleteMaterial } from './api.js'
import { validateMaterial } from '../data/validate.js'
const FMT = 'petualangan-cerdas-materi'
export default function JsonTools({ d, reload }) {
  const [txt, setTxt] = useState(''), [rep, setRep] = useState(false), [msg, setMsg] = useState(''), [conf, setConf] = useState(false)
  const out = () => {
    const j = JSON.stringify({ format: FMT, version: 2, exported: new Date().toISOString(), materials: d.mats.map(m => ({ title: m.title, kingdom: m.kingdom_id, level: d.levels.find(l => l.id === m.level_id)?.number, category: d.cats.find(c => c.id === m.category_id)?.name || '', published: m.published,
      questions: m.questions.map(q => ({ text: q.text, explanation: q.explanation || '', image_url: q.image_url || '', difficulty: q.difficulty, options: q.answer_options.map(o => o.text), correct: q.answer_options.findIndex(o => o.is_correct) })) })) }, null, 1)
    try { const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([j], { type: 'application/json' })); a.download = 'materi-petualangan-cerdas.json'; a.click() } catch {}
    setTxt(j); setMsg(`✅ ${d.mats.length} materi diekspor.`)
  }
  const imp = async () => {
    let j; try { j = JSON.parse(txt) } catch { return setMsg('❌ Bukan JSON yang valid.') }
    if (!j || j.format !== FMT || !Array.isArray(j.materials)) return setMsg('❌ Format tidak sesuai (bukan ekspor Petualangan Cerdas).')
    const bad = []
    j.materials.forEach((m, i) => { const e = validateMaterial({ ...m, kingdom_id: m.kingdom, level_id: m.level }); if (!d.kingdoms.some(k => k.id === m.kingdom)) e.push('kerajaan tidak dikenal'); if (!Number.isInteger(m.level) || m.level < 1 || m.level > 20) e.push('level 1–20'); if (e.length) bad.push(`Materi #${i + 1}: ${e.join(', ')}`) })
    if (bad.length) return setMsg('❌ Tidak ada yang diimpor. ' + bad.slice(0, 4).join(' | '))
    if (rep && !conf) { setConf(true); return setMsg('⚠️ Yakin MENGGANTI semua materi lama? Tekan Impor sekali lagi.') }
    try {
      if (rep) for (const m of d.mats) await deleteMaterial(m.id)
      const keep = rep ? [] : d.mats, levels = [...d.levels], cats = [...d.cats]; let add = 0, skip = 0
      for (const m of j.materials) {
        let lv = levels.find(l => l.kingdom_id === m.kingdom && l.number === m.level); if (!lv) { lv = await addLevel({ kingdom_id: m.kingdom, number: m.level, published: true }); levels.push(lv) }
        if (keep.some(x => x.title === m.title && x.kingdom_id === m.kingdom && x.level_id === lv.id)) { skip++; continue }
        let cat = m.category && cats.find(c => c.name === m.category); if (m.category && !cat) { cat = await addCategory(m.category); cats.push(cat) }
        await saveMaterial({ title: m.title, kingdom_id: m.kingdom, level_id: lv.id, category_id: cat?.id || '', published: !!m.published, questions: m.questions }); add++
      }
      setMsg(`✅ Impor selesai: ${add} materi ditambahkan, ${skip} dilewati (sudah ada).`); setConf(false); await reload()
    } catch (e) { setMsg('❌ ' + e.message) }
  }
  return <div><div className="card"><h3>📤 Ekspor</h3><button className="b" onClick={out}>Ekspor semua materi (JSON)</button></div>
    <div className="card"><h3>📥 Impor</h3><input type="file" accept=".json,application/json" onChange={e => e.target.files[0]?.text().then(setTxt)} />
      <textarea rows={8} value={txt} onChange={e => setTxt(e.target.value)} placeholder="Tempel JSON di sini" />
      <label className="chk"><input type="checkbox" checked={rep} onChange={e => { setRep(e.target.checked); setConf(false) }} /> Ganti semua materi lama (jika tidak dicentang, materi lama dipertahankan)</label>
      <button className="b g" onClick={imp}>Impor</button>{msg && <p className={msg.startsWith('✅') ? '' : 'err'}>{msg}</p>}<small>Impor tidak pernah menyentuh progres pemain (disimpan di perangkat masing-masing).</small></div></div>
}
