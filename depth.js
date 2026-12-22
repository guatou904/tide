// The same coordinates as the off-line renderer, with a travelling contraction
// along the bell, a rotating shell and a wave passing through the ray's wings.
(() => {
  'use strict';
  // Project the jelly onto the water with the same pulse and lateral drift.
  // Pre-filter once at a lower resolution. Each scan line reflects a different
  // slope of the water surface, so the ripples break up the reflected light.
  function makeReflection(canvas,stage,source) {
    if(!canvas)return null;
    const water=canvas.getContext('2d'),texture=document.createElement('canvas');
    const tw=texture.width=420,th=texture.height=390;
    const seed=texture.getContext('2d');
    // A long, narrow field of intersecting capillary waves modulates each
    // glint across its width. Keep it deterministic even when motion is off.
    const ripples=document.createElement('canvas');
    const mask=ripples.getContext('2d');
    ripples.width=144;ripples.height=448;
    const grid=mask.createImageData(ripples.width,224);
    let state=2701;
    for(let i=0;i<grid.data.length;i+=4){
      state=(Math.imul(state,1664525)+1013904223)>>>0;
      const a=state/4294967296;
      grid.data[i+3]=61+194*a*a;
    }
    mask.putImageData(grid,0,0);
    mask.putImageData(grid,0,224);
    let ready=false,span,mid,scale;
    function resize(){
      const width=canvas.clientWidth;
      scale=Math.min(1.5,devicePixelRatio||1,1600/Math.max(1,width));
      canvas.width=Math.round(width*scale);
      canvas.height=Math.round(canvas.clientHeight*scale);
      mid=stage.offsetLeft*scale;span=stage.offsetWidth*scale;
    }
    function draw(t,driftX,driftY){
      if(!span)return;
      if(!ready){
        if(!source.complete || !source.naturalWidth)return;
        seed.drawImage(source,0,0,tw,th);
        ready=true;
      }
      const w=canvas.width,h=canvas.height;
      water.clearRect(0,0,w,h);
      const pulse=Math.sin(1.36*t);
      const length=span*(.94+.026*pulse);
      const left=mid+driftX*scale-length*(820/1400);
      for(let row=0;row<h;row++){
        const v=row/h;
        const phase=105*Math.log(1+3.3*v);
        const swell=Math.sin(phase-1.4*t)+.45*Math.sin(phase*1.91+2.6*t);
        const chop=Math.sin(row*13.43+.8*t)*Math.sin(row*3.74-2.1*t);
        const dx=(swell+chop*2.1)*length*(.004+.016*v);
        const sy=.64-.61*v+.016*swell+.055*chop+(driftY-8*pulse)*scale/length;
        const glint=.5+.5*Math.sin(phase*2.3+3*chop+.6*swell+1.25*t);
        water.globalAlpha=(.37+.59*glint*glint)*(1-.39*v);
        water.drawImage(texture,0,Math.min(th-2,Math.max(0,sy*th)),tw,1.5,left+dx,row,length,1);
      }
      water.globalAlpha=1;
      water.globalCompositeOperation='destination-in';
      const cycle=t*5.8%224;
      water.drawImage(ripples,8+7*Math.sin(.68*t),cycle,125,202,0,0,w,h);
      water.globalCompositeOperation='source-over';
    }
    return {resize,draw};
  }
  function install(hero) {
  const index=Number(hero.dataset.specimen);
  const stage=hero.querySelector('.drift');
  const sources=[...stage.querySelectorAll('img')];
  const dust=hero.querySelector('.dust'),ctx=dust.getContext('2d');
  const reflection=makeReflection(hero.querySelector('.reflection'),stage,sources[0]);
  let w=0,h=0,on=false,visible=false,frame,clock=0,last=0,renderer;
  let px=.5,py=.5,x=.5,y=.5;
  const vertex=`#version 300 es
    in vec2 uv;
    out vec2 sampleAt;
    out float light;
    uniform float time,form,growth;
    mat2 turn(float a) { return mat2(cos(a),sin(a),-sin(a),cos(a)); }
    void main() {
      vec2 dim=vec2(1400.,1300.), anchor=vec2(820.,550.);
      vec2 p=uv*dim-anchor;
      light=1.;
      if(form<.5) {
        vec2 q=turn(-.51)*(p-vec2(-15.,20.));
        float wave=time*1.36-.0056*q.y;
        float tail=smoothstep(-60.,480.,q.y);
        float bell=1.-smoothstep(-80.,90.,q.y);
        float beat=sin(wave)-.18*sin(2.*wave);
        q.x+=q.x*.041*beat*(1.-tail)+tail*(41.*sin(wave*.79+q.y*.011)+14.*cos(.013*q.x-wave*1.4));
        q.y+=bell*beat*9.+tail*sin(wave+.019*q.x)*14.-sin(1.36*time)*13.;
        light+=.065*cos(wave*1.7+.004*q.x);
        p=turn(.51)*q+vec2(-15.,20.);
      } else if(form<1.5) {
        vec2 o=vec2(-45.,0.);
        p=o+turn(.093*sin(time*.42))*(p-o);
        p+=vec2(14.,70.+11.*cos(.55*time));
        light+=.13*cos(.018*length(p-o)-time*.9);
      } else {
        vec2 q=turn(.468)*(p+vec2(15.,79.));
        float u=min(1.15,abs(q.x)/448.);
        float lag=1.23*time-u*2.72;
        q.y+=u*u*77.*sin(lag);
        q.x-=q.x*.034*sin(2.*lag);
        q.x+=smoothstep(240.,714.,q.y)*sin(1.28*time-q.y*.009)*63.;
        p=turn(-.468)*q-vec2(15.,79.);
        p+=vec2(38.,56.+13.*sin(1.23*time));
        light+=.075*cos(lag);
      }
      vec2 ndc=2.*((p*growth+anchor)/dim)-1.;
      gl_Position=vec4(ndc.x,-ndc.y,0.,1.);
      sampleAt=uv;
    }`;
  const fragment=`#version 300 es
    precision mediump float;
    in vec2 sampleAt;
    in float light;
    uniform sampler2D scene;
    uniform float power;
    out vec4 color;
    void main() {
      float edge=smoothstep(0.,.045,min(sampleAt.x,1.-sampleAt.y));
      color=vec4(texture(scene,sampleAt,-.48).rgb*light*power*edge,1.);
    }`;
  function oceanGL(){
    const canvas=document.createElement('canvas');
    const gl=canvas.getContext('webgl2',{alpha:false,antialias:false,depth:false,powerPreference:'low-power'});
    if(!gl)return;
    const program=gl.createProgram();
    for(const [type,source] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]]){
      const shader=gl.createShader(type);
      gl.shaderSource(shader,source);gl.compileShader(shader);
      if(!gl.getShaderParameter(shader,gl.COMPILE_STATUS))return;
      gl.attachShader(program,shader);gl.deleteShader(shader);
    }
    gl.linkProgram(program);
    if(!gl.getProgramParameter(program,gl.LINK_STATUS))return;
    gl.useProgram(program);
    const pos=gl.getAttribLocation(program,'uv');
    const uniforms={};
    for(const name of ['form','time','power','growth'])uniforms[name]=gl.getUniformLocation(program,name);
    const verts=[];
    const cols=88,rows=84;
    for(let row=0;row<rows;row++){
      if(row)verts.push(0,row/rows);
      for(let col=0;col<=cols;col++)verts.push(col/cols,row/rows,col/cols,(row+1)/rows);
      if(row<rows-1)verts.push(1,(row+1)/rows);
    }
    gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(verts),gl.STATIC_DRAW);
    gl.enableVertexAttribArray(pos);gl.vertexAttribPointer(pos,2,gl.FLOAT,false,0,0);
    gl.enable(gl.BLEND);gl.blendFunc(gl.ONE,gl.ONE);
    const textures=sources.map(img=>{
      const texture=gl.createTexture();
      gl.bindTexture(gl.TEXTURE_2D,texture);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);
      const width=innerWidth<720?1400:Math.min(2800,gl.getParameter(gl.MAX_TEXTURE_SIZE));
      let src=img;
      if(width<img.naturalWidth){
        src=document.createElement('canvas');src.width=width;src.height=width*13/14;
        src.getContext('2d').drawImage(img,0,0,src.width,src.height);
      }
      gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,gl.RGB,gl.UNSIGNED_BYTE,src);
      gl.generateMipmap(gl.TEXTURE_2D);
      return texture;
    });
    if(gl.getError()!==gl.NO_ERROR)return;
    stage.appendChild(canvas);stage.classList.add('lit');
    canvas.addEventListener('webglcontextlost',()=>{
      stage.classList.remove('lit');renderer=null;
    });

    function resize(){
      const target=Math.min(stage.clientWidth*Math.min(devicePixelRatio,2),2400);
      canvas.width=Math.round(target);
      canvas.height=Math.round(target*13/14);
      gl.viewport(0,0,canvas.width,canvas.height);
    }
    function paint(i,strength){
      gl.uniform1f(uniforms.form,i);
      gl.uniform1f(uniforms.power,strength);
      gl.uniform1f(uniforms.growth,.93+.07*strength);
      gl.bindTexture(gl.TEXTURE_2D,textures[0]);
      gl.drawArrays(gl.TRIANGLE_STRIP,0,verts.length/2);
    }
    function draw(){
      gl.clear(gl.COLOR_BUFFER_BIT);
      gl.uniform1f(uniforms.time,clock);
      paint(index,1);
    }
    resize();return {resize,draw};
  }

  // Three depths of suspended matter, gently repelled by a nearby pointer.
  let seed=714;
  const random=()=>((seed=Math.imul(seed,48271)>>>0)/4294967296);
  const points=Array.from({length:520},(_,i)=>({
    x:random(),y:random(),z:random()**2,r:random(),a:random()*6.28,warm:i%9===2
  }));
  function shine(p){
    const n=p.z, a=p.a, t=clock*(.28+.16*n);
    let u=p.x*w+(x-.5)*n*41+16*Math.sin(t+a);
    let v=((1+p.y-(clock*(2+6*n)/(h+30))%1)%1)*(h+30)-15+(y-.5)*n*32+9*Math.sin(t*.83-a);
    const dx=u-x*w,dy=v-y*h,k=.45*Math.exp(-(dx*dx+dy*dy)*.00019);
    u+=dx*k;v+=dy*k;
    const opacity=(.07+n*.31)*(.78+.22*Math.sin(a+3*t))*(u<w*.43?.63:1);
    ctx.fillStyle=p.warm?'#ffd494':'#bcf2ff';
    ctx.globalAlpha=opacity;
    const rad=.25+.88*n+p.r*.47;
    ctx.beginPath();ctx.arc(u,v,rad,0,Math.PI*2);ctx.fill();
    if(p.r>.86){
      ctx.globalAlpha=opacity*.22;
      ctx.beginPath();ctx.arc(u,v,rad*2.3,0,Math.PI*2);ctx.fill();
    }
  }
  function render(){
    x+=.058*(px-x);y+=.058*(py-y);
    const dy=Math.sin(clock*.75);
    const driftX=(x-.5)*17+4*Math.cos(clock*.43),driftY=(y-.5)*13+6*dy;
    stage.style.translate=driftX+'px '+driftY+'px';
    reflection?.draw(clock,driftX,driftY);
    if(!renderer){
      const inhale=Math.sin(1.36*clock);
      stage.style.scale=index===0?(1+.014*inhale)+' '+(1-.013*inhale):'1';
      stage.style.rotate=(index===1?Math.sin(clock*.36)*4:dy*1.15)+'deg';
    }else renderer.draw();
    ctx.clearRect(0,0,w,h);
    const limit=Math.min(points.length,Math.max(110,Math.floor(w*h/2540)));
    for(let i=0;i<limit;i++)shine(points[i]);
  }
  function resize(){
    w=dust.clientWidth;h=dust.clientHeight;
    const dpr=Math.min(2,devicePixelRatio||1);
    dust.width=w*dpr;dust.height=h*dpr;ctx.setTransform(dpr,0,0,dpr,0,0);
    reflection?.resize();renderer?.resize();render();
  }
  function animate(now){
    if(now-last>31){clock+=Math.min(now-last,68)*.001;last=now;render();}
    frame=requestAnimationFrame(animate);
  }
  function sync(){
    cancelAnimationFrame(frame);
    if(visible&&on&&!document.hidden&&!document.querySelector('dialog[open]')){
      last=performance.now();frame=requestAnimationFrame(animate);
    }
  }
  if(reflection)sources[0].addEventListener("load",render,{once:true});
  new ResizeObserver(resize).observe(dust);
  new IntersectionObserver(entries=>{visible=entries[0].isIntersecting;sync();}).observe(hero);
  const dialogs=new MutationObserver(sync);
  document.querySelectorAll('dialog').forEach(d=>dialogs.observe(d,{attributes:true,attributeFilter:['open']}));
  document.addEventListener('visibilitychange',sync);
  hero.addEventListener('pointermove',e=>{
    if(e.pointerType==='touch')return;
    const box=dust.getBoundingClientRect();
    px=Math.max(0,Math.min(1,(e.clientX-box.left)/w));py=(e.clientY-box.top)/h;
  });
  hero.addEventListener('pointerleave',()=>{px=py=.5;});
  resize();
  const lazy=new IntersectionObserver(entries=>{
    if(!entries[0].isIntersecting)return;
    lazy.disconnect();
    if(location.protocol==='file:'&&!sources[0].src.startsWith('data:'))return;
    sources[0].decode().then(()=>{
      renderer=oceanGL();
      if(renderer){stage.style.scale=stage.style.rotate='none';render();}
    }).catch(()=>stage.classList.remove('lit'));
  },{rootMargin:'240px'});
  lazy.observe(hero);
  return play=>{on=play;sync();render();};
  }
  const controllers=Array.from(document.querySelectorAll('[data-specimen]'),install);
  window.depth={motion(play){controllers.forEach(set=>set(play));}};
})();
