/* ===== 낚시왕 화면 =====
   물속이 들여다보이는 도트 호수, 낚싯대·릴·찌·부두, 헤엄치는 물 포켓몬 그림자, 오락실 계기판을 그려요.
   그리기만 하고 점수·무는 때·힘겨루기 규칙은 건드리지 않아요. 못 불러오면 town-mode.js의 예전 화면이 그대로 나와요.
   town-mode.js가 ARCFISH.link(…)로 그림 도구를 넘겨줘요 */
(function(){
const R=2;let H=null; // 게임 1칸에 도트 2개
const mk=(w,h)=>{const c=document.createElement('canvas');c.width=Math.max(1,Math.round(w));c.height=Math.max(1,Math.round(h));return c;};
const q=v=>Math.round(v*R)/R;
/* 띠 하늘·물: 색 경계에 도트를 섞어서 부드럽게 */
function bands(x,W,y0,y1,C){const n=C.length,h=(y1-y0)/n;for(let i=0;i<n;i++){x.fillStyle=C[i];x.fillRect(0,Math.round(y0+i*h),W,Math.ceil(h)+1);}
 for(let i=1;i<n;i++){const y=Math.round(y0+i*h);x.fillStyle=C[i];for(let j=0;j<4;j++){const st=[8,4,4,2][j],of=[0,2,0,1][j];for(let a=of;a<W;a+=st)x.fillRect(a,y-8+j*2,1,1);}
  x.fillStyle=C[i-1];for(let j=0;j<4;j++){const st=[2,4,4,8][j],of=[0,1,3,5][j];for(let a=of;a<W;a+=st)x.fillRect(a,y+j*2,1,1);}}}
/* 작은 도트 그림 (글자 하나 = 도트 하나) */
const MAP={
 weed:[['..g..','.gG..','.gG..','..gG.','..gG.','.gG..','gG...','.gG..','..gG.','..gG.','.gG..','.gG..'],{g:'#3fbf7a',G:'#1f8a5a'}],
 coral:[['..p...p.','.pPp.pP.','.pP..pP.','..pPpP..','...pP...','...pP...','..ppPP..'],{p:'#ff8fb0',P:'#d9577f'}],
 rock:[['....aaaa......','..aabbbbaa....','.abbbbbbbbaa..','abbbccbbbbbba.','abbccccbbbccba','acccccccccccca'],{a:'#5d6f9a',b:'#8b9cc4',c:'#46557e'}],
 shell:[['..ww..','.wpwp.','wpwpwp','.pwpw.','..ww..'],{w:'#fff1dc',p:'#f0b48c'}],
 star:[['...o...','...o...','oooOooo','.oOOOo.','..ooo..','.oo.oo.','.o...o.'],{o:'#ffb35c',O:'#ffd98a'}],
 hook:[['..w','..w','..w','w.w','wWw','.w.'],{w:'#e8eefc',W:'#9fb0d8'}],
 lily:[['..gggggg...','.gGGGGGGg..','gGGGLGG..gg','.gGGGGGGGg.','...gggggg..'],{g:'#2f8f56',G:'#58c47a',L:'#a6eaa4'}],
 lilyf:[['...p.p...','..pPpPp..','..pyypp..','.gGppGGg.','gGGGGLGGg','.ggggggg.'],{p:'#ff9fc6',P:'#ffd3e4',y:'#ffe27a',g:'#2f8f56',G:'#58c47a',L:'#a6eaa4'}],
 bucket:[['.hhhhhhh.','h.......h','rrrrrrrrr','aabbbbbcc','aabbbbbcc','.abbbbbc.','.rrrrrrr.','.abbbbbc.','..aaaaa..'],{h:'#5b6784',r:'#e9b949',a:'#7fc7f5',b:'#4a9fe0',c:'#2c74b4'}],
 lamp:[['..k..','.kkk.','kyYyk','kYYYk','kyYyk','.kkk.'],{k:'#3a2c4a',y:'#ffd76a',Y:'#fff4c0'}]};
const PM={};function art(n){let c=PM[n];if(c)return c;const [m,p]=MAP[n];c=PM[n]=mk(m[0].length,m.length);const x=c.getContext('2d');m.forEach((r,y)=>{for(let i=0;i<r.length;i++)if(p[r[i]]){x.fillStyle=p[r[i]];x.fillRect(i,y,1,1);}});return c;}
function put(g,n,x,y,z,o){const c=art(n),w=c.width/R*(z||1),h=c.height/R*(z||1);g.save();if(o&&o.a!==undefined)g.globalAlpha*=o.a;g.imageSmoothingEnabled=false;g.translate(q(x),q(y));if(o&&o.flip)g.scale(-1,1);g.drawImage(c,-w/2,-h,w,h);g.restore();}
/* 포켓몬 그림자: 게임 속 그림을 한 색으로 물들여요 */
const SH=new Map();
function shade(id,col){const s=H.snap(id);if(!s)return null;const k=id+col;let c=SH.get(k);if(c&&c._s===s._src)return c;if(SH.size>40)SH.clear();c=mk(56,56);const x=c.getContext('2d',{willReadFrequently:true});x.imageSmoothingEnabled=true;x.drawImage(s,0,0,56,56);x.globalCompositeOperation='source-in';x.fillStyle=col;x.fillRect(0,0,56,56);c._s=s._src;SH.set(k,c);return c;}
function shadow(g,id,x,y,sz,col,a,flip,rot){const c=shade(id,col);g.save();g.globalAlpha=a;g.imageSmoothingEnabled=false;g.translate(q(x),q(y));if(rot)g.rotate(rot);if(flip)g.scale(-1,1);if(c)g.drawImage(c,-sz/2,-sz/2,sz,sz);else{g.fillStyle=col;g.beginPath();g.ellipse(0,0,sz*.42,sz*.24,0,0,6.283);g.fill();}g.restore();}
/* ---- 멈춰 있는 배경: 하늘 · 먼 산 · 숲 · 물속 · 모래 · 부두 (크기가 바뀔 때만 다시 그려요) ---- */
let BG=null;
/* 등대가 있는 새벽 만. 풍경은 화면 크기가 바뀔 때만 다시 그립니다. */
function coast(c,w,y,top){
 const sky=Math.max(40,y-top);
 const sunX=w*.67,sunY=y-sky*.60,r=Math.min(15,sky*.18);
 const box=(x,v,width,height,color)=>{
  c.fillStyle=color;c.fillRect(q(x),q(v),width,height);
 };
 const light=c.createRadialGradient(sunX,sunY,1,sunX,sunY,r*3.8);
 light.addColorStop(0,'#fff3bb');light.addColorStop(1,'#ffcb8000');
 box(0,0,w,y,light);
 for(let j=-r;j<r;j++){
  const a=Math.sqrt(r*r-j*j);
  box(sunX-a,sunY+j,a*2,1.1,'#fffbd4');
 }
 for(let i=0;i<18;i++)box((71*i)%w,y-sky*(.36+(i*13%47)*.01),5+i%6*4,.8,'#ffe5c980');
 for(let j=0;j<3;j++){
  const color=['#a887a1','#636c94','#265677'][j];
  for(let x=0;x<w;x+=1.5){
   const u=x/w,d=Math.abs(u-.66);
   const ridge=.05+Math.sin(u*19+j*3)*.055+Math.cos(u*39+j)*.026+Math.sin(x*1.9)*.012;
   const h=sky*Math.max(.015,(d*.75+ridge)*(1-j*.23)-j*.045);
   box(x,y-h,1.6,h,color);
  }
 }
 // 가까운 바위와 소나무
 for(let i=0;i<38;i++){
  const x=i%2?w-(i*29%(w*.19)):i*53%(w*.34);
  const h=Math.min(24,sky*(.09+.18*(i%7)/6));
  for(let k=0;k<h;k+=1)box(x-k*.18,y-h+k,k*.36+1,1,i%3?'#15465c':'#236476');
 }
 const u=w*.84,z=Math.min(1.25,sky/75);
 c.save();c.translate(u,y);c.scale(z,z);
 for(let j=0;j<10;j++)box(-11-j,-10+j,22+j*2,1,j<3?'#34455a':'#142e49');
 for(let j=0;j<23;j++){
  const b=4+Math.floor(j/8);
  box(-b,-33+j,b*2,1,j>=7&&j<=12?'#e25c44':'#fff1cb');
  box(1,-33+j,b-1,1,j>=7&&j<=12?'#a13f45':'#c4b5ac');
 }
 box(-1,-16,3,6,'#21324a');box(-2,-30,2,3,'#35405b');
 box(-7,-35,14,2,'#24314b');box(-4,-41,8,6,'#402d49');
 box(-3,-40,6,5,'#ffe28a');box(-2,-39,3,3,'#fffce5');
 for(let i=0;i<5;i++)box(-6+i,-41-i,12-i*2,1,'#b33c41');
 box(-.5,-49,1,5,'#3d3745');box(0,-49,6,2,'#fc644d');
 c.restore();
 for(let i=0;i<3;i++){
  const x=w*.49+i*9,v=y-sky*.65+(i%2)*4;
  box(x-3,v,2,1,'#574269');box(x-1,v+1,2,1,'#574269');box(x+1,v,2,1,'#574269');
 }
}
// 멀리 있는 물고기 떼. 미끼를 문 개체만 실제 크기와 실루엣을 드러냅니다.
function shoal(g,x,y,size,flip,phase){
 g.save();
 g.translate(x,y);g.scale(flip?-size:size,size);
 g.fillStyle='#073857';
 g.beginPath();g.ellipse(0,0,.34,.15,0,0,Math.PI*2);g.fill();
 const tail=Math.sin(phase)*.07;
 g.beginPath();
 g.moveTo(.15,0);g.lineTo(.52,tail-.17);g.lineTo(.46,tail);g.lineTo(.52,tail+.17);
 g.closePath();g.fill();
 g.beginPath();g.moveTo(-.14,-.08);g.lineTo(.09,-.23);g.lineTo(.12,-.08);g.fill();
 g.fillStyle='#91e5d4';g.fillRect(-.23,-.045,.055,.055);
 g.restore();
}
function castGuide(g,G,Q,ts){
 const span=Q.castMaxX-Q.castMinX;
 const aim=Q.castMinX+span*G.castP,x=Q.castMinX+span*G.target;
 const y=Q.castY,good=Math.abs(G.castP-G.target)<=G.radius;
 g.save();
 g.fillStyle='#ffe05666';g.strokeStyle='#fff6a7';g.lineWidth=1.4;
 g.beginPath();g.ellipse(x,y,span*G.radius,4,0,0,Math.PI*2);g.fill();g.stroke();
 g.beginPath();g.ellipse(x,y,span*G.radius*.63,2.2,0,0,Math.PI*2);g.stroke();
 for(let i=0;i<3;i++){
  const dx=x+(i-1)*span*G.radius*.6,dy=y-9-3*Math.sin(ts/195+i*2);
  g.fillStyle='#fff8b9';g.fillRect(dx-2,dy,5,1);g.fillRect(dx,dy-2,1,5);
 }
 const start=Q.tipX-G.castP*13,top=Q.tipY-G.castP*3;
 for(let i=1;i<=12;i++){
  const t=i/12;
  const v=top+(y-top)*t-Math.sin(t*Math.PI)*Math.min(28,(Q.waterY-Q.yo)*.28);
  g.fillStyle=good?'#fff7a2':'#f4ffffc9';g.fillRect(q(start+(aim-start)*t),q(v),1.5,1.5);
 }
 g.translate(aim,y);
 g.fillStyle=good?'#ffce33':'#fff';
 g.strokeStyle='#173553';g.lineWidth=1;
 g.beginPath();g.moveTo(-4,-8);g.lineTo(4,-8);g.lineTo(0,-1);g.closePath();g.fill();g.stroke();
 g.restore();
}
function back(vw,vh,Q){const key=[vw,vh,Q.waterY,Q.pierW,Q.bar.y,Q.yo].join('_');if(BG&&BG._k===key)return BG;
 const W=Math.round(vw*R),Hh=Math.round(vh*R),b=mk(W,Hh),x=b.getContext('2d'),wy=Q.waterY*R,sand=Math.round((Q.bar.y-(Q.wide?5:9))*R);b._k=key;x.imageSmoothingEnabled=false;
 bands(x,W,0,wy,['#293968','#56558b','#b47c9c','#ffab83','#ffd29a','#ffebbb']);
 x.save();x.scale(R,R);coast(x,vw,Q.waterY,Q.yo);x.restore();
 // 물속
 bands(x,W,wy,sand+4,['#67ddcb','#35babc','#1996aa','#136e94','#134e7b','#123961','#102949']);
 x.fillStyle='rgba(255,255,255,.5)';x.fillRect(0,wy,W,1);x.fillStyle='rgba(255,255,255,.2)';x.fillRect(0,wy+1,W,2);
 // 먼 바위 그림자 (물속 깊이감)
 x.fillStyle='rgba(12,48,104,.32)';for(let i=0;i<7;i++){const cx=(i*61+20)%(W+40)-10,hh=26+(i*37%30);for(let j=0;j<hh;j++){const w=Math.round(30+(i*13%18)-(hh-j)*.55+((j*5+i)%3)*2);if(w>0)x.fillRect(cx-w/2,sand-hh+j,w,1);}}
 // 모래 바닥
 for(let a=0;a<W;a++){const h=Math.round(Math.sin(a/23)*2+Math.sin(a/9+1)*1.2);x.fillStyle='#e7cf97';x.fillRect(a,sand+h,1,Hh);x.fillStyle='#fff0c4';x.fillRect(a,sand+h,1,2);x.fillStyle='#cfae72';x.fillRect(a,sand+h+7,1,Hh);x.fillStyle='#a9874f';x.fillRect(a,sand+h+18,1,Hh);}
 for(let i=0;i<W/11;i++){x.fillStyle=i%3?'#c9a768':'#fff4d2';x.fillRect((i*37+9)%W,sand+4+(i*5%9),i%4?1:2,1);}
 x.save();x.scale(R,R);const sy=sand/R;put(x,'rock',vw*.3,sy+3,1.25);put(x,'rock',vw*.93,sy+4,1.6,{flip:1});put(x,'coral',vw*.42,sy+3,1.5);put(x,'coral',vw*.84,sy+3,1.15,{flip:1});put(x,'shell',vw*.58,sy+4,1);put(x,'star',vw*.7,sy+4.5,1);x.restore();
 // 부두: 기둥 → 물속 부분은 푸르게 → 널빤지
 const pw=Q.pierW*R,py=Q.pierY*R,post=(a,w,len)=>{x.fillStyle='#3a2213';x.fillRect(a-1,py+8,w+2,len);x.fillStyle='#7d4e2a';x.fillRect(a,py+8,w,len-1);x.fillStyle='#a87343';x.fillRect(a,py+8,2,len-1);x.fillStyle='#5a3519';x.fillRect(a+w-2,py+8,2,len-1);x.fillStyle='rgba(40,130,200,.55)';x.fillRect(a-1,wy+1,w+2,py+8+len-wy-1);x.fillStyle='#d8b878';x.fillRect(a-1,py+13,w+2,2);x.fillStyle='#a5813f';x.fillRect(a-1,py+15,w+2,1);};
 const pl=Math.min(sand-py-4,Q.wide?64:78);post(12,9,pl);post(pw-22,9,pl-10);
 x.fillStyle='#3a2213';x.fillRect(0,py-1,pw+2,13);x.fillStyle='#c98a4e';x.fillRect(0,py,pw,6);x.fillStyle='#eab677';x.fillRect(0,py,pw,2);x.fillStyle='#8d5a2f';x.fillRect(0,py+6,pw,5);x.fillStyle='#a66d3a';x.fillRect(0,py+6,pw,2);
 for(let a=14;a<pw;a+=17){x.fillStyle='#6b4120';x.fillRect(a,py,1,11);x.fillStyle='#f6cf96';x.fillRect(a+1,py,1,2);x.fillStyle='#5a3519';x.fillRect(a+4,py+8,1,1);}
 x.fillStyle='#5a3519';x.fillRect(pw,py,2,11);
 x.save();x.scale(R,R);put(x,'bucket',8,Q.pierY+.5,1.5);x.restore();
 return BG=b;}
/* ---- 도트 낚싯대: 코르크 손잡이 · 금색 릴 · 빨간 대 · 고리 ---- */
function rod(g,x0,y0,cx,cy,x1,y1,ts,spin){const N=54,P=[];for(let i=0;i<=N;i++){const t=i/N,a=(1-t)*(1-t),b=2*(1-t)*t,c=t*t;P.push([a*x0+b*cx+c*x1,a*y0+b*cy+c*y1,t]);}
 const wd=t=>t<.2?4:t<.24?4.4:t<.6?2.6:t<.85?2:1.4,dot=(p,w,c,ox,oy)=>{g.fillStyle=c;g.fillRect(q(p[0]-w/2+(ox||0)),q(p[1]-w/2+(oy||0)),q(w)||.5,q(w)||.5);};
 for(const p of P)dot(p,wd(p[2])+1.6,'#2a1420');
 for(const p of P){const t=p[2];dot(p,wd(t),t<.05?'#7a4526':t<.2?'#d9a066':t<.24?'#ffd23f':t<.3?'#f7f3ea':t<.92?'#e2453c':'#fff6e0');}
 for(const p of P){const t=p[2];if(t>.02&&t<.2)dot(p,1.1,(Math.round(t*54)%3)?'#f2c48c':'#a8703c',-.6,-.9);else if(t>=.3&&t<.92)dot(p,.9,'#ff9a86',-.4,-.5);}
 for(const t of [.44,.62,.78,.92,1]){const p=P[Math.round(t*N)];g.fillStyle='#2a1420';g.fillRect(q(p[0]-1.6),q(p[1]-.4),3.2,3);g.fillStyle='#ffd23f';g.fillRect(q(p[0]-1),q(p[1]+.2),2,1.8);}
 // 릴과 손잡이
 const r=P[Math.round(.27*N)],rx=q(r[0]+1.5),ry=q(r[1]+4.5),disc=(z,c)=>{g.fillStyle=c;for(let j=-z;j<z;j+=.5){const w=Math.sqrt(Math.max(0,z*z-(j+.25)*(j+.25)));g.fillRect(q(rx-w),ry+j,q(w*2)||.5,.5);}};disc(5.6,'#2a1420');disc(4.7,'#e09a24');disc(3.9,'#ffd23f');disc(2,'#8a5312');disc(1.2,'#fff0b8');
 const an=spin,hx=rx+Math.cos(an)*6.2,hy=ry+Math.sin(an)*6.2;for(let i=0;i<=8;i++){g.fillStyle='#2a1420';g.fillRect(q(rx+(hx-rx)*i/8-1),q(ry+(hy-ry)*i/8-1),2,2);}g.fillStyle='#c8d2e6';for(let i=2;i<=8;i++)g.fillRect(q(rx+(hx-rx)*i/8-.5),q(ry+(hy-ry)*i/8-.5),1,1);g.fillStyle='#2a1420';g.fillRect(q(hx-2.2),q(hy-2.2),4.5,4.5);g.fillStyle='#e2453c';g.fillRect(q(hx-1.5),q(hy-1.5),3,3);g.fillStyle='#ff9a86';g.fillRect(q(hx-1.5),q(hy-1.5),1,1);
}
/* ---- 물풀 · 거품 · 빛줄기 ---- */
function weeds(g,vw,sy,ts,n){for(let i=0;i<n;i++){const x=((i*.137+.06+(i%3)*.21)%1)*vw,h=11+(i*7%9),c=i%2?['#2fa568','#6fdc8e']:['#1f8a6a','#4fc9a0'];for(let j=0;j<h;j++){const o=Math.sin(ts/620+i*1.7+j*.33)*j*.16;g.fillStyle=c[j%3===2?1:0];g.fillRect(q(x+o+(j%4<2?0:.5)),q(sy-j*1.6),j>h-3?1.2:2,1.8);if(j%3===1&&j<h-2){g.fillStyle=c[1];g.fillRect(q(x+o+(j%2?2:-1.5)),q(sy-j*1.6),1.5,1);}}}}
const BUB=[];
function bubbles(g,vw,top,bot,ts){if(!BUB.length)for(let i=0;i<9;i++)BUB.push([Math.random(),Math.random(),.6+Math.random()*.9]);const F=window.ARCFX,c=F.part('bub','#c8f0ff');g.save();g.imageSmoothingEnabled=false;for(let i=0;i<BUB.length;i++){const b=BUB[i],k=(b[1]+ts/(5200/b[2]))%1,z=(.5+b[2]*.55),y=bot-(bot-top)*k,x=((b[0]+i*.11)%1)*vw+Math.sin(ts/500+i)*3;g.globalAlpha=k>.88?(1-k)/.12*.6:Math.min(.6,k*5);g.drawImage(c,q(x),q(y),c.width*z/R*1.4,c.height*z/R*1.4);}g.restore();}
const IDS=[129,60,116,120,7,131],GLOW=['#c8f4ff','#b8ffd0','#e2c8ff','#ffe27a'];
const RN=['일반','고급','희귀','전설'],RS=['aqua','green','purple','rainbow'];
/* 찌: bx,by는 몸통 한가운데. 떡밥을 달면 금색이에요 */
function drawFloat(g,G,bx,by){const c=H.art(G.bait||G._fb?'floatGold':'float');g.imageSmoothingEnabled=false;g.drawImage(c,q(bx-6.25),q(by-12.5),12.5,19);}
/* 오래 안 누른 아이에게 보여 주는 손가락. 던질 때는 막대가 노란 칸에 왔을 때 정확히 누르는 모습을 보여 줘요 */
function helper(g,G,Q,vw,vh,ts,wide){
 const kind=H.help(G);if(!kind)return;
 const {bar,btn}=Q,x0=bar.x+10,w=bar.w-20;
 const press=kind==='cast'?Math.abs(G.castP-G.target)<=G.radius:kind==='reel'||Math.sin(ts/110)>0;
 const x=btn?btn.x+btn.w*.8:x0+w*(kind==='cast'?G.target:.5),y=Math.min(btn?btn.y+btn.h*.45:bar.y+(kind==='cast'?30:26),vh-40);
 const lift=press?0:7,hand=H.art('hand');
 if(press){g.strokeStyle='#fff8c9';g.lineWidth=2;g.beginPath();g.arc(x,y,9+ts/40%6,0,6.283);g.stroke();}
 g.imageSmoothingEnabled=false;g.drawImage(hand,q(x-6),q(y-1+lift),26,32);
 const txt={cast:'노란 칸에 오면 눌러요',bite:'지금 눌러요!',reel:'꾹 눌러요 ▶'}[kind];
 window.ARCFX.txt(g,txt,vw/2,bar.y-(wide?13:16),Math.min(17,vw*.085),'gold',{t:ts});
}
function draw(g,G,tx,vw,vh,yo,ts,Q){const F=window.ARCFX,low=H.low(),{waterY,pierW,pierY,bar,btn,wide}=Q,sy=bar.y-(wide?5:9),dpt=sy-waterY,run=G.st==='run',ph=G.phase,reel=ph==='reel',bite=ph==='bite',cat=ph==='catch'&&G.catchInfo;
 g.save();g.imageSmoothingEnabled=false;g.drawImage(back(vw,vh,Q),0,0,vw,vh);
 // 해가 비치는 수면
 for(let i=0;i<(low?5:16);i++){
  const t=i/16,dx=Math.sin(i*4.7+ts/780)*(5+t*vw*.09);
  g.fillStyle=i%2?'#fff8bd99':'#ffba8199';
  g.fillRect(q(vw*.67+dx-4),q(waterY+1+t*10),5+i%6,.9);
 }
 for(let i=0;i<(low?5:12);i++){const x=((i*43+ts/(60+i%3*25)*(i%2?1:-1))%(vw+20)+vw+20)%(vw+20)-10,w=5+(i*5%9);g.fillStyle=i%3?'rgba(255,255,255,.55)':'rgba(214,246,255,.75)';g.fillRect(q(x),q(waterY+1.5+(i%4)*1.8),w,.5+(i%2)*.5);}
 // 물속 빛줄기
 if(!low){for(let i=0;i<4;i++){const x=vw*(.16+i*.25)+Math.sin(ts/2600+i)*9,w=9+i%2*7,L=dpt*(.62+.12*(i%3));g.globalAlpha=.075+.045*Math.sin(ts/1300+i*1.9);g.fillStyle='#e8fbff';g.beginPath();g.moveTo(x,waterY+3);g.lineTo(x+w,waterY+3);g.lineTo(x+w*1.7-L*.2,waterY+L);g.lineTo(x-w*.6-L*.2,waterY+L);g.closePath();g.fill();}g.globalAlpha=1;}
 weeds(g,vw,sy+1.5,ts,low?4:wide?11:7);
 // 물 포켓몬 그림자
 const L=G.shadows||[],span=Math.max(20,dpt-30),px=(n)=>pierW*.55+n*(vw-pierW*.55),pyy=n=>waterY+17+n*span*.86;
 if(!G.fish)G._fid=0;
 if(G.fish&&G._fid!==G.fish.id){G._fid=G.fish.id;G._fts=ts;}
 for(let i=0;i<L.length;i++){const s=L[i],near=i===0&&(ph==='wait'||bite);if(i===0&&(reel||cat))continue;const lg=near&&G._fb,id=near&&G.fish?G.fish.id:i===0?129:IDS[i],x=near?G.bx+(s.nx-(G.bx-pierW)/(vw-pierW+.1))*(vw-pierW)+(bite?Math.sin(ts/38)*3:0):px(s.nx),y=(near?pyy(s.ny)+4:pyy(s.ny))+Math.sin(ts/520+s.ph)*2.4,z=Math.min(dpt*.6,(s.sz*1.55+13)*(lg?1.8:s.gold?1.35:1)),a=(near&&G.fish?Math.min(1,(ts-(G._fts||0))/420):1);
  if(!near){
   g.globalAlpha=(cat||reel)?.22:.52;
   shoal(g,x,y,z*.70,s.vx>0,ts/150+s.ph);
   g.globalAlpha=1;
   continue;
  }
  if(lg){shadow(g,id,x,y,z*1.12,'#ffe27a',.34*a+.1*Math.sin(ts/190)*a,s.vx>0,0);shadow(g,id,x,y,z,'#d69a1e',.72*a,s.vx>0,0);}else{shadow(g,id,x,y+1.5,z*1.04,'#7fd4ff',.16*a,s.vx>0,Math.sin(ts/330+s.ph)*.06);shadow(g,id,x,y,z,'#0c2f66',.66*a,s.vx>0,Math.sin(ts/330+s.ph)*.06);}}
 if(!low)bubbles(g,vw,waterY+8,sy-4,ts);
 if(ph==='cast'&&run)castGuide(g,G,Q,ts);
 // 낚싯줄 자리 계산 → 부두 위 파트너 → 낚싯대
 const hop=reel||bite?Math.abs(Math.sin(ts/95))*4:cat?Math.abs(Math.sin(ts/120))*7:Math.sin(ts/320),psz=wide?36:33,bend=reel?5+Math.sin(ts/75)*1.4+(G.hold?5:0)+Math.abs(G.fVel)*7:bite?6+Math.sin(ts/40)*2:ph==='cast'?-3*G.castP:0;
 const rx=pierW-13,ry=pierY-9,tX=Q.tipX+(reel?4+(G.hold?2:0):ph==='cast'?-G.castP*13:0),tY=Q.tipY+bend;
 H.pet(g,G.pid,Math.round(pierW*.44),pierY+1-hop,psz,true,1);
 let bx=tX,by=tY+13,show=ph!=='cast'&&!cat;if(ph==='fly'){const k=1-Math.max(0,G.flyT)/220;
  const sx=Q.tipX-G.castP*13,sy=Q.tipY-G.castP*3;
  bx=sx+(G.bx-sx)*k;by=sy+(G.by-sy)*k-Math.sin(k*Math.PI)*Math.min(28,(waterY-yo)*.28);}
 else if(ph==='wait'||bite||reel){const w=reel?Math.sin(ts/50)*2:bite?5+Math.sin(ts/45)*3:Math.sin(ts/300)*1.1,dip=G.bobDip>0?G.bobDip/420*7:0;bx=reel?G.lineX:G.bx;by=G.by+w+dip;}
 // 물속 줄 · 바늘 · 힘겨루기 하는 포켓몬
 const hd=waterY+17+span*.26*.86-2,line=(x1,y1,x2,y2,sag,c,w)=>{g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.moveTo(x1,y1);g.quadraticCurveTo((x1+x2)/2,(y1+y2)/2+sag,x2,y2);g.stroke();};
 if(ph==='wait'||bite){line(bx,by+4,bx,hd-3,0,'rgba(235,248,255,.7)',.8);put(g,'hook',bx,hd+1,1.6);if(G._fb||G.bait){g.fillStyle='#8a5312';g.fillRect(q(bx-3),q(hd-1),5,4);g.fillStyle='#ffd23f';g.fillRect(q(bx-2.5),q(hd-.5),4,3);g.fillStyle='#fff4c0';g.fillRect(q(bx-2.5),q(hd-.5),1.5,1);}}
 if(reel&&G.fish){const k=G.prog/100,z=Math.min(dpt*.64,[34,38,46,52][G.fish.r]),
  fx=Math.max(z*.55,Math.min(vw-z*.55,bx+G.fVel*14)),
  fy=waterY+z*.52+4+(1-k)*Math.max(0,dpt-z-9)*.8+Math.sin(ts/120)*1.6,
  fl=G.facingRight;
  if(G.warning>0){
   const dir=Math.sign(G.nextPull);
   tx(dir>0?'▶▶':'◀◀',fx+dir*(z*.5+8),fy,10,'#ffe393','center',1);
  }
  line(bx,by+4,fx,fy-z*.3,Math.sin(ts/60)*3,'rgba(245,252,255,.85)',.9);
  if(G.fish.r>=2){g.globalAlpha=.3+.12*Math.sin(ts/120);g.fillStyle=GLOW[G.fish.r];g.beginPath();g.arc(fx,fy,z*.56,0,6.283);g.fill();g.globalAlpha=1;}
  g.save();g.translate(fx,fy);
  g.rotate(-G.fVel*.23);
  H.pet(g,G.fish.id,0,z*.46,z,fl,1);g.restore();shadow(g,G.fish.id,fx,fy,z,'#1f7fd0',.34,fl,0);
  if(!low){const c=F.part('bub','#e2f8ff');for(let i=0;i<5;i++){const t=(ts/420+i*.2)%1;g.globalAlpha=(1-t)*.85;const s=1+i%3*.4;g.drawImage(c,q(fx+Math.sin(i*2.4)*z*.5),q(fy-t*24),c.width/R*1.3*s,c.height/R*1.3*s);}g.globalAlpha=1;}}
 // 물속까지 이어진 부두 앞에 낚싯대 · 물 위 줄 · 물결무늬 찌
 rod(g,rx,ry,rx+(tX-rx)*.34,ry-(ry-tY)*.92,tX,tY,ts,reel?G.reelAngle:0);
 if(show){line(tX,tY+1,bx,by-6,reel?0:ph==='fly'?6:15,reel?'#ffffff':'rgba(245,252,255,.88)',reel?1.1:.8);
  drawFloat(g,G,bx,by);
  if(ph!=='fly'&&by>waterY-3){g.globalAlpha=.5;g.fillStyle='#58c6ec';g.fillRect(q(bx-7.5),q(Math.max(waterY+3,by+1)),15,7);g.globalAlpha=1;g.fillStyle='rgba(255,255,255,.85)';const w=9+Math.sin(ts/130)*2;g.fillRect(q(bx-w),q(Math.max(waterY+2.5,by+.5)),w*2,.5);}}
 else if(ph==='cast'){line(tX,tY+1,tX-2+Math.sin(ts/300)*2,tY+15,2,'rgba(245,252,255,.88)',.8);drawFloat(g,G,tX-2+Math.sin(ts/300)*2,tY+24);}
 // 물결 · 물보라 (네모 도트)
 for(const r of G.ripples||[]){const k=r.t/r.d,rr=r.r+(r.m-r.r)*k;g.globalAlpha=Math.max(0,1-k);g.strokeStyle='#f2fcff';g.lineWidth=1.4;g.beginPath();g.ellipse(r.x,Math.max(waterY+2,Math.min(waterY+6,r.y)),rr,rr*.2,0,0,6.283);g.stroke();}
 for(const s of G.splashes||[]){if(s.y>waterY+6&&s.vy>0)continue;const k=s.t/s.m;g.globalAlpha=Math.max(0,1-k);g.fillStyle=s.c;g.fillRect(q(s.x-1.4),q(s.y-1.6),2.4,3);g.fillStyle='#ffffff';g.fillRect(q(s.x-1.4),q(s.y-1.6),1,1);}g.globalAlpha=1;
 if(reel)hookFlash(g,G,Q);
 // 물었다: 크게 번쩍!
 if(bite&&run){const pu=1+.13*Math.sin(ts/55),ex=Math.max(50,Math.min(vw-50,bx)),ey=waterY-(wide?26:34);g.globalAlpha=.9;g.strokeStyle='#ffd23f';g.lineWidth=2.4;const r1=9+(ts/13%22);g.beginPath();g.arc(bx,by,r1,0,6.283);g.stroke();g.strokeStyle='#ff6b9d';g.lineWidth=1.6;g.beginPath();g.arc(bx,by,9+((ts/13+11)%22),0,6.283);g.stroke();g.globalAlpha=1;H.draw(g,'w_fx_pow',ex,ey,(wide?56:62)*pu,(wide?42:46)*pu,{center:true,alpha:.95});F.txt(g,'지금!',ex,ey,wide?23:25,'red',{sc:pu,t:ts,wave:1});}
 // 잡았다!
 if(cat){const ci=G.catchInfo,f=ci.f,k=1-Math.max(0,G.catchT)/900,i=Math.min(1,k/.24),e=i<1?F.back(i):1,side=dpt<112,cx=side?vw/2-Math.min(56,vw*.25):vw/2,z=Math.min(dpt*(side?.68:.56),[48,51,57,63][f.r]),cy=side?waterY+dpt*.5:Math.min(sy-z*.62-52,waterY+Math.max(z*.55,dpt*.34)),x=(G.landedX??G.bx)+(cx-(G.landedX??G.bx))*i,y=waterY+(cy-waterY)*i-Math.sin(i*Math.PI)*40;
  g.save();g.translate(x,y);if(!low)g.rotate(ts/800);const w=z*1.52*e;H.draw(g,f.r>=2?'t_hit_perf':'t_hit_star',0,0,w,w,{center:true,alpha:.85});g.restore();
  H.pet(g,f.id,x,y+z*.46-(k>.24&&k<.6?Math.abs(Math.sin((k-.24)*17))*5:0),z*Math.max(.3,e),true,1);
  if(k>.1){const a=Math.min(1,(k-.1)/.1),px2=side?vw/2+Math.min(46,vw*.2):x,ty=side?y-17:y+z*.62+9,cg=side&&ci.big?' 대어!':'';F.txt(g,(ci.big&&!side?'대어! ':'')+f.n,px2,ty,Math.min(side?19:20,(side?vw*.48:vw-12)/(f.n.length+(ci.big&&!side?4:0))),RS[f.r],{a,t:ts,wave:f.r>=2?.9:0,sc:1+(1-a)*.35});F.txt(g,ci.cm+'cm'+cg,px2,ty+16,side?13:14,ci.big?'gold':'white',{a});if(ci.big)H.draw(g,'crown',x,y-z*.6,24,15,{center:true,alpha:a});
   for(let j=0;j<=f.r;j++)H.draw(g,'star_on',px2+(j-f.r/2)*12,ty+29,12*F.back(Math.min(1,Math.max(.01,(k-.16-j*.05)/.14))),12,{center:true,alpha:a});}}
 if(G.msg&&run){const a=Math.min(1,G.msg.t/260);F.txt(g,H.clean(G.msg.txt),vw/2,waterY+Math.min(46,dpt*.3),Math.min(19,vw*(G.msg.tip?.082:.1)),G.msg.tip?'gold':'red',{a,rot:G.msg.tip?0:Math.sin(ts/60)*.02});}
 // 연속 글자는 왼쪽 위에 두되, 화면이 낮아 짝꿍 머리에 닿으면 낚싯대 오른쪽으로 비켜요
 const cy=yo+(wide?17:19),hit=pierY-psz-6<cy+17;
 H.combo(g,G,hit?Q.tipX+12:wide?8:7,cy,ts,{z:wide?.86:.95});
 panel(g,G,tx,vw,vh,ts,Q);if(run)helper(g,G,Q,vw,vh,ts,wide);g.restore();}
/* ---- 아래 계기판과 단추 ---- */
// 낚아챌 때 찌에 떨어지는 금빛 번개. 저사양에서는 한 줄만 그립니다.
function hookFlash(g,G,Q){
 if(!G.fastHook||G.reelTime>=350)return;
 const t=G.reelTime/350;
 const h=Math.min(46,Q.waterY-Q.yo-4);
 const x=G.bx,y=G.by;
 g.save();
 g.translate(x,y);
 g.globalAlpha=1-t*t;
 g.lineJoin='miter';
 g.beginPath();
 g.moveTo(6,-h);g.lineTo(-7,-h*.46);g.lineTo(2,-h*.49);g.lineTo(-3,-2);
 for(const [width,color] of [[6,'#9f510d'],[4.5,'#ffce19'],[1.8,'#ffffdf']]){
  g.lineWidth=width;g.strokeStyle=color;g.stroke();
 }
 if(!H.low()){
  for(let j=0;j<8;j++){
   g.rotate(Math.PI/4);
   g.fillStyle=j%2?'#ffffec':'#ffd430';
   g.fillRect(5+t*14,-1,8*(1-t),1.8);
  }
 }
 g.restore();
}

// 낚싯줄이 감기는 드럼과 손잡이. 양쪽 금속판 사이가 실제 포획 범위입니다.
function spool(g,G,x,y,width){
 const angle=G.reelAngle;
 const ink='#07192b',gold='#eda33a',shine='#fff1ad';
 const body=G.aligned?'#1ca67e':'#297a75';
 const line=G.aligned?'#80f9c5':'#61bfaf';
 const rect=(u,v,w,h,c)=>{g.fillStyle=c;g.fillRect(q(u),q(v),q(w),h);};
 const disc=(u,v,r,c)=>{
  g.fillStyle=c;g.beginPath();g.arc(u,v,r,0,Math.PI*2);g.fill();
 };
 g.save();
 g.translate(x,y);
 rect(-2,-4,width+4,8,ink);
 rect(0,-7,width,14,ink);
 rect(0,-6,width,12,body);
 const mid=width*.5;
 const core=width*.44;
 rect(mid-core/2,-6,core,12,G.centered?'#ffd052':'#9ae8b4');
 // 회전 방향에 따라 흐르는 줄무늬
 g.save();
 g.beginPath();g.rect(0,-6,width,12);g.clip();
 g.lineWidth=1;
 g.strokeStyle='#08415285';
 g.beginPath();
 const shift=(angle*1.8)%4;
 for(let u=-8+shift;u<width+8;u+=4){
  g.moveTo(u,-6);g.lineTo(u-4,6);
 }
 g.stroke();
 rect(0,-5,width,1,line);
 rect(0,-2+2*Math.sin(angle),width,1.5,'#ffffff80');
 rect(0,3,width,3,'#052d4e66');
 g.restore();
 for(const u of [0,width]){
  rect(u-2.5,-9,5,18,ink);
  rect(u-1.5,-8,3,16,gold);
  rect(u-1,-7,1,12,shine);
  rect(u-1.5,4,3,3,'#ae611d');
 }
 // 캐스팅할 때 정한 손잡이 방향을 유지합니다.
 const left=G.handleLeft;
 g.translate(left?0:width,0);
 disc(0,0,7,ink);disc(0,0,6,gold);disc(0,0,4.8,'#19506b');
 g.rotate(angle);
 for(let i=0;i<4;i++){
  g.rotate(Math.PI/2);rect(2,-.5,2,1,'#82adba');
 }
 rect(-2,-1.5,9,3,ink);rect(-1,-.7,8,1.5,shine);
 disc(0,0,2,gold);disc(6,0,2.6,ink);disc(6,0,1.7,'#ff7845');
 g.restore();
}
function panel(g,G,tx,vw,vh,ts,Q){
 const F=window.ARCFX,{bar,btn}=Q,ph=G.phase;
 const x=bar.x+10,y=bar.y,w=bar.w-20,c=x+w/2;
 const cast=ph==='cast',bite=ph==='bite',reel=ph==='reel',caught=ph==='catch';
 const gold='#ffda70',mint='#73f6ca',white='#fff8e4',muted='#b6dbea';
 const color=bite||cast?gold:reel&&!G.aligned?'#ff9279':mint;
 const rect=(a,b,d,h,t)=>{g.fillStyle=t;g.fillRect(q(a),q(b),q(d),q(h));};
 const label=(text,u,v,size,col=white,align='center')=>tx(text,u,v,size,col,align,1);
 F.plate(g,bar.x,y,bar.w,bar.h,color,{bg:'#102940'});
 const track=y+19;
 if(cast||reel){
  rect(x-1,track-1,w+2,17,'#06152a');
  rect(x,track,w,15,'#235475');
  for(let j=1;j<24;j++)rect(x+w*j/24,track,1,j%4?3:6,'#54839c');
 }
 if(cast){
  const left=x+w*(G.target-G.radius),width=w*G.radius*2;
  const good=Math.abs(G.castP-G.target)<=G.radius;
  rect(left,track,width,15,'#f2a837');rect(left,track,width,3,gold);
  for(let j=3;j<width-1;j+=5)rect(left+j,track+11,1,4,'#c17721');
  const u=x+G.castP*w;
  rect(u-2.5,track-3,5,21,'#12283e');rect(u-1.5,track-2,3,19,'#ffffff');
  label('던질 위치',x,y+10,9,white,'left');
  label(good?'지금 던져요!':'황금 포인트',x+w,y+10,9,gold,'right');
  label(H.touch()?'노란 칸에서 화면을 톡!':'노란 칸에서 스페이스!',c,y+43,9,muted);
 }else if(reel){
  const a=x+G.zPos*w,d=G.zw*w,u=x+G.fPos*w;
  rect(x,track+6,w,3,'#0a192a');
  rect(x,track+7,w,1,'#acc7c6');
  spool(g,G,a,track+7.5,d);
  const tip=G.edgeTime>240?(G.zPos===0?'누르기 ▶':'◀ 손 떼기'):G.warning>0?(G.nextPull>0?'돌진 ▶':'◀ 돌진'):G.aligned&&G.reelTime>5000?'지쳤어요! 조금만 더':G.centered?'정중앙!':G.aligned?'잘 감겨요':G.fPos<G.zPos?'◀ 손 떼기':'꾹 누르기 ▶';
  label(tip,x,y+10,9,G.warning>0?gold:color,'left');
  label('포획 '+Math.floor(G.prog)+'%',x+w,y+10,9,white,'right');
  const arrow=G.warning>0?Math.sign(G.nextPull):0;
  if(arrow)label(arrow>0?'▶':'◀',u+arrow*16,track+8,11,gold);
  const sprite=H.snap(G.fish.id);
  for(const [r,col] of [[8,'#071e34'],[7,GLOW[G.fish.r]],[5.8,white]]){
   g.fillStyle=col;g.beginPath();g.arc(u,track+7.5,r,0,Math.PI*2);g.fill();
  }
  if(sprite)g.drawImage(sprite,u-6.5,track+1,13,13);
  else label('◆',u,track+8,11,'#163954');
  F.gauge(g,x,y+39,w,8,G.prog/100,{n:18,c:['#ff865d','#ffcc66','#59e6bd','#87f5ee']});
 }else if(bite){
  label('물었다! 지금 눌러요',c,y+19,14,gold);
  rect(x,y+34,w,6,'#071e34');rect(x,y+34,w*G.biteT/1150,6,G.biteT>=760?gold:'#ff8772');
 }else if(caught&&G.catchInfo){
  const info=G.catchInfo;
  label((info.note===1?'수첩에 새로 들어왔어요!':info.note===2?'지금까지 낚은 것 중 가장 커요!':info.precise?'정밀 낚시  +15%':info.big?'대어 성공!':'낚시 성공!'),c,y+16,12,gold);
  label('+'+info.pts+'점   ·   '+G.combo+'연속'+(info.tBon?'   ·   +'+info.tBon/1000+'초':''),c,y+35,10,mint);
 }else{
  label(ph==='fly'?'던지는 중…':G.early>=2?'아직이에요, 기다려요':'공을 지켜보세요',c,y+17,12);
  label(G.early>=2?'공이 쏙 들어가면 눌러요':'지금! 신호가 뜨면 한 번 눌러요',c,y+35,G.early>=2?10.5:8.5,G.early>=2?gold:muted);
 }
 if(!btn){
  if(reel&&bar.x>=67){
   label('◀ 떼기',bar.x*.5,y+27,11,!G.hold?gold:white);
   label('누르기 ▶',vw-bar.x*.5,y+27,11,G.hold?gold:white);
  }
  return;
 }
 const caption=cast?'던지기':bite?'낚아채기!':caught?'다음 포인트':reel?(G.hold?'◀ 떼면 왼쪽':'누르면 오른쪽 ▶'):'기다리는 중';
 F.btn(g,btn.x,btn.y,btn.w,btn.h,{c:cast?'aqua':bite?'gold':caught?'green':reel?'blue':'off',dn:!!(reel&&G.hold),t:caption,sz:reel?13:16});
}
window.ARCFISH={link:h=>{H=h;},draw,ready:()=>!!(H&&window.ARCFX),clear:()=>{BG=null;SH.clear();}};
})();
