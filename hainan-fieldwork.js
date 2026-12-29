const rainforestNotes = [
  {id:'leaf', name:'叶形便签'}, {id:'drop', name:'水滴便签'}, {id:'ridge', name:'山形便签'}
];
const rainforestMessages = ['让种子落回泥土里','把鸟鸣留给清晨','愿山风常绿','愿溪水常清','让幼苗慢慢长大','我会轻轻走过','只带走雨林的记忆','下次再来听雨'];
const messageLines = ['让种子\n落回泥土里','把鸟鸣\n留给清晨','愿山风\n常绿','愿溪水\n常清','让幼苗\n慢慢长大','我会\n轻轻走过','只带走\n雨林的记忆','下次\n再来听雨'];
const souvenirKey = 'hainan-journal-souvenir';
const noteImage = id => 'assets/hainan/note-' + id + '.webp';

function showRainforestJournal(stage) {
  let saved;
  try {saved = JSON.parse(localStorage.getItem(souvenirKey));} catch {}
  let shape = rainforestNotes.some(n => n.id === saved?.shape) ? saved.shape : 'leaf';
  let message = rainforestMessages.includes(saved?.message) ? saved.message : rainforestMessages[0];
  stage.innerHTML = `
    <button class="journal-video" aria-haspopup="dialog" aria-label="调研视频：雨林特种兵的一天"></button>
    <div class="note-designs" role="group" aria-label="选一张便签"></div>
    <div class="note-messages" role="group" aria-label="选一句留言"></div>
    <button class="make-note" aria-label="生成纪念贴纸"></button>
    <output class="map-souvenir" aria-live="polite"><img alt=""><span></span></output>`;
  const designs = stage.querySelector('.note-designs');
  const messages = stage.querySelector('.note-messages');
  const result = stage.querySelector('.map-souvenir');
  function updateChoices() {
    [...designs.children].forEach((b,i)=>b.setAttribute('aria-pressed', String(rainforestNotes[i].id === shape)));
    [...messages.children].forEach((b,i)=>b.setAttribute('aria-pressed', String(rainforestMessages[i] === message)));
  }
  rainforestNotes.forEach(note => {
    const button = document.createElement('button');
    button.setAttribute('aria-label',note.name);
    const img = new Image();
    img.alt = '';
    img.src = noteImage(note.id);
    button.append(img);
    button.onclick = () => {shape = note.id; updateChoices();};
    designs.append(button);
  });
  rainforestMessages.forEach((phrase,index) => {
    const button = document.createElement('button');
    button.setAttribute('aria-label',phrase);
    if (!index) button.textContent = phrase;
    button.onclick = () => {message = phrase; updateChoices();};
    messages.append(button);
  });
  function placeNote() {
    result.dataset.shape = shape;
    result.querySelector('img').src = noteImage(shape);
    result.querySelector('span').textContent = messageLines[rainforestMessages.indexOf(message)];
    result.setAttribute('aria-label','纪念贴纸，' + rainforestNotes.find(n=>n.id === shape).name + '，' + message);
  }
  updateChoices();
  placeNote();
  stage.querySelector('.make-note').onclick = () => {
    placeNote();
    try {localStorage.setItem(souvenirKey,JSON.stringify({shape,message}));} catch {}
    document.querySelector('#collect').click();
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches)
      result.animate([{opacity:.25,transform:'translateY(-6%)'},{opacity:1,transform:'translateY(0)'}],{duration:250});
  };
  stage.querySelector('.journal-video').onclick = () => playHainanFilm('field-day.mp4','雨林特种兵的一天');
}

const hainanSpecies = [
  {name:'海南长臂猿', image:'hainan-gibbon-branch', detail:'成年雌猿毛色金黄，头顶有黑斑。'},
  {name:'白鹇', image:'silver-pheasant', detail:'雄鸟脸红，白色长尾向后垂。'},
  {name:'海南山鹧鸪', image:'hill-partridge', detail:'脸颊有白斑，喉部呈橙褐色。'},
  {name:'海南坡鹿', image:'elds-deer', detail:'背部中央有一道深色纵纹。'},
  {name:'海南孔雀雉', image:'peacock-pheasant', detail:'雄鸟的翅羽与尾羽有眼状斑。'}
];

