(() => {
'use strict';
const $ = s => document.querySelector(s);
const hall=$('.hall'), work=$('#work'), detail=$('#detail'), content=$('#content'), viewer=$('#viewer');
const base='tiger/media/';
const asset=file=>file.startsWith('album/')
  ? 'assets/research-photos/tiger/'+file.slice(6).replace(/\.jpg$/i,'.webp')
  : base+(window.tigerMedia[file]||file);
const items=[
  ['打开，遇见森林精灵','跟着讲解员认识东北虎和东北豹，看看反盗猎模型。','东北虎','把看不见的虎豹讲给公众听'],
  ['虎豹与家园','从一颗橡果看懂森林食物网，认识女子巡护队。','狍子','虎豹与家园'],
  ['药香里的社区','从当归到香包，了解林边村落的药材种植与生活。','药香囊','把山林守住，把药香留下'],
  ['手提箱里的人虎安全课','在地图上跟着动物的脚步，看看村庄怎样收到预警。','村口广播','人虎安全预警系统'],
  ['我们去找虎豹了','翻开调研手记，沿着手绘路线重访山林与村落。','抱花虎仔','逐绿山野间']
].map(([title,intro,stamp,film],i)=>({title,intro,stamp,film,src:asset('work'+(i+1)+'.png')}));
const key='tiger-stamps';
let current=0,selected=0,volatile=false;
function read(){
  try{return new Set(JSON.parse(localStorage.getItem(key)||'[]').filter(i=>Number.isInteger(i)&&i>=0&&i<5))}
  catch{return new Set()}
}
let saved=read();
const frame=createParkHall({root:hall,key:'tiger',items,exhibit:work,
  onSelect:i=>selected=i,onOpen:openWork,stampImages:items.map(x=>x.src)});
// Direct links to a work should count as a visit, just like entering from home.
try {
  const visits=new Set(JSON.parse(localStorage.getItem('parkVisits')||'[]'));
  visits.add(2);
  localStorage.setItem('parkVisits',JSON.stringify([...visits]));
} catch {}
function sync(){
  frame.renderStamps(saved,items.map(x=>x.stamp));
  document.querySelectorAll('#icons span').forEach((s,i)=>s.dataset.icon=i);
  if(work.open) updateLabel();
}
function save(){
  saved=new Set([...read(),...saved,current]);
  try{localStorage.setItem(key,JSON.stringify([...saved]));volatile=false}catch{volatile=true}
  sync();
}
window.addEventListener('storage',e=>{if(!e.key||e.key===key){saved=read();sync()}});
window.addEventListener('pageshow',()=>{if(!volatile){saved=read();sync()}});
function btn(text,action,cls='pill',parent){
  const b=document.createElement('button');
  b.type='button'; b.textContent=text;b.className=cls;b.onclick=action;
  if(parent)parent.append(b);return b;
}
function show(name,html,movie=false){
  detail.classList.toggle('movie',movie);detail.setAttribute('aria-label',name);content.innerHTML=html;
  if(!detail.open)detail.showModal();
  detail.querySelector('.exit').focus({preventScroll:true});
}
for(const d of [detail,viewer]){
  d.querySelector('.exit').onclick=()=>d.close();
  d.onclick=e=>{if(e.target===d)d.close()};
}
detail.addEventListener('close',()=>{
  if(detail.open)return;
  const v=content.querySelector('video');
  if(v){v.pause();v.removeAttribute('src');v.load()}
  content.replaceChildren();
});
// Crops are views into the supplied originals, shared by the card and its enlarged view.
// Source size, top-left corner, visible width/height and deskew angle in original pixels.
const fragments={
  tigerCard:['cats.png',1417,1890,0,0,1417,918],
  leopardCard:['cats.png',1417,1890,0,922,1417,968],
  visitorCentre:['album/2.jpg',1600,1073,54,54,1490,804],
  tigerPost:['work5.png',1672,941,33,221,373,235,4.7],
  leopardPost:['work5.png',1672,941,38,481,390,244,-3.1]
};
function illustration(file,name){
  const img=new Image();
  img.alt=name;
  img.draggable=false;
  const region=fragments[file];
  if(!region){img.src=asset(file);return img}
  const [original,W,H,x,y,w,h,angle=0]=region;
  const frame=document.createElement('span');
  frame.className='fragment';
  frame.style.setProperty('--ratio',w/h);
  Object.assign(img.style,{width:(100*W/w)+'%',height:(100*H/h)+'%',
    left:(-100*x/w)+'%',top:(-100*y/h)+'%',
    transformOrigin:(100*x/W)+'% '+(100*y/H)+'%',transform:'rotate('+angle+'deg)'});
  img.src=asset(original);
  frame.append(img);
  return frame;
}
viewer.addEventListener('close',()=>{
  if(!viewer.open)viewer.querySelector('.scroll').replaceChildren();
});
function zoom(file,name,ink=false){
  viewer.classList.toggle('ink',ink);
  const scroll=viewer.querySelector('.scroll');
  const photo=illustration(file,name);
  scroll.replaceChildren(photo);
  photo.onclick=()=>{photo.classList.toggle('zoom');scroll.scrollTo(0,0)};
  viewer.showModal();
  scroll.scrollTo(0,0);
}
function film(){
  const item=items[current];
  show(item.film,'<video controls autoplay playsinline webkit-playsinline aria-label="'+item.film+'" src="'+base+'film'+(current+1)+'.mp4"></video>',true);
  const v=content.querySelector('video');
  v.onerror=()=>{if(v.hasAttribute('src'))show(item.film,'<div class="sheet booklet"><h2>'+item.film+'</h2><p>暂时无法播放，请检查视频文件是否完整。</p><a class="pill" href="'+v.src+'" target="_blank">打开视频文件</a></div>')};
  v.play().catch(()=>{});
}
// Cards share one second layer. The original image opens above it without losing the page.
function card(tag,title,text,art,actions=[]){
  const file=typeof art==='string';
  show(title,'<div class="sheet"><button class="visual" aria-label="放大'+title+'">'+
    (file?'':'<i></i>')+
    '</button><article><small>'+tag+'</small><h2>'+title+'</h2><p>'+text+'</p><div class="row"></div></article></div>');
  const visual=content.querySelector('.visual');
  const ink=tag.startsWith('足迹拓印卡')||tag.startsWith('文创介绍卡');
  visual.classList.toggle('ink',ink);
  if(file){
    visual.append(illustration(art,title));
    visual.onclick=()=>zoom(art,title,ink);
  }
  else{
    const [page,x,y,w,h]=art;
    const i=visual.querySelector('i');
    Object.assign(i.style,{backgroundImage:'url('+items[page].src+')',aspectRatio:w+'/'+h,
      backgroundSize:167200/w+'% '+94100/h+'%',backgroundPosition:100*x/(1672-w)+'% '+100*y/(941-h)+'%'});
    visual.disabled=true;visual.setAttribute('aria-label',title);
  }
  const row=content.querySelector('.row');
  actions.forEach(([label,cb,light,disabled])=>btn(label,cb,light?'pill alt':'pill',row).disabled=!!disabled);
  if(file&&!actions.length)btn('放大查看',visual.onclick,'pill alt',row);
}
function pages(tag,list,index,extra=[]){
  const n=list.length,i=(index+n)%n;
  const actions=typeof extra==='function'?extra(i):extra;
  card(tag+'　'+(i+1)+' / '+n,...list[i],[
    ['‹ 上一张',()=>pages(tag,list,i-1,extra),true],
    ['下一张 ›',()=>pages(tag,list,i+1,extra)],...actions]);
}
function cases(i=0){
  const title=items[i].title;
  card('手提箱实物　'+(i+1)+' / 5',title,
    '点击实物照可放大查看，也可以打开对应的线上作品。','case'+(i+1)+'.png',
    [['‹ 上一件',()=>cases((i+4)%5),true],['下一件 ›',()=>cases((i+1)%5)],['查看作品',()=>{detail.close();openWork(i)},true]]);
}
function stamps(){
  show('贴纸收集','<section class="sheet booklet"><h2>贴纸收集　'+saved.size+' / 5</h2><div class="stickers"></div><p>'+
    (volatile?'浏览器限制了本地存储，收藏仅在本次页面内有效。':saved.size===5?'五枚贴纸都收齐了！点击贴纸可以重访对应作品。':'点击图案进入对应作品，点「收下贴纸」点亮收藏。')+'</p></section>');
  items.forEach((item,i)=>{
    const b=btn('',()=>{detail.close();openWork(i)},saved.has(i)?'got':'',content.querySelector('.stickers'));
    b.innerHTML='<span class="stamp" data-icon="'+i+'"></span>'+item.stamp+'<small>'+(saved.has(i)?'已收下':'待收集')+'</small>';
  });
}
$('#stamps').onclick=stamps;
// All hit areas use the approved 1672 × 941 artwork as their coordinate system.
function hit(label,[x,y,w,h],fn,cls='hot'){
  const b=btn('',fn,cls,work);b.setAttribute('aria-label',label);
  Object.assign(b.style,{left:x/16.72+'%',top:y/9.41+'%',width:w/16.72+'%',height:h/9.41+'%'});
  return b;
}
const labels=[
  [1485,847,238,64,47,0],[1333,775,174,48,35,3.5],[1445,797,262,67,51,0],
  [1448,840,260,66,46,0],[1486,853,232,64,45,0]
];
function updateLabel(){
  work.querySelector('.stamp-caption')?.remove();
  const collected=saved.has(current),label=collected?'已收下贴纸':'收下贴纸';
  for(const button of work.querySelectorAll('.collect')){
    button.disabled=collected;
    button.setAttribute('aria-label',label+' · '+items[current].stamp);
  }
  // The fourth illustration already shows the collected state.
  if(collected===(current===3))return;
  const [x,y,w,h,fs,tilt]=labels[current];
  const tag=document.createElement('div');tag.className='stamp-caption';work.append(tag);
  Object.assign(tag.style,{left:x/16.72+'%',top:y/9.41+'%',width:w/16.72+'%',height:h/9.41+'%'});
  tag.innerHTML='<span>'+label+'</span>';tag.setAttribute('aria-hidden','true');
  tag.style.setProperty('--tilt',tilt+'deg');tag.style.setProperty('--fs',fs/16.72+'cqw');
  tag.style.pointerEvents='none';
}
const videoRects=[[1292,25,370,135],[143,550,301,289],[1288,18,374,132],[1296,16,367,126],[1292,22,372,137]];
const stampRects=[[1307,629,355,284],[1202,557,283,260],[1255,737,393,126],[1260,610,377,298],[1313,601,349,312]];
function openWork(i){
  current=i;frame.select(i);
  work.classList.remove('hint-pages');
  work.replaceChildren();work.style.backgroundImage='url('+items[i].src+')';
  work.setAttribute('aria-label',items[i].title);
  hit('返回展厅',[12,12,311,105],()=>work.close(),'hot back-home');
  if(i!==2)hit('调研视频',videoRects[i],film,'hot movie-link');
  [forest,habitat,village,safety,journal][i]();
  const take=()=>{
    save();
    work.classList.add('hint-pages');
    if(volatile)stamps();
  };
  hit('收下贴纸',stampRects[i],take,'hot collect');
  if(i===2)hit('药香囊贴纸',[1012,665,242,250],take,'hot collect pouch');
  for(const dir of [-1,1]){
    const edge=btn('',()=>turn(dir),'work-edge '+(dir<0?'previous':'next'),work);
    edge.setAttribute('aria-label',(dir<0?'上一件作品':'下一件作品')+'：'+items[(i+dir+5)%5].title);
  }
  if(!work.open)work.showModal();
  prepareArtwork(work,[work,...work.querySelectorAll('.field-photo img')]);
  updateLabel();
}
function turn(d){
  openWork((current+d+5)%5);
  work.querySelector(d<0?'.previous':'.next').focus({preventScroll:true});
}
let swipe=null;
work.addEventListener('touchstart',e=>{
  swipe=e.touches.length===1&&!e.target.closest('.token,.point,.work-edge,.village-piece,.village-slot')?e.touches[0]:null;
},{passive:true});
work.addEventListener('touchcancel',()=>swipe=null);
work.addEventListener('touchend',e=>{
  if(!swipe)return;
  const dx=e.changedTouches[0].clientX-swipe.clientX,dy=e.changedTouches[0].clientY-swipe.clientY;
  swipe=null;if(Math.abs(dx)>65&&Math.abs(dx)>2*Math.abs(dy)){e.preventDefault();turn(dx<0?1:-1)}
},{passive:false});
document.addEventListener('keydown',e=>{
  if(!['ArrowLeft','ArrowRight'].includes(e.key)||document.querySelector('dialog[open]:not(#work)'))return;
  const step=e.key==='ArrowLeft'?-1:1;e.preventDefault();
  if(work.open)turn(step);else hall.querySelectorAll('.work')[(selected+step+5)%5].click();
});
function forest(){
  const cats=i=>pages('森林精灵',[
    ['东北虎','东北虎背上的黑色条纹向身体两侧延伸，粗细和间距各不相同。和身披环斑的东北豹相比，东北虎的头更宽，四肢也更粗壮。','tigerCard'],
    ['东北豹','东北豹身上布满黑色环斑，脸上的斑点更小、更密。东北虎的黑纹像一道道长条，东北豹的环斑则像一朵朵空心的梅花。','leopardCard']
  ],i);
  hit('东北虎',[510,309,640,386],()=>cats(0));
  hit('东北豹',[1153,145,425,235],()=>cats(1));
  hit('讲解员日常',[75,355,431,511],()=>card('宣教中心','讲解员日常','游客很难在林中看见虎豹。讲解员借助模型、足迹和影像，带大家认识藏在山林里的动物。','guide.png'));
  hit('反盗猎模型',[846,697,402,222],()=>card('警示教育','反盗猎模型','看看展台上的金属夹，再对照展柜里的实物。模型展示了猎具可能给野生动物造成的伤害。','model.jpg',[['看展柜实拍',()=>zoom('cabinet.jpg','警示教育展柜')]]));
}
const species=[
  ['东北豹','脸上的小黑点和身体两侧的环形斑，是这张照片里最醒目的特征。'],
  ['野猪','找一找长吻和粗硬的鬃毛，再去食物网里看看它和哪些动物相连。'],
  ['蒙古栎','看叶片边缘的起伏。桌上的橡果就是认识栎树的一条线索。'],
  ['红松','观察细长的松针和松塔，想想哪些动物会来寻找松子。'],
  ['东北红豆杉','在深绿的枝叶间找一找鲜红的假种皮。'],
  ['水曲柳','沿着叶轴数一数，一片复叶上有多少对小叶？']
].map(([name,text])=>[name,text,name+'介绍卡正面.png']);
function habitat(){
  function food(){card('森林食物网','从一颗橡果开始','狍子会吃橡果，东北虎会捕食狍子。桌上的箭头从食物指向吃它的动物。放大这张图，找找东北虎还会捕食谁。','food.png')}
  hit('动植物识别卡',[847,171,309,359],()=>pages('动植物识别卡',species,0));
  hit('社区故事卡',[1156,211,272,330],()=>card('社区故事卡','女子巡护队','2019 年，公园第一支女子巡护队在黑龙江东宁成立。队员巡山时会留意林间的人为痕迹，找到并清除猎套。她们还要给红外相机换电池、取回存储卡，带回虎豹经过时留下的影像。',[1,1161,210,267,316]));
  // The animals are static display pieces. Only the green plaque opens the food web.
  const foodButton=hit('查看食物链',[616,757,428,94],food);
  foodButton.style.borderRadius='999px';
}
function village(){
  const exhibits=[
    ['当归','当归入药的部分是干燥的根。顶端带环纹的部分叫归头，中间粗壮的主根叫归身，下方分出几条弯曲、逐渐变细的支根，叫归尾。',1070,159],
    ['药磨','上面的磨盘带着木柄，下面一扇固定在底座上。转动木柄，两扇磨盘就能把干燥的药材磨细。',1347,159],
    ['传统农具','锄头松土、除草，竹篮装起收获的药材。回到拼图里，找一找村民把竹篮背在了哪里。',1068,418],
    ['玉米须茶','玉米苞叶里包着一缕缕细丝。村民把它们收集起来，干燥后做成玉米须茶。',1344,418]
  ].map(([name,desc,x,y])=>[name,desc,[2,x,y,269,230]]);
  mountVillagePuzzle(work,hit,items[2].src,()=>pages('凉水村调研',[
    ['走进药田','在凉水村，调研队走进中药材种植基地。从田里刚挖出的当归，到作坊里晾晒的药片，中间还要经过清洗和切片。','1（凉水）.jpeg'],
    ['村里的走访','从田间一路走到村里，沿途记录种植环境和村庄的日常。','2（凉水）.jpeg'],
    ['围桌访谈','在凉水村，大家围坐在一起，了解村民的生计和参与巡护的经历。','3（凉水）.jpeg']
  ],0),film);
  exhibits.forEach(([name,,[,x,y,w,h]],i)=>hit(name,[x,y,w,h],()=>pages('凉水村展柜',exhibits,i)));
}
function safety(){
  const tracks=['东北虎','东北豹','梅花鹿','野猪','马鹿','亚洲黑熊'].map((n,i)=>[n,
    ['对照东北豹的卡片，看看掌垫轮廓与趾垫排列。','看看趾垫的形状，再对照展厅里的足迹实拍。','这里用两枚并排的蹄印表示梅花鹿。','主蹄印两侧还有两枚较小的印痕。','除了两枚主蹄印，图上还画出了后方的小印痕。','数一数卡片上的趾印，再看看掌垫前方的爪痕。'][i]+' 图案为展品示意。',n+'.png']);
  function footprints(){
    pages('足迹拓印卡',tracks,0,i=>i===1
      ? [['豹印实拍',()=>zoom('track.jpg','远东豹足迹模型'),true]] : []);
  }
  hit('预警对象',[10,150,417,416],()=>card('预警对象','相机拍到了谁？','上层是东北虎和东北豹，下层是亚洲黑熊和野猪。你能从相机画面里认出哪几种动物？','监测对象.png'));
  hit('足迹拓印卡',[13,593,423,310],footprints);
  hit('预警流程图',[1262,149,398,447],()=>card('预警流程图','消息怎样传到村里？','从监测发现、智能识别、定位研判，到分级预警、信息传达和安全避险。顺着图中箭头找一找，村口广播出现在哪一步？','预警流程.png'));
  const names=['东北虎','东北豹','亚洲黑熊'],zones=[[607,278,'林区','常规监测'],[656,414,'林缘','三级预警'],[1094,405,'村外农田','二级预警'],[864,482,'村庄','一级预警']];
  let chosen=-1;
  function instructions(){
    card('展览模拟　｜　非实时预警','体验预警地图','先选下方动物棋子，再点地图上的彩色圆点，或把棋子拖到圆点。观察同一只动物靠近村庄时，图上的提示怎样变化。','磁吸地图.png',[['开始体验',()=>{detail.close();choose(chosen<0?0:chosen)}]]);
  }
  hit('地图说明',[442,138,805,573],instructions);
  hit('体验预警地图',[933,755,301,131],instructions);
  const status=btn('',()=>choose(-1),'status',work);status.hidden=true;status.setAttribute('aria-live','polite');
  const ghost=new Image();ghost.className='ghost';ghost.hidden=true;ghost.alt='';work.append(ghost);
  function choose(i){
    chosen=i;tokens.forEach((t,k)=>t.setAttribute('aria-pressed',String(k===i)));
    dots.forEach(d=>{d.replaceChildren();d.classList.toggle('active',i>=0)});
    status.hidden=i<0;
    if(i>=0)status.innerHTML=names[i]+'<small>请选择彩色点位 · 重置</small>';
  }
  function place(j){
    if(chosen<0){instructions();return}
    choose(chosen);dots.forEach(d=>d.classList.remove('active'));
    const img=new Image();img.alt=names[chosen];img.src=asset(['东北虎','东北豹','黑熊'][chosen]+'头像.png');
    dots[j].append(img);
    status.innerHTML=zones[j][3]+'<small>'+names[chosen]+' · 模拟 · 重置</small>';
  }
  const dots=zones.map(([x,y,n],i)=>hit(n+'模拟点位',[x,y,96,96],()=>place(i),'point'));
  const tokens=[545,699,849].map((x,i)=>{
    const b=hit(names[i]+'棋子',[x,802,149,149],e=>{if(!e.detail)choose(i)},'token');
    b.setAttribute('aria-pressed','false');
    const coords=e=>{const r=work.getBoundingClientRect();return [(e.clientX-r.left)*1672/r.width,(e.clientY-r.top)*941/r.height]};
    b.onpointerdown=e=>{
      if(!e.isPrimary||e.button!==0)return;choose(i);b.setPointerCapture(e.pointerId);
      ghost.src=asset(['东北虎','东北豹','黑熊'][i]+'头像.png');
    };
    b.onpointermove=e=>{
      if(!b.hasPointerCapture(e.pointerId))return;
      const [u,v]=coords(e);ghost.hidden=false;ghost.style.left=u/16.72+'%';ghost.style.top=v/9.41+'%';
    };
    b.onpointerup=e=>{
      if(!b.hasPointerCapture(e.pointerId))return;
      const [u,v]=coords(e);ghost.hidden=true;
      const j=zones.findIndex(([a,b])=>Math.hypot(u-a,v-b)<81);if(j>=0)place(j);
    };
    b.onlostpointercapture=()=>ghost.hidden=true;
    return b;
  });
}
// Follow the tilted inner edges of the prints. The notch leaves the tape on top.
const journalPhotos=[
  {title:'磨盘山林间栈道',file:'1（磨盘山）.jpeg',rect:[489,322,305,190],
    transform:'matrix(1,-.034,.064,1,0,0)',position:'50% 63%',
    clip:'polygon(0 0,30.5% 0,30.3% 5.9%,61.8% 5%,61.3% 0,100% 0,100% 97%,0 100%)'},
  {title:'十里坪预警设备访谈',file:'2（十里坪）.jpeg',rect:[480,557,296,185],
    transform:'matrix(1,-.084,.1,1,0,0)',position:'50% 45%',
    clip:'polygon(0 0,34.5% 0,34% 6.2%,66.6% 5.7%,66.6% 0,100% 0,100% 100%,0 99%)'},
  {title:'宣教中心参观',file:'visitorCentre',rect:[912,241,232,153],
    transform:'matrix(1,-.095,.1,1,0,0)',
    clip:'polygon(0 0,37.5% 0,36.6% 5.9%,69% 5.4%,68.5% 0,100% 0,100% 100%,0 100%)'}
];
const days=[
  ['抵达图们','从北京乘高铁到图们北站。整理调研资料，为第一站凉水村的走访做准备。'],
  ['走访凉水村','从村里的巡护队伍和安全宣传入手，了解村民如何参与生态保护。下午走进图们江朝鲜族文博园。'],
  ['林下的药材','走访中药材种植基地、灵芝产业园和制药厂，沿着药材从种植到加工的路径，了解当地人的生计。'],
  ['从图们到汪清','整理凉水镇的采访与拍摄素材。下一站是汪清县的磨盘山村。'],
  ['走访磨盘山村','了解生态管护员的工作，走访监测宣教中心和反盗猎警示教育中心。'],
  ['沿着木栈道','从访客中心到露营基地，沿途观察游客如何进入森林，也记录村里为访客准备的设施。'],
  ['十里坪的预警设备','红外相机、摄像头和村口的广播喇叭，怎样把林间的消息传到村子里？这是这一站的调研问题。'],
  ['全球老虎日','7 月 29 日是全球老虎日。行程的最后一项，是在汪清县参加主题宣传活动。']
];
const photos=['凉水','磨盘山','十里坪'].flatMap((name,i)=>Array.from({length:[3,4,10][i]},(_,j)=>[name+'村','调研现场记录，点击照片可放大查看。',(j+1)+'（'+name+'）.jpeg']));
function diary(i){
  const n=[1,2,0,4,4,3,8,5][i],art={4:'visitorCentre'}[i];
  card('调研手记　7 月 '+(22+i)+' 日　｜　'+(i+1)+' / 8',days[i][0],days[i][1],art??photos[n][2],
  [['‹ 上一页',()=>diary(i-1),true,!i],['下一页 ›',()=>diary(i+1),false,i===7],['实拍相册',()=>pages('调研实拍',photos,n,[['回到手记',()=>diary(i),true]]),true]]);
}
function postcard(n,back=false){
  card('虎豹明信片　｜　'+(back?'背面':'正面'),n===1?'东北虎':'东北豹',back?'在明信片的留白处，你想写下这次旅行的哪段见闻？':n===1?'东北虎从雪松间走来，橙色皮毛映着一层层蓝色山峦。左上角的爪印是这张明信片的邮戳。':'东北豹伏在岩石上，斑点和秋叶的影子交织在一起。远处的山脊藏在金黄的白桦林后。',
  back?'明信片'+n+'(背面).png':(n===1?'tigerPost':'leopardPost'),[['翻到'+(back?'正面':'背面'),()=>postcard(n,!back)],['换一张',()=>postcard(3-n),true]]);
}
function charm(n){
  card('文创介绍卡　｜　'+(3-n)+' / 2','亚克力钥匙扣',n===2?'系着绿色方巾的虎仔举起爪子。透明亚克力沿着虎仔的轮廓切割，用金属圈挂在背包上。':'坐着的虎仔捧着一株开花的小草。这款图案也做成了本展厅的收藏贴纸。','虎仔'+n+'.jpg',[['另一款图案',()=>charm(3-n)]]);
}
function journal(){
  hit('东北虎明信片',[8,176,413,281],()=>postcard(1));
  hit('东北豹明信片',[7,461,413,369],()=>postcard(2));
  hit('翻阅手记',[694,758,261,114],()=>diary(0));
  for(const photo of journalPhotos){
    const print=hit('放大'+photo.title+'照片',photo.rect,()=>zoom(photo.file,photo.title),'hot field-photo');
    print.setAttribute('aria-haspopup','dialog');
    Object.assign(print.style,{transform:photo.transform,clipPath:photo.clip});
    const image=illustration(photo.file,photo.title);
    if(photo.position)image.style.objectPosition=photo.position;
    print.append(image);
  }
  hit('亚克力钥匙扣',[1323,156,332,439],()=>charm(2));
}
frame.select(0);sync();
const query=new URLSearchParams(location.search);
const deepLinks=[
  {
    "guide": "讲解员日常",
    "tiger": "东北虎",
    "leopard": "东北豹",
    "model": "反盗猎模型"
  },
  {
    "species": "动植物识别卡",
    "story": "社区故事卡",
    "food": "查看食物链"
  },
  {
    "puzzle": "拼出凉水村",
    "root": "当归",
    "mill": "药磨",
    "tools": "传统农具",
    "tea": "玉米须茶"
  },
  {
    "animals": "预警对象",
    "tracks": "足迹拓印卡",
    "flow": "预警流程图",
    "map": "体验预警地图"
  },
  {
    "postcard1": "东北虎明信片",
    "postcard2": "东北豹明信片",
    "diary": "翻阅手记",
    "charm": "亚克力钥匙扣"
  }
];
if(/^[1-5]$/.test(query.get('work'))){
  openWork(Number(query.get('work'))-1);
  const key=query.get('view');
  if(key==='film'&&current!==2)film();
  else if(Object.prototype.hasOwnProperty.call(deepLinks[current],key)){
    const label=deepLinks[current][key];
    [...work.querySelectorAll('.hot')].find(b=>b.getAttribute('aria-label')===label)?.click();
  }
}else if(query.get('album')==='cases')cases();
else if(query.get('album')==='research')$('#field-open').click();
else if(query.get('panel')==='stamps')stamps();
})();
