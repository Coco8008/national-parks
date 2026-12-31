'use strict';
const $=s=>document.querySelector(s),play=$('#play'),canvas=$('#sky'),g=canvas.getContext('2d'),box=$('dialog'),latest=$('#latest');
const clamp=(v,l=0,h=1)=>Math.min(h,Math.max(l,v)),tau=Math.PI*2;
const {sin,cos}=Math;
const habitats=new Image(),fieldScenes=new Image();
const views=stops.map(()=>new Image());
const tile=i=>i>=1&&i<=14?i-1:i===22||i===23?i-8:-1;
function icon(i){
 if(i===0)return '<i class="orb" style="background:url(park4-matte.webp) 96% center/181% auto"></i>';
 const n=tile(i),j=n<0?i:n,m=n<0?5:4;
 return '<i class="orb" style="background:#f9ebc9 url('+(n<0?'atlas':'wild')+'.webp) '+(j%m*100/(m-1))+'% '+(Math.floor(j/m)*100/(m-1))+'% / '+m*100+'% '+m*100+'%"></i>'
}
const distance=3000;
const dropRate=1.08;
const lightFallRate=1.8975; // 仅金光落下和折线追光提速
const roundLimit=165; // 正式巡飞含绕飞，不计试玩和暂停
function trailRate(){
 // 给剩余观察窗、穿雾和绕飞留足时间。只加快追光，不压缩采粉时间。
 const left=route.length-s.index;
 const available=roundLimit-s.time-s.crossTime-2*left-(stops.length-1-s.zone)*.86-5;
 return Math.max(1.09,Math.min(1.5,3.4*left/Math.max(1,available)))
}
let W,H,U,s,previous=0,mode='cover',drag=null,all=new Set();
try{all=new Set(JSON.parse(localStorage.wuyiRecords||'[]'))}catch{}
for(const [i,name,a,b] of notes)$('#notes').insertAdjacentHTML('beforeend','<div class="note">'+icon(i)+'<p><b>'+name+'</b>'+a+'<br>'+b+'</p></div>');
function popup(title,html,actions){
 release();box.className="";box.innerHTML='<h2>'+title+'</h2>'+html+'<div class="actions"></div>';
 for(const [name,f] of actions){
  const b=document.createElement('button');b.textContent=name;b.onclick=()=>{box.close();f()};$('.actions').append(b)
 }
 box.showModal();box.scrollTop=0
}
function help(){
 const rules='<h3>金斑喙凤蝶的武夷巡飞</h3>'+
  '<p>左右拖动凤蝶，迎上金光。沿光带飞行，遇到折线就转弯。</p>'+
  '<p>小花出现时，跟住花心。细圈绕满一圈，就采到一束花粉。</p>'+
  '<p>从云雾村落飞到茶园林缘，穿过五处生境。<br>用蝶身对准圆心，翼尖无效。满分 100 分，详细计分见道具说明。<br>先接金光。直线稳住，横线滑到另一端，折线按住跟着转。<br>其中 6 段还会出现道具、三枚光粒和小花。</p>';
 popup('玩法手记',rules,[['先试玩',()=>start(true)],['开始游戏',start],['返回封面',home]]); box.className='field-guide';
 box.insertAdjacentHTML('afterbegin','<p class="guide-park">武夷山国家公园　·　五景巡飞</p>');
}
$('#help').onclick=()=>{if(parts.length)help()};
function book(back){
 let html='<p>累计发现 '+all.size+' / 24　·　灰色为待观察</p>';
 categories.forEach((c,j)=>{
  html+='<h3>'+c+'</h3>';
  records.forEach(([name,fact],i)=>{
   if((i<7?0:i<15?1:2)!==j)return;
   html+='<div data-id="'+i+'" class="row '+(all.has(i)?'':'off')+'">'+icon(i)+'<div><b>'+name+'</b>'+(all.has(i)?fact:('在'+stops[zoneOf(i)][0]+'追光'))+'</div></div>'
  })
 });
 popup('武夷生态记录',html,[['返回',back]]);
 for(const row of box.querySelectorAll('.row:not(.off)')){
  const btn=document.createElement('button');btn.textContent='回看';
  btn.style.cssText='flex:none;margin-left:auto;font-size:.82em;padding:.4em .6em';
  btn.onclick=()=>{const y=box.scrollTop;box.close();showRecord(+row.dataset.id,()=>{book(back);box.scrollTop=y})};
  row.append(btn)
 }
}
function pause(){
 if(mode!=='fly'||box.open)return;
 popup('巡飞暂停','<p>'+(s.lesson?'巡飞试玩':stops[s.zone][0])+'　·　'+$('#meters').textContent+'</p><p>滑动让蝶身对准金光，再顺着光带转弯。松手保持航向。</p>',[['继续巡飞',()=>{}],['查看图鉴',()=>book(pause)],['返回封面',home]])
}
$('#backHome').onclick=()=>{
 if(!s.seen.size)return home();
 popup('返回封面？','<p>本次巡飞将结束，已收集的 '+s.seen.size+' 项记录保留在图鉴中。</p>',[['继续巡飞',()=>{}],['返回封面',home]])
};
$('#pause').onclick=pause;$('#book').onclick=()=>book(()=>{});
box.oncancel=e=>{e.preventDefault();box.close();if(mode==='report')report()};
function home(){stopTilt();music.pause();cancelAnimationFrame(frameId);mode='cover';play.hidden=true;$('#welcome').hidden=false;release()}
function resize(){
 const d=Math.min(devicePixelRatio,2,1800/Math.max(1,canvas.clientWidth));
 if(W===Math.round(canvas.clientWidth*d)&&H===Math.round(canvas.clientHeight*d))return;
 W=canvas.width=Math.round(canvas.clientWidth*d);H=canvas.height=Math.round(canvas.clientHeight*d);U=Math.min(W,H);
 if(U){
  const lensBox=lens();
  play.style.setProperty('--lensCenter',100*lensBox.x/W+'%');
  play.style.setProperty('--lensBase',100*(lensBox.y+lensBox.size/2)/H+'%');
  play.style.setProperty('--lensWidth',100*lensBox.size/W+'%');
 }
 if(U&&s?.trail&&mode!=='cover')draw();
}
new ResizeObserver(resize).observe(canvas);
function start(practice=false){
 music.pause();music.currentTime=0;delete music.dataset.resume;delete music.dataset.away;
 release();
 s={time:0,p:0,x:.5,target:.5,bank:0,index:-1,combo:0,best:0,pollenCount:0,speed:1,phase:0,seen:new Set(),until:0,burst:0,finish:0};
 stopTilt();initRun();s.crossTime=0;
 s.lesson=practice?'light':null;s.zone=0;
 latest.hidden=false;latest.innerHTML=icon(0)+'<strong>金斑喙凤蝶</strong><small>迎上金光，点亮沿途图鉴。</small>';refreshShelf();play.hidden=false;$('#welcome').hidden=true;mode='fly';play.className=practice?'practice':'';$('#skip').hidden=!practice;$('#skip').textContent=practice?'跳过试玩 ›':'跳过 ›';$('output').innerHTML='';resize();update(0);draw();
 previous=performance.now();cancelAnimationFrame(frameId);frameId=requestAnimationFrame(loop)
}
$('#start').onclick=()=>start(true);
$('#toolsButton').onclick=runInfo;$('#tilt').onclick=toggleTilt;
const music=$('#forest'),musicButton=$('#music');
music.volume=.28;
musicButton.onclick=()=>{
 if(!music.paused){music.pause();return}
 music.play().catch(()=>{musicButton.title='音乐加载失败，请重试'});
};
music.onplay=music.onpause=()=>{
 musicButton.setAttribute('aria-pressed',String(!music.paused));
 musicButton.title=music.paused?'开启音乐':'关闭音乐';
};
new MutationObserver(()=>{
 if(box.open||document.hidden){
  if(!music.paused){music.pause();music.dataset.resume='1'}
 }else if(music.dataset.resume){
  delete music.dataset.resume;
  if(mode==='fly')music.play().catch(()=>{});
 }
}).observe(box,{attributeFilter:['open']});
document.addEventListener('visibilitychange',()=>{
 if(document.hidden&&!music.paused){music.pause();music.dataset.away='1'}
 else if(!document.hidden&&music.dataset.away){
  delete music.dataset.away;
  if(mode==='fly'&&!box.open)music.play().catch(()=>{});
 }
});
for(const startAt of shotMarkers()){
 const tick=document.createElement('i');
 tick.style.left=startAt+'%';$('.track').append(tick);
}
function shotMarkers(){
 let n=0;
 return stops.slice(0,-1).map(row=>100*(n+=row[1].length)/route.length)
}
function score(){
 const r=s.run;
 return Math.min(100,Math.floor(3*s.seen.size+s.pollenCount+r.tools+.25*(r.sets+r.seeds)+r.stamps.size+r.extra))
}
// 仅在结算时补分，分档封顶以免跨档时总分下降。
function journalScore(raw){
 if(raw<55)return Math.min(60,raw+10);
 if(raw<65)return Math.min(65,raw+5);
 return raw;
}
function refreshShelf(){
 const from=Math.floor(Math.max(0,s.index)/8)*8;
 $('#slots').innerHTML=route.slice(from,from+8).map(id=>{
  const lit=s.seen.has(id),name=records[id][0];
  return '<button data-entry="'+id+'" class="'+(lit?'lit':'dim')+'" aria-label="'+name+(lit?'，已点亮':'，待发现')+'">'+icon(id)+'<span>'+(({0:'喙凤蝶',1:'角雉',7:'岩茶',9:'红豆杉',12:'木兰',14:'野花',15:'丹霞',17:'茶园',18:'林缘',19:'林冠',20:'廊道',21:'相机',23:'标识'})[id]||name)+'</span></button>'
 }).join('');
 $('#book').textContent='图鉴 '+s.seen.size+' / '+route.length;
}
$('#slots').onclick=e=>{
 const b=e.target.closest('button');
 if(b){const id=+b.dataset.entry;if(s.seen.has(id))showRecord(id);else book(()=>{})}
};
function release(){tilt.zero=null;tilt.x=tilt.y=0;keys.clear();drag=null}
latest.onclick=()=>{
 const id=s.displayId;
 if(id==null)return book(()=>{});
 showRecord(id)
};
function showRecord(id,back){
 popup(records[id][0],'<canvas id="detailView" width="720" height="720" style="display:block;margin:auto;width:min(100%,40vh,400px);height:auto;border-radius:50%;border:2px solid #b98f50"></canvas><h3>'+habitat[id][3]+'</h3><p>'+records[id][1]+'</p>',back?[['返回图鉴',back]]:[['继续巡飞',()=>{}],['查看图鉴',()=>book(()=>{})]])
 const detail=$('#detailView'),begin=performance.now();
 function replay(now){
  if(!detail.isConnected||!box.open)return;
  const t=reduced.matches?2.5:Math.min(2.5,(now-begin)/650);
  observation(detail.getContext('2d'),id,t,720,720);
  if(!reduced.matches&&t<2.5)requestAnimationFrame(replay)
 }
 replay(begin);
}
play.oncontextmenu=e=>e.preventDefault();
const keys=new Set(),wild=new Image();
function steer(e){
 const rect=canvas.getBoundingClientRect();
 drag.pitch=clamp((e.clientY-rect.top)/rect.height*2-1,-1,1);
 s.target=clamp((e.clientX-rect.left)/rect.width+drag.offset,.175,.825)
}
play.onpointerdown=e=>{
 if(mode!=='fly'||box.open||e.button!==0||e.target.closest('nav,aside,button')||drag!==null)return;
 const rect=canvas.getBoundingClientRect();
 const u=(e.clientX-rect.left)/rect.width,v=(e.clientY-rect.top)/rect.height;
 const onWing=Math.abs(u-s.x)<wingspan()*.5/W&&Math.abs(v-hero()[1]/H)<.16;
 drag={id:e.pointerId,offset:onWing?s.x-u:0};
 steer(e);play.setPointerCapture(e.pointerId)
};
play.onpointermove=e=>{if(drag?.id===e.pointerId)steer(e)};
function up(e){if(drag?.id===e.pointerId)drag=null}
play.onpointerup=play.onpointercancel=play.onlostpointercapture=up;
window.onkeydown=e=>{
 if(mode!=='fly'||box.open)return;
 if(e.code==='Escape')return pause();

 if(['ArrowLeft','ArrowRight','KeyA','KeyD'].includes(e.code)){
  e.preventDefault();keys.add(e.code);
  if(!e.repeat)s.target=clamp(s.target+direction()*.055,.175,.825)
 }
};
const direction=()=>Number(keys.has('ArrowRight')||keys.has('KeyD'))-Number(keys.has('ArrowLeft')||keys.has('KeyA'));
window.onkeyup=e=>keys.delete(e.code);
window.onblur=release;document.onvisibilitychange=()=>{if(document.hidden)pause();else previous=performance.now()};
box.addEventListener('close',()=>{previous=performance.now()});
const ease=v=>v*v*(3-2*v);
function progressAt(){return s.p*route.length-s.index}
function hero(){return [W*s.x,H*(W<H?.57:.61)+(reduced.matches?0:U*(.009*sin(s.time*3)-.005*cos(s.phase)))]}
function wingspan(){return Math.min(W*(W<H?.45:.315),H*.64)}
function showSighting(entry){
 const id=s.displayId=entry.id;
 $('#lensName').textContent=records[id][0];
 latest.hidden=false;latest.innerHTML='<canvas class="closeup" width="320" height="320" aria-hidden="true"></canvas>'+'<strong>'+records[id][0]+'</strong><small>'+records[id][1].split('。')[0]+'。</small>';
 const detail=latest.querySelector('canvas');
 entry.preview=detail.getContext('2d');observation(entry.preview,id,reduced.matches?1.8:0,320,320);
}
function collect(){
 const id=route[s.index];
 s.hit={id,time:s.time,x:s.x};

 if(active(2))addBonus(0,s.x,undefined,3);
 s.combo++;s.best=Math.max(s.best,s.combo);
 s.seen.add(id);refreshShelf();all.add(id);try{localStorage.wuyiRecords=JSON.stringify([...all])}catch{}
}
function practiceStep(dt){
 const r=s.run;
 if(s.lesson==='light'&&s.time>=.85/(lightFallRate*dropRate)&&touchesBody(W*.30,hero()[1]-U*.055)){
  s.lesson=r.stage='gift';
  s.trail={clock:0,points:[{x:.68}]};
  r.group=0;
  r.items=[{type:1,x:.68,from:.5,start:0,due:1.15}];
 }else if(s.lesson==='gift'||s.lesson==='seeds'){
  // 练习目标到达后停在判定区，接到才继续。复用正式巡飞的命中与道具效果。
  const target=r.items[0];
  s.trail.clock=Math.min(target.due,s.trail.clock+dt*.84*dropRate);
  tickItems(dt,0);
  s.lesson=r.stage;
 }
 if(s.lesson==='flower')followPollen(dt);
 const messages={
  light:'① 向左拖动，让蝶身对准金光',
  gift:'② 向右接住花蜜，采粉会更快',
  seeds:'③ 花蜜已接住，依次接小圆点　'+(r.group||0)+' / 3',
  flower:s.pollen?.done?'采粉成功！准备出发':'④ 已集齐 3 颗！跟住花心，等细圈绕满'
 };
 const message=messages[s.lesson];
 if($('output').textContent!==message){
  $('output').textContent=message;
  $('#zone').textContent='巡飞试玩';
  $('#meters').textContent=(Object.keys(messages).indexOf(s.lesson)+1)+' / 4'
 }
}
function update(dt){
 


 if(s.cross){
  s.cross.t+=dt;
  s.crossTime+=dt;
  if(s.cross.t<.84)return;
  s.cross=null;
  play.classList.remove('throughMist');
  s.phase+=tau*2;
  return
 }
 const lastP=s.p;
 s.time+=dt;
 if(!s.lesson&&s.index>=0){
  const r=s.run,tr=s.trail;
  if(r.stage==='watch'){
   const age=s.time-s.sighting.time;
   s.p=(s.index+r.watchFrom+(1-r.watchFrom)*clamp(age/2))/route.length;
  }else{
   prepareSpeed(dt);steerRun(dt);
   const falling=r.stage==='trail'&&(!tr.index||tr.kind==='turn');
   tr.clock+=dt*dropRate*runSpeed()*(falling?lightFallRate:1)*(r.stage==='trail'?trailRate():1);
   const goal=tr.bonus?7:tr.kind==='straight'?2.85:tr.points[tr.points.length-1].due;
   s.p=(s.index+.86*clamp(tr.clock/goal))/route.length;
  }
 }
 s.target=clamp(s.target+direction()*dt*.81,.175,.825);
 const dx=s.target-s.x;
 s.x+=clamp(dx*(1-Math.exp(-dt*16)),-dt*1.13,dt*1.13);
 s.bank+=(clamp(dx*4.2,-.44,.44)-s.bank)*(1-Math.exp(-dt*8));
 s.phase+=dt*(24+3*sin(s.time*2.8)+8*Math.abs(s.bank))*runSpeed();
 if(s.lesson)return practiceStep(dt);
 const index=Math.min(route.length-1,Math.floor(s.p*route.length+1e-9));
 if(index!==s.index){
  $('#giftNote').hidden=true;
  s.index=index;s.sighting=null;s.hit=null;s.pollen=null;s.miss=false;
  const nextZone=zoneOf(route[index]);
  if(nextZone===s.zone+1&&!reduced.matches){
   s.cross={from:s.zone,t:0};
   play.classList.add('throughMist')
  }
  s.zone=nextZone;beginTrail();setupItems();refreshShelf();
  $('output').textContent=''
 }
 if(s.run.stage!=='watch')tickItems(dt,(s.p-lastP)*distance);
 const run=s.run;
 if(run.stage==='trail'){
  advanceTrail(dt);
  if(s.hit||s.miss){
   // 每站都展示一次观察窗，只有实际完成光路才写入图鉴。
   s.sighting=s.hit||{id:route[s.index],time:s.time};
   showSighting(s.sighting);
   run.stage='watch';run.watchFrom=progressAt();
   run.fx=[];$('#runNote').textContent='';$('#giftNote').hidden=!run.chosen
  }
 }
 if(run.stage==='flower'){
  followPollen(dt);
  if(s.pollen.done?s.time-s.pollen.end>.38:s.time-s.pollen.start>1.85){
   s.pollen=null;run.stage='trail';s.trail.points[0].due=elapsed()+1.32
  }
 }
 play.classList.toggle('observing',run.stage==='watch');
 const hudKey=[score(),s.index,s.combo,s.pollenCount,s.miss,s.pollen?.done,run.stage,s.trail.index,run.items[0]?.order].join('/');
 if(s.hudKey!==hudKey){
  s.hudKey=hudKey;
  if(s.shownZone!==s.zone){
   s.shownZone=s.zone;
   const first=Math.max(0,Math.min(s.zone-1,stops.length-3));
   $('#zone').innerHTML=stops.map(([name],i)=>
    '<span'+(i===s.zone?' aria-current="step"':'')+(i<first||i>=first+3?' class="distant"':'')+'><span class="stopName">'+name+'</span></span>'
   ).join('');
  }
  $('#points').textContent=score();
  $('#streak').textContent=s.combo+' 次';
  $('#flowers').textContent=s.pollenCount+' 次';
  $('#hint').textContent=run.stage==='watch'?(s.hit?'图鉴已点亮':'观察中 · 未点亮'):run.stage==='gift'?'迎上圆牌 · '+gifts[run.items[0].type][0]:run.stage==='seeds'?'顺序接光粒 · '+run.items[0].order+' / 3':s.pollen?(s.pollen.done?'采粉成功 · ＋'+s.pollen.points+' 分':'跟随花心 · 采花粉'):s.miss?'错过金光 · 继续飞行':(!s.trail.index?'先接住金光':({straight:'稳住蝶身 · 蓄满光圈',cross:'按住滑向另一端',turn:'顺着光带转向'})[s.trail.kind]);
 }
 $('#meters').textContent='航程 '+Math.floor(distance*s.p)+' 米';
 const meter=$('progress');
 meter.value=s.p;
 const percent=Math.floor(100*s.p);
 if(s.lastPercent!==percent){s.lastPercent=percent;$('#percent').textContent=percent+'%'}
 meter.parentElement.style.setProperty('--distance',(100*s.p)+'%');
 if(s.p>=1){stopTilt();mode='end';music.pause();release();play.className='ending';$('#skip').hidden=false}
}
// 色键分离原画中的前翅、身体与林缘枝叶。
const specimen=new Image(),sheet=new Image(),atlas=new Image(),parts=[];
function prepare(){
 const c=document.createElement('canvas');c.width=1536;c.height=1024;
 const ctx=c.getContext('2d');ctx.drawImage(sheet,0,0,1536,1024);
 const img=ctx.getImageData(0,0,1536,1024),a=img.data;
 for(let i=0;i<a.length;i+=4){
  const magenta=Math.min(a[i],a[i+2])-a[i+1];
  if(magenta>35&&a[i+2]>120){a[i+3]*=clamp((190-magenta)/155);a[i+2]=Math.min(a[i+2],a[i+1]+20)}
 }
 ctx.putImageData(img,0,0);
 for(const [x,y,w,h] of [[280,0,976,590],[0,550,790,474],[805,550,731,474]]){
  const p=document.createElement('canvas');p.width=w;p.height=h;
  const q=p.getContext('2d');q.drawImage(c,x,y,w,h,0,0,w,h);
  if(!parts.length){q.clearRect(0,530,250,60);q.clearRect(745,530,230,60)}
  else q.clearRect(parts.length===1?500:100,0,100,47);
  parts.push(p)
 }
 $('#start').disabled=false;$('#start').textContent='开始游戏'
}
function loadImage(pic,url){
 return new Promise((resolve,reject)=>{pic.onload=resolve;pic.onerror=reject;pic.src=url})
}
Promise.all([...medals.map((image,i)=>loadImage(image,medalSources[i])),loadImage(fieldScenes,'field-scenes.webp'),loadImage(habitats,'habitats.webp'),loadImage(wild,'wild.webp'),loadImage(specimen,'park4-matte.webp'),...views.map((v,i)=>loadImage(v,sceneArt[i]===4?'tea-forest.webp':'view'+sceneArt[i]+'.webp')),loadImage(sheet,spriteURI),loadImage(atlas,'atlas.webp')])
 .then(()=>{prepareInsect();prepare();if(location.hash==="#finale")previewFinale();else if(location.hash==="#flight")start();else if(location.hash==="#mist")previewMist();}).catch(()=>$('#start').textContent='加载失败，请刷新');
