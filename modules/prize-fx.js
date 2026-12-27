/* ── 마스터볼·보스전 티켓을 얻었을 때의 축하 장면 ──
   · 마스터볼: 평범해 보이는 볼이 톡 떨어져 흔들리다가 → 번쩍! 마스터볼로 바뀌어요 (화면 가득, 약 3.4초)
   · 보스전 티켓: 가운데 띠가 열리고 티켓이 팔랑팔랑 내려와 탁! (약 2.4초)
   · 끝나면 저절로 사라져요. 화면을 누르면 바로 넘어가요.
   · 쓰는 법: await PRIZE.show('master',{n:지금 개수})  ·  await PRIZE.show('ticket',{n:지금 장수,add:받은 장수})
   · '화면 효과 줄이기'를 켜면 움직임 없이 그림과 글자만 짧게 보여 줘요.
   · 그림은 모두 도트예요. ART의 c는 색, r은 한 줄씩이에요 ('4.3a' = 빈칸 4개, 첫째 색 3개). */
const PRIZE=(()=>{
 const ART={
  master:{w:32,h:32,c:'#302845 #9a4ff0 #7936cc #ecd8ff #ffffff #56209c #bd86ff #ffd0e6 #ff7ab8 #d9498f #cfc6e4 #ece7f6 #a79cc2'.split(' '),r:'12.8a12. 9.14a9. 8.3a7b3c3a8. 6.3ad2be5be3cf3a6. 5.2a2d3b2e3b2eb3c2f2a5. 4.2ad2b3g3eb3e2b3c2f2a4. 3.2a3h4g7e3b2c2hi2a3. 3.a3h3i2g2ebeb2e3b3h3ia3. 2.2a2h4i2g2e3b2e3b2h4i2a2. .2a2h6ig2e3b2e2b2h6i2a. .2ah6ij4b2a4bh6ij2a. .ac6i2j2b6a2b6i2jfa. 2ac5i2j2b2a4e2abc4i3jf2a 2acb3i2j2b2ae4ke2a2c2i3j2f2a 12ae2k2e2ke12a 12aek4eke12a 12aek4eke12a 12ae2k2e2ke12a 2a9e2ae4ke2a4l3k2m2a 2a10e2a4e2a5l3k2m2a .al10e6ae4l4k2ma. .2a12e2a3e4l4km2a. .2al15e5l3k2m2a. 2.2a15e5l3km2a2. 3.al13e5l3k2ma3. 3.2al11e6l2k2m2a3. 4.2a2l8e6l3km2a4. 5.2a4l4e5l4km2a5. 6.3a10l4k3a6. 8.3a4l6k3a8. 9.14a9. 12.8a12.'.split(' ')},
  monster:{w:32,h:32,c:'#302845 #f24b4b #cf2f3c #9c1f33 #ffd9d2 #ff8f84 #ffffff #cfc6e4 #ece7f6 #a79cc2'.split(' '),r:'12.8a12. 9.14a9. 8.3a7b3c3a8. 6.3a10b3cd3a6. 5.2ab2e10b3c2d2a5. 4.2ab2e4f8b3c2d2a4. 3.2ab2e5f9b3c2d2a3. 3.a4b5f9b3c3da3. 2.2a3b6f9b4c2d2a2. .2a5b4f10b4c3d2a. .2a12b2a5b4c3d2a. .ac10b6a3b4c4da. 2ac9b2a4g2ab5c4d2a 2ac8b2ag4hg2a5c4d2a 12ag2h2g2hg12a 12agh4ghg12a 12agh4ghg12a 12ag2h2g2hg12a 2a9g2ag4hg2a4i3h2j2a 2a10g2a4g2a5i3h2j2a .ai10g6ag4i4h2ja. .2a12g2a3g4i4hj2a. .2ai15g5i3h2j2a. 2.2a15g5i3hj2a2. 3.ai13g5i3h2ja3. 3.2ai11g6i2h2j2a3. 4.2a2i8g6i3hj2a4. 5.2a4i4g5i4hj2a5. 6.3a10i4h3a6. 8.3a4i6h3a8. 9.14a9. 12.8a12.'.split(' ')},
  ticket:{w:62,h:36,c:'#302845 #fff3b8 #ffd257 #7d1830 #ff8468 #ee5145 #f0a02e #d63a41 #fff8e6'.split(' '),r:'5.38a6.8a5. 5.a36b2a4.2a6ca5. 4.2a37b2a2.2ab6c2a4. 4.a2b35d2b4a2b5d2ca4. 2.3a2bd33e2d6b2d3ed2c3a2. 3a3bd35e2d4b2d5ed3c3a a4b2d37e4d7e2d4ca a2b2d52e2d2ca a2bd41ebc11ed2ca a2bdfefefefefefefefbfefebefefbfefefefefefefefbcefefefefefed2ca a2bdefefefefefefefe2bfe3bef2bdfefefefefefefefefefefefefefd2ca a2bd15f2bcf3cd3cd27fd2ca a2bd15fb4cf5cd14fbc11fd2ca a2cd15f2b9gd14fbc5fb5fd2ca a2cd16fb8g2d20f3b4fd2ca a2cd17f9d21f3bd3fd2ca a2cdhfhfhfhfhfhfhfhfhfhfhfhfhfhfhfhfhfhfhfhfhbcf5b4cfd2ca a2cdfhfhfhfhfhfhfhfhfhfhfhfhfhfhfhfhfhfhfhfhfbchf7c3d2ca a2cd46h5c2dhd2ca a2cd5h5i4h4i4h5i3h5i11h5cd2hd2ca a2cd5h2i2d2i2h2i2d2i2h2i5dh2i5d5hbc2h3gd3g2hd2ca a2cd5h2idh2idh2idh2idh2id5h2id9hbc2hg3dhdgdhd2ca a2cd5h5i2dh2idh2id2h4i4h4i12hd5hdhd2ca a2cd5h5bd2h2bdh2bd3h4b4h4b19hd2ca a2gd5h2b2d2b2h2bdh2bd4hd2bd4hd2bd5hbc11hd2ga a2gd5h2bdh2bdh2bdh2bd5h2bd5h2bd5hbc11hd2ga a2gd5h5b2d2h4b2dh5b2dh5b2d18hd2ga a2gd6h5d4h4d3h5d3h5d19hd2ga a2g2d40hbc10h2d2ga a4g2d37hdbcd7h2d4ga 3a3gd35h2d4g2d5hd3g3a 2.3a2gd33h2d6g2d3hd2g3a2. 4.a2g35d2g4a2g5d2ga4. 4.2a37g2a2.2a7g2a4. 5.a36g2a4.2a6ga5. 5.38a6.8a5.'.split(' ')}};
 /* 시간표(ms). go: 짠 하고 나타나는 순간 · tx: go부터 글자가 하나씩 튀어나오는 때(팡파르 가락에 맞춰요) · b2: 별이 한 번 더 터지는 때 · sub: 아랫줄이 나오는 때 */
 const T={master:{land:300,shake:600,go:1120,out:3150,end:3450,tx:[0,108,216,324,540,594,648],b2:648,sub:780},
  ticket:{go:620,out:2150,end:2400,tx:[20,50,80,150,185,278,312,346],b2:278,sub:470}};
 const TXT={master:{t:'마스터볼 획득!',s:o=>`반드시 포획! · 지금 ${o.n}개`},ticket:{t:'보스전 티켓 획득!',s:o=>`${o.add>1?`${o.add}장 받았어요 · `:''}지금 ${o.n}장`}};
 const PAL={master:['#140a30','#21104f','#33197a','#4a29a8','#6b3fd6','#9a6cf5','#cdb0ff','#f7f0ff'],ticket:['#3a0a14','#5a1020','#7f182a','#a82a30','#d2503a','#f28a3e','#ffd257','#fffbe6']};
 const BIT={master:['#ffffff','#ffd6ef','#ff8ac6','#ffe27a','#cdb0ff'],ticket:['#ffd257','#fff3b8','#ff8468','#ee5145','#ffffff']};
 const cl=x=>x<0?0:x>1?1:x,sg=(t,a,b)=>cl((t-a)/(b-a)),eo=x=>1-Math.pow(1-x,3),bk=(x,c)=>1+(c+1)*Math.pow(x-1,3)+c*Math.pow(x-1,2);
 const BAY=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5].map(v=>(v+.5)/16);   // 흩뿌리기 무늬: 색이 부드럽게 이어져 보여요
 const u32=h=>{const n=parseInt(h.slice(1),16);return (255<<24|(n&255)<<16|(n&65280)|n>>16)>>>0;};
 const PX={};
 /* 도트 그림 한 장. white: 하얗게 물든 정도(0~1), shine: 빛줄기 자리(-1이면 없음) */
 function px(k){if(PX[k])return PX[k];const a=ART[k],c=document.createElement('canvas');c.width=a.w;c.height=a.h;const g=c.getContext('2d');
  a.r.forEach((s,y)=>{let x=0;s.replace(/(\d*)([.a-z])/g,(m,n,ch)=>{n=+n||1;if(ch!=='.'){g.fillStyle=a.c[ch.charCodeAt(0)-97];g.fillRect(x,y,n,1);}x+=n;});});return PX[k]=c;}
 function paint(cv,k,white,shine){const a=px(k),g=cv.getContext('2d'),w=a.width,h=a.height;if(cv.width!==w||cv.height!==h){cv.width=w;cv.height=h;}
  g.globalCompositeOperation='source-over';g.globalAlpha=1;g.clearRect(0,0,w,h);g.drawImage(a,0,0);g.globalCompositeOperation='source-atop';
  if(white>0){g.globalAlpha=white;g.fillStyle='#fff';g.fillRect(0,0,w,h);}
  if(shine>=0){g.fillStyle='#fff';const x0=Math.round(-h-8+shine*(w+h+16));for(let y=0;y<h;y++){g.globalAlpha=.75;g.fillRect(x0+h-y,y,4,1);g.globalAlpha=.4;g.fillRect(x0+h-y+6,y,2,1);}}
  g.globalCompositeOperation='source-over';g.globalAlpha=1;}
 function make(k,o){
  const R=document.createElement('div');R.id='prizeFx';R.className=k;R.setAttribute('role','status');
  const X=TXT[k];R.innerHTML=`<canvas class=pzB></canvas><canvas class=pzI></canvas><div class=pzT aria-label="${X.t}">${[...X.t].map(c=>c===' '?'<i class=sp> </i>':`<b data-c="${c}">${c}</b>`).join('')}</div><div class=pzS>${X.s(o)}</div>`;
  document.body.appendChild(R);
  const q=s=>R.querySelector(s),W=R.clientWidth||innerWidth,H=R.clientHeight||innerHeight,A=ART[k],tk=k==='ticket',low=o.low;
  // 도트 한 칸의 크기: 그림과 배경이 같은 크기의 칸을 써요
  const P=Math.max(2,Math.min(tk?7:9,Math.floor(tk?Math.min(W*.68/A.w,H*.26/A.h):Math.min(W*.44/A.w,H*.3/A.h)))),iw=A.w*P,ih=A.h*P;
  const T1=q('.pzT'),S1=q('.pzS'),I1=q('.pzI'),fs=Math.round(Math.max(26,Math.min(tk?W*.098:W*.118,H*.105,tk?66:80)));T1.style.fontSize=fs+'px';S1.style.fontSize=Math.round(Math.max(15,Math.min(fs*.42,27)))+'px';
  const gap=Math.round(fs*.42),all=ih+gap+fs*1.15+S1.offsetHeight+fs*.3,top=Math.round((H-all)/2),cx=W/2,cy=top+ih/2;
  I1.style.width=iw+'px';I1.style.height=ih+'px';I1.style.left=Math.round(cx-iw/2)+'px';I1.style.top=top+'px';T1.style.top=top+ih+gap+'px';S1.style.top=Math.round(top+ih+gap+fs*1.15+fs*.3)+'px';
  const L=[...T1.querySelectorAll('b')];
  // 배경: 작은 화면에 도트로 그린 뒤 크게 늘려요 (칸 수가 적어서 가벼워요)
  const B=q('.pzB'),w=Math.ceil(W/P)+1,h=Math.ceil(H/P)+1;B.width=w;B.height=h;B.style.width=w*P+'px';B.style.height=h*P+'px';
  const g=B.getContext('2d'),im=g.createImageData(w,h),buf=new Uint32Array(im.data.buffer),bx=cx/P,by=cy/P,ang=new Float32Array(w*h),rad=new Float32Array(w*h),RM=Math.hypot(Math.max(bx,w-bx),Math.max(by,h-by));
  for(let y=0,i=0;y<h;y++)for(let x=0;x<w;x++,i++){const dx=x+.5-bx,dy=y+.5-by;ang[i]=Math.atan2(dy,dx)/6.28318531+.5;rad[i]=Math.sqrt(dx*dx+dy*dy);}
  const C=PAL[k].map(u32),BC=BIT[k].map(u32),top7=C.length-1,GO=T[k].go,OUT=T[k].out,END=low?1900:T[k].end,rn=(a,b)=>a+(b-a)*Math.random(),D=A.w/2;
  const dot=(x,y,c)=>{x=Math.round(x);y=Math.round(y);if(x>=0&&y>=0&&x<w&&y<h)buf[y*w+x]=c;};
  // 별: 크기 3 → 2 → 1칸으로 작아지며 사라져요
  const star=(x,y,s,c)=>{dot(x,y,s>1?C[top7]:c);if(s>1){dot(x-1,y,c);dot(x+1,y,c);dot(x,y-1,c);dot(x,y+1,c);}if(s>2){dot(x-2,y,c);dot(x+2,y,c);dot(x,y-2,c);dot(x,y+2,c);}};
  const bits=[...Array(tk?36:52)].map((_,i)=>{const n1=tk?26:34,late=i>=n1,N=late?(tk?10:18):n1,a=(i+rn(-.35,.35))/N*6.283,v=rn(.55,1.15)*Math.min(w*.9,h*.55);return{d:late?T[k].b2:0,ax:Math.cos(a),ay:Math.sin(a)*(tk?.8:1),v,l:rn(700,1350),c:BC[i%BC.length],z:rn(0,1),p:rn(0,6.28)};});
  const tw=[...Array(9)].map((_,i)=>{const a=i/9*6.283+rn(-.25,.25),r=D*rn(1.12,1.75);return{x:Math.cos(a)*r*(tk?1.05:1),y:Math.sin(a)*r*(tk?.62:1),t:rn(0,900),c:BC[(i*2)%4]};});
  const RAYS=tk?18:14,band=tk?Math.round((all/2+fs*.45)/P):0,mid=Math.round((top+all/2)/P);
  function bg(t){
   const go=t-GO,on=go>=0,inn=sg(t,0,tk?170:240),ex=low?0:sg(t,OUT,END),rot=t*(tk?.00006:.00005),fl=on?Math.max(0,1-go/(tk?200:360)):0,ringR=on&&go<520?eo(go/520)*RM*.8:-9,ringW=on?3.2*(1-go/520):0,p2=go>=T[k].b2?Math.max(0,1-(go-T[k].b2)/320):0;
   const pre=tk?0:sg(t,T.master.shake,GO),lv=on?(tk?4.2:4.6):1.2+pre*2.1,fall=(on?(tk?3.6:4.6):3.4)/RM*(tk?.9:1.25),ra=on?1.15:pre*1.1,rw=on?.5:.16+pre*.16;
   const iris=tk?1e9:eo(inn)*(RM+14),b0=tk?Math.round(band*bk(inn,1.4)*(1-(low?0:Math.pow(sg(t,OUT+70,END),2)))):0;
   let i=0;for(let y=0;y<h;y++){const dy=Math.abs(y-mid),row=(y&3)<<2;
    if(tk&&dy>b0){for(let x=0;x<w;x++)buf[i++]=0;continue;}
    if(tk&&b0>2&&dy>b0-3){const c=dy>b0-1?C[0]:C[6];for(let x=0;x<w;x++)buf[i++]=c;continue;}
    for(let x=0;x<w;x++,i++){const th=BAY[row|x&3],r=rad[i];
     if(!tk&&(r+th*14>iris||ex>0&&th<ex)){buf[i]=0;continue;}
     let v=lv-r*fall+fl*(tk?3.4:6)+p2*.9;let a=ang[i]*RAYS+rot*RAYS;a-=Math.floor(a);if(a<rw)v+=ra;const dr=r-ringR;if(dr<ringW&&dr>-ringW)v+=3;
     v=Math.floor(v+th);buf[i]=C[v<0?0:v>top7?top7:v];}}
   if(on){const k2=2.6;for(const b of bits){const s=(go-b.d)/1000,f=(go-b.d)/b.l;if(f<0||f>=1)continue;const d=b.v*(1-Math.exp(-k2*s))/1.05,x=bx+b.ax*d,y=by+b.ay*d+(tk?26:12)*s*s;
     if(tk&&b.z>.35){const hh=Math.abs(Math.sin(go/90+b.p));const x1=x+Math.sin(go/160+b.p)*1.6;for(let yy=0;yy<(hh>.66?3:hh>.33?2:1);yy++){dot(x1,y+yy,b.c);dot(x1+1,y+yy,b.c);}}
     else star(x,y,f<.45?(b.z>.5?3:2):f<.75?2:1,b.c);}
    if(!ex)for(const s of tw){const f=((go-260+900-s.t)%900)/900;if(go<260+s.t*.3||f>.42)continue;star(bx+s.x,by+s.y,f<.1?1:f<.2?2:f<.28?3:f<.36?2:1,s.c);}}
   else if(!tk&&t<T.master.land+40){const f=t/T.master.land;for(let j=-1;j<2;j++){const x=bx+j*D*.55,y1=by-D*.7-(1-Math.min(1,f*f))*(by+D)*.92;for(let n=0;n<10-Math.abs(j)*3;n++)dot(x,y1-n-Math.abs(j)*3,C[5-(n>>2)]);}}
   g.putImageData(im,0,0);}
  let lastP='',lastB=-1;
  const img=(kk,wh,sh)=>{const key=kk+(wh*8|0)+'|'+(sh<0?-1:sh*40|0);if(key===lastP)return;lastP=key;paint(I1,kk,(wh*8|0)/8,sh);};
  const txt=t=>{const a=T[k].go,p=sg(t,a+T[k].b2,a+T[k].b2+260);L.forEach((e,i)=>{const f=sg(t,a+T[k].tx[i],a+T[k].tx[i]+210);e.style.opacity=f>0?1:0;e.style.transform=f<1?`translateY(${(1-bk(f,2.2))*-fs*.55}px) scale(${.5+.5*bk(f,2.2)})`:p>0&&p<1?`scale(${1+.12*Math.sin(p*Math.PI)})`:'none';});
   const b=a+T[k].sub,f=sg(t,b,b+220);S1.style.opacity=f>0?1:0;S1.style.transform=`translateX(-50%) scale(${.6+.4*bk(f,1.8)})`;};
  function frame(t){
   if(low){R.style.opacity=Math.min(sg(t,0,160),1-sg(t,END-220,END));R.style.setProperty('--o','1');if(lastB!==1){lastB=1;t=GO+1500;bg(t);img(k,0,-1);I1.style.transform='none';L.forEach(e=>{e.style.opacity=1;});S1.style.opacity=1;S1.style.transform='translateX(-50%)';}return;}
   const n=Math.floor(t/33.4);if(n!==lastB){lastB=n;bg(t);}   // 배경은 1초에 30번만 그려요
   const ex=sg(t,OUT,END);R.style.setProperty('--o',tk?String(sg(t,0,170)*(1-ex)):'0');
   if(tk){
    if(t<GO){const f=sg(t,40,GO),e=f*f*(3-2*f),fl=Math.cos(f*Math.PI*3),x=Math.sin(f*Math.PI*2.5)*(1-f)*W*.16,y=-(1-e)*(top+ih*1.3);
     img('ticket',0,-1);I1.style.opacity=t>=40?1:0;I1.style.transform=`translate(${x}px,${y}px) rotate(${Math.sin(f*7)*(1-f)*26}deg) scale(${.62+.5*e}) scaleY(${Math.max(.12,Math.abs(fl))})`;}
    else{const f=sg(t,GO,GO+110),b=sg(t,GO+110,GO+380),s=f<1?1.12-.2*f:.92+.08*bk(b,2.4),sh=sg(t,GO+520,GO+900);
     img('ticket',t<GO+50?.6:0,sh>0&&sh<1?sh:-1);I1.style.transform=`translateY(${-ex*ex*ih*.7}px) scale(${s*(1+.04*(1-f))},${s*(1-.05*(1-b)*f)})`;I1.style.opacity=cl(1-ex*1.5);}
   }else if(t<GO){const {land,shake}=T.master;let y=0,r=0,sx=1,sy=1,s=Math.round(P*.62)/P;
    if(t<land){const f=t/land;y=-(1-f*f)*(top+ih);}
    else if(t<land+70){const f=(t-land)/70;sx=1.2-.1*f;sy=.76+.12*f;}
    else if(t<shake-20){const f=(t-land-70)/(shake-90-land);y=-Math.sin(f*Math.PI)*ih*.3;}
    const u=t-shake;if(u>=0){const j=u<170?-1:u<200?0:u<380?1:0,f=u<170?u/170:(u-200)/180;r=j*Math.sin(cl(f)*Math.PI)*(j<0?20:26);}
    const wv=sg(t,GO-190,GO-30);s*=1-.16*wv;
    img('monster',wv,-1);I1.style.opacity=1;I1.style.transform=`translate(${r*ih*.0022}px,${y}px) rotate(${r}deg) scale(${s*sx},${s*sy})`;
   }else{const go=t-GO,f=sg(go,0,300),s=.55+.45*bk(f,2.6),sh=sg(go,620,1060),fl=go>380?Math.round(Math.sin((go-380)/330)*1.4)*P*.5:0;
    img('master',go<70?1:go<120?.5:0,sh>0&&sh<1?sh:-1);I1.style.opacity=1-ex;I1.style.transform=`translateY(${fl}px) rotate(${(1-f)*-14}deg) scale(${s*(1+ex*.25)})`;}
   txt(t);if(ex){T1.style.opacity=S1.style.opacity=cl(1-ex*(tk?2.2:1.3));T1.style.transform=`translateX(-50%) translateY(${-ex*10}px)`;}
  }
  return {el:R,frame,END,GO};}
 const CUE={master:[[0,'ballD'],['go','ballM']],ticket:[[0,'ticket']]};
 let cur=null;
 function show(k,o){
  if(!T[k]||window.__sim)return Promise.resolve();if(cur)cur.done();
  return new Promise((res,rej)=>{
   let M=null,raf=0,t0=performance.now(),fin=false;o=Object.assign({n:1,add:1},o);
   try{o.low=!!(S.meta.settings&&S.meta.settings.lowfx)||!!(window.matchMedia&&matchMedia('(prefers-reduced-motion:reduce)').matches);
    ['streakFx','ballGet'].forEach(id=>{const e=document.getElementById(id);if(e)e.remove();});M=make(k,o);if(S.meta.settings.sound)MUS.duck(Math.max(2.1,(M.END-250)/1000),.08);}catch(e){console.warn('prize',e);const e2=document.getElementById('prizeFx');if(e2)e2.remove();rej(e);return;}
   const GO=M.GO,low=o.low,END=M.END,ex=low?END-220:T[k].out;
   const cue=low?[[0,k==='master'?'ballM':'ticket+']]:CUE[k].map(c=>[c[0]==='go'?GO-25:c[0],c[1]]);
   /* 'ticket+' = 티켓이 '탁' 내려앉는 곳부터 틀기: 간단한 화면이거나, 소리를 아직 받는 중이었을 때 */
   const play=n=>{if(n==='ticket+'){if(!SND.go('ticket',{at:.56,vary:0,pr:1}))sfx('ticket');}else if(n==='ticket'&&!SND.NM.ticket&&S.meta.settings.sound){SND.ready('x:pz',()=>{},true);cue.push([GO-46,'ticket+']);}else sfx(n);};
   const snd=t=>{while(cue.length&&t>=cue[0][0]){const c=cue.shift();if(cue.length&&t>=cue[0][0])continue;try{play(c[1]);}catch(e){}}};
   const hush=(n,s)=>{try{SND.cut(n,s);}catch(e){}};   // 건너뛰면 나던 소리도 부드럽게 끝내요
   const done=()=>{if(fin)return;fin=true;cancelAnimationFrame(raf);clearTimeout(tm);removeEventListener('keydown',key,true);M.el.remove();if(cur===me)cur=null;res();};
   const see=low?600:GO+(k==='master'?900:560),jump=()=>{const t=performance.now()-t0;if(!low&&t<GO-60&&k==='master'){t0-=GO-t;hush('ballD',.008);}else if(t>see&&t<ex){t0-=ex-t;hush(k==='master'?'ballM':'ticket',.09);}};   // 누르면: 바뀌기 전이면 바로 마스터볼로, 글자까지 다 나왔으면 바로 끝내요
   const key=e=>{e.stopPropagation();if(e.key==='Enter'||e.key===' '||e.key==='Escape'){e.preventDefault();if(!e.repeat)jump();}};
   const tick=()=>{if(fin)return;const t=performance.now()-t0;if(t>=END){done();return;}try{snd(t);M.frame(t);}catch(e){console.warn('prize',e);done();return;}raf=requestAnimationFrame(tick);};
   const me=cur={done},tm=setTimeout(done,END+2500);   // 다른 앱에 다녀와도 꼭 끝나요
   M.el.addEventListener('pointerdown',e=>{e.preventDefault();e.stopPropagation();jump();});['click','touchstart','touchend','mousedown'].forEach(n=>M.el.addEventListener(n,e=>{e.stopPropagation();if(e.cancelable&&n!=='click')e.preventDefault();},{passive:false}));
   addEventListener('keydown',key,true);t0=performance.now();tick();});}
 return {show,make,pic:k=>px(k).toDataURL(),get on(){return !!cur;},stop(){if(cur)cur.done();}};
})();