function showRainforestWildlife(stage) {
  stage.innerHTML = `
    <button class="wild-video" aria-haspopup="dialog" aria-label="调研视频：热带雨林的海南限定款"></button>
    <section class="species-info" aria-live="polite" aria-atomic="true"></section>
    <button class="atlas-tab" aria-label="动物图鉴，切换物种"></button>
    <button class="next-species" aria-label="换一张动物图鉴"></button>
    <button class="wild-listen" aria-label="听海南长臂猿的野外录音" aria-pressed="false"></button>
    <audio preload="none" src="assets/hainan/gibbon-call.wav"></audio>
    <small class="recording-credit" hidden>霸王岭野外录音节选 · Dufourq 等 · <a href="https://doi.org/10.5281/zenodo.6328319" target="_blank" rel="noopener">录音来源</a> · <a href="https://creativecommons.org/licenses/by-nc-sa/4.0/" target="_blank" rel="noopener">CC BY-NC-SA 4.0</a></small>`;
  const info = stage.querySelector('.species-info');
  const dialog = stage.closest('dialog');
  const cinema = document.querySelector('#rainforest-cinema');
  let index = 0;
  let timer;
  function scheduleCard() {
    clearTimeout(timer);
    if (!document.hidden && !cinema.open && info.isConnected) {
      timer = setTimeout(nextCard, 4000);
    }
  }
  function nextCard() {
    index = (index + 1) % hainanSpecies.length;
    changeCard();
  }
  // Load each cutout before replacing the complete card, including both captions.
  const cards = hainanSpecies.map(species => {
    const image = new Image();
    image.alt = '';
    image.src = 'assets/hainan/card-' + species.image + '.webp';
    return image;
  });
  async function changeCard() {
    clearTimeout(timer);
    const current = index;
    const species = hainanSpecies[current];
    const image = cards[current];
    try {
      await image.decode();
    } catch {
      if (current === index && info.isConnected) {
        if (!info.childElementCount) info.textContent = '图鉴加载失败，请点击换一张';
        scheduleCard();
      }
      return;
    }
    if (current !== index || !info.isConnected) return;
    const title = document.createElement('strong');
    const detail = document.createElement('span');
    title.textContent = species.name;
    detail.textContent = species.detail;
    info.replaceChildren(image, title, detail);
    scheduleCard();
  }
  changeCard();
  for (const button of stage.querySelectorAll('.atlas-tab,.next-species')) {
    button.onclick = nextCard;
  }
  const recording = stage.querySelector('audio');
  const listen = stage.querySelector('.wild-listen');
  const credit = stage.querySelector('.recording-credit');
  function stop() {recording.pause(); recording.currentTime = 0; listen.setAttribute('aria-pressed','false');}
  listen.onclick = () => {
    if (!recording.paused) {stop();return;}
    credit.hidden = false;
    recording.play().then(()=>listen.setAttribute('aria-pressed','true')).catch(()=>showNotice('录音暂时无法播放','请再点一次“听声音”。'));
  };
  recording.onended = stop;
  // The shared exhibit dialog remains mounted when moving to the next work.
  function cleanup() {
    clearTimeout(timer);
    stop();
    observer.disconnect();
    dialog.removeEventListener('close', cleanup);
    cinema.removeEventListener('close', scheduleCard);
    document.removeEventListener('visibilitychange', scheduleCard);
  }
  cinema.addEventListener('close', scheduleCard);
  document.addEventListener('visibilitychange', scheduleCard);
  const observer = new MutationObserver(()=>{if (!recording.isConnected) cleanup();});
  observer.observe(stage,{childList:true});
  dialog.addEventListener('close',cleanup);
  stage.querySelector('.wild-video').onclick = () => {
    clearTimeout(timer);
    stop();
    playHainanFilm('rainforest-wildlife.mp4','热带雨林的海南限定款');
  };
}