// 沿实拍图的翅缘裁取左右整翅，保留原始金斑、脉纹以及后翅波浪边。
const reduced=matchMedia('(prefers-reduced-motion: reduce)');
const insectLayers=[];
function prepareInsect(){
 // 原画右侧局部坐标 (700,0)，胸部作为两翼共同转轴。
 const left='M464 422L438 409C381 384 304 356 242 354C163 347 38 379 23 431C11 485 111 505 143 544C157 558 157 575 180 585C239 623 269 604 315 569C303 604 282 650 290 649C314 641 325 655 318 691Q316 706 325 699C343 677 362 692 359 716Q358 728 368 720C413 695 400 787 375 848Q371 868 380 858Q385 851 390 823C406 754 420 716 461 737Q471 744 473 726Q478 701 499 703Q513 704 511 663C505 603 494 527 473 454Z';
 const right='M460 422L476 383C500 277 670 54 771 49C841 45 824 145 802 201C792 235 788 260 794 305Q796 317 788 337C781 356 779 380 757 393Q731 410 671 406Q710 416 731 438C746 453 786 473 770 479Q743 492 772 525Q788 542 774 538C750 534 740 553 762 574Q775 586 762 585C736 580 739 606 769 629L837 689Q850 702 837 698C780 649 710 599 695 649Q692 661 679 651Q654 632 640 646Q630 654 618 635C583 584 539 479 490 431Z';
 const body='M424 378Q424 371 431 371L423 356L436 366L429 351L447 363Q459 359 462 376Q496 391 502 439C514 473 551 551 539 564Q528 569 493 496L468 461Q432 444 433 392Q420 388 424 378Z';
 const outlines=[left,right,body];
 for(const [index,outline] of outlines.entries()){
  const layer=document.createElement('canvas');
  layer.width=1024;layer.height=768;
  const ctx=layer.getContext('2d');
  ctx.translate(512,256);ctx.scale(1.08,1.08);ctx.rotate(.49);ctx.translate(-461,-418);
  ctx.fill(new Path2D(outline));
  if(index===2){
   ctx.lineCap='round';ctx.lineWidth=3;
   ctx.stroke(new Path2D('M429 379Q381 308 328 299M446 366Q437 285 473 245'));
   ctx.fill(new Path2D('M350 306Q320 303 325 297Q330 294 350 306M460 266Q469 238 476 242Q478 247 460 266'));
  }
  ctx.globalCompositeOperation='source-in';ctx.drawImage(specimen,-700,0);
  insectLayers.push(layer)
 }
 const cut=new Path2D();
 cut.addPath(new Path2D(left+right),new DOMMatrix([.5,0,0,.5,350,0]));
 prepareCover(cut);
}
function wings(g,x,y,width,phase,bank,elevation,rest=0,flutter=null,rearView=0){
 const k=width/494,settle=rest;
 const beat=reduced.matches?0:(1-settle)*(flutter??(.18+.82*ease(clamp(.55+.62*sin((s?.time||0)*2.6)))));
 // 巡飞时从后上方跟拍，落花时逐渐回到原来的展示角度。
 const pitch=.88-.23*rearView+.019*elevation+.022*beat*sin(phase-.6);
 const depth=Math.sqrt(Math.max(0,1-pitch*pitch));
 g.save();g.translate(x,y);g.rotate(bank*.76);g.scale(k,k);g.imageSmoothingQuality='high';
 // 以胸部为轴投影左右翅面。转向时两侧升角略有差异。
 for(const side of [-1,1]){
  const theta=.085+beat*(.15+.56*sin(phase)+.045*sin(2*phase))+.32*bank*side;
  g.save();
  g.transform(cos(theta),-side*sin(theta)*depth,0,pitch,0,0);
  
  g.drawImage(insectLayers[side===1?1:0],-256,-128,512,384);g.restore()
 }
 g.scale(1,pitch);
 g.drawImage(insectLayers[2],-256,-128,512,384);g.restore()
}

