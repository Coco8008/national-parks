const work = document.querySelector('#work');
const notice = document.querySelector('#notice');
const collect = document.querySelector('#collect');
const collectLabel = collect.querySelector('.sticker-caption') || collect;
const parkKey = document.querySelector('#hall').dataset.park;
const assetDir = 'assets/' + parkKey + '/';
const storageKey = parkKey + '-stamps';
let active = 0;
function readStamps() {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey));
    return new Set(Array.isArray(saved) ? saved.filter(id => works.some(w => w.id === id)) : []);
  } catch { return new Set(); }
}
let stamps = readStamps();
const hall = createParkHall({
  root: document.querySelector('#hall'), key: parkKey, items: works, exhibit: work,
  stampImages: works.map(w => assetDir + w.id + '-stamp.webp' + (parkKey === 'hainan' ? '?v=porcelain3' : parkKey === 'wuyi' ? '?v=exhibit-stickers' : '')),
  onSelect: () => {}, onOpen: openWork
});
function renderStamps() {
  hall.renderStamps(new Set(works.map((w, i) => stamps.has(w.id) ? i : -1).filter(i => i >= 0)), works.map(w => w.stamp));
  collect.disabled = stamps.has(works[active].id);
  collectLabel.textContent = collect.disabled ? '已收下贴纸' : '收下贴纸';
}
function openWork(i) {
  active = i;
  work.classList.remove('hint-pages');
  hall.select(i);
  const item = works[i];
  const photo = document.querySelector('#work-photo');
  const stage = document.querySelector('#art-stage');
  const illustrated = Boolean(stage && item.illustrate);
  work.classList.toggle('illustrated', illustrated);
  if (stage) {
    stage.replaceChildren();
    stage.hidden = !illustrated;
  }
  if (illustrated) {
    work.dataset.scene = item.id;
    item.illustrate(stage);
  } else {
    delete work.dataset.scene;
    photo.src = assetDir + item.id + '.jpg';
    photo.alt = '《' + item.title + '》布展图';
  }
  for (const [selector, step] of [['.previous', -1], ['.next', 1]]) {
    const neighbor = works[(i + step + works.length) % works.length];
    work.querySelector(selector).setAttribute('aria-label',
      (step < 0 ? '上一' : '下一') + '手提箱作品：' + neighbor.title);
  }
  document.querySelector('#work-title').textContent = item.title;
  document.querySelector('#work-intro').textContent = item.intro;
  renderStamps();
  if (!work.open) work.showModal();
  if(illustrated)prepareArtwork(work,[stage,...stage.querySelectorAll('img:not([hidden])')]);
}
function turn(step) { openWork((active + step + works.length) % works.length); }
work.querySelector('.previous').onclick = () => turn(-1);
work.querySelector('.next').onclick = () => turn(1);
work.addEventListener('keydown', event => {
  if (event.target.closest('video, [role=slider]')) return;
  if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
    event.preventDefault();
    turn(event.key === 'ArrowLeft' ? -1 : 1);
  }
});
if (parkKey === 'wuyi') {
  let start;
  work.addEventListener('touchstart', event => {
    start = event.touches.length === 1 && !event.target.closest('button,video')
      ? event.touches[0] : null;
  }, {passive:true});
  work.addEventListener('touchend', event => {
    if (!start) return;
    const dx = event.changedTouches[0].clientX - start.clientX;
    const dy = event.changedTouches[0].clientY - start.clientY;
    start = null;
    if (Math.abs(dx) > 65 && Math.abs(dx) > 2 * Math.abs(dy)) turn(dx < 0 ? 1 : -1);
  }, {passive:true});
  work.addEventListener('touchcancel', () => { start = null; });
}
collect.onclick = () => {
  work.classList.add('hint-pages');
  stamps = new Set([...readStamps(), ...stamps, works[active].id]);
  try { localStorage.setItem(storageKey, JSON.stringify([...stamps])); } catch {}
  renderStamps();
};
window.addEventListener('storage', event => {
  if (event.key === storageKey || event.key === null) {
    stamps = readStamps();
    renderStamps();
  }
});
function showNotice(title, text) {
  notice.querySelector('form button').textContent = work.open ? '返回作品' : '返回展厅';
  notice.querySelector('h2').textContent = title;
  notice.querySelector('p').textContent = text;
  notice.showModal();
}
document.querySelector('#stamps').onclick = () => {
  const names = works.filter(w => stamps.has(w.id)).map(w => w.stamp);
  showNotice('贴纸收集　' + stamps.size + ' / 5', names.length ? names.join('、') : '打开作品，点击「收下贴纸」即可收藏。');
};
hall.select(0);
renderStamps();
const requested = new URLSearchParams(location.search).get('work');
if (/^[1-5]$/.test(requested)) openWork(Number(requested) - 1);
