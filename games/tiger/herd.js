// 将同一幅彩绘步态表分成雄鹿和雌鹿两组，仅在载入时处理底色。
const deerFrames=[];
const deerSource=new Image();
deerSource.onload=()=>{
 const n=deerSource.width/4;
 for(let k=0;k<16;k++){
  const c=document.createElement("canvas");c.width=c.height=256;
  const ctx=c.getContext("2d");
  ctx.drawImage(deerSource,k%4*n,Math.floor(k/4)*deerSource.height/4,n,deerSource.height/4,0,0,256,256);
  const pixels=ctx.getImageData(0,0,256,256),a=pixels.data;
  for(let i=0;i<a.length;i+=4){
   const spill=a[i+1]-Math.max(a[i],a[i+2]);
   if(spill>0){
    a[i+3]*=clamp(1-spill/170);
    a[i+1]=Math.min(a[i+1],a[i]*.85+a[i+2]*.15);
   }
  }
  ctx.putImageData(pixels,0,0);
  deerFrames.push(c)
 }
};
deerSource.src=deerSprite;
function drawDeer(g,x,y,size,travel,male){
 const k=Math.floor(travel/(size*5))%8+(male?0:8),frame=deerFrames[k];
 if(!frame)return;
 const side=size*69;
 g.save();g.translate(x,y);
 g.fillStyle='#502a1660';g.beginPath();g.ellipse(-size*5,0,size*25,size*2.1,0,0,tau);g.fill();
 g.drawImage(frame,-side*.5,-side*(male?.901:.882),side,side);g.restore()
}
// 桥面位于修复图高度的 48% 至 56%。从林缘进入，一次通过，不再让鹿群随分数停在路中央。
function startHerd(round){
 const canvas=document.createElement('canvas'),skip=$('#cross');
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 let elapsed=0,last=performance.now(),id;
 play.classList.add('crossing');
 $('#life').replaceChildren(canvas);
 skip.hidden=false;
 function finish(){
  cancelAnimationFrame(id);canvas.remove();skip.hidden=true;skip.onclick=null;
  play.classList.remove('crossing');
  tip('生态桥已连通 · 动物走桥面，车辆走桥下',true);
 }
 skip.onclick=finish;
 function frame(now){
  if(state!==round||!canvas.isConnected)return;
  const dt=Math.min(.06,(now-last)/1000);last=now;
  if(!document.hidden&&overlay.hidden)elapsed+=dt;
  if(elapsed>=(reduced.matches?2:6)){finish();return}
  const [g,w,h]=fit(canvas),unit=Math.min(h/620,w/1080);
  if(!deerFrames.length&&elapsed>.7&&!deerSource.complete)elapsed=.7;
  const t=reduced.matches?.52:clamp((elapsed-.75)/5.15);
  const distance=t*(w*.94+195*unit);
  for(const [offset,scale,level] of [[0,.95,.504],[90,1.2,.532],[171,.86,.543]]){
   const x=.03*w+distance-offset*unit;
   g.globalAlpha=clamp((x/w-.06)*14)*clamp((.94-x/w)*14);
   drawDeer(g,x,h*level,unit*scale,distance,scale>1)
  }
  id=requestAnimationFrame(frame)
 }
 id=requestAnimationFrame(frame)
}
