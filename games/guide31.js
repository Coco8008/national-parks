// 封面手记在原页面打开，关闭时保留封面、选关和动画状态。
(() => {
  const start=document.querySelector('#start');
  if (!start) return;
  const launch=start.closest('.launch') || document.createElement('div');
  if(!launch.parentElement){start.before(launch);launch.append(start)}
  launch.classList.add('cover-actions');
  const back=document.createElement('button');
  back.type='button'; back.textContent='‹ 重选游戏'; back.className='choose-again';
  back.onclick=()=>document.querySelector('.exhibit-tools .active').click();
  launch.append(back);
  const park=document.querySelector('script[data-park]').dataset.park;
  const trigger=document.querySelector('#openGuide,#help');
  if(!trigger)return;
  let guide=document.querySelector('#pandaGuide,#guide');
  if(!guide){
    guide=document.createElement('dialog');
    guide.id='fieldGuide';
    guide.innerHTML='<h2>玩法手记</h2>'+(park==='tiger'?
      '<p>轻触泡泡放入七格收集槽，三个同类自动消除。优先凑齐已有的同类，七格占满仍未消除，巡护就会结束。</p><p>每段清空后进入下一段。泡泡会从互相避让到部分交叠，最后相互穿过。按住可暂停漂浮。</p><p>每组三消得 5 分。点击红圈答题，答对得 5 分。50 分时生态桥连通，鹿群过桥时也能收集。消除 18 组、答对 2 题，满 100 分完成巡护。</p>':
      '<p>从河源湿地出发，经过雪山，最后抵达岩山栖息地。</p><p>藏羚羊会自动奔跑，收集地面物品。路牌变绿时轻触屏幕跳跃，碰到障碍会失去一颗心。</p><p>每关有 18 项收集目标，每项得 4 分，超出目标不再加分。跑完全程再得 28 分，每关满分 100 分。抵达终点可以解锁生态知识卡。</p>');
    document.body.append(guide);
  }
  guide.classList.add('park-notes');
  guide.setAttribute('aria-label','玩法手记');
  trigger.setAttribute('aria-haspopup','dialog');
  trigger.setAttribute('aria-controls',guide.id);
  if(guide.id!=='pandaGuide'){
    const form=document.createElement('form');form.method='dialog';
    form.innerHTML='<button value="play">开始游戏</button><button value="back">返回封面</button>';
    guide.querySelector('#ok')?.remove();
    guide.append(form);
    guide.addEventListener('close',()=>{if(guide.returnValue==='play')start.click()});
  }
  const opener=park==='tiger'?document.querySelector('#notes'):trigger;
  opener.addEventListener('click',event=>{
    event.preventDefault();event.stopImmediatePropagation();
    const play=guide.querySelector('[value=play]');
    play.disabled=start.disabled;
    guide.returnValue='';guide.showModal();guide.scrollTop=0;
  },true);
  new MutationObserver(()=>guide.querySelector('[value=play]').disabled=start.disabled).observe(start,{attributes:true,attributeFilter:['disabled']});
  guide.addEventListener('keydown',e=>e.stopPropagation());
})();
