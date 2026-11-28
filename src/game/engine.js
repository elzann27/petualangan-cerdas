import { saveQuizResult } from '../admin/api.js';
import {KS,LV,CH,GIFTS} from './data/world.js';
import {SY,ALF,EM,SH,HB,TQ} from './data/questions.js';

const def=()=>({name:'',ch:0,p:{kata:[0,0,0,0,0],angka:[0,0,0,0,0],tahu:[0,0,0,0,0]},st:{},last:null,snd:true,mus:true,ach:[]});
let S=def();try{const r=localStorage.getItem('pc1');if(r)S=Object.assign(def(),JSON.parse(r))}catch(e){}
const save=()=>{try{S.ach=ACH.filter(a=>a[2]()).map(a=>a[1]);localStorage.setItem('pc1',JSON.stringify(S))}catch(e){}};
const $=s=>document.querySelector(s),rnd=n=>Math.floor(Math.random()*n),shuf=a=>[...a].sort(()=>Math.random()-.5),samp=(a,n)=>shuf(a).slice(0,n),pk=a=>a[rnd(a.length)];
const stars=()=>Object.values(S.p).flat().reduce((a,b)=>a+b,0),crys=k=>PG(k).every(x=>x>0),ncr=()=>BASE.filter(crys).length,done=()=>Object.values(S.p).flat().filter(x=>x).length,st3=n=>'⭐'.repeat(n)+'☆'.repeat(3-n);
const ACH=[['👣','Langkah Pertama',()=>done()>=1],['⭐','10 Bintang',()=>stars()>=10],['🌟','25 Bintang',()=>stars()>=25],['📚','Kristal Kata',()=>crys('kata')],['🔢','Kristal Angka',()=>crys('angka')],['🌍','Kristal Pengetahuan',()=>crys('tahu')],['🏆','Pahlawan Cilik',()=>ncr()==3]];
const nm=()=>S.name.trim()||'Petualang Kecil';
/* VERSI: ubah VER dan tambahkan baris di CHANGELOG saat ada pembaruan. Data pemain (kunci 'pc1') tidak ikut terhapus. */
const VER='2.0.0',CHANGELOG=[['2.0.0','Versi website online: materi dari database Supabase, login admin, dan panel admin online.'],['1.2.0','Menambah Panel Admin, impor/ekspor materi JSON, dan materi tambahan di dalam game.'],['1.1.0','Menambah watermark kepemilikan, halaman Tentang Game, dan sistem versi.'],['1.0.0','Rilis pertama: 3 kerajaan, 15 level, hadiah, laporan orang tua.']];
const wm=()=>`<div class="wm">© 2026 Ahmad Fauzan. All Rights Reserved.<br>Petualangan Cerdas · Version ${VER}</div>`;
/* AUDIO */
let AC,musT,mi=0;const NT=[523,587,659,784,659,587,523,392,523,659,784,880,784,659,587,523];
function ac(){try{if(!AC)AC=new(window.AudioContext||window.webkitAudioContext)();if(AC.state=='suspended')AC.resume()}catch(e){}return AC}
function tone(f,d=.15,t=0,v=.15,ty='sine',m){if(!(m?S.mus:S.snd))return;const a=ac();if(!a)return;const o=a.createOscillator(),g=a.createGain(),T=a.currentTime+t;o.type=ty;o.frequency.value=f;g.gain.setValueAtTime(v,T);g.gain.exponentialRampToValueAtTime(.001,T+d);o.connect(g);g.connect(a.destination);o.start(T);o.stop(T+d+.05)}
const sfx={click:()=>tone(660,.08),ok:()=>[523,659,784,1047].forEach((f,i)=>tone(f,.18,i*.09,.16)),bad:()=>{tone(330,.18,0,.12,'triangle');tone(262,.25,.15,.1,'triangle')},win:()=>[523,659,784,1047,784,1047,1319].forEach((f,i)=>tone(f,.25,i*.12,.18))};
function startMus(){if(musT)return;ac();musT=setInterval(()=>{tone(NT[mi++%NT.length],.35,0,.05,'triangle',1)},420)}
function stopMus(){clearInterval(musT);musT=null}
/* QUESTIONS */
function mk(p,big,ans,wr,tag){const o=shuf([ans,...wr]);return{t:'c',p,big,o,a:o.indexOf(ans),tag}}
function numW(a,mx){const s=new Set();while(s.size<2){const v=a+(Math.random()<.5?-1:1)*(1+rnd(3));if(v>=1&&v<=mx&&v!=a)s.add(v)}return[...s]}
function gKata(l){const ws=samp(l==3?SY.filter(x=>x.w.length<=5):SY,5),q=[];
 for(let i=0;i<5;i++){const w=ws[i];
  if(l==0){const L=samp('ABCDEIKMOS'.split(''),3);q.push(mk('Cari huruf yang sama!',L[0],L[0],L.slice(1),'Huruf A–Z'))}
  else if(l==1)q.push(mk('Gambar ini dimulai dengan huruf apa?',w.e,w.w[0],samp(ALF.filter(x=>x!=w.w[0]),2),'Huruf A–Z'));
  else if(l==2)q.push(mk('Suku kata apa yang hilang?',w.e+' '+w.a+' - ?',w.b,samp([...new Set(SY.map(x=>x.b))].filter(x=>x!=w.b),2),'Suku kata'));
  else if(l==3||i==4)q.push({t:'a',p:'Susun huruf menjadi kata!',big:w.e,w:w.w,tag:'Menyusun kata'});
  else if(i<2){const p=1+rnd(w.w.length-1);q.push(mk('Lengkapi kata ini!',w.e+' '+w.w.slice(0,p)+'_'+w.w.slice(p+1),w.w[p],samp(ALF.filter(x=>x!=w.w[p]),2),'Melengkapi kata'))}
  else q.push(mk('Bacalah! Gambar yang mana?',w.w,w.e,samp(SY.filter(x=>x.e!=w.e).map(x=>x.e),2),'Membaca kata'));}
 return q}
