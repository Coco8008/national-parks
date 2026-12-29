(() => {
  if (window.top !== window) {
    document.documentElement.classList.add('embedded-game');
    return;
  }
  if (!matchMedia('(pointer: coarse)').matches) return;
  const portrait = matchMedia('(orientation: portrait)');
  const modal = typeof HTMLDialogElement !== 'undefined' && HTMLDialogElement.prototype.showModal;
  const entry = document.createElement(modal ? 'dialog' : 'div');
  entry.id = 'view-entry';
  entry.setAttribute('aria-label','横屏观看展览');
  const hint = document.createElement('p');
  hint.textContent = '请将手机横过来观看';
  const start = document.createElement('button');
  start.type = 'button';
  entry.append(hint,start);
  document.body.append(entry);
  let entered = document.body.hasAttribute('data-home');
  try { entered = entered || sessionStorage.getItem('entered-landscape') === '1'; } catch {}
  function sync() {
    hint.hidden = !portrait.matches;
    start.textContent = portrait.matches ? '点此横屏进入' : '进入展览';
    const show = portrait.matches || !entered;
    if (!show) {
      try { sessionStorage.setItem('entered-landscape','1'); } catch {}
    }
    if (!modal) entry.hidden = !show;
    else if (show && !entry.open) entry.showModal();
    else if (!show && entry.open) entry.close();
  }
  entry.addEventListener('cancel', event => event.preventDefault());
  start.onclick = () => {
    if (portrait.matches) {
      const page = location.pathname.split('/').pop() || 'index.html';
      location.replace('landscape.html#' + encodeURIComponent(page + location.search + location.hash));
      return;
    }
    entered = true;
    sync();
    if (document.fullscreenEnabled) document.documentElement.requestFullscreen().catch(() => {});
  };
  if (portrait.addEventListener) portrait.addEventListener('change',sync);
  else portrait.addListener(sync);
  sync();
})();
