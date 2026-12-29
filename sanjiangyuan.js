const works = [
  ['多彩三江源','选择岩石标本，观察表面的颜色与纹理。',0,0,83,80],
  ['镜头里的三江源','翻看野生动物摄影与保护现场的记录。',0,0,0,81],
  ['雪豹秘境','走近高山岩壁上的雪豹，听一听它的叫声。',1,0,83,80],
  ['牧民的一天','从一杯茶望向牧场，看看牧民的日常。',0,0,81,72],
  ['三江源奇遇记','跟随小队回看三江源的调研见闻，翻开物种卡，认一认沿途的动植物。',0,0,0,83]
];
const researchFilms = {
  0: {title:'多彩三江源', src:'assets/sanjiangyuan/films/rocks.mp4'},
  1: {title:'取景框里的昂塞乡', src:'assets/sanjiangyuan/films/angse.mp4'},
  2: {title:'守护雪豹，也守护山野万物', src:'assets/sanjiangyuan/films/snow-leopard.mp4'},
  3: {title:'牧民的一天', src:'assets/sanjiangyuan/films/herder.mp4'},
  4: {title:'三江源小队奇遇记', src:'assets/sanjiangyuan/films/expedition.mp4'}
};
const hall = document.querySelector('#hall');
const work = document.querySelector('#work');
const message = document.querySelector('#message');

let collected = new Set();
try { collected = new Set(JSON.parse(localStorage.getItem('sanjiangyuan-stamps') || '[]').filter(i=>Number.isInteger(i) && i>=0 && i<works.length)); } catch {}
function notice(copy) {
  message.querySelector('p').textContent = copy;
  message.showModal();
}
function control(parent, label, x, y, w, h, action) {
  const button = document.createElement('button');
  button.className = 'hot';
  button.setAttribute('aria-label',label);
  Object.assign(button.style,{left:x+'%',top:y+'%',width:w+'%',height:h+'%'});
  button.onclick = action;
  parent.append(button);
  return button;
}
const hallFrame=createParkHall({
  stampImages:works.map((_,i)=>'assets/sanjiangyuan/stamp'+i+'.webp'),
  root:hall,key:'sanjiangyuan',items:works.map(([title,intro])=>({title,intro})),
  exhibit:work,onSelect:()=>{},onOpen:openWork
});
function drawStamps(){
  hallFrame.renderStamps(collected,['岩石','相片','雪豹','茶碗','邮票']);
}
// Coordinates are in the illustrated pocket's 876 × 492 design space.
function mountExpeditionCards() {
  const title=document.createElement('h2');
  title.className='expedition-title';
  title.textContent=works[4][0];
  work.append(title);
  const cards = [
    ['藏羚羊', null, 317,130,79,99],
    ['雪豹','leopard',403,139,77,90],
    ['黑颈鹤','crane',487,139,77,90],
    ['喜马拉雅旱獭','marmot',571,139,77,90],
    ['岩羊','bharal',317,232,79,74],
    ['金露梅','cinquefoil',403,232,77,77],
    ['花斑裸鲤','carp',487,232,77,76],
    ['猞猁','lynx',571,232,77,74]
  ];
  const display=document.createElement('div');
  display.className='expedition-card';
  const picture=new Image();
  picture.className='species-picture';
  picture.alt='';
  const caption=document.createElement('span');
  caption.className='species-caption';
  display.append(picture,caption);
  work.append(display);

  let active=0;
  function showCard(index){
    const [name,file]=cards[index];
    active=index;
    display.classList.toggle('original-card',!file);
    caption.textContent=name;
    if(file){
      display.dataset.species=file;
      picture.src='assets/sanjiangyuan/species/'+file+'.webp?v=fieldcards3';
      picture.alt=name;
      display.style.setProperty('--species-art','url("'+picture.src+'")');
    }
    buttons.forEach((button,i)=>button.setAttribute('aria-pressed',String(i===index)));
  }
  const buttons=cards.map(([name,,x,y,w,h],i)=>{
    const button=control(work,'查看'+name,x/8.76,y/4.92,w/8.76,h/4.92,()=>showCard(i));
    button.classList.add('species-choice');
    const [cx,cy,angle]=[[601,240,-4],[763,261,-.6],[925,261,0],[1086,261,1.4],[602,440,-1],[763,440,0],[926,439,0],[1089,438,1]][i];
    Object.assign(button.style,{left:cx/16.72+'%',top:cy/9.41+'%',width:'9.52%',height:(i<4?19.5:14.6)+'%',transform:'rotate('+angle+'deg)'});
    return button;
  });
  showCard(0);
  const browse=control(work,'点击卡片查看',47.8,69.7,14.3,7.1,()=>showCard((active+1)%cards.length));
  browse.classList.add('species-browse');
  browse.textContent='点击卡片查看';
}
function mountHerderObjects() {
  const hint=document.createElement('span');
  hint.className='table-hint';
  hint.textContent='点点桌上的物品';
  work.append(hint);
  const label=document.createElement('span');
  label.className='object-name';
  label.hidden=true;
  work.append(label);
  const objects=[
    ['茶杯',18.5,57.4,9.2,18.4],
    ['茶碗',29.4,63.4,12.3,12.5],
    ['藏香样品',42.8,56.8,8.5,18.5]
  ];
  const buttons=objects.map(([name,x,y,w,h])=>{
    const button=control(work,name,x,y,w,h,()=>{
      const wasOpen=button.getAttribute('aria-expanded')==='true';
      buttons.forEach(item=>item.setAttribute('aria-expanded','false'));
      label.hidden=wasOpen;
      if(wasOpen)return;
      label.textContent=name;
      label.style.left=(x+w/2)+'%';
      label.style.top=y+'%';
      button.setAttribute('aria-expanded','true');
    });
    button.setAttribute('aria-expanded','false');
    return button;
  });
}
work.addEventListener('click',event=>{
  if(event.target!==work)return;
  const label=work.querySelector('.object-name');
  if(label){
    label.hidden=true;
    work.querySelectorAll('[aria-expanded=true]').forEach(button=>button.setAttribute('aria-expanded','false'));
  }
});
const photoLabels=['雪豹近景','猞猁','山坡上的岩羊','草地上的雪豹','岩石上的鸟','林间的雪豹','白唇鹿','林间的鸟','雪地里的保护工作','走过雪地山路','照料现场的鹤','人物资料'];
const viewer=document.querySelector('#photo-view');
function showPhotograph(index) {
  const source='assets/sanjiangyuan/photographs/'+(index+1)+'.jpg';
  const image=viewer.querySelector('img');
  image.style.transform=index===10?'scale(1.16)':'';
  image.style.transformOrigin='50% 0';
  image.src=source;
  image.alt=photoLabels[index];
  viewer.querySelector('h3').textContent=index<8 ? '摄影作品' : index<11 ? '镜头之外的更尕' : '人物资料';
  const strip=viewer.querySelector('.photo-strip');
  strip.replaceChildren();
  if(index<8){
    photoLabels.slice(0,8).forEach((label,i)=>{
      const thumb=document.createElement('button');
      thumb.setAttribute('aria-label',label);
      thumb.setAttribute('aria-pressed',String(i===index));
      const miniature=new Image();
      miniature.src='assets/sanjiangyuan/photographs/'+(i+1)+'.jpg';
      miniature.alt='';
      thumb.append(miniature);
      thumb.onclick=()=>{showPhotograph(i);strip.children[i].focus()};
      strip.append(thumb);
    });
  }
  if(!viewer.open)viewer.showModal();
}

