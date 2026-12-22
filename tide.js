'use strict';
const $ = (q, parent=document) => parent.querySelector(q);
const $$ = (q, parent=document) => [...parent.querySelectorAll(q)];
const cnTime = new Intl.DateTimeFormat('en-GB', {timeZone:'Asia/Shanghai',hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23'});
function tick(){ $('#clock').textContent=cnTime.format(new Date()); }
tick();
setInterval(tick,1000);

const root=document.documentElement, header=$('header'), menu=$('#menu');
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
let lang=0, stopped=reduced.matches, toastTimer;
try {
  lang=localStorage.getItem('tide.v3.language')==='en'?1:0;
} catch { /* Private mode can disable storage. */ }
function tell(msg) {
  const toast=$('#toast');
  toast.textContent=msg;
  toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer=setTimeout(()=>toast.classList.remove('show'),2200);
}
function label(el,txt){
  el.setAttribute('aria-label',txt);
  if(el.tagName==='BUTTON')el.title=txt;
}
function toggleMenu(open){
  header.classList.toggle('open',open);
  menu.setAttribute('aria-expanded',open);
}
menu.onclick=()=>toggleMenu(!header.classList.contains('open'));
document.addEventListener('click',e=>{if(!menu.contains(e.target))toggleMenu(false);});
document.addEventListener('focusin',e=>{if(!header.contains(e.target))toggleMenu(false);});
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&header.classList.contains('open')){toggleMenu(false);menu.focus();}
});
const nav=$$('nav a'),sections=$$('main > section');
function highlight(){
  header.classList.toggle('solid',scrollY>35);
  let active=0;
  sections.forEach((el,i)=>{if(el.getBoundingClientRect().top<=innerHeight*.32)active=i;});
  if(scrollY+innerHeight>=root.scrollHeight-4)active=sections.length-1;
  nav.forEach((el,i)=>{
    if(i===active)el.setAttribute('aria-current','location');
    else el.removeAttribute('aria-current');
  });
}
window.addEventListener('scroll',highlight,{passive:true});
window.addEventListener('resize',highlight);
const sound=$('#sound');
sound.onclick=async()=>{
  try{
    await window.seaSound.set(!window.seaSound.on);
    sound.setAttribute('aria-pressed',window.seaSound.on);
    soundTitle();
    tell(window.seaSound.on?(lang?'Ocean sound on':'海洋环境声已开启'):(lang?'Sound off':'环境声已关闭'));
  }catch{tell(lang?'Audio unavailable in this browser':'当前浏览器无法播放声音');}
};
function soundTitle(){
  sound.title=window.seaSound.on?(lang?'Turn sound off':'关闭环境声'):(lang?'Turn sound on':'开启环境声');
}

const study=$('#study'), reading=$('#reading');
function openStudy(i){
  if(!study.open)study.showModal();
  study.scrollTop=0;
  window.tideLab.open(i,lang,stopped);
}
$$('[data-study]').forEach(b=>b.onclick=()=>openStudy(Number(b.dataset.study)));

study.addEventListener('close',()=>window.tideLab.close());

// These are publication times, independent of the visitor’s time zone.
function publication(el,entry,inEnglish,full=false){
  el.dateTime=entry.published;
  const date=entry.published.slice(0,10),hour=entry.published.slice(11,16);
  const [year,month,day]=date.split('-');
  const stamp=inEnglish
    ? new Intl.DateTimeFormat('en-GB',{day:'numeric',month:'short',year:'numeric',timeZone:'Asia/Shanghai'}).format(new Date(entry.published))
    : full ? year+' 年 '+Number(month)+' 月 '+Number(day)+' 日' : date.replaceAll('-','.');
  el.textContent=stamp+'  '+hour;
  el.title=(inEnglish?'Published ':'发表于 ')+stamp+' '+hour+' (UTC+8)';
  el.setAttribute('aria-label',el.title);
}
function showNote(i,edition=lang){
  const note=window.notes[i],next=(i+1)%window.notes.length;
  const locale=edition?'en':'zh-CN';
  const source=[note.source,note.byline].filter(Boolean).join(' · ');
  $('.kicker',reading).textContent=source+(edition?'  /  English translation':'  /  原文');
  $('article',reading).lang=locale;
  $('.kicker',reading).lang=locale;
  const title=$('#note-name');
  title.lang=locale;title.textContent=note.title[edition];
  publication($('time',reading),note,edition,true);
  const translateButton=$('#note-translate');
  translateButton.lang=edition?'zh-CN':'en';
  translateButton.textContent=edition?'中文原文':'English';
  translateButton.onclick=()=>showNote(i,1-edition);
  const prose=$('#prose');
  prose.lang=locale;
  prose.replaceChildren(...note.paragraphs[edition].map(txt=>{
    const p=document.createElement('p');
    p.textContent=txt;return p;
  }));
  $('#next-note span').textContent=(edition?'Next · ':'下一篇 · ')+window.notes[next].title[edition];
  $('#next-note').onclick=()=>showNote(next,edition);
  if(!reading.open)reading.showModal();
  reading.scrollTop=0;
  $('.close',reading).focus({preventScroll:true});
}
function populateNotes(){
  $('#entries').replaceChildren(...window.notes.map((entry,i)=>{
    const btn=document.createElement('button');
    btn.className='note';btn.setAttribute('aria-haspopup','dialog');
    btn.innerHTML='<time></time><strong></strong><span class="excerpt"></span><svg class="out" aria-hidden="true"><use href="#arrow"/></svg>';
    publication($('time',btn),entry,lang);
    $('strong',btn).textContent=entry.title[lang];
    $('.excerpt',btn).textContent=lang?'“'+entry.excerpt[1]+'”':'「'+entry.excerpt[0]+'」';
    btn.onclick=()=>showNote(i);
    return btn;
  }));
}
for(const dialog of [study,reading,$('#lightbox'),$('#resume')]){
  $('.close',dialog).onclick=()=>dialog.close();
  dialog.addEventListener('click',e=>{
    if(e.target!==dialog)return;
    const b=dialog.getBoundingClientRect();
    if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)dialog.close();
  });
}
function motion(value){
  stopped=value;
  root.classList.toggle('still',stopped);
  const btn=$('#motion');
  btn.setAttribute('aria-pressed',stopped);
  $('use',btn).setAttribute('href',stopped?'#play':'#pause');
  const txt=stopped?(lang?'Resume motion':'恢复动态'):(lang?'Pause motion':'暂停动态');
  label(btn,txt);
  $('span',btn).textContent=txt;
  window.depth?.motion(!stopped);
}
$('#motion').onclick=()=>motion(!stopped);
reduced.addEventListener('change',e=>motion(e.matches));
function translate(){
  root.lang=lang?'en':'zh-CN';
  document.title=lang?'Huang Peng · Tide':'黄鹏 Huang Peng · 潮汐';
  for(const el of $$('[data-en]')){
    if(!el.dataset.cn)el.dataset.cn=el.innerHTML;
    el.innerHTML=lang?el.dataset.en:el.dataset.cn;
  }
  for(const el of $$('[data-a]'))label(el,lang?el.dataset.b:el.dataset.a);
  window.journal.translate(lang);window.translateStory(lang);populateNotes();motion(stopped);soundTitle();highlight();
}
$('#lang').onclick=()=>{
  lang=1-lang;
  try{localStorage.setItem('tide.v3.language',lang?'en':'zh');}catch{}
  translate();
};
translate();
