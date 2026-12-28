function playHainanFilm(filename, title) {
  const cinema = document.querySelector('#rainforest-cinema');
  const video = cinema.querySelector('video');
  const src = 'assets/hainan/' + filename;
  cinema.querySelector('p').hidden = true;
  cinema.setAttribute('aria-label', title);
  video.setAttribute('aria-label', title);
  if (video.getAttribute('src') !== src) video.src = src;
  cinema.showModal();
  video.play().catch(() => { cinema.querySelector('p').hidden = !video.error; });
}

function showTea(stage) {
  stage.innerHTML = `
    <h2 class="tea-heading">一滴雨到一杯茶</h2>
    <button class="tea-film" aria-haspopup="dialog"><span>调研视频</span></button>
    <button class="tea-specimen" aria-label="大叶绿茶"></button>
    <button class="tea-bowl left" aria-label="椰壳碗"></button>
    <button class="tea-bowl right" aria-label="椰壳碗"></button>
    <button class="loose-tea" aria-label="大叶绿茶"></button>
    <button class="tea-magnet" aria-label="雨林文创箱贴"></button>
    <output class="tea-name" hidden></output>`;
  const label = stage.querySelector('output');
  for (const button of stage.querySelectorAll('button[aria-label]')) {
    button.onclick = () => {
      label.textContent = button.getAttribute('aria-label');
      label.style.left = ((button.offsetLeft + button.offsetWidth / 2) / stage.clientWidth * 100) + '%';
      label.style.top = (button.offsetTop / stage.clientHeight * 100) + '%';
      label.hidden = false;
    };
  }
  stage.querySelector('.tea-film').onclick = () => playHainanFilm('shuiman-tea.mp4', '五指山水满茶的秘密');
}

function showRanger(stage) {
  const gear = [
    {name:'头灯', description:'在林下光线不足时照明，\n便于双手操作巡护装备。'},
    {name:'测树卷尺', description:'将卷尺水平绕树干一周，\n读取并记录树干周长。'},
    {name:'护理包', description:'巡护员用包里的纱布和绷带包扎伤口。'}
  ];
  stage.innerHTML = `
    <button class="ranger-film" aria-haspopup="dialog">调研视频</button>
    <div class="gear-tabs" role="group" aria-label="巡护装备"></div>
    <div class="pack-items"></div>
    <div class="gear-portrait" aria-hidden="true" hidden></div>
    <div class="gear-note" aria-live="polite"><strong></strong><span></span></div>`;
  const tabs = stage.querySelector('.gear-tabs');
  const contents = stage.querySelector('.pack-items');
  const note = stage.querySelector('.gear-note');
  const portrait = stage.querySelector('.gear-portrait');
  function selectGear(index) {
    stage.dataset.gear = String(index);
    for (const [i, tab] of [...tabs.children].entries()) tab.setAttribute('aria-pressed',String(i === index));
    portrait.hidden = index === 1;
    note.firstElementChild.textContent = gear[index].name;
    note.lastElementChild.textContent = gear[index].description;
  }
  gear.forEach((item, i) => {
    for (const container of [tabs, contents]) {
      const button = document.createElement('button');
      button.setAttribute('aria-label', item.name);
      if (container === tabs) button.textContent = item.name;
      button.onclick = () => selectGear(i);
      container.append(button);
    }
  });
  selectGear(1);
  stage.querySelector('.ranger-film').onclick = () => playHainanFilm('patrol-day.mp4', '一日巡护：雨林深处的守山人');
}
