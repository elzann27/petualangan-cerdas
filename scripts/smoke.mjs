// Uji asap: mesin game dapat dimuat, dirender, dan menerima materi dari database.
const el = { innerHTML: '' }, store = {}
globalThis.document = { querySelector: () => el, addEventListener() {} }
globalThis.window = { scrollTo() {} }
globalThis.localStorage = { getItem: k => store[k] ?? null, setItem: (k, v) => { store[k] = v } }
store.pc1 = JSON.stringify({ name: 'Ani', ch: 1, p: { kata: [3, 2, 0, 0, 0], angka: [0, 0, 0, 0, 0], tahu: [0, 0, 0, 0, 0] }, st: {}, last: null, snd: false, mus: false, ach: [] })
const g = await import('../src/game/engine.js')
const ok = (c, m) => { console.log(c ? 'PASS' : 'FAIL', m); if (!c) process.exitCode = 1 }
g.startGame(); ok(el.innerHTML.includes('Petualangan'), 'halaman utama tampil')
ok(g.genAll('kata', 0).length === 5 && g.genAll('tahu', 4).length === 5, 'soal bawaan 5 per level')
for (const k of ['kata', 'angka', 'tahu']) for (let l = 0; l < 5; l++) ok(g.genAll(k, l).every(q => q.t !== 'c' || q.o[q.a] !== undefined), `${k} L${l + 1} kunci valid`)
g.setContent({ kingdoms: [{ id: 'musik', name: 'Kerajaan Musik', emoji: '🎵', color: '#ff0', builtin: false }, { id: 'kata', name: 'x', builtin: true }],
  items: [{ kingdom: 'musik', level: 1, q: 'Alat musik?', opts: ['Gitar', 'Sepatu'], ans: 0, exp: 'Gitar dipetik', cat: 'Musik' }, { kingdom: 'kata', level: 1, q: 'Tambahan?', opts: ['A', 'B'], ans: 1 }] })
ok(g.VK().includes('musik') && g.lvCount('musik') === 1, 'kerajaan baru dari database muncul')
ok(g.genAll('musik', 0).length === 1 && g.genAll('kata', 0).length === 6, 'materi database masuk ke level')
ok(JSON.parse(store.pc1).p.kata[0] === 3, 'progres pemain tidak berubah')
