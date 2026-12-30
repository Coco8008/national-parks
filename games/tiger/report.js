const film=$('#film');
const scenePhoto=film.querySelector('img');
const mist=scenePhoto.cloneNode();
mist.className='mist';mist.alt='';film.prepend(mist);
const walk=film.querySelector('video');
const stillMode=matchMedia('(prefers-reduced-motion:reduce)');
// Start buffering during the game. The still and report remain usable offline.
$('#start').addEventListener('click',()=>{
 if(!stillMode.matches && !walk.readyState)walk.preload='auto'
});
function cinema(){
 play.classList.remove('crossing','building');
 $('#life').replaceChildren();
 play.classList.add('finished');
 film.hidden=false;
 const run=state;
 let timer;
 function settle(hold=false){
  if(state!==run || film.hidden)return;
  clearTimeout(timer);
  walk.onplaying=walk.onwaiting=walk.onended=walk.onerror=null;
  walk.pause();
  walk.classList.toggle('show-frame',hold);
  film.classList.remove('running')
 }
 film.onclick=()=>{
  settle();
  film.onclick=null;
  film.hidden=true;
  report(true)
 };
 if(document.activeElement!==document.body)film.focus({preventScroll:true});
 if(stillMode.matches || !walk.canPlayType('video/mp4'))return;
 // Keep the last frame to avoid a jump in the paws when the title returns.
 const guard=()=>{clearTimeout(timer);timer=setTimeout(()=>settle(),3500)};
 walk.onwaiting=guard;
 walk.onplaying=()=>{
  clearTimeout(timer);
  walk.classList.add('show-frame');
  film.classList.add('running')
 };
 walk.onended=()=>settle(true);
 walk.onerror=()=>settle();
 walk.muted=true;
 walk.currentTime=0;
 guard();
 walk.play().catch(()=>settle())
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
 dialog('东北虎豹国家公园守护报告','<div class="sheet"><div class="honor"><canvas width="480" height="480"></canvas><b>东北红豆杉林海 · 虎豹守护报告</b><p>虎豹共生，林海相连</p><strong>'+rank(s.score)+'</strong></div><div><div class="stats">'+info+'</div><div class="seals">'+seals+'</div><p id="explain">轻触行动卡，回顾保护措施</p><div class="compare"><button>修复前 · 林地分隔</button><button>修复后 · 廊道连通</button></div></div></div><p class="lesson">'+lesson+'</p>',[['再玩一次',brief],['守护手册',()=>album(()=>report(true))],['返回封面',exit],['保存守护报告',save]]);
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
