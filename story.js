// The personal index points to the chapters that inspired it.
(() => {
  'use strict';
  const q=s=>document.querySelector(s);
  let lang=0;
  const home=q('#home'),dive=q('#dive');
  function diveLabel(){
    const under=home.classList.contains('submerged');
    dive.textContent=lang?(under?'Bring it back':'Let it dive'):(under?'让水母浮上来':'让水母潜下去');
  }
  dive.onclick=()=>{home.classList.toggle('submerged');diveLabel();};
  document.querySelectorAll('.trait [data-venture]').forEach(link=>{
    link.addEventListener('click',event=>{
      if(event.ctrlKey||event.metaKey||event.shiftKey||event.altKey)return;
      q('[data-project="'+link.dataset.venture+'"]').click();
    });
  });
  const box=q('#resume');
  function openResume(){
    box.showModal();box.scrollTop=0;
  }
  q('#resume-open').onclick=openResume;
  q('[data-resume]').onclick=openResume;
  if(window.cvData){
    const decoded=atob(window.cvData),bytes=new Uint8Array(decoded.length);
    for(let i=0;i<bytes.length;i++)bytes[i]=decoded.charCodeAt(i);
    const uri=URL.createObjectURL(new Blob([bytes],{type:'application/pdf'}));
    q('#full-cv').href=q('#save-cv').href=uri;
    delete window.cvData;
  }
  const accounts=[...document.querySelectorAll('[data-copy]')];
  function selectText(button){
    const selection=window.getSelection(),range=document.createRange();
    range.selectNodeContents(button.querySelector('b'));selection.removeAllRanges();selection.addRange(range);
  }
  accounts.forEach(button=>button.addEventListener('click',async()=>{
    let ok=false;
    try{
      await navigator.clipboard.writeText(button.dataset.copy);ok=true;
    }catch{
      selectText(button);
      try{ok=document.execCommand('copy');}catch{}
      if(ok)window.getSelection().removeAllRanges();
    }
    window.tell(ok?(lang?'Copied · ':'已复制 · ')+button.dataset.copy:(lang?'Text selected. Copy to use.':'已选中账号，可手动复制'));
  }));
  window.translateStory=code=>{
    lang=code;
    diveLabel();
    accounts.forEach(b=>{b.title=(lang?'Copy ':'复制')+b.querySelector('span').textContent;});
  };
})();
