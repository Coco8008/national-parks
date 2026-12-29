'use strict';
const $=s=>document.querySelector(s), names='东北虎 东北豹 梅花鹿 野猪 马鹿 猞猁 欧亚红松鼠 东北红豆杉 紫椴 水曲柳 黄檗 原麝 蕨类 溪流 苔藓 岩石 生态廊道 红外相机 巡护员 非法猎套 栖息地破碎化 猎物减少 人为干扰 森林退化 人兽冲突'.split(' ');
const icon=i=>'<i role="img" aria-label="'+names[i]+'" title="'+names[i]+'" class="orb '+(i>=19?'danger':'')+'" style="--x:'+i%5*25+'%;--y:'+Math.floor(i/5)*25+'%"></i>';
const level={waves:[[0,1,2,7,11,17],[0,1,3,13,7,17],[2,3,4,16,18,1]],risks:[[0,1,2,3,4],[5]]};
const cards=[
[7,'栖息地保护','保护天然林和林下植被，让虎豹有地方藏身、觅食和繁殖。'],
[2,'食物链恢复','保护梅花鹿、野猪和马鹿的生存环境，维持森林食物链。'],
[16,'生态廊道建设','移除阻断动物通行的围栏，恢复植被，让虎豹能往来于不同林地。'],
[18,'反盗猎与巡护','巡护员借助红外相机、足迹调查和猎套排查守护山林。'],
[24,'人兽冲突防控','加固畜舍，建立预警系统，配合补偿和保险，减少居民损失。'],
['volunteer','公众参与','参加志愿观察，沿开放路线远距离记录野生动物，不追逐、不投喂。']];
// 行动卡的专属插画不占用物种图鉴或泡泡编号。
function actionIcon(id){
 return id==='volunteer'
  ? '<i role="img" aria-label="公众参与志愿者" title="公众参与志愿者" class="orb" style="background: url(guide.webp) center/cover no-repeat"></i>'
  : icon(id);
}
const quiz=[
['巡护时看见疑似非法猎套，怎么办？','自己带走研究','保持距离，记录位置并报告巡护员',1,'猎套可能误伤虎豹和梅花鹿。不要触碰或拆卸，安全时拍照记录，交给专业人员。',3],
['公路把森林一分为二，怎样帮助虎豹通行？','建设野生动物通道','沿路加高封闭围栏',0,'道路、农田和建筑可能阻断觅食与繁殖路线。规划道路时应保留生态廊道。',2],
['相机记录到的鹿越来越少，应该怎么做？','在路边集中投食','保护森林、制止盗猎并长期监测',1,'梅花鹿、野猪和马鹿是虎豹的重要猎物。长期监测有助于判断种群变化。',1],
['林间出现虎豹活动记录，怎样减少干扰？','限制夜游、噪声和灯光','开灯追踪拍照',0,'车辆、施工和频繁游览会让动物避开栖息地。请遵守分区管理规定。',5],
['林下植被受损，怎样恢复森林？','清空灌丛铺草坪','保护天然林，修复植被并防火',1,'不合理采伐、病虫害与火灾会削弱森林的隐蔽、供食和涵养水源能力。',0],
['居民担心虎豹接近畜舍，怎样减少损失？','加固畜舍并设置预警','让家畜夜间自由进入森林',0,'预警和加固畜舍能降低风险，补偿与保险能帮助受损家庭。',4]];
$('#neck').innerHTML=[1,2,7].map(icon).join('');
for(const [i,title,a,b] of [[0,'收集泡泡','轻触入槽','共七格'],[1,'同类三消','集齐三个','加 5 分'],[19,'红圈答题','答对加 5 分','不占槽位'],[16,'生态桥','达到 50 分','鹿群过桥'],[18,'完成巡护','集满 100 分','领取报告']])
 $('#notes').insertAdjacentHTML('beforeend','<div class="note"><div class="stamp"><div class="seal">'+icon(i)+'</div></div><p><b>'+title+'</b><small>'+a+'<br>'+b+'</small></p></div>');
const field=$('#field'),overlay=$('#overlay'),panel=$('article');
let state,audio=$('#bg');
const random=a=>a[Math.floor(Math.random()*a.length)];
function dialog(title,body,buttons){
 for(const el of play.children)if(el!==overlay)el.inert=true;
 overlay.hidden=false;panel.innerHTML='<h2 id="dialog-title">'+title+'</h2>'+body;
 for(const [text,act] of buttons){const b=document.createElement('button');b.innerHTML=text;b.onclick=act;panel.append(b)}
 panel.scrollTop=0;panel.querySelector('button')?.focus({preventScroll:true})
}
function closePanel(){for(const el of play.children)el.inert=false;overlay.hidden=true;panel.className=''}
function home(){closePanel();$('#play').hidden=true;$('#welcome').hidden=false;audio.pause();state=null}