function paintIcon(i,x,y,r,g){
 g.save();g.translate(x,y);g.beginPath();g.arc(0,0,r,0,tau);
 g.strokeStyle='#fff1bc';g.lineWidth=4;g.stroke();g.clip();
 if(i===0){g.drawImage(specimen,700,0,941,941,-r,-r,2*r,2*r);g.restore();return}
 const n=tile(i);if(n>=0){const c=wild.width/4;g.fillStyle='#fff0ce';g.fillRect(-r,-r,r*2,r*2);g.drawImage(wild,n%4*c,Math.floor(n/4)*c,c,c,-r,-r,r*2,r*2);g.restore();return}const cell=atlas.width/5;
 g.drawImage(atlas,i%5*cell+2,Math.floor(i/5)*cell+2,cell-4,cell-4,-r,-r,2*r,2*r);g.restore()
}

function haze(x,y,rx,ry,alpha){
 g.save();g.translate(x,y);g.scale(rx,ry);
 const fog=g.createRadialGradient(0,0,0,0,0,1);fog.addColorStop(0,'rgba(255,249,222,'+alpha+')');fog.addColorStop(1,'#fff9e000');
 g.fillStyle=fog;g.fillRect(-1,-1,2,2);g.restore()
}
// 每项使用同一个图鉴索引。前两列是五景原画的观察点，第三列为近景高度比例。
const habitat=[
 [0.782,0.738,.16,'茶园边缘访花'],[0.589,0.696,.23,'林下灌丛'],[0.155,0.699,.26,'林缘觅食'],
 [0.456,0.943,.30,'林间活动'],[0.663,0.721,.39,'林地觅食'],[0.234,0.858,.42,'山溪水下 · 石隙'],
 [0.642,0.713,.32,'林缘草地'],[0.211,0.747,.30,'茶垄边缘'],[0.314,0.418,.47,'茶园老树'],
 [0.832,0.121,.31,'林间常绿乔木'],[0.73,0.63,.51,'山地常绿林'],[0.534,0.714,.48,'山地阔叶林'],
 [0.782,0.738,.34,'林缘开花的木兰'],[0.078,0.934,.22,'湿润林下'],[0.932,0.755,.23,'林缘花丛'],
 [0.496,0.665,.14,'丹霞岩壁'],[0.6,0.839,.14,'九曲溪水面'],[0.13,0.36,.14,'茶园梯田'],
 [0.543,0.56,.14,'林茶交界'],[0.682,0.392,.14,'雾中林冠'],[0.257,0.538,.14,'连续山林'],
 [0.104,0.668,.083,'林间树干'],[0.741,0.85,.29,'林间巡护'],[0.799,0.887,.23,'林缘步道']
];
// 0 落叶林，1 水下，2 山林空地，3 茶垄。独立插画编号对应 field-scenes.webp 九宫格。
const setting=[-1,0,2,2,0,1,2,3,3,2,2,2,2,0,2,-1,-1,3,3,-1,-1,0,0,2];

