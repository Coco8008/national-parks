// 同一组矢量动效用于棋盘、手记与独立预览。
const paperEffects=(()=>{
const paper=new URL('assets/book/paper.jpg',document.currentScript.src).href;
const path=(d,c,a='')=>`<path d="${d}" fill="${c}" ${a}/>`
const circ=(x,y,r,c)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`
const group=(t,body,a='')=>`<g transform="${t}" ${a}>${body}</g>`
const seq=(n,fn)=>Array.from({length:n},(_,i)=>fn(i)).join('')
const grad=(id,colors)=>`<linearGradient id="${id}" x2=".35" y2="1">${colors.map((c,i)=>`<stop offset="${i/(colors.length-1)}" stop-color="${c}"/>`).join('')}</linearGradient>`
const leaf=(x,y,angle,len,width=0.26,c='#879a33',d='#b6c653')=>group(`translate(${x} ${y}) rotate(${angle}) scale(${len/100} ${len*width/30})`,path('M0 0Q32 -26 100 -9Q48 -10 0 0',d)+path('M0 0Q42 -1 100 -9Q45 17 0 0',c)+path('M0 0Q47 -7 100 -9Q51 -10 0 0','#dfde80'))
function base(i){
const y=[80,125,76,111][i],gold='url(#gold)',shade='filter="url(#shadow)"'
return `<svg aria-hidden="true" viewBox="0 0 400 400" xmlns="http://www.w3.org/2000/svg"><defs>
${grad('gold',['#ffdb73','#d19229','#fcd46d','#bf7818'])}
${grad('sky',['#ffeacf','#fff5d8','#ffe8ba'])}
${grad('white',['#fffef3','#f1dab3','#fffbee'])}
${grad('berry',['#ffc453','#db7e0a'])}
${grad('red',['#ff8035','#dd4d1e','#aa3012'])}
<filter id="shadow" x="-50%" y="-50%" width="200%" height="220%"><feDropShadow dx="1" dy="3" stdDeviation="2.3" flood-color="#3d260b" flood-opacity=".39"/></filter>
<pattern id="grain" patternUnits="userSpaceOnUse" width="145" height="145"><image href="${paper}" width="145" height="145" preserveAspectRatio="xMidYMid slice"/></pattern>
<clipPath id="disc"><circle cx="200" cy="200" r="173"/></clipPath></defs>
<g filter="url(#shadow)">${circ(200,202,189,'#976120')+circ(200,200,189,gold)+circ(200,200,181,'#0e342c')+circ(200,200,174,'#fae8b7')}</g>
<g clip-path="url(#disc)">${circ(200,200,173,'url(#sky)')}
${i===3?'':group('translate(270 '+y+')',seq(10,k=>group('rotate('+(k*17-90)+')',path('M0 0L-10 -170H10Z','#fff7e5')))+circ(0,0,23,'#efb44f'))}
${['#b3c4aa','#7ca790','#4e8873','#24624f','#103e31'].map((c,k)=>group('translate(0 '+([231,160,220,161][i]+k*27)+')',path(`M0 10 Q42 ${-30+k*4} 76 -6 T142 14 Q178 ${10+k*6} 205 35 Q242 57 272 25 T339 -2 L410 -30V250H0Z`,c),shade)).join('')}
<g class="paper-scene"></g></g>
${circ(200,200,189,'url(#grain)').replace('/>',' style="mix-blend-mode:multiply;opacity:.54"/>')}</svg>`
}
const clamp=x=>Math.max(0,Math.min(1,x)),ease=x=>1-(1-clamp(x))**3,ss=x=>.5-.5*Math.cos(Math.PI*clamp(x)),spring=x=>1-Math.cos(11*clamp(x))*Math.exp(-6*clamp(x))
const shadow='filter="url(#shadow)"',gold='url(#gold)'
function paw(t){
 const f=clamp((t-.45)/.88)
 const stamp=(d,k)=>{const x=clamp((t-.18-k*.028)/.48);return group('translate(200 194) scale('+(1.35*(1.5-.5*spring(x)))+') translate(-200 -194)',d,'opacity="'+ss(x*3)+'"')}
 return group('rotate('+(-15*Math.sin(f*3.14))+' 95 151)',leaf(72,148,-39,67,.46),shadow)+leaf(271,259,-27,65,.43)+group('translate(0 0)',stamp(path('M200 175C223 175 273 203 247 228C229 245 217 225 200 225S171 245 153 228C127 203 177 175 200 175','#a74524')+path('M147 216Q159 194 212 177Q193 168 161 191Q148 201 147 216','#c25a31'),0)+seq(5,k=>{const x=k-2;return stamp(group(`translate(${200+x*29} ${146+x*x*8}) rotate(${x*11})`,`<ellipse rx="${14-Math.abs(x)}" ry="16" fill="#ad4925"/>`+path('M-4 -19Q0 -29 4 -19Z','#a34121')),Math.abs(x)+1)}),shadow)+seq(12,k=>group(`translate(${200+Math.cos(k*2.4)*(57+78*f)} ${182+Math.sin(k*2.4)*(39+62*f)+35*f*f}) rotate(${k*38+110*f})`,path('M-3 0L1 -6 4 2Z',k%2?'#fff9da':'#da9a41'),'opacity="'+Math.sin(f*Math.PI)+'"'))
}
function compass(t){
  // 原版正面构图，盘面轻旋后回正，指针惯性回摆。
  const u=clamp((t-.02)/.52)
  const angle=33-360*(1-ease(u)) + 9*Math.sin(26*(t-.39))*Math.exp(-Math.abs(t-.39)*9)
  const edge=seq(60,k=>group('rotate('+k*6+')',path(k%5?'M-1.3 -132H1.3V-125H-1.3Z':'M-2 -133H2V-120H-2Z','#ffe4a1')))
  const star=seq(8,k=>group('rotate('+k*45+') scale('+(k%2?.72:1)+')',path('M0 -105L-23 0H0Z','#75935a')+path('M0 -105L23 0H0Z','#aec187')))
  const dial=circ(0,4,154,'#784819')+circ(0,0,154,gold)+circ(0,0,144,'#f8d37a')+circ(0,0,139,'#123b31')+edge+circ(0,0,116,gold)+circ(0,0,110,'url(#sky)')+star+circ(0,0,52,gold)+circ(0,0,48,'#f7df9e')
  const needle=path('M0 -127L-34 0 0 127 34 0Z','#123b31')+path('M0 127L-34 0H0Z','#2e6c55')+path('M0 -127L-34 0H34Z','#b03419')+path('M0 -127L-34 0H0Z','#f66b2e')+circ(0,1,21,'#71421a')+circ(0,0,20,gold)+circ(0,0,13,'#ffe097')
  return circ(200,200,173,'#143e31')+group('translate(200 200)',group('rotate('+(-10*(1-spring(u)))+')',dial,shadow)+group('rotate('+angle+')',needle,shadow))
}
function restore(t){
  const step=clamp((t-.04)/.55),hit=clamp((t-.59)/.65)
  const drop=-355*(1-step*step)+7*Math.sin(hit*12)*Math.exp(-hit*4)
  // 旗杆固定端不动，沿布面向外传递波峰。
  const y=(x,h)=>h+Math.sin(5*x-7*t)*x*16-10*Math.sin(Math.PI*x)
  const strip=(a,b,c)=>path('M'+seq(33,k=>{
    const x=k/32;return (147+161*x)+' '+y(x,a)+' '
  })+' L270 '+y(.76,(a+b)/2)+' L'+seq(33,k=>{
    const x=1-k/32;return (147+161*x)+' '+y(x,b)+' '
  })+'Z',c)
  const cloth=strip(100,188,'url(#red)')+path('M147 100Q196 135 239 '+y(.57,100)+'Q196 146 147 161Z','#fbaf5d','opacity=".35"')
  const pole=path('M134 89H148V292H134Z','#a76722')+path('M135 89H143V292H135Z','#f6c361')+circ(141,83,16,gold)
  const rod=group(`translate(0 ${drop}) rotate(${-11+12*(1-step)+4*Math.sin(hit*12)*Math.exp(-hit*4)} 141 285)`,cloth+pole,shadow)
  const turf=path('M37 337Q163 216 365 315L375 410H33Z','#819431')+
    seq(32,k=>circ(70+8*k,315-40*Math.sin(Math.PI*k/31),7+3*Math.sin(k*4),k%3?'#a8b73b':'#b7c74b'))
  const sprout=group(`translate(198 287) scale(${Math.max(.001,spring((t-.65)/.78))})`,path('M0 1Q10 -22 0 -37Q14 -23 5 0','#68822a')+leaf(5,-19,-142,42,.49)+leaf(5,-26,-23,51,.42),shadow)
  return group('translate(0 0)',turf,shadow)+rod+group('translate(0 0)',path('M30 357Q160 248 370 332L372 410H30Z','#718622')+
    seq(42,k=>circ(81+5.9*k,323-33*Math.sin(Math.PI*k/41),7+3*Math.cos(k*3),k%3?'#99ad2e':'#a8b83e'))+
    path('M15 400Q149 302 240 337T380 350V402H10Z','#576f22')+leaf(113,303,-155,70)+leaf(113,303,-104,53)+leaf(256,310,-37,79)+leaf(256,310,-62,45),shadow)+sprout+seq(9,k=>circ(147+(k-4)*22*hit,282-Math.sin(hit*Math.PI)*(22+13*Math.cos(7*k)),3.6*Math.sin(hit*Math.PI),'#d9a23d'))
}
const draw={compass,paw,restore}
let id=0
function mount(container,kind){
  const prefix='medal'+(++id)+'-'
  const scoped=s=>s.replaceAll('id="','id="'+prefix).replaceAll('url(#','url(#'+prefix)
  container.innerHTML=scoped(base({compass:1,paw:2,restore:3}[kind]))
  const scene=container.querySelector('.paper-scene')
  const paint=t=>scene.innerHTML=scoped(draw[kind](t))
  paint(0)
  return paint
}
function play(container,kind){
  const paint=mount(container,kind)
  if(matchMedia('(prefers-reduced-motion: reduce)').matches){paint(1.8);return}
  const start=performance.now()
  function frame(now){
    if(!container.isConnected)return
    const t=(now-start)/1000
    paint(t)
    if(t<1.9)requestAnimationFrame(frame)
  }
  requestAnimationFrame(frame)
}
return {mount,play}
})()
