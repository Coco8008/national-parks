// The village artwork is continuous. The same paths define both paper wells
// and the clipped view of the artwork carried by each loose piece.
const mountVillagePuzzle = (() => {
  // Four corners of the painted area, before rounding the frame. Project
  // the entire 5 x 4 board, including the tabs, from this one flat grid.
  const cols=5, rows=4;
  const tl=[64,163], tr=[922,204], br=[1004,785], bl=[6,917];
  function projection(a,b,c,d){
    const diff=(p,q)=>[p[0]-q[0],p[1]-q[1]];
    const cross=([x,y],[u,v])=>x*v-y*u;
    const right=diff(b,c),bottom=diff(d,c),skew=diff(diff(a,b),bottom);
    const det=cross(right,bottom);
    const g=cross(skew,bottom)/det,h=cross(right,skew)/det;
    return (x,y)=>{
      const u=x/cols,v=y/rows;
      return a.map((n,i)=>(n*(1-u-v)+b[i]*(1+g)*u+d[i]*(1+h)*v)/(1+g*u+h*v));
    };
  }
  const project=projection(tl,tr,br,bl);

  // Each shared edge is built once. Neighbouring pieces traverse the
  // same Bézier controls in reverse order, including the two loose pieces.
  const across=[
    [ 1,-1, 1,-1, 1],
    [-1,-1,-1, 1,-1],
    [ 1,-1, 1, 1, 1]
  ];
  const down=[
    [ 1,-1, 1,-1],
    [ 1,-1,-1, 1],
    [-1, 1,-1,-1],
    [ 1,-1, 1,-1]
  ];
  function edge(x,y,vertical,dir,mid=.5){
    const at=(t,z=0)=>vertical?project(x+dir*z,y+t):project(x+t,y+dir*z);
    return [
      at(0),at(mid-.17),
      at(mid-.055),at(mid-.205,.225),at(mid,.225),
      at(mid+.205,.225),at(mid+.055),at(mid+.17),at(1)
    ];
  }
  // Shift two tab positions to clear the farmer’s face and the bottom tag.
  const horizontal=across.map((row,j)=>row.map((dir,i)=>
    edge(i,j+1,false,dir,i===2&&j===2 ? .32 : .5)));
  const vertical=down.map((row,j)=>row.map((dir,i)=>
    edge(i+1,j,true,dir,j===3 ? .36 : .5)));
  function pathData(edges,x=0,y=0,closed=false){
    const point=([u,v])=>(u-x).toFixed(2)+' '+(v-y).toFixed(2);
    return edges.map((points,i)=>{
      const [a,b,c,d,e,f,g,h,k]=points.map(point);
      return (closed&&i?'':'M'+a)+'L'+b+'C'+[c,d,e,f,g,h].join(' ')+'L'+k;
    }).join('')+(closed?'Z':'');
  }
  const seamLines=pathData([...horizontal.flat(),...vertical.flat()]);
  function pieceAt(col,row,name,start,base,tilt){
    const [x,y]=project(col+.5,row+.5);
    const sides=[
      horizontal[row-1][col],vertical[row][col],
      horizontal[row][col].slice().reverse(),vertical[row][col-1].slice().reverse()
    ];
    return {name,x,y,start,base,tilt,path:pathData(sides,x,y,true)};
  }
  const shapes=[
    pieceAt(1,1,'药田',656,819,-5),
    pieceAt(3,2,'晒药架',897,789,5)
  ];
  const placed = new Set();
  const wrap = html => '<svg viewBox="-130 -130 260 260" preserveAspectRatio="none" aria-hidden="true">'+html+'</svg>';
  function well({path},i) {
    return wrap(`<defs>
      <pattern id="kraft${i}" patternUnits="userSpaceOnUse" x="-130" y="-130" width="260" height="260"
          viewBox="${i?820:350} 38 170 170">
        <image href="assets/hall-exhibit-paper.jpg" width="1672" height="250"/>
      </pattern>
      <linearGradient id="shade${i}" x2="0" y2="1">
        <stop stop-color="#753c1f"/><stop offset=".2" stop-color="#c18451"/><stop offset="1" stop-color="#dea873"/>
      </linearGradient>
    </defs>
    <path d="${path}" stroke="#ffedc2" stroke-width="5" fill="url(#shade${i})"/>
    <path d="${path}" fill="url(#kraft${i})" opacity=".65" style="filter:grayscale(1) brightness(.54) contrast(4.5);mix-blend-mode:overlay" />
    <path d="${path}" fill="none" stroke="#673216" stroke-width="2"/>`);
  }
  function tile({path,x,y},i,src) {
    return wrap(`<defs><clipPath id="cut${i}"><path d="${path}"/></clipPath></defs>
      <path d="${path}" transform="translate(0 6)" fill="#a36938" stroke="#a36938" stroke-width="9" stroke-linejoin="round"/>
      <path d="${path}" fill="#ffefd1" stroke="#ffe9bb" stroke-width="9" stroke-linejoin="round"/>
      <image href="${src}" x="${-x}" y="${-y}" width="1672" height="941" clip-path="url(#cut${i})"/>`);
  }
  function drawSeams(work){
    // Stop at the inner rim. The paper tag and its clip sit above the board.
    work.insertAdjacentHTML('beforeend',`<svg class="seams" aria-hidden="true" viewBox="0 0 1672 941" preserveAspectRatio="none">
      <defs>
        <clipPath id="painted-board"><path d="M64 164L270 174 456 186 625 192 780 198 922 205 1003 785 844 805 668 823 540 838 527 786 240 819 Q233 797 218 821 L184 825 186 893 6 917Z"/></clipPath>
        <path id="seam-lines" fill="none" stroke-linecap="round" stroke-linejoin="round" d="${seamLines}"/>
      </defs>
      <g clip-path="url(#painted-board)">
        <use href="#seam-lines" stroke="#fff2ca" stroke-width="3" opacity=".68" transform="translate(.8 1.5)"/>
        <use href="#seam-lines" stroke="#392c20" stroke-width="2.6" opacity=".85"/>
      </g></svg>`);
  }
  return function mount(work,hit,src,openResearch,playVideo) {
    drawSeams(work);
    let selected=-1, dragging=null, timer;
    const complete=()=>placed.size===shapes.length;
    const explain=()=>hint('拖动拼片，或先点拼片再点缺口');
    const board=hit('拼出凉水村',[19,146,980,782],()=>complete()?openResearch():explain());
    const label=hit('拼图玩法',[226,801,295,86],()=>complete()?playVideo():explain(),'village-label');
    label.innerHTML='<svg viewBox="0 0 40 40" aria-hidden="true"><path fill="currentColor" d="M3 9h10c4 0-3-9 5-9s2 9 6 9h9v9c0 4 7-3 7 5s-7 1-7 5v9h-9c-4 0 2-8-6-8s-1 8-5 8H3v-9c0-4 8 3 8-5s-8-1-8-5z"/></svg>拼出凉水村';
    const note=document.createElement('span');
    note.className='village-hint';
    note.setAttribute('role','status');
    work.append(note);
    const prompt='完成拼图解锁调研视频';
    note.textContent=prompt;
    function hint(text){
      clearTimeout(timer);
      note.textContent=text;
      timer=setTimeout(()=>note.textContent=prompt,2400);
    }
    function finish(){
      clearTimeout(timer);
      note.remove();
      board.setAttribute('aria-label','查看凉水村调研');
      label.classList.add('ready');
      label.setAttribute('aria-label','查看调研视频');
      label.textContent='查看调研视频';
    }
    if(complete()){finish();return}
    const parts=[];
    function select(i){
      selected=i;
      for(const part of parts)part.piece.setAttribute('aria-pressed',String(part.id===i));
    }
    function drop(i,j){
      if(i<0){hint('先选下方拼片，再点对应缺口');return}
      if(i!==j){hint('对照拼片的边缘，再试另一个缺口');return}
      const {piece,slot}=parts.find(p=>p.id===i);
      placed.add(i);
      piece.remove();
      slot.remove();
      select(-1);
      if(complete()){
        finish();
        label.focus({preventScroll:true});
      }else{
        hint('还差一块');
        parts.find(p=>!placed.has(p.id)).piece.focus({preventScroll:true});
      }
    }
    function point(e){
      const r=work.getBoundingClientRect();
      return [(e.clientX-r.left)*1672/r.width,(e.clientY-r.top)*941/r.height];
    }
    shapes.forEach((shape,i)=>{
      if(placed.has(i))return;
      const {x,y,start,base,tilt,name}=shape;
      const piece=hit(name+'拼片',[start,base,260,260],e=>{
        if(e.detail===0){select(i);hint('点选对应的缺口')}
      },'village-piece');
      const slot=hit(name+'缺口',[x,y,260,260],()=>drop(selected,i),'village-slot');
      parts.push({id:i,piece,slot});
      slot.innerHTML=well(shape,i);
      piece.innerHTML=tile(shape,i,src);
      piece.style.setProperty('--angle',tilt+'deg');
      piece.setAttribute('aria-pressed','false');
      piece.onpointerdown=e=>{
        if(!e.isPrimary||e.button!==0||dragging)return;
        piece.setPointerCapture(e.pointerId);
        select(i);
        const [sx,sy]=point(e);
        dragging={sx,sy,id:e.pointerId};
      };
      piece.onpointermove=e=>{
        if(!dragging||!piece.hasPointerCapture(e.pointerId))return;
        const [u,v]=point(e);
        const dx=u-dragging.sx,dy=v-dragging.sy;
        if(!dragging.moved&&Math.hypot(dx,dy)<12)return;
        dragging.moved=true;
        piece.classList.add('moving');
        piece.style.left=(start+dx)/16.72+'%';
        piece.style.top=(base+dy)/9.41+'%';
      };
      function reset(){
        dragging=null;
        piece.classList.remove('moving');
        piece.style.left=start/16.72+'%';
        piece.style.top=base/9.41+'%';
      }
      piece.onpointerup=e=>{
        if(!dragging||!piece.hasPointerCapture(e.pointerId))return;
        const {sx,sy,moved}=dragging;
        reset();
        if(!moved){hint('点选对应的缺口');return}
        const [u,v]=point(e);
        const near=(cx,cy)=>Math.hypot(cx-x,cy-y)<120;
        if(near(u,v)||near(start+u-sx,base+v-sy))drop(i,i);
        else hint('再试一次，或点选对应缺口');
      };
      piece.onlostpointercapture=e=>{if(dragging?.id===e.pointerId)reset()};
    });
  };
})();