function prepareCover(cut){
 const poster=$('#welcome .poster');
 if(!poster||poster.closest('[hidden]'))return;
 const canvas=document.createElement('canvas'),c=canvas.getContext('2d');
 canvas.className='cover-life';canvas.setAttribute('aria-hidden','true');
 poster.prepend(canvas);

 // Build a stationary underlay once. Extend nearby colours into the narrow
 // strips uncovered by folding the wings. No terrain enters the moving masks.
 const coverWings=insectLayers.slice(0,2);
 // Cache soft contact shadows separately from the leaf and the gold tips.
 const shadows=coverWings.map(wing=>{
  const shadow=wing.cloneNode(),ctx=shadow.getContext('2d');
  ctx.filter='blur(6px)';ctx.drawImage(wing,0,0);
  ctx.globalCompositeOperation='source-in';ctx.fillStyle='#17200b';ctx.fillRect(0,0,1024,768);
  return shadow;
 });
 const layer=()=>Object.assign(document.createElement('canvas'),{width:1024,height:940});
 const outside=layer(),p=outside.getContext('2d'),plate=layer(),b=plate.getContext('2d');
 for(const ctx of [p,b]){ctx.scale(2,2);ctx.translate(-324,0);ctx.lineJoin='round'}
 p.drawImage(specimen,0,0,836,470);
 p.globalCompositeOperation='destination-out';p.lineWidth=9;p.fill(cut);p.stroke(cut);
 b.fillStyle=b.strokeStyle='#394e20';b.lineWidth=7;b.fill(cut);b.stroke(cut);
 b.globalCompositeOperation='source-atop';
 for(const r of [26,15,8]){
  for(let a=0;a<8;a++)b.drawImage(outside,324+r*cos(a*tau/8),r*sin(a*tau/8),512,470);
 }
 for(let i=22;i>0;i--){
  b.save();b.translate(580.5,209);b.rotate(-.49);
  b.scale(1-i*.006,1-i*.003);b.rotate(.49);b.translate(-580.5,-209);
  b.drawImage(outside,324,0,512,470);b.restore();
 }
 // Soften only the reconstructed strip behind the moving silhouette.
 const smooth=layer(),soft=smooth.getContext('2d');
 soft.filter='blur(5px)';soft.drawImage(plate,0,0);
 b.globalAlpha=.78;b.drawImage(smooth,324,0,512,470);
 // A separate upper leaf tip stays clear of the wing and river bank.
 const tip=new Path2D('M629 55 Q657 0 716 0 L729 14 Q662 48 629 55');
 const lights=[[421,181,7],[336,301,5],[715,371,6],[798,166,4]];
 const vertical=matchMedia('(max-aspect-ratio:1/1)');
 let frame,last=-100;
 function paint(now){
  frame=requestAnimationFrame(paint);
  if(now-last<32)return;
  last=now;
  const d=Math.min(devicePixelRatio,2),w=Math.round(canvas.clientWidth*d),h=Math.round(canvas.clientHeight*d);
  if(!w||!h)return;
  if(canvas.width!==w||canvas.height!==h){canvas.width=w;canvas.height=h}
  const t=now/1000,portrait=vertical.matches,k=portrait?Math.max(w/836,h/470):h*1.08/470;
  c.clearRect(0,0,w,h);c.save();
  c.setTransform(k,0,0,k,(w-836*k)*(portrait?.89:1),(h-470*k)*(portrait?.5:.39));
  c.beginPath();c.rect(0,0,836,470);c.clip();

  c.save();c.clip(tip);c.drawImage(specimen,0,1.45*sin(t*1.27),836,470);c.restore();
  c.drawImage(plate,324,0,512,470);
  const phase=t*3.8+.94*sin(1.61*t)+.36*sin(2.83*t);
  const amplitude=.19+.18*(.5+.5*sin(1.3*t+.5));
  c.save();c.translate(580.5,209);c.rotate(-.49);c.scale(1/1.08,1/1.08);
  for(const side of [-1,1]){
   const angle=amplitude*(.5-.5*cos(phase+side*.055))**1.65;
   const lift=sin(angle),offset=2+lift*13;
   c.save();c.translate(-.55*offset,offset);c.scale(cos(angle),1);
   c.globalAlpha=.34-.39*lift;
   c.drawImage(shadows[side<0?0:1],-256,-128,512,384);c.restore();
   c.save();c.transform(cos(angle),-side*.072*lift,0,1-.032*lift,0,0);
   c.drawImage(coverWings[side<0?0:1],-256,-128,512,384);c.restore();
  }
  c.drawImage(insectLayers[2],-256,-128,512,384);c.restore();
  lights.forEach(([x,y,r],i)=>{
   const a=t*(.68+i*.08)+i*2;
   c.globalAlpha=.66+.29*sin(a*2);
   drawSpot(c,x+17*sin(a),y+22*cos(a*.84),r,t*.38+i);
  });
  c.restore();
 }
 function sync(){
  cancelAnimationFrame(frame);
  canvas.hidden=reduced.matches;
  if(!canvas.hidden&&!document.hidden&&!$('#welcome').hidden)frame=requestAnimationFrame(paint);
 }
 new MutationObserver(sync).observe($('#welcome'),{attributeFilter:['hidden']});
 document.addEventListener('visibilitychange',sync);
 reduced.addEventListener('change',sync);
 sync();
}
function spot(x,y,r){drawSpot(g,x,y,r,s.time)}
function drawSpot(g,x,y,r,time){
 const pulse=reduced.matches?1:1+.09*sin(time*7);
 g.save();g.translate(x,y);g.scale(r*pulse,r*pulse);
 const glow=g.createRadialGradient(0,0,0,0,0,2.3);
 glow.addColorStop(0,'#fffbd9');glow.addColorStop(.25,'#ffdf67');glow.addColorStop(1,'#ffad1300');
 g.fillStyle=glow;g.fillRect(-2.3,-2.3,4.6,4.6);
 g.lineWidth=.065;g.strokeStyle='#fff8c2';g.beginPath();g.arc(0,0,1,0,tau);g.stroke();
 g.fillStyle='white';g.fill(new Path2D('M0 -1Q.09 -.09 .82 0Q.09 .09 0 1Q-.09 .09 -.82 0Q-.09 -.09 0 -1'));
 g.restore()
}
function habitatImage(n,x,y,w,h,g){
 const a=habitats.width/2,b=habitats.height/2;
 g.drawImage(habitats,(n%2)*a+3,Math.floor(n/2)*b+3,a-6,b-6,x,y,w,h)
}
function placeAnimal(id,x,y,d,t,g){
 if(id<=6||id===22)return wildlife(g,id,x,y,d,t);
 const j=tile(id),cell=wild.width/4;
 // 依据每个透明格的实际足底位置对齐，鳃肢、爪尖与树根均落在地面。
 const foot=[.936,.923,.936,.91,.85,.91,.88,.884,.94,.89,.90,.93,.86,.864,.91,.87][j];
 g.save();g.translate(x,y);
 g.fillStyle='#2a211680';g.beginPath();g.ellipse(0,0,d*.31,d*.046,0,0,tau);g.fill();
 if(id!==23)g.transform(1,0,.018*sin(t*2),1,0,0);
 g.shadowColor='#26190355';g.shadowBlur=d*.026;g.shadowOffsetY=d*.014;
 g.drawImage(wild,j%4*cell,Math.floor(j/4)*cell,cell,cell,-d/2,-foot*d,d,d);
 g.restore()
}
const plates={0:0,15:1,16:2,17:3,18:4,19:5,20:6,9:7,12:8};
// 小幅叠色剪影与地景共用圆窗调色。路径坐标以鸟身为中心。
function birdLayer(ctx,color,path){
 ctx.fillStyle=color;ctx.fill(new Path2D(path))
}
function riverDuck(ctx,w,h,t){
 ctx.save();ctx.translate(w*(.32+.13*t),h*(.72+.008*sin(t*5)));ctx.scale(w*.14,h*.14);
 ctx.strokeStyle='#ddd9b1';ctx.lineWidth=.045;ctx.beginPath();
 ctx.moveTo(-.8,.18);ctx.quadraticCurveTo(-1.25,.20,-1.76,.41);
 ctx.moveTo(-.72,.16);ctx.lineTo(-1.65,.12);ctx.stroke();
 birdLayer(ctx,'#625445','M-1 -.27 Q-.48 -.1 -.22 -.29 Q.19 -.47 .47 -.40 L.53 -.7 Q.74 -.85 .95 -.65 L1 -.46 Q.81 -.29 .77 -.06 Q.47 .36 -.32 .22 Q-.73 .17 -1 -.27Z');
 birdLayer(ctx,'#bba584','M.40 -.39 Q.48 -.55 .52 -.71 Q.72 -.90 .92 -.69 L1 -.51 L.80 -.48 L.64 -.26Z');
 birdLayer(ctx,'#393a31','M.51 -.72 Q.78 -.85 .95 -.66 L.90 -.62 Q.73 -.72 .53 -.64Z M.61 -.56 L.96 -.63 L.91 -.55Z M.94 -.57 L1.27 -.50 L1.20 -.43 L.93 -.47Z');
 birdLayer(ctx,'#d9a742','M1.18 -.52 L1.30 -.50 L1.26 -.44 L1.17 -.45Z');
 birdLayer(ctx,'#877a60','M-.87 -.23 Q-.38 -.31 .28 -.22 Q.42 -.07 .15 .07 Q-.37 .18 -.87 -.23Z');
 for(let j=0;j<4;j++){ctx.strokeStyle='#b2a58a';ctx.lineWidth=.027;ctx.beginPath();ctx.moveTo(-.7+j*.18,-.18);ctx.quadraticCurveTo(-.56+j*.18,-.02,-.39+j*.18,-.02);ctx.stroke()}
 ctx.restore()
}
function forestMartin(ctx,w,h,t){
 const phase=t*8,wing=sin(phase);
 ctx.save();ctx.translate(w*(.23+.21*t),h*(.40-.065*sin(t*2.5)));ctx.scale(w*.095,h*.095);
 ctx.rotate(-.12*cos(t*2.5));
 birdLayer(ctx,'#43483f','M-.48 0 L-.99 -.25 L-.86 -.01 L-1 .19 L-.43 .12Z');
 birdLayer(ctx,'#77776b','M-.38 .01 Q-.15 -.32 .25 -.24 Q.46 -.42 .64 -.23 L.87 -.14 L.61 -.10 Q.22 .31 -.38 .12Z');
 birdLayer(ctx,'#344447','M-.34 -.03 Q-.05 -.31 .28 -.23 Q.48 -.40 .64 -.23 L.78 -.16 Q.29 -.18 .10 -.04Z');
 ctx.scale(1,.23+.77*Math.abs(wing));if(wing<0)ctx.scale(1,-1);
 birdLayer(ctx,'#384345','M.23 -.07 Q-.05 -.58 -.97 -1.13 Q-.75 -.65 -.54 -.27 Q-.32 -.03 -.06 .09Z');
 birdLayer(ctx,'#64716a','M-.83 -.99 Q-.39 -.74 -.07 -.35 L-.46 -.58Z');
 ctx.restore()
}
function observation(g,id,t,w,h){
 const n=setting[id],panel=plates[id];
 g.clearRect(0,0,w,h);
 g.save();g.beginPath();g.arc(w/2,h/2,Math.min(w,h)/2,0,tau);g.clip();
 if(panel!==undefined){
  const sw=fieldScenes.width/3,sh=fieldScenes.height/3;
  // 岩壁、茶垄与林间植物用缓缓推进的观察镜头展示纹理。
  const stillPlate=![0,16,19].includes(id);
  const zoom=stillPlate?1+.085*ease(clamp(t/2.5)):1;
  const crop=Math.min(sw-4,sh-4)/zoom;
  const drift=stillPlate?.06*sin(t*.8):0;
  g.drawImage(fieldScenes,panel%3*sw+(sw-crop)*(.5+drift),Math.floor(panel/3)*sh+(sh-crop)/2,crop,crop,0,0,w,h);
  if(id===0){
   const k=ease(clamp(t/1.65));
   wings(g,w*(.26+.41*k),h*(.29+.262*k-.09*sin(k*Math.PI)),w*.32,t*17*(1-k*.45),-.14,0)
  }else if(id===16){
   g.strokeStyle='#ffefbb99';g.lineWidth=h*.006;
   for(let i=0;i<10;i++){
    const px=w*((i*.317+t*.038)%1),py=h*(.58+.32*((i*.271)%1));
    g.beginPath();g.ellipse(px,py,w*(.018+.008*sin(t*3+i)),h*.006,0,.1,2.65);g.stroke()
   }
   riverDuck(g,w,h,t)
  }else if(id===19){
   g.save();g.translate(w*(.34+.12*t),h*.74);g.scale(w*.55,h*.19);
   const fog=g.createRadialGradient(0,0,0,0,0,1);
   fog.addColorStop(0,'#ffffee40');fog.addColorStop(1,'#ffffee00');g.fillStyle=fog;g.fillRect(-1,-1,2,2);g.restore();
   forestMartin(g,w,h,t)
  }
 }else{
  const backdropWidth=w*1.5;
  habitatImage(n,(w-backdropWidth)/2,0,backdropWidth,h,g);
  if(id===5){
   placeAnimal(5,w*.5,h*.816,h*.52,t,g);
   g.fillStyle='#13616639';g.fillRect(0,0,w,h);
   for(let i=0;i<12;i++){
    const k=(i*.61+t*.09)%1;
    g.fillStyle='#d6fff974';g.beginPath();g.arc(w*(.15+.7*((i*.416)%1)+.013*sin(i+t)),h*(.8-k*.67),h*(.003+i%3*.002),0,tau);g.fill()
   }
  }else if(id===21){
   cameraTrap(g,w,h,t)
  }else if(tile(id)>=0){
   placeAnimal(id,w*.5,h*.78,h*habitat[id][2]*1.32,t,g);
   if(id===23){
    const k=clamp(t/2.5);g.save();g.translate(w*(.31+.35*k+.045*sin(k*8)),h*(.18+.59*k));g.rotate(k*6);g.fillStyle="#ad7940";g.beginPath();g.ellipse(0,0,w*.032,h*.013,0,0,tau);g.fill();g.restore()
   }
  }
 }
 // 把观察插画的色彩拉近五景底画，保留主体的明暗层次。
 g.globalCompositeOperation='saturation';
 g.fillStyle='rgba(128,128,128,.32)';g.fillRect(0,0,w,h);
 g.globalCompositeOperation='source-atop';
 g.fillStyle='rgba(64,66,50,.075)';g.fillRect(0,0,w,h);
 g.restore()
}
const inset=document.createElement('canvas'),ins=inset.getContext('2d');
function windowFocus(age){return ease(clamp((age-.20)/.18))*ease(clamp((2-age)/.2))}
function lens(){
 const portrait=W<=H;
 return {x:W*(portrait?.19:.117),y:H*(portrait?.27:.335),size:Math.min(W*(portrait?.33:.194),H*(portrait?.23:.382))}
}
function reveal(hit){
 const {id,time}=hit,age=s.time-time;
 const k=ease(clamp((age-.14)/.37)),blend=windowFocus(age);
 $('#lensName').style.opacity=blend;
 const {x:destX,y:destY,size:w}=lens(),h=w;
 const x=destX-w/2,y=destY-h/2;
 if(blend>0){
  if(inset.width!==Math.ceil(w*1.6)||inset.height!==Math.ceil(h*1.6)){inset.width=Math.ceil(w*1.6);inset.height=Math.ceil(h*1.6)}
  observation(ins,id,reduced.matches?1.8:clamp((age-.23)/1.55)*2.5,inset.width,inset.height);
  if(hit.preview){hit.preview.clearRect(0,0,320,320);hit.preview.drawImage(inset,0,0,320,320)}
  g.save();g.globalAlpha=blend;g.beginPath();g.arc(destX,destY,w/2,0,tau);
  g.save();g.clip();g.drawImage(inset,x,y,w,h);g.restore();
  g.strokeStyle='#e2d4af';g.lineWidth=Math.max(1.5,h*.009);g.stroke();g.restore()
 }
 if(hit===s.hit&&age<.62){
  const bx=W*(hit.origin?.[0]??hit.x)*(1-k)+destX*k,by=(H*(W<H?.57:.61)-U*.19)*(1-k)+destY*k-U*.1*sin(Math.PI*k);
  const r=U*.084*clamp(age/.13)*clamp((.62-age)/.15);
  if(r>1){g.save();g.shadowColor='#ffc44c';g.shadowBlur=14;paintIcon(id,bx,by,r,g);g.restore()}
 }
}
const flightPaths=[[.548,.668],[.30,.65],[.714,.535],[.408,.465],[.526,.537]];
const shotStarts=stops.map((_,i)=>stops.slice(0,i).reduce((n,row)=>n+row[1].length,0));
function cameraAt(zone,station){
 const first=shotStarts[zone],count=stops[zone][1].length;
 const local=clamp(station-first,0,count),u=local/count;
 const [vx,vy]=flightPaths[sceneArt[zone]];
 const motion=reduced.matches?.16:1;
 const scale=Math.max(W,H*2)*(1.015+motion*(.46*u+.08*u*u));
 const height=scale/2;
 // 窄屏留出生境观察的构图，连贯移动取景中心。
 // 末段将木兰花心纳入画幅，竖屏也沿同一原画坐标落脚。
 const approach=sceneArt[zone]===4?ease(clamp((u-.78)/.22)):0;
 const aim=habitat[0][0]-(W>H?.32:0)*W/scale;
 const cx=vx+(aim-vx)*approach;
 const shift=approach*(habitat[0][0]-vx)*breadth({scale,u:u*motion,vy},habitat[0][1]);
 const left=clamp(W*.5-scale*cx-shift,W-scale,0);
 const top=clamp(H*vy-height*vy,H-height,0);
 return {left,top,scale,height,vx,vy,u:u*motion}
}
// 五景原画的岸线、林地和步道落点与镜头共享坐标，动物和特写共用动作。
const bodyWidths={1:.023,2:.032,3:.024,4:.043,6:.033,13:.041,14:.018,22:.025,23:.025};
const grovePatch=document.createElement('canvas');
grovePatch.width=160;grovePatch.height=100;
const patchBrush=grovePatch.getContext('2d');
function canopyWind(id,x,y,w,h,t){
 const source=views[s.zone],ax=habitat[id][0],ay=habitat[id][1];
 const sw=source.width*.104,sh=source.height*.105;
 patchBrush.clearRect(0,0,160,100);
 patchBrush.drawImage(source,ax*source.width-sw/2,ay*source.height-sh/2,sw,sh,0,0,160,100);
 patchBrush.save();patchBrush.scale(160,100);patchBrush.globalCompositeOperation='destination-in';
 const mask=patchBrush.createRadialGradient(.5,.5,.18,.5,.5,.49);
 mask.addColorStop(0,'#000');mask.addColorStop(1,'transparent');patchBrush.fillStyle=mask;patchBrush.fillRect(0,0,1,1);patchBrush.restore();
 const breeze=Math.sin(t*2.1)*w*.002;
 g.drawImage(grovePatch,x-w*.052+breeze,y-h*.0525,w*.104,h*.105);

}
function localActivity(id,cam,age){
 const [ax,ay]=habitat[id],w=cam.scale,h=cam.height;
 const t=reduced.matches?1.24:clamp((age-.23)/1.14)*2.5;
 const d=w*bodyWidths[id];
 g.save();g.globalAlpha=windowFocus(age);
 g.translate(projectX(cam,ax,ay),cam.top+ay*h);
 if(id===5||id===16){
  // 远景只显示水纹，大鲵留在水下观察窗。
  g.strokeStyle='#e0f1d5b8';g.lineWidth=Math.max(.8,w*.00085);
  for(let i=0;i<3;i++){
   const k=(t*.42+i/3)%1;
   g.beginPath();g.ellipse(-t*w*.0013,0,w*(.005+k*.018),h*(.002+k*.006),0,.15,2.9);g.stroke()
  }
 }else if(id===21){
  const size=w*.009;g.fillStyle='#474c37';g.fillRect(-size*.46,-size,size*.92,size);
  g.fillStyle='#171d18';g.fillRect(-size*.28,-size*.77,size*.49,size*.42);
  if(Math.abs(t-.68)<.12||Math.abs(t-1.28)<.12){g.fillStyle='#e9ad62';g.fillRect(size*.15,-size*.86,size*.2,size*.14)}
 }else if(d){
  if(id===22)g.translate(0,(t-1.25)*d*.46);
  placeAnimal(id,0,0,d,t,g)
 }else if(id===19)haze(w*.006*t,0,w*.08,h*.045,.35);
 else if(id===15)haze(w*.003*t,0,w*.04,h*.065,.2);
 else if(id!==0&&!reduced.matches)canopyWind(id,0,0,w,h,t);
 g.restore()
}
// 远景整幅绘制，前景按屏幕像素行连续变换，脚下落点与花心共享投影。
function breadth(cam,y){return cam.scale*cam.u*.21*ease(clamp((y-cam.vy+.08)/(.98-cam.vy)))}
function projectX(cam,x,y){return cam.left+x*cam.scale+(x-cam.vx)*breadth(cam,y)}
function paintShot(zone,cam){
 const img=views[zone],factor=img.height/cam.height;
 const seam=clamp(Math.floor(cam.top+cam.height*(cam.vy-.08)),0,H);
 if(seam>0)g.drawImage(img,0,-cam.top*factor,img.width,seam*factor,cam.left,0,cam.scale,seam);
 for(let row=seam;row<H;row+=2){
  const len=Math.min(2,H-row),extra=breadth(cam,(row+.5*len-cam.top)/cam.height);
  g.drawImage(img,0,(row-cam.top)*factor,img.width,len*factor,cam.left-cam.vx*extra,row,cam.scale+extra,len)
 }
}
const vapor=document.createElement('canvas');vapor.width=480;vapor.height=220;
{
 const brush=vapor.getContext('2d');
 for(let i=0;i<86;i++){
  const x=240+178*sin(i*2.399)*sin(i*.79),y=111+67*cos(i*3.77);
  brush.save();brush.translate(x,y);brush.scale(64+21*cos(i),25+10*sin(i));
  const puff=brush.createRadialGradient(0,0,0,0,0,1);
  puff.addColorStop(0,'rgba(241,239,215,.36)');puff.addColorStop(1,'rgba(234,236,215,0)');
  brush.fillStyle=puff;brush.fillRect(-1,-1,2,2);brush.restore()
 }
}
// Discrete cloud banks leave clear gaps. The front layer crosses only one wing.
function passMist(v,front=false){
 const opacity=sin(Math.PI*v)**1.45;
 const banks=front?[[.14,.62,.84,.42,.49,1],[.92,.31,.77,.39,.34,-1]]:
 [[.12,.29,1.06,.69,.96,1],[.87,.7,1.25,.68,.88,-1],[.67,.12,.78,.48,.62,1],[.31,.82,.68,.54,.78,-1],[.41,.49,.84,.48,.56,1]];
 g.save();
 for(const [cx,cy,w,h,alpha,side] of banks){
  const drift=(v-.5)*side;
  const zoom=.69+.63*v;
  g.globalAlpha=alpha*opacity;
  g.save();g.translate(W*(cx+drift*.62),H*(cy+drift*.31));
  g.rotate(side*(.09+.17*cy)+drift*.17);
  g.drawImage(vapor,-W*w*zoom/2,-H*h*zoom/2,W*w*zoom,H*h*zoom);g.restore()
 }
 g.restore()
}
const leafShapes=[
 'M-1 0Q-.15 -.83 1 -.18Q.23 .78 -1 0',
 'M-1 0Q-.6 -.69 .15 -.32Q.55 -.15 1 -.46Q.2 .55 -1 0',
 'M-1 0C-.34 -1 .73 -.81 1 0Q.22 1.05 -1 0',
 'M-1 0Q-.38 -.35 1 .14Q-.19 .39 -1 0',
 'M-1 0L-.52 -.3L-.57 -.57L-.04 -.48L.19 -.62L.65 -.29L1 -.22L.68 .12L.48 .44L.12 .37L-.17 .55L-.46 .29Z'
].map(path=>new Path2D(path));
const leafTones=[['#35593c','#739149','#b9b75c','#749f74','#d6af57'],['#a64c29','#e4a23e','#a1a347','#c57030','#efc768']];
function nearFlight(){
 const r=s.run,travel=r.flow,fade=clamp((1-s.p)*35);
 g.save();
 for(let i=0;i<32;i++){
  const u=(travel*(.64+.13*(i%4))+i*.618)%1;
  const z=.11+.93*u*u;
  const a=i*2.399,dx=cos(a)*W*.71,dy=sin(a)*H*.76;
  const x=W*.5+dx*z,y=H*.4+dy*z;
  g.globalAlpha=fade*.72*sin(Math.PI*u);
  g.fillStyle=i%3?'#ffebad':'#fff9de';
  g.beginPath();g.ellipse(x,y,U*(.001+.005*z),U*(.001+.002*z),Math.atan2(dy,dx),0,tau);g.fill()
 }
 // A leaf keeps its shape and trajectory for the entire gust.
 const colors=leafTones[s.zone===2?1:0];
 for(let i=0;i<11;i++){
  const clock=travel*(.24+.13*sin(i*7.13)**2)+i*.619;
  const seed=i*71+Math.floor(clock)*127;
  const rand=n=>{const v=sin(seed*12.9898+n*78.233)*43758.5453;return v-Math.floor(v)};
  const u=clock%1,side=rand(0)<.5?-1:1;
  const arc=u*(1-u)*4,roll=rand(2)*tau+u*(rand(3)*7-3.5);
  const spread=.06+rand(1)*.32+u*u*.38;
  const x=.5+side*spread+arc*.105*sin(roll+u*4);
  const y=.14+rand(4)*.63+u*(rand(6)*.86-.19)+arc*.085*cos(roll);
  const w=U*(.012+.034*rand(5))*(.5+u*1.35);
  g.save();g.translate(W*x,H*y);g.rotate(roll+.63*sin(u*9+i));
  g.scale(w,w*(.29+.71*Math.abs(cos(roll+u*4))));
  g.globalAlpha=fade*.87*ease(clamp(u*5))*ease(clamp((1-u)*5));
  g.fillStyle=colors[Math.floor(rand(7)*4.99)];g.fill(leafShapes[Math.floor(rand(8)*4.99)]);
  g.strokeStyle='#ffe3a58c';g.lineWidth=.047;g.beginPath();g.moveTo(-.94,0);g.quadraticCurveTo(0,-.07,.76,-.05);g.stroke();g.restore()
 }
 g.restore()
}
function landscape(){
 g.save();runCamera();
 const t=s.time+s.finish,p=s.p,zone=s.zone,station=p*route.length;
 const camera=cameraAt(zone,station);
 const [left,top,w,h]=[camera.left,camera.top,camera.scale,camera.height];
 s.flowerX=projectX(camera,habitat[0][0],habitat[0][1]);s.flowerY=top+h*habitat[0][1];
 if(s.cross){
  const v=s.cross.t/.84,edge=shotStarts[zone];
  const blend=ease(clamp((v-.29)/.48));
  function layer(z,push,opacity){
   g.save();g.globalAlpha=opacity;g.translate(W*.5,H*.44);g.scale(push,push);g.translate(-W*.5,-H*.44);
   paintShot(z,cameraAt(z,edge));g.restore()
  }
  if(blend<1)layer(s.cross.from,1+.22*ease(clamp(v/.7)),1);
  if(blend>0)layer(zone,1+.075*sin(Math.PI*clamp((v-.29)/.71)),blend);
  passMist(v);g.restore();return
 }
 paintShot(zone,camera);
 for(let j=0;j<5;j++)haze(W*((j*.26+t*.009)%1.4-.2),top+h*(.26+.07*sin(j*4+t*.18)),W*.32,H*.065,sceneArt[zone]===3?.34:.14);
 if(sceneArt[zone]===0)for(let j=0;j<34;j++){
  const k=(j*.618+t*.065)%1;
  g.strokeStyle='rgba(255,240,176,'+.48*sin(k*Math.PI)+')';
  g.beginPath();g.ellipse(left+w*(.51+.23*sin(j*31)),top+h*(.76+k*.24),w*(.003+.012*k),h*.002,0,0,Math.PI);g.stroke()
 }
 for(let j=0;j<4;j++){
  const x=W*((t*.043+j*.034)%1.3-.15),y=H*(.24+j*.014+.019*sin(t+j)),f=sin(t*10+j)*U*.009;
  g.strokeStyle='#263426ba';g.lineWidth=U*.0024;g.beginPath();g.moveTo(x-U*.014,y+f);g.quadraticCurveTo(x-U*.005,y-2,x,y);g.quadraticCurveTo(x+U*.005,y-2,x+U*.014,y+f);g.stroke()
 }
 if(mode==='fly'&&s.hit){const age=s.time-s.hit.time;if(windowFocus(age)>0){
   const id=s.hit.id,[ax,ay]=habitat[id],x=projectX(camera,ax,ay),y=camera.top+ay*camera.height;
   const circle=lens();
   const nearWindow=Math.hypot(x-circle.x,y-circle.y)<circle.size/2+camera.scale*(bodyWidths[id]||0);
   if(!nearWindow||!bodyWidths[id])localActivity(id,camera,age)
  }}
 if((mode==='fly'||mode==='preview')&&!s.lesson&&!reduced.matches)nearFlight();
 g.restore();
 if(mode==='fly'&&s.sighting)reveal(s.sighting);
}
function draw(){
 landscape();
 const e=s.finish;
 let span=wingspan();
 let [x,y]=hero();
 if(s.cross){
  const v=s.cross.t/.84;
  // Continue the regular wing motion, with two short beats and a gentle bank.
  const beat=clamp(v/.83),lift=sin(Math.PI*v);
  const phase=s.phase+tau*2*beat+.22*sin(Math.PI*beat);
  const strength=.45+.41*lift;
  const bank=s.bank*(1-v)+.14*sin(tau*v);
  wings(g,x+(W*.48-x)*lift*.18,y-H*.061*lift,span*(1-.044*lift),phase,bank,0,0,strength,1);
  passMist(v,true);return
 }
 if(!e){
  if(s.lesson==='light')spot(W*.30,y-U*.055-H*.31*(1-ease(clamp(s.time*lightFallRate*dropRate/.85))),U*.044);
  else if(!s.lesson&&s.run.stage==='trail')drawTrail();
  wings(g,x,y,span,s.phase,reduced.matches?0:s.bank,0,0,null,1);drawPollen();if(!s.lesson)sparks();if(!s.lesson||s.lesson==='seeds'||s.lesson==='gift')drawItems();return
 }
 const arrival=ease(clamp(e/1.15));
 const takeoff=ease(clamp((e-1.85)/.42));
 const flight=clamp((e-1.85)/loopDuration);
 const approach=ease(clamp((flight-.75)/.25));
 const perch=finalPerch();
 const point=loopPoint(flight,perch);
 x+=(point.x-x)*arrival;
 y+=(point.y-y)*arrival;
 // 低处掠近、升向远山、再飞回手记旁。两次靠近分别控制翼展。
 const sweep=ease(clamp(flight/.28));
 const recede=ease(clamp((flight-.28)/.44));
 const projectedSpan=U*(.30+.26*sweep-.28*recede);
 span+=(projectedSpan-span)*arrival;
 span+=(perch.span-span)*approach;
 const turn=sin(flight*tau*2);
 const bank=-.16*approach-.12*turn;
 const rest=arrival*(1-takeoff)+ease(clamp((flight-.87)/.13));
 if(flight>0&&flight<1&&!reduced.matches){
  g.save();
  for(let i=1;i<=15;i++){
   const earlier=flight-i*.006;
   if(earlier<0)break;
   const dust=loopPoint(earlier,perch);
   g.globalAlpha=(1-i/16)*clamp((1-flight)*9);
   g.fillStyle=i%2?'#ffe498':'#fff4bf';
   g.beginPath();
   g.arc(dust.x+U*.015*sin(i*7),dust.y+U*.019*cos(i*4),U*(.002+i%3*.0013),0,tau);
   g.fill()
  }
  g.restore()
 }
 // 沿飞行切线转身，回到前景时舒展双翼。
 const ahead=loopPoint(clamp(flight+.008),perch);
 const behind=loopPoint(clamp(flight-.008),perch);
 const direction=Math.atan2(ahead.x-behind.x,behind.y-ahead.y);
 const heading=direction*ease(clamp((e-1.85)/.46))*(1-ease(clamp((flight-.92)/.08)));
 const flutter=.9+.1*sin(e*5);
 g.save();g.translate(x,y);g.rotate(heading);
 wings(g,0,0,span,s.phase+18*e+sin(e*4),bank,4*approach,clamp(rest),flutter,1-arrival);
 g.restore()
}
const loopDuration=4.35;
// 只在左侧转弯后的右行段触发，避开从花心向左的第一次过线。
function crossesJournalEdge(){
 const flight=(s.finish-1.85)/loopDuration;
 if(flight<.36)return false;
 const edge=W>H?.512:.5;
 return loopPoint(clamp(flight),finalPerch()).x>=W*edge
}
const finaleDuration=1.85+loopDuration+.5;
function finalPerch(){
 return W>H?{x:W*.771,y:H*.48,span:Math.min(W*.405,H*.93)}
           :{x:W*.50,y:H*.202,span:Math.min(W*.81,H*.45)}
}
// 花心 → 下沿 → 左侧回转 → 斜穿上方 → 右侧回落 → 展翅。
function loopPoint(flight,perch){
 const portrait=W<=H;
 const right=portrait?.81:.91;
 const low=portrait?.80:.725;
 const high=portrait?.12:.165;
 const endX=perch.x/W,endY=perch.y/H;
 const paths=[
  [.23,s.flowerX/W,s.flowerY/H,.66,low,.51,low,.34,low],
  [.36,.34,low,.21,low,.17,.65,.24,.55],
  [.51,.24,.55,.31,.45,.35,.40,.49,.34],
  [.72,.49,.34,.67,.26,right-.11,high,right-.048,high],
  [.80,right-.048,high,right,high,right,.21,right,.285],
  [.91,right,.265,right,.50,endX+.105,endY+.13,endX+.048,endY+.13],
  [1,endX+.048,endY+.13,endX+.008,endY+.13,endX,endY+.05,endX,endY]
 ];
 const leg=paths.findIndex(row=>flight<=row[0]);
 const [end,x0,y0,x1,y1,x2,y2,x3,y3]=paths[leg];
 const begin=leg?paths[leg-1][0]:0;
 let t=(flight-begin)/(end-begin);
 if(leg===0)t=t*t*(2-t);
 if(leg===paths.length-1)t=t*(1+t-t*t);
 const v=1-t;
 function cubic(a,b,c,d){return v*v*v*a+3*v*v*t*b+3*v*t*t*c+t*t*t*d}
 const lift=sin(flight*Math.PI)*sin(flight*tau*7)*U*.012;
 return {x:W*cubic(x0,x1,x2,x3),y:H*cubic(y0,y1,y2,y3)+lift}
}
// Standalone preview uses the same projection, flap and cloud renderer.
function previewMist(){
 start();cancelAnimationFrame(frameId);mode='preview';play.className='mistPreview';
 let t=0;
 function preview(now){
  if(mode!=='preview')return;
  if(!document.hidden)t+=clamp((now-previous)/1000,0,.06);
  previous=now;
  const step=3.5,leg=Math.floor(t/step)%4,local=t%step;
  const k=local-1.78;
  const edge=shotStarts[leg+1];
  s.time=t;s.phase=t*23;s.run.flow=t*.68;
  s.zone=k<0?leg:leg+1;
  s.cross=k>=0&&k<.84?{from:leg,t:k}:null;
  s.p=(edge+(k<0?k:Math.max(0,k-.84))*.53)/route.length;
  $('#zone').textContent=stops[k<.45?leg:leg+1][0];
  if(s.cross)draw();
  else{landscape();wings(g,...hero(),wingspan(),s.phase,0,0,0,null,1)}
  frameId=requestAnimationFrame(preview)
 }
 frameId=requestAnimationFrame(preview)
}
function previewFinale(){
 start();
 // 预览数据仅用于展示手记，跳过收集和存档。
 Object.assign(s,{zone:stops.length-1,index:route.length-1,p:1,time:93,x:.68,target:.68,
  seen:new Set(route.slice(1)),best:18,pollenCount:5,finish:.001});
 Object.assign(s.run,{tools:6,seeds:16,sets:5,stamps:new Set([0,1,2,3,4]),extra:4});
 mode='end';
 play.className='ending';
 $('#skip').hidden=false;
 draw()
}
function replayFlight(){
 box.close();mode='end';s.finish=1.15;$('#skip').hidden=false;
 previous=performance.now();cancelAnimationFrame(frameId);frameId=requestAnimationFrame(loop)
}
box.addEventListener('click',event=>{
 if(mode!=='report'||!box.classList.contains('journal')||event.target!==box||reduced.matches)return;
 const bounds=canvas.getBoundingClientRect(),perch=finalPerch();
 const dx=(event.clientX-bounds.left)*W/bounds.width-perch.x;
 const dy=(event.clientY-bounds.top)*H/bounds.height-perch.y;
 if(Math.hypot(dx,dy*1.4)<perch.span*.51)replayFlight()
});
let frameId;
function loop(now){
 if(mode!=='fly'&&mode!=='end'&&mode!=='report')return;
 const dt=Math.max(0,(now-previous)/1000);previous=now;
 if((!box.open||mode==='report')&&!document.hidden&&U){
  // 低帧率时拆成小步，避免丢失时间或跳过碰撞判定。
  let remaining=dt;
  while(remaining>1e-8&&mode==='fly'){
   const step=Math.min(remaining,1/60);
   update(step);
   remaining-=step;
   if(s.lesson&&s.pollen?.done&&s.time-s.pollen.end>.85)return start();
  }
  if(mode!=='fly')s.finish=Math.min(finaleDuration,s.finish+remaining*1.5);
  draw();
  if(mode==='end'&&reduced.matches)return report();
  if(mode==='end'&&crossesJournalEdge())showJournal();
  if(mode==='report'&&s.finish>=finaleDuration)return;
 }
 frameId=requestAnimationFrame(loop)
}
function report(){
 cancelAnimationFrame(frameId);s.finish=finaleDuration;draw();
 showJournal()
}
function showJournal(){
 mode='report';$('#skip').hidden=true;play.className='ending';
 const ids=[...s.seen],seconds=Math.round(s.time+s.crossTime);
 const cards=ids.map(id=>'<details><summary>'+icon(id)+'<span>'+records[id][0]+'<small>'+stops[zoneOf(id)][0]+' · '+habitat[id][3]+'</small></span></summary><p>'+records[id][1]+'</p></details>').join('');
 const stats=[['沿途发现',ids.length+' / 24'],['最佳连击',s.best],['巡飞用时',Math.floor(seconds/60)+'′'+String(seconds%60).padStart(2,'0')+'″']];
 const spots=stops.filter(row=>row[1].some(id=>s.seen.has(id))).length;
 popup('武夷巡飞手记','<header>武夷山国家公园　 /　'+distance+' 米</header><div class="summary">'+stats.map(([a,b])=>'<span>'+a+'<b>'+b+'</b></span>').join('')+'</div><div class="line">动植物 '+ids.filter(id=>id<15).length+' / 15 · 生境 '+spots+' / 5 · 花粉 '+s.pollenCount+' 束 · 道具 '+s.run.tools+' · 光粒 '+s.run.seeds+'</div>'+stampsHTML()+'<section>'+(cards||'<p>下次左右滑动，让凤蝶接住迎面的金光。</p>')+'</section>',[['再飞一次',start],['全部图鉴',()=>book(report)],['返回封面',home]]);
 box.className='journal';
 const stamp=document.createElement('canvas');stamp.width=180;stamp.height=100;
 stamp.className='journal-stamp';stamp.setAttribute('aria-hidden','true');
 const ink=stamp.getContext('2d');
 wings(ink,90,49,175,0,-.06,3,1);
 ink.globalCompositeOperation='source-in';ink.fillStyle='#6e7951';ink.fillRect(0,0,180,100);
 const heading=box.querySelector('h2');
 if(!reduced.matches){
  const replay=document.createElement('button');
  replay.className='replay-flight';replay.append('重看绕飞');
  replay.onclick=replayFlight;heading.append(replay)
 }
 const badge=document.createElement('span'),digits=document.createElement('b'),raw=score(),total=journalScore(raw);
 if(total>raw)box.querySelector('header').textContent='本局 '+raw+' 分　·　鼓励加分 +'+(total-raw)+' 分';
 badge.className='scoreButterfly';
 badge.setAttribute('aria-label','本局得分 '+total+' 分');
 digits.setAttribute('aria-hidden','true');
 ink.fillStyle='#184433';ink.fillRect(0,0,180,100);
 badge.append(stamp,digits);heading.append(badge);
 const born=performance.now();
 function count(now){
  if(!badge.isConnected||!box.open)return;
  const t=reduced.matches?1:clamp((now-born-350)/650);
  digits.textContent=Math.round(total*(1-(1-t)**3));
  if(t<1)requestAnimationFrame(count)
 }
 count(born);
 box.scrollTop=0;box.querySelectorAll('details').forEach(card=>card.ontoggle=()=>{if(card.open)card.scrollIntoView({block:'nearest'})});
}
$('#skip').onclick=()=>s.lesson?start():report();





