(function(){try{var l=document.createElement('link');l.rel='icon';l.type='image/svg+xml';l.href=new URL('favicon.svg',document.currentScript.src).href;document.head.appendChild(l)}catch(e){}})();
/* znohub.junior · interactive flashcards engine
   One engine for every lesson. A lesson folder holds index.html, lesson.json and img/<word id>.jpg (one picture per word). */
(function(){
'use strict';
var ASSETS=new URL('.',document.currentScript.src).href;
var BRAND={logo:ASSETS+'logo.png',arrow:ASSETS+'arrow.png'};
function nbsp(t){return String(t).replace(/(^|[\s(])([^\s]{1,2})\s/g,'$1$2\u00a0').replace(/(^|[\s(])([^\s]{1,2})\s/g,'$1$2\u00a0')}
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
var root=document.getElementById('fc');
function shell(data){
  var badges=[data.course,data.type].filter(Boolean);
  root.innerHTML='<header class="hero"><div class="hero-in"><div class="hero-l"><img class="logo" src="'+BRAND.logo+'" alt="znohub.junior">'+
    (badges.length?'<div class="badges">'+badges.map(function(b,i){return '<span class="badge '+(i===0?'lime':'white')+'">'+esc(b)+'</span>'}).join('')+'</div>':'')+
    '<h1>'+(data.title?esc(nbsp(data.title)):'Урок')+'</h1></div><img class="arrow" src="'+BRAND.arrow+'" alt=""></div></header><main id="app"><p class="loading">Завантажуємо урок…</p></main>';
  if(data.title)document.title=data.title+' · znohub.junior';
}
function fail(){
  var app=document.getElementById('app');
  var html='<a class="linkbtn" href="../">← До списку уроків</a><div class="err">Не вдалося завантажити урок. Перевір інтернет і онови сторінку</div>';
  if(app)app.innerHTML=html;else root.innerHTML='<main id="app">'+html+'</main>';
}
fetch('lesson.json',{cache:'no-cache'}).then(function(r){if(!r.ok)throw new Error(r.status);return r.json()}).then(function(data){
  shell(data);
  var IMG={};
  if(data.imgShape==='wide')root.classList.add('fc-wide');
  if(data.kind==='grammar'){runGrammar(data);return}
  if(data.images!==false)data.words.forEach(function(w){IMG[w.id]='img/'+(w.img||w.id+'.jpg')});
  run(data,IMG);
}).catch(fail);

function run(DATA,IMG){


const NB=' ';
const WORDS=DATA.words.map(w=>Object.assign({},w,{t:w.group}));
const BY=Object.fromEntries(WORDS.map(w=>[w.id,w]));
const app=document.getElementById('app');
const GROUPS=DATA.groups||[];
const HASIMG=DATA.images!==false;

/* helpers */
const $=(s,r=document)=>r.querySelector(s);
const $$=(s,r=document)=>[...r.querySelectorAll(s)];
function shuffle(a){a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
function sample(a,n){return shuffle(a).slice(0,n)}
const store={
  get(k,d){try{const v=localStorage.getItem(k);return v?JSON.parse(v):d}catch(e){return d}},
  set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}
};
const LESSON_ID=DATA.id;
const K_KNOWN='znohub-junior-'+LESSON_ID+'-known', K_BEST='znohub-junior-'+LESSON_ID+'-best';
let known=new Set(store.get(K_KNOWN,[]).filter(id=>BY[id]));
const saveKnown=()=>store.set(K_KNOWN,[...known]);
function setBest(mode,score,total){
  const b=store.get(K_BEST,{});
  const prev=b[mode];
  if(!prev||score/total>prev.s/prev.t){b[mode]={s:score,t:total};store.set(K_BEST,b)}
}

const ICON={
  back:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>',
  speaker:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5H4z" fill="currentColor"/><path d="M15.5 9a4 4 0 010 6M18 6.5a8 8 0 010 11"/></svg>',
  star:(on)=>`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.5l2.9 6.1 6.6.8-4.9 4.6 1.3 6.6L12 17.3 6.1 20.6l1.3-6.6L2.5 9.4l6.6-.8z" fill="${on?'#0C00FF':'#E2E0FF'}"/></svg>`
};
const canSpeak='speechSynthesis' in window;
function speak(text){
  try{
    if(!canSpeak)return;
    speechSynthesis.cancel();
    const u=new SpeechSynthesisUtterance(text);
    u.lang='en-US';u.rate=.85;
    speechSynthesis.speak(u);
  }catch(e){}
}
const speakBtn=(text,label)=>canSpeak?`<button type="button" class="speak" data-say="${text}" aria-label="${label||'Послухати'}">${ICON.speaker}</button>`:'';
function bindSay(root){
  $$('[data-say]',root).forEach(b=>b.addEventListener('click',e=>{e.stopPropagation();speak(b.dataset.say)}));
}
function topbar(title,right){
  return `<div class="topbar"><button type="button" class="btn small" id="toMenu">${ICON.back}Меню</button><div class="t">${title}</div>${right?`<div class="count" id="tcount">${right}</div>`:''}</div>`;
}
function bindMenu(){const b=$('#toMenu');if(b)b.addEventListener('click',()=>{speechCancel();home()})}
function speechCancel(){try{if(canSpeak)speechSynthesis.cancel()}catch(e){}}
function show(html){app.innerHTML=html;window.scrollTo({top:0})}

/* home */
const MODES=HASIMG?[
  {id:'flash',title:'Флешкартки',desc:'Переверни картку, послухай слово й запам’ятай'},
  {id:'photo',title:'Що на фото?',desc:'Подивись на фото й обери англійське слово'},
  {id:'pic',title:'Знайди картинку',desc:'Прочитай слово й обери правильне фото'},
  {id:'match',title:'Пари',desc:'Поєднай фото зі словом якомога швидше'}
]:[
  {id:'flash',title:'Флешкартки',desc:'Прочитай і послухай слово, переверни картку й перевір переклад'},
  {id:'tr',title:'Обери переклад',desc:'Прочитай англійське слово й обери переклад'},
  {id:'word',title:'Знайди слово',desc:'Прочитай переклад й обери англійське слово'},
  {id:'listen',title:'Послухай і обери',desc:'Послухай слово й обери, як воно пишеться'},
  {id:'match',title:'Пари',desc:'Поєднай слово з перекладом якомога швидше'}
];
function home(){
  const best=store.get(K_BEST,{});
  const n=known.size,total=WORDS.length;
  show(`
    <a class="linkbtn" href="../" style="display:inline-block;margin-bottom:12px">← До списку уроків</a>
    <p class="lead">Вивчи слова з уроку: переверни картки, а потім перевір себе в тестах.</p>
    <div class="progress-card">
      <div class="pc-text">Знаю ${n} з${NB}${total} слів <span>${n===total?'Чудово, усе вивчено!':n?'Так тримати!':'Почни з флешкарток'}</span></div>
      <div class="bar" role="progressbar" aria-valuemin="0" aria-valuemax="${total}" aria-valuenow="${n}"><i style="width:${n/total*100}%"></i></div>
      ${n?'<button type="button" class="linkbtn" id="reset">Почати спочатку</button>':''}
    </div>
    <div class="modes">
      ${MODES.map((m,i)=>{
        const b=best[m.id];
        return `<button type="button" class="mode" data-mode="${m.id}">
          <span class="num">${i+1}</span>
          <span><h2>${m.title}</h2><p>${m.desc}</p>${b?`<span class="best">${m.id==='match'?`Найкращий результат: ${b.s} з${NB}3 зірок`:`Найкращий результат: ${b.s} з${NB}${b.t}`}</span>`:''}</span>
        </button>`}).join('')}
    </div>`);
  $$('[data-mode]').forEach(b=>b.addEventListener('click',()=>start(b.dataset.mode)));
  const r=$('#reset');
  if(r)r.addEventListener('click',()=>{known=new Set();saveKnown();store.set(K_BEST,{});home()});
}
function start(mode){
  ({flash:flashcards,photo:()=>runQuiz(photoQuiz()),pic:()=>runQuiz(picQuiz()),tr:()=>runQuiz(trQuiz()),word:()=>runQuiz(wordQuiz()),listen:()=>runQuiz(listenQuiz()),match:matchGame})[mode]();
}

/* flashcards */
function flashcards(filter='all',idsOverride){
  const decks={
    all:{label:'Усі слова',ids:WORDS.map(w=>w.id)}
  };
  if(GROUPS.length>1)GROUPS.forEach(g=>{decks['g-'+g.id]={label:g.label,ids:WORDS.filter(w=>w.t===g.id).map(w=>w.id)}});
  decks.learn={label:'Ще вчу',ids:WORDS.filter(w=>!known.has(w.id)).map(w=>w.id)};
  const ids=idsOverride||shuffle(decks[filter].ids);
  let i=0;const again=[];let gotIt=0;
  const chips=()=>`<div class="chips" role="group" aria-label="Набір карток">${Object.entries(decks).map(([k,d])=>`<button type="button" class="chip" data-deck="${k}" aria-pressed="${!idsOverride&&k===filter}"${d.ids.length?'':' disabled'}>${d.label} · ${d.ids.length}</button>`).join('')}</div>`;
  function card(){
    if(i>=ids.length)return done();
    const w=BY[ids[i]];
    show(`
      ${topbar('Флешкартки',`${i+1} з${NB}${ids.length}`)}
      ${i===0?chips():''}
      <div class="bar" style="margin-bottom:20px"><i style="width:${i/ids.length*100}%"></i></div>
      <div class="flip" id="flip">
        <div class="flip-btn" id="flipBtn" role="button" tabindex="0" aria-label="Перевернути картку">
          ${HASIMG?`<div class="face front"><img src="${IMG[w.id]}" alt=""><span class="hint">Натисни, щоб перевернути</span></div>
          <div class="face back"><div class="w">${w.en}</div><div class="u">${w.uk}</div>${speakBtn(w.en,'Послухати слово '+w.en)}</div>`:`<div class="face front text"><div class="w">${w.en}</div>${speakBtn(w.en,'Послухати слово '+w.en)}<span class="hint">Натисни, щоб перевернути</span></div>
          <div class="face back"><div class="w">${w.uk}</div><div class="u">${w.en}</div></div>`}
        </div>
      </div>
      <div class="flip-actions">
        <button type="button" class="btn" id="learn">Ще вчу</button>
        <button type="button" class="btn primary" id="know">Знаю</button>
      </div>`);
    bindMenu();bindSay(app);
    const flipIt=()=>{
      const f=$('#flip');f.classList.toggle('flipped');
      if(HASIMG&&f.classList.contains('flipped'))speak(w.en);
    };
    $('#flipBtn').addEventListener('click',flipIt);
    $('#flipBtn').addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();flipIt()}});
    $('#know').addEventListener('click',()=>{known.add(w.id);saveKnown();gotIt++;i++;card()});
    $('#learn').addEventListener('click',()=>{known.delete(w.id);saveKnown();again.push(w.id);i++;card()});
    $$('[data-deck]').forEach(c=>c.addEventListener('click',()=>flashcards(c.dataset.deck)));
  }
  function done(){
    show(`
      ${topbar('Флешкартки')}
      <div class="res">
        <div class="score">${gotIt}<small> з${NB}${ids.length}</small></div>
        <p class="msg">${again.length?`Слів, які ще вчиш: ${again.length}. Повтори їх ще раз!`:'Усі слова з цього набору вже знаєш!'}</p>
        ${again.length?`<div class="miss">${again.map(id=>`<span>${BY[id].en} <em>${BY[id].uk}</em></span>`).join('')}</div>`:''}
        <div class="row">
          ${again.length?'<button type="button" class="btn primary" id="rep">Повторити ці слова</button>':'<button type="button" class="btn primary" id="tests">До тестів</button>'}
          <button type="button" class="btn" id="again">Почати знову</button>
        </div>
      </div>`);
    bindMenu();
    const rep=$('#rep');if(rep)rep.addEventListener('click',()=>flashcards('all',shuffle(again)));
    const t=$('#tests');if(t)t.addEventListener('click',home);
    $('#again').addEventListener('click',()=>flashcards('all'));
  }
  card();
}

/* quiz engine */
function distractors(w,n,from){
  const pool=WORDS.filter(x=>x.id!==w.id);
  const same=shuffle(pool.filter(x=>x.t===w.t));
  const other=shuffle(pool.filter(x=>x.t!==w.t));
  return [...same,...other].slice(0,n);
}
function photoQuiz(){
  const qs=sample(WORDS,10).map(w=>({
    id:w.id,
    prompt:`<img class="big" src="${IMG[w.id]}" alt=""><div class="ask">Що на фото?</div>`,
    opts:shuffle([w,...distractors(w,3)]).map(x=>({html:x.en,ok:x.id===w.id})),
    said:w.en,
    good:`Правильно! <b>${w.en}</b> — ${w.uk}`,
    bad:`Це <b>${w.en}</b> — ${w.uk}`
  }));
  return {mode:'photo',title:'Що на фото?',qs};
}
function trQuiz(){
  const qs=sample(WORDS,Math.min(10,WORDS.length)).map(w=>({
    id:w.id,
    prompt:`<div class="ask">Обери переклад</div><div class="word">${w.en}${speakBtn(w.en,'Послухати слово '+w.en)}</div>`,
    opts:shuffle([w,...distractors(w,3)]).map(x=>({html:x.uk,ok:x.id===w.id})),
    said:w.en,
    good:`Правильно! <b>${w.en}</b> — ${w.uk}`,
    bad:`<b>${w.en}</b> — ${w.uk}`
  }));
  return {mode:'tr',title:'Обери переклад',qs};
}
function wordQuiz(){
  const qs=sample(WORDS,Math.min(10,WORDS.length)).map(w=>({
    id:w.id,
    prompt:`<div class="ask">Як англійською</div><div class="word">${w.uk}</div>`,
    opts:shuffle([w,...distractors(w,3)]).map(x=>({html:x.en,ok:x.id===w.id})),
    said:w.en,
    good:`Правильно! <b>${w.en}</b> — ${w.uk}`,
    bad:`<b>${w.en}</b> — ${w.uk}`
  }));
  return {mode:'word',title:'Знайди слово',qs};
}
function listenQuiz(){
  const qs=sample(WORDS,Math.min(10,WORDS.length)).map(w=>({
    id:w.id,
    prompt:`<div class="ask">Послухай слово й обери, як воно пишеться</div><div class="word">${speakBtn(w.en,'Послухати слово ще раз')}</div>`,
    autoSay:w.en,
    opts:shuffle([w,...distractors(w,3)]).map(x=>({html:x.en,ok:x.id===w.id})),
    said:w.en,
    good:`Правильно! <b>${w.en}</b> — ${w.uk}`,
    bad:`Це було <b>${w.en}</b> — ${w.uk}`
  }));
  return {mode:'listen',title:'Послухай і обери',qs};
}
function picQuiz(){
  const qs=sample(WORDS,10).map(w=>({
    id:w.id,
    prompt:`<div class="ask">Знайди на фото</div><div class="word">${w.en}${speakBtn(w.en,'Послухати слово '+w.en)}</div>`,
    opts:shuffle([w,...distractors(w,3)]).map(x=>({html:`<img src="${IMG[x.id]}" alt="">`,pic:true,ok:x.id===w.id})),
    said:w.en,
    good:`Правильно! <b>${w.en}</b> — ${w.uk}`,
    bad:`Правильне фото підсвічено: <b>${w.en}</b> — ${w.uk}`,
    grid:true
  }));
  return {mode:'pic',title:'Знайди картинку',qs};
}
function runQuiz(cfg,isRetry){
  const qs=cfg.qs;let i=0,score=0;const missed=[];
  function render(){
    const q=qs[i];
    const optsHtml=q.opts.map((o,k)=>`<button type="button" class="opt${o.pic?' pic':''}" data-k="${k}"${o.pic?` aria-label="Варіант ${k+1}"`:''}>${o.html}</button>`).join('');
    show(`
      ${topbar(cfg.title+(isRetry?' · помилки':''),`${i+1} з${NB}${qs.length}`)}
      <div class="bar" style="margin-bottom:18px"><i style="width:${i/qs.length*100}%"></i></div>
      <div class="q">
        <div class="q-prompt">${q.prompt}</div>
        <div class="opts" id="opts">${optsHtml}</div>
        <div id="after"></div>
      </div>`);
    bindMenu();bindSay(app);
    $$('.opt').forEach(b=>b.addEventListener('click',()=>answer(+b.dataset.k)));
    if(q.autoSay)setTimeout(()=>speak(q.autoSay),250);
  }
  function answer(k){
    const q=qs[i];const o=q.opts[k];
    $$('.opt').forEach((b,n)=>{
      b.disabled=true;
      if(q.opts[n].ok)b.classList.add('ok');
      else if(n===k)b.classList.add('no');
      else b.classList.add('dim');
    });
    if(o.ok)score++;else{missed.push(q);if(BY[q.id]&&known.has(q.id)){known.delete(q.id);saveKnown()}}
    const last=i===qs.length-1;
    $('#after').innerHTML=`
      <div class="fb ${o.ok?'good':'bad'}" role="status">
        <div class="msg">${o.ok?q.good:'Не зовсім. '+q.bad}</div>
        ${q.said?speakBtn(q.said,'Послухати слово '+q.said):''}
      </div>
      <div class="next"><button type="button" class="btn primary" id="nx">${last?'Дивитись результат':'Далі'}</button></div>`;
    bindSay($('#after'));
    if(o.ok&&q.said)speak(q.said);
    const nx=$('#nx');nx.focus({preventScroll:false});
    nx.addEventListener('click',()=>{i++;i<qs.length?render():finish()});
  }
  function finish(){
    if(!isRetry)setBest(cfg.mode,score,qs.length);
    const pct=score/qs.length;
    const stars=pct===1?3:pct>=.7?2:pct>=.4?1:0;
    const msg=pct===1?'Без жодної помилки!':pct>=.7?'Дуже добре! Повтори помилки, і наступного разу буде без жодної':pct>=.4?'Непогано! Повтори помилки й спробуй ще раз':'Це лише початок. Повтори картки й спробуй ще раз';
    show(`
      ${topbar(cfg.title)}
      <div class="res">
        <div class="stars" aria-label="${stars} з 3 зірок">${[0,1,2].map(n=>ICON.star(n<stars)).join('')}</div>
        <div class="score">${score}<small> з${NB}${qs.length}</small></div>
        <p class="msg">${msg}</p>
        ${missed.length?`<div class="miss">${missed.map(q=>{const w=BY[q.id];return `<span>${w.en} <em>${w.uk}</em></span>`}).join('')}</div>`:''}
        <div class="row">
          ${missed.length?'<button type="button" class="btn primary" id="retry">Повторити помилки</button>':''}
          <button type="button" class="btn${missed.length?'':' primary'}" id="again">Пройти ще раз</button>
          <button type="button" class="btn" id="menu2">До меню</button>
        </div>
      </div>`);
    bindMenu();
    const r=$('#retry');
    if(r)r.addEventListener('click',()=>runQuiz({...cfg,qs:shuffle(missed.map(q=>({...q,opts:shuffle(q.opts)})))},true));
    $('#again').addEventListener('click',()=>start(cfg.mode));
    $('#menu2').addEventListener('click',home);
  }
  render();
}

/* match */
function matchGame(){
  const picked=sample(WORDS,6);
  const tiles=shuffle(picked.flatMap(w=>[{id:w.id,kind:HASIMG?'img':'uk'},{id:w.id,kind:'txt'}]));
  let sel=null,tries=0,found=0,lock=false;
  function draw(){
    show(`
      ${topbar('Пари',`Знайдено ${found} з${NB}6`)}
      <div class="bar" style="margin-bottom:18px"><i style="width:${found/6*100}%"></i></div>
      <div class="q"><p style="margin:0 0 14px;text-align:center;font-weight:500">${HASIMG?'Поєднай фото зі словом':'Поєднай слово з перекладом'}</p>
        <div class="mgrid" id="g">
          ${tiles.map((t,k)=>`<button type="button" class="tile${t.kind==='uk'?' uk':''}" data-k="${k}"${t.kind==='img'?' aria-label="Фото"':''}>${t.kind==='img'?`<img src="${IMG[t.id]}" alt="">`:t.kind==='uk'?BY[t.id].uk:BY[t.id].en}</button>`).join('')}
        </div>
      </div>`);
    bindMenu();
    $$('.tile').forEach(b=>b.addEventListener('click',()=>pick(+b.dataset.k)));
  }
  function pick(k){
    if(lock)return;
    const t=tiles[k],el=$(`[data-k="${k}"]`);
    if(t.done)return;
    if(sel===null){sel=k;el.classList.add('sel');if(t.kind==='txt')speak(BY[t.id].en);return}
    if(sel===k){sel=null;el.classList.remove('sel');return}
    const a=tiles[sel],ae=$(`[data-k="${sel}"]`);
    tries++;
    if(a.id===t.id&&a.kind!==t.kind){
      a.done=t.done=true;found++;
      ae.classList.remove('sel');ae.classList.add('done');el.classList.add('done');
      ae.disabled=el.disabled=true;sel=null;
      speak(BY[t.id].en);
      $('#tcount').textContent=`Знайдено ${found} з${NB}6`;
      $('.bar>i').style.width=found/6*100+'%';
      if(found===6)setTimeout(finish,700);
    }else{
      lock=true;
      el.classList.add('shake');ae.classList.add('shake');ae.classList.remove('sel');
      setTimeout(()=>{el.classList.remove('shake');ae.classList.remove('shake');sel=null;lock=false},450);
    }
  }
  function finish(){
    const miss=tries-6;
    const stars=miss===0?3:miss<=3?2:1;
    const plural=n=>{const a=n%10,b=n%100;return a===1&&b!==11?'спроба':(a>=2&&a<=4&&(b<10||b>=20))?'спроби':'спроб'};
    setBest('match',stars,3);
    show(`
      ${topbar('Пари')}
      <div class="res">
        <div class="stars" aria-label="${stars} з 3 зірок">${[0,1,2].map(n=>ICON.star(n<stars)).join('')}</div>
        <div class="score">${tries}<small> ${plural(tries)}</small></div>
        <p class="msg">${miss===0?'Без жодної помилки!':miss<=3?'Дуже добре! Спробуй ще раз, щоб не помилитись жодного разу':'Усі пари знайдено! Спробуй ще раз, щоб помилятися менше'}</p>
        <div class="row">
          <button type="button" class="btn primary" id="again">Грати ще раз</button>
          <button type="button" class="btn" id="menu2">До меню</button>
        </div>
      </div>`);
    bindMenu();
    $('#again').addEventListener('click',matchGame);
    $('#menu2').addEventListener('click',home);
  }
  draw();
}

home();
}

/* grammar and speaking lessons: rule cards, a multiple-choice test, sentence building */
function runGrammar(DATA){
const NB='\u00a0';
const app=document.getElementById('app');
const $=(s,r=document)=>r.querySelector(s);
const $$=(s,r=document)=>[...r.querySelectorAll(s)];
function shuffle(a){a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a}
const store={get(k,d){try{const v=localStorage.getItem(k);return v?JSON.parse(v):d}catch(e){return d}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}};
const K_BEST='znohub-junior-'+DATA.id+'-best';
function setBest(mode,s,t){const b=store.get(K_BEST,{});const p=b[mode];if(!p||s/t>p.s/p.t){b[mode]={s:s,t:t};store.set(K_BEST,b)}}
const canSpeak='speechSynthesis' in window;
function speak(t){try{if(!canSpeak)return;speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(t.replace(/<[^>]+>/g,''));u.lang='en-US';u.rate=.85;speechSynthesis.speak(u)}catch(e){}}
const SPK='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5H4z" fill="currentColor"/><path d="M15.5 9a4 4 0 010 6M18 6.5a8 8 0 010 11"/></svg>';
const BACK='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>';
const star=on=>`<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2.5l2.9 6.1 6.6.8-4.9 4.6 1.3 6.6L12 17.3 6.1 20.6l1.3-6.6L2.5 9.4l6.6-.8z" fill="${on?'#0C00FF':'#E2E0FF'}"/></svg>`;
const spk=(t)=>canSpeak?`<button type="button" class="speak" data-say="${t.replace(/<[^>]+>/g,'').replace(/"/g,'&quot;')}" aria-label="Послухати">${SPK}</button>`:'';
function bindSay(r){$$('[data-say]',r).forEach(b=>b.addEventListener('click',e=>{e.stopPropagation();speak(b.dataset.say)}))}
function show(h){app.innerHTML=h;window.scrollTo({top:0})}
function topbar(t,right){return `<div class="topbar"><button type="button" class="btn small" id="toMenu">${BACK}Меню</button><div class="t">${t}</div>${right?`<div class="count">${right}</div>`:''}</div>`}
function bindMenu(){const b=$('#toMenu');if(b)b.addEventListener('click',home)}
const RULES=DATA.rules||[],QS=DATA.questions||[],SENT=DATA.sentences||[];
const MODES=[];
if(RULES.length)MODES.push({id:'rules',title:'Картки-правила',desc:'Переверни картку й повтори правило з прикладом'});
if(QS.length)MODES.push({id:'test',title:'Тест',desc:'Обери правильний варіант у кожному реченні'});
if(SENT.length)MODES.push({id:'build',title:'Збери речення',desc:'Склади англійське речення зі слів'});
function stars(p){return p===1?3:p>=.7?2:p>=.4?1:0}
function msgFor(p){return p===1?'Без жодної помилки!':p>=.7?'Дуже добре! Повтори помилки, і наступного разу буде без жодної':p>=.4?'Непогано! Повтори помилки й спробуй ще раз':'Це лише початок. Повтори правила й спробуй ще раз'}
function home(){
  try{if(canSpeak)speechSynthesis.cancel()}catch(e){}
  const best=store.get(K_BEST,{});
  show(`<a class="linkbtn" href="../" style="display:inline-block;margin-bottom:12px">← До списку уроків</a>
    <p class="lead">${DATA.lead||'Повтори правила з уроку, а потім перевір себе.'}</p>
    <div class="modes">${MODES.map((m,i)=>{const b=best[m.id];return `<button type="button" class="mode" data-mode="${m.id}"><span class="num">${i+1}</span><span><h2>${m.title}</h2><p>${m.desc}</p>${b?`<span class="best">Найкращий результат: ${b.s} з${NB}${b.t}</span>`:''}</span></button>`}).join('')}</div>`);
  $$('[data-mode]').forEach(b=>b.addEventListener('click',()=>({rules:rules,test:()=>test(shuffle(QS).slice(0,Math.min(10,QS.length))),build:()=>build(shuffle(SENT).slice(0,Math.min(8,SENT.length)))})[b.dataset.mode]()));
}
function rules(){
  let i=0;
  function card(){
    const r=RULES[i];
    show(`${topbar('Картки-правила',`${i+1} з${NB}${RULES.length}`)}
      <div class="bar" style="margin-bottom:20px"><i style="width:${(i+1)/RULES.length*100}%"></i></div>
      <div class="flip rule" id="flip"><div class="flip-btn" id="flipBtn" role="button" tabindex="0" aria-label="Перевернути картку">
        <div class="face front text"><div class="w">${r.title}</div>${r.hint?`<div class="rh">${r.hint}</div>`:''}<span class="hint">Натисни, щоб перевернути</span></div>
        <div class="face back"><div class="rt">${r.text}</div>${(r.examples||[]).map(x=>`<div class="rx">${x}</div>`).join('')}${r.examples&&r.examples.length?spk(r.examples.join('. ')):''}</div>
      </div></div>
      <div class="flip-actions">
        <button type="button" class="btn" id="prev"${i?'':' disabled'}>Назад</button>
        <button type="button" class="btn primary" id="next">${i<RULES.length-1?'Далі':'До тесту'}</button>
      </div>`);
    bindMenu();bindSay(app);
    const f=()=>$('#flip').classList.toggle('flipped');
    $('#flipBtn').addEventListener('click',f);
    $('#flipBtn').addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();f()}});
    $('#prev').addEventListener('click',()=>{i--;card()});
    $('#next').addEventListener('click',()=>{if(i<RULES.length-1){i++;card()}else if(QS.length)test(shuffle(QS).slice(0,Math.min(10,QS.length)));else home()});
  }
  card();
}
function result(title,score,total,missedHtml,retry,again,mode,isRetry){
  if(!isRetry)setBest(mode,score,total);
  const p=score/total,s=stars(p);
  show(`${topbar(title)}<div class="res"><div class="stars" aria-label="${s} з 3 зірок">${[0,1,2].map(n=>star(n<s)).join('')}</div>
    <div class="score">${score}<small> з${NB}${total}</small></div><p class="msg">${msgFor(p)}</p>${missedHtml}
    <div class="row">${retry?'<button type="button" class="btn primary" id="retry">Повторити помилки</button>':''}
    <button type="button" class="btn${retry?'':' primary'}" id="again">Пройти ще раз</button><button type="button" class="btn" id="menu2">До меню</button></div></div>`);
  bindMenu();
  if(retry)$('#retry').addEventListener('click',retry);
  $('#again').addEventListener('click',again);$('#menu2').addEventListener('click',home);
}
function test(list,isRetry){
  let i=0,score=0;const missed=[];
  function render(){
    const q=list[i];const order=shuffle(q.options.map((o,k)=>k));
    show(`${topbar('Тест'+(isRetry?' · помилки':''),`${i+1} з${NB}${list.length}`)}
      <div class="bar" style="margin-bottom:18px"><i style="width:${i/list.length*100}%"></i></div>
      <div class="q"><div class="q-prompt"><div class="ask sent">${q.q.replace('___','<span class="gap">___</span>')}</div>${q.uk?`<div class="uk">${q.uk}</div>`:''}</div>
      <div class="opts${q.options.some(o=>o.length>14)?' stack':''}">${order.map(k=>`<button type="button" class="opt" data-k="${k}">${q.options[k]}</button>`).join('')}</div><div id="after"></div></div>`);
    bindMenu();
    $$('.opt').forEach(b=>b.addEventListener('click',()=>answer(+b.dataset.k)));
  }
  function answer(k){
    const q=list[i];const ok=k===q.a;
    $$('.opt').forEach(b=>{const n=+b.dataset.k;b.disabled=true;if(n===q.a)b.classList.add('ok');else if(n===k)b.classList.add('no');else b.classList.add('dim')});
    if(ok)score++;else missed.push(q);
    const full=q.q.replace('___',`<b>${q.options[q.a]}</b>`);
    $('#after').innerHTML=`<div class="fb ${ok?'good':'bad'}" role="status"><div class="msg">${ok?'Правильно!':'Не зовсім.'} ${full}${q.explain?`<br><span class="ex">${q.explain}</span>`:''}</div>${spk(full)}</div>
      <div class="next"><button type="button" class="btn primary" id="nx">${i===list.length-1?'Дивитись результат':'Далі'}</button></div>`;
    bindSay($('#after'));$('#nx').focus();
    $('#nx').addEventListener('click',()=>{i++;i<list.length?render():result('Тест',score,list.length,'',missed.length?()=>test(shuffle(missed),true):null,()=>test(shuffle(QS).slice(0,Math.min(10,QS.length))),'test',isRetry)});
  }
  render();
}
function build(list,isRetry){
  let i=0,score=0;const missed=[];
  function render(){
    const s=list[i];const words=s.en.replace(/[.?!]$/,'').split(' ');const end=(s.en.match(/[.?!]$/)||[''])[0];
    let pool=shuffle(words.map((w,k)=>({w,k})));
    if(pool.length>1&&pool.every((p,n)=>p.k===n))pool=pool.slice(1).concat(pool[0]);
    let picked=[];
    function draw(){
      show(`${topbar('Збери речення'+(isRetry?' · помилки':''),`${i+1} з${NB}${list.length}`)}
        <div class="bar" style="margin-bottom:18px"><i style="width:${i/list.length*100}%"></i></div>
        <div class="q"><div class="q-prompt"><div class="ask">${s.uk}</div></div>
        <div class="line" id="line">${picked.length?picked.map((p,n)=>`<button type="button" class="wchip on" data-n="${n}">${p.w}</button>`).join(''):'<span class="ph">Натискай на слова в правильному порядку</span>'}${picked.length?end:''}</div>
        <div class="wpool">${pool.map((p,n)=>`<button type="button" class="wchip" data-p="${n}"${picked.includes(p)?' disabled':''}>${p.w}</button>`).join('')}</div>
        <div id="after"></div>
        <div class="next"><button type="button" class="btn primary" id="check"${picked.length===words.length?'':' disabled'}>Перевірити</button></div></div>`);
      bindMenu();
      $$('[data-p]').forEach(b=>b.addEventListener('click',()=>{picked.push(pool[+b.dataset.p]);draw()}));
      $$('[data-n]').forEach(b=>b.addEventListener('click',()=>{picked.splice(+b.dataset.n,1);draw()}));
      $('#check').addEventListener('click',check);
    }
    function check(){
      const ok=picked.map(p=>p.w).join(' ')===words.join(' ');
      if(ok)score++;else missed.push(s);
      $$('.wchip').forEach(b=>b.disabled=true);$('#check').remove();
      $('#line').classList.add(ok?'good':'bad');
      $('#after').innerHTML=`<div class="fb ${ok?'good':'bad'}" role="status"><div class="msg">${ok?'Правильно!':'Не зовсім. Правильно:'} <b>${s.en}</b></div>${spk(s.en)}</div>
        <div class="next"><button type="button" class="btn primary" id="nx">${i===list.length-1?'Дивитись результат':'Далі'}</button></div>`;
      bindSay($('#after'));if(ok)speak(s.en);
      $('#nx').addEventListener('click',()=>{i++;i<list.length?render():result('Збери речення',score,list.length,'',missed.length?()=>build(shuffle(missed),true):null,()=>build(shuffle(SENT).slice(0,Math.min(8,SENT.length))),'build',isRetry)});
    }
    draw();
  }
  render();
}
home();
}
})();