function gAng(l){const q=[];for(let i=0;i<5;i++){const e=pk(EM);let a,b,n;
 if(l<2){n=l?5+rnd(6):1+rnd(5);q.push(mk('Berapa jumlah benda ini?',e.repeat(n),n,numW(n,l?12:6),'Menghitung & mengenal angka'))}
 else if(l==2){a=1+rnd(5);b=1+rnd(5);q.push(mk('Berapa jumlah semua?',e.repeat(a)+' ➕ '+e.repeat(b),a+b,numW(a+b,12),'Penjumlahan'))}
 else if(l==3&&i<3){a=4+rnd(7);b=1+rnd(a-2);q.push(mk('Ada '+a+', diambil '+b+'. Sisa berapa?',e.repeat(a)+'<br>'+a+' ➖ '+b,a-b,numW(a-b,10),'Pengurangan'))}
 else if(l==3||(l==4&&i==3)){const m=l==3?10:20,o=samp([...Array(m).keys()].map(x=>x+1),3);q.push(mk('Mana angka yang paling besar?','⚖️',Math.max(...o),o.filter(x=>x!=Math.max(...o)),'Membandingkan angka'))}
 else if(i<2){a=6+rnd(8);b=1+rnd(7);q.push(mk('Berapa hasilnya?',a+' ➕ '+b,a+b,numW(a+b,20),'Penjumlahan'))}
 else if(i==2){const s=pk(SH);q.push(mk('Bentuk apakah ini?',s[0],s[1],samp(SH.filter(x=>x!=s).map(x=>x[1]),2),'Bentuk dasar'))}
 else q.push({t:'m',p:'Pasangkan bentuk dengan namanya!',pairs:samp(SH,3),tag:'Bentuk dasar'})}return q}
