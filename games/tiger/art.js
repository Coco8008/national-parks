const tau=2*Math.PI,clamp=x=>Math.max(0,Math.min(1,x)),cats=document.createElement('canvas'),sheet=new Image();
function dot(g,x,y,r,c){g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,tau);g.fill()}
function path(g,d,c){g.fillStyle=c;g.fill(new Path2D(d))}
function word(g,t,x,y,n,c){g.fillStyle=c;g.textAlign='center';g.font='bold '+n+'px Georgia,SimSun,serif';g.fillText(t,x,y)}
function leaf(g,x,y,n,c,a){
 g.save();g.translate(x,y);g.rotate(a);g.scale(n/20,n/20);
 path(g,'M0 -21L5 -8L11 -12L9 -4L19 -7L16 0L21 3L6 10L10 14L1 12L0 21L-1 12L-12 15L-7 9L-20 2L-14 -1L-17 -8L-7 -4L-10 -13L-4 -8Z',c);
 path(g,'M0 -18L1 9L-1 12Z','#fff7be88');g.restore()
}
function paw(g,x,y,r,c){
 g.save();g.translate(x,y);g.scale(r/10,r/10);
 dot(g,0,3,5,c);for(let j=0;j<4;j++)dot(g,j*5-7.5,j===1||j===2?-5:-2,2.2,c);g.restore()
}
function fit(canvas){
 const w=canvas.clientWidth,h=canvas.clientHeight,d=Math.min(2,devicePixelRatio);
 if(canvas.width!==Math.round(w*d)||canvas.height!==Math.round(h*d)){canvas.width=w*d;canvas.height=h*d}
 const g=canvas.getContext('2d');g.setTransform(d,0,0,d,0,0);g.clearRect(0,0,w,h);return [g,w,h]
}
// 把绿幕帧转为本地透明精灵，离线打开也能导出徽章。
sheet.onload=()=>{
 cats.width=1536;cats.height=1024;const g=cats.getContext('2d');g.drawImage(sheet,0,0,1536,1024);
 const img=g.getImageData(0,0,1536,1024),d=img.data;
 for(let i=0;i<d.length;i+=4){const diff=d[i+1]-Math.max(d[i],d[i+2]);if(diff>6){d[i+3]=255*clamp(1-diff/110);d[i+1]=Math.max(d[i],d[i+2])}}
 g.putImageData(img,0,0);
};
sheet.src=catsSprite;
// 按界碑照片描绘。动画两面与报告共用矢量路径，离线导出不依赖外部图片。
const parkSymbol=new Path2D(`M348 196Q343 186 349 172L364 139L366 132L376 134Q389 131 395 140L405 144L403 153C393 147 387 165 399 163Q399 170 385 168C366 165 351 178 348 196Z
M394 159Q395 154 401 157Q407 160 408 146L443 158Q449 160 485 153L489 150L492 156Q498 157 499 165L503 172L497 178Q483 171 477 186C461 165 444 169 417 174Q398 178 390 172C401 175 407 165 401 160Z
M354 210C348 190 362 171 383 172C400 193 465 147 479 199Q481 205 481 214L417 212C409 212 413 205 417 206C430 209 427 187 410 194C395 199 406 222 390 223L319 223Q318 216 327 211L351 213Q374 215 379 192Q369 209 354 210Z
M333 189Q339 189 341 196L347 200L344 204Q332 201 333 189Z
M419 201C416 194 405 197 404 207Q402 223 418 225L482 227Q492 226 487 218L484 215L482 219L416 216C405 216 408 201 417 203Q421 204 419 201Z
M481 190Q498 210 512 220Q506 225 486 211Z`);
function parkLogo(g,x,y,width,color,outline){
 g.save();g.translate(x,y);g.scale(width/194,width/194);g.translate(-416,-180);
 if(outline){g.strokeStyle=outline;g.lineWidth=4;g.lineJoin='round';g.stroke(parkSymbol)}
 g.fillStyle=color;g.fill(parkSymbol);g.restore()
}
function badge(g,x,y,r,score){
 g.save();g.translate(x,y);g.scale(r/200,r/200);
 const gold='#cd9557';
 [ [200,'#552910'],[197,gold],[187,'#20392c'],[153,gold],[147,'#fff0c5'] ].forEach(([n,c])=>dot(g,0,0,n,c));
 for(let i=0;i<60;i++){g.rotate(tau/60);if(i%10===0)leaf(g,0,-170,15,i%20?'#e55a22':'#ffcb58',0);else path(g,'M0 -173Q6 -181 11 -181Q7 -174 0 -171M0 -172Q6 -161 12 -162Q6 -171 0 -173',i%2?'#abb966':'#e2bf6c')}
 g.save();g.beginPath();g.arc(0,0,146,0,tau);g.clip();
 dot(g,0,-60,64,'#ffb649');
 path(g,'M-150 0L-103 -55L-47 -17L0 -41L65 -13L102 -51L150 -9V150H-150Z','#a0a077');
 parkLogo(g,0,-54,201,'#143e32','#fff0c5');
 path(g,'M-154 42Q0 -13 154 42V152H-154Z','#244235');
 path(g,'M-146 97Q0 55 146 97V150H-146Z','#65804d');
 path(g,'M0 97Q-80 114 -8 123T-20 150H61Q80 132 10 119T0 97','#91d6cc');
 for(let j of [-1,1])leaf(g,j*105,53,20,'#e9722e',j*.5);
 word(g,String(score),0,76,typeof score==='number'?78:38,'#fff1b9');g.restore();g.restore()
}
const colors=['f79222 592712 fffbe3','ffd56a 20180d','bb7837 fff6dc','512f1f 9b8378','b87940 ffffee','483127 b77033','ad4217 ffab32','32562b b32d15','607731 c4d258 b48657','538747 b5c955 b78151','698947 b1c255 b88b57','805136 eed3a3','859947 224938','11849b a6e6fa','659335 b4cb54','857362 453733','ffc44d 51291a','37342e f5c74f','5c3921 ffffe6'];
let effects=[],raf=0;
function clearFx(){cancelAnimationFrame(raf);raf=0;effects=[];fit($('#fx'))}
function burst(i,index){
 const boxes=$('#slots').children,box=boxes[index+1].getBoundingClientRect(),base=$('#fx').getBoundingClientRect();
 effects.push({i,x:box.left+box.width/2-base.left,y:box.top+box.height/2-base.top,d:box.width,t:performance.now()});
 if(!raf)raf=requestAnimationFrame(paintFx)
}
function paintFx(now){
 const [g,w,h]=fit($('#fx'));
 effects=effects.filter(e=>now-e.t<850);
 for(const {i,x,y,d,t} of effects){
 const p=clamp((now-t)/850),palette=colors[i].split(' '),col=j=>'#'+palette[j%palette.length];
 g.save();g.translate(x,y);
 if(p<.23)for(let j=-1;j<=1;j++){
 const r=d*(.46+.12*Math.sin(14*p));
 g.save();g.translate(j*d*1.12,0);dot(g,0,0,r+2,'#ffdf7a');g.clip();
 const a=atlas.width/5; if(a)g.drawImage(atlas,i%5*a,Math.floor(i/5)*a,a,a,-r,-r,2*r,2*r);g.restore()
 }
 const u=clamp((p-.16)/.84);
 g.globalAlpha=1-u;
 for(let j=0;j<12;j++){
 const a=j*tau/12,X=Math.cos(a)*u*d*1.8,Y=(Math.sin(a)*1.25-2)*u*d+1.85*d*u*u;
 if(j%3===0)leaf(g,X,Y,5,col(j),a+u*5);else dot(g,X,Y,2+j%3,col(j))
 }
 const mark=i<7||i===11?paw:i===13?dot:leaf;mark(g,0,-d*u*2.6,10,col(0),u);
 g.translate(0,-d*.78-12);g.rotate(-.08+.035*Math.sin(p*65)*(1-p));
 const n=Math.max(12,Math.min(17,d*.31)),len=n*(stamp(i).length+1);
 if(p>.32&&p<.89){g.globalAlpha=clamp((.89-p)*6);g.fillStyle='#ffefc8';g.fillRect(-len/2,-n,len,n*1.55);g.strokeStyle='#a53115';g.strokeRect(-len/2,-n,len,n*1.55);word(g,stamp(i),0,n*.22,n,'#962911')}
 g.shadowBlur=4;g.shadowColor='#241500';word(g,names[i]+' ＋5',0,-n*(1.3+p),n,'#fff5c3');g.restore()
 }
 raf=effects.length?requestAnimationFrame(paintFx):0
}
const atlas=new Image();atlas.src='atlas.webp';
