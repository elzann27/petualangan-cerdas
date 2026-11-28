// Validasi materi (dipakai form admin dan impor JSON)
export function validateMaterial(m) {
  const e = []
  if (!String(m.title || '').trim()) e.push('Judul materi kosong')
  if (!m.kingdom_id) e.push('Pilih kerajaan')
  if (!m.level_id) e.push('Pilih level')
  if (!Array.isArray(m.questions) || !m.questions.length) e.push('Minimal 1 pertanyaan')
  ;(m.questions || []).forEach((q, i) => {
    const n = `Soal ${i + 1}: `, o = (q.options || []).map(x => String(x).trim())
    if (!String(q.text || '').trim()) e.push(n + 'pertanyaan kosong')
    if (o.length < 2 || o.length > 6 || o.some(x => !x)) e.push(n + 'butuh 2–6 pilihan, tidak boleh kosong')
    else if (new Set(o).size !== o.length) e.push(n + 'ada pilihan yang sama')
    if (!Number.isInteger(q.correct) || q.correct < 0 || q.correct >= o.length) e.push(n + 'jawaban benar belum dipilih')
    if (![1, 2, 3].includes(+q.difficulty || 1)) e.push(n + 'kesulitan 1–3')
  })
  return e
}
