// Hit areas are measured on the 1672 × 941 approved illustration.
const exhibitAssets = 'assets/wuyi/exhibits/';
const percent = (value, full) => (100 * value / full) + '%';
function placeOnArt(element, x, y, width, height) {
  Object.assign(element.style, {
    left: percent(x, 1672), top: percent(y, 941),
    width: percent(width, 1672), height: percent(height, 941)
  });
}
function artImage(parent, file, bounds) {
  const image = document.createElement('img');
  image.alt = '';
  image.draggable = false;
  image.src = exhibitAssets + file + '.webp';
  image.className = 'art-piece';
  placeOnArt(image, ...bounds);
  parent.append(image);
  return image;
}
function hitArea(parent, label, bounds, action) {
  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'art-hit';
  button.setAttribute('aria-label', label);
  placeOnArt(button, ...bounds);
  button.onclick = action;
  parent.append(button);
  return button;
}
function startScene(stage, scene, videoBounds, video) {
  stage.style.backgroundImage = 'url(' + exhibitAssets + scene + '.webp?v=clean-sticker-faces)';
  const feedback = document.createElement('span');
  feedback.className = 'art-sr';
  feedback.setAttribute('role', 'status');
  stage.append(feedback);
  const videoButton = hitArea(stage, '查看视频', videoBounds, () => {
    if (video) return playResearchFilm(video);
    showNotice('查看视频', '《' + works[active].title + '》的视频待补充。');
  });
  videoButton.setAttribute('aria-haspopup', 'dialog');
  if (scene === 'tea-rack') {
    videoButton.textContent = '查看视频';
    videoButton.classList.add('tea-video');
  }
  return feedback;
}
function drawJournal(stage) {
  startScene(stage, 'journal-right', [151,669,187,94], {
    title: '行走武夷，寻找生态答卷', src: 'assets/wuyi/journal-fieldwork.mp4',
    webm: 'assets/wuyi/journal-fieldwork.webm', inline: true
  });
  const viewer = document.querySelector('#journal-photo');
  // Follow the inner edges of the original prints, including the tape across the top.
  const prints = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  prints.setAttribute('viewBox', '0 0 1672 941');
  prints.setAttribute('preserveAspectRatio', 'none');
  prints.setAttribute('aria-hidden', 'true');
  prints.classList.add('journal-prints');
  stage.append(prints);
  for (const [caption, file, bounds, shape, outline, transform, width, height] of [
    ['林间调研合影', 'journal-group', [196,135,490,332], 'polygon(0 17%,91% 0,100% 80%,5% 100%)',
      'M212 206 L294 195 L296 205 L380 181 L637 152 L665 388 L231 446 Z',
      'matrix(1 -.124 .094 1 209 205)', 432, 243],
    ['林间行走', 'journal-walk', [330,443,410,314], 'polygon(10% 0,100% 8%,94% 100%,0 94%)',
      'M387 468 L525 478 L525 479 L655 500 L657 488 L725 494 L700 729 L354 703 Z',
      'matrix(1 .078 -.135 1 387 466)', 347, 239]
  ]) {
    const clipId = file + '-window';
    prints.insertAdjacentHTML('beforeend', `<defs><clipPath id="${clipId}"><path d="${outline}"/></clipPath></defs>
      <g clip-path="url(#${clipId})"><image href="${exhibitAssets + file}.webp" transform="${transform}"
        width="${width}" height="${height}" preserveAspectRatio="xMidYMid slice"/></g>`);
    const button = hitArea(stage, '放大' + caption + '照片', bounds, () => {
      const photo = viewer.querySelector('img');
      photo.src = exhibitAssets + file + '.webp';
      photo.alt = caption;
      viewer.showModal();
    });
    button.style.clipPath = shape;
    button.setAttribute('aria-haspopup', 'dialog');
  }
}
function drawForest(stage) {
  const feedback = startScene(stage, 'forest-raised', [1090,584,236,92], {
    title: '爱上武夷的生灵秘境', src: 'assets/wuyi/forest-life.mp4'
  });
  const cards = [
    {name:'向林中', description:'林下蕨类', bounds:[74,185,271,444]},
    {name:'寻生灵', description:'林间的鸟', file:'bird', bounds:[349,191,199,421]},
    {name:'听山语', description:'山间溪流', file:'creek', bounds:[551,228,250,389]}
  ];
  const layers = cards.map(card => {
    if (!card.file) return null;
    const layer = artImage(stage, card.file, [700,75,972,646]);
    layer.hidden = true;
    return layer;
  });
  const targets = cards.map((card,i) => {
    const target = hitArea(stage, card.name, card.bounds, () => select(i));
    target.classList.add('explorer-card');
    return target;
  });
  function select(index) {
    targets.forEach((target,i) => target.setAttribute('aria-pressed', String(index === i)));
    layers.forEach((layer,i) => { if (layer) layer.hidden = i !== index; });
    feedback.textContent = cards[index].description;
  }
  select(0);
}
function drawScroll(stage) {
  const feedback = startScene(stage, 'scroll', [164,418,201,83], {
    title: '武夷山的江湖画卷', src: 'assets/wuyi/jianghu-scroll.mp4'
  });
  const impression = artImage(stage, 'ink', [886,706,117,77]);
  impression.hidden = true;
  const seal = artImage(stage, 'wood-seal', [697,450,188,243]);
  seal.classList.add('wood-seal');
  const control = hitArea(stage, '点一下印章，给明信片盖章', [689,449,359,252], async () => {
    if (control.getAttribute('aria-busy') === 'true') return;
    control.setAttribute('aria-busy','true');
    impression.hidden = true;
    const pressed = 'translate(8.9cqw,3.45cqw) scale(.72)';
    const raised = 'translate(8.9cqw,-.7cqw) scale(.76)';
    try {
      if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
        await seal.animate([{transform:'none'},{transform:'translateY(-1.5cqw)',offset:.25},{transform:raised,offset:.72},{transform:pressed}], {duration:490,easing:'ease-in-out',fill:'forwards'}).finished;
      }
      impression.hidden = false;
      feedback.textContent = '山水印记已盖在明信片上。';
      if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
        await seal.animate([{transform:pressed},{transform:raised,offset:.38},{transform:'none'}],{duration:390,easing:'ease-out',fill:'forwards'}).finished;
      }
    } finally {
      seal.getAnimations().forEach(effect => effect.cancel());
      control.removeAttribute('aria-busy');
    }
  });
}
function drawPatrol(stage) {
  const feedback = startScene(stage, 'ranger', [279,817,223,95], {
    title: '护育草木，亦滋养山河', src: 'assets/wuyi/ranger-care.mp4'
  });
  const tasks = [
    {title:'日常巡护', text:'沿山路查看步道情况。', art:'trail'},
    {title:'生态监测', text:'观察林间的鸟，记录所见。', art:'wildlife'},
    {title:'防火巡查', text:'查看防火器材是否齐备。', art:'fire-check'}
  ];
  // Draw every task inside the same printed card. The outside edge belongs to the backdrop.
  const template = document.createElement('template');
  template.innerHTML = `<svg class="patrol-face" viewBox="0 0 1672 941" preserveAspectRatio="none" aria-hidden="true">
    <defs><pattern id="task-paper" width="62" height="62" patternUnits="userSpaceOnUse">
      <image href="assets/book/paper.jpg" width="62" height="62" preserveAspectRatio="xMidYMid slice"/>
    </pattern></defs>
    <path fill="url(#task-paper)" d="M479 456 L821 418 Q825 429 839 430 L946 825 Q935 826 934 839 L566 881 Q562 867 548 869 L470 474 Q482 472 479 456 Z"/>
    <g transform="matrix(1 -.114 .215 1 478 461)">
      <text class="task-heading" x="177" y="43"></text>
      <svg x="0" y="67" width="360" height="254" viewBox="0 0 360 254">
        <defs><clipPath id="task-window"><rect width="360" height="254" rx="12"/></clipPath></defs>
        <image width="360" height="254" preserveAspectRatio="xMidYMid slice" clip-path="url(#task-window)"/>
      </svg>
      <text class="task-caption" x="185" y="379"></text>
    </g>
  </svg>`;
  const face = template.content.firstElementChild;
  stage.append(face);
  const name = face.querySelector('.task-heading');
  const picture = face.querySelector('g image');
  const caption = face.querySelector('.task-caption');
  let index = 0;
  function render() {
    const task = tasks[index];
    name.textContent = task.title;
    picture.setAttribute('href', exhibitAssets + task.art + '.webp');
    caption.textContent = task.text;
    feedback.textContent = task.title + '，' + task.text;
  }
  function next() {
    index = (index + 1) % tasks.length;
    render();
  }
  render();
  hitArea(stage,'翻一张巡护任务卡',[177,397,812,507],next).style.clipPath =
    'polygon(0 24%, 81% 0, 100% 91%, 45% 100%, 41% 80%, 8% 84%)';
  hitArea(stage,'点一下，翻张任务卡',[218,367,366,84],next);
}

