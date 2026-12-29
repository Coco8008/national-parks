(() => {
  const park = document.querySelector('script[data-park]')?.dataset.park || (document.querySelector('#home .hall') ? 'sanjiangyuan' : 'panda');
  const chiru = park === 'sanjiangyuan';
  const screen = document.querySelector(chiru ? '#home' : '#welcome');
  const embedded = window.parent !== window && new URLSearchParams(location.search).get('exhibit') === '1';
  const notify = parkCover => parent.postMessage({parkCover}, location.protocol === 'file:' || location.origin === 'null' ? '*' : location.origin);
  const header = document.createElement('div');
  header.className = 'exhibit-tools';
  header.setAttribute('role','navigation');
  header.setAttribute('aria-label','主导航');
  header.innerHTML = `
    <a target="_top" class="series" href="../../index.html#${park}">手提箱快闪行动展览系列<span>｜国家公园科普宣传推介活动</span></a>
    <a target="_top" href="../../${park}.html">线上展览</a>
    <a target="_top" href="../../events.html#${park}">线下快闪</a>
    <button type="button" class="active" aria-current="page">小游戏</button>
    <a target="_top" href="../../index.html?panel=contact#${park}">联系我们</a>`;
  // 同页锚点跳转时也要收起游戏框架。
  if (embedded) header.addEventListener('click', event => {
    if (event.target.closest('a') && !event.metaKey && !event.ctrlKey) notify('leave');
  });
  header.querySelector('button').onclick = () => {
    if (embedded) notify('back');
    else location.assign('../../index.html?panel=games#' + park);
  };
  document.querySelector('.hall').prepend(header);
  const landscape = document.querySelector('.routeNote img');
  if (landscape) document.documentElement.style.setProperty('--scene-image','url("' + landscape.src + '")');
  function sync() {
    const cover = chiru ? !screen.classList.contains('in-game') : !screen.hidden;
    document.documentElement.classList.toggle('on-cover', cover);
    header.inert = chiru && !document.querySelector('#stage').hidden;
    if (embedded) notify(cover ? 'show' : 'hide');
  }
  const observer = new MutationObserver(sync);
  observer.observe(screen,{attributes:true,attributeFilter:[chiru?'class':'hidden']});
  if (chiru) observer.observe(document.querySelector('#stage'),{attributes:true,attributeFilter:['hidden']});
  sync();
})();