function mountPhotoFolio() {
  const title=document.createElement('h2');
  title.className='folio-title';
  title.textContent=works[1][0];
  work.append(title);

  for(const [style,caption] of [['photography','摄影作品'],['fieldwork','镜头之外']]){
    const tab=document.createElement('h3');
    tab.className='folio-tab '+style;
    tab.textContent=caption;
    work.append(tab);
  }
  const mounts=[
    ['查看雪地里的保护工作',53,30,20,18,8],
    ['查看雪地山路照片',76,30,12,31,9],
    ['查看照料现场的鹤',52,52,18,18,10]
  ];
  for(const [label,x,y,w,h,index] of mounts){
    control(work,label,x,y,w,h,()=>showPhotograph(index));
  }
  let activePhoto=0;
  const preview=control(work,'查看摄影作品：'+photoLabels[0],11.36,31.99,36.12,39.85,()=>showPhotograph(activePhoto));
  preview.classList.add('folio-preview');
  const picture=new Image();
  picture.alt='';
  preview.append(picture);
  const cinema=document.querySelector('#mine-cinema');
  const controller=new AbortController();
  const options={signal:controller.signal};
  let timer;
  function schedulePhoto(){
    clearTimeout(timer);
    if(document.hidden || viewer.open || cinema.open) return;
    timer=setTimeout(()=>{
      if(!work.open || document.hidden || viewer.open || cinema.open) return;
      activePhoto=(activePhoto+1)%8;
      picture.hidden=activePhoto===0; // The opening photograph is printed on the illustrated page.
      if(activePhoto) picture.src='assets/sanjiangyuan/photographs/'+(activePhoto+1)+'.jpg';
      preview.setAttribute('aria-label','查看摄影作品：'+photoLabels[activePhoto]);
      schedulePhoto();
    },5000);
  }
  picture.hidden=true;
  viewer.addEventListener('toggle',schedulePhoto,options);
  cinema.addEventListener('toggle',schedulePhoto,options);
  document.addEventListener('visibilitychange',schedulePhoto,options);
  schedulePhoto();
  unmountWork=()=>{
    clearTimeout(timer);
    controller.abort();
    unmountWork=undefined;
  };
  const envelope=control(work,'展开人物资料',71.5,64.5,17,16,()=>showPhotograph(11));
  envelope.classList.add('folio-envelope');
  const label=document.createElement('span');
  label.textContent='人物资料';
  envelope.append(label);

  const film=control(work,'调研视频',79.8,86,17.4,11.5,()=>playResearchFilm(researchFilms[1]));
  film.classList.add('folio-film');
  const filmLabel=document.createElement('span');
  filmLabel.textContent='调研视频';
  film.append(filmLabel);
}

