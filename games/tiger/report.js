const film=$('#film');
// 在每次结算时确定树冠起点和风向，逐帧只计算位置。
function forestFlight(){
 const rand=(lo,hi)=>lo+Math.random()*(hi-lo);
 const birds=[],leaves=[];
 for(const [x,y,start,count] of [[.24,.37,2.46,4],[.72,.35,2.61,5],[.38,.4,2.82,3]]){
  for(let j=0;j<count;j++)birds.push({
   x:x+rand(-.043,.043),y:y+rand(-.03,.03),start:start+rand(0,.31),
   dx:(x<.5?1:-1)*rand(.045,.185),rise:rand(.17,.31),bank:rand(-.075,.075),
   phase:rand(0,6.28),beat:rand(20,31),size:rand(.006,.013)
  })
 }
 for(let i=0;i<40;i++){
  const high=i%3===0;
  leaves.push({x:high?(i%2?rand(.23,.43):rand(.61,.93)):(i%2?rand(.015,.17):rand(.85,.99)),
   y:high?rand(.002,.065):rand(.045,.35),start:i<12?rand(-2.7,0):rand(0,3.9),
   drift:rand(-.062,.062),phase:rand(0,6.28),speed:rand(.115,.245),spin:rand(-3,3),
   sway:rand(2,4.7),size:rand(.006,.018),color:['#94331c','#c9471b','#ec9525','#aa4a16','#e6aa39'][i%5]})
 }
 return (g,w,h,t)=>{
  const unit=Math.min(w,h);
  for(const b of birds){
   const a=t-b.start;if(a<=0)continue;
   const beat=b.phase+b.beat*(a+.11*(1-Math.exp(-5*a)));
   const lift=b.rise*(a+.14*(1-Math.exp(-6*a)));
   const x=b.x+b.dx*a+b.bank*a*a*.5;
   const size=unit*b.size/(1+a*.42);
   g.save();g.translate(w*x,h*(b.y-lift+.002*Math.sin(beat)));
   g.scale(size,size);g.rotate(b.bank*4+.13*Math.sin(4*a+b.phase));
   g.globalAlpha=.9*clamp(a*9)*clamp((b.y-lift)*12);
   g.fillStyle='#3c2a21';
   g.beginPath();g.ellipse(0,0,.16,.36,0,0,tau);g.fill();
   for(const dir of [-1,1]){
    const wing=Math.sin(beat+dir*.09);
    g.save();g.scale(dir,1);g.beginPath();g.moveTo(0,-.12);
    g.quadraticCurveTo(.56,-.47+wing*.47,1.13-.22*wing*wing,.87*wing);
    g.quadraticCurveTo(.55,wing*.52,.04,.18);g.fill();g.restore()
   }
   g.restore()
  }
  for(const l of leaves){
   const a=t-l.start;if(a<0)continue;
   const angle=l.phase+a*l.sway;
   const fall=a-.3*(1-Math.exp(-a/.3));
   const y=l.y+l.speed*fall+.007*(Math.sin(angle*2)-Math.sin(l.phase*2))*clamp(a*3);
   if(y>1.03)continue;
   const x=l.x+l.drift*fall+.027*(Math.sin(angle)-Math.sin(l.phase));
   g.save();g.translate(x*w,y*h);g.globalAlpha=.87*clamp(a*6);
   g.rotate(l.phase+l.spin*a+.63*Math.sin(angle));
   g.scale(.24+.76*Math.abs(Math.cos(angle*.84)),1);
   leaf(g,0,0,l.size*unit,l.color,0);g.restore()
  }
 }
}
function cinema(){
 const forest=forestFlight();
 const start=performance.now(),canvas=$('#film canvas');let id,finished=false;
 play.classList.add('finished');film.hidden=false;
 function finish(){
 if(finished)return;finished=true;cancelAnimationFrame(id);film.onclick=null;report(true);film.hidden=true
 }
 film.onclick=finish;
 function frame(now){
 if(finished)return;
 const t=(now-start)/1000,wFilm=canvas.clientWidth,hFilm=canvas.clientHeight;if(t>=4.34){finish();return landCoin(wFilm,hFilm)}
 const [g,w,h]=fit(canvas),r=Math.min(w*.23,h*.39),cx=w/2,cy=h*.5;

 const run=clamp(t/1.86),merge=clamp((t-3.33)/.94);
 forest(g,w,h,t);
 for(let j=0;j<2;j++)walkCat(g,j,t,w,h,r,run,merge);
 if(t>3.98){
 const p=clamp((t-3.98)/.36),radius=Math.min(w*.27,h*.35);
 g.save();g.globalAlpha=1-p;g.strokeStyle='#ffdf75';g.lineWidth=8;g.beginPath();g.arc(cx,cy,radius*2*p,0,tau);g.stroke();g.restore();

 badge(g,cx,cy,radius*(p+Math.sin(p*Math.PI)*.27),100)
 }
 id=requestAnimationFrame(frame)
 }
 if(matchMedia('(prefers-reduced-motion:reduce)').matches)finish();else id=requestAnimationFrame(frame)
}
const lesson='保护森林和猎物，再让分散的林地彼此相连，虎豹就有了更大的活动空间。';
function rank(n){return n>=95?'虎豹生态守护官':n>=80?'栖息地守护者':n>=60?'森林巡护员':'林海观察员'}
function stats(s){return [['守护值',s.score+'/100'],['巡护步数',s.step],['消除泡泡',s.counts.reduce((a,b)=>a+b,0)*3],['识别威胁',s.record[3]+' 项'],['获得行动卡',s.cards.size+'/6'],['解锁图鉴',s.found.size+'/12']]}
function album(back=closePanel){
 panel.className='book';const s=state;
 const list=[...new Set(s.waves.flat())].map(i=>'<section>'+icon(i)+'<b>'+names[i]+' × '+s.counts[i]+'</b><p>'+(s.found.has(i)?facts[i]:'三消后解锁')+'</p></section>').join('');
 dialog('守护手册 · '+s.found.size+'/12','<button id="returnBook">返回</button><div class="actions">'+cards.map(([i,n,msg],j)=>'<p><b>'+n+'</b>　'+(s.cards.has(j)?msg:'待获得')+'</p>').join('')+'</div><div class="entries">'+list+'</div>',[['返回',back]]);
 panel.className='book';$('#returnBook').onclick=back
}
function report(win){
 const s=state;
 if(!win){panel.className='retry';dialog('收集槽已满','<div class="retry-land landview '+(s.half?'linked':'')+'"></div><p>'+rank(s.score)+' · 守护值 '+s.score+'/100</p><p>优先收齐槽里已有的同类，再开启新组合。</p>',[['再玩一次',brief],['守护手册',()=>album(()=>report(false))],['返回封面',exit]]);return}
 panel.className='report';
 const info=stats(s).map(([n,v],i)=>'<span>'+metric(i)+'<strong>'+n+'<b>'+v+'</b></strong></span>').join('');
 const seals=cards.map(([i,n],j)=>'<button data-seal="'+j+'" '+(s.cards.has(j)?'':'disabled')+'>'+actionIcon(i)+n+'</button>').join('');
 dialog('巡护报告','<div class="sheet"><div class="honor"><canvas width="480" height="480"></canvas><strong>'+rank(s.score)+'</strong><p>东北虎豹国家公园</p></div><div><div class="stats">'+info+'</div><div class="seals">'+seals+'</div><p id="explain">轻触行动卡，回顾保护措施</p><div class="compare"><button>修复前 · 林地分隔</button><button>修复后 · 廊道连通</button></div></div></div><p class="lesson">'+lesson+'</p>',[['再玩一次',brief],['守护手册',()=>album(()=>report(true))],['返回封面',exit],['保存守护报告',save]]);
 panel.querySelectorAll('.compare button').forEach((el,i)=>el.onclick=()=>inspectForest(i,panel.scrollTop));
 badge($('.honor canvas').getContext('2d'),240,240,230,s.score);
 for(const b of panel.querySelectorAll('[data-seal]'))b.onclick=()=>$('#explain').textContent=cards[b.dataset.seal][2]
}
function save(){
 const c=document.createElement('canvas');c.width=1080;c.height=1530;
 const g=c.getContext('2d'),s=state,ink='#3d301c';
 g.fillStyle='#fff1ce';g.fillRect(0,0,1080,1530);
 for(let j=0;j<36000;j++)dot(g,Math.random()*1080,Math.random()*1530,1,'#ab7f3c13');
 g.strokeStyle='#ac7432';g.lineWidth=5;g.strokeRect(30,30,1020,1470);g.strokeRect(40,40,1000,1450);
 word(g,'东北虎豹国家公园守护报告',540,122,52,ink);badge(g,540,375,220,s.score);
 word(g,rank(s.score),540,670,56,'#963d18');word(g,'东北红豆杉林海  ·  虎豹共生，林海相连',540,735,38,ink);
 stats(s).forEach(([n,v],j)=>word(g,n+' '+v,235+305*(j%3),835+75*Math.floor(j/3),33,ink));
 cards.forEach(([,n],j)=>{const x=235+j%3*305,y=1020+105*Math.floor(j/3);g.strokeStyle=s.cards.has(j)?'#a5441c':'#b8b19e';g.strokeRect(x-136,y-50,272,80);word(g,n,x,y,32,g.strokeStyle)});
 word(g,'林地分隔   →   森林恢复   →   廊道连通',540,1260,38,'#314933');
 word(g,lesson.split('，虎豹')[0]+'，',540,1360,35,ink);word(g,'虎豹'+lesson.split('，虎豹')[1],540,1420,35,ink);
 const a=document.createElement('a');a.download='东北红豆杉林海-虎豹守护报告.png';a.href=c.toDataURL();a.click();
 panel.className='book';dialog('保存守护报告','<p>如未自动下载，可长按图片保存。</p><img alt="守护报告" style="width:75%;user-select:auto" src="'+a.href+'">',[['返回报告',()=>report(true)]])
}
function inspectForest(i,scroll){
 panel.className='report';
 dialog(i?'修复后 · 廊道连通':'修复前 · 林地分隔','<div class="landview '+(i?'linked':'')+'"></div><p>'+(i?'桥面的植被连接公路两侧的森林，动物从上方通过，车辆在桥下行驶。图为上跨式动物通道示意。':'公路把森林隔开。虎豹寻找猎物和配偶时，可能要绕行或穿越车流。')+'</p>',[[i?'查看修复前':'查看修复后',()=>inspectForest(1-i,scroll)],['返回报告',()=>{report(true);panel.scrollTop=scroll}]])
}
function metric(i){
 const shapes=[
 '<path d="M16 3L28 8Q29 23 16 29Q3 23 4 8Z"/><path d="M10 17L14 21L22 12"/>',
 '<path d="M6 15Q1 2 10 3Q16 4 13 15ZM7 19H13V23H8ZM20 21Q17 8 24 9Q31 10 26 22ZM20 25H25V29H20Z"/>',
 '<circle cx="11" cy="19" r="8"/><circle cx="21" cy="9" r="6"/><circle cx="25" cy="23" r="4"/><path d="M7 18L9 16"/>',
 '<path d="M16 3L30 27H2ZM16 12V18M16 21V23"/>',
 '<path d="M3 7L18 3L19 6M4 8L7 26M10 9H28V29H10ZM14 19L18 23L24 15"/>',
 '<path d="M16 8Q9 4 2 6V25Q9 23 16 27Q23 23 30 25V6Q23 4 16 8V27M6 12L12 13M20 13L26 12M6 17L12 18M20 18L26 17"/>'];
 return '<svg aria-hidden="true" viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linejoin="round" stroke-linecap="round">'+shapes[i]+'</svg>'
}
