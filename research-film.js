const playResearchFilm = (() => {
  const cinema = document.getElementById('mine-cinema');
  const film = document.getElementById('mine-film');
  const screen = document.getElementById('cinema-screen');
  const filmError = document.getElementById('film-error');
  let fallbackSrc = '';
  let inlinePlayback = false;
  let request = 0;
  const defaultError = filmError.textContent;
  function startPlayback() {
    const current = ++request;
    film.play().catch(error => {
      if (current !== request || !cinema.open || error.name === 'AbortError') return;
      if (error.name === 'NotSupportedError' && fallbackSrc) {
        tryFallback();
        return;
      }
      filmError.textContent = error.name === 'NotAllowedError' ? '点视频上的播放键继续观看。' : defaultError;
      filmError.hidden = false;
    });
  }
  function tryFallback() {
    if (!fallbackSrc || !cinema.open) return false;
    const src = fallbackSrc;
    fallbackSrc = '';
    filmError.hidden = true;
    film.src = src;
    startPlayback();
    return true;
  }
  const finishFilm = () => { if (cinema.open) cinema.close() };
  function playResearchFilm(video) {
    if (cinema.open) return;
    cinema.setAttribute('aria-label', video.title);
    film.setAttribute('aria-label', video.title);
    cinema.showModal();
    filmError.hidden = true;
    filmError.textContent = defaultError;
    inlinePlayback = Boolean(video.inline);
    const useWebm = video.webm && film.canPlayType('video/webm; codecs="vp9, opus"');
    const src = useWebm ? video.webm : video.src;
    fallbackSrc = useWebm ? video.src : '';
    if (film.getAttribute('src') !== src || film.error) film.src = src;
    if (!inlinePlayback && screen.requestFullscreen) {
      screen.requestFullscreen().catch(() => {});
    } else if (!inlinePlayback && film.webkitEnterFullscreen && film.readyState >= 1) {
      try { film.webkitEnterFullscreen() } catch {}
    }
    startPlayback();
  }
  document.getElementById('cinema-close').onclick = finishFilm;
  document.addEventListener('fullscreenchange', () => {
    if (!inlinePlayback && !document.fullscreenElement && cinema.open) finishFilm();
  });
  film.addEventListener('webkitendfullscreen', () => { if (!inlinePlayback) finishFilm(); });
  film.addEventListener('playing', () => {filmError.hidden = true});
  film.addEventListener('error', () => {
    if (film.error && cinema.open && !tryFallback()) {
      filmError.textContent = defaultError;
      filmError.hidden = false;
    }
  });
  cinema.addEventListener('close', () => {
    ++request;
    fallbackSrc = '';
    film.pause();
    if (document.fullscreenElement === screen) document.exitFullscreen().catch(() => {});
  });
  return playResearchFilm;
})();
