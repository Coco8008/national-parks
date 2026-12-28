// 棋盘与手记共用邮票。特效独立于棋盘，重绘或重播不影响游戏数据。
const boardEffects = (() => {
  const guide = new Map();
  let current;

  // 32 × 40 的手写数字，粗细变化直接画在轮廓中。
  const ink = [
    'M17 3 C34 1 30 36 15 37 C-2 39 0 6 17 3 Z M17 9 C9 9 5 32 15 31 C23 31 26 8 17 9 Z',
    'M5 12 Q12 8 17 3 Q22 2 21 7 L18 31 Q21 32 26 31 L25 36 Q14 35 6 37 L7 32 L12 31 L15 12 Q11 15 7 16Z',
    'M4 12 C8 -1 29 0 27 12 Q26 20 10 31 Q18 29 29 30 L27 36 Q17 34 5 37 L3 32 C6 26 23 16 21 10 Q17 4 9 15Z',
    'M5 6 Q16 2 26 4 L26 9 L17 17 C34 16 29 39 12 37 Q5 37 2 31 L7 27 C13 38 28 22 17 21 L10 22 L9 18 L19 9 L6 12Z',
    'M14 3 L20 5 L9 22 L18 21 L20 12 L25 11 L24 21 L30 20 L29 26 L23 26 L23 36 L16 37 L17 27 L3 28 L2 23Z',
    'M7 4 L28 3 L26 9 L12 10 L11 16 C32 10 33 37 14 37 Q5 37 2 31 L7 27 C14 39 30 16 10 22 L5 20Z',
    'M25 6 Q15 10 12 17 C30 9 35 36 16 37 C-3 38 0 11 22 1Z M16 21 C7 22 8 34 17 31 C24 29 24 19 16 21Z',
    'M4 5 L28 3 L29 8 Q19 20 14 37 L7 36 Q12 21 21 9 L4 12Z',
    'M15 3 C29 0 32 13 22 19 C36 28 22 41 10 36 Q-5 31 10 19 C0 14 5 4 15 3Z M16 16 C30 7 5 4 16 16Z M16 22 C-3 35 34 34 16 22Z',
    'M7 34 Q17 30 20 23 C2 31 -3 4 16 3 C35 2 32 29 10 39Z M16 19 C25 18 24 6 15 9 C8 11 8 21 16 19Z'
  ];

  function drawNumber(tile,n,r,c){
    // 使用位置决定笔势，避免每次更新棋盘时字形跳动。
    const seed=(r*43+c*31+r*c*7+n*13)%97;
    const angle=seed%17-8, scale=.94+(seed%11)/100;
    tile.classList.add('n'+n);
    tile.innerHTML='<svg class="ink-number" viewBox="0 0 40 44" role="img" aria-label="'+n+'">'
      +'<title>'+n+'</title><g transform="translate(20 22) rotate('+angle+') scale('+scale+') translate(-16 -20)">'
      +'<path fill-rule="evenodd" d="'+ink[n]+'"/></g></svg>';
  }

  function drawStamp(tile){
    const kind=tile.dataset.effect;
    const icon=guide.get(kind).cloneNode(true);
    if(kind==='bamboo')icon.classList.add('grove');
    tile.append(icon);
  }

  function clear(){
    current?.remove();
    current=null;
  }

  function play(kind,anchor){
    clear();
    const box=anchor.getBoundingClientRect();
    const fx=document.createElement('div');
    fx.className='pop-art fx-'+kind;
    fx.setAttribute('aria-hidden','true');
    const paper=['compass','paw','restore'].includes(kind);
    const medal=document.createElement('div');
    medal.className=paper?'paper-medal':'medallion';
    fx.append(medal);
    document.body.append(fx);
    if(paper)paperEffects.play(medal,kind);
    current=fx;
    const size=fx.offsetWidth;
    const margin=size*.065;
    const x=box.left+box.width/2;
    let left=x-size/2, top=box.top-size-margin;
    // 顶部空间不足时错开至斜侧，避免裁切或盖住触发格。
    if(top<margin && box.top<size+margin){
      left=x<innerWidth/2 ? box.right+margin : box.left-size-margin;
      fx.classList.add('side');
    }
    fx.style.left=Math.max(margin,Math.min(left,innerWidth-size-margin))+'px';
    fx.style.top=Math.max(margin,top)+'px';
    fx.style.transformOrigin=(x-parseFloat(fx.style.left))+'px '+(box.top+box.height/2-parseFloat(fx.style.top))+'px';
    fx.addEventListener('animationend',e=>{
      if(e.target===fx && current===fx)clear();
    });
  }

  document.querySelectorAll('.legend .icon').forEach(icon=>{
    const kind=icon.querySelector('use').getAttribute('href').slice('#stamp-'.length);
    guide.set(kind,icon);
    const preview=document.createElement('button');
    preview.className='preview-stamp';
    preview.type='button';
    preview.title='预览'+icon.nextElementSibling.firstChild.textContent+'动画';
    preview.setAttribute('aria-label',preview.title);
    icon.replaceWith(preview);
    preview.append(icon);
    const hint=preview.nextElementSibling.querySelector('small');
    preview.setAttribute('aria-description',hint.textContent);
    preview.onclick=()=>{
      play(kind,preview);
      if(!hint.getClientRects().length)toast(hint.textContent);
    };
  });
  window.addEventListener('resize',clear);
  return {drawNumber,drawStamp,play,clear};
})();
