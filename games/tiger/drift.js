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
 // 交叠按直径计算。第三段取消相互碰撞，DOM 后绘制的球优先响应。
 function resolve(passes=25){
  bodies.forEach(constrain);
  const phase=reduced.matches?0:state.phase;
  if(phase===2)return;
  const limit=2*r*(phase===1?.55:1)+.12;
  for(let pass=0;pass<passes;pass++){
   let moved=false;
   for(let i=1;i<bodies.length;i++){
    const a=bodies[i];
    for(let j=0;j<i;j++){
     const b=bodies[j],dx=b.x-a.x,dy=b.y-a.y;
     if(dx*dx+dy*dy>=(limit-.02)**2)continue;
     const d=Math.hypot(dx,dy),nx=d?dx/d:1,ny=d?dy/d:0,push=(limit-d)/2;
     a.x-=nx*push;a.y-=ny*push;b.x+=nx*push;b.y+=ny*push;
     constrain(a);constrain(b);moved=true;
     const impulse=(a.vx-b.vx)*nx+(a.vy-b.vy)*ny;
     if(impulse>0){
      a.vx-=impulse*nx;a.vy-=impulse*ny;b.vx+=impulse*nx;b.vy+=impulse*ny;
     }
    }
   }
   if(!moved)break;
  }
 }
 function paint(){
  for(const b of bodies)b.el.style.transform='translate3d('+(b.x-r)+'px,'+(b.y-r)+'px,0)';
 }
 function layout(){
  const w=field.clientWidth,h=field.clientHeight;
  if(!w||!h||!state)return;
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
  // 减少动态效果时，手动排出两排上层和两排下层，桥面留空。
  if(reduced.matches && play.classList.contains('crossing')){
   const cols=Math.ceil(bodies.length/2);
   const rows=Math.min(2,Math.max(1,Math.ceil(cols/(width/(2*r)))));
   const count=Math.ceil(cols/rows);
   r=Math.min(r,width/count*.48,height*.17/rows);
   field.style.setProperty('--size',2*r+'px');
   bodies.forEach((b,i)=>{
    b.x=(i%count+.5)*width/count;
    const row=Math.floor(i/count);
    b.y=row<rows?(row+.5)*r*2.05:height-(row-rows+.5)*r*2.05
   })
  }
  resolve(90);
  paint();sync();
 }
 function tick(now){
  const dt=Math.min(.04,(now-last)/1000);last=now;clock+=dt;
  const clear=state.clearance||0;
  const travel=dt*r*([.82,1.47,2.13][state.phase]+.011*(state.score-35*state.phase))*(1-.48*clear);
  for(const b of bodies){
   const turn=dt*.39*Math.sin(clock*1.4+b.phase);
   const angle=Math.atan2(b.vy,b.vx)+turn;
   const speed=Math.max(.85,Math.min(1.6,Math.hypot(b.vx,b.vy)));
   b.vx=speed*Math.cos(angle);b.vy=speed*Math.sin(angle);
   b.x+=b.vx*travel;b.y+=b.vy*travel;
   if(clear){
    // 将中间桥面让给鹿群，避开手指已按住的泡泡。
    const dx=b.x-width*.5,dy=b.y-height*.505;
    const horizontal=width*.43+r-Math.abs(dx),vertical=height*.149+r-Math.abs(dy);
    if(horizontal>0&&vertical>0){
     const k=Math.min(1,dt*clear*9);
     if(horizontal<vertical)b.x+=Math.sign(dx||1)*horizontal*k;
     else b.y+=Math.sign(dy||1)*vertical*k;
    }
   }
  }
  // 同向靠近时温和地错开速度，避免前面的图标长时间挡住后面一个。
  if(state.phase===2){
   for(let i=1;i<bodies.length;i++)for(let j=0;j<i;j++){
    const a=bodies[i],b=bodies[j];
    if(Math.hypot(a.x-b.x,a.y-b.y)<r*.85 && Math.hypot(a.vx-b.vx,a.vy-b.vy)<.85){
     const t=dt*4,cs=Math.cos(t),sn=Math.sin(t);
     [a.vx,a.vy]=[a.vx*cs-a.vy*sn,a.vx*sn+a.vy*cs]
    }
   }
  }
  resolve();paint();
  raf=requestAnimationFrame(tick);
 }
 function sync(){
  cancelAnimationFrame(raf);
  if(!state||state.end||held!==null||play.hidden||document.hidden||!overlay.hidden||
     reduced.matches||play.matches('.survey')||field.querySelector(':focus-visible'))return;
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
 reduced.addEventListener('change',layout);
 const changes=new MutationObserver(sync);
 for(const el of [overlay,play])changes.observe(el,{attributes:true,attributeFilter:['class','hidden']});
 new ResizeObserver(layout).observe(field);
 return {reset,layout,remove(el){bodies=bodies.filter(b=>b.el!==el);el.remove();sync()}};
})();
