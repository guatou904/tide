// A synthetic fluorescent field. Warped Voronoi cells share a branching lumen.
// All coordinates, colours and apparent stains are illustrative.
(() => {
  'use strict';
  const canvas = document.getElementById('cells');
  if (!canvas) return;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const plate = document.createElement('canvas');
  const {sin,cos,floor,abs,sqrt,min,max,PI,atan2} = Math;
  const sat = x => x < 0 ? 0 : x > 1 ? 1 : x;
  const bell = x => 1 / (1+x*x);
  const mix = (a,b,t) => a+(b-a)*t;

  function microscope() {
    let seed = 57013;
    function rand() {
      seed = (Math.imul(seed,1664525)+1013904223)>>>0;
      return seed/4294967296;
    }
    const tile = new Float32Array(65536);
    for (let k=0;k<tile.length;k++) tile[k]=rand()-.5;
    function noise(x,y) {
      const i=floor(x), j=floor(y), index=(j*256+i)&65535;
      let a=x-i,b=y-j;
      a=a*a*(3-2*a); b=b*b*(3-2*b);
      return mix(mix(tile[index],tile[(index+1)&65535],a),
        mix(tile[(index+256)&65535],tile[(index+257)&65535],a),b);
    }

    // Two superposed warps provide the tissue folds and membrane ripples.
    const sites=[];
    const pitch=31;
    for (let j=0;j<42;j++) {
      for (let i=0;i<42;i++) {
        const x=(i-20+.07+.86*rand())*pitch;
        const y=(j-20+.07+.86*rand())*pitch;
        const angle=PI*rand(), sz=3.7+rand()*2.8;
        const stain=noise(x*.011,y*.011)+.19*sin(x*.028+y*.007)+rand()*.24;
        sites.push({
          x,y,warm:sat((stain-.23)*6),density:.42+.76*rand(),
          nx:x+7*(rand()-.5),ny:y+7*(rand()-.5),
          a:cos(angle)/sz,b:sin(angle)/sz,e:1+.55*rand(),
          focus:.6+.55*rand(),hue:rand()
        });
      }
    }
    const w=plate.width,h=plate.height;
    const scale=max(min(w/580,h/430),w/950,h/950);
    const pen=plate.getContext('2d');
    const pixels=pen.createImageData(w,h), data=pixels.data;
    let q=0;
    for (let row=0;row<h;row++) {
      const v=(row-h*.48)/scale;
      for (let col=0;col<w;col++) {
        const u=(col-w*.51)/scale;
        const fine=noise(.29*u,.29*v);
        const grain=rand();
        const x=u+17*noise(.015*u,.015*v)+3*noise(.10*u,.10*v)+.67*fine;
        const y=v+19*noise(.014*v,.014*u+92)+3*noise(.095*v+72,.095*u)+.46*fine;

        // Cell boundaries from the nearest and next-nearest sites.
        const ix=floor(x/pitch)+20,iy=floor(y/pitch)+20;
        let near=Infinity,next=Infinity,id=0;
        for (let j=iy-1;j<=iy+1;j++) {
          const end=j*42+ix+2;
          for (let k=end-3;k<end;k++) {
            const s=sites[k];
            if (!s) continue;
            const dx=x-s.x, dy=y-s.y, d=dx*dx+dy*dy;
            if (d<near) {next=near; near=d; id=k;}
            else if (d<next) next=d;
          }
        }
        const site=sites[id];
        const gap=.5*(sqrt(next)-sqrt(near));
        const radius=sqrt(x*x+1.7*y*y);
        const theta=atan2(y*1.3,x);
        const rim=radius-37-3.5*sin(4*theta+1)-2.5*sin(theta*7);
        const vein=abs(sin(3.5*theta+.45*sin(4*theta+radius*.041)+radius*.008))*(radius*.23+4);
        const seam=min(rim,vein-4+noise(x*.048,y*.048)*3);
        const tissue=sat(.66+seam*.43);
        const protein=sat(1-(gap/17))*site.density;
        const texture=noise(x*.072,y*.072)+fine*.69;
        const coat=bell(gap*1.36)*.91+bell(gap*.37)*.25;
        const band=bell(seam*.64)+bell(seam*.18)*.35;
        const glow=.21+sat(.68+texture*.66+grain*.45);
        const hot=site.warm;
        const fill=max(0,.55+texture*.63+grain*.47)*site.density*tissue;
        const signal=coat*tissue*glow*(.64+protein*.23)*(.31+.92*grain);
        const vessel=band*glow*(.27+.87*grain);
        const speck=grain>.982 ? (grain-.982)*39 : 0;
        const body=fill*(.12+.12*protein+.49*speck);
        const flux=(body+signal)*(.75+.36*site.focus);
        const gold=flux*hot+vessel*.73;
        const green=flux*(1-hot)+vessel*.21;

        const dx=x-site.nx, dy=y-site.ny;
        const a=dx*site.a+dy*site.b,b=(dy*site.a-dx*site.b)*site.e;
        const nr=sqrt(a*a+b*b);
        const n=(sat(1.84-nr*1.68)*(.36+.7*grain+.62*fine)+.33*bell((nr-.9)*6)+.15*bell(nr*.68))*site.focus*tissue;
        const lumen=bell((seam+2.8)*.44)*(.12+.6*sat(fine+.25))*grain;
        const fade=(.93-.44*sat((u*u+v*v)/125000))*(.89+.31*noise(x*.009+4,y*.009+3));
        data[q++]=5+fade*(30*green+286*gold+57*n+77*lumen);
        data[q++]=18+fade*(248*green+158*gold+(126+47*site.hue)*n+92*lumen);
        data[q++]=29+fade*(205*green+39*gold+266*n+81*lumen);
        data[q++]=255;
      }
    }
    pen.putImageData(pixels,0,0);
    pen.globalCompositeOperation='screen';
    pen.globalAlpha=.48;
    pen.filter='blur(4px)';
    pen.drawImage(plate,0,0);
    pen.filter='none';
    pen.globalAlpha=1;
    pen.globalCompositeOperation='source-over';
  }

  let raf=0, point=null, timer;
  function paint() {
    raf=0;
    ctx.drawImage(plate,0,0,canvas.width,canvas.height);
    if (!point) return;
    const [x,y]=point;
    const radius=min(canvas.width,canvas.height)*.22;
    const lamp=ctx.createRadialGradient(x,y,0,x,y,radius);
    lamp.addColorStop(0,'rgba(200,254,250,.6)');
    lamp.addColorStop(.5,'rgba(155,212,250,.29)');
    lamp.addColorStop(1,'rgba(90,245,255,0)');
    ctx.save();
    ctx.globalCompositeOperation='color-dodge';
    ctx.fillStyle=lamp;
    ctx.fillRect(x-radius,y-radius,2*radius,2*radius);
    ctx.restore();
  }
  function requestPaint(){
    if(!raf) raf=requestAnimationFrame(paint);
  }
  function resize(){
    const rect=canvas.getBoundingClientRect();
    if(rect.width<1 || rect.height<1)return;
    const side=max(rect.width,rect.height);
    const dpr=min(max(2,window.devicePixelRatio||1),1120/side);
    const w=Math.round(rect.width*dpr),h=Math.round(rect.height*dpr);
    if(plate.width===w && plate.height===h && plate.dataset.ready)return;
    canvas.width=plate.width=w;canvas.height=plate.height=h;
    microscope();
    plate.dataset.ready='1';
    paint();
  }
  function clear(){point=null;requestPaint();}
  function highlight(e){
    const rect=canvas.getBoundingClientRect();
    point=[(e.clientX-rect.left)*canvas.width/rect.width,
      (e.clientY-rect.top)*canvas.height/rect.height];
    clearTimeout(timer);
    if(e.pointerType!=='mouse')timer=setTimeout(clear,950);
    requestPaint();
  }
  canvas.addEventListener('pointerdown',highlight);
  canvas.addEventListener('pointermove',highlight);
  canvas.addEventListener('pointerleave',e=>{if(e.pointerType==='mouse')clear();});
  canvas.addEventListener('pointercancel',clear);
  let debounce;
  const observer=new ResizeObserver(()=>{
    clearTimeout(debounce);
    debounce=setTimeout(resize,80);
  });
  function start(){
    observer.observe(canvas);
    resize();
  }
  // Compute once just before the section enters the viewport.
  if('IntersectionObserver' in window) {
    const first=new IntersectionObserver(entries=>{
      if (!entries.some(entry=>entry.isIntersecting)) return;
      first.disconnect();
      start();
    },{rootMargin:'360px'});
    first.observe(canvas);
  } else start();
})();
