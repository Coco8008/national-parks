// 首页原画为 1672 × 941。局部坐标以各自画幅左上角为原点。
(() => {
 const reduce=matchMedia('(prefers-reduced-motion: reduce)');
 const {sin,cos,PI}=Math;
 const pulse=(t,c,w)=>Math.abs(t-c)<w ? (1+cos(PI*(t-c)/w))/2:0;
 const turn=(g,x,y,a,draw)=>{
   g.save();g.translate(x,y);g.rotate(a);g.translate(-x,-y);draw();g.restore();
 };
 function canvas(w,h){
   const c=document.createElement('canvas');c.width=w;c.height=h;
   return c.getContext('2d');
 }
 // 只补运动轮廓内侧会露出的窄边，远景和未遮挡部分始终保留原像素。
 function backing(src,path,depth,padding=0){
   const {width:w,height:h}=src.canvas, g=canvas(w,h);
   g.fill(new Path2D(path.split("|")[0]));
   if(padding){g.lineWidth=padding;g.lineCap=g.lineJoin="round";g.stroke(new Path2D(path.replace("|"," ")))}
   const mask=g.getImageData(0,0,w,h).data;
   const image=src.getImageData(0,0,w,h),data=image.data;
   const original=mask.slice();
   // 翅膀和叶梢下的山林需要保留纸纹，记录每层像素的边界来源。
   const origin=path.includes("|")?new Int32Array(w*h):null;
   let edge=[];
   for(let y=1;y<h-1;y++)for(let x=1;x<w-1;x++){
     let k=(y*w+x)*4+3;
     if(mask[k]&&(!mask[k-4]||!mask[k+4]||!mask[k-w*4]||!mask[k+w*4]))edge.push(k);
   }
   const offsets=[4,-4,w*4,-w*4];
   for(let step=0;step<depth;step++){
     const next=[];
     for(const k of edge){
       let r=0,b=0,v=0,n=0;
       for(const d of offsets){
         const j=k+d;
         if(mask[j]===0){
           if(origin&&!origin[k>>2])origin[k>>2]=origin[j>>2]||j;
           n++;r+=data[j-3];v+=data[j-2];b+=data[j-1]}
         else if(mask[j]&&mask[j]!==254){mask[j]=254;next.push(j)}
       }
       if(n){data[k-3]=r/n;data[k-2]=v/n;data[k-1]=b/n}
     }
     for(const k of edge)mask[k]=0;
     edge=next.filter(k=>mask[k]);
   }
   // 仅在补出的底层柔化采样带，避免把树叶和云彩沿直线延伸。
   g.putImageData(image,0,0);
   const blend=canvas(w,h);
   blend.filter='blur(6px)';blend.drawImage(g.canvas,0,0);
   const fill=blend.getImageData(0,0,w,h).data;
   for(let k=3;k<mask.length;k+=4){
     if(original[k]&&!mask[k]){
       const edgePixel=origin?.[k>>2];
       const sample=edgePixel?2*edgePixel-k:0;
       const texture=sample>0&&sample<mask.length&&!original[sample]&&Math.abs((sample>>2)%w-(k>>2)%w)<depth*2;
       for(let j=k-3;j<k;j++)data[j]=texture?data[sample+j-k]*.78+fill[j]*.22:fill[j];
     }
   }
   g.putImageData(image,0,0);return g.canvas;
 }
 function region(photo,out,x,y,w,h){
   const src=canvas(w,h);src.drawImage(photo,-x,-y);
   const g=canvas(w,h);
   function layer(path,soft=1){
     const mask=canvas(w,h);mask.filter='blur('+soft+'px)';mask.fill(new Path2D(path));
     mask.filter='none';mask.globalCompositeOperation='source-in';mask.drawImage(src.canvas,0,0);
     return ()=>g.drawImage(mask.canvas,0,0);
   }
   return {src,g,layer,commit:()=>out.drawImage(g.canvas,x,y)};
 }
 function lid(g,x,y,w,h,amount,color,angle=0){
   if(amount<.01)return;
   turn(g,x,y,angle,()=>{
     g.translate(x,y);g.scale(w,h);g.beginPath();g.ellipse(0,0,1,1,0,0,2*PI);g.clip();
     const shade=g.createLinearGradient(0,-1,0,1);
     shade.addColorStop(0,color);shade.addColorStop(.68,'#281b14');shade.addColorStop(1,color);
     g.fillStyle=shade;g.beginPath();g.moveTo(-1,-1);g.lineTo(1,-1);g.lineTo(1,0);
     g.quadraticCurveTo(0,-2.2+2.9*amount,-1,0);g.fill();
     g.beginPath();g.moveTo(-1,1);g.lineTo(1,1);g.lineTo(1,0);
     g.quadraticCurveTo(0,2.2-1.65*amount,-1,0);g.fill();
   });
 }
 function tiger(photo,out){
   const {src,g,layer,commit}=region(photo,out,800,0,488,402);
   const ear='M332 143 Q351 107 381 113 Q413 122 390 168 L366 188 Z';
   const head='M125 194 Q128 169 145 154 Q133 127 182 131 L216 132 Q240 104 336 134 L358 162 L381 229 L330 306 L259 313 L196 283 L177 248 Q119 255 125 194Z';
   const base=backing(src,'M121 195 Q124 167 140 151 Q128 126 181 128 L210 129 Q237 104 294 119 Q311 105 329 127 L337 124 Q358 101 389 111 Q413 129 396 168 L354 224 L229 293 L170 250 Q110 249 121 195Z',20);
   const face=layer(head,3),ears=layer(ear,1.1),far=layer('M287 126 Q320 102 327 131 L320 145Z');
   const rootFur=layer('M342 157L390 152L395 172L371 197L340 183Z',2);
   const whiskers=layer('M64 127 L141 144 L139 189 L117 236 L60 217Z M192 86H269L249 122L210 134Z',7);
   const wing=layer('M89 99 L58 85 Q55 81 64 53 Q75 46 86 77Z M89 99 Q47 124 49 99 Q50 75 89 99Z',.45);
   const insect=layer('M69 117L88 95Q98 93 96 102L87 106L74 119Z',.35);
   // 蝴蝶后面是没有树枝的天空，取同高度相邻的天空作底。
   const sky=canvas(488,402);sky.drawImage(base,0,0);
   // 下颌运动时，防止远处残留一圈原图毛尖。
   const chin=sky.getImageData(124,245,50,10);
   for(let j=0;j<chin.data.length;j+=4){
     if(chin.data[j+2]>166 && chin.data[j+1]>222){
       chin.data[j+1]=217;chin.data[j+2]=147;
     }
   }
   sky.putImageData(chin,124,245);
   const patch=canvas(488,402);patch.filter='blur(3px)';patch.fill(new Path2D('M41 82L59 41L82 44L96 69L127 65L132 94L90 123L67 126L40 114Z'));
   patch.filter='none';patch.globalCompositeOperation='source-in';patch.drawImage(src.canvas,-86,11);
   sky.drawImage(patch.canvas,0,0);
   const tail=region(photo,out,1100,660,480,163);
   const tip=tail.layer('M47 95Q44 36 162 44L308 52L312 128L94 134Q47 133 47 95Z',3);
   const pad=backing(tail.src,'M40 91Q39 32 163 40L298 51L295 132L90 139Q42 135 40 91Z',22);
   return t=>{
     const rise=pulse(t,2.6,2.4)+.68*pulse(t,8.3,2.1);
     g.drawImage(sky.canvas,0,0);
     turn(g,310,217,.052*rise,()=>{
       far();rootFur();turn(g,372,182,.043*pulse(t,3.8,.42)-.014*pulse(t,4.25,.32)+.035*pulse(t,9,.48),ears);
       whiskers();face();
       lid(g,250,152,10,6.6,pulse(t,1.1,.135)+pulse(t,5.1,.16)+pulse(t,9.6,.13),'#743912',-.17);
     });
     g.save();g.translate(89+22*sin(t*PI/3)+6*sin(t*PI),98-26*rise+8*sin(t*PI*2/3));
     g.rotate(.24*sin(t*PI/3));g.translate(-89,-98);
     turn(g,89,98,-.61,()=>{
       g.translate(89,98);g.scale(1,.65+.35*cos(5*PI*t+.9*sin(PI*t)));g.translate(-89,-98);
       turn(g,89,98,.61,wing);
     });
     insect();
     g.strokeStyle='#4c2f1b';g.lineWidth=.85;g.beginPath();
     g.moveTo(92,98);g.quadraticCurveTo(94,89,102,87);
     g.moveTo(92,99);g.quadraticCurveTo(99,91,106,93);g.stroke();
     g.restore();commit();
     tail.g.drawImage(pad,0,0);
     turn(tail.g,296,87,.038*pulse(t,4.3,1.4)+.031*pulse(t,9.4,1.5),tip);tail.commit();
   };
 }
 function gibbon(photo,out){
   const {src,g,layer,commit}=region(photo,out,800,0,855,850);
   const face='M292 363Q278 246 367 231Q468 222 488 349L476 398Q373 461 292 363Z';
   const body='M262 372L470 365L521 463L513 559L462 742L404 778Q230 723 274 494Z';
   const legs='M315 683Q323 598 501 533Q542 534 538 600Q608 515 644 581Q672 649 502 770L480 799Q354 793 315 683Z';
   const base=backing(src,'M39 78L93 40Q114 66 129 125L189 244L282 314Q289 234 365 224Q461 218 497 330L592 250L683 103L744 23L795 15L780 58L740 179L686 315L621 415L522 508L522 532L548 582Q630 512 656 582Q679 677 499 781L461 801Q222 760 261 502L143 382L88 305L57 197Z',34);
   const torso=layer(body,5),feet=layer(legs,3),head=layer(face,3);
   const foliage=layer('M484 73 Q475 108 507 168 Q554 121 500 79 Q515 123 591 140 Q564 76 495 71Z',1);
   // 每行记录手臂两侧的毛根。外缘沿原画的色差找毛尖，内层保留完整毛发。
   const profiles=[
     [[73,42,106],[100,43,114],[120,48,122],[140,53,132],[160,57,145],
      [180,58,158],[200,61,169],[220,65,178],[240,73,184],[260,80,201],
      [280,86,222],[300,97,247],[320,110,277],[340,119,292],[360,139,304],
      [380,156,315],[400,181,320],[420,205,324],[440,225,320],[460,246,318],[480,266,303],[505,274,299]],
     [[49,730,770],[65,717,763],[80,709,757],[100,701,752],[120,692,749],
      [140,674,742],[160,664,738],[180,647,735],[200,637,728],[220,624,724],
      [240,614,717],[260,598,708],[280,579,701],[300,554,691],[320,532,679],
      [340,503,667],[360,480,652],[380,470,640],[400,463,618],[420,463,598],
      [440,462,576],[460,462,548],[480,469,530],[505,480,511]]
   ];
   const original=src.getImageData(0,0,855,850);
   const bg=base.getContext('2d'),forest=bg.getImageData(0,0,855,850);
   const clamp=v=>Math.min(1,Math.max(0,v)),pix=original.data;
   function fur(rows,index){
     const piece=canvas(855,850),cut=piece.createImageData(855,850);
     const start=rows[0][0];
     for(let i=1;i<rows.length;i++){
       const [y0,a,b]=rows[i-1],[y1,c,d]=rows[i];
       for(let y=y0;y<y1;y++){
         const f=(y-y0)/(y1-y0),lo=a+f*(c-a),hi=b+f*(d-b);
         const wrist=clamp((y-start)/25),shoulder=clamp((y-305)/40);
         for(let x=Math.floor(lo)-34;x<=hi+34;x++){
           const k=4*(y*855+x),left=x<(lo+hi)/2;
           const inner=left===!!index;
           const distance=left?x-lo:hi-x;
           const [r,v,blue]=[pix[k],pix[k+1],pix[k+2]];
           const gold=clamp((r-v-5)/19)*clamp((r-131)/76)*clamp((v-blue-4)/27);
           const margin=5+10*wrist;
           let alpha=Math.max(clamp((distance+1)/5),gold*clamp((distance+margin)/5));
           if(inner)alpha=Math.max(alpha,shoulder*clamp((distance+9)/10));
           for(let j=0;j<3;j++)cut.data[k+j]=pix[k+j];
           cut.data[k+3]=255*alpha*clamp((y-start)/8)*clamp((505-y)/16);
           // 从相同高度的树叶、枝干和山色续接遮挡区，保留纸纹。
           const amount=clamp((distance+margin+2)/5)*wrist;
           const sx=Math.round((left?lo:hi)+(left?-1:1)*(margin+3+Math.max(0,distance+margin)*.67));
           const sample=4*(y*855+sx);
           const mix=clamp((505-y)/38)*(inner?1-shoulder:1)*clamp((distance+34)/9);
           for(let j=0;j<3;j++){
             const value=pix[k+j]*(1-amount)+pix[sample+j]*amount;
             forest.data[k+j]+=mix*(value-forest.data[k+j]);
           }
         }
       }
     }
     piece.putImageData(cut,0,0);
     if(!index)return ()=>g.drawImage(piece.canvas,0,0);
     // 沿右臂中线收窄，腕根与肩部自然过渡，保留原画外侧的细毛。
     const slim=canvas(855,850);
     for(let i=1;i<rows.length;i++){
       const [y0,a,b]=rows[i-1],[y1,c,d]=rows[i];
       for(let y=y0;y<y1;y++){
         const f=(y-y0)/(y1-y0),mid=(a+b+f*(c+d-a-b))/2;
         const weight=clamp((y-78)/116)*clamp((467-y)/104);
         const trim=.115*weight*weight*(3-2*weight);
         slim.drawImage(piece.canvas,0,y,855,1,mid*trim,y,855*(1-trim),1);
       }
     }
     return ()=>g.drawImage(slim.canvas,0,0);
   }
   const arms=profiles.map(fur);
   // 树枝及腕根完全静止，过渡在原画手臂内部完成。
   for(let y=0;y<110;y++){
     for(let x=0;x<855;x++){
       const amount=clamp(((x<400?89:67)-y)/13);
       const k=(855*y+x)*4;
       for(let j=0;j<3;j++)forest.data[k+j]+=amount*(pix[k+j]-forest.data[k+j]);
     }
   }
   bg.putImageData(forest,0,0);
   // 握枝处四指在前，树皮从食指背后延续到右侧。
   const grip=canvas(855,850);
   grip.drawImage(src.canvas,0,0);
   grip.save();grip.clip(new Path2D('M85 12H115L113 47L78 42L81 28Z'));
   grip.drawImage(src.canvas,112,18,36,35,80,10,36,35);grip.restore();
   const still=canvas(855,850);
   still.filter='blur(1px)';
   still.fill(new Path2D('M17 6H114L115 47L98 47L80 73L28 74Z M661 0H854V95H655Z'));
   still.filter='none';still.globalCompositeOperation='source-in';still.drawImage(grip.canvas,0,0);
   // 手背、腕根、枝条共用完整原画，衔接区在前臂内部，避免横向硬切。
   const joint=still.createLinearGradient(0,58,0,96);
   joint.addColorStop(0,'#000');joint.addColorStop(1,'transparent');
   still.globalCompositeOperation='destination-in';still.fillStyle=joint;
   still.fillRect(0,0,855,850);
   const hands=()=>g.drawImage(still.canvas,0,0);
   // 手腕固定，按肩膀偏移重新解两段手臂的关节角度。
   function arm(segment,x,y,ex,ey,sx,sy,side){
     const a=Math.hypot(ex-x,ey-y),b=Math.hypot(sx-ex,sy-ey);

     const initial=Math.atan2(ey-y,ex-x),end=Math.atan2(sy-ey,sx-ex);
     const mask=(draw,part)=>{
       g.save();g.translate(ex,ey);g.rotate(Math.atan2(sy-y,sx-x));g.beginPath();
       g.rect(part?-700:-22,-600,722,1200);g.clip();
       g.rotate(-Math.atan2(sy-y,sx-x));g.translate(-ex,-ey);draw();g.restore();
     };
     return (dx,dy)=>{
       const u=sx+dx-x,v=sy+dy-y,d=Math.hypot(u,v);
       const angle=Math.atan2(v,u)+side*Math.acos(Math.max(-1,Math.min(1,(a*a+d*d-b*b)/(2*a*d))));
       const j=x+a*cos(angle),k=y+a*sin(angle);
       turn(g,x,y,angle-initial,()=>mask(segment,true));
       g.save();g.translate(j-ex,k-ey);
       turn(g,ex,ey,Math.atan2(sy+dy-k,sx+dx-j)-end,()=>mask(segment,false));g.restore();
     };
   }
   const l=arm(arms[0],73,60,137,275,313,398,1),r=arm(arms[1],776,40,646,277,458,406,-1);
   return t=>{
     const phase=t*PI/3,dx=9*sin(phase)+3*sin(2*phase),dy=-.035*dx*dx;
     g.drawImage(base,0,0);l(dx,dy);r(dx,dy);hands();
     turn(g,492,78,.038*sin(phase*3)*pulse(t,4.2,2.8),foliage);
     g.save();g.translate(dx,dy);
     turn(g,390,389,-.02*sin(phase-.42),()=>{
       torso();turn(g,427,653,-.052*sin(phase-.65),feet);
     });
     turn(g,388,381,.075*pulse(t,2.7,1.65)-.045*pulse(t,8.3,1.6),()=>{
       head();const blink=pulse(t,1.7,.155)+pulse(t,6.3,.145)+pulse(t,10.7,.16);
       for(const x of [336,381])lid(g,x,309,10,7,blink,'#38271c');
     });
     g.restore();commit();
   };
 }
 // 金斑喙凤蝶。下列坐标以原图右侧 972 × 941 的画幅为准。
 function wuyi(photo,out){
   const {src,g,layer,commit}=region(photo,out,700,0,972,941);
   const left=`M462 429L439 407 C339 364 257 342 178 354
     C110 363 13 391 21 448 C33 503 133 514 152 553
     Q159 575 181 586 Q247 637 314 569
     C305 606 276 652 291 649 Q327 641 317 692 Q316 711 329 695
     Q362 677 358 718 Q357 728 366 721 C416 693 394 791 374 845
     Q369 866 380 860 C398 839 404 704 459 737
     Q472 746 474 720 Q482 700 502 703 Q521 699 507 629
     L486 484Z`;
   const right=`M462 422L475 380 C504 253 684 42 776 48
     C858 51 805 192 795 227 C784 263 803 301 791 331
     C767 396 785 413 675 406 Q710 414 731 439 L770 467
     Q779 476 766 480 Q743 493 779 533 Q785 542 775 539
     C744 533 744 562 765 577 Q775 587 760 585
     C736 584 739 605 773 632 L838 688 Q850 705 836 698
     C783 652 709 596 696 651 Q691 660 681 653
     Q659 633 639 647 Q630 653 620 638 L542 493 L493 448Z`;
   const thorax='M421 354L434 362L442 351L450 361Q462 360 462 375Q497 391 504 448Q552 552 540 565Q522 569 474 467L447 447L431 393Q418 385 424 373Z';
   const leaf='M121 941C114 925 138 877 130 838 Q116 705 233 574 L432 488 Q729 441 1000 438 L1000 476 C903 662 864 744 636 834 Q540 878 402 884 L256 894 Q161 889 126 941Z';
   const feelers=['M425 375Q379 309 326 299','M446 362Q438 280 474 244'];
   // 沿触角和翅缘补出移开时显露的山色与叶面。
   const clean=backing(src,left+right+'|'+feelers.join(''),39,13);
   const wings=[layer(left,.65),layer(right,.65)],body=layer(thorax,.6);
   const blade=canvas(972,941);
   blade.clip(new Path2D(leaf));blade.drawImage(clean,0,0);
   // 主脉从左下叶尖一直延伸到右侧叶柄。阴影随翅面遮挡逐渐加深。
   const vein=new Path2D('M321 743 Q343 727 364 710 C487 624 612 543 773 487');
   const ink=blade.createLinearGradient(320,740,773,487);
   for(const [u,color] of [[0,'#c3b346'],[.13,'#938634'],[.34,'#51491c'],[.49,'#655e24'],[.7,'#373b12'],[.94,'#807129'],[1,'#a49135']]) ink.addColorStop(u,color);
   blade.lineCap='round';
   blade.strokeStyle='#262d1277';blade.lineWidth=8;blade.stroke(vein);
   blade.strokeStyle=ink;blade.lineWidth=5.8;blade.stroke(vein);
   blade.translate(0,-2);blade.strokeStyle='#fff2a138';blade.lineWidth=1.3;blade.stroke(vein);
   const rest=backing(clean.getContext('2d'),leaf,34,12);
   // 叶尖抬起时，露出的底边延续同一高度的河面。
   const river=rest.getContext('2d');
   // 左前翅抬起时，叶缘背后应是山林。移除补边时镜像出来的第二条叶缘。
   const grove=canvas(972,941);
   grove.filter='blur(5px)';
   grove.fill(new Path2D('M149 529L268 563L202 625L161 613Z'));
   grove.filter='none';grove.globalCompositeOperation='source-in';
   grove.drawImage(src.canvas,42,540,115,64,134,519,145,117);
   river.drawImage(grove.canvas,0,0);
   const water=river.getImageData(0,850,275,91);
   for(let y=0;y<91;y++)for(let x=80;x<275;x++){
     const weight=Math.min(1,(x-80)/35,y/27,(275-x)/70);
     const k=4*(275*y+x),sample=4*(275*y+Math.abs(100-x%200));
     for(let c=0;c<3;c++)water.data[k+c]+=weight*(water.data[sample+c]-water.data[k+c]);
   }
   river.putImageData(water,0,850);
   const ease=x=>x<=0?0:x>=1?1:x*x*(3-2*x);
   function antenna(i,angle){
     turn(g,i?446:425,i?362:375,angle,()=>{
       g.strokeStyle='#2a2316';g.lineWidth=2.8;g.lineCap='round';
       g.stroke(new Path2D(feelers[i]));
       g.beginPath();g.ellipse(i?470:333,i?251:300,11,3.2,i?-1.01:.31,0,2*PI);
       g.fillStyle='#211f13';g.fill();
     });
   }
   let resting=false;
   return time=>{
     const t=time;
     const pause=t>=6.55||t<.25;
     if(pause&&resting)return;
     resting=pause;
     // 双翅在 4.505 秒完全展开，叶片在 4.65 秒后单独起伏。
     const breeze=pulse(t,5.6,.95);
     g.drawImage(rest,0,0);
     turn(g,960,459,.009*breeze,()=>{
       g.drawImage(blade.canvas,0,0);
       wings.forEach((paint,i)=>{
         const u=t-i*.065,fold=ease((u-.85)/1.3)-ease((u-2.64)/1.8);
         // 绕胸部纵轴转动 10 度，投影保留翅根位置与前后翅的相对比例。
         const a=(7+10*fold)*PI/180;
         g.save();g.translate(465,417);g.rotate(-.54);
         g.transform(cos(a)/cos(7*PI/180), (i?-1:1)*.10*(sin(a)-sin(7*PI/180)),0,1,0,0);
         g.rotate(.54);g.translate(-465,-417);
         g.filter=fold>.05?'brightness('+(1+fold*(i?.055:-.04))+')':'none';
         paint();g.restore();
       });
       antenna(0,-.068*pulse(t,.98,.7)+.032*pulse(t,3.92,.6));
       antenna(1,.055*pulse(t,1.24,.64)-.045*pulse(t,4.45,.75));
       body();
     });
     commit();
   };
 }
 for(const [key,build] of Object.entries({tiger,hainan:gibbon,wuyi})){
   const scene=document.querySelector('.scene[data-park="'+key+'"]');
   if(!scene)continue;
   const photo=scene.querySelector('img');
   let out,draw,frame,last=0,start,ready=false;
   function tick(now){
     if(now-last>=32){draw(((now-start)/1000)%(key==="wuyi"?8:12));last=now}
     frame=requestAnimationFrame(tick);
   }
   function sync(){
     cancelAnimationFrame(frame);
     if(out)out.canvas.hidden=reduce.matches;
     if(!ready||document.hidden||reduce.matches||!scene.classList.contains('on'))return;
     if(!draw){
       out=canvas(1672,941);out.canvas.setAttribute('aria-hidden','true');
       draw=build(photo,out);draw(0);scene.append(out.canvas);
     }
     start=performance.now();frame=requestAnimationFrame(tick);
   }
   new MutationObserver(sync).observe(scene,{attributes:true,attributeFilter:['class']});
   document.addEventListener('visibilitychange',sync);reduce.addEventListener('change',sync);
   photo.decode().then(()=>{ready=true;sync()},()=>{});
 }
})();
