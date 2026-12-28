// 大熊猫国家公园 · 百分制 v1。只根据结算时的棋盘计分，不累计点击次数。
const patrolScore = (() => {
  const byId = id => document.getElementById(id);
  function formatTime(seconds) {
    return [Math.floor(seconds / 60), seconds % 60].map(n => String(n).padStart(2, '0')).join(':');
  }
  const storageKey = 'national-parks.panda.v1';

  function calculate(cells, seconds){
    const total = cells.filter(c => !c.mine).length;
    const safe = cells.filter(c => c.rev && !c.mine);
    const bamboo = safe.filter(c => !c.sp && c.adj === 0).length;
    const flowers = safe.filter(c => c.sp === 'dove').length;
    const repaired = cells.filter(c => c.flag && c.mine).length;
    const threats = cells.length-total;
    const progress = safe.length / total;
    const points = [
      Math.round(47*progress), 8*Math.min(2,bamboo), 4*flowers,
      flowers, Math.round(10*repaired/threats), progress===1 ? 12 : 0
    ];
    return {
      seconds, safe:safe.length, total, threats, bamboo, flowers, repaired, points,
      score: Math.min(100, points.reduce((a,b)=>a+b,0))
    };
  }

  function clock(){
    let start=null, timer=null, elapsed=0;
    function paint(){
      byId('clock').textContent=formatTime(elapsed);
    }
    // 按实际时间校正，后台标签页即使降低计时频率也不会延长本局。
    function tick(){
      if(start===null)return false;
      const ms=Math.max(Date.now()-start.wall,performance.now()-start.mono);
      const next=Math.floor(ms/1000);
      if(next!==elapsed){elapsed=next;paint();}
      return true;
    }
    function stop(){
      clearTimeout(timer);
      start=null;
      return elapsed;
    }
    // 逐秒对齐开局时刻，切至后台或渲染延迟都不累积误差。
    function schedule(){
      if(!tick())return;
      const ms=Math.max(Date.now()-start.wall,performance.now()-start.mono);
      timer=setTimeout(schedule,Math.max(1,(elapsed+1)*1000-ms));
    }
    document.addEventListener('visibilitychange',tick);
    window.addEventListener('pageshow',tick);
    return {
      beginAction:tick,
      startRound(){
        stop();
        start={wall:Date.now(),mono:performance.now()};
        elapsed=0;
        paint();
        schedule();
      },
      stop
    };
  }

  function makeDial(){
    // 0 与 100 分分占两端，底部留出挂饰和熊猫的位置。
    const markings=Array.from({length:101},(_,i)=>{
      const angle=-135+i*2.7;
      const major=i%10===0;
      const label=major?'<text y="-94" transform="rotate('+(-angle)+' 0 -94)">'+i+'</text>':'';
      return '<g transform="rotate('+angle+')"><path d="M0 -128V-'+(major?111:i%5===0?115:121)+'" stroke-width="'+(major?3:1.4)+'"/>'+label+'</g>';
    }).join('');
    byId('scoreDial').innerHTML=`
      <defs><pattern id="paperFace" patternUnits="userSpaceOnUse" width="180" height="180">
        <image href="assets/book/paper.jpg" width="180" height="180" preserveAspectRatio="xMidYMid slice"/>
      </pattern></defs>
      <circle r="158" fill="#e9ad48" stroke="#ffe3a2" stroke-width="2"/>
      <circle r="151" fill="#123b31" stroke="#a86520" stroke-width="2"/>
      <circle r="140" fill="#fff1cf" stroke="#ebb757" stroke-width="6"/>
      <circle r="137" fill="url(#paperFace)" opacity=".56"/>
      <circle r="109" fill="none" stroke="#c8aa73"/>
      <g class="rose" opacity=".35">${Array.from({length:16},(_,i)=>
        '<path fill="#8b9c58" transform="rotate('+i*22.5+')" d="M-10 -58 L0 -'+(i%2?79:90)+' 10 -58Z"/>').join('')}</g>
      <g stroke="#173b30">${markings}</g>
      <g class="needle">
        <path d="M0 -130L-9 -58 0 -43 9 -58Z" fill="#b6351d" stroke="#753316"/>
        <path d="M0 -129L0 -43 8 -58Z" fill="#f57932"/>
      </g>
      <circle r="68" fill="#fff3d1" stroke="#e6ac43" stroke-width="5"/>
      <circle r="65" fill="url(#paperFace)" opacity=".56"/>
      <g transform="translate(-19 91) scale(.64)"><use href="#paw-art"/></g>`;
  }

  const labels=['安全探索','发现竹林','发现珙桐','珙桐保育','正确修复','通关奖励'];
  const caps=[47,16,12,3,10,12];
  const notes=[
    '47 × 已翻安全格占比，连锁展开也算',
    '每格加 8 分，最多计 2 格',
    '每株加 4 分，共 3 株',
    '每株另加 1 分保育分',
    '10 × 标对的威胁数 ÷ 本局威胁总数',
    '翻开全部安全格加 12 分'
  ];
  const rules=byId('rules'), result=byId('settlement');
  let last=null, best=null, pending=null;
  function openRules(detail){
    const r=detail?last:null;
    byId('rulesTitle').textContent=r?'本局得分 · '+r.score+' 分':'巡护计分规则 · 100 分';
    byId('ruleIntro').textContent=r?
      '已翻开 '+r.safe+' / '+r.total+' 个安全格，用时 '+formatTime(r.seconds):
      '翻完安全格并标出全部爪印即可通关。翻完安全格后，可直接点剩余暗格补旗。提前踩到爪印则立即结算。';
    const facts=r?[
      r.safe+' / '+r.total+' 格',r.bamboo+' 格，计 '+Math.min(2,r.bamboo)+' 格',
      r.flowers+' 株 × 4 分',r.flowers+' 株 × 1 分','标对 '+r.repaired+' / '+r.threats+' 处',
      '用时 '+formatTime(r.seconds)+(r.safe===r.total?'，已通关':'，未通关')
    ]:notes;
    byId('breakdown').innerHTML=labels.map((label,i)=>
      '<div><b>'+label+'</b><span>'+facts[i]+'</span><strong>'+(r?r.points[i]+' / ':'')+caps[i]+' 分</strong></div>'
    ).join('');
    byId('record').textContent=r?
      (best===null?'成绩仅在本局显示。':'本机最高分 '+best+' 分 · 本机记录仅供参考'):
      '巡护用时仅作记录，不影响得分。各项四舍五入，重播不加分。查看规则时计时继续。';
    byId('rulesClose').textContent=r?'返回成绩':'返回棋盘';
    rules.showModal();
    byId('ruleIntro').parentElement.scrollTop=0;
  }

  function show(cells,reason,seconds){
    const r=calculate(cells,seconds);
    last={game:'panda',version:1,reason,endedAt:Date.now(),...r};
    try{
      const prev=JSON.parse(localStorage.getItem(storageKey)||'null');
      best=Math.max(r.score,Number(prev?.best)||0);
      localStorage.setItem(storageKey,JSON.stringify({best,last}));
    }catch{best=null;}
    if(rules.open)rules.close();
    byId('play').inert=true;
    byId('outcome').textContent={win:'巡护成功',paw:'遇到爪印'}[reason];
    byId('summary').textContent='安全格 '+r.safe+' / '+r.total+'　·　用时 '+formatTime(seconds);
    const number=byId('totalScore');
    number.textContent=r.score;
    number.setAttribute('aria-label','本局得分 '+r.score+' 分');
    result.style.setProperty('--angle',(360-135+r.score*2.7)+'deg');
    // 让最后一次咬竹、按印等动作先播放。
    pending=setTimeout(()=>{
      boardEffects.clear();
      result.showModal();
    }, document.querySelector('.pop-art')?1450:0);
  }
  function reset(){
    clearTimeout(pending);
    if(rules.open)rules.close();
    if(result.open)result.close();
    byId('play').inert=false;
    last=null;
  }
  makeDial();
  result.addEventListener('cancel',e=>e.preventDefault());
  byId('rulesBtn').onclick=()=>openRules(false);
  byId('detailBtn').onclick=()=>openRules(true);
  byId('rulesClose').onclick=()=>rules.close();
  return {clock,show,reset};
})();
