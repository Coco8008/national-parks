const mineScene = get('mine-scene');
const cart = get('mine-cart');
const workerQuote = get('worker-quote');
const stops = ['矿山记忆', '山地修复', '竹林新生'];
// Start at the first brass marker and finish at the bamboo marker.
const trackStart = 385 / 1672;
const trackLength = 856 / 1672;
let progress = 0;
let drag = null;

function moveCart(value) {
  const previous = progress;
  progress = Math.max(0, Math.min(1, value));
  if (progress === 1 && previous < 1) hintPageEdges();
  const stage = progress >= .94 ? 2 : progress >= .46 ? 1 : 0;
  mineScene.classList.toggle('cart-moving', progress > 0);
  cart.style.setProperty('--ore-scale', 1 - progress);
  cart.style.left = (100 * (trackStart + trackLength * progress)) + '%';
  cart.setAttribute('aria-valuenow', Math.round(progress * 100));
  cart.setAttribute('aria-valuetext', stops[stage] + '，' + Math.round(progress * 100) + '%');
  cart.querySelector('.drag-tag').hidden = progress > .02;
  if (workerQuote.dataset.stage === String(stage)) return;
  workerQuote.dataset.stage = stage;
  workerQuote.hidden = stage === 0;
  workerQuote.classList.toggle('end', stage === 2);
  workerQuote.replaceChildren();
  if (stage === 1) {
    const date = document.createElement('strong');
    date.textContent = '2017矿业关停，';
    workerQuote.append(date, '曾经熟悉的产业逐渐退出我们的生活，我们的未来要往哪里走？');
  } else if (stage === 2) {
    workerQuote.textContent = '山还是那座山，只是我们改变了与山之间的相处模式';
  }
}
cart.addEventListener('pointerdown', event => {
  if (!event.isPrimary || event.button !== 0) return;
  drag = { id:event.pointerId, x:event.clientX, progress };
  cart.setPointerCapture(event.pointerId);
});
cart.addEventListener('pointermove', event => {
  if (drag?.id !== event.pointerId) return;
  moveCart(drag.progress + (event.clientX - drag.x) / (mineScene.clientWidth * trackLength));
});
cart.addEventListener('lostpointercapture', () => { drag = null });
cart.addEventListener('keydown', event => {
  const values = {ArrowLeft:progress-.05, ArrowRight:progress+.05, Home:0, End:1};
  if (!(event.key in values)) return;
  event.preventDefault();
  event.stopPropagation();
  moveCart(values[event.key]);
});
mineScene.querySelectorAll('.mine-stops button').forEach((stop, i) => {
  stop.onclick = () => moveCart(i / 2);
});
moveCart(0);
get('mine-back').onclick = () => book.close();
get('mine-take').onclick = () => get('take').click();
get('ore-open').onclick = () => get('ore-note').showModal();

get('mine-camera').onclick = () => playResearchFilm(bookPages[4].video);
get('map-back').onclick = () => book.close();
get('map-film-open').onclick = () => playResearchFilm(bookPages[2].video);
get('map-take').onclick = () => get('take').click();
const photo = get('dove-photo');
photo.ondblclick = () => playResearchFilm(bookPages[1].video);
let lastTouch = 0;
photo.onclick = event => {
  if (event.detail === 0) playResearchFilm(bookPages[1].video);
};
photo.onpointerup = event => {
  if (event.pointerType !== 'touch') return;
  const now = performance.now();
  if (lastTouch && now - lastTouch < 420) playResearchFilm(bookPages[1].video);
  lastTouch = now;
};
for (const edge of document.querySelectorAll('.page-edge')) {
  edge.onclick = () => turnPage(edge.classList.contains('following') ? 1 : -1);
}
book.addEventListener('close', () => moveCart(0));
if (location.hash === '#mine') { select(4); book.showModal() }

if (location.hash === '#map') { select(2); book.showModal() }

get('patrol-film-open').onclick = () => playResearchFilm(bookPages[3].video);
const patrolChoices = document.querySelectorAll('.patrol-choice');
for (const choice of patrolChoices) {
  choice.onclick = () => {
    for (const item of patrolChoices) item.setAttribute('aria-pressed', String(item === choice));
    get('patrol-feedback').textContent = choice.getAttribute('aria-label') === '羚牛'
      ? '答对了，是羚牛。' : '再看看头顶的角，试一次。';
  };
}
get('patrol-back').onclick = () => book.close();
get('patrol-observe').onclick = () => get('patrol-card').showModal();
get('patrol-take').onclick = () => get('take').click();
if (location.hash === '#patrol') { select(3); book.showModal() }
