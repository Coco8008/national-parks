const easeMotion=u=>u*u*(3-2*u);
function walkCat(g,j,t,w,h,r,run,merge){
 const dir=j?-1:1,size=r*(j?.8:1),scale=size/512;

 // 用原画轮廓分离前后肢。以肩、髋为支点，支撑期按实际位移反算落掌点。
 const approach=1-Math.pow(1-run,1.22),distance=w*.515*approach+merge*r*.45;
 const nose=w/2-dir*(w*.548-distance);
 const base=j?233:242,src=j?768:256;
 const motion=Math.min(1,Math.max(0,(1.86-t)*4,(t-3.33)*6));
 const stride=j?164:174,phase=distance/scale/stride+.32*j;
 const lift=motion*2*Math.cos(phase*tau*2);
 const ground=h*.829;
 g.save();g.globalAlpha=1-clamp((t-3.96)/.32);g.translate(nose,ground);g.scale(dir*scale,scale);g.translate(-478,-base);
 g.fillStyle='#30140859';g.beginPath();g.ellipse(245,base,163,8,0,0,tau);g.fill();
 function cut(d){
 g.save();g.clip(new Path2D(d));g.drawImage(cats,0,src,512,256,0,0,512,256);g.restore()
 }
 function leg(rear,far,offset){
 const p=(phase+1-offset)%1,q=clamp((p-.58)/.42),up=Math.sin(Math.PI*q)*motion;
 const dx=(.29-p+easeMotion(q))*stride*motion;
 const x=rear?166:339,y=rear?108:101;
 const foot=rear?(j?143:130):343;
 const pivot=base-17,reach=pivot-y;
 const tx=foot+dx,ty=pivot-22*up;
 // 远侧腿先画，近侧腿压住腹部接缝，脚掌保持水平。
 g.save();if(far){g.translate(rear?31:20,-4);g.filter='brightness(.72)'}
 const outline=rear?(j?'M156 72 Q207 62 212 123 L179 160 L146 189 L148 215 Q167 220 165 231 L169 246 H112 L123 173 Z':'M142 58 Q201 52 208 126 Q166 161 138 193 L139 222 Q159 225 156 249 H104 L107 164 Z'):
 (j?'M319 89 Q346 51 375 110 Q350 145 350 170 L348 214 Q364 218 361 235 V248 H303 L318 161 Z':'M307 75 Q344 46 380 102 L358 160 L349 219 Q365 230 364 245 V254 H303 L308 157 Z');
 g.save();g.translate(x,y+lift);
 const angle=Math.atan2(foot-x,reach)-Math.atan2(tx-x,ty-y-lift);
 g.rotate(angle);g.scale(1,Math.hypot(tx-x,ty-y-lift)/Math.hypot(foot-x,reach));
 g.translate(-x,-y);g.beginPath();g.rect(0,far?y-4:0,512,pivot+2-(far?y-4:0));g.clip();cut(outline);g.restore();
 if(up<.45){g.save();g.fillStyle="#2716077a";g.beginPath();g.ellipse(tx+6,base,26,5,0,0,tau);g.fill();g.restore()}g.translate(tx,ty);g.rotate(up*(rear?.38:.24));g.translate(-foot,-pivot);
 g.beginPath();g.rect(0,pivot-3,512,27);g.clip();cut(outline);g.restore()
 }
 if(motion>0){
 leg(true,true,.5);leg(false,true,.72);
 g.save();g.translate(0,lift);
 cut(j?'M0 0H512V145H371L325 158L308 151Q245 166 201 132L143 153L135 120L105 174L96 207H0Z':'M0 0H512V134H376L346 155Q255 168 199 139L135 161L117 117L98 173L91 222H0Z');
 g.restore();leg(true,false,0);leg(false,false,.22)
 }else{
 // 两只动物共享抬头、张口、合口时刻。
 const u=t-2.08,pose=u<0||u>.99?0:u<.19||u>.76?1:2;
 g.shadowColor='#381a0b88';g.shadowBlur=6;g.shadowOffsetY=3;
 g.drawImage(cats,pose*512,src,512,256,0,0,512,256);
 }
 g.restore()
}
// 用实际报告徽章的位置作为目标。每帧重新读取以兼容旋转屏幕。
function landCoin(w,h){
 const dest=$('.honor canvas'),layer=document.createElement('canvas');
 layer.id='arrival';document.body.append(layer);dest.style.visibility='hidden';
 const origin=play.getBoundingClientRect(),start=performance.now();
 const x0=origin.left+origin.width/2,y0=origin.top+origin.height*(matchMedia('(max-aspect-ratio:5/4)').matches?.40:.5);
 const face=document.createElement('canvas');face.width=face.height=480;badge(face.getContext('2d'),240,240,230,100);
 const reverse=document.createElement('canvas');reverse.width=reverse.height=480;
 const b=reverse.getContext('2d');dot(b,240,240,230,'#b97c35');dot(b,240,240,219,'#264437');
 dot(b,240,240,202,'#dbb164');dot(b,240,240,195,'#244333');parkLogo(b,240,210,298,'#ffdb8a');word(b,'林 海 守 护',240,355,40,'#ffeabe');
 let id;
 function end(){cancelAnimationFrame(id);dest.style.visibility='';layer.remove()}
 layer.onclick=end;
 function draw(now){
 const p=clamp((now-start)/1330);if(p>=1||!dest.isConnected)return end();
 const [g]=fit(layer),to=dest.getBoundingClientRect(),s=easeMotion(clamp((p-.38)/.62));
 const x=x0+(to.left+to.width/2-x0)*s,y=y0+(to.top+to.height/2-y0)*s-27*Math.sin(p*Math.PI);
 const d=Math.min(w*.54,h*.70)*480/230/2*(1-s)+to.width*s;
 const a=easeMotion(clamp(p/.88))*tau,c=Math.cos(a),edge=d*.065*Math.abs(Math.sin(a));
 g.translate(x,y);g.rotate(-.08*Math.sin(p*tau));
 const gold=g.createLinearGradient(0,-d/2,0,d/2);
 ['#84531e','#ffea9b','#b26c24','#ffcd69','#764113'].forEach((v,k)=>gold.addColorStop(k/4,v));
 g.fillStyle=gold;
 for(let n=0;n<=edge;n+=1){g.beginPath();g.ellipse(n-edge/2,0,Math.max(1,d*.479*Math.abs(c)),d*.479,0,0,tau);g.fill()}
 const width=Math.max(.2,d*Math.abs(c));
 g.drawImage(c>=0?face:reverse,-width/2+edge/2*Math.sign(Math.sin(a)*c),-d/2,width,d);
 id=requestAnimationFrame(draw)
 }
 draw(start)
}
