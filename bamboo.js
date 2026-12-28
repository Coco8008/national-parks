const bamboo = get('bamboo-exhibit');
get('bamboo-back').onclick = () => book.close();
get('bamboo-video').onclick = () => playResearchFilm(bookPages[0].video);
get('bamboo-take').onclick = () => get('take').click();
function bambooNote(title, copy) {
  get('bamboo-note-title').textContent = title;
  get('bamboo-note-copy').textContent = copy;
  get('bamboo-note').showModal();
}
get('bamboo-holder').onclick = () => bambooNote('方竹笔筒','顺着深棕色筒口看一圈：四条边在转角处微微收圆。再沿着筒壁向下看，竹纹和笔筒一样纵向延伸。');
get('bamboo-tea').onclick = () => bambooNote('竹制茶具','展箱里，浅竹色圆筒收着几件细长的茶具。对照旁边的方竹笔筒，找一找它们的筒口和颜色有什么不同。');
const handle = get('weave-handle');
let woven = 0, startDrag;
function weave(value) {
  const previous = woven;
  woven = Math.min(1,Math.max(0,value));
  const strip = get('woven-strip');
  if (woven === 1 && previous < 1) hintPageEdges();
  strip.hidden = !woven;
  strip.style.setProperty('--woven',(34.6 + 65.4 * woven) + '%');
  handle.style.width = (31.5 + 29.5 * woven) + '%';
  handle.setAttribute('aria-valuenow',Math.round(woven * 100));
  handle.setAttribute('aria-valuetext',woven === 1 ? '这一行已编好' : Math.round(woven * 100) + '%');
  get('weave-reset').hidden = woven < 1;
}
handle.onpointerdown = e => {
  if (!e.isPrimary || e.button !== 0) return;
  startDrag = {id:e.pointerId,x:e.clientX,value:woven};
  handle.setPointerCapture(e.pointerId);
};
handle.onpointermove = e => {
  if (startDrag?.id === e.pointerId) weave(startDrag.value + (e.clientX - startDrag.x)/(bamboo.clientWidth*.295));
};
handle.onlostpointercapture = () => {startDrag = null};
handle.onkeydown = e => {
  const values = {ArrowLeft:woven-.1,ArrowRight:woven+.1,Home:0,End:1};
  if (!(e.key in values)) return;
  e.preventDefault();e.stopPropagation();weave(values[e.key]);
};
get('weave-reset').onclick = () => {weave(0);handle.focus()};
if (location.hash === '#bamboo') {select(0);book.showModal()}
