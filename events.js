(() => {
  const album = document.querySelector('.album');
  const leaf = album.querySelector('.leaf');
  const photos = leaf.querySelector('.photos');
  const title = leaf.querySelector('h1');
  const menus = [...album.querySelectorAll('.places details')];
  const filters = album.querySelectorAll('.filter button');
  const previous = document.getElementById('prev');
  const next = document.getElementById('next');
  const older = document.getElementById('older');
  const newer = document.getElementById('newer');
  const groupSize = 4;
  const { compare } = new Intl.Collator('zh-CN-u-co-pinyin', { numeric: true });
  // 按 GB/T 2260 的六位行政区划代码排列地区，同一地区内再按站名拼音排列。
  const regionCodes = { 北京: 110000, 衡水: 131100, 长沙: 430100, 深圳: 440300, 贵阳: 520100, 澳门: 820000 };
  const sortedStations = [...eventStations].sort((a, b) => {
    if (Boolean(a.opening) !== Boolean(b.opening)) return a.opening ? -1 : 1;
    const category = Number(a.type === '社区') - Number(b.type === '社区');
    return category || (regionCodes[a.city] ?? Infinity) - (regionCodes[b.city] ?? Infinity)
      || compare(a.city ?? '', b.city ?? '') || compare(a.name, b.name);
  });
  const stationLabel = station => station.city ? station.city + '-' + station.name : station.name;
  let stations = sortedStations;
  let current = 0;
  let group = 0;

  function closeMenus() {
    menus.forEach(menu => { menu.open = false; });
  }

  function renderDirectory() {
    for (const menu of menus) {
      const choices = menu.querySelector('.choices');
      choices.replaceChildren();
      stations.forEach((station, index) => {
        const kind = station.type === '社区' ? '社区' : '校园';
        if (kind !== menu.dataset.kind) return;
        const button = document.createElement('button');
        button.textContent = stationLabel(station);
        if (index === current) button.setAttribute('aria-current', 'location');
        button.onclick = () => {
          closeMenus();
          visit(index);
          menu.querySelector('summary').focus();
        };
        choices.append(button);
      });
      menu.hidden = !choices.childElementCount;
      menu.classList.toggle('selected', !!choices.querySelector('[aria-current]'));
    }
  }

  function renderPhotos() {
    const all = stations[current]?.photos ?? [];
    const visible = all.slice(group * groupSize, (group + 1) * groupSize);
    photos.dataset.count = visible.length;
    const portrait = photo => photo.height > photo.width;
    photos.dataset.layout = visible.every(portrait) ? 'portraits'
      : visible.length === 3 && portrait(visible[0]) ? 'portrait-lead' : 'standard';
    photos.replaceChildren(...visible.map(photo => {
      const figure = document.createElement('figure');
      const img = new Image();
      img.alt = photo.alt ?? '';
      if (photo.mobile && photo.width > 768) {
        // Reserve more source pixels for landscape photos cropped into tall frames.
        img.sizes = visible.length === 1 ? '50vw' : '32vw';
        img.srcset = photo.mobile + ' 768w, ' + photo.src + ' ' + photo.width + 'w';
      }
      img.src = photo.src;
      figure.append(img);
      return figure;
    }));
    if (!visible.length) {
      const message = document.createElement('p');
      message.textContent = stations.length ? '本站照片待补充' : '暂无此类展览地点';
      photos.append(message);
    }
    const pages = Math.ceil(all.length / groupSize);
    document.getElementById('groups').hidden = pages < 2;
    document.getElementById('counter').textContent = pages ? (group + 1) + ' / ' + pages : '';
    older.disabled = group === 0;
    newer.disabled = group + 1 >= pages;
  }

  function renderStation() {
    album.querySelector('.turning')?.remove();
    leaf.getAnimations().forEach(animation => animation.cancel());
    const station = stations[current];
    title.textContent = station ? stationLabel(station) : '展览地点';
    title.classList.toggle('long-name', title.textContent.length > 15);
    title.title = title.textContent;
    previous.disabled = current === 0;
    next.disabled = current + 1 >= stations.length;
    renderDirectory();
    group = 0;
    renderPhotos();
  }

  function visit(index) {
    if (!stations[index] || index === current) return;
    const direction = index > current ? 1 : -1;
    const reducedMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
    const outgoing = reducedMotion ? null : leaf.cloneNode(true);
    current = index;
    renderStation();
    closeMenus();
    if (!outgoing) return;

    outgoing.classList.add('turning');
    outgoing.inert = true;
    outgoing.setAttribute('aria-hidden', 'true');
    outgoing.style.setProperty('--direction', direction);
    leaf.after(outgoing);

    // 纸纹在底图上固定，只过渡页内图文。
    const rest = { opacity: 1, transform: 'translateX(0)' };
    const ease = 'cubic-bezier(.25,.1,.25,1)';
    outgoing.animate([
      rest, { opacity: 0, transform: 'translateX(' + (-direction * .45) + 'cqw)' }
    ], { duration: 310, easing: ease }).onfinish = () => outgoing.remove();
    leaf.animate([
      { opacity: 0, transform: 'translateX(' + (direction * .65) + 'cqw)' }, rest
    ], { duration: 440, easing: ease });
  }

  function changeGroup(delta) {
    const target = group + delta;
    if (target < 0 || target * groupSize >= (stations[current]?.photos.length ?? 0)) return;
    group = target;
    renderPhotos();
  }

  filters.forEach(button => {
    button.onclick = () => {
      const type = button.textContent;
      const last = stations[current];
      stations = type === '全部' ? sortedStations : sortedStations.filter(item => item.type === type);
      current = Math.max(0, stations.indexOf(last));
      filters.forEach(item => item.setAttribute('aria-pressed', String(item === button)));
      renderStation();
      closeMenus();
      if (type !== '全部') menus.find(menu => !menu.hidden)?.setAttribute('open', '');
    };
  });
  for (const menu of menus) {
    menu.querySelector('summary').addEventListener('click', () => {
      for (const other of menus) if (other !== menu) other.open = false;
    });
  }
  document.addEventListener('keydown', event => {
    const open = menus.find(menu => menu.open);
    if (event.key === 'Escape' && open && !document.querySelector('dialog[open]')) {
      open.querySelector('summary').focus();
      closeMenus();
    }
  });
  document.addEventListener('pointerdown', event => {
    if (!event.target.closest('aside')) closeMenus();
  });
  previous.onclick = () => visit(current - 1);
  next.onclick = () => visit(current + 1);
  older.onclick = () => changeGroup(-1);
  newer.onclick = () => changeGroup(1);

  // 横划翻站，竖划切换本站照片组。手势仅作用于照片区域。
  let start = null;
  photos.addEventListener('pointerdown', event => {
    if (!event.isPrimary || event.pointerType === 'mouse') return;
    photos.setPointerCapture(event.pointerId);
    start = {x: event.clientX, y: event.clientY};
  });
  photos.addEventListener('pointercancel', () => { start = null; });
  photos.addEventListener('pointerup', event => {
    if (!event.isPrimary || !start) return;
    const dx = event.clientX - start.x;
    const dy = event.clientY - start.y;
    start = null;
    if (Math.max(Math.abs(dx), Math.abs(dy)) < 35) return;
    if (Math.abs(dx) > Math.abs(dy)) visit(current - Math.sign(dx));
    else changeGroup(-Math.sign(dy));
  });

  const home = () => location.assign('index.html' + location.hash);
  document.getElementById('home').onclick = home;
  document.getElementById('online').onclick = home;
  document.getElementById('contact').onclick = () => location.assign('index.html?panel=contact' + location.hash);
  renderStation();
})();