function gTahu(l){return TQ[l].map(s=>{if(s=='M')return{t:'m',p:'Pasangkan hewan dengan rumahnya!',pairs:samp(HB,3),tag:'Hewan & habitat'};const[p,e,a,x,y,tag]=s.split('|');return mk(p,e,a,[x,y],tag)})}
const GEN={kata:gKata,angka:gAng,tahu:gTahu};
/* GAME STATE */
let scr='home',KC='kata',Q=null,R=null,conf=false,msg='';
const OKM=['Hebat sekali! Kamu berhasil! 🌟','Wah, kamu semakin pintar!','Yeay! Benar sekali!','Keren! Kamu hebat!'],BADM=['Ups, belum tepat. Yuk, coba sekali lagi!','Hampir! Ayo coba lagi, kamu pasti bisa!','Tidak apa-apa, coba lagi ya!'];
function startLevel(k,l){KC=k;Q={k,l,qs:genAll(k,l),i:0,good:0,answers:[]};S.last={k,l};save();initQ();scr='q';msg='Ayo kita mulai, '+nm()+'!'}
function initQ(){const q=Q.qs[Q.i];Q.touched=false;Q.done=false;Q.dis=[];Q.currentAnswer=q.t=='m'?[]:null;Q.currentCorrect=true;Q.ar=q.t=='a'?{pool:shuf(q.w.split('')),slots:[]}:null;Q.m=q.t=='m'?{sel:null,done:[],ri:shuf(q.pairs.map((_,i)=>i))}:null;msg=q.t=='a'?'Ketuk huruf untuk menyusun kata!':q.t=='m'?'Ketuk gambar, lalu ketuk pasangannya!':'Pilih jawaban yang benar!'}
function rec(ok){const q=Q.qs[Q.i],t=S.st[q.tag]=S.st[q.tag]||[0,0,Q.k];t[1]++;if(ok)t[0]++}
function good(){if(Q.done)return;Q.done=true;if(!Q.touched){rec(true);Q.good++}const q=Q.qs[Q.i];const correct=q.t=='c'?String(q.o[q.a]):q.t=='a'?String(q.w):q.pairs.map(p=>p[0]+' → '+p[1]).join('; ');const answer=q.t=='m'?Q.currentAnswer.join('; '):String(Q.currentAnswer??(q.t=='a'?q.w:correct));const visual=String(q.big||'').replace(/<img[^>]*>/gi,'[gambar]').replace(/<[^>]*>/g,' ').replace(/\s+/g,' ').trim();Q.answers[Q.i]={question_number:Q.i+1,question_text:[String(q.p||''),visual].filter(Boolean).join(' — '),player_answer:answer,correct_answer:correct,is_correct:!Q.touched&&Q.currentCorrect};msg=pk(OKM);sfx.ok();save()}
function bad(){if(!Q.touched){rec(false);Q.touched=true}msg=pk(BADM);sfx.bad()}
function finish(){const s=Q.good>=Q.qs.length?3:Q.good>=Q.qs.length*.6?2:1,had=crys(Q.k),hero=ncr()==3;PG(Q.k)[Q.l]=Math.max(PG(Q.k)[Q.l],s);R={s,k:Q.k,l:Q.l,cr:!had&&crys(Q.k),hero:!hero&&ncr()==3,saveStatus:'pending'};save();scr='res';sfx.win();saveQuizResult({player_name:nm(),character_name:CH[S.ch]?.n||'Petualang',kingdom_id:Q.k,kingdom_name:KS[Q.k]?.n||Q.k,level_number:Q.l+1,correct_count:Q.good,total_questions:Q.qs.length,score_stars:s,answers:Q.answers}).then(()=>{if(R){R.saveStatus='saved';if(scr=='res')render()}}).catch(e=>{console.error('Gagal menyimpan hasil permainan:',e);if(R){R.saveStatus='error';R.saveError=e.message||'Gagal menyimpan hasil';if(scr=='res')render()}})}
function act(a,v){
 if(a=='choose'){if(Q.done)return;if(Q.currentAnswer==null)Q.currentAnswer=String(Q.qs[Q.i].o[+v]);+v==Q.qs[Q.i].a?good():(Q.dis.push(+v),bad())}
 else if(a=='tile'){const A=Q.ar,w=Q.qs[Q.i].w;if(Q.done||A.slots.includes(+v)||A.slots.length>=w.length)return;sfx.click();A.slots.push(+v);if(A.slots.length==w.length){const formed=A.slots.map(i=>A.pool[i]).join('');if(Q.currentAnswer==null)Q.currentAnswer=formed;if(formed==w)good();else{Q.currentCorrect=false;bad();const c=Q;setTimeout(()=>{if(Q===c&&!Q.done){A.slots=[];render()}},1000)}}}
 else if(a=='slot'){if(Q.done)return;sfx.click();Q.ar.slots.splice(+v,1)}
 else if(a=='clr'){sfx.click();Q.ar.slots=[]}
 else if(a=='ml'){if(Q.m.done.includes(+v))return;sfx.click();Q.m.sel=+v}
 else if(a=='mr'){const M=Q.m;if(M.sel==null||M.done.includes(+v))return;const pairs=Q.qs[Q.i].pairs;Q.currentAnswer.push(pairs[M.sel][0]+' → '+pairs[+v][1]);if(+v==M.sel){M.done.push(+v);M.sel=null;sfx.ok();if(M.done.length==pairs.length)good()}else{Q.currentCorrect=false;bad();M.sel=null}}
 else if(a=='next'){sfx.click();Q.i++;Q.i>=Q.qs.length?finish():initQ()}
 else{sfx.click();
  if(a=='go'){scr=v;conf=false}
  else if(a=='char'){S.ch=+v;save()}
  else if(a=='kingdom'){KC=v;scr='kingdom'}
  else if(a=='play')startLevel(KC,+v);
  else if(a=='again')startLevel(R.k,R.l);
  else if(a=='nextlv')startLevel(R.k,R.l+1);
  else if(a=='cont'){const l=S.last||{k:'kata',l:0};KC=l.k;scr='kingdom'}
  else if(a=='mus'){S.mus=!S.mus;S.mus?startMus():stopMus();save()}
  else if(a=='snd'){S.snd=!S.snd;save()}
  else if(a=='ask')conf=true;else if(a=='no')conf=false;
  else if(a=='reset'){const sn=S.snd,mu=S.mus;S=def();S.snd=sn;S.mus=mu;conf=false;save();scr='home'}
  else if(a=='gift'){sfx.win()}}
 render();window.scrollTo(0,0)}
