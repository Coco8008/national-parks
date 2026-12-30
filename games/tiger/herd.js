// 步态表内按每张原画的落脚线与肩部定位，防止尾巴长度变化导致身体跳动。
const wildlife=new Image();
wildlife.src='wildlife.webp';
const strides=[
 [[7,461,338],[464,890,776],[897,1341,1225],[1342,1773,1653]],
 [[7,459,333],[465,889,771],[894,1340,1219],[1341,1773,1651]]
];
function walkAnimal(ctx,species,x,y,width,travel){
 if(!wildlife.naturalWidth)return;
 const [top,base,full,step]=[[35,264,440,244],[328,544,437,242]][species];
 const scale=width/full;
 const phase=travel/(step*scale);
 const [left,right,shoulder]=strides[species][Math.floor(phase*4)%4];
 const height=base-top+6;
 ctx.save();
 ctx.translate(x,y);
 ctx.scale(scale,scale);
 ctx.fillStyle='#47271752';
 ctx.beginPath();ctx.ellipse(0,0,full*.29,6,0,0,tau);ctx.fill();
 ctx.drawImage(wildlife,left,top,right-left,height,left-shoulder+full*.215,top-base,right-left,height);
 ctx.restore();
}
// 每步十二个落点。支撑段的蹄相对地面静止，抬蹄段用曲线回摆。
const trotKeys=[
 [60,0],[35,0],[10,0],[-15,0],[-40,0],[-65,1],
 [-78,11],[-67,26],[-36,38],[7,36],[43,24],[65,9]
];
function hoofAt(p){
 const k=(p%1)*12,i=Math.floor(k),t=k-i;
 const key=j=>trotKeys[(i+j+12)%12];
 return [0,1].map(axis=>{
  const [a,b,c,d]=[-1,0,1,2].map(j=>key(j)[axis]);
  return b+.5*t*(c-a+t*(2*a-5*b+4*c-d+t*(3*b-3*c+d-a)))
 })
}
function deerLeg(g,front,near,phase,lift){
 const [reach,up]=hoofAt(phase),x=front?299:154,y=738-lift;
 const fx=x+reach+(front?5:-12),fy=866-up;
 const kneeX=x+reach*.42+(front?-7:16),kneeY=y+(front?52:36);
 const hockX=x+reach*.63+(front?3+up*.39:-28-up*.25),hockY=fy-(front?53:44);
 const ankleX=fx-6-up*.24,ankleY=fy-13;
 const tone=near?'#bc682e':'#824121',shine=near?'#da8845':'#9d542a';
 function bone(ax,ay,ar,bx,by,br,c){
  const angle=Math.atan2(by-ay,bx-ax),l=Math.hypot(bx-ax,by-ay);
  g.save();g.translate(ax,ay);g.rotate(angle);g.fillStyle=c;
  g.beginPath();g.moveTo(0,-ar);g.lineTo(l,-br);g.arc(l,0,br,-Math.PI/2,Math.PI/2);
  g.lineTo(0,ar);g.arc(0,0,ar,Math.PI/2,Math.PI*1.5);g.fill();g.restore()
 }
 bone(hockX,hockY,8,ankleX,ankleY,5,tone);
 bone(ankleX,ankleY,6,fx,fy,5,tone);
 bone(kneeX,kneeY,front?13:18,hockX,hockY,8,tone);
 bone(x,y,front?22:29,kneeX,kneeY,front?13:18,shine);
 g.save();g.translate(fx,fy);g.rotate(.022*up);
 path(g,'M-5 -4L3 -5Q10 -3 12 5L-5 5Z','#4a3023');g.restore()
}
// 复用原画的躯干和头部，前后腿分别按对角步态驱动。
const torso=new Path2D('M95 670H340L339 701L366 711L340 756Q330 773 302 778L215 771Q183 769 165 777Q142 785 122 767L104 754Z');
function trot(g,x,y,size,phase,adult,look){
 if(!wildlife.naturalWidth)return;
 g.save();g.translate(x,y);g.scale(size/365,size/365);g.translate(-244,-871);
 const lift=5-5*Math.cos((phase-.17)*2*tau);
 g.fillStyle='#67391242';g.beginPath();g.ellipse(229,871,115-lift,6,0,0,tau);g.fill();
 deerLeg(g,false,false,phase+.04,lift);deerLeg(g,true,false,phase+.5,lift);
 deerLeg(g,false,true,phase+.54,lift);deerLeg(g,true,true,phase,lift);
 g.translate(0,-lift);
 g.save();g.clip(torso);g.drawImage(wildlife,95,660,270,126,95,660,270,126);g.restore();
 g.translate(319,718);g.rotate(.026*Math.sin(phase*tau*2)-look*.21);g.translate(-319,-718);
 g.beginPath();g.moveTo(302,710);g.lineTo(336,677);g.lineTo(294,656);
 if(adult){g.lineTo(286,573);g.lineTo(438,573)}
 else{g.lineTo(296,622);g.lineTo(328,627);g.lineTo(351,640);g.lineTo(386,640);g.lineTo(423,650)}
 g.lineTo(436,710);g.lineTo(363,711);g.lineTo(337,745);g.closePath();g.clip();
 g.drawImage(wildlife,286,573,152,172,286,573,152,172);g.restore()
}

