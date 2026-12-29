// The browser automatically focuses the first control of showModal().
// Only show focus feedback after deliberate keyboard navigation.
(() => {
  const root=document.documentElement;
  addEventListener('keydown', e=>{
    if(e.key==='Tab'||e.key.startsWith('Arrow')) root.setAttribute('data-keys','');
  },true);
  const reset=()=>root.removeAttribute('data-keys');
  addEventListener('pointerdown',reset,true);
  addEventListener('touchstart',reset,{capture:true,passive:true});
  addEventListener('pageshow',reset);
})();

// Wait for the chosen artwork, including any foreground that replaces printed
// content. A stale load callback cannot reveal the preceding work.
const prepareArtwork = (() => {
  const latest=new WeakMap();
  return (host, layers) => {
    const key={};
    latest.set(host,key);
    const urls=new Set();
    for(const layer of layers.filter(Boolean)){
      const background=layer.tagName==='IMG'?'url("'+layer.src+'")':getComputedStyle(layer).backgroundImage;
      const url=background.match(/url\(["']?([^"')]+)/)?.[1];
      if(!url)continue;
      if(!urls.size)host.style.setProperty('--extension','url("'+url+'")');
      urls.add(url);
    }
    if(!urls.size)return;
    host.classList.add('preparing-art');
    const show=()=>{if(latest.get(host)===key)host.classList.remove('preparing-art')};
    const timer=setTimeout(show,4500);
    Promise.allSettled([...urls].map(src=>{
      const img=new Image();
      img.src=src;
      return img.decode ? img.decode() : new Promise(done=>img.onload=img.onerror=done);
    })).then(()=>{clearTimeout(timer);show()});
  };
})();