// Pause the call when a film, another exhibit, or the hall takes over.
const leopardCall = new Audio();
leopardCall.preload = 'none';
leopardCall.src = 'https://snowleopard.org/wp-content/uploads/2023/05/RCNX0016.mp4';
function stopLeopardCall() {
  leopardCall.pause();
  if (leopardCall.currentTime) leopardCall.currentTime = 0;
}
work.addEventListener('close', stopLeopardCall);
function mountLeopard() {
  async function toggleCall() {
    if (!leopardCall.paused) return stopLeopardCall();
    try {
      await leopardCall.play();
    } catch (error) {
      if (error.name !== 'AbortError' && currentWork === 2 && work.open) {
        notice('雪豹叫声暂时无法播放，请联网后再试。');
      }
    }
  }
  const animal = control(work,'听雪豹叫声',33.4,16,60,66,toggleCall);
  animal.classList.add('leopard-body');
  control(work,'点击雪豹感受叫声',44,7.3,23.7,8.1,toggleCall);
  const tracks = control(work,'查看雪豹足印',19.74,84.7,17.94,15.3,()=>{
    hint.hidden = !hint.hidden;
    tracks.setAttribute('aria-expanded', String(!hint.hidden));
  });
  tracks.classList.add('leopard-tracks');
  tracks.setAttribute('aria-expanded','false');
  const hint = document.createElement('span');
  hint.className = 'leopard-track-note';
  hint.id = 'leopard-track-note';
  hint.textContent = '宽大的脚掌，便于在雪地行走。';
  hint.hidden = true;
  tracks.setAttribute('aria-controls', hint.id);
  work.append(hint);
  const cover=document.createElement('span');
  cover.className='hot snow-film';
  Object.assign(cover.style,{left:'3.53%',top:'75.43%',width:'14.42%',height:'15.92%',pointerEvents:'none'});
  work.append(cover);
  control(work,'调研视频',1.6,73.1,17.3,24.2,()=>{
    stopLeopardCall();
    playResearchFilm(researchFilms[2]);
  });
}
let unmountWork;
function mountRocks() {
  const title = document.createElement('h2');
  title.className = 'rock-title';
  title.textContent = works[0][0];
  const lens = document.createElement('div');
  lens.className = 'rock-lens';
  lens.setAttribute('role','img');
  work.append(title,lens);

  const controller = new AbortController();
  const options = {signal:controller.signal};
  const cinema = document.querySelector('#mine-cinema');
  let timer;
  let selected = 0;
  function schedule(delay) {
    clearTimeout(timer);
    if (document.hidden || cinema.open) return;
    timer = setTimeout(() => {
      if (!work.open) return;
      select((selected + 1) % buttons.length);
      schedule(4000);
    }, delay);
  }
  function select(index) {
    selected = index;
    const number = '0' + (index + 1);
    lens.dataset.rock = number;
    lens.style.backgroundImage = 'url(assets/sanjiangyuan/rock-' + number + '.webp?v=geodil1)';
    lens.setAttribute('aria-label','标本 ' + number + ' 的放大纹理');
    buttons.forEach((button,i) => button.setAttribute('aria-pressed', String(i === index)));
  }
  const buttons = [5.6,23.8,40.9,58].map((x,i) => {
    const button = control(work,'观察标本 0' + (i+1),x,71.6,17.0,21.2,() => {
      select(i);
      schedule(8000);
    });
    button.classList.add('rock-choice');
    const tag=document.createElement('span');
    tag.textContent='0'+(i+1);
    tag.style.left=(([229,530,818,1104][i]/1672*100-x)/17*100)+'%';
    button.append(tag);
    return button;
  });
  control(work,'调研视频',77.3,58.8,16.5,7.8,()=>{
    clearTimeout(timer);
    playResearchFilm(researchFilms[0]);
  });
  cinema.addEventListener('close',()=>schedule(8000),options);
  document.addEventListener('visibilitychange',()=>schedule(8000),options);
  work.addEventListener('pointerdown',()=>schedule(8000),options);
  work.addEventListener('keydown',()=>schedule(8000),options);
  select(0);
  schedule(4000);
  unmountWork = () => {
    clearTimeout(timer);
    controller.abort();
    unmountWork = undefined;
  };
}
work.addEventListener('close',()=>{ if (!work.open) unmountWork?.(); });
let currentWork=0;
function turnWork(step,focusEdge=false) {
  const next=(currentWork+step+works.length)%works.length;
  openWork(next);
  if(focusEdge) work.querySelector(step<0?'.previous':'.next').focus();
}
work.addEventListener('keydown',event=>{
  if(event.key!=='ArrowLeft' && event.key!=='ArrowRight') return;
  event.preventDefault();
  turnWork(event.key==='ArrowLeft'?-1:1,true);
});
let swipeStart;
work.addEventListener('touchstart',event=>{
  swipeStart=event.touches.length===1 && !event.target.closest('button') ? event.touches[0] : null;
},{passive:true});
work.addEventListener('touchcancel',()=>{swipeStart=null});
work.addEventListener('touchend',event=>{
  if(!swipeStart)return;
  const dx=event.changedTouches[0].clientX-swipeStart.clientX;
  const dy=event.changedTouches[0].clientY-swipeStart.clientY;
  swipeStart=null;
  if(Math.abs(dx)>65 && Math.abs(dx)>2*Math.abs(dy))turnWork(dx<0?1:-1);
},{passive:true});
// Bounds of the illustrated buttons, in percentages of the exhibit artwork.
const stampPositions=[
  [85.85,80.53,13.35,8.11],
  [8.9,86.42,10.9,5.7],
  [81.65,86.7,16,7.6],
  [77.97,81.95,18.04,8.92],
  [14.38,85.98,14.95,7.91]
];
function openWork(i) {
  unmountWork?.();
  if (currentWork === 2) stopLeopardCall();
  currentWork=i;
  hallFrame.select(i);
  work.replaceChildren();
  const imageVersion = i===0 ? '?v=rockfold2' : i===4 ? '?v=fieldcards3' : i===2 ? '?v=ridge-final' : '';
  work.style.backgroundImage='url(assets/sanjiangyuan/0'+(i+1)+'.webp'+imageVersion+')';
  const [name,,backX,backY]=works[i];
  work.setAttribute('aria-label',name+'作品预览');
  control(work,'返回展厅',backX,backY,i===4?21:16,13,()=>work.close());
  const stamp=control(work,'收下贴纸',...stampPositions[i],()=>{
    collected.add(i);
    try{localStorage.setItem('sanjiangyuan-stamps',JSON.stringify([...collected]));}catch{}
    drawStamps();
    showSavedStamp();
  });
  stamp.classList.add(i===1?'folio-stamp':'paper-stamp');
  stamp.dataset.exhibit=String(i+1);
  const label=document.createElement('span');
  if(i>=2){
    stamp.classList.add('printed-stamp');
    label.textContent='收下贴纸';
    stamp.append(label);
  }
  function showSavedStamp(){
    label.textContent='已收下贴纸';
    if(!label.parentElement) stamp.append(label);
    stamp.setAttribute('aria-label',label.textContent);
    stamp.disabled=true;
  }
  if(collected.has(i)) showSavedStamp();
  if(i===3 || i===4) {
    const rect=i===3?[0,67,22,32]:[80,40,18,15];
    control(work,'调研视频',...rect,()=>playResearchFilm(researchFilms[i]));
  }
  if(i===0) mountRocks();
  if(i===1) mountPhotoFolio();
  if(i===2) mountLeopard();
  if(i===3) mountHerderObjects();
  if(i===4) mountExpeditionCards();
  for(const step of [-1,1]){
    const next=(i+step+works.length)%works.length;
    const button=document.createElement('button');
    button.className='work-edge '+(step<0?'previous':'next');
    button.setAttribute('aria-label',(step<0?'上一':'下一')+'件作品：'+works[next][0]);
    button.onclick=()=>turnWork(step,true);
    work.append(button);
  }
  if(!work.open)work.showModal();
  prepareArtwork(work,[work,...work.querySelectorAll('img:not([hidden])')]);
}
document.querySelector('#stamps').onclick=()=>notice(collected.size?'已收集：'+[...collected].sort().map(i=>works[i][0]).join('、'):'打开作品，点击「收下贴纸」即可收藏。');
drawStamps();
const requestedWork = new URLSearchParams(location.search).get('work');
if (/^[1-5]$/.test(requestedWork)) openWork(Number(requestedWork)-1);
else hallFrame.select(0);
