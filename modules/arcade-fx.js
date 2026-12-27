/* ===== 오락실 이펙트 · 도트 그림 도구 =====
   큰 콤보 글자 · 팡 터지는 연출 · 반짝이는 도트 단추를 그려 줘요. 그리기만 하고 점수와 규칙은 건드리지 않아요.
   글자는 도트 그림과 같은 촘촘함(게임 1칸 = 도트 2개)으로 찍어서, 다른 도트 그림과 잘 어울려요.
   town-mode.js가 ARCFX.link(…)로 그림 도구를 넘겨줘요 */
(function(){
const R=2;                       // 게임 1칸에 도트 2개
let D=null;                      // {draw,img,low}
const mk=(w,h)=>{const c=document.createElement('canvas');c.width=Math.max(1,Math.ceil(w));c.height=Math.max(1,Math.ceil(h));return c;};
const low=()=>!!(D&&D.low());
/* ---- 1. 오락실 글자: 진한 테두리 + 두께 + 세 단계 색 + 위쪽 빛 ---- */
const ST={ // 위 · 가운데 · 아래 · 두께 · 테두리
 gold:['#fffce0','#ffe04a','#ffac1f','#b8560e','#43190a'],
 orange:['#fff3bd','#ffb13c','#fb6a1e','#a82f10','#3b110a'],
 pink:['#fff0fa','#ff94d0','#f0489f','#96206a','#320a2c'],
 red:['#ffe6dc','#ff8a78','#ec3d4c','#8f1830','#330814'],
 purple:['#f8ecff','#cf9bff','#9155ec','#4b2496','#1c0a3c'],
 blue:['#effcff','#7fdcff','#2f97f4','#174f9e','#081c46'],
 aqua:['#effffb','#7ff2dc','#22bfb0','#0d6e70','#04302f'],
 green:['#f6ffe0','#9ff08a','#3dc065','#17713f','#07301d'],
 white:['#ffffff','#f2f6ff','#c6d4f6','#56679f','#171d42'],
 gray:['#eceef6','#c0c5d6','#8f96ae','#4b5168','#1d2032']};
const RB=['red','orange','gold','green','blue','purple','pink'];
const GL=new Map();
const face=()=>'Jua, "Noto Sans KR", sans-serif';
function tint(m,fill){const c=mk(m.width,m.height),x=c.getContext('2d');x.drawImage(m,0,0);x.globalCompositeOperation='source-in';x.fillStyle=fill;x.fillRect(0,0,c.width,c.height);return c;}
let _mc=null;
function glyph(ch,px,st){const k=ch+'|'+px+'|'+st;let g=GL.get(k);if(g)return g;if(GL.size>420)GL.clear();
 const f=Math.round(px*R),o=Math.max(2,Math.round(f*.105)),dp=Math.max(1,Math.round(f*.1)),pad=o+2;
 if(!_mc)_mc=mk(8,8).getContext('2d');_mc.font=f+'px '+face();const adv=Math.ceil(_mc.measureText(ch).width),w=adv+pad*2,h=Math.ceil(f*1.12)+pad*2+dp;
 const m=mk(w,h),x=m.getContext('2d',{willReadFrequently:true});x.font=f+'px '+face();x.textBaseline='middle';x.fillStyle='#fff';x.fillText(ch,pad,pad+f*.56);
 try{const d=x.getImageData(0,0,w,h),a=d.data;for(let i=3;i<a.length;i+=4)a[i]=a[i]>118?255:0;x.putImageData(d,0,0);}catch(e){}
 const c=ST[st]||ST.gold,b=mk(w,h),bx=b.getContext('2d'),ol=tint(m,c[4]),sd=tint(m,c[3]);
 for(let y=-o;y<=o+dp;y++)for(let q=-o;q<=o;q++){const yy=y>0?Math.max(0,y-dp):y;if(q*q+yy*yy<=o*o+1)bx.drawImage(ol,q,y);}
 for(let y=1;y<=dp;y++)bx.drawImage(sd,0,y);
 const gr=x.createLinearGradient(0,pad,0,pad+f*1.05),fc=mk(w,h),fx=fc.getContext('2d');gr.addColorStop(0,c[0]);gr.addColorStop(.3,c[0]);gr.addColorStop(.31,c[1]);gr.addColorStop(.62,c[1]);gr.addColorStop(.63,c[2]);gr.addColorStop(1,c[2]);
 fx.drawImage(tint(m,gr),0,0);
 const hl=mk(w,h),hx=hl.getContext('2d');hx.drawImage(tint(m,'#fff'),0,0);hx.globalCompositeOperation='destination-out';hx.drawImage(m,0,Math.max(1,Math.round(f/22)));fx.globalAlpha=.75;fx.drawImage(hl,0,0);
 g={b,f:fc,adv,pad,w,h,fs:f,dp};GL.set(k,g);return g;}
const chars=s=>Array.from(String(s));
function width(s,px){let w=0;chars(s).forEach(ch=>{if(ch===' '){w+=px*.3;return;}w+=glyph(ch,px,'gold').adv/R+px*.045;});return w;}
/* 글자 찍기: x,y=가운데(al:'left'|'right'), o={sc 크기 배율, rot 기울기, a 투명도, al, wave 글자마다 출렁, t 시각} · st='rainbow'면 글자마다 다른 색 */
function txt(g,s,x,y,px,st,o){o=o||{};px=Math.max(6,Math.round(px));const cs=chars(s),gp=px*.045,G=[];let w=0;
 cs.forEach((ch,i)=>{if(ch===' '){w+=px*.3;return;}const q=glyph(ch,px,st==='rainbow'?RB[(i+((o.t||0)/110|0))%7]:st);G.push([q,w,i]);w+=q.adv/R+gp;});w-=gp;
 const sc=o.sc===undefined?1:o.sc,x0=o.al==='left'?0:o.al==='right'?-w:-w/2;
 g.save();if(o.a!==undefined)g.globalAlpha*=o.a;const sm=g.imageSmoothingEnabled;g.imageSmoothingEnabled=false;g.translate(x,y);if(o.rot)g.rotate(o.rot);if(sc!==1)g.scale(sc,sc);
 for(let l=0;l<2;l++)for(const [q,ox,i] of G){const wy=o.wave?Math.sin((o.t||0)/90-i*.7)*o.wave:0;g.drawImage(l?q.f:q.b,x0+ox-q.pad/R,-(q.pad+q.fs*.56)/R+wy,q.w/R,q.h/R);}
 g.imageSmoothingEnabled=sm;g.restore();return w*sc;}
/* ---- 2. 알갱이: 별 · 반짝이 · 동그라미 · 네모를 색깔별로 한 번만 그려 두고 찍어요 ---- */
const PX={star:['...a...','...a...','.aabaa.','aabbbaa','.abbba.','.aabaa.','.a...a.'],spk:['..a..','..b..','abbba','..b..','..a..'],dot:['.aa.','abba','abba','.aa.'],sq:['aa','aa'],heart:['.a.a.','abbba','abbba','.aba.','..a..'],bub:['.aaa.','a...a','ab..a','a...a','.aaa.'],drop:['..a..','.aba.','abbba','abbba','.aaa.'],leaf:['..aa','.aba','abba','aaa.']};
const PC={};
function part(k,c){const id=k+c;let p=PC[id];if(p)return p;const a=PX[k];p=PC[id]=mk(a[0].length,a.length);const x=p.getContext('2d');a.forEach((r,y)=>{for(let i=0;i<r.length;i++){const q=r[i];if(q!=='.'){x.fillStyle=q==='a'?c:'#fff';x.globalAlpha=q==='b'?.82:1;if(q==='b'){x.fillStyle=c;x.globalAlpha=1;x.fillRect(i,y,1,1);x.fillStyle='#fff';x.globalAlpha=.72;}x.fillRect(i,y,1,1);x.globalAlpha=1;}}});return p;}
/* ---- 3. 연출 목록: G.fx.big 에 넣어 두면 알아서 움직이고 사라져요 ---- */
function push(G,e){const L=G.fx.big||(G.fx.big=[]);if(L.length>(low()?14:36))L.shift();e.t=0;L.push(e);return e;}
/* 큰 글자: {st 색, sz 크기, d 보여 주는 시간, band 뒤에 까는 띠 색, sub 작은 글} — 같은 자리(key)의 큰 글자는 하나만 */
function hype(G,s,x,y,o){o=o||{};const L=G.fx.big||(G.fx.big=[]),key=o.key||'main';for(let i=L.length-1;i>=0;i--)if(L[i].k==='hype'&&L[i].key===key)L.splice(i,1);return push(G,{k:'hype',key,s,x,y,st:o.st||'gold',sz:o.sz||24,d:o.d||900,band:o.band||'',sub:o.sub||'',sst:o.sst||'white',wave:o.wave||0,ic:o.ic||''});}
function ring(G,x,y,r,c,o){push(G,{k:'ring',x,y,r,c,d:(o&&o.d)||380,w:(o&&o.w)||3});}
function spr(G,key,x,y,s0,s1,o){push(G,{k:'spr',key,x,y,s0,s1,d:(o&&o.d)||360,h:(o&&o.h)||1,rot:(o&&o.rot)||0,vy:(o&&o.vy)||0,add:o&&o.add,wait:(o&&o.wait)||0});}
function conf(G,x,y,n,o){n=low()?Math.ceil(n*.3):n;const C=(o&&o.c)||['#ffd23f','#ff6b9d','#5ce1e6','#7dffb0','#b48aff','#ff9a3c'],p=[],up=(o&&o.up)||130,w=(o&&o.w)||60;for(let i=0;i<n;i++){const a=-Math.PI/2+(Math.random()-.5)*2;p.push({x:x+(Math.random()-.5)*w,y,vx:Math.cos(a)*up*(.4+Math.random()),vy:Math.sin(a)*up*(.6+Math.random()*.8),r:Math.random()*6,s:3+Math.random()*2.4,c:C[i%C.length]});}push(G,{k:'conf',p,d:(o&&o.d)||1500});}
function shards(G,x,y,cols,n,sp,ks){n=low()?Math.ceil(n*.35):n;ks=ks||['star','spk','dot'];const p=[];for(let i=0;i<n;i++){const a=i/n*6.283+Math.random()*.5,v=sp*(.45+Math.random()*.75);p.push({x,y,vx:Math.cos(a)*v,vy:Math.sin(a)*v-sp*.3,s:.55+Math.random()*.75,k:ks[i%ks.length],c:cols[i%cols.length],z:Math.random()*.35});}push(G,{k:'sh',p,d:620});}
/* 여러 칸이 한꺼번에 톡톡 터지기: C=[[x,y,색],…] */
function cells(G,C,sp,n){n=n||3;const lim=low()?10:64,p=[];for(const c of C)for(let i=0;i<n;i++){if(p.length>=lim)break;const a=Math.random()*6.283,v=sp*(.4+Math.random()*.8);p.push({x:c[0],y:c[1],vx:Math.cos(a)*v,vy:Math.sin(a)*v-sp*.35,s:.6+Math.random()*.7,k:i%3===0?'star':i%3===1?'spk':'sq',c:i%3===1?'#ffffff':c[2],z:Math.random()*.25});}push(G,{k:'sh',p,d:640});}
function fn(G,d,f){push(G,{k:'fn',d,f});}
function update(G,dt){const L=G.fx.big;if(!L)return;const s=Math.min(dt,50)/1000;let w=0;for(let i=0;i<L.length;i++){const e=L[i];if(e.wait>0){e.wait-=dt;L[w++]=e;continue;}e.t+=dt;if(e.t>=e.d)continue;
  if(e.k==='conf')for(const p of e.p){p.vy+=210*s;p.vx*=1-1.1*s;if(p.vy>62)p.vy=62;p.x+=(p.vx+Math.sin(e.t/160+p.r)*14)*s;p.y+=p.vy*s;p.r+=9*s;}
  else if(e.k==='sh')for(const p of e.p){p.vx*=1-2.6*s;p.vy=p.vy*(1-2.6*s)+120*s;p.x+=p.vx*s;p.y+=p.vy*s;}
  L[w++]=e;}L.length=w;if(G._cbT>0)G._cbT-=dt;if(G._cbB>0)G._cbB-=dt;}
const back=k=>{const c=1.9;return 1+(c+1)*Math.pow(k-1,3)+c*Math.pow(k-1,2);};
function drawOne(g,e){if(e.wait>0)return;const k=e.t/e.d;
 if(e.k==='ring'){g.globalAlpha=(1-k)*.95;const r=e.r*(.25+.75*(1-Math.pow(1-k,2.4)));g.lineWidth=Math.max(.6,e.w*(1-k));g.strokeStyle=e.c;g.beginPath();g.arc(e.x,e.y,r,0,6.283);g.stroke();g.lineWidth=Math.max(.4,e.w*.38*(1-k));g.strokeStyle='#fff';g.beginPath();g.arc(e.x,e.y,r,0,6.283);g.stroke();g.globalAlpha=1;}
 else if(e.k==='fn'){g.save();e.f(g,k,e);g.restore();}
 else if(e.k==='spr'){const z=e.s0+(e.s1-e.s0)*(1-Math.pow(1-k,2)),al=k<.55?1:(1-k)/.45;if(D)D.draw(g,e.key,e.x,e.y+e.vy*k,z,z*e.h,{center:true,alpha:al,rot:e.rot*k||0});}
 else if(e.k==='conf'){const al=k>.7?(1-k)/.3:1;g.globalAlpha=al;for(const p of e.p){const h=Math.abs(Math.cos(p.r))*p.s+.7;g.fillStyle=p.c;g.fillRect(p.x-p.s*.5,p.y-h*.5,p.s,h);if(h>2){g.fillStyle='rgba(255,255,255,.45)';g.fillRect(p.x-p.s*.5,p.y-h*.5,p.s,.8);}}g.globalAlpha=1;}
 else if(e.k==='sh'){const sm=g.imageSmoothingEnabled;g.imageSmoothingEnabled=false;for(const p of e.p){const q=Math.max(0,(k-p.z)/(1-p.z)),z=p.s*(1-q*.55),c=part(p.k,p.c);g.globalAlpha=q>.6?(1-q)/.4:1;g.drawImage(c,p.x-c.width*z/2,p.y-c.height*z/2,c.width*z,c.height*z);}g.imageSmoothingEnabled=sm;g.globalAlpha=1;}
 else if(e.k==='hype'){const i=Math.min(1,e.t/170),out=Math.max(0,(e.t-(e.d-230))/230),sc=i<1?1.9-.9*Math.min(1.12,back(i)):1,al=Math.min(1,i*2)*(1-out),y=e.y-out*9;
  if(e.band){const h=(e.sz*1.35+(e.sub?e.sz*.62:0))*Math.min(1,i*1.25),W=g.canvas.width/(D?D.k():2),gr=g.createLinearGradient(0,0,W,0);gr.addColorStop(0,'rgba(0,0,0,0)');gr.addColorStop(.2,e.band);gr.addColorStop(.8,e.band);gr.addColorStop(1,'rgba(0,0,0,0)');g.globalAlpha=al*.66;g.fillStyle=gr;const by=y+(e.sub?e.sz*.3:0);g.fillRect(0,by-h/2,W,h);g.globalAlpha=al*.9;g.fillStyle='rgba(255,255,255,.55)';g.fillRect(W*(.5-.42*i),by-h/2,W*.84*i,.8);g.fillRect(W*(.5-.42*i),by+h/2-.8,W*.84*i,.8);g.globalAlpha=1;}
  txt(g,e.s,e.x,y,e.sz,e.st,{sc,a:al,t:e.t,wave:e.wave*(i>=1?1:0)});if(e.sub&&e.t>90)txt(g,e.sub,e.x,y+e.sz*.86,Math.max(9,Math.round(e.sz*.46)),e.sst,{a:al});}}
function draw(g,G){const L=G.fx.big;if(!L||!L.length)return;for(const e of L)if(e.k!=='hype')drawOne(g,e);for(const e of L)if(e.k==='hype')drawOne(g,e);g.globalAlpha=1;}
/* ---- 4. 계속 떠 있는 큰 콤보: 늘어날 때마다 통통 튀고, 많아질수록 커지고 색이 바뀌어요 ---- */
const tier=n=>n>=30?5:n>=20?4:n>=10?3:n>=5?2:1,TS=[0,'gold','orange','pink','purple','rainbow'],TZ=[0,24,27,30,32,34];
function combo(g,G,x,y,ts,o){o=o||{};const n=G.combo|0,mn=o.min||2;
 if(n!==G._cbN){if(n>(G._cbN|0)){G._cbT=230;}else if((G._cbN|0)>=3&&n===0){G._cbB=420;G._cbL=G._cbN;}G._cbN=n;}
 const al=o.al||'left',z=o.z||1;if(G.fx.big)for(const e of G.fx.big)if(e.k==='hype'&&e.t<e.d-200&&!(e.wait>0)&&Math.abs(e.y-y)<e.sz*.75+18)return; // 큰 글자가 같은 자리에 떠 있으면 겹치지 않게 쉬어요
 if(n<mn){if(G._cbB>0){const k=1-G._cbB/420;txt(g,String(G._cbL),x+(al==='left'?0:0),y+k*12,Math.round(22*z),'gray',{al,a:1-k,rot:k*.12});}return;}
 const T=tier(n),sz=Math.round(TZ[T]*z),st=TS[T],p=Math.max(0,(G._cbT||0)/230),sc=1+p*p*.42,ls=Math.round(sz*.5),num=String(n),nw=width(num,sz),lb=o.lb||'연속!',lw=width(lb,ls),mul=G.mul>1?'×'+G.mul:'',tw=nw+3+lw,x0=al==='left'?x:al==='right'?x-tw:x-tw/2;
 if(T>=2&&D&&!low()){const f=1+.1*Math.sin(ts/70);D.draw(g,'flame',x0+nw*.5,y-sz*.32,sz*1.02*f,sz*1.3*f,{center:true,alpha:.62});}
 txt(g,num,x0+nw/2,y,sz,st,{sc,rot:-.05-p*.05,t:ts});txt(g,lb,x0+nw+3,y+sz*.2,ls,st==='rainbow'?'gold':st,{al:'left',sc:1+p*.12});
 if(mul)txt(g,mul,x0+nw+3+lw*.5,y-sz*.36,Math.max(9,Math.round(ls*.86)),T>=3?'gold':'white',{sc:1+p*.2});
 return tw;}
/* ---- 5. 도트 단추: 뽑기 단추처럼 볼록하고 반짝이는 알약 모양 ---- */
const BC={ // 윗면 밝은 색 · 윗면 · 옆면(두께) · 테두리 · 글자 테두리
 pink:['#ff98a8','#ff6b80','#e04a63','#7a1f3a','#b23350'],violet:['#a89cf8','#7f73e8','#5c50c4','#2c2468','#4a3fae'],blue:['#8ccbff','#4ea2f2','#2c74c8','#123a72','#2461a8'],green:['#a4efa0','#5bcf78','#33a058','#125232','#23804a'],gold:['#ffeb94','#ffc739','#e2901a','#6e3a08','#b86a10'],orange:['#ffc487','#ff9238','#d9661c','#6a2a08','#b8500f'],aqua:['#a2f5ee','#3dd3d0','#1c9fa6','#0a4a54','#14808a'],navy:['#6f86c8','#435aa4','#2c3d7c','#121a44','#24326c'],off:['#c3c8d6','#9aa1b6','#747b92','#363b50','#6a7088']};
const BT=new Map();
function face2(w,h,c,dn){const k=w+'|'+h+'|'+c+'|'+(dn?1:0);let b=BT.get(k);if(b)return b;if(BT.size>70)BT.clear();
 const C=BC[c]||BC.pink,W=Math.round(w*R),H=Math.round(h*R),e=Math.max(4,Math.round(H*.14)),rr=Math.max(5,Math.round(Math.min(W,H-e)*.3)),t=dn?Math.round(e*.62):0;b=mk(W,H);const x=b.getContext('2d');
 // 계단 모서리: 도트로 깎은 둥근 네모
 const rnd=(X,Y,A,B,r,f)=>{x.fillStyle=f;for(let i=0;i<B;i++){const q=i<r?r-i-.5:i>=B-r?r-(B-i)+.5:0,ins=q>0?Math.round(r-Math.sqrt(Math.max(0,r*r-q*q))):0;x.fillRect(X+ins,Y+i,A-ins*2,1);}};
 rnd(0,t,W,H-t,rr+1,C[3]);rnd(2,t+2,W-4,H-t-4,rr,C[2]);const fh=H-e-4;rnd(2,t+2,W-4,fh,rr,dn?C[2]:C[1]);
 if(!dn){rnd(4,4,W-8,Math.round(fh*.46),Math.max(3,rr-2),C[0]);rnd(4,6,W-8,Math.round(fh*.5),Math.max(3,rr-2),C[1]);x.fillStyle=C[0];x.fillRect(rr+2,fh+1,W-rr*2-4,1);
  // 왼쪽 위 반짝임
  x.fillStyle='#fff';const u=Math.max(2,Math.round(H/22));for(let i=0;i<4;i++)x.fillRect(5+i*u,Math.round(rr*.9)+4-i*u,u,u*(i<3?2:1));x.fillRect(5+u*5,5,u,u);}
 else{x.fillStyle='rgba(0,0,0,.16)';x.fillRect(rr,t+3,W-rr*2,2);}
 b._e=e;b._t=t;BT.set(k,b);return b;}
/* o={c 색, dn 눌림, t 글, sz 글자 크기, ic 그림 이름, dir 0상1우2하3좌 화살표, sub 작은 글, a} */
function btn(g,x,y,w,h,o){const b=face2(w,h,o.c||'pink',o.dn),C=BC[o.c]||BC.pink,sm=g.imageSmoothingEnabled;g.save();if(o.a!==undefined)g.globalAlpha*=o.a;g.imageSmoothingEnabled=false;g.drawImage(b,x,y,w,h);
 const cx=x+w/2,cy=y+(h-b._e/R)/2+b._t/R*.6;
 if(o.dir!==undefined){const u=1/R,q=Math.max(6,Math.round(Math.min(w,h)*.27*R));g.translate(cx,cy);g.rotate((o.dir-1)*Math.PI/2);for(let l=0;l<2;l++){g.fillStyle=l?'#fff':C[4];const s=l?0:2;for(let i=-s;i<q+s;i++){const hh=Math.max(1,(q-i)*.92+s);g.fillRect((i-q*.45)*u,-Math.round(hh)*u,u*1.6,Math.round(hh)*2*u);}}}
 else{let tx0=cx;const sz=o.sz||12;if(o.ic&&D){const iz=o.iz||Math.min(h*.56,20),tw=o.t?labW(o.t,sz):0;D.draw(g,o.ic,o.t&&!o.up?cx-tw/2-1:cx,o.up?cy-h*.17:cy,iz,iz,{center:true});if(o.t&&!o.up)tx0=cx+iz/2+1;}
  if(o.t)lab(g,o.t,tx0,o.up?cy+h*.2:cy+(o.sub?-h*.12:0),sz,C[4]);if(o.sub)lab(g,o.sub,cx,cy+h*.2,Math.max(7,sz*.58),C[4]);}
 g.restore();g.imageSmoothingEnabled=sm;return b;}
/* 단추 글자: 흰 글자 + 단추색 테두리 (도트) */
const LB=new Map();
function labW(s,px){if(!_mc)_mc=mk(8,8).getContext('2d');_mc.font=Math.max(12,Math.round(px*R))+'px '+face();return _mc.measureText(s).width/R;}
function lab(g,s,x,y,px,ol){const f=Math.max(12,Math.round(px*R)),k=s+'|'+f+'|'+(ol||'');
 let c=LB.get(k);if(!c){if(LB.size>90)LB.clear();if(!_mc)_mc=mk(8,8).getContext('2d');_mc.font=f+'px '+face();const w=Math.ceil(_mc.measureText(s).width)+8,h=Math.ceil(f*1.2)+8,m=mk(w,h),q=m.getContext('2d',{willReadFrequently:true});q.font=f+'px '+face();q.textBaseline='middle';q.fillStyle='#fff';q.fillText(s,4,h/2);try{const d=q.getImageData(0,0,w,h),a=d.data;for(let i=3;i<a.length;i+=4)a[i]=a[i]>118?255:0;q.putImageData(d,0,0);}catch(e){}
  c=mk(w,h);const z=c.getContext('2d'),t=tint(m,ol||'#333');for(let j=-2;j<=3;j++)for(let i=-2;i<=2;i++)if(i*i+j*j<=6)z.drawImage(t,i,j);z.drawImage(m,0,0);LB.set(k,c);}
 g.drawImage(c,x-c.width/R/2,y-c.height/R/2,c.width/R,c.height/R);}
/* ---- 6. 도트 막대: 칸칸이 차오르는 오락실 게이지 ---- */
function gauge(g,x,y,w,h,f,o){o=o||{};const u=1/R,n=o.n||Math.max(6,Math.round(w/7)),iw=(w-4*u-(n-1)*u*2)/n,c=o.c||['#7dffb0','#ffd23f','#ff7a5c'],on=f*n;g.fillStyle=o.ln||'#120c28';g.fillRect(x+u*2,y,w-u*4,h);g.fillRect(x,y+u*2,w,h-u*4);g.fillRect(x+u,y+u,w-u*2,h-u*2);g.fillStyle=o.bg||'#2b2350';g.fillRect(x+u*2,y+u*2,w-u*4,h-u*4);
 for(let i=0;i<n;i++){if(i>=on)break;const X=x+u*2+i*(iw+u*2),q=Math.min(1,on-i);g.fillStyle=typeof c==='string'?c:c[Math.min(c.length-1,Math.floor(i/n*c.length))];g.fillRect(X,y+u*3,iw*q,h-u*6);g.fillStyle='rgba(255,255,255,.55)';g.fillRect(X,y+u*3,iw*q,u*2);g.fillStyle='rgba(0,0,0,.18)';g.fillRect(X,y+h-u*5,iw*q,u*2);}}
/* 도트 판: 어두운 유리판 + 색 테두리 (예전 오락실 판과 같은 모양) */
function plate(g,x,y,w,h,c,o){o=o||{};const u=1/R;x=Math.round(x*R)/R;y=Math.round(y*R)/R;w=Math.round(w*R)/R;h=Math.round(h*R)/R;const a=g.globalAlpha;if(!o.flat){g.globalAlpha=a*.35;g.fillStyle='#000';g.fillRect(x+u*2,y+u*4,w,h);g.globalAlpha=a;}
 g.fillStyle='#0d0822';g.fillRect(x+u*2,y-u,w-u*4,h+u*2);g.fillRect(x-u,y+u*2,w+u*2,h-u*4);g.fillRect(x,y,w,h);g.fillStyle=c||'#7ad7ff';g.fillRect(x+u*2,y+u,w-u*4,h-u*2);g.fillRect(x+u,y+u*2,w-u*2,h-u*4);
 g.fillStyle=o.bg||'#1c1440';g.fillRect(x+u*4,y+u*3,w-u*8,h-u*6);g.fillRect(x+u*3,y+u*4,w-u*6,h-u*8);g.fillStyle='rgba(255,255,255,.12)';g.fillRect(x+u*4,y+u*3,w-u*8,u*2);}
function clear(){GL.clear();LB.clear();BT.clear();}
window.ARCFX={link:d=>{D=d;},txt,width,part,push,hype,ring,spr,conf,shards,cells,fn,back,lab,update,draw,combo,btn,gauge,plate,clear,tier};
})();
