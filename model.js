// A second, live interpretation of each study. Coordinates remain independent
// of screen density, so a saved drawing uses the same pose as the preview.
(() => {
  'use strict';
  const tau=Math.PI*2, {sin,cos,abs,exp,pow,PI}=Math;
  const specs=[
    {
      name:['海月水母','Moon jelly'],formula:'r = a sin φ,   y = −b cos φ',
      text:['把椭圆的一段绕中轴旋转，得到水母的伞盖。试着收窄伞盖，再加快搏动，观察触须末端迟了多久才跟上。','Turn an elliptical arc around its axis to form a bell. Narrow the bell and speed up its pulse. Watch how long it takes the tips to follow.'],
      fields:[['伞盖宽度','Bell width',65,125,100,1,'%'],['搏动频率','Pulse rate',5,28,14,1,' / min']]
    },
    {
      name:['鹦鹉螺','Nautilus'],formula:'r(θ) = a exp(bθ)',
      text:['螺线每转一圈，半径就乘上同一个数。把增长率调小，相邻两圈会靠得更近。再试试改变每圈的隔室数。','With every revolution the radius grows by the same factor. Lower the growth rate to draw adjacent turns closer. Then try changing the number of chambers.'],
      fields:[['增长率 b','Growth rate b',.08,.26,.176,.002,''],['每圈隔室','Chambers per turn',10,36,25,1,'']]
    },
    {
      name:['蝠鲼','Manta ray'],formula:'z(u,t) = A u² sin(ωt − ku)',
      text:['从身体中线到翼尖，波的振幅逐渐增大。改变振幅与相位差，看看双翼如何从同步起伏变成一道向外传递的波。','A wave gains amplitude as it moves from the centre to the wingtips. Adjust the amplitude and phase lag to turn a single flap into an outward-travelling wave.'],
      fields:[['振幅 A','Amplitude A',0,210,130,1,''],['相位差 k','Phase lag k',0,6.3,2.4,.1,' rad']]
    }
  ];
  const el=id=>document.getElementById(id);
  const canvas=el('live'), ctx=canvas.getContext('2d',{alpha:false});
  let current=0,lang=0,values=[],phase=0,active=false,freeze=false,frame=0,last=0;
  let c=ctx;
  const ice='#78ddff',mint='#95ffe4',sky='#5398ff',gold='#ffb568',ivory='#fff7d9',iris='#9880ff';
  let seed;
  function rand(){seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296;}
  function path(tone,alpha,weight,steps,curve){
    c.strokeStyle=tone;c.globalAlpha=alpha;c.lineWidth=weight;
    c.beginPath();
    for(let i=0;i<=steps;i++)curve(i/steps);
    c.stroke();
  }
  function star(x,y,r,col,alpha){
    c.fillStyle=col;c.globalAlpha=alpha;
    c.beginPath();c.arc(x,y,r,0,tau);c.fill();
  }
  function medusa(t){
    const pulse=sin(t),a=262*values[0]*.01*(1+.05*pulse),b=243-14*pulse;
    c.translate(79,-72+11*sin(t-.5));c.rotate(.44);
    function bell(u,v,point){
      const scallop=cos(24*v+.38*sin(5*v)+2.8*u), phi=1.82*u;
      const rad=a*sin(phi)*(1+.023*scallop*u*u*u+.018*sin(7*v-4*u));
      const x=rad*cos(v),y=-b*cos(phi)-60-.28*rad*sin(v)+u**5*(10*sin(6*v-3*u+t*.64)+6*scallop);
      if(point)return [x,y];
      c.lineTo(x,y);
    }
    for(let j=0;j<84;j++){
      const v=j*tau/84,start=bell(1,v,true),p=rand()*tau;
      const len=370+rand()*425,wide=14+rand()*47,d=rand()*2-1;
      path(j%6===1?gold:ice,.10+rand()*.43,.64+rand()*.8,108,u=>{
        const y=u*len;
        const wave=t-y*.009;
        const x=start[0]*(.33+.67*exp(-4*u))+wide*u*sin(wave+p-y*.013)
          +65*u*sin(wave)+105*d*u*u+6*sin(p+y*.048)*u;
        c.lineTo(x,start[1]+y+18*cos(p+y*.029-wave)*u);
      });
    }
    for(let i=0;i<8;i++){
      const p=i*tau/8,len=340+202*rand();
      for(let j=0;j<14;j++){
        const f=j/14;
        path(i%3?ice:gold,.23,.75,144,u=>{
          const s=len*u,wave=t-s*.011,ang=p+wave*.4+s*.02;
          const r=30+83*u+24*f*cos(ang+s*.071);
          c.lineTo(cos(ang)*r+55*u*sin(wave)+29*sin(s*.02)+12*f*cos(.2*s+p),
            s-58-25*sin(ang)+9*f*cos(s*.19+wave));
        });
      }
    }
    for(let j=0;j<=62;j++){
      path(j>58?ivory:ice,j>58?.63:.19,1,256,v=>bell(j/62,v*tau));
    }
    for(let j=0;j<144;j++){
      const v=tau*j/144;
      path(j%9?sky:gold,j%9?.23:.81,j%9?.94:1.42,75,u=>bell(u,v+.024*sin(v*8+u*9)));
    }
    for(let j=0;j<1300;j++){
      const [x,y]=bell(Math.sqrt(rand()),rand()*tau,true);
      star(x,y,rand()*1.56,ivory,rand()*.87);
    }
  }
  function shell(t){
    const [growth,n]=values,step=tau/n,inner=exp(-growth*tau);
    c.translate(-15,44);c.rotate(-.63+t*.085);
    function place(angle,v,point){
      const a=angle-.35*sin(PI*v)+.085*sin(tau*v);
      const r=466*exp(growth*angle)*(inner+(1-inner)*v);
      if(point)return [r*cos(a),r*sin(a)];
      c.lineTo(r*cos(a),r*sin(a));
    }
    const turns=Math.min(7,Math.ceil(4.5/(growth*tau)));
    for(let i=0;i<turns*n;i++){
      const a=-step*i,wave=.5+.5*cos(3*a+t);
      path(ivory,.84,1.7,66,u=>place(a,u));
      for(let j=1;j<18;j++){
        const k=j/18;
        path(j%3?gold:ice,(.044+.17*pow(k,6))*(.67+.33*wave),.85,45,v=>place(a-step*k,v));
      }
      for(let j=0;j<45;j++){
        const [x,y]=place(a-step*rand(),rand(),true);
        star(x,y,rand()*1.7,gold,rand()*.72);
      }
    }
    for(let j=0;j<=32;j++){
      const v=1-(j/32)**2;
      path(j%2?ice:gold,j<6?.65:.11,j<6?1.05:.6,1680,u=>place(-u*turns*tau,v));
    }
  }
  function ray(t){
    const [amp,lag]=values;
    c.translate(0,-80);c.rotate(-.35);
    function wing(u,v,point){
      const k=abs(u);
      const front=-181+190*k**1.45+36*exp(-(((k-.15)/.095)**2))+20*exp(-((k/.07)**2));
      const back=223-372*k**.71+158*k**4+31*exp(-(((k-.14)/.064)**2));
      const z=amp*k*k*sin(t-lag*k);
      const x=448*u*(1-.08*(z/210)**2);
      const y=front+(back-front)*v+z+40*(1-k)*sin(3.6*k+v*.76)+12*sin(t-3*v)*v;
      if(point)return [x,y];
      c.lineTo(x,y);
    }
    const tail=wing(0,1,true);
    for(let j=-5;j<=5;j++)path(ice,.44,.82,94,u=>{
      c.lineTo(130*u*sin(6.6*u-t*.4)+j*(1-u),tail[1]+515*u);
    });
    for(let j=0;j<=64;j++){
      path(j%8?iris:ice,j===0||j===64?.94:.26,j%8?.88:1.7,169,u=>wing(u*2-1,j/64));
    }
    for(let j=-84;j<=84;j++)path(j%4?sky:ice,.31,.84,33,v=>wing(j/84,v));
    for(const sign of [-1,1]){
      for(let j=0;j<20;j++){
        const [x,y]=wing(sign*(.06+j*.003),.068,true);
        path(ice,.51,.96,36,u=>c.lineTo(x+sign*(25*sin(PI*u*.72)+23*u),y-96*u));
      }
      for(let j=0;j<5;j++){
        path(ivory,.57,3,28,u=>wing(sign*(.032+.095*u),j*.056+.315-.083*u+.02*sin(PI*u)));
      }
    }
    for(let i=0;i<790;i++){
      const [x,y]=wing(rand()*1.84-.92,.07+.86*rand(),true);
      star(x,y,rand()*2.23,ice,rand()*.81);
    }
  }
  function draw(context=ctx){
    c=context;
    seed=904;
    const w=c.canvas.width,h=c.canvas.height,unit=Math.min(w,h)/1000;
    c.save();
    c.translate(w*.5,h*.5);c.scale(unit,unit);
    const bg=c.createRadialGradient(0,-75,30,0,0,700);
    bg.addColorStop(0,['#0b3546','#332620','#172453'][current]);bg.addColorStop(1,'#030c14');
    c.fillStyle=bg;c.fillRect(-w/unit,-h/unit,2*w/unit,2*h/unit);
    c.globalCompositeOperation='lighter';
    for(let i=0;i<740;i++){
      const x=rand()*1800-900,y=rand()*1450-725;
      star(x+21*sin(y+phase*.2),y,rand()*1.63,ivory,rand()*.47);
    }
    [medusa,shell,ray][current](phase);
    c.restore();
  }
  function resize(){
    if(!active)return;
    const ratio=Math.min(devicePixelRatio||1,2);
    canvas.width=Math.round(canvas.clientWidth*ratio);canvas.height=Math.round(canvas.clientHeight*ratio);
    draw();
  }
  new ResizeObserver(resize).observe(canvas);
  function animate(now){
    if(!active||freeze)return;
    if(now-last>35){
      phase+=Math.min(now-last,80)*.001*(current===0?values[1]*tau/60:1.18);
      last=now;draw();
    }
    frame=requestAnimationFrame(animate);
  }
  function pause(flag){
    freeze=flag;cancelAnimationFrame(frame);
    const btn=el('freeze'),txt=freeze?['播放动画','Play animation']:['暂停动画','Pause animation'];
    btn.title=txt[lang];btn.setAttribute('aria-label',btn.title);
    btn.querySelector('use').setAttribute('href',flag?'#play':'#pause');
    if(!flag){last=performance.now();frame=requestAnimationFrame(animate);}
  }
  function defaults(){
    const controls=el('controls');
    controls.replaceChildren();phase=0;
    specs[current].fields.forEach((field,i)=>{
      const id='input-'+i;
      const label=document.createElement('label'),readout=document.createElement('output');
      label.htmlFor=id;label.textContent=field[lang];label.appendChild(readout);
      const input=document.createElement('input');
      Object.assign(input,{type:'range',id,min:field[2],max:field[3],step:field[5],value:field[4]});
      function update(){
        values[i]=+input.value;
        readout.textContent=input.value+field[6];
        input.setAttribute('aria-valuetext',readout.textContent);
      }
      update();
      input.oninput=()=>{update();draw();};
      controls.append(label,input);
    });
    draw();
  }
  el('freeze').onclick=()=>pause(!freeze);
  el('reset').onclick=defaults;
  el('export').onclick=()=>{
    const image=document.createElement('canvas');
    image.width=image.height=2160;
    draw(image.getContext('2d'));
    image.toBlob(blob=>{
      if(!blob)return;
      const a=document.createElement('a');
      a.href=URL.createObjectURL(blob);
      a.download='Guatou-'+['Aurelia','Nautilus','Mobula'][current]+'.png';a.click();
      setTimeout(()=>URL.revokeObjectURL(a.href),30000);
    },'image/png');
  };
  window.tideLab={
    open(index,en,stop){
      current=index;lang=en;active=true;
      const spec=specs[current];
      el('study-num').textContent=(lang?'Study 0':'形态实验 0')+(current+1);
      el('study-name').textContent=spec.name[lang];canvas.setAttribute('aria-label',spec.name[lang]);
      el('study').querySelector('.story').textContent=spec.text[lang];
      el('study').querySelector('.equation').textContent=spec.formula;
      defaults();resize();pause(stop);
    },
    close(){active=false;cancelAnimationFrame(frame);}
  };
})();
