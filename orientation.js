(() => {
  if (top !== window) {
    if (window.frameElement?.id !== 'landscape-view') document.documentElement.classList.add('embedded-game');
    return;
  }
  if (!matchMedia('(pointer: coarse)').matches) return;
  // 在首帧前进入横向画布，保留展厅、作品和开场参数。
  const page = location.pathname.split('/').pop() || 'index.html';
  document.documentElement.hidden = true;
  location.replace('landscape.html?v=lock3#' + encodeURIComponent(page + location.search + location.hash));
  addEventListener('pageshow', e => { if (e.persisted) document.documentElement.hidden = false; });
})();
