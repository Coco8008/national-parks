const welcome = document.querySelector('#welcome');
const playing = document.querySelector('#playing');
const board = playing.querySelector('iframe');
const start = document.querySelector('#start');
const back = document.querySelector('#back');
// 棋盘弹窗的灰色遮罩只在 iframe 内，外侧的纸绘装饰同步压暗。
window.addEventListener('message',event=>{
  if(event.source!==board.contentWindow || event.data?.type!=='patrol-dialog')return;
  playing.classList.toggle('dialog-open',event.data.open===true);
});
start.onclick = () => {
  playing.classList.remove('dialog-open');
  welcome.hidden = true;
  playing.hidden = false;
  window.scrollTo(0,0);
  board.src = 'panda-board.html?v=fast45c#play';
  back.focus({preventScroll:true});
};
back.onclick = () => {
  board.removeAttribute('src');
  playing.hidden = true;
  welcome.hidden = false;
  start.focus({preventScroll:true});
};

const guide = document.querySelector('#pandaGuide');
document.querySelector('#openGuide').onclick = () => {
  guide.returnValue = '';
  guide.showModal();
  guide.scrollTop = 0;
};
guide.onclose = () => {
  if (guide.returnValue === 'play') start.click();
};
