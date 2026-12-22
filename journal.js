// Six ventures and sixteen photographic posters.
(() => {
  'use strict';
  const get = name => document.querySelector(name);
  const all = name => [...document.querySelectorAll(name)];
  const posters=[
    ['bayfamily','深圳','Shenzhen','Future Is Ours'],
    ['match','香港','Hong Kong','Glory Calls'],
    ['roof','泉州','Quanzhou','Grace'],
    ['qhlake','青海','Qinghai','Endless Blue'],
    ['flags','大阪','Osaka','One World'],
    ['shwalk','上海','Shanghai','Shanghai'],
    ['palm','汕尾','Shanwei','Afterglow'],
    ['bridge','哈尔滨','Harbin','哈尔滨'],
    ['kokura','小仓','Kokura','Echoes'],
    ['kul','吉隆坡','Kuala Lumpur','Ascend'],
    ['zhuhai','珠海','Zhuhai','Blooming'],
    ['roads','武汉','Wuhan','Artery'],
    ['shroof','上海','Shanghai','Shanghai II'],
    ['harbour','厦门','Xiamen','Between Tides'],
    ['macau','澳门','Macao','Velvet Nights'],
    ['boat','厦门','Xiamen','Xiamen']
  ];
  // Relative widths at one shared print height, also used before lazy images arrive.
  const printRatios=[1012/1520,1085/1449,1013/1520,1086/1448,1086/1448,1091/1441,1013/1520,
     1012/1520,1086/1448,1086/1448,1013/1520,1013/1520,1012/1520,1012/1520,1013/1520,1520/1012];
  let lang=0,project=0,current=0,expanded=false,shelf=0;
  const dialog=get('#lightbox'),grid=get('.contact-sheet');
  const num=i=>String(i+1).padStart(2,'0');
  const source=p=>window.posterSources?.[p[0]]||'posters/'+p[0]+'.jpg';
  const titles=p=>p[1+lang]+' · '+p[3];
  function show(i){
    current=(i+posters.length)%posters.length;
    const print=posters[current],large=get('#large-photo');
    large.src=source(print);
    large.alt=titles(print);
    get('#caption-name').textContent=large.alt;
    get('#caption-data').textContent=lang?'Huang Peng   /   Poster Series':'黄鹏   /   摄影海报';
    get('#frame').textContent=num(current)+' / '+posters.length;
    if(!dialog.open)dialog.showModal();
  }
  get('#photo-prev').onclick=()=>show(current-1);
  get('#photo-next').onclick=()=>show(current+1);
  document.addEventListener('keydown',e=>{
    if(!dialog.open||e.ctrlKey||e.metaKey||!['ArrowLeft','ArrowRight'].includes(e.key))return;
    e.preventDefault();show(current+(e.key==='ArrowRight'?1:-1));
  });
  function swipe(element,fn){
    let start;
    element.addEventListener('touchstart',e=>{
      const t=e.touches[0];start=e.touches.length===1?[t.clientX,t.clientY]:null;
    },{passive:true});
    element.addEventListener('touchend',e=>{
      if(!start)return;
      const t=e.changedTouches[0],dx=t.clientX-start[0],dy=t.clientY-start[1];
      if(Math.abs(dx)>Math.max(45,Math.abs(dy)*1.65))fn(-Math.sign(dx));
      start=null;
    },{passive:true});
  }
  swipe(dialog,step=>show(current+step));
  swipe(grid,step=>{if(!expanded)page(step);});
  function picture(item,i){
    const b=document.createElement('button');
    b.className='shot';b.dataset.photo=i;b.setAttribute('aria-haspopup','dialog');
    const name=titles(item);
    b.setAttribute('aria-label',name);
    b.innerHTML='<span class="sheet-frame"><img loading="lazy" alt=""><span class="expand"><svg><use href="#arrow"/></svg></span></span><span class="print-caption"><b></b><small></small></span>';
    b.style.setProperty('--proportion',printRatios[i]);
    const im=b.querySelector('img');im.src=source(item);im.alt=name;
    b.querySelector('b').textContent=item[1+lang];b.querySelector('small').textContent='Nº '+num(i);
    b.onclick=()=>show(i);
    return b;
  }
  function populate(){
    const items=posters;
    const button=get('#show-all');
    button.setAttribute('aria-expanded',expanded);
    button.querySelector('span').textContent=expanded?(lang?'Collapse':'收起'):(lang?'Show all '+items.length:'展开全部 '+items.length+' 张');
    get('.pages').hidden=expanded;
    get('.page-counter').textContent=num(shelf)+'  /  '+num(Math.ceil(items.length/4)-1);
    const offset=expanded?0:4*shelf;
    const visible=items.slice(offset,expanded?items.length:offset+4);
    const rows=[];
    for(let i=0;i<visible.length;i+=4){
      const row=document.createElement('div');
      row.className='folio';
      for(let k=i;k<i+4;k+=2){
        const pair=document.createElement('div');
        pair.className='pair';
        pair.append(...visible.slice(k,k+2).map((p,n)=>picture(p,offset+k+n)));
        row.append(pair);
      }
      rows.push(row);
    }
    grid.replaceChildren(...rows);
  }
  function page(direction){
    const total=Math.ceil(posters.length/4);
    shelf=(shelf+direction+total)%total;populate();
  }
  get('#gallery-left').onclick=()=>page(-1);
  get('#gallery-right').onclick=()=>page(1);
  get('#show-all').onclick=()=>{
    expanded=!expanded;populate();
    if(!expanded)get('#photo').scrollIntoView();
  };
  const projects=[
    {
      name:'Hseek',date:'2026.03 — 04',
      status:['校园社交 · 已结束运营','Campus matching · Archived'],
      title:['为什么偏偏是我俩？','Why did you match us?'],
      story:[
        ['给同学牵线，我最在意的是那些小细节。问卷里哪道题能让两个人聊起来？刚匹配上，彼此能看到多少信息？','I got hooked on the little details of matchmaking. Which question might get two students talking? How much should they see of each other’s profiles when they first match?'],
        ['我们六个人一起做了「哈机觅」。我设计了「心仪对象」和「朋友牵线」两个入口，用 AI 帮忙写代码、查问题。三轮下来，同学们的反馈让我们把匹配规则改了好几次。','Six of us built Hseek. I designed two ways to make the first move, either directly or through a friend. AI helped me code and debug both. Over three rounds, we kept tweaking the matching rules as students told us what worked.']
      ],
      facts:[['3','轮运营','Rounds'],['3,111','参与人次','Participations'],['700','成功牵线次数','Introductions']]
    },
    {
      name:'InkFlow',date:'2026.04 — 09',
      status:['个性化阅读 · 私人版本已发布','Personal reading · Private release'],
      title:['每个人的头版都不一样','A different front page for everyone'],
      story:[
        ['我设想过这样的早晨。上班路上，顺手取一份专门为自己编的报纸。旁边的人也拿了一份，摊开一看，连头条都不一样。','I pictured picking up a newspaper on the way to work. The person next to me picks one up too. We unfold our papers and even the headlines are different.'],
        ['顺着这个念头，我把选题、排版、取报想了一遍，连自取和配送的账也算了。如今我用自己做的「墨影」和 AI 一起选题、编辑。印报和取报点还在计划里。','I worked through the details, from choosing stories to laying out the paper. I even compared the cost of pickup and delivery. Today I use InkFlow, my own reading platform, to pick and edit stories with AI. The print edition and pickup points are still on the drawing board.']
      ],
      facts:[['2026.04','早报方案','Print concept'],['2026.09','私人平台','Private release']]
    },
    {
      name:'SeeMe',date:'2026.08 — 10',
      status:['个人表达 · 云端内测','Digital identity · Online beta'],
      title:['今天，先介绍哪一个我？','Where do I start?'],
      story:[
        ['遇到做研究的同行，我想先聊聊肝再生。遇到爱拍照的人，我可能已经把相册翻开了。轮到写自我介绍，我也想有这种自由。','With another researcher, I’d start with liver regeneration. With a photographer, I’d probably have my camera roll open already. I wanted that same freedom when introducing myself in writing.'],
        ['于是我做了「见我」。经历只填一次，下次想从一张照片讲起，就把它挪到最前面。发出前，还能先看看对方会读到什么，再导出成网页。','So I built SeeMe. I enter my stories once. If I want to lead with a photo next time, I move it to the top. I can preview exactly what the other person will see and export the page as HTML.']
      ],
      facts:[['01','整理经历','Organise'],['02','选择视图','Compose'],['03','预览导出','Preview & export']]
    },
    {
      name:'荒诞实验室',english:'Absurd Lab',date:'2026.11 — 12',
      status:['科研游戏与社区 · 已上线','Research games & community · Live'],
      title:['万一我的课题会说话呢？','What if my research talked back?'],
      story:[
        ['一个课题陪我好几年。要是它有自己的小脾气，还会一天一天长大呢？我在「荒诞实验室」里把它养成了一只宠物，连成长相册都给它备好了。','A research project can keep me company for years. What if it had a mind of its own and grew a little every day? In Absurd Lab I turned it into a pet. I even gave it a photo album.'],
        ['后来我又把实验室的夜班做成了小游戏。进值班室，接着上次的群聊往下玩，或者花一分钟看场小剧。想讲自己的实验室故事，隔壁就是社区。','Then I made a game out of the lab night shift. Step into the duty room to pick up a group chat where you left off or catch a one-minute play. The community is right next door if you have a lab story of your own.']
      ],
      facts:[['01','课题宠物','Research pet'],['02','夜班游戏','Night shift'],['03','科研社区','Community']],
      link:'https://absurd-lab.guatou.chatgpt.site/',visit:['去荒诞实验室玩玩','Play in Absurd Lab']
    },
    {
      name:'行远',english:'Xingyuan',date:'2026.12',
      status:['个人生涯平台 · 独立离线测试版','Personal planning · Private offline beta'],
      title:['五张清单，只有一个星期','Five lists, one week'],
      story:[
        ['写论文、找工作、做产品……每张清单单看都排得下。等我把五个方向的事放到同一张周历上，才发现有多少事在抢同一个下午。','Writing a thesis, looking for work, building a product… Each list looked manageable on its own. Putting all five on one calendar showed me just how many things wanted the same afternoon.'],
        ['我给自己做了个生涯规划工具。周末挪任务时，能先看看会撞上哪个截止日期。做离线版「行远」时，我还画了条曲线，想弄明白多出的一小时花在哪儿最值。','I made myself a planner. When I move a task during my weekend review, I can see which deadlines I’ll bump into. For Xingyuan, the offline beta, I added a curve to explore where an extra hour might do the most good.']
      ],
      facts:[['5','规划方向','Tracks'],['7','天的安排','Days in view'],['1','次周末复盘','Weekly review']]
    },
    {
      name:'BatchLens Bio',date:'2026.11',
      status:['科研工具 · 双语演示','Research tool · Live demo'],
      title:['59 条记录，数得出多少人？','How many people are in 59 rows?'],
      story:[
        ['我拿一份公开的肝脏数据做了个小实验。表里有 59 条样本记录，数一数供体，只有 47 位。要是直接按行分组，同一个人的样本会不会跑到两边去？','I tried a small experiment with a public liver dataset. I counted 59 sample records from 47 donors. If I split the table by row, would samples from the same person land on both sides?'],
        ['我把这张表放进了 BatchLens。演示里，11 条测试记录中有 3 条能在训练集里找到同一位供体。试着把划分方式切到「按供体」，再数一次。答案是 0。','I put the table into BatchLens. In my demo, 3 of the 11 test records came from donors who also appeared in the training set. Switch to grouping by donor and count again. Zero.']
      ],
      facts:[['59','样本记录','Records'],['47','供体','Donors'],['3 → 0','跨集测试记录','Overlapping rows']],
      link:'https://batchlens-liver-review.guatou.chatgpt.site/',visit:['试试样本表复核','Explore the sample table']
    }
  ];

  function poster(index){
    const canvas=get('#print-art'),c=canvas.getContext('2d');
    const w=canvas.clientWidth,h=canvas.clientHeight;
    if(!w||!h)return;
    const ratio=Math.min(2,devicePixelRatio||1);
    canvas.width=w*ratio;canvas.height=h*ratio;
    c.setTransform(ratio,0,0,ratio,0,0);
    c.translate(w*.5,h*.55);const scale=Math.min(w,h)/472;c.scale(scale,scale);
    let seed=321;
    const rand=()=>((seed=Math.imul(16807,seed)>>>0)/4294967296);
    if(index===0){
      c.rotate(-.27);
      for(let j=0;j<2;j++){
        const sign=j===0?-1:1;
        for(let i=0;i<76;i++){
          const t=i/75;
          c.strokeStyle=j?'rgba(148,239,224,.69)':'rgba(246,167,108,.76)';
          c.lineWidth=.86;
          c.beginPath();c.ellipse(sign*(64+18*t),0,155-33*t,138-106*t,sign*(.32+t*1.13),0,2*Math.PI);c.stroke();
        }
      }
    }else if(index===1){
      for(let i=0;i<124;i++){
        const y=i*1.65-80;
        c.strokeStyle=i%13===0?'#ad4429':'#313835aa';
        c.lineWidth=i%13===0?1.4:.67;
        c.beginPath();c.moveTo(-225,y+2);
        c.bezierCurveTo(-110,y+54,-98,140,0,y+5);
        c.bezierCurveTo(122,-170,112,y-49,224,y-6);c.stroke();
      }
    }else if(index===2){
      for(let k=0;k<5;k++){
        c.strokeStyle=['#d8ff9f','#88c783','#b6e2fc','#a99fd9','#dbc9ff'][k];
        c.save();c.translate((k-2)*46,0);c.rotate((k-2)*.14);
        for(let i=0;i<18;i++){
          c.globalAlpha=.84-i*.032;c.lineWidth=1;
          c.beginPath();c.roundRect(-99+i*3,-118+i*3,198-i*6,236-i*6,52-i*2);c.stroke();
        }
        c.restore();
      }
    }else if(index===3){
      // A whiskered epitrochoid orbiting a stack of curved ear contours.
      const {cos,sin,PI}=Math,tau=2*PI;
      c.save();c.translate(0,-5);c.rotate(-.11);
      for(let i=0;i<13;i++){
        c.beginPath();
        for(let j=0;j<=480;j++){
          const t=tau*j/480,a=182+4*sin(3*t)-i*1.25;
          const x=a*cos(t)+22*cos(6*t+i*.029),y=.79*a*sin(t)+22*sin(6*t+i*.029);
          c.lineTo(x,y);
        }
        c.lineWidth=.7;c.strokeStyle='rgba(255,139,164,.47)';c.stroke();
      }
      for(let j=0;j<38;j++){
        const t=j/37;
        c.save();c.scale(1-t*.54,1-t*.49);c.translate(0,24*t);
        c.beginPath();c.moveTo(-109,-35);
        c.bezierCurveTo(-112,-79,-97,-130,-89,-132);
        c.bezierCurveTo(-83,-135,-53,-111,-38,-86);
        c.quadraticCurveTo(0,-95,38,-86);
        c.bezierCurveTo(53,-111,83,-135,89,-132);
        c.bezierCurveTo(97,-130,112,-79,109,-35);
        c.bezierCurveTo(152,41,101,109,0,109);
        c.bezierCurveTo(-101,109,-152,41,-109,-35);
        c.strokeStyle=j%6===0?'#ffe2a1':'#ff9a99bb';
        c.lineWidth=j%6===0?1.5:.91;c.stroke();c.restore();
      }
      c.fillStyle='#fff0b3';c.strokeStyle='#fff0b3';c.lineWidth=2.5;
      for(const sign of [-1,1]){
        c.beginPath();c.ellipse(sign*23,8,6.3,11,0,0,tau);c.fill();
        c.beginPath();c.moveTo(0,24);c.quadraticCurveTo(7*sign,36,16*sign,26);c.stroke();
        for(let j=0;j<3;j++){
          c.beginPath();c.moveTo(sign*46,22+j*5);
          c.quadraticCurveTo(sign*102,12+j*14,sign*(157-5*j),j*27-5);c.stroke();
        }
      }
      for(const [x,y,s] of [[155,-97,18],[-168,-59,8],[-141,113,13],[108,131,8]]){
        c.beginPath();
        for(let j=0;j<64;j++){
          const t=tau*j/64;c.lineTo(x+s*cos(t)**3,y+s*sin(t)**3);
        }
        c.fill();
      }
      c.restore();
    }else if(index===4){
      // Five interleaved mountain profiles, each described by a harmonic series.
      const {sin,cos,PI,sqrt}=Math;
      c.save();c.translate(0,5);
      for(let j=-24;j<=24;j++){
        const y=j*2.25,x=sqrt(55*55-y*y);
        c.strokeStyle='#ffcf89';c.lineWidth=1.2;
        c.beginPath();c.moveTo(54-x,y-87);c.lineTo(54+x,y-87);c.stroke();
      }
      const inks=['#93d3b4','#b9e7a3','#d1ffc9','#73ccbe','#7bb7cb'];
      for(let k=0;k<5;k++){
        for(let j=0;j<23;j++){
          const t=j/22;
          c.beginPath();
          for(let m=-210;m<=210;m+=2){
            const u=m/210,mask=sin(PI*(u+1)*.5);
            const wave=54*sin(3.6*u+k*.97+t*.34)+17*cos(7.85*u-k*.61+t*.55)+9*sin(15*u+2*t+k);
            const y=(k-2)*42+15+t*29+mask*wave;
            c.lineTo(m,y);
          }
          c.globalAlpha=.31+.57*(1-t);c.strokeStyle=inks[k];
          c.lineWidth=j===0?1.55:.83;c.stroke();
        }
      }
      c.restore();
    }else if(index===5){
      // A conceptual loom of 59 rows converging on 47 donor nodes.
      const {PI,sin}=Math;
      c.save();c.rotate(-.085);
      for(let j=0;j<59;j++){
        const donor=(j*17)%47,y=(j-29)*4.95,z=(donor-23)*6.25;
        const hue=j>=47?'#ffbe85':donor%3===0?'#a39afb':'#84ece6';
        c.beginPath();c.moveTo(-176,y);
        c.bezierCurveTo(-42,y+15*sin(j*.23),54,z-21*sin(donor*.21),176,z);
        c.strokeStyle=hue;c.lineWidth=j>=47?1.5:1;c.globalAlpha=j>=47?.92:.6;c.stroke();
        c.globalAlpha=1;c.fillStyle=hue;
        c.beginPath();c.arc(-176,y,1.52,0,PI*2);c.fill();
        if(j<47){
          c.beginPath();c.arc(176,z,2.22,0,PI*2);c.fill();
          c.globalAlpha=.4;c.fillRect(186,z-.48,6+13*rand(),.96);
        }
      }
      c.restore();
    }
    c.globalAlpha=.21;c.fillStyle=index===1?'#423c29':'#fff';
    for(let i=0;i<1800;i++)c.fillRect((rand()-.5)*920,(rand()-.5)*780,.85,.85);
  }
  function venture(i){
    project=i;
    const p=projects[i];
    all('[data-project]').forEach((b,k)=>b.setAttribute('aria-pressed',i===k));
    get('.venture-pane').dataset.current=i;
    get('.print-label').textContent=p.english && (lang || i===3) ? p.english : p.name;
    get('.print-base small').textContent='HP / '+num(i);
    get('.print-base small:last-child').textContent=p.date;
    get('.status').textContent=p.status[lang];
    get('.venture-copy h3').textContent=p.title[lang];
    all('.venture-copy p').forEach((el,j)=>el.textContent=p.story[j][lang]);
    get('.milestones').replaceChildren(...p.facts.map(f=>{
      const pair=document.createElement('div');
      pair.innerHTML='<strong>'+f[0]+'</strong><small>'+f[1+lang]+'</small>';
      return pair;
    }));
    const previous=get('.venture-copy .visit');
    if(previous)previous.remove();
    if(p.link){
      const link=document.createElement('a');
      link.className='visit';link.href=p.link+(lang&&i===5?'?lang=en':'');link.target='_blank';
      link.rel='noopener noreferrer';
      link.textContent=p.visit[lang]+' ↗';
      get('.milestones').after(link);
    }
    poster(i);
  }
  all('[data-project]').forEach((btn,i)=>btn.onclick=()=>venture(i));
  new ResizeObserver(()=>poster(project)).observe(get('#print-art'));

  window.journal={translate(code){lang=code;venture(project);populate();}};
})();