// 在原画的 360 单位坐标中绘制关节。支撑脚的位置抵消躯干前移，摆动脚离地回收。
function wildlife(g,id,x,y,d,t){
 const ranger=id===22,bird=id===1||id===2,bear=id===4,deer=id===6;
 const j=tile(id),cell=wild.width/4;
 const sprite=()=>g.drawImage(wild,j%4*cell,Math.floor(j/4)*cell,cell,cell,0,0,360,360);
 function part(path){
  g.save();g.clip(new Path2D(path));sprite();g.restore()
 }
 function line(color,width,...pts){
  g.strokeStyle=color;g.lineWidth=width;g.lineCap='round';g.lineJoin='round';
  g.beginPath();g.moveTo(pts[0],pts[1]);
  for(let i=2;i<pts.length;i+=2)g.lineTo(pts[i],pts[i+1]);
  g.stroke()
 }
 function oval(color,x,y,a,b){
  g.fillStyle=color;g.beginPath();g.ellipse(x,y,a,b,0,0,tau);g.fill()
 }
 const rate=ranger?.89:bear?.69:bird?1.43:.97;
 const stride=ranger?235:bear?141:bird?112:-162;
 const travel=Math.min(2.5,t),phase=travel*rate;
 let dx=(phase-rate*1.25)*stride;
 let hop=0,arc=0;
 if(id===3){
  const u=clamp((t-.28)/.66),v=clamp((t-1.36)/.62);
  arc=4*(u*(1-u)+v*(1-v));hop=arc*128;dx=(u+v-1)*128
 }
 if(id===5)dx=(1.24-travel)*98;
 g.save();g.translate(x,y);g.scale(d/360,d/360);
 g.translate(dx,0);
 oval(id===5?'#09252d72':'#23170769',0,0,(id===5?144:bird?68:106)*(1-.32*arc),13-5*arc);
 if(id===3){
  const crouch=Math.max(0,1-Math.abs(t-.24)*5,1-Math.abs(t-1.02)*6,1-Math.abs(t-1.35)*6,1-Math.abs(t-2)*6);
  g.translate(0,-hop);g.rotate(-arc*.13);g.scale(1+.06*crouch,1-.16*crouch+.055*arc);
  g.translate(-180,-337);
  // 蹬地、后腿收起、前肢向着陆点伸出。
  const reach=arc*clamp((t<1.2?t-.28:t-1.36)*2);
  line('#8c552f',40,232,202,261+arc*49,276-arc*64,263+arc*73,311-arc*45+reach*40);
  part('M0 0H360V193L244 197L229 283L196 316H0Z');
  line('#bf8042',53,135,247,166+arc*38,304-arc*41);
  line('#89512c',26,166+arc*38,316-arc*43,218-arc*63,322-arc*41);
  line('#a06739',36,171,212,217+arc*31,255-arc*74,239+arc*75,304-arc*105+reach*76);
  oval('#643721',251+arc*78,311-arc*105+reach*76,22,13)
 }else if(id===5){
  // 沿脊柱向尾端传递水下摆动，头部保持稳定。
  g.translate(-180,-303);
  for(let i=0;i<360;i+=6){
   const k=i/360;
   const dy=sin(6*t-6*k)*k*k*32;
   g.drawImage(wild,j%4*cell+i,Math.floor(j/4)*cell,6,cell,i,dy,6.6,360)
  }
 }else{
  const floor=ranger?326:bird?335:325;
  const bob=(1-cos(phase*tau*2))*(bird?2.6:4);
  g.translate(-180,-floor);
  function leg(hip,top,offset,far,back){
   const u=(phase+offset)%1,air=clamp((u-.5)*2);
   const lift=sin(Math.PI*air);
   const fx=hip+stride*(.25-u+ease(air)),fy=floor-(far?4:0)-lift*(ranger?32:bird?21:22);
   const hy=top-bob;
   if(ranger){
    const kx=(hip+fx)/2+12+lift*20,ky=(hy+fy-25)/2;
    line(far?'#59542a':'#7e762e',38,hip,hy,kx,ky,fx,fy-26);
    line(far?'#38261c':'#563725',26,fx,fy-31,fx,fy-14,fx+24,fy-12);
    line('#30221a',6,fx-10,fy-3,fx+32,fy-3)
   }else if(bird){
    const color=far?'#61402b':'#945c2d';
    line(color,13,hip,hy,(fx+hip)/2-12,(hy+fy)/2,fx,fy-6);
    line(color,8,fx-15,fy-4,fx,fy-7,fx+28,fy-3)
   }else{
    const color=bear?(far?'#252327':'#423d42'):(far?'#985d30':'#d98d44');
    const kx=(hip+fx)/2+(back?15:-8)*(deer?-1:1),ky=hy+(fy-hy)*.37;
    const ax=fx+((back?-15:5)-8*lift)*(deer?-1:1),ay=fy-(bear?28:37);
    line(color,bear?50:back?34:22,hip,hy,kx,ky);
    line(color,bear?39:18,kx,ky,ax,ay,fx,fy-12);
    if(bear)oval(color,fx+10,fy-12,32,13);
    else line('#493125',12,fx+2,fy-7,fx-10,fy-6)
   }
  }
  if(ranger){
   leg(158,205,.5,true);
   const swing=cos(tau*phase);
   line('#736d29',28,174,125,184-21*swing,161,187-43*swing,188);
   line('#eaa363',20,187-43*swing,188,193-46*swing,197);
   g.save();g.translate(0,-bob);
   part('M0 0H360V138H195L189 216L133 213L123 194L98 190H0Z');
   g.fillStyle='#8a812d';g.fillRect(112,173,37,40);
   line('#70602c',20,117,182,144,144);
   line('#514423',11,120,178,183,181);
   line('#f1af6d',24,155+swing*46,201,159+swing*46,209);
   line('#a69b38',31,159,123,145+swing*22,164,155+swing*46,192);
   g.restore();leg(145,205,0,false)
  }else if(bird){
   const a=id===1?192:223;
   leg(a+13,251,.5,true);leg(a-7,249,0,false);
   g.translate(0,-bob);part('M0 0H360V285H160L120 360H0Z')
  }else{
   const rear=bear?88:244,front=bear?216:123,top=bear?203:212;
   leg(rear,top,.5,true,true);leg(front,top,.25,true,false);
   g.save();g.translate(0,-bob);
   part(bear?'M0 0H360V206L259 214L225 240L93 232L0 212Z':'M0 0H360V210L297 194L275 226L188 234L110 233L0 200Z');g.restore();
   leg(rear-10,top,0,false,true);leg(front,top,.75,false,false)
  }
 }
 g.restore()
}