document.addEventListener('click',e=>{const t=e.target.closest('[data-act]');if(!t||t.disabled)return;ac();if(S.mus)startMus();act(t.dataset.act,t.dataset.v)});
document.addEventListener('input',e=>{if(e.target.id=='nm'){S.name=e.target.value.slice(0,12);save()}});
/* ===== KONTEN DARI DATABASE =====
 Materi dari Supabase masuk lewat setContent(). Progres pemain (localStorage 'pc1') tidak pernah disentuh di sini. */
const BASE=['kata','angka','tahu'];
const esc=s=>String(s==null?'':s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let C={kingdoms:[],items:[]};
function syncKS(){Object.keys(KS).forEach(k=>{if(KS[k].cu)delete KS[k]});C.kingdoms.forEach(k=>{KS[k.id]={n:k.name,e:k.emoji||'🌟',c:k.color||'#b794f4',cu:1}})}
syncKS();
const act_=k=>C.items.filter(i=>i.active&&i.kingdom==k),levs=k=>[...new Set(act_(k).map(i=>+i.level))].sort((a,b)=>a-b);
const lvCount=k=>KS[k]&&KS[k].cu?levs(k).length:5,VK=()=>Object.keys(KS).filter(k=>lvCount(k)>0),MAXS=()=>VK().reduce((a,k)=>a+lvCount(k)*3,0);
const PG=k=>{const n=lvCount(k);S.p[k]=S.p[k]||[];while(S.p[k].length<n)S.p[k].push(0);return S.p[k]};
const imgH=s=>!s?'':/^https:\/\/[^\s"'<>]+$/.test(s)?`<img src="${esc(s)}" alt="" style="max-height:150px;max-width:100%;border-radius:16px">`:esc(s);
function customQs(k,l){const lv=KS[k].cu?levs(k)[l]:l+1;return act_(k).filter(i=>+i.level==lv).map(i=>{const o=shuf(i.opts.map(esc));return{t:'c',p:esc(i.q),big:imgH(i.img),o,a:o.indexOf(esc(i.opts[i.ans])),tag:i.cat||'Materi tambahan',exp:i.exp}})}
const genAll=(k,l)=>(GEN[k]?GEN[k](l):[]).concat(KS[k]?customQs(k,l):[]);

/* VIEWS */
const hdr=(t,b,bv)=>`<div class="top"><button class="btn sm" data-act="${b}" data-v="${bv||''}">⬅️</button><h2>${t}</h2><span class="pill">⭐ ${stars()}</span></div>`;
const kiko=m=>`<div class="kiko"><span>🦄</span><div class="bub">${m}</div></div>`;
const V={
home:()=>{const c=CH[S.ch];return`<div style="text-align:right"><span class="pill">⭐ ${stars()}</span></div><h1 class="logo">Petualangan<br>Cerdas</h1><div class="sub">Dunia Anak Hebat</div><div class="hero" style="background:${c.c}"><span class="bounce">${c.e}</span></div>${kiko('Halo, '+nm()+'! Ayo kita belajar bersama!')}
<div><button class="btn g big" data-act="cont">▶️ MULAI PETUALANGAN</button></div><div><button class="btn b" data-act="go" data-v="map">🗺️ Peta</button><button class="btn p" data-act="go" data-v="char">🎭 PILIH KARAKTER</button></div><div><button class="btn" data-act="go" data-v="palace">🏆 PENCAPAIAN</button><button class="btn" data-act="go" data-v="set">⚙️ PENGATURAN</button></div><div><button class="btn sm b" data-act="go" data-v="rep">👨‍👩‍👧 Orang Tua / Guru</button><button class="btn sm p" style="margin-left:8px" data-act="go" data-v="about">ℹ️ Tentang Game</button></div>`},
char:()=>`${hdr('Pilih Karakter','go','home')}${kiko('Siapa yang mau jadi petualang?')}<div class="card"><div>Panggilan kamu (boleh dikosongkan):</div><input id="nm" maxlength="12" placeholder="Petualang Kecil" value="${S.name.replace(/"/g,'')}"></div><div class="grid g3">${CH.map((c,i)=>`<button class="ch ${S.ch==i?'sel':''}" style="background:${S.ch==i?'#f1e8ff':c.c}" data-act="char" data-v="${i}"><span class="e bounce">${c.e}</span>${c.n}${S.ch==i?' ✅':''}</button>`).join('')}</div><button class="btn g big" data-act="go" data-v="map">Siap! ➜</button>`,
map:()=>`${hdr('Peta Petualangan','go','home')}${kiko('Pilih kerajaan yang mau kita jelajahi!')}<div class="grid g2">${VK().map(k=>`<button class="kd" style="background:${KS[k].c}" data-act="kingdom" data-v="${k}"><div class="ic">${KS[k].e}</div><b>${KS[k].n}</b><div>${PG(k).filter(x=>x).length}/${lvCount(k)} level ${crys(k)?'💎':''}</div></button>`).join('')}<button class="kd" style="background:#ffa94d" data-act="go" data-v="palace"><div class="ic">🏰</div><b>Istana Bintang</b><div>⭐ ${stars()}/${MAXS()}</div></button></div>`,
kingdom:()=>{const K=KS[KC],P=PG(KC),n=lvCount(KC);return`${hdr(K.n,'go','map')}${kiko(crys(KC)?'Kristal sudah kita dapat! Mau main lagi?':'Selesaikan semua level untuk mendapat kristal ajaib!')}<div class="grid g3">${Array.from({length:n},(_,i)=>{const L=LV[i%5],open=i==0||P[i-1]>0;return`<button class="lv" style="background:${L[2]}" data-act="play" data-v="${i}" ${open?'':'disabled'}><div class="ic">${open?L[0]:'🔒'}</div>Level ${i+1}<br>${L[1]}<br><small>${L[3]}</small><br>${st3(P[i])}</button>`}).join('')}</div><div class="card tr">${crys(KC)?'💎':'<span class="lock">💎</span>'}</div>`},
q:()=>{const q=Q.qs[Q.i],L=LV[Q.l%5];let b='';
 if(q.t=='c')b=`<div class="grid g3">${q.o.map((o,i)=>`<button class="opt ${/\p{Extended_Pictographic}/u.test(o)&&o.length<4?'em':''} ${Q.dis.includes(i)?'dis':''} ${Q.done&&i==q.a?'right':''}" data-act="choose" data-v="${i}">${o}</button>`).join('')}</div>`;
 else if(q.t=='a'){const A=Q.ar;b=`<div>${q.w.split('').map((_,j)=>`<button class="slot" data-act="slot" data-v="${j}">${A.slots[j]!=null?A.pool[A.slots[j]]:''}</button>`).join('')}</div><div style="margin-top:10px">${A.pool.map((c,i)=>`<button class="tile ${A.slots.includes(i)?'used':''}" data-act="tile" data-v="${i}">${c}</button>`).join('')}</div><button class="btn sm p" style="margin-top:10px" data-act="clr">🔄 Ulangi huruf</button>`}
 else{const M=Q.m;b=`<div class="grid g2"><div>${q.pairs.map((p,i)=>`<button class="mt ${M.done.includes(i)?'ok':''} ${M.sel==i?'sel':''}" data-act="ml" data-v="${i}" style="font-size:44px">${p[0]}</button>`).join('')}</div><div>${M.ri.map(i=>`<button class="mt ${M.done.includes(i)?'ok':''}" data-act="mr" data-v="${i}">${q.pairs[i][1]}</button>`).join('')}</div></div>`}
 return`<div class="top"><button class="btn sm" data-act="kingdom" data-v="${Q.k}">⬅️</button><h2>${L[0]} ${L[1]}</h2><span class="pill">${Q.i+1}/${Q.qs.length}</span></div><div class="dots">${Q.qs.map((_,i)=>`<span class="dot ${i<Q.i||(i==Q.i&&Q.done)?'on':''} ${i==Q.i?'cur':''}"></span>`).join('')}</div>${kiko(msg)}<div class="card" style="background:${L[2]}"><div class="prompt">${q.p}</div><div class="bigq">${q.big||''}</div>${b}</div>${Q.done&&q.exp?`<div class="bub" style="margin:8px auto">💡 ${esc(q.exp)}</div>`:''}${Q.done?`<button class="btn g big" data-act="next">${Q.i==Q.qs.length-1?'Selesai 🎉':'Lanjut ➜'}</button><div class="burst">⭐🌟⭐</div>`:''}`},
res:()=>`<h1 class="logo" style="font-size:52px">Level Selesai!</h1>${R.saveStatus=='pending'?'<p class="bub">⏳ Menyimpan hasil permainan...</p>':R.saveStatus=='saved'?'<p class="bub">☁️ Hasil berhasil disimpan.</p>':R.saveStatus=='error'?'<p class="bub">⚠️ Hasil belum tersimpan: '+esc(R.saveError||'Periksa koneksi Supabase')+'</p>':''}<div class="tr bounce" style="font-size:80px">${st3(R.s)}</div>${kiko(R.hero?'Hore! Kamu adalah PAHLAWAN CILIK! 🏆':R.cr?'Kamu mendapat kristal ajaib! 💎':'Wah, kamu semakin pintar!')}${R.cr?`<div class="card tr bounce">💎 ${KS[R.k].n}</div>`:''}${R.hero?`<div class="card" style="font-size:36px">🏆 Gelar baru: <b>Pahlawan Cilik</b></div>`:''}<div><button class="btn b" data-act="again">🔁 Ulangi</button>${R.l<lvCount(R.k)-1?'<button class="btn g" data-act="nextlv">Level Berikutnya ➜</button>':''}</div><button class="btn" data-act="kingdom" data-v="${R.k}">🗺️ Kembali</button>`,
palace:()=>`${hdr('Istana Bintang','go','map')}${kiko(ncr()==3?'Kamu Pahlawan Cilik! Hebat sekali!':'Kumpulkan bintang dan kristal ya!')}<div class="card"><div class="tr">⭐ ${stars()} / ${MAXS()}</div><div class="bar"><i style="width:${stars()/MAXS()*100}%"></i></div><h3>Kristal Ajaib</h3><div class="tr">${VK().map(k=>crys(k)?'💎':'<span class="lock">💎</span>').join(' ')}</div>${ncr()==3?'<h2>🏆 Pahlawan Cilik</h2>':''}</div><div class="card"><h3>Hadiah</h3><div class="grid g3">${GIFTS.map(g=>stars()>=g[0]?`<button class="ch" data-act="gift"><span class="e bounce">${g[1]}</span>${g[2]}</button>`:`<div class="ch"><span class="e lock">🎁</span>butuh ${g[0]} ⭐</div>`).join('')}</div></div><div class="card"><h3>Piala Pencapaian</h3><div class="grid g3">${ACH.map(a=>`<div class="ch ${a[2]()?'':'lock'}"><span class="e">${a[0]}</span>${a[1]}</div>`).join('')}</div></div>`,
set:()=>`${hdr('Pengaturan','go','home')}<div class="card"><button class="btn ${S.mus?'g':''}" data-act="mus">🎵 Musik: ${S.mus?'ON':'OFF'}</button><button class="btn ${S.snd?'g':''}" data-act="snd">🔊 Suara: ${S.snd?'ON':'OFF'}</button></div><div class="card"><button class="btn b" data-act="go" data-v="about">ℹ️ Tentang Game</button></div><div class="card"><a class="btn sm" href="#/admin" style="text-decoration:none;display:inline-block">🔧 Admin (Pembuat Game)</a></div><div class="card"><button class="btn p" data-act="ask">🗑️ Main dari Awal</button></div>`,
about:()=>`${hdr('Tentang Game','go','home')}<div class="hero" style="background:#f1e8ff;width:130px;height:130px;font-size:76px"><span class="bounce">🦄</span></div><div class="card about"><h2 style="margin:0">Petualangan Cerdas – Dunia Anak Hebat</h2><div><span class="ver">Version ${VER}</span></div><p><b>Created by Ahmad Fauzan</b></p><p><b>Tujuan:</b> membantu anak belajar membaca, berhitung, dan mengenal dunia sekitar lewat petualangan yang menyenangkan, tanpa tekanan waktu.</p><p><b>Sasaran usia:</b> 5–7 tahun.</p><p><b>Materi pembelajaran:</b></p><ul><li>📚 Kerajaan Kata: huruf A–Z, suku kata, menyusun dan melengkapi kata, membaca kata sederhana.</li><li>🔢 Kerajaan Angka: angka 1–20, menghitung, penjumlahan, pengurangan, membandingkan, bentuk dasar.</li><li>🌍 Kerajaan Pengetahuan: hewan dan habitatnya, buah dan sayur, warna, tubuh, kendaraan, alam, benda sehari-hari, hidup bersih.</li></ul></div><div class="card about"><h3 style="margin:0">Riwayat Versi</h3><ul>${CHANGELOG.map(c=>`<li><b>${c[0]}</b> – ${c[1]}</li>`).join('')}</ul></div>`,
rep:()=>{const tg=Object.entries(S.st),ok=tg.filter(([,v])=>v[1]>0&&v[0]/v[1]>=.7),no=tg.filter(([,v])=>v[1]>0&&v[0]/v[1]<.7);return`${hdr('Laporan Perkembangan','go','home')}<div class="card"><b>Level selesai: ${done()}/${MAXS()/3} · Bintang: ${stars()}/45 · Kristal: ${ncr()}/3</b>${VK().map(k=>`<div class="row"><span>${KS[k].e} ${KS[k].n.replace('Kerajaan ','')}</span><div class="bar"><i style="width:${PG(k).filter(x=>x).length/lvCount(k)*100}%"></i></div><span style="min-width:40px">${PG(k).filter(x=>x).length}/${lvCount(k)}</span></div>`).join('')}</div><div class="card"><h3>Akurasi per materi</h3>${tg.length?tg.map(([t,v])=>`<div class="row"><span>${t}</span><div class="bar"><i style="width:${Math.round(v[0]/v[1]*100)}%"></i></div><span style="min-width:44px">${Math.round(v[0]/v[1]*100)}%</span></div>`).join(''):'Belum ada data. Ajak anak bermain dulu ya!'}</div><div class="card"><h3>✅ Sudah dikuasai</h3>${ok.map(([t])=>`<span class="tag">${t}</span>`).join('')||'-'}<h3>🌱 Perlu dilatih</h3>${no.map(([t])=>`<span class="tag n">${t}</span>`).join('')||'-'}<p><small>Dikuasai = benar pada percobaan pertama ≥ 70%. Data hanya tersimpan di perangkat ini dan tidak ada data pribadi yang dikumpulkan.</small></p></div>`}};
function render(){$('#app').innerHTML=V[scr]()+wm()+(conf?`<div class="mod"><div class="card"><h2>Mulai dari awal?</h2><p>Semua bintang dan kristal akan dihapus.</p><button class="btn p" data-act="reset">Ya, ulangi</button><button class="btn g" data-act="no">Tidak</button></div></div>`:'')}
export {genAll,lvCount,VK};
export function startGame(){render()}
export function setContent(d){C={kingdoms:(d.kingdoms||[]).filter(k=>!k.builtin).map(k=>({id:k.id,name:k.name,emoji:k.emoji,color:k.color})),items:(d.items||[]).filter(i=>i&&Array.isArray(i.opts)).map(i=>({...i,active:true,level:+i.level,diff:+i.diff||1}))};syncKS();render()}
