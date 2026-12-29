(() => {
  const query = new URLSearchParams(location.search);
  const preview = query.get('intro') === '1';
  if ((top !== window && window.frameElement?.id !== 'landscape-view') || query.has('panel') || query.get('intro') === '0' ||
      (!preview && (location.hash || performance.getEntriesByType('navigation')[0]?.type === 'back_forward'))) return;
  const root = document.createElement('div');
  root.id = 'packing';
  root.setAttribute('role','status');
  root.setAttribute('aria-label','展览加载中');
  root.innerHTML = `<div class="layout" aria-hidden="true">
    <div class="valley"></div><div class="ground"></div>
    <div class="box"><div class="base"></div>
      <div class="hinge"><div class="inside"></div><div class="shell"></div><div class="lip"></div></div>
      <div class="drops"></div>
    </div><div class="count">0%</div></div>`;
  document.body.append(root);
  const find = s => root.querySelector('.'+s);
  const layout=find('layout'), box=find('box'), lid=find('hinge'), count=find('count');
  const valley=find('valley'), ground=find('ground'), drops=find('drops');
  const portrait=matchMedia('(pointer: coarse) and (orientation: portrait)');
  const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
  let frame, raf, finished=false, elapsed=0, last, ready=false, loaded=0;
  const assets = ['hills-smooth','case-smooth','items','hills-soft'].map(name=>{
    const im=new Image();
    im.fetchPriority='high';
    im.src='assets/packing/'+name+'.webp';
    return im;
  });
  function finish(){
    if(finished) return;
    finished=true;
    clearTimeout(timeout);
    cancelAnimationFrame(raf);
    root.remove();
    if(frame){
      frame.inert=false;
      frame.style.removeProperty("opacity");
      frame.style.removeProperty('transform');
      frame.style.removeProperty('--arrival');
      frame.style.removeProperty("--rim-arrival");
      frame.style.removeProperty('z-index');
    }
    window.dispatchEvent(new Event('packed'));
  }
  const timeout=setTimeout(finish,16000);
  document.addEventListener('keydown',e=>{if(e.key==='Escape')finish()},{once:true});
  window.addEventListener('pagehide',finish,{once:true});

  // Silhouettes in the original 1670 x 942 illustration, drawn once per layer.
  const shapes=[
    ['银杏叶',767,522,103,104,'M724 568 Q751 544 743 521 Q737 510 720 506 Q722 491 736 486 Q744 474 758 477 Q774 470 782 482 Q799 482 801 495 Q813 500 810 513 Q816 525 809 533 Q767 524 728 571Z'],
    ['相机',873,454,159,129,'M798 436 L809 432 L807 427 L822 421 L825 427 L842 421 L842 415 L853 412 L856 418 L871 413 L869 407 L881 403 L885 409 L904 403 L904 398 L921 393 L925 399 L933 424 L930 426 L948 473 Q949 479 944 480 L826 514 Q821 515 820 510 L802 457 L806 455Z'],
    ['指南针',751,358,84,110,'M750 334 A37 37 0 1 0 750.1 334Z M733 307 A12.5 12.5 0 1 0 733.1 307Z M734 313 A6.5 6.5 0 1 1 733.9 313Z M733 327 L740 339 L748 337 L742 324Z'],
    ['标本卡',936,322,140,160,'M911 249 L922 250 L944 256 L952 257 L980 265 Q1004 268 998 279 L997 287 L997 296 L991 312 L991 319 L983 341 L982 354 L975 376 L974 385 Q972 407 955 398 L940 395 L927 390 L912 388 L900 382 L887 381 Q868 377 872 367 L882 343 L887 323 L892 304 L899 283 L904 259Z'],
    ['地图',785,215,232,147,'M674 281 L687 190 L732 166 L775 180 L829 145 L880 165 L897 244 L834 238 L774 286 L726 267Z']
  ];
  function createLayers(){
    return shapes.map(([name,x,y,w,h,path],i)=>{
      const piece=document.createElement('div'), canvas=document.createElement('canvas');
      piece.className='piece';
      piece.dataset.item=name;
      canvas.width=w;canvas.height=h;
      const ctx=canvas.getContext('2d');
      ctx.translate(Math.round(w/2-x),Math.round(h/2-y));
      ctx.clip(new Path2D(path));
      ctx.drawImage(assets[2],0,0);
      piece.append(canvas); drops.append(piece);
      return {piece,canvas,w,h,i,start:-Infinity};
    });
  }
  const clamp=t=>Math.min(1,Math.max(0,t));
  const smooth=t=>(t=clamp(t),t*t*(3-2*t));
  const waitImage=im=>im.decode?im.decode():new Promise((resolve,reject)=>{
    if(im.complete) return im.naturalWidth?resolve():reject();
    im.onload=resolve;im.onerror=reject;
  });
  async function run(){
    frame=document.querySelector('.home-frame');
    const rim=frame.querySelector('.rim');
    frame.inert=true;
    const critical=[frame.querySelector('.scene.on img'),rim,...caseIcons.map((pair,i)=>i===selected?pair.open:pair.closed)];
    Promise.allSettled(critical.map(im=>waitImage(im).then(()=>loaded++))).then(()=>ready=true);
    await Promise.all(assets.map(waitImage));
    if(finished)return;
    clearTimeout(timeout);
    const layers=createLayers();
    // Keep packing while the home assets load, then let the last piece land.
    const interval=240, flight=1120, closing=560, settle=390, hold=2500;
    const opening=230, zoomDelay=125, zoomDuration=260;
    const minItems=19, packingTime=(minItems-1)*interval+flight+40;
    const sweepDuration=480;
    let next=0, serial=0, side=Math.random()<.5?1:-1, lastLanding=0;
    let closeAt=Infinity;
    const reflection=document.createElement('div');
    reflection.className='reflection';
    box.append(reflection);
    function draw(now){
      if(finished)return;
      const dt=Math.min(now-(last??now),80);
      last=now;
      if(portrait.matches||document.hidden){raf=requestAnimationFrame(draw);return}
      elapsed+=dt;
      const time=elapsed;
      const w=root.clientWidth,h=root.clientHeight;
      const scale=Math.min(w/1670,h/942);
      layout.style.transform='scale('+scale+')';
      valley.style.transform='scale('+Math.max(1,w/1670/scale)+','+Math.max(1,h/942/scale)+')';
      if(reduced){
        drops.hidden=true;
        count.textContent=Math.round(loaded/critical.length*100)+'%';
        if(elapsed>8500 || (ready&&elapsed>450))return finish();
        raf=requestAnimationFrame(draw);return;
      }
      // Alternate sides to keep successive silhouettes apart. Never drift laterally.
      if(time>=next && !Number.isFinite(closeAt)){
        const item=layers[serial%layers.length];
        item.start=next;
        item.x=832+side*(56+Math.random()*66)-item.w/2;
        item.spin=(Math.random()-.5)*34;
        item.duration=flight-90*Math.random();
        lastLanding=next+item.duration;
        side=-side;
        serial++;
        next+=interval;
        if(serial>=minItems && (ready||time>=8500))closeAt=lastLanding+40;
      }
      let flash=0;
      for(const {piece,canvas,x,h:height,i,start,duration,spin} of layers){
        const p=(time-start)/(duration||flight);
        piece.hidden=p<0||p>=1;
        if(piece.hidden)continue;
        const y=-height-5+(height+651)*(.47*p+.53*p*p);
        const tilt=spin*(p-.55)+(i===0?12*Math.sin(p*7):0);
        piece.style.transform='translate3d('+x+'px,'+y+'px,0)';
        canvas.style.transform='rotate('+tilt+'deg)';
        piece.style.setProperty('--tail',(.4+.6*p)*(1-smooth((p-.87)/.13)));
        flash=Math.max(flash,smooth((p-.68)/.29));
      }
      const closedAt=closeAt+closing, openAt=closedAt+settle+hold;
      const close=smooth((time-closeAt)/closing), open=smooth((time-openAt)/opening);
      const zoom=1-Math.pow(1-clamp((time-openAt-zoomDelay)/zoomDuration),2);
      const bounce=clamp((time-closedAt)/settle);
      reflection.style.opacity=(.66+.24*flash+.1*Math.sin(time/340))*(1-close+open)*(1-zoom);
      box.style.setProperty('--sweep',clamp((time-openAt+80+sweepDuration)/sweepDuration));
      const jump=Math.sin(Math.PI*bounce)*17;
      lid.style.transform='perspective(2440px) rotateX('+(-104.9*(close-open))+'deg)';
      box.style.setProperty('--shade',1-.12*(close-open));
      // Display packing progress, not network bytes. Hold only after reaching 100.
      const percent=time<closeAt ? Math.min(90,Math.floor(90*time/packingTime))
        : 90+Math.floor(10*clamp((time-closeAt)/closing));
      const waiting=time>=packingTime && !ready && !Number.isFinite(closeAt);
      count.textContent=waiting?'正在加载展览…':percent+'%';
      count.style.fontSize=waiting?'40px':'';
      count.style.opacity=1-smooth((time-openAt)/140);
      ground.style.opacity=(1-zoom)*(1-jump/35);
      // Align both latch centers with the actual home rim at 11% and 89%.
      const target={width:frame.offsetWidth,height:rim.offsetHeight,top:(h+frame.offsetHeight)/2-rim.offsetHeight};
      const endScale=target.width*.78/(446*scale);
      const dy=(target.top+target.height*.95-h/2)/scale-155;
      const factor=1+(endScale-1)*zoom;
      box.style.transform='translate('+3*zoom+'px,'+(dy*zoom-jump)+'px) rotate('+
        (Math.sin(bounce*2*Math.PI)*1.3)+'deg) scale('+factor+')';
      if(zoom>0){
        // Open the live scene as a whole, so labels never get sliced by a mask.
        const reveal=smooth((zoom-.35)/.65);
        const size=Math.min(1,566*scale*factor/target.width);
        const bottom=scale*(155+dy*zoom);
        const y=(bottom-size*frame.offsetHeight*.46)*(1-reveal);
        frame.style.zIndex='100000';
        frame.style.transform='translateY('+y+'px) scale('+size+')';
        frame.style.opacity=smooth((zoom-.29)/.61);
        frame.style.setProperty("--rim-arrival",smooth((zoom-.78)/.22));
        frame.style.setProperty('--arrival',smooth((zoom-.76)/.24));
        root.style.opacity=1-smooth((zoom-.78)/.22);
      }
      if(time>=openAt+zoomDelay+zoomDuration){frame.style.removeProperty('opacity');return finish()}
      raf=requestAnimationFrame(draw);
    }
    raf=requestAnimationFrame(draw);
  }
  document.addEventListener('DOMContentLoaded',()=>run().catch(finish),{once:true});
})();
