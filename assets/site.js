(function(){try{var l=document.createElement('link');l.rel='icon';l.type='image/svg+xml';l.href=new URL('favicon.svg',document.currentScript.src).href;document.head.appendChild(l)}catch(e){}})();
(function(){
var BRAND={logo:new URL('logo.png',document.currentScript.src).href,arrow:new URL('arrow.png',document.currentScript.src).href};
var script=document.currentScript;
var ROOT=new URL('../',script.src).href;
var path=document.body.getAttribute('data-path')||'';
var parts=path?path.split('/'):[];
var NB='\u00a0';
function esc(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
function lessonNum(id){var m=/^l(\d+)$/i.exec(id);return m?m[1]:'•'}
function plural(n,a,b,c){var x=n%10,y=n%100;return x===1&&y!==11?a:(x>=2&&x<=4&&(y<10||y>=20))?b:c}
function page(opts){
  document.title=opts.title+' · znohub.junior';
  var back=opts.back?'<a class="back" href="../"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>'+esc(opts.back)+'</a>':'';
  document.getElementById('root').innerHTML=
   '<header class="hero"><div class="hero-in"><div><img class="logo" src="'+BRAND.logo+'" alt="znohub.junior">'+
   (opts.badges&&opts.badges.length?'<div class="badges">'+opts.badges.map(function(b,i){return '<span class="badge'+(i===0?' lime':'')+'">'+esc(b)+'</span>'}).join('')+'</div>':'')+
   '<h1>'+esc(opts.title)+'</h1></div><img class="arrow" src="'+BRAND.arrow+'" alt=""></div></header>'+
   '<main>'+back+(opts.lead?'<p class="lead">'+esc(opts.lead)+'</p>':'')+opts.body+'</main>';
}
function cards(items){
  return '<div class="list">'+items.map(function(it,i){
    return '<a class="card" href="'+esc(it.href)+'"><span class="num">'+esc(it.num||i+1)+'</span><span><h2>'+esc(it.title)+'</h2>'+(it.text?'<p>'+esc(it.text)+'</p>':'')+(it.pill?'<span class="pill">'+esc(it.pill)+'</span>':'')+'</span></a>';
  }).join('')+'</div>';
}
function find(arr,id){for(var i=0;i<arr.length;i++)if(arr[i].id===id)return arr[i];return null}
function render(data){
  var lvl=parts[0]?find(data.levels,parts[0]):null;
  var sub=lvl&&parts[1]?find(lvl.sublevels,parts[1]):null;
  if(!parts.length){
    page({title:'Обери свій курс',lead:'Вибери курс, підрівень і урок, щоб вивчати слова з флешкартками.',badges:['English'],
      body:cards(data.levels.map(function(l){return {href:l.id+'/',title:l.title,text:'Підрівні: '+l.sublevels.map(function(s){return s.title.replace('Підрівень ','')}).join(', ')}}))});
  }else if(lvl&&!sub&&parts.length===1){
    page({title:lvl.title,back:'До вибору курсу',lead:'Обери підрівень.',badges:['English'],
      body:cards(lvl.sublevels.map(function(s){var n=s.lessons.length;return {href:s.id+'/',title:s.title,text:n?n+NB+plural(n,'урок','уроки','уроків'):'Уроки скоро з’являться'}}))});
  }else if(lvl&&sub){
    var ls=sub.lessons;
    page({title:lvl.title+' · '+sub.title.replace('Підрівень ',''),back:'До підрівнів',badges:['English',sub.title],
      body:ls.length?cards(ls.map(function(x){return {href:x.id+'/',num:lessonNum(x.id),title:x.title,pill:x.type}})):'<div class="empty">Уроки цього підрівня скоро з’являться тут</div>'});
  }else{
    page({title:'Сторінку не знайдено',back:'На головну',body:'<div class="empty">Такої сторінки немає. Перевір посилання або повернись на головну</div>'});
  }
}
fetch(ROOT+'lessons.json',{cache:'no-cache'}).then(function(r){if(!r.ok)throw new Error(r.status);return r.json()}).then(render).catch(function(){
  page({title:'Не вдалося завантажити',body:'<div class="empty">Оновіть сторінку. Якщо помилка повторюється, напишіть нам</div>'});
});
})();