function drawTea(stage) {
  const feedback = startScene(stage, 'tea-rack', [248,714,224,83], {
    title: '阅尽峰峦，酿就茶香', src: 'assets/wuyi/tea-film.mp4'
  });
  // 品质描述参考福建茶叶网《岩茶专业评审专家马梅荣老师讲述岩茶审评方法》。
  const teas = [
    {name:'大红袍', art:'dahongpao', note:'茶条紧结，微微扭曲。香气馥郁，茶汤入口醇厚，咽下后慢慢回甘。'},
    {name:'肉桂', art:'rougui', note:'茶条卷曲，香气浓长。轻嗅杯口，留意那股像桂皮一样的辛香。'},
    {name:'水仙', art:'shuixian', note:'茶条较粗壮，叶端略卷。香气清长，常带兰花香，茶汤入口醇厚柔滑。'}
  ];
  const samples = teas.map((tea, index) => {
    if (index === 0) return null;
    const layer = artImage(stage, 'tea-rack-' + tea.art, [0,0,1672,941]);
    layer.alt = tea.name + '的茶汤与干茶';
    layer.hidden = true;
    return layer;
  });
  const note = document.createElement('div');
  note.id = 'tea-tasting-note';
  note.className = 'tea-note';
  const heading = document.createElement('strong');
  const description = document.createElement('span');
  const copy = document.createElement('div');
  copy.append(heading, description);
  note.append(copy);
  stage.append(note);

  let selected = 0;
  artImage(stage, 'tea-bulb-paper', [682,345,220,190]);
  const rubber = artImage(stage, 'tea-bulb-rubber', [682,345,220,190]);
  rubber.classList.add('tea-bulb-rubber');
  const bulb = hitArea(stage, '轻按气囊，查看或收起茶品介绍', [714,276,166,225], () => {
    if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
      const from = getComputedStyle(rubber).transform;
      rubber.getAnimations().forEach(animation => animation.cancel());
      rubber.animate([
        {transform: from},
        {transform: 'scale(1.035,.55)', offset: .23},
        {transform: 'scale(1.035,.55)', offset: .42},
        {transform: 'scale(.995,1.02)', offset: .86},
        {transform: 'none'}
      ], {duration: 420, easing: 'ease-in-out'});
    }
    showNote(bulb.getAttribute('aria-expanded') !== 'true');
    feedback.textContent = heading.textContent + '。' + description.textContent;
  });
  bulb.classList.add('tea-bulb');
  bulb.innerHTML = `<span aria-hidden="true">轻按气囊</span>
    <svg aria-hidden="true" viewBox="0 0 48 48"><path d="M8 4 C35 5 39 21 24 42 M23 29 L24 42 L38 38"/></svg>`;
  bulb.setAttribute('aria-controls', note.id);
  function showNote(expanded) {
    const tea = teas[selected];
    heading.textContent = expanded ? tea.name : '辨汤色，观叶形';
    description.textContent = expanded ? tea.note : '点选试管换茶样，轻按气囊识茶香。';
    note.classList.toggle('expanded', expanded);
    bulb.setAttribute('aria-expanded', String(expanded));
  }

  const picker = document.createElement('div');
  picker.className = 'tea-picker';
  picker.setAttribute('role','group');
  picker.setAttribute('aria-label','点选试管或下方纸签换茶样');
  stage.append(picker);
  const tubes = [[170,237,96,323], [272,235,92,325], [375,232,90,320]];
  const tags = [[164,576,124,109], [295,568,100,108], [402,562,100,108]];
  const choices = teas.map((tea,i) => {
    const tube = hitArea(picker, tea.name + '试管', tubes[i], () => select(i));
    const tag = hitArea(picker, tea.name + '纸签', tags[i], () => select(i));
    tube.classList.add('tea-tube');
    return [tube, tag];
  });
  function select(index) {
    selected = index;
    choices.forEach((pair,i) => {
      pair.forEach(button => button.setAttribute('aria-pressed', String(i === index)));
      if (samples[i]) samples[i].hidden = i !== index;
    });
    showNote(false);
    feedback.textContent = '已换为' + teas[index].name + '，可轻按气囊查看介绍。';
  }
  // Ignore taps that start in a gap or slide onto a neighboring sample.
  let pressed;
  function buttonAt(touch) {
    const element = document.elementFromPoint(touch.clientX,touch.clientY);
    return picker.contains(element) ? element.closest('button') : null;
  }
  picker.addEventListener('touchstart', event => {
    pressed = event.touches.length === 1 ? buttonAt(event.touches[0]) : null;
  }, {passive:true});
  picker.addEventListener('touchcancel', () => { pressed = null; });
  picker.addEventListener('touchend', event => {
    event.preventDefault();
    if (pressed && !event.touches.length && pressed === buttonAt(event.changedTouches[0])) pressed.click();
    pressed = null;
  }, {passive:false});
  select(0);
}
