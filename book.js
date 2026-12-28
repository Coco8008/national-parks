const book = get('book');
const album = get('album');
const spread = get('spread');
function hintPageEdges() {
  const surface = get('page-surface');
  surface.classList.remove('hint-pages');
  void surface.offsetWidth;
  surface.classList.add('hint-pages');
}
function openExhibit() {
  if (!book.open) book.showModal();
  book.scrollTop = 0;
}
get('open').onclick = openExhibit;
get('back').onclick = () => book.close();

function turnPage(step) {
  if (!book.open) return;
  select((active + step + bookPages.length) % bookPages.length);
  book.scrollTop = 0;
}
get('prev').onclick = () => turnPage(-1);
get('next').onclick = () => turnPage(1);
book.addEventListener('keydown', event => {
  if (event.target.closest('video, [role=slider]')) return;
  if (event.key !== 'ArrowLeft' && event.key !== 'ArrowRight') return;
  event.preventDefault();
  turnPage(event.key === 'ArrowLeft' ? -1 : 1);
});
for (const surface of [spread, get('dove-spread')]) {
  let touchStart;
  surface.addEventListener('touchstart', event => {
    touchStart = event.touches.length === 1 && !event.target.closest('button, video') ? event.touches[0] : null;
  }, {passive:true});
  surface.addEventListener('touchend', event => {
    if (!touchStart) return;
    const dx = event.changedTouches[0].clientX - touchStart.clientX;
    const dy = event.changedTouches[0].clientY - touchStart.clientY;
    touchStart = null;
    if (Math.abs(dx) > 65 && Math.abs(dx) > 2 * Math.abs(dy)) turnPage(dx < 0 ? 1 : -1);
  }, {passive:true});
  surface.addEventListener('touchcancel', () => {touchStart = null;});
}

function clearMedia() {
  const player = album.querySelector('video');
  if (player) {
    player.pause();
    player.removeAttribute('src');
    player.load();
  }
  get('album-content').replaceChildren();
}
function displayAlbum(type) {
  clearMedia();
  const page = bookPages[active];
  const content = get('album-content');
  const isVideo = type === 'video';
  get('photos').setAttribute('aria-pressed', !isVideo);
  get('video').setAttribute('aria-pressed', isVideo);
  content.className = isVideo ? 'film ' + page.orientation : 'photo-sheet';
  if (!isVideo && page.photos.length) {
    for (const photo of page.photos) {
      const image = new Image();
      image.src = photo.src;
      image.alt = photo.caption;
      content.append(image);
    }
  } else if (isVideo && page.video) {
    const player = document.createElement('video');
    player.controls = true;
    player.playsInline = true;
    player.preload = 'metadata';
    player.src = page.video.src;
    player.setAttribute('aria-label', page.video.title);
    const caption = document.createElement('p');
    caption.textContent = page.video.title;
    content.append(player, caption);
  } else {
    const blank = document.createElement('div');
    blank.className = 'empty-mount';
    blank.textContent = isVideo ? '实地视频待补充' : '调研照片待补充';
    content.append(blank);
  }
}
get('album-open').onclick = () => {
  get('album-title').textContent = pandaWorks[active].title.split('——')[0] + ' · 实地影像';
  displayAlbum(bookPages[active].video ? 'video' : 'photos');
  album.showModal();
  album.scrollTop = 0;
};
get('photos').onclick = () => displayAlbum('photos');
get('video').onclick = () => displayAlbum('video');
get('album-back').onclick = () => album.close();
album.addEventListener('close', clearMedia);
book.addEventListener('close', () => spread.querySelector('.turning')?.remove());

get('dove-spread').addEventListener('click', event => {
  const part = event.target.closest('[data-part]')?.dataset.part;
  if (part) {
    const callout = get('flower-callout');
    const anchor = part === 'head' ? [382,285] :
      event.target.closest('.bract-upper') ? [259,207] : [476,444];
    const [x,y] = anchor;
    callout.hidden = false;
    callout.querySelector('polyline').setAttribute('points', x+','+y+' 665,'+y+' 697,597');
    callout.querySelector('circle').setAttribute('cx', x);
    callout.querySelector('circle').setAttribute('cy', y);
    callout.querySelector('strong').textContent = part === 'head' ? '花序' : '苞片';
    callout.querySelector('aside span').textContent = part === 'head'
      ? '许多细小的花聚在一起，形成枝头的球状花序。'
      : '一长一短的白色苞片生在花序旁，展开时像白鸽的双翼。';
  }
  const action = event.target.closest('[data-dove]')?.dataset.dove;
  if (action === 'back') book.close();
  if (action === 'take') get('take').click();
});
const diaryCaptions = {
  research: '实践调研 · 探访珙桐幽谷',
  interview: '采访记录 · 采访巡护员',
  exhibition: '社区展览 · 手提箱展出'
};
for (const button of document.querySelectorAll('[data-photo]')) {
  button.onclick = () => {
    const key = button.dataset.photo;
    const dialog = get('diary-photo');
    const photo = dialog.querySelector('img');
    photo.src = 'assets/field/diary-' + key + '.png';
    photo.alt = diaryCaptions[key];
    get('photo-title').textContent = diaryCaptions[key];
    dialog.showModal();
  };
}

// Allow a shared link to open the exhibition at the dove-tree spread.
if (location.hash === '#map') select(2);
if (['#dove', '#book'].includes(location.hash)) select(1);
if (['#book', '#dove', '#map'].includes(location.hash)) book.showModal();
