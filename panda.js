const get=id=>document.getElementById(id);
const stickerNames=['竹笋与竹编','珙桐白苞','小队折叠地图','林间红外相机','矿石与新芽'];
const intros = [
  '沿着竹笋和竹编，探索熊猫的食物与村民的生活。',
  '了解与大熊猫共同生长的植物活化石——珙桐。',
  '跟随实践小队，探访大熊猫国家公园。',
  '沿巡护员的足迹，在红外影像里寻找林间动物。',
  '守山人在旧矿坡上栽下新苗，我们从这里追寻矿区复绿的足迹。'
];
const initialExhibit=new Map([['#bamboo',0],['#dove',1],['#book',1],['#map',2],['#patrol',3],['#mine',4]]).get(location.hash);
let active=initialExhibit??0;
function prepareBook(){
  const surface=document.querySelector(['#bamboo-exhibit','#dove-spread img','#map-exhibit img','#patrol-exhibit img','#mine-scene'][active]);
  prepareArtwork(get('book'),[surface]);
}

let collected=new Set();
try{collected=new Set(JSON.parse(localStorage.getItem('pandaStickers')||'[]').filter(n=>Number.isInteger(n)&&n>=0&&n<5))}catch{}
function heading(el,title){const [name,sub]=title.split('——');el.textContent=name;if(sub){const line=document.createElement('small');line.className='sub';line.textContent='——'+sub;el.append(line)}}

const hallFrame=createParkHall({
  stampImages:pandaWorks.map((_,i)=>'assets/stamp'+i+'.png'),
  root:get('hall'),key:'panda',items:pandaWorks.map((w,i)=>({title:w.title,intro:intros[i]})),
  exhibit:get('book'),onSelect:updateExhibit,onOpen:()=>openExhibit()
});
function select(i){hallFrame.select(i)}
function updateExhibit(i){
  active = i;
  get('page-surface').classList.remove('hint-pages');
  get('bamboo-exhibit').hidden = i !== 0;
  get('book').classList.toggle('bamboo-edition', i === 0);
  get('patrol-exhibit').hidden = i !== 3;
  get('book').classList.toggle('patrol-edition', i === 3);
  get('map-exhibit').hidden = i !== 2;
  get('book').classList.toggle('map-edition', i === 2);
  get('mine-scene').hidden = i !== 4;
  get('book').classList.toggle('mine-edition', i === 4);
  document.querySelectorAll('.page-edge').forEach((edge, index) => {
    const neighbor = (i + (index ? 1 : -1) + bookPages.length) % bookPages.length;
    edge.querySelector('img').src = 'assets/stamp' + neighbor + '.png';
    edge.setAttribute('aria-label', (index ? '下一' : '上一') + '手提箱作品：' + pandaWorks[neighbor].title);
  });
  const isDove = i === 1;
  get('dove-spread').hidden = !isDove;
  get('book').classList.toggle('dove-edition', isDove);
  get('book').setAttribute('aria-label', pandaWorks[i].title);
  if(get("book").open)prepareBook();
  const work = pandaWorks[i];
  heading(get('full'), work.title);
  get('description').textContent = bookPages[i].text;
  get('folio').textContent = (i + 1) + ' / ' + pandaWorks.length;
  get('book-stamp').src = 'assets/stamp' + i + '.png';
  
  
  get('plate-views').replaceChildren();
  bookPages[i].views.forEach(([name], index) => {
    const tab = document.createElement('button');
    tab.textContent = name;
    tab.onclick = () => displayPlate(index);
    get('plate-views').append(tab);
  });
  displayPlate(0);
  refresh();
}
function displayPlate(index) {
  const page = bookPages[active];
  const [label, caption] = page.views[index];
  get('plate-image').src = 'assets/book/' + page.art + index + '.jpg';
  get('plate-image').alt = label;
  get('plate-caption').textContent = caption;
  [...get('plate-views').children].forEach((tab, i) => tab.setAttribute('aria-pressed', i === index));
}
function refresh(){
  ['bamboo','dove','map','patrol','mine'].forEach((key,i)=>{
    const button=get(key+'-take');
    button.disabled=collected.has(i);
    button.textContent=button.disabled?'已收下贴纸':'收下贴纸';
    button.setAttribute('aria-label',button.textContent+'：'+stickerNames[i]);
  });
  hallFrame.renderStamps(collected,stickerNames);
  get('take').disabled=collected.has(active);
  get('take-label').textContent=collected.has(active)?'已收下贴纸':'收下贴纸';
  get('take').setAttribute('aria-label',get('take-label').textContent+'：'+stickerNames[active]);
}
function savePandaStamp(){
  try{
    const prior=JSON.parse(localStorage.getItem('pandaStickers')||'[]');
    for(const n of prior)if(Number.isInteger(n)&&n>=0&&n<5)collected.add(n);
  }catch{}
  collected.add(active);
  try{localStorage.setItem('pandaStickers',JSON.stringify([...collected]))}catch{}
  refresh();
}
function notes(){get('status').textContent=collected.size===5?'大熊猫国家公园的五枚贴纸已集齐。':'已收集 '+collected.size+' / 5 枚大熊猫国家公园贴纸';get('list').replaceChildren();pandaWorks.forEach((w,i)=>{const li=document.createElement('li');const img=new Image();img.src='assets/stamp'+i+'.png';img.alt='';img.style.filter=collected.has(i)?'none':'grayscale(1)';li.append(img,document.createTextNode(w.title));get('list').append(li)});get('notes').showModal()}
get('stamps').onclick=notes;get('dismiss').onclick=()=>get('notes').close();select(active);

