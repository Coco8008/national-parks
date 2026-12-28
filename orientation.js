(() => {
  if (window.top !== window) {
    document.documentElement.classList.add('embedded-game');
    return;
  }
  const phone = matchMedia('(pointer: coarse)');
  if (!phone.matches) return;
  const portrait = matchMedia('(orientation: portrait)');
  const entry = document.createElement('dialog');
  entry.id = 'view-entry';
  entry.setAttribute('aria-label','横屏观看展览');
  const start = document.createElement('button');
  start.textContent = '进入展览';
  entry.append(start);
  document.body.append(entry);
  let entered = document.body.hasAttribute("data-home");
  try { entered = entered || sessionStorage.getItem('entered-landscape') === '1'; } catch {}
  function sync() {
    if (entered && !portrait.matches) { try { sessionStorage.setItem("entered-landscape","1"); } catch {} }
    if (portrait.matches || !entered) {
      if (!entry.open) entry.showModal();
    } else if (entry.open) entry.close();
  }
  entry.addEventListener('cancel', event => event.preventDefault());
  start.onclick = () => {
    entered = true;
    try { sessionStorage.setItem('entered-landscape','1'); } catch {}
    if (document.fullscreenEnabled) document.documentElement.requestFullscreen().catch(() => {});
    sync();
  };
  portrait.addEventListener('change',sync);
  sync();
})();
