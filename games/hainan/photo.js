(()=>{
const $=id=>document.getElementById(id), canvas=document.querySelector('#view canvas'),ctx=canvas.getContext('2d')
const W=1000,H=562.5,fw=302,fh=226.5
ctx.scale(1.6,1.6)
const load=src=>{const img=new Image();img.src=window.localPhotos?.[src]||src;return img}
const scene=load('grove.webp'),near=load('near.webp'),poses=Array.from({length:40},(_,i)=>load('pose'+i+'.webp'))

const clamp=(v,lo=0,hi=1)=>Math.max(lo,Math.min(hi,v))
const smooth=v=>{v=clamp(v);return v*v*(3-2*v)}
// 背景坐标以 1000 × 562.5 为基准。每处遮挡单独按叶片、树皮或石缘裁切。
// 每个藏点在原图上沿叶缘单独取出前层，出入场共用同一张透明贴图。
const sites=[
 [242,518,106,'M100 425Q189 413 248 510Q293 450 368 451L395 560H100Z'],
 [151,256,97,'M25 300Q59 205 125 220C138 192 177 177 224.5 218.5Q260 224 267 264V563H25Z'],
 [349,256,88,'M250 300L284 270C291 237 328 213 353 237Q391 227 412 262L445 287V563H250Z'],
 [609,247,83,'M540 284L557 263Q568 215 642 231Q673 214 712 242V410H540Z'],
 [834,219,88,'M736 285L767 255Q802 175 922 185L955 211V420H736Z'],
 [417,115,80,'M320 127L368 116Q410 65 482 109L525 136V290H320Z'],
 [208,90,81,'M89 159L111 95Q129 40 198 63Q230 55 242 86Q278 53 337 117V270H89Z'],
 [736,255,86,'M723 321L767 255Q802 175 922 185L955 211V420H723Z'],
 [242,305,79,'M0 0H174V197Q205 193 224 218L184 223Q244 243 226 295Q220 307 211 307L210 307Q246 298 284 265L320 240V563H0Z'],
 [110,210,82,'M0 0H113L70 186L59 211Q86 188 130 205L205 222V563H0Z'],
 [894,210,84,'M850 0H1000V390H768L768 255Q808 179 953 190L927 100Z'],
 [0,0,98,null],
 [397,461,91,'M274 512Q304 426 407 458Q442 370 539 422L559 560H274Z'],
 [671,503,87,'M736 530Q776 455 866 446H1000V563H736Z'],
 [761,452,85,'M642 483L699 468Q717 385 813 429L876 449V563H642Z'],
 [154,452,84,'M0 445L81 448Q106 401 170 439Q220 421 268 515V563H0Z'],
 [844,513,91,'M690 540L797 522Q839 432 954 462L990 483V563H690Z']
]
const layer=()=>{let c=document.createElement('canvas');c.width=1600;c.height=900;return c}
const leaves=[],dusk=layer(),sky=layer()
function prepare(){
 const dc=dusk.getContext('2d')
 dc.drawImage(scene,0,0,1600,900)
 const pixels=dc.getImageData(0,0,1600,900),d=pixels.data,sc=sky.getContext('2d'),alpha=sc.createImageData(1600,900)
 for(let i=0;i<d.length;i+=4){
  let r=d[i],g=d[i+1],b=d[i+2],v=i/d.length
  if(r>224&&r-g>9&&b>154&&v<.45){
   alpha.data[i+3]=255
   d[i]=241+v*42;d[i+1]=136+v*172;d[i+2]=118+v*91
  }else{
   d[i]=r*.74+g*.14+11;d[i+1]=g*.66+r*.13+6;d[i+2]=b*.66+27
  }
 }
 dc.putImageData(pixels,0,0);sc.putImageData(alpha,0,0)
 sites.forEach(([x,y,w,path],index)=>{
  if(!path)return
  let tile=document.createElement('canvas'),left=Math.max(0,Math.floor(x/5)*5-180),top=Math.max(0,Math.floor(y/5)*5-225)
  tile.width=576;tile.height=640
  const c=tile.getContext('2d');c.scale(1.6,1.6);c.translate(-left,-top);c.clip(new Path2D(path))
  c.drawImage(scene,0,0,W,H)
  leaves[index]={tile,left,top}
 })
}
let mode='home',time=0,prev,animals=[],queue=[],targets=[],nextShot,score,hits,specials,groups,best,feedback,enabled=true
let saved=null
const pick=a=>a[Math.floor(Math.random()*a.length)]
// 在同类动作都出现过之前不重复，保留各藏点的独立随机性。
const decks=new Map()
function nextAction(type,count){
 let deck=decks.get(type)
 if(!deck?.length){
  deck=Array.from({length:count},(_,i)=>i)
  decks.set(type,deck)
 }
 return deck.splice(Math.floor(Math.random()*deck.length),1)[0]
}
function plan(){
 queue=[]
 const pairs=[[1,2],[3,7],[0,12],[4,7],[1,6],[0,15],[13,16],[5,2],[8,0],[11,4]]
 let last=[]
 for(let t=0;t<39;t+=2.6+Math.random()*.64){
  let options=pairs.filter(pair=>pair.every(i=>!last.includes(i)))
  let group=Math.random()<.58?pick(options):[pick([0,1,2,3,4,5,6,7,8,9,10,11,11,11,12,13,14,15,16].filter(i=>!last.includes(i)))]
  if(group.length===1&&Math.random()<.65)group.push(pick([1,3,7,11,12,14,16].filter(i=>Math.abs(sites[i][0]-(group[0]===11?500:sites[group[0]][0]))>320&&i!==group[0])))
  const color=group.includes(7)?0:pick([0,1])
  group.forEach((s,i)=>{
   let k=s>=12?2:s===7?1:s===8?0:i?1-color:color
   queue.push({s,k,x:s===11?(group.includes(4)?655:group.length===1?130+Math.random()*740:500):sites[s][0],t:t+i*(.25+Math.random()*.27),d:2.52-i*.52,flip:Math.random()<.5,wait:.59+Math.random()*.38,variant:s===11?nextAction("hang",3):k===2?nextAction("bird",7):[7,8].includes(s)?0:nextAction("peek",9)})
  })
  last=group
 }
}
const sun=layer()
function paintScene(){
 const mix=smooth((time-13)/27),p=time/40
 ctx.drawImage(scene,0,0,W,H)
 ctx.globalAlpha=mix;ctx.drawImage(dusk,0,0,W,H);ctx.globalAlpha=1
 const c=sun.getContext('2d');c.clearRect(0,0,1600,900)
 c.fillStyle='#ffe295';c.beginPath();c.arc((425+285*p)*1.6,(238-112*Math.sin(p*Math.PI))*1.6,37,0,7);c.fill()
 c.globalCompositeOperation='destination-in';c.drawImage(sky,0,0);c.globalCompositeOperation='source-over'
 ctx.drawImage(sun,0,0,W,H)
}
const animalLayer=layer(),brush=animalLayer.getContext("2d")
brush.scale(1.6,1.6)
function draw(a){
 const [,base,w,mask]=sites[a.s],age=time-a.t
 let f=Math.min(smooth(age/.42),smooth((a.d-age)/.39),a.shot===undefined?1:1-smooth((time-a.shot-.18)/.32))
 if(f<=0)return
 const bird=a.k===2,hang=a.s===11,sit=a.s===7||a.s===8,side=a.s===9||a.s===10
 const rare=hang||(sit&&!a.k)||(age>a.wait&&age<a.wait+1.02)
 const phase=clamp((age-a.wait)/1.02)
 let x=a.x,y=base,id=a.k?3:0,angle=Math.sin(age*3)*.028,flip=a.flip
 if(bird){
 const hop=rare&&a.variant===5
 id=hop?(phase<.21?36:phase<.71?37:38):rare?[8,9,24,26,27,36,39][a.variant]:a.variant===3?25:6+Math.floor(age*5)%2
 flip=a.s>=13&&a.s!==15
 x+=(flip?-1:1)*(Math.min(age,1.4)-.6)*27
 y+=Math.sin(age*15)*1.6
 if(hop){
  const u=clamp((phase-.08)/.84)
  y-=4*u*(1-u)*(a.s===13?41:30)
  x+=(flip?-1:1)*9*Math.sin(Math.PI*u)
  angle+=.12*(u-.5)
 }else if(id===39)angle+=.09*Math.sin(phase*2*Math.PI)
 if(a.s!==13)y-=id===9?10:6
 if(a.s===13){x+=260*(1-f);y+=95*(1-f)}
 else y+=w*(1-f)
 }else if(hang){
 id=10+a.k*3+a.variant%3
 angle=Math.sin(age*3.4)*.14*f
 }else if(sit){
 id=a.k?(rare?5:4):2;flip=a.s===7
 if(a.s===8){
  // 沿斜枝缩回大叶背后，脚下的枝条也作为前景。
  x-=87*(1-f);y+=19*(1-f)
 }else{x+=123*(1-f);y+=119*(1-f)}
 }else{
 if(rare)id=a.variant>=5?28+a.k*4+a.variant-5:a.variant===4?(a.k?5:1):16+a.k*4+a.variant

 if(id>=28){
  const wave=Math.sin(phase*Math.PI),gesture=a.variant-5
  if(gesture===0)y+=wave*(3+2*Math.sin(phase*6*Math.PI))
  if(gesture===1)angle+=wave*(.085+.03*Math.sin(phase*6*Math.PI))
  if(gesture===2)y+=wave*(4-2*Math.cos(phase*4*Math.PI))
  if(gesture===3)x+=wave*4*Math.sin(phase*Math.PI*2)
 }
 if(a.s===9)flip=false
 else if(side){flip=true;x+=145*(1-f);y+=55*(1-f)}
 else if(a.s!==1&&a.s!==2)y+=w*1.56*(1-f)
 if(id>=16&&a.variant===0)y-=8
 }
 const img=poses[id],ww=hang?[95,157,109][a.variant%3]:bird&&id===9?w*1.35:id>=36&&id<=38?w*1.1:w,h=ww*img.height/img.width
 // 新半身姿势以眼睛高度对齐，避免切换姿势时头部骤降。
 if(id>=28&&id<=35)y-=(a.s===1?18:0)+Math.min(12,Math.max(0,w*1.2-h)*.68)
 // 限定左侧三处探头的移动范围，最高点刚好藏进叶缘就停止。
 const edge=({1:237,2:242,9:213})[a.s]
 if(edge)y+=Math.max(0,edge+h-y)*(1-f)
 const cy=y-h/2
 let tx=x,ty=cy+(bird?-.09:-.20)*h
 const sx=Math.floor((x-130)*1.6),sy=Math.floor((hang?0:y-225)*1.6)
 brush.clearRect(0,0,W,H)
 brush.save()
 if(hang){
  const top=-h-5+(h-7)*f,anchor=[.5,.35,.4][a.variant%3]
  brush.translate(x,top);brush.rotate(angle);brush.scale(flip?-1:1,1)
  brush.drawImage(img,-anchor*ww,0,ww,h)
  const depth=h*(a.variant%3===2?.59:.73)
  tx=x-Math.sin(angle)*depth;ty=top+Math.cos(angle)*depth
 }else{
  brush.translate(x,cy);brush.rotate(angle);brush.scale(flip?-1:1,1)
  brush.drawImage(img,-ww/2,-h/2,ww,h)
 }
 brush.restore()
 // 叶片下方永远不可见，即使姿势切换或贴图超出局部遮罩。
 if(edge||a.s===8){
  const bottom=edge||323
  brush.clearRect(0,bottom,W,H-bottom)
 }
 const L=leaves[a.s]
 if(L){
  brush.globalCompositeOperation="destination-out"
  brush.drawImage(L.tile,L.left,L.top,360,400)
  brush.globalCompositeOperation="source-over"
 }
 ctx.drawImage(animalLayer,sx,sy,416,400,sx/1.6,sy/1.6,260,250)
 if(f>.87&&a.shot===undefined){
 if(ty<19)return
 if(bird){tx+=(flip?-1:1)*ww*(id===25||id===24?-.13:.19);if(id===8||id===27)ty=cy+h*.17}
 targets.push({a,x:tx,y:ty,rare,points:[5,8,10][a.k]+(rare?5:0)})
 }
}
function render(){
 targets=[];paintScene()
 for(let a of animals)draw(a)
 ctx.drawImage(near,-90,14,1220,686)
}
function hud(){
 $('score').textContent=score;$('shots').textContent=hits
 $('clock').textContent=Math.ceil(40-time)+' 秒';document.querySelector('progress').value=40-time
}
function play(){
 for(let d of document.querySelectorAll('dialog[open]'))d.close()
 $('welcome').hidden=true;$('result').hidden=true;$('play').hidden=false
 time=score=hits=groups=specials=nextShot=0;best=-1;saved=null;animals=[]
 plan();mode='play';prev=performance.now();feedback=2.35
 $('aim').hidden=true;document.querySelector('output').textContent='轻触取景 · 拍到同框有加分'
 hud();render()
}
function frame(now){
 requestAnimationFrame(frame)
 if(mode!=='play')return
 time=Math.min(40,time+Math.max(0,now-prev)/1000);prev=now
 while(queue.length&&time>=queue[0].t)animals.push(queue.shift())
 animals=animals.filter(a=>time<a.t+a.d&&(a.shot===undefined||time-a.shot<.52))
 if(time>=nextShot-.14)$('aim').hidden=true
 if(time>feedback)document.querySelector('output').textContent=''
 render();hud()
 if(time>=40)finish()
}
// Doitashimashite, Holga 120S, public domain, https://commons.wikimedia.org/wiki/File:Holga_shuttersound.ogg
const shutter=new Audio('shutter.wav')
function clickSound(){
 if(enabled){shutter.currentTime=0;shutter.play().catch(()=>{})}
}
canvas.onpointerdown=e=>{
 if(mode!=='play'||time<nextShot||!e.isPrimary||e.button!==0)return
 const rect=canvas.getBoundingClientRect(),u=(e.clientX-rect.left)/rect.width,v=(e.clientY-rect.top)/rect.height
 const rotated=matchMedia('(orientation:portrait)').matches
 const x=clamp((rotated?v:u)*W-fw/2,0,W-fw),y=clamp((rotated?1-u:v)*H-fh/2,0,H-fh)
 const focus=targets.filter(o=>o.x>=x+23&&o.y>=y+21&&o.x<=x+fw-23&&o.y<=y+fh-21)
 const n=focus.length,bonus=focus.filter(o=>o.rare).length
 const points=focus.reduce((sum,o)=>sum+o.points,Math.max(0,n-1)*10)
 nextShot=time+.5;feedback=time+.79;clickSound()
 for(let o of focus)o.a.shot=time
 if(n){
 score+=points;hits++;specials+=bonus;if(n>1)groups++
 const quality=points*1000-focus.reduce((d,o)=>d+Math.hypot(o.x-x-fw/2,o.y-y-fh/2),0)
 if(quality>best){
 best=quality;saved=points
 $('moment').textContent='第 '+hits+' 张　·　'+(n>1?'双影同框':focus[0].a.k===2?'海南山鹧鸪':'海南长臂猿')
 $('photo').getContext('2d').drawImage(canvas,x*1.6,y*1.6,fw*1.6,fh*1.6,0,0,640,480)
 }
 }
 const aim=$('aim');aim.hidden=false
 Object.assign(aim.style,{left:x/W*100+'%',top:y/H*100+'%',width:fw/W*100+'%',height:fh/H*100+'%'})
 document.querySelector('output').textContent=n?('+'+points+(n>1?'　'+n+' 只同框':'')+(bonus?'　特殊姿态':'')):'未拍到动物'
 hud()
}
function finish(){
 mode='done';$('play').hidden=true;$('result').hidden=false
 $('total').textContent=score+' 分';$('valid').textContent=hits+' 张';$('rare').textContent=specials+' 次';$('multi').textContent=groups+' 次'
 $('caption').textContent=hits?'最佳拍摄　+'+saved+' 分':'这次没有拍到动物'
 if(!hits)$('moment').textContent='雨林暮色'
 if(!hits)$('photo').getContext('2d').drawImage(canvas,320,90,960,720,0,0,640,480)
 $('save').hidden=!hits
}
$('save').onclick=()=>{let link=document.createElement('a');link.href=$('photo').toDataURL();link.download='雨林摄影师-最佳拍摄.png';link.click()}
function pauseGame(){if(mode==='play'){mode='pause';$('break').showModal()}}
function resume(){if(mode==='pause'){$('break').close();prev=performance.now();mode='play'}}
$('pause').onclick=pauseGame;$('resume').onclick=resume
$('break').oncancel=e=>{e.preventDefault();resume()}
window.onblur=pauseGame;document.onvisibilitychange=()=>{if(document.hidden)pauseGame()}
document.onkeydown=e=>{if(e.key==='Escape'&&mode==='play'){e.preventDefault();pauseGame()}}
$('audio').onclick=()=>{enabled=!enabled;$('audio').textContent=enabled?'音效开':'音效关';clickSound()}
$('start').onclick=$('restart').onclick=$('again').onclick=play
$('help').onclick=()=>$('guide').showModal();$('ok').onclick=()=>$('guide').close()
document.querySelectorAll('.home').forEach(btn=>btn.onclick=()=>{mode='home';$('break').close();$('result').hidden=$('play').hidden=true;$('welcome').hidden=false})
Promise.all([scene,near,...poses].map(im=>im.decode())).then(()=>{prepare();$('start').disabled=false;$('start').textContent='开始游戏'}).catch(()=>$('start').textContent='素材未载入，请刷新')
requestAnimationFrame(frame)
})()
