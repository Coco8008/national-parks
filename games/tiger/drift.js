// 坐标以活动区的 CSS 像素为单位，横屏旋转和宿主缩放不改变碰撞边界。
const drift=(()=>{
 const reduced=matchMedia('(prefers-reduced-motion: reduce)');
 let bodies=[],width=0,height=0,r=0,raf=0,last=0,clock=0,held=null;
 function constrain(b){
  for(const [axis,v,edge] of [['x','vx',width],['y','vy',height]]){
   if(b[axis]<=r){b[axis]=r;b[v]=Math.abs(b[v])}
   if(b[axis]>=edge-r){b[axis]=edge-r;b[v]=-Math.abs(b[v])}
  }
 }
 function resolve(){
  for(let i=0;i<bodies.length;i++){
   const a=bodies[i];
   for(let j=0;j<i;j++){
    const b=bodies[j],dx=b.x-a.x,dy=b.y-a.y;
    if(dx*dx+dy*dy>=4*r*r)continue;
    const d=Math.hypot(dx,dy)||.001,nx=dx/d,ny=dy/d,push=r-d/2;
    a.x-=nx*push;a.y-=ny*push;b.x+=nx*push;b.y+=ny*push;
    const impulse=(a.vx-b.vx)*nx+(a.vy-b.vy)*ny;
    if(impulse>0){
     a.vx-=impulse*nx;a.vy-=impulse*ny;b.vx+=impulse*nx;b.vy+=impulse*ny;
    }
   }
  }
  bodies.forEach(constrain);
 }
 function paint(){
  for(const b of bodies)b.el.style.transform='translate3d('+(b.x-r)+'px,'+(b.y-r)+'px,0)';
 }
 function layout(){
  const w=field.clientWidth,h=field.clientHeight;
  if(!w||!h)return;
  bodies=bodies.filter(b=>b.el.parentNode===field);
  for(const b of bodies){b.x*=w/width;b.y*=h/height}
  width=w;height=h;
  r=Math.min(55,Math.sqrt(w*h/34)/2,h*.133,w*.115);
  field.style.setProperty('--size',2*r+'px');
  for(const el of field.children){
   if(bodies.some(b=>b.el===el))continue;
   let best=-1,x,y;
   for(let k=0;k<90;k++){
    const px=r+Math.random()*(w-2*r),py=r+Math.random()*(h-2*r);
    const dist=Math.min(...bodies.map(b=>Math.hypot(px-b.x,py-b.y)));
    if(dist>best){best=dist;x=px;y=py}
    if(best>2.35*r)break;
   }
   const a=Math.floor(Math.random()*4)*Math.PI/2+.32+Math.random()*.92;
   const speed=.9+.55*Math.random();
   bodies.push({el,x,y,vx:Math.cos(a)*speed,vy:Math.sin(a)*speed,phase:Math.random()*6.28});
  }
  for(let k=0;k<20;k++)resolve();
  paint();sync();
 }
 function tick(now){
  const dt=Math.min(.04,(now-last)/1000);last=now;clock+=dt;
  const travel=dt*r*(1+.1*Math.floor(state.score/20));
  for(const b of bodies){
   const turn=dt*.39*Math.sin(clock*1.4+b.phase);
   const angle=Math.atan2(b.vy,b.vx)+turn;
   const speed=Math.max(.85,Math.min(1.6,Math.hypot(b.vx,b.vy)));
   b.vx=speed*Math.cos(angle);b.vy=speed*Math.sin(angle);
   b.x+=b.vx*travel;b.y+=b.vy*travel;
  }
  resolve();resolve();paint();
  raf=requestAnimationFrame(tick);
 }
 function sync(){
  cancelAnimationFrame(raf);
  if(!state||state.end||held!==null||play.hidden||document.hidden||!overlay.hidden||
     reduced.matches||play.matches('.survey,.crossing')||field.querySelector(':focus-visible'))return;
  last=performance.now();raf=requestAnimationFrame(tick);
 }
 function reset(){cancelAnimationFrame(raf);bodies=[];held=null}
 field.addEventListener('pointerdown',e=>{
  if(!e.isPrimary)return;
  held=e.pointerId;sync();
  e.target.closest('.bubble')?.setPointerCapture(held);
 });
 for(const event of ['pointerup','pointercancel','blur'])window.addEventListener(event,e=>{
  if(e.pointerId===held||event==='blur'){held=null;sync()}
 });
 for(const event of ['focusin','focusout'])field.addEventListener(event,()=>queueMicrotask(sync));
 document.addEventListener('visibilitychange',sync);
 reduced.addEventListener('change',sync);
 const changes=new MutationObserver(sync);
 for(const el of [overlay,play])changes.observe(el,{attributes:true,attributeFilter:['class','hidden']});
 new ResizeObserver(layout).observe(field);
 return {reset,layout,remove(el){bodies=bodies.filter(b=>b.el!==el);el.remove();sync()}};
})();
