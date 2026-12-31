(() => {
  // 五园固定展示顺序。各园独立集齐本园五枚贴纸后开放对应游戏。
  const numbered = [0, 1, 2, 3, 4];
  const parks = [
    {key:'sanjiangyuan', name:'三江源', storage:'sanjiangyuan-stamps', ids:numbered, game:'chiru', title:'藏羚羊迁徙之旅'},
    {key:'panda', name:'大熊猫', storage:'pandaStickers', ids:numbered, game:'panda', title:'熊猫家园排雷行动'},
    {key:'tiger', name:'东北虎豹', storage:'tiger-stamps', ids:numbered, game:'tiger', title:'泡泡巡林记'},
    {key:'hainan', name:'海南热带雨林', storage:'hainan-stamps', game:'hainan', title:'雨林摄影师', ids:['journal','wildlife','tea','adventure','ranger']},
    {key:'wuyi', name:'武夷山', game:'wuyi', title:'金斑喙凤蝶武夷巡飞', storage:'wuyi-stamps', ids:['journal','forest','scroll','tea','ranger']}
  ];
  function count(park) {
    if (!park.storage) return 0;
    try {
      const saved = JSON.parse(localStorage.getItem(park.storage));
      return Array.isArray(saved) ? park.ids.filter(id => saved.includes(id)).length : 0;
    } catch { return 0; }
  }
  // 单独打开封面、棋盘或旧版游戏地址也要检查进度。
  const entry = document.currentScript.dataset.park;
  if (entry) {
    const park = parks.find(item => item.key === entry);
    if (!park?.game || count(park) !== 5) {
      document.documentElement.hidden = true;
      location.replace(new URL(park.key + '.html', document.currentScript.src));
    }
    return;
  }
  const trigger = document.getElementById('game');
  trigger.setAttribute('aria-haspopup', 'dialog');
  trigger.addEventListener('click', () => {
    const panel = document.createElement('dialog');
    panel.className = 'park-game';
    panel.setAttribute('aria-labelledby', 'game-title');
    panel.innerHTML = `
      <div class="game-bar">
        <button type="button" hidden>‹ 切换游戏</button>
        <strong id="game-title">国家公园小游戏</strong>
        <button type="button" aria-label="关闭小游戏，返回原页面">关闭 ×</button>
      </div>
      <div class="game-menu">
        <p>集齐同一国家公园的 5 枚贴纸，即可解锁该园小游戏。</p>
        <div class="game-list"></div>
      </div>`;
    const [back, close] = panel.querySelectorAll('.game-bar button');
    const list = panel.querySelector('.game-menu');
    const title = panel.querySelector('strong');
    const choices = parks.map(park => {
      const choice = document.createElement('button');
      choice.type = 'button';
      choice.dataset.park = park.key;
      choice.disabled = !park.game;
      choice.innerHTML = `<small>${park.name}国家公园</small><b>${park.title || '敬请期待'}</b><span></span>`;
      list.querySelector('.game-list').append(choice);
      choice.onclick = () => {
        if (!park.game) return;
        if (count(park) !== 5) {
          if (document.querySelector('#hall')?.dataset.park === park.key) panel.close();
          else location.assign(park.key + '.html');
          return;
        }
        const frame = document.createElement('iframe');
        frame.title = park.title;
        const framed = ['chiru','panda','hainan','tiger'].includes(park.game);
        frame.src = 'games/' + park.game + '/index.html?v=guide31' + (framed ? '&exhibit=1' : '');
        if (framed) frame.dataset.exhibit = park.key;
        frame.allowFullscreen = true;
        title.textContent = frame.title;
        list.hidden = true;
        panel.querySelector('.game-bar').hidden = true;
        panel.classList.add('in-game');
        // The handoff has its own cover and in-game return button.
        if (park.game === 'wuyi') {
          frame.addEventListener('load', () => {
            const cover = frame.contentDocument?.getElementById('welcome');
            if (!cover) return;
            const syncBar = () => {
              panel.querySelector('.game-bar').hidden = cover.hidden;
              back.hidden = cover.hidden;
            };
            new MutationObserver(syncBar).observe(cover, {attributes:true, attributeFilter:['hidden']});
            syncBar();
          }, {once:true});
        }
        panel.append(frame);
        frame.focus();
        back.onclick = () => {
          panel.querySelector('.game-bar').hidden = false;
          frame.remove();
          panel.classList.remove('in-game');
          title.textContent = '国家公园小游戏';
          list.hidden = false;
          back.hidden = true;
          refresh();
          choice.focus();
        };
      };
      return choice;
    });
    function refresh() {
      parks.forEach((park, i) => {
        const n = count(park);
        choices[i].querySelector('span').textContent = !park.game
          ? (park.storage ? '贴纸 ' + n + ' / 5' : '尚未开放')
          : n === 5 ? '已解锁 · 开始游戏' : n + ' / 5 · 去集贴纸 ›';
      });
    }
    refresh();
    window.addEventListener('storage', refresh);
    close.onclick = () => panel.close();
    // 迁徙游戏用 Esc 暂停，避免同时关闭整个游戏窗口。
    panel.oncancel = event => {
      if (panel.querySelector('iframe') === document.activeElement) event.preventDefault();
    };
    function onCover(event) {
      const frame = panel.querySelector('iframe[data-exhibit]');
      if (!frame || event.source !== frame.contentWindow) return;
      const action = event.data?.parkCover;
      if (action === 'leave') panel.close();
      if (action === 'back') back.click();
      if (action === 'show' || action === 'hide') {
        panel.querySelector('.game-bar').hidden = true;
      }
    }
    window.addEventListener('message', onCover);
    panel.onclose = () => {
      window.removeEventListener('message', onCover);
      window.removeEventListener('storage', refresh);
      panel.remove();
      trigger.focus({preventScroll:true});
    };
    document.body.append(panel);
    panel.showModal();
  });
  if (new URLSearchParams(location.search).get('panel') === 'games') trigger.click();
})();
