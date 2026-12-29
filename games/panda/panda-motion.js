// 封面咀嚼和竹叶回弹，坐标对应 1672 × 941 的 park1.jpg。
(() => {
  const root=new URL('.',document.currentScript.src);
  const home=document.querySelector('#scenes [data-park="panda"]');
  const poster = home || document.querySelector('#welcome .poster') || document.querySelector('.poster');
  if (!poster) return;
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const photo = new Image();
  const surface = document.createElement('canvas');
  surface.setAttribute('aria-hidden','true');
  Object.assign(surface.style,{position:'absolute',inset:'0',width:'100%',height:'100%',pointerEvents:'none',zIndex:home?'auto':'-1'});
  const g = surface.getContext('2d');
  if (!g) return;
  // 三片竹叶围绕嘴边同一个支点旋转，保持原有长宽。
  const blades=[
    [new Path2D('M184 64 C230 51 294 69 347 104 Q260 90 229 79 Q206 69 184 64Z'),.18],
    [new Path2D('M184 64 C247 88 278 112 309 180 Q245 123 184 64Z'),.16],
    [new Path2D('M188 68 Q233 111 221 177 Q198 116 188 68 Z'),.21]
  ];
  // 静态底图只在初始化时合成一次。边缘渐隐到原画，耳后和下颌完全由干净底图提供。
  const clean=new Image();
  const base=surface.cloneNode();
  const back=base.getContext('2d');
  if(!back)return;
  const patch=document.createElement('canvas');
  patch.width=563;
  patch.height=550;
  function prepareBase(){
    const c=patch.getContext('2d');
    c.drawImage(clean,-932,0,1672,941);
    // 保留竹竿下方原有的枝叶，局部底图只覆盖嘴右侧。
    c.globalCompositeOperation='destination-out';
    const mask=document.createElement('canvas');
    mask.width=patch.width;
    mask.height=patch.height;
    const m=mask.getContext('2d');
    const keep=m.createLinearGradient(310,384,336,374);
    keep.addColorStop(0,'black');
    keep.addColorStop(1,'transparent');
    m.fillStyle=keep;
    m.fillRect(0,0,mask.width,mask.height);
    m.globalCompositeOperation='destination-in';
    const blend=m.createLinearGradient(0,296,0,370);
    blend.addColorStop(0,'transparent');
    blend.addColorStop(1,'black');
    m.fillStyle=blend;
    m.fillRect(0,0,mask.width,mask.height);
    c.drawImage(mask,0,0);
    // The moving leaf layer ends above the gripping paw.
    c.fillStyle='black';
    c.fill(new Path2D('M64 414H210L246 444L268 550H64Z'));
    c.globalCompositeOperation='destination-in';
    for(const axis of ['x','y']){
      const horizontal=axis==='x';
      const fade=c.createLinearGradient(0,0,horizontal?563:0,horizontal?0:550);
      fade.addColorStop(0,'transparent');
      fade.addColorStop(.06,'black');
      fade.addColorStop(.94,'black');
      fade.addColorStop(1,'transparent');
      c.fillStyle=fade;
      c.fillRect(0,0,563,550);
    }
  }
  function sway(k,lag){
    g.save();
    g.translate(1100,320);
    // 叶柄共用一个咬合点，叶片摆开时不露出底图亮线。
    g.save();
    g.translate(184,64);
    g.rotate(.18*(.35*k+.65*lag));
    g.fillStyle='#67651c';
    g.fill(new Path2D('M-2 0 Q5 -1 25 8 L16 11 L8 15 Z'));
    g.restore();
    for(const [blade,angle] of blades){
      g.save();
      g.translate(184,64);
      g.rotate(angle*(.35*k+.65*lag));
      g.translate(-184,-64);
      g.clip(blade);
      g.drawImage(photo,1280,370,175,140,180,50,175,140);
      g.restore();
    }
    g.restore();
  }
  // 每只耳朵向头后延伸，旋转时由静止的前额遮住耳根。
  const ears=[
    {x:141,y:222,outline:new Path2D('M33 215 C37 172 77 136 115 139 C157 140 186 187 171 230 C155 279 111 290 74 277 C45 266 30 245 33 215Z'),
      fur:new Path2D('M35 215 C39 172 77 136 115 139 Q144 139 155 166 Q114 210 93 277 C52 277 31 245 35 215Z'),
      texture:[1021,167,55,61,27,131,158,162]},
    {x:374,y:161,outline:new Path2D('M307 91 C309 56 339 39 374 45 C414 50 451 91 440 129 C431 169 390 190 350 171 Q302 148 307 91Z'),
      fur:new Path2D('M313 114 C295 78 323 46 361 45 C408 39 451 89 439 129 Q434 148 416 155 Q377 127 313 114Z'),
      texture:[1287,68,65,46,298,39,155,155]}
  ];
  function twitch(index,angle){
    const {x,y,outline,fur,texture}=ears[index];
    g.save();
    g.translate(952+x,y);
    g.rotate(angle);
    g.translate(-x,-y);
    g.clip(outline);
    g.drawImage(photo,...texture);
    g.clip(fur);
    g.drawImage(photo,952,0,480,300,0,0,480,300);
    g.restore();
  }
  const forehead=new Path2D('M1043 313 C1056 242 1082 190 1137 151 C1191 114 1260 105 1314 126 Q1393 150 1435 221 L1435 322 H1043Z');
  function drawHead(){
    g.save();
    g.clip(forehead);
    g.drawImage(patch,932,0);
    g.restore();
  }
  // 上眼皮先快速闭合，短暂停留，稍慢地睁开。
  const lids=[0,.32,.76,1,1,.86,.58,.27,.08,0];
  const eyelids=[];
  function eyeTexture(x,y){
    const tile=document.createElement('canvas');
    tile.width=tile.height=44;
    const c=tile.getContext('2d');
    c.drawImage(clean,x-11,y-10,22,20,0,0,44,44);
    c.globalCompositeOperation='destination-in';
    const fade=c.createRadialGradient(22,22,13,22,22,22);
    fade.addColorStop(0,'black');
    fade.addColorStop(1,'transparent');
    c.fillStyle=fade;
    c.fillRect(0,0,44,44);
    // 毛发明暗由纹理层提供，在闭合处柔和过渡。
    c.globalCompositeOperation='source-atop';
    c.translate(22,24);
    c.scale(1,.28);
    const depth=c.createRadialGradient(0,0,0,0,0,15);
    depth.addColorStop(0,'rgba(18,10,5,.48)');
    depth.addColorStop(1,'rgba(18,10,5,0)');
    c.fillStyle=depth;
    c.fillRect(-15,-15,30,30);
    return tile;
  }
  function blink(t){
    const elapsed=t<4?t-2.22:t-6.02;
    const k=lids[Math.floor(elapsed/.041)];
    if(!k)return;
    for(const [x,y,r] of [[1163,296,-.25],[1285,251,-.4]]){
      g.save();
      g.translate(x,y);
      g.rotate(r);
      // 两端停在眼角，开口随上下眼皮合拢。只覆盖眼球，不在眼皮上描线。
      const mask=new Path2D();
      mask.rect(-22,-22,44,44);
      if(k<1){
        const gap=1-k;
        mask.moveTo(-16,0);
        mask.bezierCurveTo(-11,3-23*gap,11,3-23*gap,16,0);
        mask.bezierCurveTo(11,3+16*gap,-11,3+16*gap,-16,0);
        mask.closePath();
      }
      g.clip(mask,'evenodd');
      g.globalAlpha=Math.min(1,k*2.5);
      g.drawImage(eyelids[x<1200?0:1],-22,-22);
      g.restore();
    }
  }
  // 闭合、松口、半张、张开、咬合共用同一条唇线。所有帧均无牙齿。
  const lips=[
    'M-18 3 Q-7 0 0 -1 Q8 1 18 3 Q0 3 -18 3Z',
    'M-18 3 Q-7 0 0 -1 Q8 1 18 3 Q0 6 -18 3Z',
    'M-18 3 Q-7 0 0 -1 Q8 0 18 3 C11 8 -11 8 -18 3Z',
    'M-18 3 Q-7 0 0 -1 Q8 0 18 3 C12 11 -12 11 -18 3Z',
    'M-18 3 Q-7 0 0 -1 Q8 0 18 3 C13 14 -13 14 -18 3Z',
    'M-18 3 Q-7 0 0 -1 Q8 0 18 3 C14 16 -14 16 -18 3Z'
  ].map(d=>new Path2D(d));
  function chew(k,lag){
    g.save();
    g.translate(1264,388);
    g.rotate(-.36);
    const shade=g.createLinearGradient(0,0,0,14);
    shade.addColorStop(0,'#201107');
    shade.addColorStop(.55,'#33160e');
    shade.addColorStop(1,'#704635');
    g.fillStyle=shade;
    const pose=lips[Math.round(k*(lips.length-1))];
    g.fill(pose);
    g.strokeStyle='#351f14';
    g.lineWidth=1.2;
    g.stroke(pose);
    g.restore();
    sway(k,lag);
  }
  let active=false,frame=0,last=-1,ox=0,oy=0,scale=1;
  function layout(){
    const w=poster.clientWidth,h=poster.clientHeight;
    if(!w||!h)return;
    const before=getComputedStyle(poster,'::before');
    const mobile=before.backgroundImage.includes('park1.jpg');
    const style=mobile?before:getComputedStyle(poster);
    const height=mobile?parseFloat(style.height)||h*.79:h;
    const pos=v=>home ? .5 : parseFloat(v.split(',').pop())/100||0;
    scale=Math.max(w/1672,height/941);
    ox=(w-1672*scale)*pos(style.backgroundPositionX);
    oy=(height-941*scale)*pos(style.backgroundPositionY);
    const ratio=Math.min(devicePixelRatio||1,2);
    surface.width=Math.round(w*ratio);surface.height=Math.round(h*ratio);
    g.setTransform(surface.width/w*scale,0,0,surface.height/h*scale,surface.width/w*ox,surface.height/h*oy);
    g.imageSmoothingQuality='high';
    base.width=surface.width;
    base.height=surface.height;
    back.setTransform(g.getTransform());
    back.drawImage(patch,932,0);
    // Join the upper claw to the pad, keeping the small gap between digits.
    back.save();
    back.fillStyle='#352820';
    back.fill(new Path2D('M1144 478Q1157 487 1154 503L1149 507Q1150 494 1141 487Z'));
    back.fillStyle='#bc8e5e';
    back.fill(new Path2D('M1144 480 Q1158 491 1152 503 Q1151 490 1144 480Z'));
    back.restore();
    last=-1;
  }
  function pulse(t,start,width){
    const x=(t-start)/width;
    return x<=0||x>=1?0:Math.sin(x*Math.PI)**2
  }
  function animate(now){
    if(!active)return;
    frame=requestAnimationFrame(animate);
    if(last>=0 && now>=last && now-last<30)return;
    last=now;
    const t=now/1000%8.4;
    const bite=t=>pulse(t,.35,.91)+pulse(t,1.28,.76)+pulse(t,2.1,.86)+pulse(t,5.33,1.06)+pulse(t,6.48,.8);
    g.clearRect(940,0,560,560);
    twitch(0,-.176*pulse(t,1.04,.38)+.032*pulse(t,1.42,.26));
    twitch(1,.164*pulse(t,1.6,.42)-.026*pulse(t,2.02,.28)+.14*pulse(t,6.16,.44));
    drawHead();
    blink(t);
    chew(bite(t),bite(t-.095)-.13*pulse(t,3.03,.31)-.13*pulse(t,7.36,.3));
  }
  function update(){
    if(home && !home.classList.contains('on')){
      cancelAnimationFrame(frame);
      active=false;
      return;
    }
    active=photo.naturalWidth>0&&!reduced.matches&&!document.hidden&&poster.getClientRects().length>0;
    cancelAnimationFrame(frame);
    base.hidden=surface.hidden=!active;
    if(active){layout();animate(performance.now())}
  }
  photo.src=home ? home.querySelector('img').src : new URL('assets/park1.jpg',root);
  clean.src=new URL('assets/panda-clean.webp',root);
  Promise.all([photo.decode(),clean.decode()]).then(()=>{
    prepareBase();
    eyelids.push(eyeTexture(1156,327),eyeTexture(1316,268));
    if(home){
      home.append(base,surface);
      new MutationObserver(update).observe(home,{attributes:true,attributeFilter:['class']});
    }else poster.prepend(base,surface);
    new ResizeObserver(update).observe(poster);
    document.addEventListener('visibilitychange',update);
    reduced.addEventListener('change',update);
    window.addEventListener('resize',update);
    update()
  }).catch(()=>{base.hidden=surface.hidden=true})
})();

