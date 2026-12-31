'use strict';
// 同一条航线上的金光按抵达蝶翼的时刻排序。所有命中只依据飞行位置。
// 每景至少一段采集，其余路段只追金光。
const sideTrips=new Map([[2,0],[5,1],[8,2],[12,3],[16,4],[20,2]]);
function beginTrail(){
 const bonus=sideTrips.has(s.index);
 s.speed=1.04+.29*s.index/(route.length-1);
 const pool=['straight','cross','turn'];
 const options=pool.filter(v=>v!==s.trail?.kind);
 const kind=bonus?'single':s.index<2?pool[s.index]:s.index===3?'turn':options[Math.floor(Math.random()*options.length)];
 // 折返按整条路线镜像，避免单独扰动拐点造成跨度突变。
 const compact=matchMedia('(any-pointer: coarse)').matches||canvas.clientWidth<=960;
 const patterns=[
  [.535,.605,.41,.64],
  [.37,.555,.40],
  [.405,.57,.445,.60],
  [.385,.52,.615],
  [.425,.625,.455,.565]
 ];
 const turn=s.turnCount||0;
 const pick=[0,1,2,3,0,4][turn%6];
 let path;
 if(kind==='turn'){
  s.turnCount=turn+1;
  path=patterns[pick];
 }else if(kind==='cross')path=[.385,.615];
 else path=[.31+Math.random()*.06];
 // 手机首尾最大跨度 19.55%，单段首点尽量靠近上次停留的一侧。
 const scale=compact?.85:1;
 const mirror=kind==='turn'&&turn===0?false:Math.abs(s.x-.5)<.04?Math.random()<.5:(path[0]-.5)*(s.x-.5)<0;
 const [first,...next]=path.map(v=>.5+(v-.5)*scale*(mirror?-1:1));
 const gap=next.length===1?1.38:next.length===2?1.04:.90;
 s.trail={bonus,clock:0,kind,fill:0,points:[first,...next].map((x,i)=>({x,due:1.73+gap*i})),index:0,bursts:[],start:0};
}
function elapsed(){return s.trail.clock}
function projected(p){
 const ahead=p.due-elapsed(),far=clamp(ahead/2.55);
 const y=(W<H?.57:.61)-.035;
 return {x:W*p.x,y:H*(y-(ahead<0?ahead*.255:.36*(1-(1-far)**1.35))),
 r:Math.max(9*W/canvas.clientWidth,U*(.04-.021*far))}
}
function advanceTrail(dt){
 const tr=s.trail;
 if(s.hit||s.miss)return;
 if(tr.index&&tr.kind!=='turn')return lineFlight(tr,dt);
 const p=tr.points[tr.index],l=projected(p),y=hero()[1];
 const dy=Math.abs(l.y-(y-.035*H));
 const contact=touchesBody(l.x,l.y)&&dy<l.r*.64+H*.024;
 if(contact){
  tr.bursts.push({x:l.x/W,y:l.y/H,t:s.time});
  if(!tr.index)tr.start=elapsed();
  tr.index++;
  if((tr.kind==='turn'||tr.kind==='single')&&tr.index===tr.points.length){
   collect();s.hit.origin=[l.x/W,l.y/H]
  }
 }else if(elapsed()>p.due+.26){
  s.miss=true;breakChain()
 }
}
function drawTrail(){
 const tr=s.trail;
 if(!tr||s.hit||s.miss)return;
 const points=tr.points.map(projected);
 if(!tr.index){spot(points[0].x,points[0].y,points[0].r);return}
 if(tr.kind!=='turn')return ribbon(tr);
 const k=tr.index;
 const grow=reduced.matches?1:clamp((elapsed()-tr.start)/.42);
 const start=points[k-1];
 let prev={x:start.x,y:Math.min(start.y,hero()[1]-.035*H)};
 const lights=[];
 g.save();g.beginPath();g.moveTo(prev.x,prev.y);
 for(let i=k;i<points.length;i++){
  const p=points[i],v=clamp(grow*(points.length-1)-(i-1));
  if(!v)break;
  const dx=p.x-prev.x,dy=p.y-prev.y;
  g.lineTo(prev.x+dx*v,prev.y+dy*v);
  const count=Math.ceil(Math.hypot(dx,dy)/(U*.049));
  for(let j=1;j<count&&j/count<=v;j++)lights.push([prev.x+dx*j/count,prev.y+dy*j/count,j/count]);
  prev=p
 }
 g.lineJoin='round';g.lineCap='round';
 g.strokeStyle='#57431855';g.lineWidth=U*.009;g.stroke();
 g.strokeStyle='#ffec9599';g.lineWidth=U*.0035;g.stroke();
 g.shadowColor='#ffaf0c';g.shadowBlur=8;
 for(const [x,y,t] of lights){
  const pulse=reduced.matches?.5:.5+.5*cos(t*tau+s.time*7);
  g.fillStyle='#fff8bc';g.beginPath();g.arc(x,y,U*(.004+.0035*pulse),0,tau);g.fill()
 }
 g.restore();
 for(let i=points.length-1;i>=k;i--){
  const p=points[i],v=clamp(grow*(points.length-1)-(i-1));
  if(v>0)spot(p.x,p.y,p.r*(i===k?1:.78)*v)
 }
}
function sparks(){
 if(reduced.matches||!s.trail)return;
 for(const b of s.trail.bursts){
  const v=(s.time-b.t)/.46;
  if(v>=1)continue;
  g.save();g.translate(b.x*W,b.y*H);g.globalAlpha=1-v;
  for(let j=0;j<12;j++){
   const a=tau*j/12,d=U*(.022+(.06+j%3*.02)*v);
   g.fillStyle=j%2?'#ffe073':'#fffae1';g.beginPath();g.arc(d*cos(a),d*sin(a),U*.006*(1-v),0,tau);g.fill()
  }
  g.restore()
 }
}
// 直行光带随前飞缩短。横向光带只由凤蝶的实际横向位移点亮。
function lineFlight(tr,dt){
 const first=tr.points[0].x,side=tr.kind==='cross',age=elapsed()-tr.start;
 if(side){
  const dest=tr.points[1].x;
  tr.fill=Math.min(.99,clamp((s.x-first)/(dest-first)));
  if(touchesBody(W*dest,hero()[1]-H*.035))tr.fill=1
 }else if(touchesBody(W*first,hero()[1]-H*.035)){
  tr.fill=clamp(tr.fill+dt*dropRate*runSpeed()*trailRate()/1.25)
 }else tr.fill=clamp(tr.fill-dt*1.65);
 if(tr.fill>=1&&age>.32){
  const x=side?tr.points[1].x:first,y=hero()[1]/H-.035;
  tr.bursts.push({x,y,t:s.time});collect();s.hit.origin=[x,y]
 }else if(age>2.19){s.miss=true;breakChain()}
}
function ribbon(tr){
 const side=tr.kind==='cross',age=elapsed()-tr.start;
 const x=tr.points[0].x*W,y=hero()[1]-H*.035;
 const dx=side?(tr.points[1].x*W-x):0,dy=side?0:-H*.295;
 const grow=reduced.matches?1:ease(clamp(age/.30));
 const end=side?grow:grow*(1-tr.fill);
 const tail=side?Math.min(end,tr.fill):0;
 const size=Math.max(11*W/canvas.clientWidth,U*.037);
 g.save();g.lineCap='round';g.shadowColor='#ffb522';g.shadowBlur=size*.65;
 function segment(a,b,w,color){
  g.strokeStyle=color;g.lineWidth=w;
  g.beginPath();g.moveTo(x+a*dx,y+a*dy);g.lineTo(x+b*dx,y+b*dy);g.stroke()
 }
 segment(tail,end,size*.68,'#563b1345');
 segment(tail,end,size*.35,'#ffcb4dbe');
 segment(tail,end,size*.095,'#fff6bc');
 if(side&&tail>0)segment(0,tail,size*.075,'#fffbd650');
 for(let i=0;i<9;i++){
  const f=(i/9+(reduced.matches?0:age*(side?.62:-.53))+2)%1;
  if(f>end||f<tail)continue;
  g.fillStyle='#fffddd';g.beginPath();g.arc(x+f*dx,y+f*dy,size*(.095+.08*sin(Math.PI*f)),0,tau);g.fill()
 }
 g.restore();
 spot(x+end*dx,y+end*dy,size*(side?1:.81));
 if(!side){
  g.save();g.beginPath();g.arc(x,y,size*1.18,-tau/4,-tau/4+tau*tr.fill);
  g.strokeStyle='#ffef8b';g.lineWidth=size*.14;g.stroke();g.restore()
 }
}