function cameraTrap(g,w,h,t){
 wildlife(g,6,w*.42,h*.83,h*.46,t);
 paintIcon(21,w*.8,h*.46,h*.116,g);
 for(let i=0;i<2;i++){
  const snap=.68+i*.6,age=t-snap;
  if(age<0)continue;
  const pulse=reduced.matches?0:clamp(1-age/.23);
  if(pulse){
   g.fillStyle='rgba(17,29,20,'+.29*pulse+')';
   g.fillRect(0,0,w,h*.45*pulse);g.fillRect(0,h*(1-.45*pulse),w,h*.45*pulse);
   g.fillStyle='#ff6535';g.beginPath();g.arc(.84*w,.41*h,.024*h,0,tau);g.fill()
  }
  g.save();g.translate(w*(.34+i*.28),h*(.27+.04*pulse));g.rotate(i?.045:-.05);
  const a=.24*w,b=.18*h;
  g.fillStyle='#fff3cc';g.fillRect(-a*.54,-b*.55,a*1.08,b*1.16);
  g.translate(-a/2,-b/2);g.beginPath();g.rect(0,0,a,b);g.clip();
  habitatImage(0,-a*.35,-b*.72,a*1.7,b*1.85,g);
  wildlife(g,6,a*.5+(snap-1.0)*b*.18,b*.932,b*.79,snap);
  g.restore()
 }
}