// 把植被绘在独立的静态层，生长结束后不再重绘。
function foliage(g,w,h,phase,bridge,bloom,green){
 const unit=Math.min(w,h),shade=['#3c5435','#6c7837','#ad973b','#dda535'];
 function spray(x,y,size,angle,tint){
  g.save();g.translate(x*w,y*h);g.rotate(angle);g.scale(size,size);
  path(g,'M-1 1Q-1 -31 8 -63Q1 -28 1 1Z','#7f682e');
  for(let i=1;i<8;i++)for(const side of [-1,1]){
   g.save();g.translate(i*i*.14,-i*7);g.scale(side*(1-i*.085),1-i*.07);g.rotate(i*-.029);
   path(g,'M0 0Q12 -15 27 -13Q17 1 0 0',shade[tint]);
   path(g,'M0 0Q15 -7 27 -13Q17 1 0 0','#ffe27a40');g.restore()
  }
  g.restore()
 }
 if(phase>0)for(const side of [-1,1]){
  for(let i=0;i<30;i++){
   const x=.009+.010*i;
   spray(side===1?x:1-x,1.018-.018*Math.sin(i*.53),unit*.0024*(1+.52*Math.sin(8*i))*green,
    side*(.88*Math.sin(i*5.4)+.24),i%3)
  }
 }
 if(!bridge)return;
 // 靠近林缘的乔木和灌丛保留在桥面后侧，中央留出连续通行带。
 if(phase===2){
  for(let i=0;i<29;i++){
   const x=.135+i*.026;
   const z=.5+.5*Math.sin(i*97);
   const k=unit*.0012*(.36+.7*z+.3*Math.cos(i*.45))*green;
   g.save();g.translate(x*w,h*(.547-.008*z));g.scale(k,k);
   if(i%3!==1){
    path(g,'M-2 0L0 -92L3 0','#653711');
    for(let j=0;j<5;j++){
     g.save();g.translate(0,-j*15-8);g.scale(1-j*.146,1-j*.146);
     path(g,'M0 -42Q-11 -18 -31 -4L-17 -7L-22 -1L0 -6L22 -1L17 -7L31 -4Q11 -18 0 -42',j%2?'#384f39':'#4c6039');
     path(g,'M0 -42L0 -6L22 -1L17 -7L31 -4Q11 -18 0 -42','#f4c85132');g.restore()
    }
   }else{
    for(let j=0;j<9;j++){
     const a=2.4*j;
     leaf(g,22*Math.cos(a),-27+17*Math.sin(a),19+j%5,['#cc7620','#cd4b18','#e29424','#e8b540'][j%4],a)
    }
   }
   g.restore()
  }
 }

 for(let i=0;i<83;i++){
  const x=.09+.01*i,z=Math.sin(17*i)*.5+.5,f=easeMotion(clamp(bloom*1.9-z*.9));
  const y=.548+.007*Math.sin(i*.3);
  if(f<=0)continue;
  const sz=f*(.3+z)*unit*.00052;
  spray(x,y,sz,.47*Math.sin(i),i%4);
  spray(x,.61+.007*Math.cos(i*.35),sz*.46,-.6,i%3)
 }
}
function growCanopy(round){
 const garden=document.createElement('canvas');
 $('#land').replaceChildren(garden);
 const phase=round.phase,still=matchMedia('(prefers-reduced-motion:reduce)').matches;
 let t=still?2:(phase===1 && round.half?2:0),last=performance.now(),prev=-1,prevT=-1;
 function grow(now){
  if(state!==round||round.end||!garden.isConnected)return;
  if(!document.hidden&&overlay.hidden)t=Math.min(2,t+Math.min(.08,(now-last)/1000));
  last=now;
  const bloom=round.bloom||0;
  if(t!==prevT||prev!==bloom){
   foliage(...fit(garden),phase,bloom>0,bloom,easeMotion(t/2));
   prev=bloom;prevT=t
  }
  if(t<2 || (round.half && bloom<1))requestAnimationFrame(grow)
 }
 requestAnimationFrame(grow)
}
function leafGust(g,w,h,t){
 const u=clamp(t/1.95),unit=Math.min(w,h);
 const colors=['#b64019','#db691f','#efa526','#ed8427','#bb501c'];
 for(let i=0;i<72;i++){
  const n=Math.sin(i*715)*.5+.5;
  const x=-.53+u*2.06+.85*(n-.5);
  const y=.79-.27*x+.135*Math.sin(i*82+u*5)+.065*Math.cos(u*7+n*6);
  g.save();g.translate(x*w,y*h);g.rotate(i+u*(3+i%7));
  g.scale(.22+.78*Math.abs(Math.cos(i+u*7)),1);
  g.globalAlpha=clamp(5*u)*clamp(4-4*u)*.94;
  leaf(g,0,0,unit*(.011+.005*(i%7)),colors[i%5],0);g.restore()
 }
}
function startHerd(round){
 const canvas=document.createElement('canvas');
 $('#life').replaceChildren(canvas);
 const still=matchMedia('(prefers-reduced-motion:reduce)').matches;
 let elapsed=0,last=performance.now();
 play.classList.add('crossing','building');
 round.bloom=still?1:0;
 if(still)drift.layout();
 growCanopy(round);
 function frame(now){
  if(state!==round||round.end||!canvas.isConnected||play.hidden)return;
  const dt=Math.min(.1,(now-last)/1000);last=now;
  if(!document.hidden&&overlay.hidden)elapsed+=dt;
  const [g,w,h]=fit(canvas),size=Math.min(w*.129,h*.232);
  const t=still?4:elapsed;
  // 固定机位，叶幕掠过时整座桥同时显现。
  play.style.setProperty('--reveal',easeMotion(clamp((t-.71)/.54)));
  round.bloom=clamp((t-1.14)/1.2);
  if(t<1.95)leafGust(g,w,h,t);
  if(t>=1.9 && play.classList.contains('building'))play.classList.remove('building');
  const span=w*.71;
  let end=0;
  for(const [delay,scale,ground,rate] of [[.64,.90,.568,2.08],[0,1,.578,1.96],[1.04,.80,.587,2.19]]){
   const width=size*scale,stride=width*300/365;
   const duration=span/(stride*rate);
   const age=t-1.97-delay;
   end=Math.max(end,1.97+delay+duration);
   if(age<0||age>duration)continue;
   const progress=still?.77-delay*.52:age/duration,x=(.145+.71*progress)*w;
   const alpha=clamp((progress-.01)*13)*clamp((.99-progress)*13);
   g.save();g.globalAlpha=alpha;
   trot(g,x,h*ground,width,progress*span/stride,scale===1,scale===1?Math.exp(-Math.pow((age-1.3)*3,2)):0);
   g.restore()
  }
  round.clearance=still?0:Math.min(clamp(elapsed/.7),clamp((end-elapsed)/.6));
  if(elapsed>=(still?1.8:end)){
   round.clearance=0;canvas.remove();play.classList.remove('crossing','building');
   if(still)drift.layout();
   tip(round.phase===2?'林地连通了，看看相机记录到了谁。':'生态桥已连通 · 动物走桥面，车辆走桥下',true);
   return
  }
  requestAnimationFrame(frame)
 }
 requestAnimationFrame(frame)
}