function followPollen(dt){

 if(!s.pollen){
  const sign=s.lesson||s.run.lastSeed<.5?1:-1;
  s.pollen={start:s.time,sign,fill:0,done:false};
 }
 const p=s.pollen,age=s.time-p.start;
 // 花心往返穿过航道，保留横移范围，降低角速度。
 if(s.lesson)p.x=.46-.11*cos(age*1.02);
 else p.x=.5-p.sign*.185*cos(age*(1.42+.42*s.p));
 if(p.done||age<.12)return;
 const near=touchesBody(W*p.x,hero()[1]-U*.065);
 // 花心横穿蝶身时需略微跟随，花朵在折返点近乎静止时允许停留。
 if(!near){p.contact=null}
 else{
  p.contact??={flower:p.x,hero:s.x};
  const drift=p.x-p.contact.flower,follow=(s.x-p.contact.hero)*Math.sign(drift);
  if(!s.lesson&&Math.abs(drift)>.065&&follow<.012){
   p.fill=clamp(p.fill-dt*.85);return
  }
 }
 p.fill=clamp(p.fill+dt*(near?(active(1)?1/.7:1)/(.31+.17*s.p):-.85));
 if(p.fill>=1){p.done=true;p.end=s.time;s.pollenCount++;p.points=1;if(active(2))p.points+=addBonus(0,p.x,undefined,1)}
}
function drawPollen(){
 const p=s.pollen;if(!p)return;
 const age=s.time-p.start,fade=p.done?clamp(1-(s.time-p.end)/.42):clamp(age/.16);
 if(!fade)return;
 const x=W*p.x,y=hero()[1]-U*.065,r=U*.034;
 g.save();g.globalAlpha=fade;g.translate(x,y);
 const spread=p.done?(1-fade)*r*1.8:0;
 for(let i=0;i<5;i++){
  g.save();g.rotate(i*tau/5+(reduced.matches?0:age*.46));
  g.fillStyle='#f4d795';g.strokeStyle='#896e48';g.lineWidth=r*.055;
  g.beginPath();g.ellipse(0,-r*.48-spread,r*.24,r*.44,0,0,tau);g.fill();g.stroke();g.restore()
 }
 g.fillStyle='#fff3c3';g.beginPath();g.arc(0,0,r*.24,0,tau);g.fill();
 g.strokeStyle='#fff0b2';g.lineWidth=r*.13;g.beginPath();g.arc(0,0,r*1.17,-tau/4,-tau/4+tau*p.fill);g.stroke();g.restore()
}
