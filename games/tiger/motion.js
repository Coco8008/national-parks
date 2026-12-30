const easeMotion=u=>u*u*(3-2*u);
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
