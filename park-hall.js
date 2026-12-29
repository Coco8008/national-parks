// Shared selector for the five-suitcase exhibitions.
function createParkHall({root, key, items, exhibit, onSelect, onOpen, parkName=root.getAttribute('aria-label'), stampImages}) {
  root.dataset.park=key;
  if(key==='sanjiangyuan'||key==='wuyi'){
    const detail=new Image();
    detail.src=key==='sanjiangyuan'?'assets/sanjiangyuan/herd.webp':'assets/wuyi/scroll-landscape.webp';
    if(detail.decode){
      root.classList.add('preparing-art');
      const show=()=>root.classList.remove('preparing-art');
      detail.decode().then(show,show);
      setTimeout(show,3500);
    }
  }
  root.innerHTML = `
    <a class="hall-brand">手提箱快闪行动展览系列 ｜ 国家公园科普宣传推介活动</a>
    <a class="home-link" aria-label="返回首页"><span aria-hidden="true">‹</span></a>
    <h1 class="hall-name"></h1>
    <nav aria-label="主导航"><a aria-current="page">线上展览</a><a>线下快闪</a>
    <button id="game">小游戏</button><a>联系我们</a></nav>
    <div id="choices" aria-label="选择手提箱"></div>
    <section class="details" aria-live="polite"><h2 id="title"></h2><p id="intro"></p></section>
    <button id="open" aria-label="展开作品"><span>展开作品 ›</span></button>
    <button id="field-open" aria-label="实践调研照片" aria-haspopup="dialog"><i aria-hidden="true"></i><span>实践调研照片</span></button>
    <button id="stamps" aria-haspopup="dialog"><span id="count"></span><span id="icons"></span></button>`;
  const find = selector => root.querySelector(selector);
  find('#field-open').onclick = () => openResearchAlbum(key, parkName);
  const home = 'index.html#'+key;
  find('.home-link').href=home;
  find('.hall-brand').href=home;
  find('.hall-name').textContent=parkName;
  const links=root.querySelectorAll('nav a');
  links[0].href=home;
  links[1].href='events.html#'+key;
  links[2].href='index.html?panel=contact#'+key;
  let active=0, chosen=null, timer;
  function select(i) {
    active=i;
    buttons.forEach((button,j)=>button.setAttribute('aria-pressed',String(j===i)));
    find('#title').textContent=items[i].title;
    find('#intro').textContent=items[i].intro;
    onSelect(i);
  }
  const buttons=items.map(({title},i)=>{
    const button=document.createElement('button');
    button.className='work';
    button.setAttribute('aria-label',title);
    const label=document.createElement('span');
    label.className='work-label';
    const [name,subtitle]=title.split('——');
    label.textContent=name;
    if(subtitle){
      const line=document.createElement('small');
      line.className='sub';
      line.textContent='——'+subtitle;
      label.append(line);
    }
    button.append(label);
    button.onclick=()=>{
      if(chosen===i){onOpen(i);return;}
      chosen=i;
      clearTimeout(timer);
      select(i);
    };
    find('#choices').append(button);
    return button;
  });
  find('#open').onclick=()=>onOpen(active);
  function schedule() {
    clearTimeout(timer);
    if(chosen!==null || document.hidden || document.querySelector('dialog[open]'))return;
    timer=setTimeout(()=>{
      if(!document.querySelector('dialog[open]'))select((active+1)%items.length);
      schedule();
    },5000);
  }
  exhibit.addEventListener('close',()=>{chosen=null;schedule()});
  document.addEventListener('close',schedule,true);
  document.addEventListener('visibilitychange',schedule);
  schedule();
  function renderStamps(collected,names){
    find('#count').textContent='贴纸收集　'+collected.size+' / '+items.length;
    find('#stamps').classList.toggle('complete',collected.size===items.length);
    find('#icons').replaceChildren(...names.map((name,i)=>{
      const icon=document.createElement('span');
      icon.setAttribute('role','img');
      icon.style.backgroundImage='url('+stampImages[i]+')';
      icon.setAttribute('aria-label',name+(collected.has(i)?'，已收集':'，待收集'));
      icon.classList.toggle('saved',collected.has(i));
      return icon;
    }));
  }
  return {select,renderStamps};
}
