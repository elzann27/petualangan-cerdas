
import { supabase as sb } from '../lib/supabase.js'

const ck = r => {
  if (r.error) throw r.error
  return r.data
}

export async function loadAll() {
  const r = await Promise.all([
    sb.from('kingdoms').select('*').order('sort'),
    sb.from('levels').select('*').order('number'),
    sb.from('categories').select('*').order('name'),
    sb.from('materials')
      .select('*, questions(*, answer_options(*))')
      .order('created_at', { ascending: false })
  ])

  const [kingdoms, levels, cats, mats] = r.map(ck)

  mats.forEach(m => {
    m.questions.sort((a, b) => a.position - b.position)
    m.questions.forEach(q =>
      q.answer_options.sort((a, b) => a.position - b.position)
    )
  })

  return { kingdoms, levels, cats, mats }
}

export async function saveMaterial(m) {
  const base = {
    title: m.title.trim(),
    kingdom_id: m.kingdom_id,
    level_id: m.level_id,
    category_id: m.category_id || null,
    published: !!m.published,
    updated_at: new Date().toISOString()
  }

  const row = m.id
    ? ck(await sb.from('materials').update(base).eq('id', m.id).select().single())
    : ck(await sb.from('materials').insert(base).select().single())

  const keep = m.questions.filter(q => q.id).map(q => q.id)
  const old = ck(await sb.from('questions').select('id').eq('material_id', row.id))
  const drop = old.map(o => o.id).filter(i => !keep.includes(i))

  if (drop.length) {
    ck(await sb.from('questions').delete().in('id', drop))
  }

  for (const [i, q] of m.questions.entries()) {
    const qb = {
      material_id: row.id,
      text: q.text.trim(),
      explanation: q.explanation || null,
      image_url: q.image_url || null,
      difficulty: +q.difficulty || 1,
      position: i
    }

    const qr = q.id
      ? ck(await sb.from('questions').update(qb).eq('id', q.id).select().single())
      : ck(await sb.from('questions').insert(qb).select().single())

    ck(await sb.from('answer_options').delete().eq('question_id', qr.id))

    ck(await sb.from('answer_options').insert(
      q.options.map((t, j) => ({
        question_id: qr.id,
        text: t.trim(),
        is_correct: j === q.correct,
        position: j
      }))
    ))
  }

  return row
}

export const deleteMaterial = async id =>
  ck(await sb.from('materials').delete().eq('id', id))

export const setPublished = async (id, v) =>
  ck(await sb.from('materials').update({ published: v }).eq('id', id))

export const addKingdom = async k =>
  ck(await sb.from('kingdoms').insert(k))

export const setKingdomPublished = async (id, v) =>
  ck(await sb.from('kingdoms').update({ published: v }).eq('id', id))

export const deleteKingdom = async id =>
  ck(await sb.from('kingdoms').delete().eq('id', id))

export const addLevel = async l =>
  ck(await sb.from('levels').insert(l).select().single())

export const setLevelPublished = async (id, v) =>
  ck(await sb.from('levels').update({ published: v }).eq('id', id))

export const deleteLevel = async id =>
  ck(await sb.from('levels').delete().eq('id', id))

export const addCategory = async name =>
  ck(await sb.from('categories').insert({ name }).select().single())

export const deleteCategory = async id =>
  ck(await sb.from('categories').delete().eq('id', id))

export async function uploadImage(file) {
  if (
    !/^image\/(png|jpe?g|webp|gif)$/.test(file.type) ||
    file.size > 524288
  ) {
    throw new Error('Gambar harus PNG/JPG/WebP/GIF dan maksimal 512 KB.')
  }

  const path = `${crypto.randomUUID()}.${file.type.split('/')[1].replace('jpeg', 'jpg')}`

  ck(await sb.storage.from('question-images').upload(path, file, {
    contentType: file.type
  }))

  return sb.storage.from('question-images').getPublicUrl(path).data.publicUrl
}

// Menyimpan nilai dan rincian jawaban pemain
export async function saveQuizResult(result) {
  const payload = {
    player_name: String(result.player_name || '').trim(),
    character_name: String(result.character_name || '').trim(),
    kingdom_id: String(result.kingdom_id || ''),
    kingdom_name: String(result.kingdom_name || ''),
    level_number: Number(result.level_number),
    correct_count: Number(result.correct_count),
    total_questions: Number(result.total_questions),
    score_stars: Number(result.score_stars)
  }

  if (
    !payload.player_name ||
    !payload.character_name ||
    !payload.kingdom_id ||
    !Number.isInteger(payload.level_number) ||
    !Number.isInteger(payload.correct_count) ||
    !Number.isInteger(payload.total_questions) ||
    !Number.isInteger(payload.score_stars) ||
    payload.total_questions <= 0 ||
    payload.correct_count < 0 ||
    payload.correct_count > payload.total_questions
  ) {
    throw new Error('Data hasil permainan tidak valid.')
  }

  const { data: saved, error } = await sb
    .from('quiz_results')
    .insert(payload)
    .select('id')
    .single()

  if (error) throw error

  const answers = (Array.isArray(result.answers) ? result.answers : []).map((a, i) => ({
    result_id: saved.id,
    question_number: Number(a.question_number || i + 1),
    question_text: String(a.question_text || `Soal ${i + 1}`),
    player_answer: String(a.player_answer || 'Tidak ada jawaban'),
    correct_answer: String(a.correct_answer || ''),
    is_correct: Boolean(a.is_correct)
  }))

  if (answers.length) {
    const { error: answerError } = await sb
      .from('quiz_result_answers')
      .insert(answers)

    if (answerError) throw answerError
  }

  return saved
}

// Mengambil hasil pemain tanpa membutuhkan relasi otomatis Supabase
export async function loadQuizResults() {
  const { data: results, error: resultError } = await sb
    .from('quiz_results')
    .select('*')
    .order('created_at', { ascending: false })

  if (resultError) throw resultError

  if (!results || results.length === 0) {
    return []
  }

  const { data: answers, error: answerError } = await sb
    .from('quiz_result_answers')
    .select('*')
    .order('question_number', { ascending: true })

  if (answerError) throw answerError

  return results.map(result => ({
    ...result,
    quiz_result_answers: (answers || []).filter(
      answer => String(answer.result_id) === String(result.id)
    )
  }))
}