const capacity=18;
function spawn(){
 // 每组三枚连续入库，补位时再打散，避免孤立的同类泡泡长期滞留。
 const groups=state.waves.flatMap(w=>{
  const pool=w.slice(),ids=[];
  while(pool.length){const id=pool.splice(Math.floor(Math.random()*pool.length),1)[0];ids.push(id,id,id)}
  return ids
 });
 // 第一枚随机，第二枚固定为人兽冲突。两题各计 5 分，答对后才解锁对应行动卡。
 groups.splice(18,0,19+random(level.risks[0]));
 groups.splice(38,0,19+random(level.risks[1]));
 state.reserve=groups;refill();render()
}
function refill(){
 const batch=state.reserve.splice(0,capacity-field.children.length);
 while(batch.length)add(batch.splice(Math.floor(Math.random()*batch.length),1)[0]);
 drift.layout()
}
function add(i){
 const b=document.createElement('button');b.className='bubble';b.dataset.id=i;b.setAttribute('aria-label',names[i]);b.innerHTML=icon(i);b.onclick=()=>{if(overlay.hidden&&state&&!state.end&&!play.matches('.survey,.crossing'))i>=19?ask(i-19,b):take(i,b)};field.append(b)
}

const facts=['虎身上的条纹有助于它隐蔽在林间。','东北豹身上的玫瑰斑纹可用于辨认个体。','梅花鹿是虎豹的重要猎物。','野猪常用鼻子翻动土壤觅食。','成年雄性马鹿的角通常有多个分枝。','猞猁耳尖有黑色毛簇，尾巴短而粗。','欧亚红松鼠用蓬松的长尾帮助保持平衡。','东北红豆杉的种子外有红色杯状假种皮。','紫椴开花时会吸引访花昆虫。','水曲柳的翅果可以随风传播。','黄檗的果实能为鸟类提供食物。','原麝没有角，成年雄麝有长长的上犬齿。','蕨类植物通过孢子繁殖。','林间溪流为动物提供饮水。','苔藓能留住林下的水分。','岩缝为小动物提供庇护。','生态廊道把分散的栖息地连接起来。','红外相机能记录动物经过的时刻。','巡护员通过足迹和相机了解动物活动。'];
const stamp=i=>i===11?'林下物种记录':['虎豹监测','食物链调查','林下物种记录','栖息地修复','水源与湿地保护','栖息地连通','红外监测','森林巡护'][[1,4,6,12,14,16,17,18].findIndex(n=>i<=n)];
const play=$('#play'),notice=$('#notice');
function resetView(){
 drift.reset();$('#life').replaceChildren();$('#cross').hidden=true;play.classList.remove('crossing','restored');
 play.classList.remove('finished','intro','survey');panel.className='';closePanel();
 clearTimeout(window.tipTimer);notice.replaceChildren();clearFx()
}
function brief(){
 resetView();$('#welcome').hidden=true;play.hidden=false;
 const waves=level.waves.map(a=>a.slice());
 waves[1][4]=random([8,9,10,12,14,15]);waves[2][2]=random([4,5,6]);waves[2][5]=random([2,3]);
 state={waves,score:0,slots:[],step:0,half:false,found:new Set(),counts:Array(19).fill(0),cards:new Set(),record:[0,0,0,0],end:false,tips:[]};
 field.replaceChildren();forest(false);spawn();
 if(!matchMedia('(prefers-reduced-motion:reduce)').matches)play.classList.add('survey');
 const round=state;setTimeout(()=>{if(state===round)play.classList.remove('survey')},1850)
}
function rules(){
 resetView();$('#welcome').hidden=true;play.hidden=false;play.classList.add('intro');
 dialog('玩法手记','<p>东北红豆杉林海　·　东北虎豹国家公园</p><p>轻触泡泡放入七格收集槽，三个同类自动消除。按住可以暂停漂浮。<br>优先收齐已有的同类，七格占满仍未消除就会结束。</p><p>每组三消得 5 分，点击红圈答题，每题答对得 5 分。<br>50 分时鹿群走上生态桥。消除 18 组泡泡、答对 2 题，满 100 分完成巡护。</p>',[['开始游戏',brief],['返回封面',exit]])
}
function exit(){resetView();home();$('#start').focus({preventScroll:true})}
function tip(html,priority=false){
 const s=state;
 if(priority){clearTimeout(window.tipTimer);notice.replaceChildren();s.tips.unshift(html)}
 else s.tips=[html];
 function show(){
 if(state!==s||s.end||!s.tips.length||notice.firstChild)return;
 notice.innerHTML='<div>'+s.tips.shift()+'</div>';
 window.tipTimer=setTimeout(()=>{notice.replaceChildren();show()},2000)
 }
 show()
}
function take(i,b){
 const s=state;s.story=i;s.step++;s.slots.push(i);s.slots.sort((a,b)=>a-b);b.getAnimations().forEach(a=>a.cancel());drift.remove(b);
 if(s.slots.filter(n=>n===i).length===3){
 const index=s.slots.indexOf(i);s.slots=s.slots.filter(n=>n!==i);
 s.score+=5;s.counts[i]++;s.found.add(i);
 if(i<2)s.record[0]=Number(s.found.has(0))+Number(s.found.has(1));else if(i<=4)s.record[1]++;else if(i>=7&&i<=15&&i!==11)s.record[2]++;
 s.cards.add(i<2||i===11?5:i<=4?1:i===16?2:i>=17?3:0);
 burst(i,index);
 if(s.counts[i]===1)tip('<b>'+names[i]+' · '+stamp(i)+'　图鉴 '+s.found.size+'/12</b><br>'+facts[i])
 }
 if(s.slots.length===7){s.end=true;clearFx();render();report(false);return}
 advance()
}
function ask(n,b){state.story=19+n;showStory(state);
 const q=quiz[n];
 panel.className='question';dialog(names[n+19],icon(n+19)+'<p>'+q[0]+'</p>',[0,1].map(k=>[q[k+1],()=>{
 if(k!==q[3]){dialog('再想一想','<p>'+q[4]+'</p>',[['重新选择',()=>ask(n,b)]]);return}
 state.record[3]++;state.cards.add(q[5]);state.score+=5;state.step++;drift.remove(b);closePanel();
 tip('答对了 · '+cards[q[5]][1]+' ＋5',true);advance()
 }]))
}
function advance(){
 const s=state;play.classList.remove("survey");render();
 if(!s.half&&s.score>=50){
 s.half=true;clearFx();clearTimeout(window.tipTimer);notice.replaceChildren();s.tips=[];forest(true)
 }
 if(s.score===100){s.end=true;notice.replaceChildren();clearFx();cinema();return}
 if(field.children.length<capacity/2&&s.reserve.length){refill();patrolPanels(s)}
}
function render(){
 const s=state;
 $('#score').textContent=s.score;$('#track').style.setProperty('--progress',s.score+'%');
 $('#slots').innerHTML=Array.from({length:7},(_,j)=>'<span>'+(s.slots[j]!=null?icon(s.slots[j]):'')+'</span>').join('');
 patrolPanels(s)

}

