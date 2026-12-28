// 三江源封面原画坐标、耳廓、呼气和眼睑轮廓与迁徙游戏一致。
(()=>{
  const scene=document.querySelector('#scenes [data-park="sanjiangyuan"]');
  const photo=scene.querySelector('img');
  const canvas=document.createElement('canvas');
  canvas.width=1670;
  canvas.height=941;
  const ctx=canvas.getContext('2d');
  if(!ctx)return;
  scene.append(canvas);
  scene.insertAdjacentHTML('beforeend',`<svg id="living" aria-hidden="true" preserveAspectRatio="xMidYMid slice" viewBox="0 0 1670 941">
    <defs>
     <linearGradient id="earFur" x2=".65" y2="1"><stop stop-color="#ffeaca"/><stop offset=".55" stop-color="#d7a577"/><stop offset="1" stop-color="#fff0ca"/></linearGradient>
     <radialGradient id="mist"><stop stop-color="#fffbea" stop-opacity=".78"/><stop offset="1" stop-color="#fffdfa" stop-opacity="0"/></radialGradient>
    </defs>
    <g class="breath"><ellipse cx="1002" cy="329" rx="45" ry="13" fill="url(#mist)"/><ellipse cx="985" cy="322" rx="23" ry="11" fill="url(#mist)"/></g>
    <defs>
     <image id="coverArt" href="${photo.src}" width="1670" height="941"/>
     <clipPath id="earCut"><path d="M1155 289Q1148 268 1162 263C1171 259 1171 247 1181 241Q1205 226 1208 229C1215 231 1208 250 1203 262Q1197 275 1181 280L1160 291Z"/></clipPath>
    </defs>
    <!-- 雪线延伸到耳根，耳朵活动时露出同一张画上的远山。 -->
    <defs>
     <clipPath id="ridgeCut"><path d="M1154 271L1162 258 1177 237 1192 231 1205 226 1215 225 1215 255 1203 277 1180 282 1171 286 1162 288Z"/></clipPath>
    </defs>
    <g style="opacity:1" clip-path="url(#ridgeCut)">
     <use href="#coverArt" transform="translate(2434 0) scale(-1 1)"/>
    </g>
    <g class="ear" style="opacity:1"><use href="#coverArt" clip-path="url(#earCut)"/></g>
   </svg>`);
  const living=scene.querySelector('#living');
  const reduced=matchMedia('(prefers-reduced-motion:reduce)');
  const {max,min}=Math;
  const top=[289,288,287,286,285,284,283,282,281,281,280,280,280,280,280,280,280,281,281,281,282,282,283,283,284,284,284,284];
  const low=[292,292,292,292,292,292,292,293,293,294,294,295,295,295,295,295,295,295,294,293,293,292,291,290,289,288,287,287];
  // 本地文件也可直接绘制眼睑，不依赖跨文件读取画布像素。
  let frame,last=0;
  function blink(amount){
    if(amount===last)return;
    last=amount;
    ctx.clearRect(1107,266,40,37);
    if(!amount)return;
    for(let i=0;i<top.length;i++){
      const smooth=row=>(row[max(0,i-1)]+2*row[i]+row[min(27,i+1)])/4;
      const a=smooth(top),b=smooth(low);
      const close=amount*min(1,(i+1)/4,(28-i)/4);
      const x=1111+i;
      const upper=Math.round(a+(b-a)*close*.75);
      const lower=Math.round(b-(b-a)*close*.25);
      ctx.drawImage(photo,x,271,1,a-271,x,271,1,upper-271);
      ctx.drawImage(photo,x,b,1,302-b,x,lower,1,302-lower);
    }
  }
  function animate(ms){
    const t=(ms+3800)%5400;
    const a=t<105?t/105:t<160?1:t<327?(327-t)/167:0;
    blink(a*a*(3-2*a));
    frame=requestAnimationFrame(animate);
  }
  function update(){
    living.style.display=reduced.matches?"none":"";
    cancelAnimationFrame(frame);
    if(!reduced.matches&&!document.hidden&&scene.classList.contains('on'))frame=requestAnimationFrame(animate);
    else blink(0);
  }
  photo.decode().then(()=>{
    new MutationObserver(update).observe(scene,{attributes:true,attributeFilter:['class']});
    document.addEventListener('visibilitychange',update);
    reduced.addEventListener('change',update);
    update();
  }).catch(()=>canvas.remove());
})();