$('#start').onclick=brief;$('#notes').onclick=rules;
function pause(){
 if(!state||state.end||play.classList.contains('crossing'))return;
 panel.className='';
 dialog('巡护暂停','<p>三个相同的泡泡自动消除。答对红圈题不占槽位。</p>',[
  ['继续游戏',closePanel],['巡护清单',()=>missionBook(pause)],['森林关系',()=>readStory(pause)],
  ['查看生态桥',viewLand],['守护手册',()=>album(pause)],
  [!audio.src?'选择本地音乐':audio.paused?'播放音乐':'暂停音乐',toggleAudio],
  ['重新开始',brief],['返回封面',exit]]);
}
$('#pause').onclick=pause;
document.addEventListener('keydown',e=>{
 if(e.key!=='Escape'||play.hidden)return;
 if(!$('#cross').hidden)$('#cross').click();
 else if(!$('#film').hidden)$('#film').click();
 else if(play.classList.contains('intro'))exit();
 else if(overlay.hidden)pause();
 else if($('#dialog-title').textContent==='巡护暂停')closePanel();
});
function toggleAudio(){
 if(!audio.src)$('#pick').click();
 else if(audio.paused)audio.play().then(pause);
 else {audio.pause();pause()}
}
$('#pick').onchange=e=>{
 const f=e.target.files[0];if(!f)return;
 audio.src=URL.createObjectURL(f);audio.play().then(pause).catch(()=>URL.revokeObjectURL(audio.src));
};
function forest(on){
 play.classList.toggle('restored',on);
 $('#life').replaceChildren();if(on)startHerd(state)
}

$('#backHome').onclick=()=>{
 if(!state||state.end)return;
 if(!state.step)return exit();
 dialog('返回封面？','<p>本局已经获得 '+state.score+' 分，返回后将结束本局。</p>',[['继续守护',closePanel],['返回封面',exit]])
};

function viewLand(){
 const connected=state.half;
 dialog(connected?'林间通道已连通':'野生动物廊道示意','<div class="landview '+(connected?'linked':'')+'"></div><p>'+(connected?'动物沿有植被的桥面从一片森林走到另一片，车辆从桥下通行。图为上跨式动物通道示意。':'公路隔开两片森林。本局守护值达到 50 分时，生态桥连通两侧的林地。')+'</p>',[['返回暂停',pause],['继续守护',closePanel]])
}
