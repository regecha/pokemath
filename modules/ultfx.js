/* ===== 필살기 장면 =====
   거다이맥스 일제 공격 · 보스 전체 공격 · 단체 보스 레이드 필살기가 함께 쓰는 그림이에요.
   · 속성 18가지마다 '필드 전체를 덮치는 장면'이 하나씩 있어요 (불바다 · 큰 파도 · 덩굴 · 먹구름과 낙뢰 · …)
   · 몬스터가 가려지지 않게 속이 비치게 그리고, 화면을 하얗게 번쩍이거나 큰 글자를 띄우지 않아요
   · 그림판과 붓은 modules/sigfx2.js 것을 같이 써요 (window.PXG). sigfx2.js 다음에 불러요
   · 좌표는 모두 '도트 칸' 단위, 난수는 Math.random만 써요 (친구 대전의 씨앗 난수는 건드리지 않아요) */
(function(){
const G=window.PXG;
if(!G||typeof PXF==='undefined')return;
const F=PXF,P=F.P,PI=Math.PI,TAU=PI*2,sin=Math.sin,cos=Math.cos,sqrt=Math.sqrt,abs=Math.abs,min=Math.min,max=Math.max,floor=Math.floor,ceil=Math.ceil,round=Math.round,pow=Math.pow,hypot=Math.hypot,atan2=Math.atan2;
const {play,C,mixC,ramp,q,eo,eo3,ei,eio,bk,hump,r1,cl,lerp,pset,hspan,disc,ell,ln,tap,caps,poly,bl,ellA,mkS,spr,ball,beam,flame,puff,foam,splash,sparks,bits,rock,jagp,crack,boom,blast,slash,gather,hal,bloom,thin,FIST,K_RCK,R_FIR,R_SMK,R_DST,R_FOM}=G;
const sm=k=>k*k*(3-2*k);
/* 투명한 정도까지 정하는 색과 색띠 */
const CA=(h,a)=>((C(h)&0xffffff)|((a*255|0)<<24))>>>0;
const rampA=(cols,th)=>{const o=new Uint32Array(256),n=cols.length;for(let i=0;i<256;i++){let j;if(th){j=0;while(j<th.length&&i>=th[j])j++;j=min(n-1,j);}else j=min(n-1,i*n>>8);const c=cols[j];o[i]=!c?0:typeof c==='string'?C(c):CA(c[0],c[1]);}return o;};
const WHT=C('#ffffff');

/* ---------- 속성 색 : c 밝은 빛 · m 가운데 · d 그늘 · v 화면이 가라앉는 색 ---------- */
const TH=[{c:'#fff3d0',m:'#ffcf6a',d:'#a8762a',v:'#1a1208'},{c:'#ffd873',m:'#ff8a2a',d:'#b3200f',v:'#1c0806'},{c:'#c6f0ff',m:'#4db8ff',d:'#1246ae',v:'#04122e'},{c:'#d8f59a',m:'#6fc04a',d:'#23602a',v:'#07180a'},{c:'#fff6b0',m:'#ffd83a',d:'#a87a00',v:'#0c0e22'},{c:'#ecfbff',m:'#8adcf6',d:'#3a86c8',v:'#08182a'},{c:'#ffe0b0',m:'#ff8a4a',d:'#9a2c16',v:'#1c0a08'},{c:'#eec6ff',m:'#b45ce8',d:'#5a1a92',v:'#140622'},{c:'#f4dca0',m:'#cf9a52',d:'#6b4526',v:'#170e06'},
 {c:'#ffffff',m:'#b8dcf8',d:'#5f8ac8',v:'#0a1424'},{c:'#ffd6f2',m:'#ff7ac8',d:'#7a3ad0',v:'#180a26'},{c:'#f2ffb0',m:'#b8e04a',d:'#5a7a1a',v:'#0e1606'},{c:'#ecd8b4',m:'#b8946a',d:'#5c4630',v:'#120d08'},{c:'#d8ccff',m:'#8a6af0',d:'#3a2488',v:'#0a0620'},{c:'#dcd0ff',m:'#8a7cff',d:'#3a2ac0',v:'#0a0826'},{c:'#f0b8ff',m:'#b04ad8',d:'#3a1650',v:'#08040e'},{c:'#ffffff',m:'#b4c8dc',d:'#53687f',v:'#0c1218'},{c:'#fff0fa',m:'#ff9ad2',d:'#c04a98',v:'#1c0a18'}];

/* ---------- 자리 재기 : 공격하는 쪽(src)과 맞는 줄(tg) ---------- */
const box=(r,S)=>({x:(r.left+r.width/2)/S,y:(r.top+r.height/2)/S,w:r.width/S,h:r.height/S,b:(r.top+r.height*.93)/S,t:r.top/S});
function geo(srcR,tgR,o){o=o||{};const S=F.S(),W=ceil(VW()/S),H=ceil(VH()/S),src=box(srcR,S),tg=tgR.map(r=>box(r,S));
 const mn=min(W,H),ah=tg.reduce((a,u)=>a+u.h,0)/max(1,tg.length),U=cl(max(ah*.92,mn*(o.minU||.15)),14,64);
 let x0=min(...tg.map(u=>u.x-u.w/2))-U*.45,x1=max(...tg.map(u=>u.x+u.w/2))+U*.45;const mw=U*(o.minW||3.4);if(x1-x0<mw){const c=(x0+x1)/2;x0=c-mw/2;x1=c+mw/2;}
 /* 맞는 줄이 두 줄이면(4인 보스전) 줄마다 따로 바닥을 잡아요 */
 const srt=tg.slice().sort((a,b)=>a.b-b.b),rows=[];for(const u of srt){const r=rows[rows.length-1];if(r&&u.b-r.b0<U*.8){r.tg.push(u);r.b=max(r.b,u.b);}else rows.push({b0:u.b,b:u.b,tg:[u]});}
 for(const r of rows)for(const u of r.tg)u.row=r;
 const yb=rows.length?rows[rows.length-1].b:H*.8,yt=min(...tg.map(u=>u.t));
 src.r=cl(max(src.w,src.h)*.5,10,U*1.6);
 const xi=cl(src.x,x0+(x1-x0)*.3,x1-(x1-x0)*.3),g={S,W,H,U,src,tg,rows,x0,x1,xc:(x0+x1)/2,xi,half:max(xi-x0,x1-xi,8),yb,yt,up:src.y>yb-U*.5,sd:Math.random()*900|0};
 /* 기술이 나가는 자리: 몸 가운데에서 맞는 쪽으로 조금 */
 g.mx=src.x;g.my=src.y+(g.up?-1:1)*src.h*.16;return g;}
/* 가운데에서 양쪽으로 번져 나갈 때 x까지 닿는 시각 */
const arr=(g,x,T)=>abs(x-g.xi)/g.half*T;
/* 거다이맥스의 가운데 한 방 뒤: 기술이 닿은 자리(u)에서 양옆으로 번지는 장면용 자리표(m=1). 맞는 건 나머지 상대(ot)뿐이에요. 장면마다 s0 = 닿은 순간으로 칠 장면 속 시각 */
const sideGeo=(g,u,ot)=>{const s=Object.create(g);s.m=1;s.tg=ot;s.xi=s.mx=u.x;s.my=u.y;s.half=max(u.x-g.x0,g.x1-u.x,8);s.rows=g.rows.map(r=>({b0:r.b0,b:r.b,tg:r.tg.filter(v=>v!==u)}));return s;};
/* 맞는 순서: 보통은 왼쪽부터, 가운데 한 방 뒤에는 가까운 쪽부터 */
const ord=(g,u)=>g.tg.slice().sort(g.m?(a,b)=>abs(a.x-g.xi)-abs(b.x-g.xi):(a,b)=>a.x-b.x).indexOf(u);

/* ---------- 작은 그림 ---------- */
const LF1=mkS(['..ddd..','.dmmld.','dmmllhd','.dmmld.','..ddd..'],{d:'#24552a',m:'#4b8e3e',l:'#8bc255',h:'#d0ea96'}),LF2=mkS(['dd...','dmld.','.dmld','..dmd','...dd'],{d:'#24552a',m:'#569a44',l:'#a8d368'}),
 FLW=mkS(['.p.p.','ppypp','.yyy.','ppypp','.p.p.'],{p:'#ffd0ea',y:'#ffe27a'}),
 BF=[['a.b.a','aabaa','.aba.','a...a'],['.....','.aba.','.aba.','.a.a.'],['..b..','..b..','..a..','.....']],
 STR=['...a...','...a...','.bbabb.','aabbbaa','.abbba.','.bb.bb.','.b...b.'],
 COIN=[['.ooo.','ollyo','olyyo','oyydo','.ooo.'],['.oo.','olyo','olyo','oydo','.oo.'],['oo','ly','ly','yd','oo'],['.oo.','olyo','olyo','oydo','.oo.']];
const HRT=mkS(['.oo.oo.','ollommo','olmmmmo','.ommmo.','..omo..','...o...'],{o:'#c0508c',m:'#ff9ac8',l:'#fff0f8'}),PET=mkS(['.aa.','abba','.ab.'],{a:'#ffc2e0',b:'#ffeaf5'}),SNW=mkS(['..a..','.a.a.','a.b.a','.a.a.','..a..'],{a:'#c8f0ff',b:'#ffffff'});
const mkBF=(a,b)=>BF.map(r=>mkS(r,{a,b})),BFS=[mkBF('#ffe27a','#7a5a1a'),mkBF('#c4f06a','#4a6a1a'),mkBF('#9ae8ff','#2a6a8a'),mkBF('#fff6c8','#8a7a4a')],mkSt=(a,b)=>mkS(STR,{a,b}),STS=[mkSt('#ffffff','#ffe88a'),mkSt('#ffffff','#ffb8e0'),mkSt('#ffffff','#b8e4ff')],CNS=COIN.map(r=>mkS(r,{o:'#8a5a10',l:'#fff6b8',y:'#ffd23a',d:'#d89a1a'}));

/* 부드럽게 이어지는 색띠 (그늘 → 밝은 곳) */
const softRamp=cs=>{const v=cs.map(C),n=v.length-1,o=new Uint32Array(256);for(let i=0;i<256;i++){const f=i/255*n,a=min(n-1,floor(f));o[i]=mixC(v[a],v[a+1],f-a);}return o;};
/* ---------- 은은한 안개 (거다이맥스 공격에만 써요) ----------
   전투 중 구름과 같은 덩이 그림(puffs)을 그대로 비치게 얹어요. 테두리가 없고 가장자리가 스르르 사라져요 */
function mist(x,y,rx,ry,v,a,rp){if(a<.03||rx<2||ry<1.5)return;const T=puffs()[v&7],pa=T.a,ps=T.s,D=G.D,W=G.W,H=G.H,iu=PFW/(rx*2),iv=PFH/(ry*2),fl=v&8;for(let j=max(0,ceil(y-ry)),y1=min(H-1,floor(y+ry)),x1=min(W-1,floor(x+rx));j<=y1;j++){const q0=min(PFH-1,max(0,(j-y+ry)*iv|0))*PFW;for(let i=max(0,ceil(x-rx));i<=x1;i++){let u=min(PFW-1,max(0,(i-x+rx)*iu|0));if(fl)u=PFW-1-u;const d=pa[q0+u];if(d<.04)continue;bl(j*W+i,rp[ps[q0+u]*255|0]|0xff000000,a*(d>1?1:d));}}}
/* 색과 투명도가 함께 부드럽게 이어지는 색띠: [[색,투명도],…] 바깥 → 속 */
const softA=l=>{const n=l.length-1,o=new Uint32Array(256);for(let i=1;i<256;i++){const f=i/255*n,a=min(n-1,floor(f)),k=f-a,c=mixC(C(l[a][0]),C(l[a+1][0]),k),al=l[a][1]+(l[a+1][1]-l[a][1])*k;o[i]=al<.05?0:((c&0xffffff)|((al*255|0)<<24))>>>0;}return o;};
const M_DST=softRamp(['#8a7450','#c0a878','#e4d4ae','#fff9ea']),M_AIR=softRamp(['#7f9cc0','#b4cfe8','#e2f0fc','#ffffff']),M_ICE=softRamp(['#8cc4e6','#bfe6f8','#e8f8ff','#ffffff']),M_GH=softRamp(['#20124e','#46308e','#7c62d0','#c4b4ff']),M_DK=softRamp(['#1a0a34','#40207c','#7a46c8','#c698f6']),M_ET=softRamp(['#6a1040','#c0326c','#ff7a9c','#ffe2e8']),M_DR=softRamp(['#2a1a6e','#5c44c0','#9c88f4','#ece6ff']),
 R_FIRES=softA([['#ff5a1c',0],['#ff6e22',.3],['#ff8a2c',.62],['#ffa83c',.84],['#ffcc62',.94],['#ffeaa6',1],['#fff8dc',1]]),R_FIRES2=softA([['#f04a18',0],['#fa6420',.18],['#ff7e2a',.36],['#ff9c3a',.5],['#ffbe5a',.6]]),R_DKS=softA([['#c88cff',0],['#a45cf0',.26],['#7436c4',.46],['#4a2090',.6],['#2c1262',.72]]);
/* 땅을 타고 양옆으로 번지는 은은한 먼지 */
const mistRun=(g,yb,t,T,rp,n,sz,a)=>{const w=g.U*(sz||.34);for(let i=0;i<n;i++){const u=(i+.5)/n,x=lerp(g.x0,g.x1,u)+(r1(i+g.sd)-.5)*g.U*.4,k=(t-arr(g,x,T))/(620+260*r1(i*3+g.sd));if(k<=0||k>=1)continue;const R=w*(1.1+1.3*eo(k))*(.75+.5*r1(i*7+g.sd));mist(x+(x>g.xi?1:-1)*w*k*1.2,yb-R*.36-w*.5*k,R*1.5,R*.8,i*3+g.sd,(a||.62)*min(1,k*7)*pow(1-k,1.2),rp);}};
/* 은은한 폭발: 빛이 한 번 부풀고, 색 안개가 둥글게 퍼지며 사라져요 */
const softBlast=(x,y,r,k,sd,rp,gl)=>{if(k<=0||k>=1)return;if(k<.3)bloom(x,y,r*(1+k*1.6),gl,.55*(1-k/.3));const e=eo(k);for(let i=0;i<5;i++){const a=(i+r1(sd+i))/5*TAU,d=r*(.12+.62*e),R=r*(.62+.5*e)*(.8+.4*r1(sd+i*3));mist(x+cos(a)*d*1.15,y+sin(a)*d*.7-r*.4*e,R*1.25,R*.85,i*3+sd,.72*pow(1-k,1.25),rp);}};
/* 상대 줄에 피어오르는 낮은 안개: 가운데에서 양옆으로 번졌다가 스르르 걷혀요 */
const mistBand=(g,yb,t,T,o)=>{const U=g.U,n=max(5,round((g.x1-g.x0)/(U*.42))),a0=1-sm(q(t,o.end,520));if(a0<=0)return;for(let l=0;l<2;l++)for(let i=0;i<n;i++){const z=i*5+l*37+g.sd,x=lerp(g.x0,g.x1,(i+.5+(r1(z)-.5)*.6)/n),h=t-T-arr(g,x,o.run||320);if(h<=0)continue;const k=eo(min(1,h/300)),fl=sin(t*.0022*(l?1:-1)+z),R=U*(l?.42:.6)*(.8+.5*r1(z+1));mist(x+fl*U*.09,yb-R*(l?.32:.62)-U*(l?.02:.16)*k-U*.05*sin(t*.003+z*2),R*1.55,R*(l?.72:.95),z,(l?.62:.44)*o.a*k*a0*(.85+.15*fl),o.rp);}};

/* ---------- 바닥에서 솟는 재질 ---------- */
const R_FIRE=rampA(['',['#8a1f12',.5],['#c9381a',.78],['#f0662a',.9],'#ff9a34','#ffc552','#ffe48e','#fff6d0'],[16,48,84,122,162,200,236]),R_RAG=rampA(['',['#6a1014',.34],['#a8201c',.5],['#e2402a',.62],['#ff7a3a',.7],['#ffb860',.78],['#ffeab0',.86]],[18,54,98,142,188,228]),R_FIRE2=rampA(['',['#5e1410',.45],['#942416',.62],['#c9441c',.74],['#ee7a2c',.82],['#ffb04a',.86]],[20,64,112,160,208]);
/* 불바다: x마다 불 높이 hf(x), 바닥 yf(x) */
function fireWall(x0,x1,yf,hf,t,rp,sd,sp,wx){const D=G.D,W=G.W,H=G.H,A=G.N16,B=G.N8;sp=sp||.085;x0=max(0,ceil(x0));x1=min(W-1,floor(x1));const u1=t*sp,u2=t*sp*2.1;
 for(let x=x0;x<=x1;x++){let h=hf(x);if(h<2)continue;h*=.62+.6*B[((t*.018)&127)<<7|((x*(wx||3)+sd)&127)]/255;const yb=round(yf(x)+B[(17<<7)|((x*2+sd)&127)]/255*3),lo=-min(4,h*.12|0);
  for(let j=lo;j<=h;j++){const y=yb-j;if(y<0)break;if(y>=H)continue;const v=j<0?-j/(-lo+1)*.8:j/h,n=A[((j*.8-u1)&127)<<7|((x*1.3+sd)&127)],m=B[((j*1.7-u2)&127)<<7|((x*2.4+sd*3)&127)],w=225*(1.02-v*(j<0?.7:1.02))+((n*.62+m*.38)-128)*(.7+v*.95);if(w<=0)continue;const c=rp[w>255?255:w|0];if(c)D[y*W+x]=c;}}}
/* 물 색: 물거품 → 얕은 물 → 깊은 물 */
const W_C=['#ffffff','#e2f7ff','#aee6ff','#74cbfa','#46aaf0','#2b88de','#1c69c6','#14509f'].map((h,i)=>CA(h,[.96,.93,.88,.82,.78,.78,.8,.84][i]));
/* 밀려오는 큰 파도(옆모습): xc 마루 · Hm 높이. 앞쪽은 물마루가 둥글게 말려 내려오고, 뒤쪽은 완만하게 낮아져요 */
function wave(xc,yb,Hm,t,sd,o){const D=G.D,W=G.W,H=G.H,N=G.N8,M=G.N16;o=o||{};const dk=o.dk||0,al=o.a||1,LL=.72,FL=.6,BL=2.4,TL=1.5;yb=round(yb);if(Hm<4)return;const ax=o.ax,fx=o.s<0?round(ax*2):0; /* ax: 이 자리 뒤쪽은 안 그려요 · s=-1: 왼쪽으로 가는 파도 */
 for(let x=max(ax==null?0:ceil(ax),ceil(xc-Hm*(BL+TL))),xe=min(ax==null?W-1:ax+W,floor(xc+Hm*LL));x<=xe;x++){const X=fx?fx-x:x;if(X<0||X>=W)continue;const u=(x-xc)/Hm,d=xc-x;let top,un=-1,fa=0;
  if(u<=0){const b=-u;top=b<BL?.1+.9*pow(.5+.5*cos(PI*b/BL),.85):.1*(1-(b-BL)/TL);}
  else{const z=u/LL;top=1-.6*pow(z,2.3);un=top-(.27*(1-z)+.05);fa=u<FL?.82*pow(1-u/FL,2.1):0;if(fa>=un)un=-1;}
  top=top*Hm+sin(x*.17-t*.009+sd)*.9+sin(x*.41+t*.013)*.5;if(top<1)continue;const yb_=o.s?yb+round(sin(x*.21-t*.006)*1.1+N[(21<<7)|((x*3+sd)&127)]/255*2.2):yb,U1=un*Hm,F1=fa*Hm,foam=1.2+Hm*(u>-.5?.1:.05)*N[((t*.025)&127)<<7|((x*2.2+sd)&127)]/255*(u>.2?1.8:1);
  for(let j=0;j<=top;j++){const y=yb_-j;if(y<0)break;if(y>=H)continue;const i=y*W+X,s=top-j;let c;
   if(un>0&&j>F1&&j<U1){if(u>.5)continue;const n=N[((j*.6)&127)<<7|((x*2+t*.05)&127)];bl(i,W_C[n>170?5:7]|0xff000000,.5*(1-u*2));continue;} // 말린 물결 안쪽 그늘
   if(s<foam)c=N[((j*1.3)&127)<<7|((x*1.7+sd)&127)]>96?0:1;
   else if(un>0&&j>=U1){const n=N[((s*2)&127)<<7|((x*.8-t*.03)&127)];c=u>LL*.62?(n>90?0:1):s<foam+2?2:n>180?1:3;}
   else{const fl=N[((s*1.9)&127)<<7|((d*.42+t*.045+sd)&127)],net=abs(M[((s*1.6+t*.01)&127)<<7|((d*.8+t*.03+sd)&127)]-128),q1=s/Hm;c=2.6+q1*4.6+(fl-128)/128*1.05;if(net<7&&q1<.5&&u<.1)c=1.4;c=cl(c|0,1,7);if(j<2&&fl>120)c=1;}
   const px=W_C[min(7,c+dk)];if(al<1)bl(i,px|0xff000000,al*.8);else D[i]=px;}}}

/* ---------- 속성 18가지 장면 ----------
   dur 길이(ms) · hit 맞는 시각 · draw(g,t) 그리기. t=0이 힘이 터져 나온 순간이에요 */
const SC=[];
/* 바닥 줄마다 한 번씩 */
const each=(g,f)=>{g.rows.forEach((r,i)=>f(r.b+1,i,r));};
/* 양쪽으로 번지는 흙먼지·연기 */
const R_DSA=rampA([['#7a6644',.62],['#a08a5e',.68],['#c4ab7c',.72],['#dfcca2',.76],['#f2e6c8',.8],['#fffaf0',.84]]);
const dustRun=(g,yb,t,T,rp,n,sz)=>{if(g.gm)return mistRun(g,yb,t,T,M_DST,n,sz);const w=g.U*(sz||.34);for(let i=0;i<n;i++){const u=(i+.5)/n,x=lerp(g.x0,g.x1,u)+(r1(i+g.sd)-.5)*g.U*.4,k=(t-arr(g,x,T))/(520+260*r1(i*3+g.sd));puff(x+sin(k*3+i)*2,yb-w*(.2+.9*k),w*(.6+.7*r1(i*7+g.sd)),k,rp,i*3+g.sd,{nz:G.N8});}};

/* 0 노말: 충격파가 땅을 훑고 지나가요 */
SC[0]={s0:150,dur:()=>1450,hit:(g,u)=>150+arr(g,u.x,330),draw(g,t){const U=g.U;
 // 몸에서 뻗어 나가는 숨결 물결 세 겹
 if(!g.m)for(let i=0;i<3;i++){const k=q(t,i*70,330);if(k<=0||k>=1)continue;const x=lerp(g.mx,g.xi,eo(k)),y=lerp(g.my,g.yb-U*.4,eo(k)),r=U*(.35+1.1*k),a=atan2(g.yb-U*.4-g.my,g.xi-g.mx),pts=[];for(let j=0;j<=14;j++){const an=a+(j/14-.5)*2.1;pts.push([x+cos(an)*r-cos(a)*r*.6,y+sin(an)*r-sin(a)*r*.6]);}for(let j=0;j<14;j++){const w=sin((j+.5)/14*PI);tap(pts[j][0],pts[j][1],pts[j+1][0],pts[j+1][1],.4+w*1.1*(1-k*.5),.4+w*1.1*(1-k*.5),CA(i?'#ffe9b0':'#ffffff',.85*(1-k)*w+.05));}}
 each(g,(yb,ri)=>{const T0=150;
  // 양쪽으로 달리는 빛의 앞면
  for(const s of[-1,1]){const k=q(t,T0,360);if(k<=0||k>=1)continue;const x=g.xi+s*(s<0?g.xi-g.x0:g.x1-g.xi)*k;for(let j=0;j<U*1.25;j++){const v=j/(U*1.25),X=x-s*(v*v*U*.34),n=G.N8[((j*3)&127)<<7|((t*.2)&127)];const w=(1-v)*3+n/110;for(let i=0;i<w;i++){const xx=round(X-s*i),yy=round(yb-j);if(xx>=0&&xx<G.W&&yy>=0&&yy<G.H)bl(yy*G.W+xx,i<1.2?WHT:C('#ffe0a0'),(1-v)*(1-i/w)*.85);}}hal(x,yb-U*.4,U*.8,'#ffe0a0',.35*(1-k));}
  dustRun(g,yb,t-T0,330,R_DSA,thin()?9:16,.36);});
 for(let i=0;i<g.tg.length;i++){const u=g.tg[i],h=t-SC[0].hit(g,u);if(h<0)continue;boom(u.x,u.y,g.U*.62*eo3(q(h,0,120))*(1-q(h,130,120)),9,i*3+g.sd,[C('#ffb84a'),C('#ffe79a'),WHT],{lo:.5});sparks(u.x,u.y,16,h,{sd:i*9+g.sd,sp:U*5.5,g:U*6,life:560,cols:[WHT,C('#ffe9a8'),C('#e8b45a')],w:.9});}}};

/* 1 불꽃: 불덩이가 날아가 터지고, 불길이 양옆으로 번지며 솟아올라요 */
SC[1]={s0:250,dur:()=>1800,hit:(g,u)=>270+arr(g,u.x,360),draw(g,t){const U=g.U,T0=250;
 if(!g.m&&t<T0+30){const at=v=>{const k=cl(v,0,1),e=k*k*.45+k*.55;return[lerp(g.mx,g.xi,e),lerp(g.my,g.yb-U*.4,e)-sin(k*PI)*U*.25];};
  for(let j=7;j>=0;j--){const a=at(t/T0-j*.045);if(t/T0-j*.045<=0)continue;ball(a[0]+(r1(j+floor(t/40))-.5)*2,a[1],U*(.3-j*.026),j?R_FIRE:R_FIR,{spin:t*.5+j*20,flow:t*.09,fr:.3,amp:92,nz:G.N8});}const a=at(t/T0);hal(a[0],a[1],U*1.2,'#ff8a2a',.55);bloom(a[0],a[1],U*.5,'#ffd890',.5);}
 each(g,(yb,ri)=>{const amp=x=>{const z=t-T0-arr(g,x,360);return z<=0?0:eo(min(1,z/170))*(1-sm(cl((z-430)/620,0,1)));},ed=x=>min(1,(x-g.x0+U*.3)/(U*.6),(g.x1+U*.3-x)/(U*.6)),yf=x=>yb-pow((x-g.xc)/(g.half+1),2)*U*.12;
  const gl=amp(g.xi);if(gl>0)hal(g.xc,yb-U*.5,g.half*1.25,'#ff7a22',.3*gl);
  fireWall(g.x0-U*.3,g.x1+U*.3,x=>yf(x)-U*.14,x=>U*1.42*amp(x)*max(0,ed(x)),t,g.gm?R_FIRES2:R_FIRE2,g.sd,.075);
  fireWall(g.x0-U*.3,g.x1+U*.3,yf,x=>U*(g.gm?1.02:.92)*amp(x)*max(0,ed(x)),t,g.gm?R_FIRES:R_FIRE,g.sd+41,.1);
  bits(g.xc,yb-U*.3,thin()?18:34,t-T0-60,{sd:g.sd,rx:g.half,ry:U*.3,a0:-PI/2,aw:.9,sp:U*1.5,g:-U*.6,life:1300,dr:.7,sway:5},(X,Y,ro,i,k)=>{pset(X,Y,k<.35?C('#fff0b0'):k<.7?C('#ffa040'):CA('#d84a1c',.8));if(i%4===0&&k<.6)pset(X+1,Y,C('#ffb852'));});});
 if(!g.m&&t>=T0){blast(g.xi,g.yb-U*.45,U*.62,q(t,T0,560),g.sd,R_FIR,null);if(t<T0+110)bloom(g.xi,g.yb-U*.45,U*1.1,'#ffe0a0',.5*(1-(t-T0)/110));}}};

/* 2 물: 큰 파도가 필드를 가로질러 덮쳐요 */
/* 가운데에 꽂힌 물줄기에서 양옆으로 갈라져 밀려가는 파도 */
function splitWave(g,t){const U=g.U,Hm=min(U*1.4,g.yb-3),gr=eo(q(t,0,240)),dn=1-sm(q(t,820,520)),d=U*.2+(g.half+U*1.3)*t/820;if(dn<=0)return;
 each(g,(yb,ri)=>{for(const s of[-1,1]){const at=v=>g.xi+s*(d+v);hal(at(-U*.4),yb-Hm*.5,U*1.6,'#4db8ff',.24*dn);
  wave(g.xi+d-U*1.1,yb-U*.08,Hm*.66*gr*dn,t+300,g.sd+60,{dk:1,a:.8,ax:g.xi,s});wave(g.xi+d,yb+1,Hm*gr*dn,t,g.sd+(s<0?31:0),{ax:g.xi,s});
  for(let i=0;i<(thin()?3:6);i++){const p=((t+i*61)%380)/380,z=floor((t+i*61)/380)*7+i,v=U*(.55+.5*r1(z))+p*U*.25;ellA(at(v),yb-U*.05*p,U*(.07+.1*r1(z+3))*(1+p),U*.06*(1-p)+.6,WHT,.75*(1-p)*dn);}
  for(let i=0;i<(thin()?10:20);i++){const c=(t+i*47)/460,p=c%1,z=floor(c)*7+i,st=r1(z),X=at(U*(1.05*st-.15)+p*U*(.35+.7*r1(z+1))),Y=yb-Hm*gr*dn*(1-.5*st*st)-U*.5*r1(z+3)*(p*2.2-p*p*3.4);if(Y>yb)continue;pset(X,Y,p<.5?WHT:C('#c6efff'));if(i%4===0)pset(X,Y+1,C('#e4f8ff'));}}});}
SC[2]={dur:g=>g.m?1400:1900,xf:(g,t)=>lerp(g.x0-g.U*1.3,g.x1+g.U*4.4,t/1500),hit:(g,u)=>g.m?max(60,820*(abs(u.x-g.xi)-g.U*.6)/(g.half+g.U*1.3)):1500*(u.x-g.U*.55-g.x0+g.U*1.3)/(g.x1-g.x0+g.U*5.7),draw(g,t){const U=g.U,Hm=min(U*1.5,g.yb-3);
 if(g.m)splitWave(g,t);else each(g,(yb,ri)=>{const xf=SC[2].xf(g,t)-ri*U*.5,gr=eo(q(t,0,300)),dn=1-sm(q(t,1420,440));if(dn<=0)return;hal(xf-U*.4,yb-Hm*.5,U*1.7,'#4db8ff',.26*dn);
  wave(xf-U*1.5,yb-U*.08,Hm*.7*gr*dn,t+300,g.sd+60,{dk:1,a:.8});wave(xf,yb+1,Hm*gr*dn,t,g.sd);
  // 앞에서 부서지는 물거품, 마루에서 흩날리는 물방울
  for(let i=0;i<(thin()?5:9);i++){const p=((t+i*61)%380)/380,z=floor((t+i*61)/380)*7+i,x=xf+U*(.55+.5*r1(z))+p*U*.25;if(x>g.x1+U)continue;ellA(x,yb-U*.05*p,U*(.07+.1*r1(z+3))*(1+p),U*.06*(1-p)+.6,WHT,.75*(1-p));}
  for(let i=0;i<(thin()?18:34);i++){const c=(t+i*47)/460,p=c%1,z=floor(c)*7+i,st=r1(z),X=xf+U*(1.05*st-.15)+p*U*(.35+.7*r1(z+1)),Y=yb-Hm*gr*dn*(1-.5*st*st)-U*.5*r1(z+3)*(p*2.2-p*p*3.4);if(Y>yb)continue;pset(X,Y,p<.5?WHT:C('#c6efff'));if(i%4===0)pset(X,Y+1,C('#e4f8ff'));}});
 for(let i=0;i<g.tg.length;i++){const u=g.tg[i],h=t-SC[2].hit(g,u);if(h>=0)sparks(u.x,u.b-U*.35,26,h,{sd:i*7+g.sd,sp:U*5.4,g:U*9,a0:-PI/2,aw:2.5,life:760,ln:34,cols:[WHT,C('#d4f3ff'),C('#74cbfa')],w:1.15});}}};

/* 3 풀: 굵은 덩굴이 땅을 타고 달려와 솟구쳐 휘감고, 잎이 흩날려요 */
const V_D=C('#1d3f22'),V_N=C('#2f6e33'),V_M=C('#47873c'),V_L=C('#86b84e'),V_H=C('#c4e08a');
/* 채찍 덩굴: 밑동 (x,yb)에서 휘어 올라 끝점 (tx,ty)까지. w 굵기 · k 자란 정도 */
function vine(x,yb,cx,cy,tx,ty,w,k,sd,wob,bx,by){const n=18,p=[],m=max(2,round(n*k));for(let i=0;i<=n;i++){const u=i/n,a=1-u,c1x=bx==null?x+(cx-x)*.35:bx,c1y=by==null?lerp(yb,cy,.8):by;let X=a*a*a*x+3*a*a*u*c1x+3*a*u*u*cx+u*u*u*tx,Y=a*a*a*yb+3*a*a*u*c1y+3*a*u*u*cy+u*u*u*ty;X+=sin(u*8+sd+wob)*w*.55*u;p.push([X,Y]);}
 const wd=i=>max(.45,w*(1.05-.85*pow(i/n,.9)));for(let i=1;i<=m;i++)tap(p[i-1][0],p[i-1][1],p[i][0],p[i][1],wd(i-1)+.95,wd(i)+.95,V_D);for(let i=1;i<=m;i++)tap(p[i-1][0],p[i-1][1],p[i][0],p[i][1],wd(i-1),wd(i),(i+sd)%5<1?V_N:V_M);for(let i=1;i<=m;i++)if(wd(i)>.8)tap(p[i-1][0]-wd(i)*.45,p[i-1][1]-.3,p[i][0]-wd(i)*.45,p[i][1]-.3,.35,.35,i%4?V_L:V_H);
 for(let i=2;i<m;i+=2){const s=(i>>1)&1?1:-1,an=atan2(p[i][1]-p[i-1][1],p[i][0]-p[i-1][0]);if(r1(i+sd)<.28){tap(p[i][0],p[i][1],p[i][0]-sin(an)*s*(wd(i)+2.2),p[i][1]+cos(an)*s*(wd(i)+2.2),.8,.2,V_D);continue;}spr(i%4?LF2:LF1,p[i][0]-sin(an)*s*(wd(i)+2.4),p[i][1]+cos(an)*s*(wd(i)+2.4),{rot:an+s*.9,sc:.8+.35*r1(i*3+sd)});}return p[m];}
SC[3]={s0:110,dur:()=>1800,hit:(g,u)=>430+ord(g,u)*min(120,440/g.tg.length),draw(g,t){const U=g.U,T0=110;
 // 몸에서 바닥으로 뻗는 덩굴
 if(!g.m){const k=eo(q(t,0,190)),o=1-sm(q(t,360,260));if(o>0)vine(g.mx,g.my,lerp(g.mx,g.xi,.5)+U*.3,lerp(g.my,g.yb,.6),g.xi,g.yb,1.9*o,k,g.sd,0);}
 each(g,(yb,ri,row)=>{const back=sm(q(t,1240,460)),fr=q(t,T0,330);
  // 땅을 타고 번지는 뿌리와 작은 꽃
  for(const s of[-1,1]){const L=(s<0?g.xi-g.x0:g.x1-g.xi)*fr;for(let d=0;d<L;d++){const x=g.xi+s*d,y=yb+.5-1.3*abs(sin(d*.19+g.sd));if(back&&r1(d*3+g.sd)<back*1.2)continue;pset(x,y+1,V_D);pset(x,y,d%7<4?V_M:V_N);if(d%9===2)pset(x,y-1,V_L);if(d%13===5)spr(d%26===5?LF1:LF2,x,y-1.6,{rot:-1.2+s*.5,sc:.75*(1-back)});if(d%23===9&&t>T0+260)spr(FLW,x,y-2.2,{sc:min(1,q(t,T0+260+d*3,160))*(1-back)});}}
  // 하늘로 솟았다가 내려치는 덩굴 채찍
  row.tg.forEach((u,i)=>{const h0=SC[3].hit(g,u);for(let j=0;j<2;j++){const z=i*3+j+g.sd,s=j?1:-1,T=h0+j*170,up=eo(q(t,T-300,220)),ls=ei(q(t,T-85,85)),rc=sm(q(t,T+110,330)),bx=u.x+s*U*(.62+.16*r1(z)),o=1-sm(q(t,T+260,300));if(up<=.03||o<=.02)continue;
    const rx=bx-s*U*(.1+.2*r1(z+1)),ry=yb-U*(1.55+.35*r1(z+2)),lx=u.x-s*U*.1,ly=u.y-U*.05,tx=lerp(lerp(rx,lx,ls),rx,rc*.55),ty=lerp(lerp(ry,ly,ls),ry,rc*.45),cx=bx-s*U*(.02-.26*(1-ls)+.1*r1(z+4)),cy=yb-U*(1.42+.5*ls*(1-rc)+.2*r1(z+5));vine(bx,yb+1,cx,cy,tx,ty,U*.052*o+.25,up*o,z,sin(t*.008+z)*1.4,bx+s*U*(.42+.2*r1(z+6)),yb-U*(.5+.3*r1(z+7)));
    const h=t-T;if(h>=0&&h<150)boom(u.x-s*U*.06,u.y,U*.3*eo3(q(h,0,70))*(1-q(h,80,70)),7,z,[C('#7ccf4e'),C('#e6f8b0'),WHT],{lo:.42});if(h>=0)bits(u.x,u.y,8,h,{sd:z*5,sp:U*3.4,g:U*3,life:820,dr:2,a0:-PI/2,aw:4,sway:4},(X,Y,ro,n,k)=>spr(n&1?LF1:LF2,X,Y,{rot:ro,sc:.95,er:q(k,.7,.3)}));}});});
 bits(g.xc,g.yb-U*.6,thin()?12:22,t-T0-140,{sd:g.sd,rx:g.half,ry:U*.5,a0:-PI/2,aw:2.6,sp:U*2,g:U*1.7,life:1450,dr:1.4,sway:8,sp2:8},(X,Y,ro,i,k)=>spr(i%3?LF2:LF1,X,Y,{rot:ro,sc:.95,er:q(k,.7,.3)}));}};

/* 4 전기: 먹구름이 몰려와 벼락이 차례로 떨어져요 */
const mixRamp=(a,b,f)=>{const o=new Uint32Array(256);for(let i=0;i<256;i++)o[i]=mixC(a[i],b[i],f);return o;},
 R_STO=[['#6c7a98','#94a2be','#c2ccde','#eef2f8'],['#4a5676','#6a789a','#98a5c0','#ccd5e4'],['#343f5e','#4d5a7e','#727f9f','#a2aec6']].map(c=>{const a=softRamp(c),b=softRamp(['#b9b2c4','#e6dfe2','#fff6d8','#fffdf2']);return[0,.3,.62,1].map(f=>mixRamp(a,b,f));});
/* 비구름: 덩이 구름을 세 겹으로 겹쳐요 (위는 밝고 성기게, 아래는 어둡고 납작하게). 양옆에서 몰려오고, 번개가 치는 자리는 속에서부터 밝아져요. 테두리가 없고 가장자리는 스르르 사라져요 */
function storm(x0,x1,yc,th,t,k,lit,sd){if(k<=.02)return;const xm=(x0+x1)/2,hw=(x1-x0)/2;for(let l=thin()?1:0;l<3;l++){const n=max(5,round((x1-x0)/(th*[1.02,.86,.8][l]))),y=yc+th*[-.5,-.04,.36][l],r=th*[.92,.86,.6][l];for(let i=0;i<n;i++){const z=i*5+l*37+sd,u=(i+.5+(r1(z)-.5)*.7)/n*2-1,e=1-pow(abs(u),2.6),sz=(.5+.5*e)*(.82+.36*r1(z+1)),x=xm+u*hw*(1+.34*(1-k))+sin(t*.0013+z)*th*.14+t*.006*(l-1),yy=y+sin(t*.0019+z*2)*th*.05-th*.12*e*(1-l*.5),li=lit?lit(x):0;
 mist(x,yy,r*1.62*sz,r*sz,z,min(1,(.5+.5*e)*k*[.5,.66,.7][l]*(1+li*.25)),R_STO[l][li>.7?3:li>.4?2:li>.12?1:0]);}}}
function boltAt(x0,y0,x1,y1,sd,w,a){const p=jagp(x0,y0,x1,y1,.17,sd);for(const[m,c]of[[1.9,CA('#ffc93a',.42*a)],[1,CA('#ffe978',a)],[.36,CA('#ffffff',a)]])for(let i=1;i<p.length;i++)tap(p[i-1][0],p[i-1][1],p[i][0],p[i][1],w*m,w*m*.92,c);
 for(let b=0;b<3;b++){const i=2+floor(r1(sd+b*7)*(p.length-4)),o=p[max(1,min(p.length-1,i))],s=r1(sd+b*11)>.5?1:-1,L=hypot(x1-x0,y1-y0)*(.12+.14*r1(sd+b*5)),z=jagp(o[0],o[1],o[0]+s*L*.8,o[1]+L,.2,sd+b*13+3);for(let j=1;j<z.length;j++){tap(z[j-1][0],z[j-1][1],z[j][0],z[j][1],w*.6*(1-j/z.length)+.3,w*.5*(1-j/z.length)+.3,CA('#ffe978',.85*a));}}return p;}
SC[4]={dur:()=>1750,hit:(g,u)=>250+ord(g,u)*min(130,520/g.tg.length),draw(g,t){const U=g.U,top=max(U*.32,g.yt-U*.62),k=sm(q(t,-10,300))*(1-sm(q(t,1240,480)));
 const st=g.tg.map((u,i)=>({u,i,h:t-SC[4].hit(g,u)}));let li=0;for(const s of st)if(s.h>=0&&s.h<150)li=max(li,1-s.h/150);const big=t-SC[4].hit(g,g.tg[g.tg.length-1])-230;if(big>=0&&big<200)li=max(li,1-big/200);
 const lit=x=>{let m=0;for(const s of st)if(s.h>=0&&s.h<150){const d=abs(x-s.u.x)/(U*1.1);m=max(m,(1-s.h/150)*(1-d));}if(big>=0&&big<200)m=max(m,(1-big/200)*(1-abs(x-g.xi)/(U*2.6)));return m;};
 if(li>0){P.fill('#fff2b0',.1*li);for(const s of st)if(s.h>=0&&s.h<220)hal(s.u.x,s.u.b,U*1.1,'#ffe066',.5*(1-s.h/220));}
 for(const s of st)if(s.h>=0&&s.h<270){const re=floor(s.h/75),a=re===1?.45:s.h>150?1-(s.h-150)/120:1;boltAt(s.u.x+(r1(s.i+g.sd)-.5)*U*.9,top,s.u.x+(r1(s.i*3+re)-.5)*3,s.u.b,s.i*17+re*5+g.sd,.95,a);}
 if(big>=0&&big<300){for(let i=0;i<3;i++){const re=floor(big/80),x=lerp(g.x0+U*.4,g.x1-U*.4,(i+.5)/3+(r1(i+g.sd)-.5)*.2);if(big>i*45)boltAt(x+(r1(i+7)-.5)*U,top,x,g.yb,i*23+re*3+g.sd+90,1.25,(big<170?1:1-(big-170)/130)*(re===1?.5:1));}}
 storm(g.x0-U*.7,g.x1+U*.7,top,U*.74,t,k,li>0?lit:null,g.sd);
 // 땅을 기어 다니는 전기
 each(g,(yb)=>{const a=q(t,280,120)*(1-q(t,1150,350));if(a>0)for(let i=0;i<(thin()?5:9);i++){const z=i*9+floor(t/66)*13+g.sd;if(r1(z)>.62*a+.1)continue;const x=lerp(g.x0,g.x1,r1(z+1)),p=jagp(x,yb-1,x+(r1(z+2)-.5)*U*.9,yb-U*.16*r1(z+3),.3,z);for(let j=1;j<p.length;j++)ln(p[j-1][0],p[j-1][1],p[j][0],p[j][1],i%3?C('#ffe978'):WHT);}});
 for(const s of st)if(s.h>=0)sparks(s.u.x,s.u.b-2,14,s.h,{sd:s.i*7+g.sd,sp:U*4.6,g:U*7,a0:-PI/2,aw:2.7,life:480,cols:[WHT,C('#fff0a0'),C('#ffc93a')],w:.8});}};

/* 5 얼음: 찬바람이 땅을 얼리고, 얼음 기둥이 차례로 솟았다가 반짝이며 부서져요 */
const I_C=['#ffffff','#e2f7ff','#aee6fb','#76c6ee','#4699d6','#2f6fb4'].map((h,i)=>CA(h,[.98,.92,.86,.82,.84,.9][i]));
function crystal(x,yb,w,h,le,gl){if(h<2)return;const X=v=>x+le*v,tp=[X(1)+w*.08,yb-h],a=[X(.7)-w*.5,yb-h*.7],b=[X(.6)+w*.52,yb-h*.62],m=[X(.78)+w*.06,yb-h*.74],L=[x-w*.42,yb+1],R=[x+w*.44,yb+1],M=[x+w*.06,yb+1.6];
 poly([L,a,tp,b,R,M],I_C[5]);poly([[L[0]+.8,L[1]-1],[a[0]+.8,a[1]],[tp[0],tp[1]+1.4],[m[0],m[1]],[M[0],M[1]-1.2]],I_C[2]);poly([[m[0],m[1]],[tp[0],tp[1]+1.4],[b[0]-.8,b[1]],[R[0]-.8,R[1]-1],[M[0],M[1]-1.2]],I_C[3]);if(w>5)poly([[lerp(L[0],M[0],.3),yb-h*.08],[lerp(a[0],m[0],.32),yb-h*.7],[lerp(a[0],m[0],.6),yb-h*.71],[lerp(L[0],M[0],.55),yb-h*.08]],I_C[1]);ln(a[0]+.8,a[1],tp[0],tp[1]+.6,I_C[0]);ln(m[0],m[1],M[0],M[1]-1.5,I_C[1]);
 if(gl>0&&gl<1){const y=lerp(yb,yb-h,gl);pset(X(gl*.7)-w*.12,y,WHT);pset(X(gl*.7)-w*.12+1,y,WHT);pset(X(gl*.7)-w*.12,y+1,WHT);}}
SC[5]={s0:60,dur:()=>1850,hit:(g,u)=>300+arr(g,u.x,340),draw(g,t){const U=g.U,T0=170,TB=1080;
 // 찬바람과 눈
 {const a=min(1,t/120)*(1-q(t,900,500));if(a>0)for(let i=0;i<(thin()?22:42);i++){const sp=.5+.7*r1(i*3+g.sd),c=(t*.0021*sp+r1(i+g.sd)),p=c%1,z=i+floor(c)*31,sx=g.mx+(r1(z)-.5)*U*1.6,ex=lerp(g.x0-U*.4,g.x1+U*.4,r1(z+1)),ey=g.yb-U*1.3*r1(z+2),X=lerp(sx,ex,p)+sin(p*8+i)*2,Y=lerp(g.my,ey,p),X2=lerp(sx,ex,p-.05),Y2=lerp(g.my,ey,p-.05),al=sin(p*PI)*a;if(al<.12)continue;if(i%6===0)spr(SNW,X,Y,{rot:p*4,a:al});else tap(X,Y,X2+sin((p-.05)*8+i)*2,Y2,.4,.2,CA(i%2?'#ffffff':'#c4ecff',al*.9));}}
 each(g,(yb,ri,row)=>{// 땅을 덮는 서리
  const fr=q(t,T0-60,360),me=sm(q(t,TB+160,520));if(fr>0&&me<1){for(let x=max(0,ceil(g.xi-(g.xi-g.x0)*fr));x<=min(G.W-1,g.xi+(g.x1-g.xi)*fr);x++){const n=G.N8[(9<<7)|((x*3+g.sd)&127)]/255;if(n<me)continue;const h=1+n*3.2;for(let j=-1;j<h;j++){const y=round(yb-j);if(y>=0&&y<G.H)G.D[y*G.W+x]=I_C[j>h-1.3?0:j<0?3:n>.6?1:2];}}hal(g.xc,yb,g.half*1.1,'#9fe2ff',.22*(1-me));}
  row.tg.forEach((u,i)=>{const h0=SC[5].hit(g,u)-60;for(let j=0;j<6;j++){const z=i*7+j+g.sd,s=[-.62,.6,-.34,.36,-.08,.1][j],hh=U*[.62,.56,1.02,.92,1.3,.5][j]*(.86+.28*r1(z)),w=U*[.24,.22,.28,.26,.32,.2][j],k=bk(q(t,h0+j*22,210)),br=t-TB-arr(g,u.x,140);if(br<0)crystal(u.x+s*U,yb+(j>3?1.5:0),w,hh*k,s*U*.3,q(t,h0+300+j*40,420));
    else bits(u.x+s*U,yb-hh*.5,j>3?8:5,br,{sd:z*3,rx:w*.6,ry:hh*.45,sp:U*2.3,g:U*7,life:560,dr:1.4,a0:-PI/2,aw:4.4,sp2:16},(X,Y,ro,n,kk)=>{const r=(1.3+1.6*r1(n+z))*(1-kk*.5),ca=cos(ro)*r,sa=sin(ro)*r;poly([[X+ca,Y+sa],[X-sa*.6,Y+ca*.6],[X-ca,Y-sa],[X+sa*.6,Y-ca*.6]],I_C[n%3]);});}
   if(t>TB&&g.gm)for(let j=0;j<4;j++){const k=q(t,TB+j*20,600);if(k>0&&k<1)mist(u.x+(j-1.5)*U*.34,yb-U*.32-U*.2*k,U*(.36+.3*k),U*(.22+.18*k),j+i*5+g.sd,.62*pow(1-k,1.2),M_ICE);}else if(t>TB)for(let j=0;j<5;j++)puff(u.x+(j-2)*U*.3,yb-U*.3-r1(j+i)*U*.4,U*.3,q(t,TB+j*20,560),R_FOM,j+i*5+g.sd,{nz:G.N8});});});
 // 반짝임
 for(let i=0;i<(thin()?6:12);i++){const c=(t+i*131)/620,p=c%1,z=i+floor(c)*17,a=sin(p*PI);if(t<400||t>1700||a<.3)continue;const X=lerp(g.x0,g.x1,r1(z+g.sd)),Y=g.yb-U*1.35*r1(z+3),r=1+(a>.8?1:0);pset(X,Y,WHT);for(let j=1;j<=r;j++){pset(X+j,Y,I_C[1]);pset(X-j,Y,I_C[1]);pset(X,Y+j,I_C[1]);pset(X,Y-j,I_C[1]);}}}};

/* 6 격투: 기합 실린 주먹이 쏟아지고, 마지막 한 방이 땅을 울려요 */
SC[6]={s0:170,dur:()=>1650,hit:(g,u)=>330+arr(g,u.x,240),draw(g,t){const U=g.U,TF=760,v=g.up?-1:1;
 g.tg.forEach((u,i)=>{for(let j=0;j<4;j++){const z=i*5+j+g.sd,h0=SC[6].hit(g,u)-150+j*95,ox=(r1(z)-.5)*u.w*.75,oy=(r1(z+1)-.5)*u.h*.6,s=r1(z+2)>.5?1:-1,X=u.x+ox,Y=u.y+oy,k=q(t,h0-110,110);
   if(k>0&&k<1){const x=X-s*U*1.1*(1-ei(k)),y=Y-v*U*1.5*(1-ei(k));for(let m=0;m<3;m++)tap(x-s*(m-1)*2,y-v*2,x-s*U*.5-s*(m-1)*3,y-v*U*.75,1.1-m*.2,.2,CA(m===1?'#fff0c8':'#ffb464',.7));spr(FIST,x,y,{rot:(v>0?PI:0)+s*v*.5,sc:.55+.1*r1(z),fx:s<0});}
   const h=t-h0;if(h>=0&&h<220){boom(X,Y,U*.42*eo3(q(h,0,80))*(1-q(h,110,110)),8,z,[C('#e8682e'),C('#ffb454'),C('#ffe9a8'),WHT],{lo:.46});}if(h>=0)sparks(X,Y,7,h,{sd:z*3,sp:U*5,g:U*7,life:360,cols:[WHT,C('#ffe2a0'),C('#ff9a4a')],w:.7});}});
 // 마지막 한 방: 가운데로 큰 주먹이 내리꽂혀요
 if(!g.m){const k=q(t,TF-190,190),X=g.xi,Y=g.yb-U*.3;if(k>0&&k<1){const y=Y-v*U*2.4*(1-ei(k)),x=X;for(let m=-3;m<=3;m++)tap(x+m*U*.12,y-v*U*.2,x+m*U*.15,y-v*U*(.9+.3*r1(m+5)),1.2,.2,CA(m&1?'#ffb464':'#fff0c8',.65*k));hal(x,y,U*1.1,'#ff9a4a',.5*k);spr(FIST,x,y,{rot:v>0?PI:0,sc:1.12});}
  const h=t-TF;if(h>=0){each(g,yb=>{dustRun(g,yb,h,260,R_DSA,thin()?10:18,.42);});if(h<240)boom(X,Y,U*.98*eo3(q(h,0,100))*(1-q(h,130,110)),12,g.sd,[C('#e8682e'),C('#ffb454'),C('#ffe9a8'),WHT],{lo:.5});for(let i=0;i<12;i++){const a=-PI*(.08+.84*r1(i*5+g.sd)),sp=U*(2.2+4.2*r1(i+g.sd)),T=h/1000;const x=X+cos(a)*sp*T,y=g.yb+sin(a)*sp*T+U*8*T*T;if(h<640&&y<g.yb+3)rock(x,y,1.6+2.2*r1(i*3+g.sd),i,h*.01*(i&1?1:-1),K_RCK);}if(h<150)bloom(X,Y,U*1.1,'#ffd8a0',.42*(1-h/150));}}}};

/* 7 독: 땅에 독이 고이고 부글부글 솟구쳐요 */
const PZ=['#f4dcff','#d79af2','#b065dc','#8a3fc0','#6a2a9e','#4c1c78','#331256','#200a3a'].map((h,i)=>CA(h,i<2?.95:.9)),R_PSM=ramp(['#3a1660','#5a248a','#7e3cb4','#a45fd6','#cf98f0','#f0d8ff']);
/* 끈적한 물줄기: 밑동이 퍼지고 머리가 둥글게 뭉쳐 출렁여요 */
function goo(x,yb,w,h,t,sd){const D=G.D,W=G.W,H=G.H,N=G.N8;if(h<2)return;yb=round(yb);for(let j=-1;j<h;j++){const y=yb-j;if(y<0||y>=H)continue;const v=max(0,j)/h,hd=(v-.86)/.13;let r=w*(.62+1.5*pow(1-v,5)+.62*Math.exp(-hd*hd));const cap=h-j,cr=w*1.15;if(cap<cr){const z=1-cap/cr;r*=sqrt(max(0,1-z*z));}r*=1+.17*sin(j*.42-t*.017+sd);const cx=x+sin(j*.13-t*.008+sd)*w*.5*v,a=ceil(cx-r),b=floor(cx+r);for(let X=max(0,a);X<=min(W-1,b);X++){const e=(X-cx)/(r+.01),n=N[((j*1.3-t*.05)&127)<<7|((X*2+sd*5)&127)];let c=e<-.5?1:e<-.12?2:e<.42?3:e<.76?5:6;if(n>196)c=max(1,c-1);else if(n<44)c=min(6,c+1);if(X===a||X===b)c=6;D[y*W+X]=PZ[c];}}}
SC[7]={dur:()=>1800,hit:(g,u)=>310+arr(g,u.x,340),draw(g,t){const U=g.U,T0=230;
 // 독 덩어리가 날아가요
 for(let j=0;j<3;j++){const k=q(t,j*36,T0-j*10);if(k<=0||k>=1||g.m&&!j)continue;const tx=lerp(g.x0+U*.5,g.x1-U*.5,[.5,.24,.76][j]),x=lerp(g.mx,tx,k),y=lerp(g.my,g.yb,k)-sin(k*PI)*U*(.5+.3*j),r=U*(j?.13:.2);ell(x,y,r*1.12+1,r+1,PZ[6]);ell(x,y,r*1.12,r,PZ[3]);ell(x-r*.25,y-r*.3,r*.6,r*.5,PZ[2]);disc(x-r*.4,y-r*.45,max(.6,r*.2),PZ[0]);for(let m=1;m<4;m++){const kk=k-m*.05;if(kk>0)disc(lerp(g.mx,tx,kk)+(r1(m+j)-.5)*3,lerp(g.my,g.yb,kk)-sin(kk*PI)*U*(.5+.3*j),r*(.5-m*.1),PZ[4]);}}
 each(g,(yb,ri,row)=>{const fr=q(t,T0-30,360),dr=sm(q(t,1180,560));
  if(fr>0){hal(g.xc,yb-U*.3,g.half*1.15,'#9a4ad8',.24*(1-dr));
   for(let i=0;i<(thin()?6:11);i++){const p=((t*.00055+r1(i+g.sd))%1);hal(lerp(g.x0,g.x1,r1(i*3+g.sd)),yb-U*(.1+.9*p),U*(.34+.3*p),i%4?'#8f4ad0':'#7ac84a',.34*sin(p*PI)*fr*(1-dr));}
   // 고인 독: 출렁이는 표면
   for(let x=max(0,ceil(g.xi-(g.xi-g.x0)*fr));x<=min(G.W-1,g.xi+(g.x1-g.xi)*fr);x++){const e=1-pow(abs(x-g.xc)/(g.half+1),3),dp=(2.2+U*.13)*max(0,e)*(1-dr),su=yb-1-sin(x*.19+t*.007)*1.1-sin(x*.07-t*.004)*1.2;for(let y=round(su);y<su+dp;y++){if(y<0||y>=G.H)continue;const n=G.N8[((y*2)&127)<<7|((x+t*.02)&127)],d=y-su;G.D[y*G.W+x]=d<1?PZ[1]:n>190?PZ[2]:d<dp*.45?PZ[3]:PZ[5];}}}
  row.tg.forEach((u,i)=>{const h=t-SC[7].hit(g,u)+60;for(let j=0;j<3;j++){const L=[760,600,560][j],k=q(h,j*80,L);if(k>0&&k<1){const up=sin(pow(k,.62)*PI);goo(u.x+[0,-.46,.48][j]*U,yb+1.5,U*[.17,.11,.1][j]*(1.15-.35*k),U*[1.4,.86,.72][j]*up,t,i*7+j*3+g.sd);}}bits(u.x,yb-U*.9,9,h-130,{sd:i*11+g.sd,rx:U*.2,ry:U*.3,a0:-PI/2,aw:2.9,sp:U*3.2,g:U*8.5,life:820,dr:1},(X,Y,ro,n,kk)=>{if(Y>yb+2)return;const r=(1+1.5*r1(n+i*5))*(1-kk*.4);ell(X,Y,r+.8,r+1.1,PZ[6]);ell(X,Y,r,r+.4,PZ[3]);pset(X-r*.4,Y-r*.4,PZ[0]);});sparks(u.x,yb-U*.5,18,h-40,{sd:i*7+g.sd,sp:U*4.4,g:U*8,a0:-PI/2,aw:2.6,life:760,ln:30,cols:[PZ[1],PZ[2],PZ[3]],w:1.5});});
  // 거품이 보글보글
  for(let i=0;i<(thin()?10:20);i++){const c=(t+i*97)/760+r1(i),p=c%1,z=i+floor(c)*13;if(t<T0+80||t>1650)continue;const x=lerp(g.x0+U*.2,g.x1-U*.2,r1(z+g.sd)),y=yb-U*.75*p,r=(1+2*r1(z+5))*min(1,p*3);if(p>.9){for(let m=0;m<4;m++)pset(x+cos(m*1.57+.6)*(r+1),y+sin(m*1.57+.6)*(r+1),PZ[0]);continue;}disc(x,y,r,CA('#a45ad8',.45));for(let m=0;m<14;m++)pset(x+cos(m*.449)*r,y+sin(m*.449)*r,PZ[1]);pset(x-r*.4,y-r*.5,WHT);}});}};

/* 8 땅: 땅이 갈라지며 흙벽이 차례로 솟구쳐요 */
const E_C=['#30231a','#574130','#7d6146','#a38460','#c9ab80','#ece0bc'].map(C);
/* 솟아오른 바위 봉우리: 왼쪽은 밝고 오른쪽은 그늘져요 */
function spire(x,yb,w,h,sd){if(h<2)return;const a=r1(sd),b=r1(sd+1),c=r1(sd+2),px=x+w*(.18*a-.12),L=[x-w,yb+1],L1=[x-w*(.72+.1*b),yb-h*(.34+.14*c)],L2=[x-w*(.36+.1*a),yb-h*(.7+.1*b)],T=[px,yb-h],R2=[x+w*(.34+.12*c),yb-h*(.74+.08*a)],R1=[x+w*(.7+.14*a),yb-h*(.4+.12*b)],R=[x+w*1.02,yb+1],M=[px+w*.16,yb-h*.52],N=[px+w*.02,yb+1.6];
 poly([[L[0]-1,L[1]],[L1[0]-1,L1[1]],[L2[0]-1,L2[1]-.6],[T[0],T[1]-1.2],[R2[0]+1,R2[1]-.6],[R1[0]+1,R1[1]],[R[0]+1,R[1]],[N[0],N[1]+1]],E_C[0]);poly([L,L1,L2,T,M,N],E_C[3]);poly([N,M,T,R2,R1,R],E_C[1]);poly([[L1[0]+.6,L1[1]],L2,T,[M[0]-w*.12,M[1]-h*.12],[L2[0]+w*.16,L2[1]+h*.16]],E_C[4]);poly([M,[T[0]+.6,T[1]+1],R2,[R2[0]-w*.04,R2[1]+h*.2]],E_C[2]);
 ln(L2[0]+.6,L2[1],T[0],T[1]+.6,E_C[5]);ln(L1[0]+.6,L1[1],L2[0]+.4,L2[1],E_C[5]);ln(L2[0]+w*.2,L2[1]+h*.24,L1[0]+w*.42,yb-h*.12,E_C[2]);ln(M[0]+w*.1,M[1]+h*.1,R1[0]-w*.1,yb-h*.14,E_C[0]);}
SC[8]={s0:130,dur:()=>1750,hit:(g,u)=>230+arr(g,u.x,380),draw(g,t){const U=g.U,T0=150;
 if(!g.m){const k=q(t,0,T0+20);if(k>0&&t<T0+260){for(let i=0;i<10;i++){const u=i/9*k,x=lerp(g.src.x,g.xi,u),y=lerp(g.src.b,g.yb,u);puff(x+(r1(i+g.sd)-.5)*U*.3,y,U*.2,q(t,i/9*T0,300),R_DST,i+g.sd,{nz:G.N8});}}}
 each(g,(yb,ri)=>{const sw=U*.6,n=ceil((g.x1-g.x0)/sw);
  // 갈라진 틈에서 새는 빛
  {const fr=q(t,T0-40,360),a=1-q(t,900,500);if(fr>0&&a>0)for(const s of[-1,1]){const L=(s<0?g.xi-g.x0:g.x1-g.xi)*fr;let y=yb+1;for(let d=0;d<L;d++){const x=g.xi+s*d;y=yb+1+(r1((d/5|0)+g.sd)-.5)*3;const w=(1-d/(L+1))*1.6+.4;for(let j=-w;j<=w;j++)pset(x,y+j,E_C[0]);}}}
  dustRun(g,yb,t-T0-60,380,R_DSA,thin()?9:17,.44);
  for(let p=0;p<2;p++)for(let i=0;i<n;i++){const z=i*5+p*41+g.sd,x=g.x0+(i+.5+(p?.5:0)+(r1(z+6)-.5)*.3)*sw,h0=T0+arr(g,x,380)+p*60,hh=U*(p?.42:1.06)*(.6+.6*r1(z)),k=bk(q(t,h0,190))*(1-ei(q(t,h0+400+80*r1(z+2),260)));if(k<=.02)continue;spire(x,yb+(p?3:0),sw*(p?.36:.4)*(.8+.4*r1(z+3)),hh*k,z);}
  // 튀어 오르는 돌
  for(let i=0;i<(thin()?10:20);i++){const z=i*7+g.sd,x=lerp(g.x0,g.x1,r1(z)),h=t-T0-arr(g,x,380)-20;if(h<0||h>760)continue;const T=h/1000,vy=U*(4.2+3*r1(z+1)),vx=(r1(z+2)-.5)*U*2.6,y=yb-U*.4-vy*T+U*9.5*T*T;if(y>yb+2)continue;rock(x+vx*T,y,1.2+2.3*r1(z+3),z,h*.008*(i&1?1:-1),E_C.slice(0,5));}});}};

/* 9 비행: 회오리바람이 필드를 휩쓸어요 */
const T_L=['#ffffff','#e6f4ff','#bfe0f8','#8fbce8','#6795d0'].map((h,i)=>CA(h,[.92,.8,.66,.5,.4][i]));
function twister(x,yb,h,r0,r1_,t,sd,a){const D=G.D,W=G.W,H=G.H,N=G.N8;for(let j=0;j<h;j++){const y=round(yb-j);if(y<0||y>=H)continue;const v=j/h,r=(r0+(r1_-r0)*pow(v,1.25))*(1+.08*sin(j*.5+t*.02)),cx=x+sin(v*4.2-t*.0085+sd)*r1_*.3*v,fd=a*(j<3?.5:1)*(v>.82?(1-v)/.18:1);for(let i=-ceil(r);i<=r;i++){const e=i/r;if(abs(e)>1)continue;const X=round(cx+i);if(X<0||X>=W)continue;const s=Math.asin(e)*20.4,b=N[((j*2.3+sd*7)&127)<<7|((s-t*.085+j*1.1)&127)],b2=N[((j*2.3+sd*3+50)&127)<<7|((-s-t*.085+j*1.1+64)&127)],rim=pow(abs(e),4);let c=-1,al=0;if(b>150){c=b>206?0:b>176?1:2;al=.9;}else if(b2>178){c=3;al=.75;}else if(rim>.5){c=2;al=rim*.6;}else{c=4;al=.34;}if(c>=0){const px=T_L[c];bl(y*W+X,px|0xff000000,(px>>>24)/255*al*fd);}}}}
SC[9]={s0:110,dur:()=>1750,xs:(g,t)=>{const k=eio(q(t,130,900)),w=g.half;if(g.m){let a=g.U*1.15,b=a;for(const u of g.tg)if(u.x>g.xi)b=max(b,u.x-g.xi);else a=max(a,g.xi-u.x);return[g.xi+b*k,g.xi-a*k];} /* 가운데 한 방 뒤에는 양 끝 상대에게 가서 머물러요 */return !g.m&&g.x1-g.x0<g.U*5?[lerp(g.xi-g.half*1.1,g.xi+g.half*1.1,k)]:[g.xi+(g.x1-g.xi+g.U*.5)*k,g.xi-(g.xi-g.x0+g.U*.5)*k];},hit:(g,u)=>{for(let t=130;t<1100;t+=16){if(SC[9].xs(g,t).some(x=>abs(x-u.x)<g.U*.34))return t+20;}return 420;},draw(g,t){const U=g.U,k=eo(q(t,40,260))*(1-sm(q(t,1080,420))),xs=SC[9].xs(g,t);
 // 몸에서 불어 나오는 바람 가닥
 for(let i=0;i<(thin()?10:18);i++){const p=q(t,i*34,300),z=i+g.sd;if(p<=0||p>=1)continue;const ex=lerp(g.x0,g.x1,r1(z)),ey=g.yb-U*r1(z+2),b=(r1(z+3)-.5)*U,f=v=>[lerp(g.mx,ex,v)+sin(v*PI)*b,lerp(g.my,ey,v)];let o=f(max(0,p-.28));for(let j=1;j<=6;j++){const n=f(max(0,p-.28+.28*j/6));tap(o[0],o[1],n[0],n[1],.25+.1*j,.35+.1*j,CA('#ffffff',.6*sin(p*PI)));o=n;}}
 each(g,(yb,ri)=>{// 필드를 훑는 옆바람
  for(let i=0;i<(thin()?8:15);i++){const c=(t*.0016*(.8+.5*r1(i))+r1(i+g.sd)),p=c%1,z=i+floor(c)*19,y=yb-U*(.1+1.35*r1(z+1)),s=i&1?1:-1,x=s>0?lerp(g.x0-U,g.x1+U,p):lerp(g.x1+U,g.x0-U,p),L=U*(.5+.6*r1(z+2)),a=.62*k*sin(p*PI);if(a<.05)continue;for(let j=0;j<5;j++)tap(x-s*L*j/5,y+sin(j*.9+t*.006+i)*1.2,x-s*L*(j+1)/5,y+sin((j+1)*.9+t*.006+i)*1.2,.6-.1*j,.5-.1*j,CA('#eaf6ff',a*(1-j/6)));}
  xs.forEach((x,m)=>{if(k<=.02)return;hal(x,yb-U*.8,U*1.1,'#cfe8ff',.24*k);if(g.gm)for(let i=0;i<4;i++){const p=(t*.0013+i*.25)%1,an=t*.009*(m?-1:1)+i*1.57;mist(x+cos(an)*U*(.2+.4*p),yb-U*.1+sin(an)*U*.07,U*(.3+.34*p),U*(.16+.12*p),i+m*5+g.sd,.6*sin(p*PI)*k,M_AIR);}else for(let i=0;i<5;i++)puff(x+cos(t*.012+i*1.26)*U*.5,yb-1+sin(t*.012+i*1.26)*U*.1,U*.2,((t*.0016+i*.2)%1),R_DST,i+m*7+g.sd,{nz:G.N8});twister(x,yb+1,U*1.95*k,U*.13,U*.6,t*(m?-1:1)+4000,g.sd+m*5,k);
   for(let i=0;i<(thin()?8:14);i++){const v=((t*.0011+r1(i+m*9+g.sd))%1),an=t*.014*(m?-1:1)+i*1.7,r=U*(.2+.62*v);if(sin(an)<-.2)continue;spr(i%3?LF2:LF1,x+cos(an)*r,yb-U*1.8*v*k+sin(an)*r*.22,{rot:an,sc:.8,a:sin(v*PI)*k});}});});}};

/* 10 에스퍼: 오로라 같은 염력의 장막이 번지고 모두 떠올라요 */
SC[10]={s0:60,dur:()=>1800,hit:(g,u)=>330+arr(g,u.x,360),draw(g,t){const U=g.U,T0=170,D=G.D,W=G.W,H=G.H,A=G.N32,B=G.N8,Z=G.N16;
 // 몸에서 흘러나오는 빛의 띠
 for(let i=0;i<5;i++){const p=q(t,i*30,300);if(p<=0||p>=1)continue;const ex=lerp(g.x0+U*.4,g.x1-U*.4,(i+.5)/5),f=v=>[lerp(g.mx,ex,v)+sin(v*5+i*2+t*.01)*U*.2*sin(v*PI),lerp(g.my,g.yb-U*.4,v)];let o=f(max(0,p-.4));for(let j=1;j<=10;j++){const n=f(max(0,p-.4+.04*j));tap(o[0],o[1],n[0],n[1],.3+.13*j*sin(p*PI),.4+.13*j*sin(p*PI),CA(i%2?'#ff9ade':'#c9a6ff',.75*sin(p*PI)));o=n;}}
 const PC=['#ff7cc8','#e07af0','#b088ff','#8aa4ff','#86d8ff'].map(C);
 each(g,(yb,ri)=>{const a0=1-sm(q(t,1000,620));if(a0<=0)return;hal(g.xc,yb-U*.4,g.half*1.2,'#c07aff',.26*a0*q(t,T0,200));const h=U*1.75;
  for(let x=max(0,ceil(g.x0-U*.3));x<=min(W-1,g.x1+U*.3);x++){const z=t-T0-arr(g,x,360);if(z<=0)continue;const en=eo(min(1,z/240))*a0*min(1,(x-g.x0+U*.3)/(U*.8),(g.x1+U*.3-x)/(U*.8));if(en<=.02)continue;const f=A[((t*.02+g.sd)&127)<<7|((x*.8+sin(t*.0016)*14)&127)]/255,st=B[((t*.013)&127)<<7|((x*2.6+g.sd)&127)]/255,hh=h*(.45+.75*f),I=en*(.32+.85*st*st);
   for(let j=0;j<hh;j++){const y=round(yb-j-2*sin(x*.13+t*.004));if(y<0)break;if(y>=H)continue;const v=j/hh,a=I*(j<4?j/4:1)*pow(1-v,1.15)*.92;if(a<.05)continue;const c=v*4.2+f*.9;bl(y*W+x,PC[min(4,c|0)],a);}
   if(st>.62){const j=((t*.03+x*13)%60)/60,y=round(yb-j*hh*.9);if(y>=0&&y<H)bl(y*W+x,WHT,en*(1-j)*.75);}}
  // 땅에 번지는 물결
  g.rows[ri].tg.forEach((u,i)=>{const h=t-SC[10].hit(g,u);for(let m=0;m<2;m++){const k=q(h,m*150,520);if(k<=0||k>=1)continue;const rx=U*(.3+.9*eo(k)),ry=rx*.26;for(let j=0;j<rx*5;j++){const an=j/(rx*5)*TAU;const X=round(u.x+cos(an)*rx),Y=round(u.b+sin(an)*ry);if(X>=0&&X<W&&Y>=0&&Y<H)bl(Y*W+X,m?PC[2]:C('#ffe0f6'),.8*(1-k));}}});
  // 함께 떠오르는 빛 조각
  for(let i=0;i<(thin()?14:26);i++){const c=(t*.0009*(.7+.6*r1(i))+r1(i+g.sd)),p=c%1,z=i+floor(c)*23,x=lerp(g.x0,g.x1,r1(z+1))+sin(p*7+i)*2,y=yb-U*1.7*p,a=sin(p*PI)*a0*q(t,T0+100,200);if(a<.15)continue;const X=round(x),Y=round(y);pset(X,Y,CA('#ffffff',a));if(i%3===0){for(const[d,e]of[[1,0],[-1,0],[0,1],[0,-1]])pset(X+d,Y+e,CA(i%2?'#ffb8ea':'#cbb6ff',a*.85));}}});}};

/* 11 벌레: 빛나는 나비 떼가 가루를 흩뿌리며 지나가요 */
SC[11]={dur:g=>g.m?1600:1900,hit:(g,u)=>g.m?230+900*abs(u.x-g.xi)/((u.x>g.xi?g.x1-g.xi:g.xi-g.x0)+g.U*.9):330+700*(u.x-g.x0)/(g.x1-g.x0+1),draw(g,t){const U=g.U,n=g.m?(thin()?26:40):thin()?30:54,T=g.m?1000:1250,path=(v,z)=>{if(g.m){const s=r1(z*1.7+2)>.5?1:-1;return[g.xi+s*(U*.55+((s>0?g.x1-g.xi:g.xi-g.x0)+U*.5)*v),lerp(g.my,g.yb-U*.62,min(1,v*3))+(r1(z*2.3+5)-.5)*U*1.25*min(1,.35+v*2)-U*.2*sin(v*TAU*1.1+.4+z)-ei(max(0,v-.7)/.3)*U*.8];}const s=.24;if(v<s){const u=v/s;return[lerp(g.mx,g.x0-U*.2,eio(u)),lerp(g.my,g.yb-U*.6,u)+sin(u*PI)*U*.4*(g.up?-1:1)*(r1(z)-.3)];}const u=(v-s)/(1-s);return[lerp(g.x0-U*.2,g.x1+U*1.2,u),g.yb-U*(.6+.35*sin(u*TAU*1.3+.4))-ei(max(0,u-.7)/.3)*U*.9];};
 {const a=min(1,t/200)*(1-q(t,1400,480)),h=path(cl((t-250)/T,0,1),3);if(!g.m)hal(h[0],h[1],U*1.3,'#d8f06a',.34*a);hal(g.xc,g.yb-U*.3,g.half*1.1,'#e8f08a',.14*a);}
 // 떠다니는 비늘 가루
 for(let i=0;i<(thin()?50:96);i++){const z=i*3+g.sd,v=r1(z),b=path(v,z),h=t-60-v*T-60*r1(z+1);if(h<0||h>820)continue;const k=h/820,x=b[0]+(r1(z+4)-.5)*U*.9+sin(h*.006+i)*2,y=b[1]+(r1(z+5)-.5)*U*.9+k*U*.6,tw=sin(h*.03+i*2)>-.2;if(tw)pset(x,y,CA(i%3?'#fff4a0':i%2?'#d4f58a':'#ffffff',1-k));}
 for(let i=0;i<n;i++){const z=i*7+g.sd,v=(t-30-r1(z)*420)/T;if(v<=0||v>=1)continue;const b=path(v,z),am=U*(.18+.55*r1(z+1))*min(1,v*5),an=t*.0075*(r1(z+2)>.5?1:-1)+z,x=b[0]+cos(an)*am*.8,y=b[1]+sin(an*1.4)*am*.72,f=floor(t/55+i)%4;spr(BFS[i&3][f===3?1:f],x,y,{fx:cos(an)<0,rot:sin(an)*.4,sc:g.m?1.3+.35*r1(z+4):1+.25*(r1(z+4)>.75)});}
 g.tg.forEach((u,i)=>{const h=t-SC[11].hit(g,u);if(h>=0){sparks(u.x,u.y,18,h,{sd:i*9+g.sd,sp:U*3.4,g:U*2,life:620,dr:2.6,cols:[WHT,C('#fff4a0'),C('#b8e04a')],w:.8});if(h<160)bloom(u.x,u.y,U*.8,'#f0ff9a',.4*(1-h/160));}});}};

/* 12 바위: 큰 바위가 우르르 떨어져 부서져요 */
SC[12]={dur:()=>1750,hit:(g,u)=>300+g.tg.slice().sort((a,b)=>r1(round(a.x)+3)-r1(round(b.x)+3)).indexOf(u)*min(120,460/g.tg.length),draw(g,t){const U=g.U,FT=270;
 const drop=(x,yl,r,T,sd,b)=>{const k=(t-T+FT)/FT;if(k<=0)return;if(k<1){const y=lerp(-r*2,yl-r*.75,k*k*.75+k*.25);ellA(x,yl,r*(.4+.7*k),r*.24*(.4+.6*k),C('#1a1008'),.34*k);for(let m=0;m<3;m++)tap(x+(m-1)*r*.6,y-r*.8,x+(m-1)*r*.6,y-r*(1.7+.4*r1(m+sd)),.8,.2,CA('#efe0c0',.5));rock(x,y,r,sd,k*2.4*(sd&1?1:-1),K_RCK);return;}
  const h=t-T;if(h<760){for(let i=0;i<(b?9:4);i++){const z=sd*3+i*5,a=-PI*(.12+.76*r1(z)),sp=U*(2.4+3*r1(z+1)),Q=h/1000,X=x+cos(a)*sp*Q,Y=yl-r*.5+sin(a)*sp*Q+U*9*Q*Q;if(Y<yl+2)rock(X,Y,r*(.16+.24*r1(z+2)),z,h*.009*(i&1?1:-1),K_RCK);}if(g.gm)for(let i=0;i<(b?4:2);i++){const k=q(h,i*18,620);if(k>0&&k<1)mist(x+(i-(b?1.5:.5))*r*(.8+.8*k),yl-r*(.3+.5*k),r*(1+.9*k),r*(.6+.5*k),i+sd,.6*pow(1-k,1.2),M_DST);}else for(let i=0;i<(b?6:3);i++)puff(x+(i-(b?2.5:1))*r*.7,yl-r*.3-r1(i+sd)*r*.3,r*(b?.62:.5),q(h,i*14,560),R_DSA,i+sd,{nz:G.N8});}};
 const small=thin()?6:12;for(let i=0;i<small;i++){const z=i*11+g.sd,rw=g.rows[i%g.rows.length];drop(lerp(g.x0,g.x1,r1(z)),rw.b+(r1(z+1)-.6)*U*.16,U*(.1+.1*r1(z+2)),260+r1(z+3)*760,z,0);}
 g.tg.forEach((u,i)=>drop(u.x+(r1(i+g.sd)-.5)*U*.3,u.b+1,U*(.4+.08*r1(i*3+g.sd)),SC[12].hit(g,u),i*13+g.sd+5,1));}};

/* 13 고스트: 도깨비불이 소용돌이치며 몰려들고, 땅에서 그림자가 일렁여요 */
const R_GH=rampA(['',['#2a1a6a',.5],['#4a34a8',.75],['#7058e0',.88],'#a08cff','#d4c8ff','#ffffff'],[18,56,98,142,188,228]),R_SHD=rampA(['',['#120a2c',.42],['#1c1144',.6],['#2c1c66',.68],['#46309a',.6]],[70,120,168,214]);
SC[13]={s0:60,dur:()=>1850,hit:(g,u)=>420+arr(g,u.x,320),draw(g,t){const U=g.U,T0=140,D=G.D,W=G.W,H=G.H,A=G.N32,B=G.N16;
 each(g,(yb,ri,row)=>{const a0=1-sm(q(t,1160,560)),h=U*1.02;if(a0>0){hal(g.xc,yb-U*.3,g.half*1.2,'#6a4ae0',.28*a0*q(t,T0,240));
  if(g.gm)mistBand(g,yb,t,T0,{end:920,a:1.05,rp:M_GH});else for(let x=max(0,ceil(g.x0-U*.4));x<=min(W-1,g.x1+U*.4);x++){const z=t-T0-arr(g,x,340);if(z<=0)continue;const en=eo(min(1,z/260))*a0*min(1,(x-g.x0+U*.4)/(U*.8),(g.x1+U*.4-x)/(U*.8));if(en<=.03)continue;for(let j=-2;j<h;j++){const y=round(yb-j);if(y<0||y>=H)continue;const v=max(0,j)/h,n=A[((j*1.2-t*.03)&127)<<7|((x+t*.012+g.sd)&127)]*.6+B[((j*1.4-t*.06)&127)<<7|((x*1.6-t*.02)&127)]*.4,w=(n*1.05+88)*en*(1-v*.92)*(j<0?.7:1);const c=R_SHD[w>255?255:w|0];if(c)D[y*W+x]=c;}}}
  row.tg.forEach((u,i)=>{const h0=SC[13].hit(g,u);for(let j=0;j<5;j++){const z=i*7+j+g.sd,p=(t-60-j*34)/(h0-60),X0=g.mx+(r1(z)-.5)*U,s=j&1?1:-1;let x,y,sc=1;if(p<=0)continue;if(p<1){const e=eio(p),an=e*TAU*1.15*s+j*1.26,r=U*(1.25-.95*e)*sin(min(1,p*1.6)*PI/2);x=lerp(X0,u.x,min(1,e*1.25))+cos(an)*r;y=lerp(g.my,u.y,min(1,e*1.25))+sin(an)*r*.6;}else{const k=(t-h0)/420;if(k>=1)continue;const an=TAU*1.15*s+j*1.26,r=U*(.3+1.1*eo(k));x=u.x+cos(an)*r;y=u.y+sin(an)*r*.6-U*.6*k;sc=1-k;}
    hal(x,y,U*.34*sc,'#8a70ff',.5*sc);flame(x,y+U*.12,U*.12*sc+.6,U*.5*sc,t+z*40,R_GH,{sd:z&15,sp:.06,lean:0});disc(x,y+U*.06,U*.07*sc+.5,CA('#ffffff',.85*sc));}
   const h=t-h0;if(h>=0){sparks(u.x,u.y,18,h,{sd:i*7+g.sd,sp:U*3.6,g:-U*2.2,life:640,dr:2.4,cols:[WHT,C('#d4c8ff'),C('#8a70ff')],w:.9});if(h<170)bloom(u.x,u.y,U*.9,'#a890ff',.5*(1-h/170));}});});}};

/* 14 드래곤: 굵은 용의 광선이 필드를 가로질러 훑고, 지나간 자리가 차례로 터져요 */
const R_DRB=ramp(['','#2a1a86','#5a44e0','#9a8aff','#d8d0ff','#ffffff'],[34,84,136,184,222]),R_DRX=ramp(['','#241060','#4a28b8','#7c5cf0','#b8a4ff','#ece6ff','#ffffff'],[14,58,108,160,206,240]),R_ETB=ramp(['','#4a0a3a','#a81c62','#ec4c86','#ffb0c4','#ffffff'],[34,84,136,184,222]),R_ETX=ramp(['','#3a0a34','#86184e','#d83a6e','#ff8aa0','#ffe0e6','#ffffff'],[14,58,108,160,206,240]);
SC[14]={s0:90,dur:()=>1900,TS:760,xb:(g,t)=>lerp(g.x0+g.U*.1,g.x1-g.U*.1,eio(cl((t-120)/760,0,1))),hit:(g,u)=>{if(g.m)return 220+arr(g,u.x,420);for(let t=120;t<900;t+=14)if(SC[14].xb(g,t)>=u.x)return t+130;return 1010;},draw(g,t){const U=g.U,et=g.et,rb=et?R_ETB:R_DRB,rx=et?R_ETX:R_DRX,gl=et?'#ff5a8a':'#8a7cff',x=SC[14].xb(g,t),on=q(t,0,110),off=1-q(t,890,160);
 each(g,(yb,ri)=>{const n=max(5,round((g.x1-g.x0)/(U*.62)));for(let i=0;i<n;i++){const X=lerp(g.x0+U*.2,g.x1-U*.2,i/(n-1));let T=120;if(g.m)T=90+arr(g,X,420);else while(T<900&&SC[14].xb(g,T)<X)T+=14;const h=t-T-110;if(h<0||h>620)continue;if(g.gm)softBlast(X+(r1(i+g.sd)-.5)*3,yb-U*(.26+.2*r1(i*3+g.sd)),U*(.44+.16*r1(i*5+g.sd)),h/620,i*7+g.sd+ri*31,et?M_ET:M_DR,et?'#ff9ab4':'#b8a8ff');else blast(X+(r1(i+g.sd)-.5)*3,yb-U*(.26+.2*r1(i*3+g.sd)),U*(.34+.14*r1(i*5+g.sd)),h/620,i*7+g.sd+ri*31,rx,null);hal(X,yb-U*.3,U*.7,gl,.4*(1-h/620));sparks(X,yb-U*.2,7,h,{sd:i*5+g.sd,sp:U*4,g:U*6,a0:-PI/2,aw:2.2,life:520,cols:[WHT,C(et?'#ffb0c4':'#d0c4ff'),C(gl)],w:.9});}});
 if(!g.m&&on>0&&off>0){const Y=g.yb-U*.04,ex=lerp(g.mx,x,on),ey=lerp(g.my,Y,on),w=U*.11*(.75+.25*sin(t*.05))*off*(.4+.6*on);hal(g.mx,g.my,U*.7,gl,.6*off);hal(ex,ey,U*.9,gl,.65*off);beam(g.mx,g.my,ex,ey,w*1.7,rb,{t,sp:.16,amp:66,tl:.05,fu:.9});disc(g.mx,g.my,w*1.5,WHT);
  if(on>=1){bloom(ex,ey,U*.62,et?'#ffc0d0':'#d8ceff',.5*off);for(let i=0;i<9;i++){const z=floor(t/40)*7+i,a=-PI/2+(r1(z)-.5)*2.6,L=U*(.22+.4*r1(z+1));tap(ex,ey,ex+cos(a)*L,ey+sin(a)*L*.8,.9,.2,CA(i%2?'#ffffff':et?'#ffb0c4':'#c8bcff',.9*off));}}}}};

/* 15 악: 어둠이 스르르 덮치고, 그 속에서 초승달 같은 빛이 스쳐요 */
const R_DKF=rampA(['',['#a45ae0',.55],['#5a2a94',.62],['#2c1650',.72],['#170c2c',.8],['#0c0718',.84]],[14,34,62,104,170]),R_DKB=rampA(['',['#4a2478',.4],['#24123f',.55],['#120a22',.62]],[20,58,120]),R_CR=rampA(['',['#7a2a9a',.6],['#c85ae0',.85],'#f4c0ff','#ffffff'],[26,84,150,208]);
SC[15]={s0:100,dur:()=>1800,hit:(g,u)=>410+arr(g,u.x,300),draw(g,t){const U=g.U,T0=110;
 // 몸에서 땅으로 스며들어 달려가는 그림자
 if(!g.m){const k=q(t,0,T0+90);if(k>0&&k<1)for(let i=0;i<9;i++){const u=eo(k)-i*.045;if(u<=0)continue;ellA(lerp(g.mx,g.xi,u)+sin(u*9+i)*2,lerp(g.my,g.yb,u),U*(.2-.014*i),U*(.13-.01*i),C('#160c2a'),.7);}}
 each(g,(yb,ri,row)=>{// 땅에서 피어오르는 검은 불꽃
  const amp=x=>{const z=t-T0-arr(g,x,320);return z<=0?0:eo(min(1,z/220))*(1-sm(cl((z-660)/520,0,1)));},ed=x=>max(0,min(1,(x-g.x0+U*.4)/(U*.9),(g.x1+U*.4-x)/(U*.9))),yf=x=>yb+1-pow((x-g.xc)/(g.half+1),2)*U*.14,a0=amp(g.xi);
  if(a0>0)hal(g.xc,yb-U*.4,g.half*1.2,'#7a3ac8',.24*a0);
  if(g.gm){mistBand(g,yb,t,T0,{end:960,a:1.05,rp:M_DK});fireWall(g.x0-U*.4,g.x1+U*.4,yf,x=>U*1.15*amp(x)*ed(x),t,R_DKS,g.sd,.05,1.2);}else{fireWall(g.x0-U*.4,g.x1+U*.4,x=>yf(x)-U*.12,x=>U*1.55*amp(x)*ed(x),t+500,R_DKB,g.sd+17,.045);fireWall(g.x0-U*.4,g.x1+U*.4,yf,x=>U*1.02*amp(x)*ed(x),t,R_DKF,g.sd,.06);}
  // 어둠 속을 스치는 초승달 빛
  row.tg.forEach((u,i)=>{for(let j=0;j<3;j++){const h=t-SC[15].hit(g,u)-j*110,k=eo(q(h,0,120)),tk=q(h,90,180);if(h<0||tk>=1)continue;const s=(j&1)?-1:1;hal(u.x,u.y,U*.8,'#b04ad8',.36*(1-tk));slash(u.x-s*U*.16,u.y+U*(.1-.1*j),U*(.7+.1*j),s>0?150:234,s*96,U*.17,k,tk*.98,R_CR,{ro:s*(-.2+.3*j),sy:.86});}
   const h=t-SC[15].hit(g,u);if(h>=0)sparks(u.x,u.y,16,h-30,{sd:i*7+g.sd,sp:U*4,g:U*1.2,life:560,dr:2.6,cols:[WHT,C('#f0b8ff'),C('#9a3ac8')],w:.9});});
  // 위로 흩어지는 어둠 조각
  bits(g.xc,yb-U*.4,thin()?16:30,t-260,{sd:g.sd,rx:g.half,ry:U*.4,a0:-PI/2,aw:1.4,sp:U*1.5,g:-U*.7,life:1300,dr:1,sway:5},(X,Y,ro,i,k)=>{pset(X,Y,CA(i%4?'#2a1a44':'#c870e8',1-k));if(i&1)pset(X+1,Y,CA('#1a1030',.8*(1-k)));});});}};

/* 16 강철: 강철 가시가 번쩍이며 엇갈려 솟아요 */
const S_C=['#26303c','#4c5d70','#8296ac','#bccbdb','#eef5fb','#ffffff'].map(C);
function blade(x,yb,w,h,le,gl){if(h<2)return;const tx=x+le,ty=yb-h,a=[x-w*.5,yb+1],b=[x+w*.5,yb+1],m=[x+w*.08,yb+1],s1=[lerp(a[0],tx,.62)-w*.16,lerp(yb,ty,.62)],s2=[lerp(b[0],tx,.62)+w*.16,lerp(yb,ty,.62)];poly([[a[0]-1,a[1]],[s1[0]-1,s1[1]],[tx,ty-1.4],[s2[0]+1,s2[1]],[b[0]+1,b[1]]],S_C[0]);poly([a,s1,[tx,ty],m],S_C[3]);poly([m,[tx,ty],s2,b],S_C[1]);ln(a[0]+1,a[1],s1[0]+1,s1[1],S_C[4]);ln(s1[0]+1,s1[1],tx,ty+1,S_C[5]);ln(m[0],m[1],tx,ty+1,S_C[2]);
 if(gl>0&&gl<1){const c=[lerp(x,tx,gl),lerp(yb,ty,gl)],r=w*.5*(1-gl*.5);for(let j=-1;j<=1;j++)ln(c[0]-r,c[1]+r*.5+j,c[0]+r,c[1]-r*.5+j,S_C[5]);}}
SC[16]={s0:120,dur:g=>1700+(g.ext|0),hit:(g,u)=>270+arr(g,u.x,320),draw(g,t){const U=g.U,T0=130;
 if(!g.m){const k=q(t,0,T0+60);if(k>0&&k<1)for(let i=0;i<7;i++){const u=eo(k)-i*.05;if(u<=0)continue;const x=lerp(g.mx,g.xi,u),y=lerp(g.my,g.yb,u);tap(x-3+i,y,x+(r1(i+g.sd)-.5)*U*.3,y-(g.yb-g.my)*.09,.9,.2,CA(i%2?'#ffffff':'#b4c8dc',.8));}}
 each(g,(yb,ri,row)=>{hal(g.xc,yb,g.half*1.1,'#b8cde4',.2*q(t,T0,200)*(1-q(t,1000+(g.ext|0),400)));dustRun(g,yb,t-T0-40,320,R_DSA,thin()?7:12,.3);
  const sw=U*.5,n=ceil((g.x1-g.x0)/sw);for(let p=0;p<2;p++)for(let i=0;i<n;i++){const z=i*5+p*37+g.sd,x=g.x0+(i+.5+(p?.42:0))*sw,h0=T0+arr(g,x,320)+p*70,dn=ei(q(t,h0+560+(g.ext|0)+50*r1(z),210)),k=eo3(q(t,h0,120))*(1-dn);if(k<=.03)continue;blade(x,yb+(p?3:0),U*(p?.2:.26)*(.85+.3*r1(z+1)),U*(p?.72:1.28)*(.72+.42*r1(z+2))*k,((i+p)&1?1:-1)*U*(.24+.22*r1(z+3))*k,q(t,h0+170,300));}
  row.tg.forEach((u,i)=>{const h=t-SC[16].hit(g,u);if(h<0)return;sparks(u.x,u.b-U*.4,20,h,{sd:i*7+g.sd,sp:U*5.2,g:U*8,a0:-PI/2,aw:3,life:480,cols:[WHT,C('#ffe9a8'),C('#ffb04a')],w:.8});if(h<120)boom(u.x,u.y,U*.4*(1-h/120)+2,8,i+g.sd,[S_C[3],S_C[4],S_C[5]],{lo:.35,sh:2});});});}};

/* 17 페어리: 파스텔빛 별똥별이 쏟아져 내려요 */
function starRain(g,t,o){const U=g.U,FT=o.ft||330,dx=U*.95;const one=(x,yl,T,z,b)=>{const k=(t-T+FT)/FT;if(k<=0)return;const s=o.spr[z%o.spr.length],c=o.cols[z%o.cols.length];if(k<1){const X=x-dx*(1-k),Y=lerp(-U*.4,yl-U*(b?.42:.12),k),L=U*(b?.95:.6)*min(1,k*2);if(o.tail)for(let j=0;j<(b?3:2);j++){const v=(j-(b?1:.5))*1.4;tap(X+v,Y-1,X-dx/FT*300*L/U*.33+v*.3,Y-L,(b?1.2:.8)-.2*j,.15,CA(j===1?'#ffffff':c,.75));}if(b)hal(X,Y,U*.42,c,.5);spr(s,X,Y,{rot:o.spin?t*.006*(z&1?1:-1):0,sc:b?1.25:.9});return;}
  const h=t-T;if(h<700){if(h<200&&b){hal(x,yl-U*.4,U*.8,c,.5*(1-h/200));}sparks(x,yl-U*(b?.42:.12),b?16:6,h,{sd:z*3,sp:U*(b?3.6:2.2),g:U*2.6,life:600,dr:2.6,cols:[WHT,C(c),C(o.dk)],w:b?1:.7,ln:26});if(b&&o.bit)bits(x,yl-U*.4,7,h,{sd:z*5,sp:U*2.4,g:U*2.6,life:680,dr:2,a0:-PI/2,aw:3.6,sway:4},(X,Y,ro,i,kk)=>spr(o.bit,X,Y,{rot:ro,sc:.95,er:q(kk,.65,.35)}));}};
 const n=o.n||(thin()?14:26);for(let i=0;i<n;i++){const z=i*7+g.sd,rw=g.rows[i%g.rows.length];one(lerp(g.x0,g.x1,r1(z)),rw.b-U*.5*r1(z+1),260+r1(z+2)*820,z,0);}g.tg.forEach((u,i)=>{for(let j=0;j<2;j++)one(u.x+(j?(r1(i+g.sd)-.5)*U*.6:0),u.b,o.hit(g,u)+j*210,i*5+j+g.sd,1);});}
const FA_C=['#ffe88a','#ffb8e0','#b8e4ff'];
SC[17]={dur:()=>1800,hit:(g,u)=>340+ord(g,u)*min(110,440/g.tg.length),draw(g,t){const a=q(t,60,260)*(1-q(t,1200,560));each(g,yb=>{hal(g.xc,yb-g.U*.5,g.half*1.25,'#ff9ad2',.26*a);for(let i=0;i<(thin()?5:9);i++){const p=(t*.0004+r1(i+g.sd))%1;hal(lerp(g.x0,g.x1,r1(i*3+g.sd)),yb-g.U*(.1+.7*p),g.U*(.4+.3*p),i%3?'#ffb8e0':'#c8d8ff',.26*sin(p*PI)*a);}});starRain(g,t,{hit:SC[17].hit,spr:STS,cols:FA_C,dk:'#e07ab8',tail:1,bit:PET,spin:0});}};
/* 나옹: 금화가 쏟아져요 */
const COINS={dur:()=>1800,hit:SC[17].hit,draw(g,t){const U=g.U,a=q(t,60,260)*(1-q(t,1200,560));each(g,yb=>hal(g.xc,yb-U*.5,g.half*1.2,'#ffd23a',.24*a));const n=thin()?26:46;for(let i=0;i<n;i++){const z=i*7+g.sd,big=i<g.tg.length*3,u=g.tg[i%g.tg.length],x=big?u.x+(r1(z)-.5)*U*.8:lerp(g.x0,g.x1,r1(z)),yl=big?u.b:g.rows[i%g.rows.length].b,T=big?SC[17].hit(g,u)+floor(i/g.tg.length)*120:220+r1(z+2)*820,k=(t-T+300)/300;if(k<=0)continue;const fr=CNS[floor(t/60+i)&3];if(k<1){spr(fr,x-U*.25*(1-k),lerp(-6,yl-2,k*k*.7+k*.3),{sc:1});continue;}const h=(t-T)/1000,b=U*(1.9-.9*r1(z+3)),y=yl-2-(b*h-U*5.2*h*h),dn=q(t-T,520,260);if(y>yl-1||dn>=1){if(dn<1)spr(CNS[0],x+(r1(z+4)-.5)*U*.7*min(.36,h),yl-2,{sc:1,a:1-dn});continue;}spr(fr,x+(r1(z+4)-.5)*U*.7*h,y,{sc:1});if(h<.12&&i%2===0)for(const[d,e]of[[2,0],[-2,0],[0,2],[0,-2]])pset(x+d,yl-3+e,C('#fff6b8'));}}};
/* 이브이: 하트와 별이 쏟아져요 */
const HEARTS={dur:()=>1800,hit:SC[17].hit,draw(g,t){const a=q(t,60,260)*(1-q(t,1200,560));each(g,yb=>hal(g.xc,yb-g.U*.5,g.half*1.2,'#ffb8d8',.26*a));starRain(g,t,{hit:SC[17].hit,spr:[HRT,HRT,STS[0]],cols:['#ffb8d8','#ffd0e6','#ffe88a'],dk:'#e07ab8',tail:1,bit:PET});}};

/* ---------- 힘 모으기 : 속성 알갱이가 땅과 하늘에서 몸으로 모여요 ---------- */
const MOTE={1:(x,y,i,a)=>{pset(x,y,CA(i%3?'#ffb04a':'#fff0b0',a));if(i&1)pset(x,y+1,CA('#ff6a22',a*.8));},2:(x,y,i,a)=>{pset(x,y,CA('#e4f8ff',a));pset(x,y+1,CA('#6fc4f6',a));},3:(x,y,i,a,ro)=>spr(i%3?LF2:LF1,x,y,{rot:ro,sc:.8,a}),5:(x,y,i,a,ro)=>{if(i%4===0)spr(SNW,x,y,{rot:ro,a});else pset(x,y,CA('#ffffff',a));},8:(x,y,i,a)=>{if(i%2)rock(x,y,1.5+r1(i),i,i,E_C.slice(0,5));else pset(x,y,CA('#dcb06e',a));},9:(x,y,i,a,ro)=>spr(LF2,x,y,{rot:ro,sc:.8,a}),12:(x,y,i,a)=>{if(i%2)rock(x,y,1.5+r1(i),i,i,K_RCK);else pset(x,y,CA('#d8bf96',a));},17:(x,y,i,a,ro)=>{if(i%3===0)spr(PET,x,y,{rot:ro,a});else pset(x,y,CA(i%2?'#ffe88a':'#ffd0ea',a));}};
function charge(g,ty,T,CH,dur){const th=TH[ty],s=g.src,U=g.U,R=s.r,a=min(q(T,0,280),1-q(T,dur-460,460));if(a>0&&!g.noDim)P.fill(th.v,(g.dimA||.32)*a);if(CH<=0||T>CH+90)return;const k=q(T,0,CH),e=ei(k),o=1-q(T,CH,90);
 hal(s.x,s.y,R*(1.35+.55*e),th.m,(.14+.36*e)*o);
 // 발밑에서 번지는 흙먼지와 떠오르는 작은 돌: 땅이 울려요
 for(let i=0;i<4;i++){const p=((T+i*170)%680)/680,sd=i+floor((T+i*170)/680)*4;if(T<120)break;const sg=i&1?1:-1;if(g.gm)mist(s.x+sg*R*(.45+.8*p),s.b-R*(.08+.08*p),R*(.26+.24*p),R*(.12+.1*p),sd+g.sd,.42*sin(p*PI)*o,M_DST);else puff(s.x+sg*R*(.45+.7*p),s.b-1-p*2,R*(.1+.08*r1(sd)),p,R_DST,sd+g.sd,{nz:G.N8});}
 const n=thin()?16:30,m=MOTE[ty],c1=C(th.c),c2=C(th.m);for(let i=0;i<n;i++){const z=i*7+g.sd,st=r1(z)*.62,u=(k-st)/(1-st);if(u<=0||u>=1)continue;const s2=i&1?1:-1,an=(i%3===0?-PI/2:PI/2)+(r1(z+1)-.5)*2.7,d=R*(1.5+1.1*r1(z+2))*(1-u*u),w=s2*u*(1-u)*R*1.1,x=s.x+cos(an)*d-sin(an)*w,y=s.y+sin(an)*d*.8+cos(an)*w*.5,al=min(1,u*4)*min(1,(1-u)*5)*o;if(al<.1)continue;if(m)m(x,y,i,al,u*7+z);else{const d2=R*(1.5+1.1*r1(z+2))*(1-pow(max(0,u-.07),2)),w2=s2*max(0,u-.07)*(1-u)*R*1.1;tap(x,y,s.x+cos(an)*d2-sin(an)*w2,s.y+sin(an)*d2*.8+cos(an)*w2*.5,.7,.2,CA(i%3?th.c:th.m,al));}}
 if(e>.25)hal(s.x,s.y,R*.62*e,th.c,.42*e*o);}

/* ---------- 한 번에 틀기 ---------- */
/* o: ch 힘 모으는 시간 · onRel 터지는 순간 · onHit(i) i번째가 맞는 순간 · sc 특별 장면. 돌려주는 값: 마지막으로 맞는 시각과 전체 길이(ms)
   o.main={u 가운데 상대 · ot 나머지 · t [날아가기 시작 · 처음 닿음 · 가장 크게 맞음](ms) · go() 기술 부르기 · onHit()} : 힘을 다 모은 순간 기술이 날아가고, 닿은 자리에서 장면이 양옆으로 번져요 */
function strike(ty,g,o){o=o||{};const sc=o.sc||SC[ty]||SC[0],CH=o.ch||0,M=o.main,ev=[];if(o.onRel)ev.push([CH,o.onRel]);if(o.ev)for(const e of o.ev)ev.push(e);
 let gs=g,tc=CH,s0=0,hs,last=CH;if(M){const t0=max(0,CH-M.t[0]),th=t0+M.t[2];gs=M.ot.length?sideGeo(g,M.u,M.ot):null;if(gs)gs.ext=max(0,M.t[2]-M.t[1]-450);tc=t0+M.t[1];s0=sc.s0||0;last=th;ev.push([t0,M.go],[th,M.onHit]);}
 hs=gs?gs.tg.map(u=>tc+max(M?20:0,round(sc.hit(gs,u))-s0)):[];hs.forEach((h,i)=>ev.push([h,()=>{if(o.onHit)o.onHit(i,gs.tg[i]);}]));last=max(last,...hs);
 const dur=max(last+460,gs?tc-s0+sc.dur(gs):0);play(dur,T=>{charge(g,ty,T,CH,dur);if(gs&&T>=tc)sc.draw(gs,T-tc+s0);},ev);return{last,dur,hs};}

/* ---------- 거다이맥스 일제 공격 ---------- */
/* 기술 이름: 포켓몬마다 정해진 거다이 기술. 게임 속 속성이 다른 포켓몬은 그 속성의 다이 기술 이름을 써요 */
const GNAME={3:'거다이편달',6:'거다이옥염',9:'거다이포격',12:'거다이고혹',25:'거다이만뢰',52:'거다이금화',68:'거다이회심격',94:'거다이환영',99:'거다이포말',131:'거다이선율',133:'거다이포옹',143:'거다이재생',569:'거다이악취',809:'거다이융격',812:'거다이난타',815:'거다이화염구',818:'거다이저격',823:'거다이풍격',834:'거다이암진',839:'거다이분석',841:'거다이산격',842:'거다이감로',844:'거다이사진',849:'거다이감전',851:'거다이백화',861:'거다이수마',869:'거다이단원',879:'거다이강철진',892:'거다이일격',890:'무한다이빔'},
 DNAME=['다이어택','다이번','다이스트림','다이그래스','다이썬더','다이아이스','다이너클','다이애시드','다이어스','다이제트','다이사이코','다이웜','다이록','다이할로우','다이드라군','다이아크','다이스틸','다이페어리'];
const SND_=(n,o)=>{try{SND.go(n,o||{pr:1,vary:0});}catch(e){}};
/* 맞은 포켓몬이 짧게 떨려요 */
const jolt=(el,big)=>{try{const a=big?6:4;el.animate([{transform:'translate(0,0)',filter:'brightness(1.5)'},{transform:`translate(${-a}px,1px)`,filter:'brightness(1.3)',offset:.2},{transform:`translate(${a*.8}px,-1px)`,offset:.45},{transform:`translate(${-a*.4}px,0)`,offset:.7},{transform:'translate(0,0)',filter:'none'}],{duration:big?460:360,easing:'ease-out'});}catch(e){}};
/* 기술 이름표: 얼굴을 가리지 않게 발밑에. 거다이맥스가 아닌 몬스터(야생 메가진화의 전체 공격)는 제 기술 이름으로 */
const tag=(id,ty,sk,el,ok)=>{try{skName({n:el.classList.contains('gmax')?GNAME[id]||DNAME[ty]:sk.n||DNAME[ty],t:id===52?0:ty},el.querySelector('.us')||el,ok?1.5:.6,false);}catch(e){}};
/* 가운데 한 방으로 쓸 기술: 제 전용 기술. 없는 몬스터는 같은 속성에서 어울리는 기술을 빌려요 (나옹은 금화 소나기가 주인공이라 그대로) */
const BORROW={99:'hydrocannon',812:'tapubulu',818:'aquaspiral',823:'tornadus',826:'bugbuzz',834:'hydrocannon',839:'stoneedge',841:'solarbeam',842:'petalstorm',849:'thunder100k',851:'daimonji',879:'cometpunch',884:'cometpunch'};
function mainOf(id,sk){let k=sk&&sk.sig?sk:null;try{const f=BORROW[id];if(!k&&f){const n=Object.keys(SIG).find(i=>SIG[i].fx===f&&!SIG[i].was);if(n)k=Object.assign({},sk,SIG[n],{sig:1,bfx:sk.fx,bm:sk.m});}
 return k&&SIGFX[k.fx]&&!(skLite()&&SKLITE_HEAVY.has(k.fx))?k:null;}catch(e){return null;}}
/* 기술마다 [날아가기 시작 · 처음 닿음(여기서 옆으로 번져요) · 가장 크게 맞음] ms. 소리 시간표(sig-sfx.js)에서 읽고, 눈으로 보고 다듬은 것만 여기에 */
const BEAT={psycho:[440,1300,1792],pyroball:[560,1125,1125]};
const beatOf=k=>BEAT[k]||window.SKSND&&SKSND.beat&&SKSND.beat(k)||[450,1000,1100];
/* 거다이맥스 포켓몬(srcEl)이 상대 모두(tgtEls)를 한 번에 공격해요: 힘 모으기 → 가운데 상대에게 전용 기술이 거대하게 한 방 → 닿은 자리에서 속성 장면이 양옆으로 번지며 나머지를 덮쳐요.
   pw가 1보다 작으면(틀린 답) 작고 약하게. 못 그리면 null → 부른 쪽이 보통 기술로 바꿔요 */
function volley(srcEl,tgtEls,sk,pw,id){if(!srcEl||!tgtEls||!tgtEls.length||pxFxOff())return null;sk=sk||skillOf(0);pw=pw||1.55;const ok=pw>=1,ty=id===890?14:id===131?5:SC[sk.t]?sk.t:0,CH=980,mk=id===52?null:mainOf(id,sk); /* 무한다이노는 무한다이빔, 라프라스는 얼음 */
 if(CLASSIC[id])return classic(srcEl,tgtEls,mk||sk,pw,id);
 return new Promise(res=>{let done=0;const fin=()=>{if(done)return;done=1;try{document.documentElement.classList.remove('megaBusy');}catch(e){}res();};
  try{document.documentElement.classList.add('megaBusy');const g=geo(fxRect(srcEl),tgtEls.map(fxRect));g.gm=1;if(mk)g.dimA=.2;if(!ok){g.U*=.62;g.dimA=.16;}if(id===890){g.et=1;g.mx=g.src.x-g.src.w*.14;g.my=g.src.y+g.src.h*.28;}/* 빛은 가운데 별 모양 핵에서 나와요 */const sx=g.src.x*g.S;g.tg.forEach((u,i)=>{u.el=tgtEls[i];});
   const by=g.tg.slice().sort((a,b)=>a.x-b.x),mu=mk?by[floor((by.length-1)/2)]:null,bt=mk?beatOf(mk.fx):null;let sig=null;
   SND_('b_chG');if(!mk||CH-bt[0]>700)try{window.SKSND&&SKSND.cast(sk.t,pw,false,true,0,sx);}catch(e){} /* 기술마다 제 모으는 소리가 있으면 그 소리로 */
   tag(id,ty,sk,srcEl,ok);
   /* 몸을 낮췄다가 힘을 터뜨리며 앞으로 내지르고 돌아와요 */
   const d=g.up?1:-1;try{srcEl.animate([{transform:'translateY(0) scale(1)'},{transform:`translateY(${3*d}px) scale(1.015,.97)`,offset:.3},{transform:`translateY(${4*d}px) scale(1.02,.955)`,offset:.6},{transform:`translateY(${-9*d}px) scale(1,1.035)`,offset:.68},{transform:`translateY(${-6*d}px) scale(1,1.02)`,offset:.82},{transform:'translateY(0) scale(1)'}],{duration:CH/.62,easing:'ease-out'});}catch(e){}
   const boomN=()=>{if(!ok)return;try{window.SKSND&&SKSND.epicBoom(sk.t,0);}catch(e){}F.hold(50);shakeBoard();};
   const main=mk?{u:mu,ot:by.filter(u=>u!==mu),t:bt,go(){try{const r=fxRect(mu.el),x=r.left+r.width/2,y=r.top+r.height/2,[x0,y0]=shotFrom(g,srcEl,x,id);
     sig=Promise.resolve(SIGFX[mk.fx]({x0,y0,x1:x,y1:y,R:max(24,skCap(min(r.width,r.height)/2,44,62))*(ok?1.7:1.15),pw:min(2.1,pw*1.15),cb:false,epic:false,k:mk,toEl:mu.el,fromEl:srcEl,nocharge:1,soft:1})).catch(e=>{console.warn('gmax main',e);});}catch(e){console.warn('gmax main',e);sig=Promise.resolve();}},
    onHit(){jolt(mu.el,ok);boomN();if(ok)try{screenShake(8);}catch(e){}}}:null;
   const r=strike(ty,g,{ch:CH,main,sc:id===52?COINS:id===133?HEARTS:null,onRel(){SND_('b_rel',{pr:1,rate:ok?1:1.2,vary:0});if(!mk)boomN();else if(ok)shakeBoard();},onHit(i,u){try{window.SKSND&&SKSND.hit(sk.t,pw,true,true,0,u.x*g.S);}catch(e){}jolt(u.el,ok);if(ok&&!mk&&i===g.tg.length-1)try{screenShake(5);}catch(e){}}});
   /* 마지막으로 맞은 바로 뒤에 피해 숫자가 떠요 (보스 공격과 같은 박자). 가운데 한 방이 아직 안 끝났으면 끝날 때까지 */
   setTimeout(()=>{if(sig)sig.then(fin,fin);else fin();},r.last+(mk&&!main.ot.length?120:300));setTimeout(fin,5200);
  }catch(e){console.warn('ultfx volley',e);fin();}});}
/* 가운데 한 방이 나가는 자리(px): 입·포구를 아는 몬스터는 거기서, 아니면 머리께에서. 이상해꽃은 등의 꽃에서 나와요 */
function shotFrom(g,el,tx,id){const r=spriteRect(el),cx=r.left+r.width/2;if(id===890)return[g.mx*g.S,g.my*g.S];const k=(GM=>GM&&MOUTH[GM+id])(typeof GM_BASE!=='undefined'?GM_BASE:0);if(k&&id!==3&&el.classList.contains('gmax')){mouth(g,el);return[g.mx*g.S,g.my*g.S];}return[cx+Math.sign(tx-cx)*r.width*.16,r.top+r.height*.32];}

/* ---------- 예전 일제 공격 ----------
   선생님이 '이전이 좋다'고 고르신 피카츄·사다이사와, 같은 번개 장면이던 스트린더는 예전 연출 그대로 나와요
   (마법진 → 빛기둥 → 'G-MAX!' → 한 마리씩 조준해서 쏘기 → 다 함께 충격파) */
const CLASSIC={25:1,844:1,849:1};
const GM_FONT={G:['.####','#....','#....','#..##','#...#','#...#','.###.'],'-':['.....','.....','.....','#####','.....','.....','.....'],M:['#...#','##.##','#.#.#','#.#.#','#...#','#...#','#...#'],A:['.###.','#...#','#...#','#####','#...#','#...#','#...#'],X:['#...#','#...#','.#.#.','..#..','.#.#.','#...#','#...#'],'!':['..#..','..#..','..#..','..#..','..#..','.....','..#..']};
const GM_TTL_CH=new Map();
function gmTitleDraw(P,k,gx,gy,sc,col,c2,dk,lt){lt=lt||col;const txt='G-MAX!',pop=k<.18?PXF.ez.out(k/.18):1,z=sc*(k<.18?(.4+.6*pop)+(.25*(1-pop)):1+Math.sin(k*9)*.03);
 const w=txt.length*6-1,x0=gx-w*z/2,y0=gy-3.5*z,sh=k<.5?Math.round((1-k*2)*3*Math.sin(k*70)):0,al=k>.78?Math.max(0,(1-k)/.22):1;
 P.halo(gx,gy,w*z*.62,col,.5*al*pop);P.halo(gx,gy,w*z*.3,'#ffffff',.22*al*pop);
 const run=(ci,j,fn)=>{const r=GM_FONT[txt[ci]][j];for(let i=0;i<5;i++){if(r[i]!=='#')continue;let e=i;while(e+1<5&&r[e+1]==='#')e++;fn(i,e-i+1);i=e;}};
 const key=`${col}|${c2}|${dk}|${lt}`;let sp=GM_TTL_CH.get(key);
 if(!sp){if(GM_TTL_CH.size>40)GM_TTL_CH.clear();const pad=4,zs=2,cv=document.createElement('canvas');cv.width=w*zs+pad*2;cv.height=7*zs+pad*2;const g=cv.getContext('2d');
  const rc=(x,y,rw,rh,c)=>{g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),Math.max(1,Math.round(rw)),Math.max(1,Math.round(rh)));};
  const put=(ox,oy,c)=>{for(let ci=0;ci<txt.length;ci++)for(let j=0;j<7;j++)run(ci,j,(i,n)=>rc(pad+(ci*6+i)*zs+ox,pad+j*zs+oy,n*zs,zs,c));};
  put(zs*.9,zs*.9,'rgba(10,0,20,.55)');for(const [ox,oy] of [[-1,0],[1,0],[0,-1],[0,1],[-1,-1],[1,1],[-1,1],[1,-1]])put(ox*zs*.6,oy*zs*.6,dk);
  const rowC=['#ffffff','#ffffff',lt,lt,col,col,c2];
  for(let ci=0;ci<txt.length;ci++)for(let j=0;j<7;j++)run(ci,j,(i,n)=>rc(pad+(ci*6+i)*zs,pad+j*zs,n*zs,zs,rowC[j]));
  for(let ci=0;ci<txt.length;ci++)run(ci,0,(i,n)=>rc(pad+(ci*6+i)*zs,pad-zs*.25,n*zs,Math.max(1,zs*.3),'#ffffff'));
  sp={cv,ox:pad,oy:pad};GM_TTL_CH.set(key,sp);}
 P.blit(sp.cv,x0+sh,y0,{a:al,sc:z/2,ox:sp.ox,oy:sp.oy});
 P.ga(al);
 if(k>.12&&k<.6){const t=(k-.12)/.48,sx2=x0+t*w*z;P.ga(.8*al);for(let j=0;j<7;j++)P.rect(sx2+j*z*.4-z,y0+j*z,z*.8,z,'#ffffff');}
 // 반짝이는 별빛
 if(k>.14){for(let i=0;i<9;i++){const ph=(k*3.2+PXF.hz(i)*3)%1,s=ph<.5?Math.round(ph*2*3):Math.round((1-ph)*2*3);if(s<1)continue;PXF.spark4(x0+PXF.hz(i+7)*w*z,y0-z*1.2+PXF.hz(i+3)*(7*z+z*2.4),Math.min(4,s),i%2?'#ffffff':lt,col);}}
 P.ga(1);}
function classic0(srcEl,tgtEls,sk,pw,id){
 sk=sk||skillOf(0);pw=pw||1.55;
 /* 대표 포켓몬은 고유 기술(예: 리자몽 불대문자)을 그대로 써요. 저사양에서 무거운 기술은 같은 속성의 기본 기술로 바꿔요 */
 const sigOK=!!(sk.sig&&SIGFX[sk.fx]&&!(skLite()&&SKLITE_HEAVY.has(sk.fx))),bsk=sk.sig?Object.assign({},sk,{sig:0,fx:sk.bfx,m:sk.bm}):sk,pend=[],heavySig=!!sigOK;
 if(pxFxOff()||!srcEl||!tgtEls.length)return null;
 return new Promise(res0=>{let busy=0;const res=()=>{if(busy){busy=0;try{document.documentElement.classList.remove('megaBusy');}catch(e){}}res0();};try{
  /* 필살 연출 동안 뒤쪽 화면의 CSS 애니메이션(빛무리 등)은 잠시 멈춰서 그리는 양을 줄여요 */
  try{document.documentElement.classList.add('megaBusy');busy=1;}catch(e){}
  const F=PXF,S0=F.S(),P=F.P,ez=F.ez,hz=F.hz,W=VW(),H=VH(),big=pw>=1;
  const col=bossBright(TYPE_COL[sk.t]||sk.c2||'#ff6a5f'),lt=sk.c||'#ffffff',dp=sk.c2||col,c2=shade(col,.6),dk=shade(col,.35);
  const r=zRect(srcEl),sx=r.left+r.width/2,sy=r.top+r.height*.45,CH=980;
  const us=tgtEls.map(el=>{const rr=fxRect(el);return{el,r:rr,x:rr.left+rr.width/2,y:rr.top+rr.height/2};}).sort((a,b)=>a.x-b.x);
  const fy=us.reduce((t,u)=>t+u.y,0)/us.length,mid=Math.floor((us.length-1)/2),sigSet=new Set(us.map((_,i)=>i).sort((a,b)=>Math.abs(a-mid)-Math.abs(b-mid)).slice(0,heavySig?1:3)); /* 고유 기술은 정중앙 1마리에게만 크게, 나머지는 가벼운 기본 기술 (한꺼번에 너무 많이 그리면 렉이 걸려요) */
  SND.go('b_chG',{pr:1,vary:0});
  try{window.SKSND&&SKSND.cast(sk.t,pw,false,true,0,sx);}catch(e){}
  tag(id,sk.t,sk,srcEl,big);
  try{srcEl.animate([{transform:'scale(1)',filter:'none'},{transform:'scale(1.06)',filter:'brightness(1.3)',offset:.65},{transform:'scale(1.03)',filter:'brightness(1.65)'}],{duration:CH,easing:'ease-in-out'});}catch(e){}
  // ① 화면이 가라앉고, 가장자리가 어두워져요
  F.add(0,CH+260,0,0,(P_,p,k)=>{const a=Math.min(1,p.age/420)*(p.age>CH?Math.max(0,1-(p.age-CH)/260):1);P.fill('#0e0018',.46*a);P.halo(sx/S0,sy/S0,Math.max(W,H)/S0*.55,col,.16*a);},{nf:1});
  // ② 발밑 마법진 (겹쳐 도는 점선 고리 + 팔각 별 + 룬)
  {const gyC=r.top+r.height*.92,RX=Math.max(r.width*.9,66);
   F.add(0,CH+900,sx,gyC,(P_,p,k,gx,gy)=>{const ap=Math.min(1,p.age/460),a=ap*(p.age>CH+60?Math.max(0,1-(p.age-CH-60)/420):1);if(a<=.02)return;
    const rx=RX/S0*ez.out(ap)*(p.age>CH?1+.18*Math.min(1,(p.age-CH)/200):1),ry=rx*.34,t=p.age*.001;
    P.halo(gx,gy,rx*.95,col,.2*a*(p.age>CH?0:1));P.ga(a);
    const ringPts=(R,spin,dash,c,c3)=>{const n=Math.min(P.thin?28:48,Math.max(20,Math.round(R*(P.thin?1.5:2.2))));for(let i=0;i<n;i++){const an=i/n*6.2832+spin*t;if(((i+Math.floor(spin*t*8))%dash)>=dash-2)continue;P.px(gx+Math.cos(an)*R,gy+Math.sin(an)*R*.34,(i%7===0)?'#ffffff':(i%2?c:c3));}};
    ringPts(rx,.7,6,lt,col);ringPts(rx*.9,-.5,4,col,c2);ringPts(rx*.58,1.1,5,'#ffffff',lt);
    const R8=rx*.9,pts=[];for(let i=0;i<8;i++){const an=i/8*6.2832+t*.35;pts.push([gx+Math.cos(an)*R8,gy+Math.sin(an)*R8*.34]);}
    P.ga(a*.85);for(let i=0;i<8;i++){const A=pts[i],B=pts[(i+3)%8];P.line(A[0],A[1],B[0],B[1],i%2?col:lt,1);}
    for(let i=0;i<16;i++){const an=i/16*6.2832-t*.5,c=Math.cos(an),s=Math.sin(an);P.line(gx+c*rx*.93,gy+s*rx*.93*.34,gx+c*rx*1.06,gy+s*rx*1.06*.34,i%4===0?'#ffffff':lt,1);}
    P.ga(1);},{nf:1});
   // ③ 마법진에서 솟는 빛기둥
   F.add(160,CH+700,sx,gyC,(P_,p,k,gx,gy)=>{const ap=Math.min(1,p.age/520),rel=p.age>CH-160?Math.min(1,(p.age-CH+160)/240):0,fo=p.age>CH+160?Math.max(0,1-(p.age-CH-160)/540):1,a=ap*fo;if(a<=.02)return;
    const top=Math.max(0,sy/S0-92),wd=(RX/S0*.2+rel*RX/S0*.32)*(.7+.3*Math.sin(p.age*.03)),hh=gy-top;
    if(hh>1){P.vfade(gx,top,hh,wd*.45,wd,col,.55*a,.85,0);P.vfade(gx,top,hh,wd*.2,wd*.45,lt,.5*a,.85,0);P.vfade(gx,top,hh,wd*.07,wd*.15,'#ffffff',.45*a,.85,0);}
    P.ga(a);for(let i=0;i<22;i++){const u=(p.age*.0006*(.6+hz(i)*.8)+hz(i+4))%1,x=gx+(hz(i+9)-.5)*wd*2.2,y=gy-u*(gy-top);P.ga(a*(1-u));P.px(x,y,i%3?lt:'#ffffff');}P.ga(1);},{nf:1});}
  // ④ 사방의 빛줄기가 꼬리를 끌며 나선으로 빨려 들어와요
  F.add(0,CH,sx,sy,(P_,p,k,gx,gy)=>{const e=Math.min(1,k*1.04),nj=P.thin?20:30,ntr=P.thin?3:5;
   for(let j=0;j<nj;j++){const a0=hz(j)*6.2832,d0=140+hz(j+5)*120,dir=j%2?1:-1,delay=hz(j+11)*.28,u=Math.max(0,Math.min(1,(e-delay)/(1-delay)));if(u<=0)continue;
    for(let tr=0;tr<ntr;tr++){const uu=Math.max(0,u-tr*.022),ee=uu*uu,d=d0*(1-ee)+5,an=a0+dir*ee*4.2;P.ga((1-tr/ntr)*(.35+.65*k)*(u>.96?(1-u)/.04:1));P.px(gx+Math.cos(an)*d,gy+Math.sin(an)*d*.82,tr===0?'#ffffff':tr<3?(j%2?lt:col):c2);}}
   P.ga(1);
   const rr=7+30*ez.out(k);P.halo(gx,gy,rr*3.1,col,.5);P.halo(gx,gy,rr*1.7,lt,.62);P.disc(gx,gy,Math.round(rr*.62),'#ffffff',true);P.disc(gx,gy,Math.round(rr*.32),'#ffffff');
   for(let i=0;i<4;i++){const an=k*7+i*1.571,d=rr*1.15;F.spark4(gx+Math.cos(an)*d,gy+Math.sin(an)*d*.8,2+(i%2),'#ffffff',col);}},{nf:1});
  // ⑤ 해방!
  setTimeout(()=>{try{
   F.flash('#ffffff','long');F.hold(120);shakeBoard();screenShake(14);
   SND.go('b_rel',{pr:1,vary:0});
   try{window.SKSND&&SKSND.epicBoom(sk.t,0);}catch(e){}
   F.shock(sx,sy,Math.max(W,H)*1.15,col,860,0,4);F.shock(sx,sy,Math.max(W,H)*.9,'#ffffff',720,70,3);F.shock(sx,sy,Math.max(W,H)*.66,lt,640,130,4);F.shock(sx,sy,Math.max(W,H)*.42,dp,520,200,3);
   F.add(0,820,sx,sy,(P_,p,k,gx,gy)=>{const n=P.thin?18:26;for(let i=0;i<n;i++){const an=i/n*6.2832+.07,len=(34+360*ez.out(k))*(.55+hz(i)*.6)*(i%2?1:.7),w=i%3===0?5:i%2?3:2;P.ray(gx,gy,an,len,w,i%3===0?'#ffffff':i%2?lt:col,(1-k)*(i%3===0?.95:.7));}
    P.halo(gx,gy,90*(1-k)+16,'#ffffff',.85*(1-k));P.halo(gx,gy,150*(1-k*.4),col,.45*(1-k));},{nf:1});
   F.debris(sx,r.top+r.height*.9,{n:36,cols:[col,lt,'#ffffff',dk],sp:360,g:540,dur:800,sz:3,sx:r.width*.5});
   // 도트 글자 'G-MAX!'
   {const tcx=W/2/S0,tcy=Math.max(24,Math.min(fy-76,H*.42)/S0),sc=Math.max(2,Math.min(6,Math.floor((W/S0)*.74/35)));F.add(60,1350,0,0,(P_,p,k)=>{gmTitleDraw(P,k,tcx,tcy,sc,col,c2,dk,lt);},{nf:1});}
   // 잔불·빛 가루 (타격 뒤에도 떠올라요)
   {const xa=Math.min(...us.map(u=>u.r.left))-20,xb=Math.max(...us.map(u=>u.r.left+u.r.width))+20;F.add(700,2100,0,0,(P_,p,k)=>{const a=(k<.15?k/.15:1)*(k>.6?(1-k)/.4:1),ne=P.thin?24:36;P.halo((xa+xb)/2/S0,fy/S0+8,(xb-xa)/S0*.5,col,.13*a);
    for(let i=0;i<ne;i++){const u=(k*.85+hz(i*3+1))%1,x=(xa+(xb-xa)*hz(i*3+2))/S0+Math.sin(u*9+i)*4,y=fy/S0+14-u*(H*.22/S0)*(.6+hz(i)*.8);P.ga(a*(1-u));P.px(x,y,u<.3?'#ffffff':i%3?col:lt);if(i%5===0)P.px(x+1,y,col);}
    P.ga(1);for(let i=0;i<8;i++){const ph=(k*2.2+hz(i)*2)%1,s=ph<.5?Math.round(ph*2*3):Math.round((1-ph)*2*3);if(s>=1)F.spark4((xa+(xb-xa)*hz(i+20))/S0,fy/S0-6-hz(i+30)*(H*.1/S0),Math.min(3,s),'#ffffff',lt);}},{nf:1});}
   // ⑥ 기술 고유 이펙트를 모든 상대에게 일제히! (조준 → 발사 → 명중)
   const lock=u=>F.add(0,300,u.x,u.y,(P_,p,k,gx,gy)=>{const e=ez.out(Math.min(1,k*1.5)),rr=Math.max(8,(u.r.width/S0*.8)*(1.9-.95*e)),a=k>.8?(1-k)/.2:1;P.ga(a);P.ring(gx,gy,Math.round(rr),i0(k),1,true);
    const tk=rr+3;for(let q=0;q<4;q++){const an=q*1.5708+k*2.4;P.line(gx+Math.cos(an)*rr,gy+Math.sin(an)*rr,gx+Math.cos(an)*tk,gy+Math.sin(an)*tk,'#ffffff',1);}
    const b=Math.round(rr*.72);for(const[ax,ay]of[[-1,-1],[1,-1],[-1,1],[1,1]]){P.rect(gx+ax*b-(ax>0?3:0),gy+ay*b,4,1,lt);P.rect(gx+ax*b,gy+ay*b-(ay>0?3:0),1,4,lt);}P.ga(1);},{nf:1});
   const i0=k=>k<.5?'#ffffff':lt;
   const noHold=fn=>{const h0=F.hold;F.hold=()=>{};try{fn();}catch(e){}F.hold=h0;};
   const impact=(u,i,lite)=>{try{const x=u.x,y=u.y;F.hit(x,y,col,18);if(!lite){if(!heavySig){F.popRing(x,y,{c:col,c2:c2,w:'#ffffff'},0,11);F.shock(x,y,u.r.width*1.9,'#ffffff',460,0,3);}
     noHold(()=>skBurst(bsk,u.el,big?pw:1,true));
     if(big&&!heavySig&&(i===mid||us.length<=2))noHold(()=>skEpicBurst(bsk,u.el));}
     try{window.SKSND&&SKSND.hit(sk.t,pw,true,true,0,x);}catch(e){}
     try{u.el.animate([{transform:'translate(0,0) scale(1)',filter:'brightness(2.4)'},{transform:'translate(-6px,2px) scale(1.05)',filter:'brightness(1.9)',offset:.18},{transform:'translate(5px,-2px) scale(1.02)',filter:'brightness(1.4)',offset:.42},{transform:'translate(-2px,1px) scale(1)',filter:'brightness(1.15)',offset:.7},{transform:'translate(0,0) scale(1)',filter:'none'}],{duration:620,easing:'cubic-bezier(.2,.7,.3,1)'});}catch(e){}}catch(e){}};
   const streak=(u)=>new Promise(rs=>{F.add(0,280,0,0,(P_,p,k)=>{const e=ez.in(k)*.55+k*.45,t0=Math.max(0,e-.38),ax=(sx+(u.x-sx)*t0)/S0,ay=(sy+(u.y-sy)*t0)/S0,bx=(sx+(u.x-sx)*e)/S0,by=(sy+(u.y-sy)*e)/S0,a=k>.85?(1-k)/.15:1;P.ga(a*.5);P.line(ax,ay,bx,by,dp,9);P.ga(a*.85);P.line(ax,ay,bx,by,col,5);P.ga(a);P.line(ax,ay,bx,by,lt,3);P.line(ax,ay,bx,by,'#ffffff',1);P.ga(a);P.halo(bx,by,14,lt,.7*a);P.ga(1);},{nf:1});setTimeout(rs,290);});
   us.forEach((u,i)=>setTimeout(()=>{try{
     lock(u);
     setTimeout(()=>{try{
      let sp=[sx,sy];
      const fin=()=>impact(u,i);
      if(sigOK&&sigSet.has(i)){try{const rr=spriteRect(srcEl);sp=[rr.left+rr.width/2+Math.sign(u.x-(rr.left+rr.width/2))*rr.width*.16,rr.top+rr.height*.32];}catch(e){}
       const pr=Promise.resolve().then(()=>SIGFX[sk.fx]({x0:sp[0],y0:sp[1],x1:u.x,y1:u.y,R:Math.max(24,skCap(Math.min(u.r.width,u.r.height)/2,44,62))*(heavySig?1.7:1),pw:heavySig?Math.min(2.1,pw*1.15):Math.min(pw,1.8),cb:false,epic:false,k:sk,toEl:u.el,fromEl:srcEl,nocharge:1})).catch(e=>{console.warn('gmax sig fx',e);});
       pend.push(pr);pr.then(()=>impact(u,i,true),()=>impact(u,i,true));}
      else if(bsk.m==='proj'){try{const rr=spriteRect(srcEl);if(bsk.fx==='dragon'||bsk.fx==='fire'||bsk.fx==='water')sp=[rr.left+rr.width/2+Math.sign(u.x-(rr.left+rr.width/2))*rr.width*.16,rr.top+rr.height*.32];}catch(e){}
       Promise.resolve(skShoot(bsk,sp,[u.x,u.y],Math.min(pw,1.8))).then(fin,fin);}
      else if(bsk.m==='sky'){if(bsk.fx==='bolt'){skBolt(bsk,u.x,u.y,pw);setTimeout(fin,100);}else{skRockFall(bsk,u.x,u.y,pw);setTimeout(fin,260+3*45);}}
      else if(bsk.m==='ground'){skUpheave(bsk,u.x,u.y,Math.max(24,skCap(Math.min(u.r.width,u.r.height)/2,44,62)),pw);setTimeout(fin,220);}
      else{streak(u).then(fin,fin);}
     }catch(e){}},220);
   }catch(e){}},140+i*120));
  }catch(e){console.warn('gmaxFinisherFx rel',e);}},CH);
  setTimeout(()=>{Promise.race([Promise.all(pend),new Promise(r=>setTimeout(r,4500))]).then(()=>res(),()=>res());},CH+140+us.length*120+220+700+500);
 }catch(e){console.warn('gmaxFinisherFx',e);res();}});}
function classic(srcEl,tgtEls,sk,pw,id){const p=classic0(srcEl,tgtEls,sk,pw,id),ok=pw>=1;return p&&p.then(()=>{tgtEls.forEach(el=>{try{evoImpact(el,id,sk.t,pw,ok,pw>=1.7,true);}catch(e){}});});}

/* ---------- 보스전 : 전체 공격 · 예고 · 흥분/발악 ----------
   같은 18가지 장면을 써서 보스 속성마다 다르게 보여요. 이름은 그림에 맞춘 우리 게임 이름이에요 */
const BNAME=['포효 충격파','불바다','큰 파도','덩굴 습격','낙뢰 폭풍','얼음 기둥','연속 주먹','독늪 분출','땅 가르기','회오리바람','오로라 염력','빛나는 나비 떼','바위 소나기','도깨비불','용의 대광선','검은 불꽃','강철 가시','별똥별 소나기'];
/* 그림 상자 안에서 포켓몬 몸이 진짜로 있는 자리. 꼬리나 빈 곳 때문에 가운데가 어긋나지 않게 해요. 크기 정보는 전투 화면을 그릴 때 미리 받아 두고, 아직 없으면 그림 상자를 그대로 써요 */
const BB=new Map(),imOf=el=>el&&el.querySelector?el.querySelector('.sp img'):null;
function bodyPre(el){try{const im=imOf(el),s=im&&(im.currentSrc||im.src);if(!s||BB.has(s)||typeof gifBBox!=='function')return;BB.set(s,null);gifBBox(s).then(b=>BB.set(s,b));}catch(e){}}
function bodyRect(el){const r=fxRect(el);try{const im=imOf(el),b=im&&BB.get(im.currentSrc||im.src);if(!b||!(r.width>8))return r;const f=min(r.width/b.w,r.height/b.h),cs=getComputedStyle(im),fl=/^matrix\(-/.test(cs.transform),oy=/ (\d+)%/.exec(cs.objectPosition),l=r.left+(r.width-b.w*f)/2,t=r.top+(r.height-b.h*f)*(oy?+oy[1]/100:.5);return{left:l+(fl?b.w-1-b.x1:b.x0)*f,top:t+b.y0*f,width:(b.x1-b.x0+1)*f,height:(b.y1-b.y0+1)*f};}catch(e){return r;}}
/* 기술이 나가는 입(또는 손) 자리: 몸 상자 왼쪽 위에서 [가로 %, 세로 %]. 여기 없는 포켓몬은 몸 가운데에서 나가요 */
const MOUTH={6:[23,43],59:[28,31],136:[9,70],146:[48,28],149:[35,30],150:[14,34],157:[40,38],244:[20,35],250:[27,35],257:[43,22],330:[9,34],373:[27,55],380:[25,30],381:[6,43],382:[48,62],383:[20,38],384:[34,36],392:[30,45],445:[42,20],467:[47,35],483:[20,31],484:[11,21],485:[45,42],487:[30,20],493:[10,18],500:[45,25],612:[22,25],635:[32,42],643:[36,17],644:[36,36],646:[6,74],655:[52,25],706:[36,20],718:[30,40],721:[50,68],727:[55,20],784:[28,23],800:[60,25],806:[47,20],815:[45,25],851:[35,32],887:[12,16],895:[47,58],911:[12,50],936:[42,22],937:[50,25],994:[47,25],998:[40,16],1005:[48,47],1008:[47,36],1020:[45,45],10301:[48,34],19150:[14,34],20003:[50,84],20006:[34,30],20009:[90,31],20812:[50,74],20815:[43,70],20890:[36,78],20892:[45,38]};
function mouth(g,el){try{const im=imOf(el),m=im&&MOUTH[+(im.dataset.mgid||im.dataset.id)||0];if(!m)return;const fl=/^matrix\(-/.test(getComputedStyle(im).transform);g.mx=g.src.x+g.src.w*((fl?1-m[0]/100:m[0]/100)-.5);g.my=g.src.y+g.src.h*(m[1]/100-.5);}catch(e){}}
const mine=()=>[...document.querySelectorAll('#myLane .slot .unit')],spOf=el=>el.querySelector('.sp')||el;
/* 보스(srcEl)가 우리 포켓몬 모두를 공격해요. 못 그리면 null. 약속(Promise)은 마지막 포켓몬이 맞은 바로 뒤에 끝나요 */
function bossHit(srcEl,ty,big){const els=mine();if(!srcEl||!els.length||pxFxOff()||!SC[ty])return null;
 return new Promise(res=>{let done=0;const fin=()=>{if(!done){done=1;res();}};
  try{const CH=760,g=geo(bodyRect(srcEl),els.map(fxRect)),sx=g.src.x*g.S,pw=big?1.55:1.25;mouth(g,srcEl);if(big)g.dimA=.4;else g.U*=.9;
   SND_('b_chB');try{window.SKSND&&SKSND.cast(ty,pw,false,!!big,0,sx);}catch(e){}
   try{skName({n:BNAME[ty],t:ty},spOf(srcEl),pw,false);}catch(e){}
   const d=g.up?1:-1;try{spOf(srcEl).animate([{transform:'translateY(0) scale(1)'},{transform:`translateY(${3*d}px) scale(1.02,.965)`,offset:.32},{transform:`translateY(${4*d}px) scale(1.03,.95)`,offset:.6},{transform:`translateY(${-11*d}px) scale(1.05)`,offset:.69},{transform:`translateY(${-7*d}px) scale(1.03)`,offset:.82},{transform:'translateY(0) scale(1)'}],{duration:CH/.62,easing:'ease-out'});}catch(e){}
   const r=strike(ty,g,{ch:CH,onRel(){SND_('b_rel',{pr:1,rate:big?.88:1,vary:0});if(big)try{window.SKSND&&SKSND.epicBoom(ty,0);}catch(e){}F.hold(50);shakeBoard();},onHit(i){const u=g.tg[i];try{window.SKSND&&SKSND.hit(ty,pw,true,!!big,0,u.x*g.S);}catch(e){}jolt(els[i],big);if(i===g.tg.length-1)try{screenShake(big?7:4);}catch(e){}}});
   setTimeout(fin,r.last+300);
  }catch(e){console.warn('ultfx boss',e);fin();}});}
/* 예고: 보스가 숨을 들이마시며 힘을 모으고, 우리 포켓몬 발밑에 점선 고리와 느낌표가 떠요 */
/* 머리 위에 뜨는 말풍선 표정: 느낌표 · 화남 (꼬리가 아래를 가리켜요) */
const EMO=ic=>{const B0=['..ooooooooo..','.owwwwwwwwwo.','owwwwwwwwwwwo','owwwwwwwwwwwo','owwwwwwwwwwwo','owwwwwwwwwwwo','owwwwwwwwwwwo','owwwwwwwwwwwo','owwwwwwwwwwwo','owwwwwwwwwwwo','owwwwwwwwwwwo','.owwwwwwwwwo.','..ooowwwooo..','....owwo.....','.....oo......'].map(r=>r.split(''));ic.forEach((r,y)=>[...r].forEach((c,x)=>{if(c!=='.')B0[y+2][x+2]=c;}));return mkS(B0.map(r=>r.join('')),{o:'#4a3f55',w:'#fffdf6',r:'#ee3b2c',d:'#b3221c'});},
 EXS=mkS(['.ooooooo.','owwwwwwwo','owwrrrwwo','owwrrrwwo','owwrrrwwo','owwwrwwwo','owwwwwwwo','owwrrrwwo','owwwwwwwo','.oowwwoo.','...owo...','....o....'],{o:'#4a3f55',w:'#fffdf6',r:'#ee3b2c'}),EXC=EMO(['...rrr...','...rrr...','...rrr...','...rrr...','...rrd...','....r....','.........','...rrr...','...rrd...']),ANG=EMO(['...r.r...','...r.r...','..rr.rr..','rrr...rrr','.........','rrr...rrr','..rr.rr..','...r.r...','...r.r...']);
function bossWarn(srcEl,ty){if(!srcEl||pxFxOff()||!TH[ty])return false;const els=mine(),r0=bodyRect(srcEl),g=geo(r0,els.length?els.map(fxRect):[r0]),CH=1020,DUR=1560,th=TH[ty];g.dimA=.2;SND_('b_warn');bossWarn.at=els.length?[performance.now(),g.S*(g.src.t+g.src.h*.5),g.S*(min(...g.tg.map(u=>max(14,u.t+min(9,u.h*.22))))-16)]:0; /* 안내 글 자리: 보스 몸 가운데 아래 ~ 느낌표 위 */if(ty===4)setTimeout(puffs,DUR+300); /* 비구름 그림은 미리 만들어 둬요 (공격할 때 멈칫하지 않게) */
 try{spOf(srcEl).animate([{transform:'scale(1)'},{transform:'scale(1.03,.96)',offset:.2},{transform:'translate(1px,0) scale(1.05,1.03)',offset:.52},{transform:'translate(-1px,0) scale(1.05,1.03)',offset:.56},{transform:'translate(1px,0) scale(1.055,1.035)',offset:.6},{transform:'translate(-1px,0) scale(1.05,1.03)',offset:.64},{transform:'scale(1)'}],{duration:1350,easing:'ease-in-out'});}catch(e){}
 play(DUR,T=>{charge(g,ty,T,CH,DUR);if(!els.length)return;g.tg.forEach((u,i)=>{const t=T-240-i*60;if(t<0)return;const a=q(t,0,140)*(1-q(T,DUR-280,280)),w=max(u.w*.44,g.U*.5)*(1+.07*sin(T*.011)),h=max(2.2,w*.26),n=round(w*2.4);
   for(let j=0;j<n;j++){if((j+floor(T/70))%6>3)continue;const an=j/n*TAU,X=u.x+cos(an)*w,Y=u.b+sin(an)*h;pset(X,Y+1,CA(th.d,.6*a));pset(X,Y,CA(j%6?th.m:th.c,.95*a));}
   const pop=t<110?t/110*1.25:t<190?1.25-.25*(t-110)/80:1;spr(EXS,u.x,max(14,u.t+min(9,u.h*.22))-abs(sin(t*.008))*3*(1-q(t,560,300)),{oy:1,sc:pop,a});});});return true;}
/* 흥분(1)·발악(2): 몸을 웅크렸다가 울부짖어요. 몸 테두리가 붉게 달아오르고 콧김을 뿜어요. 발악은 발밑에서 불길이 솟고 땅이 울려요 */
const PEB=['#e8cfa0','#b98f5e','#7d5a3a'].map(h=>C(h)),R_STM=rampA([['#cbb4ac',.42],['#e4d6d0',.55],['#fbf1ec',.72],['#ffffff',.84]]),EMB=['#fff0b8','#ffc24a','#ff7a2a','#e03a22'];
/* 포켓몬 그림 테두리가 도트처럼 또렷하게 달아올라요 (움직이는 그림을 그대로 따라가요) */
function glowUp(el,c,c2,dur,two){const sp=spOf(el);if(!sp.animate)return;const n=two?3:2,sh=(m,b,a)=>thin()?`drop-shadow(0 0 ${m}px rgba(${c},${a}))`:`drop-shadow(${m}px 0 0 rgba(${c},${a})) drop-shadow(-${m}px 0 0 rgba(${c},${a})) drop-shadow(0 -${m}px 0 rgba(${c},${a})) drop-shadow(0 0 ${b}px rgba(${c2},${a}))`,f=sh(n,7,.95),g=sh(1,3,.8),z=sh(0,0,0);
 sp.classList.add('raging');setTimeout(()=>sp.classList.remove('raging'),dur+40);try{sp.animate([{filter:z},{filter:z,offset:.12},{filter:f,offset:.18},{filter:g,offset:.34},{filter:f,offset:.48},{filter:g,offset:.62},{filter:f,offset:.74},{filter:z}],{duration:dur,easing:'linear'});}catch(e){}}
function bossRage(srcEl,st){if(!srcEl||pxFxOff())return false;const r=bodyRect(srcEl);if(!r.width||!r.height)return false;const g=geo(r,[r],{minW:1}),s=g.src,two=st>=2,dur=two?1550:1200,w=s.w*.5,sd=g.sd,yh=s.t+s.h*.2,lite=thin(),UP=190;
 try{const A=two?3:2;spOf(srcEl).animate([{transform:'translate(0,0)'},{transform:'translate(0,2px) scale(1.04,.94)',offset:.1},{transform:'translate(0,2px) scale(1.045,.93)',offset:.14},{transform:`translate(0,-3px) scale(${two?1.12:1.08})`,offset:.2},...Array.from({length:12},(_,i)=>({transform:`translate(${(i&1?-1:1)*A*(1-i/16)}px,${i%3?-1:0}px) scale(${(two?1.09:1.06)-i*.003})`,offset:.24+i*.04})),{transform:'translate(0,0)'}],{duration:dur,easing:'linear'});}catch(e){}
 glowUp(srcEl,two?'224,42,28':'255,90,48',two?'255,70,30':'255,140,60',dur,two);
 SND_('v_roar',{pr:1,rate:two?.84:1.06,vary:0});setTimeout(()=>{SND_(two?'slam':'thud',{pr:two?.78:.95});try{two?(shakeBoard(),screenShake(7)):screenShake(4);}catch(e){}},UP);setTimeout(bossDeco,dur+50);
 play(dur,t=>{const a=q(t,60,160)*(1-q(t,dur-380,380));P.fill(two?'#1c0408':'#200a06',(two?.34:.2)*a);const T=t-UP;
  // 울부짖는 순간 땅을 따라 번지는 바람 고리
  for(let b=0;b<(two?3:2);b++){const k=(T-b*150)/520;if(k<=0||k>=1)continue;const rx=w*(.5+1.5*eo(k)),ry=max(2,rx*.24),n=round(rx*2.6),z=1-k;for(let j=0;j<n;j++){if((j*7+b*3)%5===0)continue;const an=j/n*TAU,X=s.x+cos(an)*rx,Y=s.b-1+sin(an)*ry;pset(X,Y,CA(two?'#ffd9b0':'#fff2dc',.85*z));pset(X,Y+1,CA('#8a6a4a',.45*z));}}
  if(two){const u=q(T,0,170)*(1-q(t,dur-520,420));if(u>.02)fireWall(s.x-w*1.25,s.x+w*1.25,x=>s.b+1+sin((x-s.x)/(w*1.25)*PI/2+PI/2)*s.h*.03,x=>{const d=abs(x-s.x)/(w*1.25);return s.h*.34*u*(1-d*d*.75);},t,R_RAG,sd,.1);
   for(let i=0;i<(lite?5:9);i++){const z=i*9+sd,h=(T-r1(z)*260)/(620+320*r1(z+1));if(h<=0||h>=1)continue;const X=round(s.x+(i&1?1:-1)*w*(.62+.85*r1(z+2))),Y=round(s.b-eo(h)*s.h*(.16+.42*r1(z+3))+(h>.8?(h-.8)*(h-.8)*s.h*4:0)),m=2+(r1(z+4)*2.4|0);for(let yy=0;yy<m;yy++)for(let xx=0;xx<m;xx++){if(m>3&&(xx===0||xx===m-1)&&(yy===0||yy===m-1))continue;pset(X+xx,Y+yy,PEB[yy===0?0:yy===m-1||xx===m-1?2:1]);}}}
  // 몸 둘레를 타고 오르는 불티
  if(T>0){const n=(two?26:18)*(lite?.5:1);for(let i=0;i<n;i++){const z=i*7+sd,L=460+260*r1(z+5),c=floor((T+r1(z)*L)/L),p=((T+r1(z)*L)%L)/L,k=c*31+i,al=a*min(1,p*6)*(1-p);if(al<.08||(c===0&&p<r1(z)))continue;const X=s.x+(r1(k)<.5?-1:1)*w*(.5+.55*r1(k+1))+sin(t*.008+i*2)*1.6,Y=s.b-s.h*(.04+.6*r1(k+2)+.42*p);for(let j=0;j<3;j++)pset(X,Y+j,CA(EMB[min(3,j+(p>.55?1:0))],al*(1-j*.28)*1.5>1?1:al*(1-j*.28)*1.5));}}
  // 콧김: 머리 양쪽으로 뿜어요
  for(let b=0;b<(two?3:2);b++)for(const d of[-1,1])for(let j=0;j<(lite?4:7);j++){const k=(T-b*300-j*24)/420;if(k<=0||k>=1)continue;const z=b*31+j*5+(d>0?9:0)+sd,e=eo(k);puff(s.x+d*(w*.34+s.r*(.18+.78*e)*(.75+.4*r1(z))),yh+s.r*(.05-.16*e+.12*(r1(z+1)-.5)),s.r*(.05+.1*k)*(.75+.5*r1(z+2)),k,R_STM,z,{nz:G.N8});}
  // 화난 표시
  const k=T-40;if(k>0&&k<dur-460)spr(ANG,s.x+w*.62+6,max(18,s.t+min(20,s.h*.36))-abs(sin(k*.011))*2,{oy:1,sc:k<110?.4+k/110*.85:k<190?1.25-(k-110)/80*.25:1,a:1-q(k,dur-640,180)});
 });return true;}
/* 보스 몸에 남는 표시: 힘을 모으는 동안 느낌표 말풍선, 흥분하면 등 뒤의 붉은 기운. 화면을 다시 그릴 때마다 붙여요 */
function bossDeco(){try{if(window.__sim||!B||!B.wildMode||!B.foe)return;const fo=B.foe.board,e=typeof BOSS_AOE==='object'?BOSS_AOE.every:3,first=fo.findIndex(u=>u&&u.hp>0),chg=B.bossN>0&&B.bossN%e===e-1;
  fo.forEach((u,i)=>{if(!u||u.hp<=0)return;bodyPre(unitEl(B.foe,i));const st=u.ph2?2:u.ph1||u.rage50Done?1:0,on=chg&&i===first;if(!st&&!on)return;const el=unitEl(B.foe,i),sp=el&&el.querySelector('.sp');if(!sp||sp.querySelector('.bDeco'))return;
   if(st){const x=document.createElement('i');x.className='bDeco bRg'+(st>1?' b2':'');try{const b=bodyRect(el),p=zRect(sp);if(b.width&&p.width){x.style.left=((b.left+b.width/2-p.left)/p.width*100).toFixed(1)+'%';x.style.top=((b.top+b.height*.52-p.top)/p.height*100).toFixed(1)+'%';x.style.height=(max(b.height,b.width*.8)/p.height*122).toFixed(1)+'%';}}catch(e){}sp.prepend(x);}if(on){const x=document.createElement('b');x.className='bDeco bChg';x.textContent='!';sp.appendChild(x);}});}catch(e){}}

/* ---------- 거다이맥스 변신 장면 ----------
   해 질 녘 들판에 선 작은 포켓몬이 붉은 기운을 모아 쿵, 쿵, 쿵 세 번에 걸쳐 거대해지고, 은은한 구름이 몸을 감싸고 돌아요.
   뒤 그림판(하늘·땅) → 뒤쪽 구름 → 포켓몬 → 앞쪽 구름 → 앞 그림판(흙먼지·불빛) 순서로 겹쳐요. 화면을 하얗게 번쩍이지 않아요 */
const BAY=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5].map(v=>(v+.5)/16);
const TREE=[['..b..','.bab.','bbaab','babbb','.bbb.','..c..','..c..'],['..b..','.bab.','.bbb.','bbabb','.bbb.','bbabb','bbbbb','..c..'],['.bb..','baab.','bbabb','.bbb.','..c..']].map(r=>mkS(r,{a:'#6a4a52',b:'#4a2e42',c:'#2c1a2c'}));
const GMP={sky:['#1c0a26','#2c0e30','#43143a','#5e1c42','#7c2848','#9c3a4c','#bc5150','#d86e56','#ec9264','#f8b87c'],hill:['#7a3548','#5c2840','#43203a'],gnd:['#4a2a3e','#3a2036','#2c182c','#20101f'],cl:['#3e0c22','#6e1632','#a42844','#d64a58','#f58478','#ffc8b0'],rc:['#4a1a3c','#7e2e4c','#b8585c','#e88c72','#ffc8a0'],rb:['#b45a72','#dc8b94','#f4b9b2','#ffe0d2','#fff8f0'],cr:['#98304c','#b84660','#d8687a','#f09a98','#ffcfc4'],glow:'#ff5a5a',mote:['#ffe0c8','#ff9a8a','#ff5a6a'],rim:'#ffd0b8'},
 ETP={sky:['#0a0620','#130a30','#201044','#341658','#50206c','#702c7e','#92408c','#b05a94','#cc7c9c','#e2a4a8'],hill:['#4c2a62','#382052','#281640'],gnd:['#32204a','#261839','#1b102a','#120a1c'],cl:['#1a0a3a','#321460','#5a2490','#8e40c0','#c878e6','#f4c0ff'],rc:['#26124e','#4a2580','#7a48b2','#b07cd6','#ecc4f8'],rb:['#6a4698','#9a72c4','#c49ae0','#e6ccf4','#fbf4ff'],cr:['#4c2a8a','#6a3cac','#8e5acc','#b88ae4','#e4c8fa'],glow:'#c050f0',mote:['#ffd8ff','#e08aff','#ff5a9a'],rim:'#f0c0ff'};
/* 바탕(하늘·먼 산·들판·작은 나무)은 한 번만 그려 둬요 */
function cineBase(w,h,gy,pal,sd){const b={w,h,d:new Uint32Array(w*h)};G.onto(b,()=>{const D=b.d,sk=pal.sky.map(C),n=sk.length;for(let y=0;y<h;y++){const v=pow(min(1,y/gy),1.25)*(n-1);for(let x=0;x<w;x++){const j=cl(floor(v+.5+(BAY[(y&3)<<2|(x&3)]-.5)*.5),0,n-1);D[y*w+x]=sk[j];}}
 const hl=pal.hill.map(C);for(let l=0;l<3;l++)for(let x=0;x<w;x++){const z=x*(.018+.011*l)+l*40+sd,hh=(h*(.075-.018*l))*(.55+.45*sin(z)+.25*sin(z*2.7+l));for(let y=max(0,round(gy-hh-(2-l)*h*.012));y<gy+2;y++)if(y<h)D[y*w+x]=hl[l];}
 const gd=pal.gnd.map(C);for(let y=max(0,floor(gy));y<h;y++){const v=pow((y-gy)/(h-gy+1),.8)*(gd.length-1);for(let x=0;x<w;x++)D[y*w+x]=gd[cl(floor(v+.5+(BAY[(y&3)<<2|(x&3)]-.5)*.6),0,gd.length-1)];}
 // 들판 결과 작은 나무: 나무가 아주 작아서 포켓몬이 거대해 보여요
 for(let i=0;i<w*.5;i++){const y=gy+2+pow(r1(i+sd),1.6)*(h-gy-3),x=r1(i*3+sd)*w;pset(x,y,hl[2]);if(i&1)pset(x+1,y,hl[1]);}
 const m=round(w/13);for(let i=0;i<m;i++){const x=(i+.2+.6*r1(i*5+sd))*w/m,c=abs(x-w/2)/w;if(c<.17&&i&1)continue;spr(TREE[i%3],x,gy+1+r1(i*7+sd)*4,{oy:1,sc:.8+.5*r1(i+sd)});}});return b;}
/* 계단처럼 끊어지는 둥근 빛 */
function dglow(x,y,rx,ry,c,a,lv){const W=G.W,H=G.H,y0=max(0,ceil(y-ry)),y1=min(H-1,floor(y+ry));for(let Y=y0;Y<=y1;Y++){const v=(Y-y)/ry,s=rx*sqrt(max(0,1-v*v));for(let X=max(0,ceil(x-s)),e=min(W-1,floor(x+s));X<=e;X++){const u=(X-x)/rx,k=1-sqrt(u*u+v*v),z=floor(k*k*a*lv*1.35+BAY[(Y&3)<<2|(X&3)]*.9)/lv;if(z>0)bl(Y*W+X,c,min(.9,z));}}}
/* ---------- 은은한 구름 ----------
   검은 테두리 없이 가장자리가 스르르 투명해져서 뒤 배경이 비쳐요. 덩이마다 '진하기'와 '밝기'를 모아 두었다가 마지막에 한 번에 색으로 바꿔서,
   덩이가 겹친 곳에도 얼룩이나 선이 생기지 않아요. 덩이 그림 8가지는 처음 쓸 때 한 번만 만들어요 */
const PFW=72,PFH=48,PUF=[];let CLA=new Float32Array(1),CLB=new Float32Array(1);
function puffs(){if(PUF.length)return PUF;const A=G.N16,B=G.N8;for(let v=0;v<8;v++){const a=new Float32Array(PFW*PFH),s=new Float32Array(PFW*PFH),up=new Float32Array(PFW*PFH),L=[];
 // 바닥은 납작하고 위는 뭉게뭉게
 for(let i=0;i<9;i++){const u=i/8*2-1,m=i===4;L.push([u*.6+(r1(v*31+i)-.5)*.16,m?-.06:.2-.5*(1-u*u)*(.35+.9*r1(v*17+i*3)),(m?.46:.27+.19*r1(v*7+i*5))*(1-.22*abs(u))]);}
 for(let y=0;y<PFH;y++)for(let x=0;x<PFW;x++){const X=(x+.5)/PFW*2-1,Y=(y+.5)/PFH*2-1,i=y*PFW+x;let d=0;for(const c of L){const p=(X-c[0])/c[2],w=(Y-c[1])/c[2]*.78,z=p*p+w*w;if(z<1)d+=(1-z)*(1-z);}
  const n=(A[((y*1.7+v*37)&127)<<7|((x*1.2+v*53)&127)]*.55+B[((y*2.2+v*11)&127)<<7|((x*1.5+v*29)&127)]*.45)/255,e=cl((d*1.9-(1-n)*.5*(1-min(1,d*.5))-.06)*min(1,(1-abs(X))*5,(1-abs(Y))*4),0,1.6),u=y?.55*up[i-PFW]+.45*up[i-PFW-(x?1:0)]:0;
  // 위에서 비치는 빛: 위쪽에 구름이 많이 쌓일수록 그늘져요
  up[i]=u*.985+e;a[i]=e;s[i]=cl(.16+.95*Math.exp(-u*.085)+(n-.5)*.22-.2*max(0,Y),0,1);}
 PUF.push({a,s});}return PUF;}
/* 덩이 하나 더하기: (x,y) 가운데 · rx,ry 반지름 · v 모양 · k 진하기 · fl 좌우 뒤집기 · sh 밝기 */
function clAdd(W,H,x,y,rx,ry,v,k,fl,sh){const P=PUF[v&7],pa=P.a,ps=P.s,iu=PFW/(rx*2),iv=PFH/(ry*2);for(let j=max(0,ceil(y-ry)),y1=min(H-1,floor(y+ry)),x1=min(W-1,floor(x+rx));j<=y1;j++){const fv=(j-y+ry)*iv-.5,v0=cl(floor(fv),0,PFH-2),tv=cl(fv-v0,0,1);for(let i=max(0,ceil(x-rx));i<=x1;i++){let fu=(i-x+rx)*iu-.5;if(fl)fu=PFW-1-fu;const u0=cl(floor(fu),0,PFW-2),tu=cl(fu-u0,0,1),p=v0*PFW+u0,
  A=(pa[p]*(1-tu)+pa[p+1]*tu)*(1-tv)+(pa[p+PFW]*(1-tu)+pa[p+PFW+1]*tu)*tv;if(A<.01)continue;const S=(ps[p]*(1-tu)+ps[p+1]*tu)*(1-tv)+(ps[p+PFW]*(1-tu)+ps[p+PFW+1]*tu)*tv,m=A*k,q_=j*W+i;CLA[q_]+=m;CLB[q_]+=m*(S+sh);}}}
const clear=n=>{puffs();if(CLA.length<n){CLA=new Float32Array(n);CLB=new Float32Array(n);}else{CLA.fill(0,0,n);CLB.fill(0,0,n);}};
/* 모은 구름을 그림판 D에 옮기기. am 가장 진한 곳의 불투명도 */
function clOut(D,n,rp,am){for(let i=0;i<n;i++){const c=CLA[i];if(c<.02)continue;D[i]=((rp[cl(CLB[i]/c*255,0,255)|0]&0xffffff)|((am*(1-Math.exp(-c*1.1))*255|0)<<24))>>>0;}}
/* 몸을 감싸고 도는 구름 고리: front=0 몸 뒤쪽, 1 몸 앞쪽. 몸 바로 앞을 지날 때는 더 옅어져서 몸이 비쳐 보여요 */
function ring(b,cx,cy,rx,ry,r,t,front,rp,am,sd,k0,few){const n=few?10:15,m=few?4:8;clear(b.w*b.h);
 for(let i=0;i<n;i++){const z=i*5+sd,a=(i+(r1(z)-.5)*.5)/n*TAU+t,s=sin(a),c=cos(a),f=sm(cl((s+.3)/.6,0,1)),k=(front?f*(.5+.5*abs(c)):(1-f)*.8)*k0;if(k<.02)continue;const R=r*(.72+.62*r1(z+1))*(1+.28*s)*(few?1.2:1);clAdd(b.w,b.h,cx+c*rx,cy+s*ry-(r1(z+2)-.35)*r*.55*(front?1:.6)+sin(t*2.2+i*2)*r*.06,R*1.75,R*1.12,i,k,i&1,front?0:-.16);}
 // 덩이 사이를 잇는 옅은 안개
 for(let i=0;i<m;i++){const z=i*9+sd+200,a=(i+r1(z)*.6)/m*TAU+t*.8,s=sin(a),c=cos(a),f=sm(cl((s+.3)/.6,0,1)),k=(front?f*.34:(1-f)*.4)*k0;if(k<.02)continue;clAdd(b.w,b.h,cx+c*rx*1.02,cy+s*ry+r*.3,r*2.6,r*.7,i+3,k,i&1,-.12);}
 b.d.fill(0);clOut(b.d,b.w*b.h,rp,am);}
/* 구름 고리 가운데의 높이 (그림 맨 위에서부터의 비율): 앞쪽 구름이 얼굴을 가리지 않게 포켓몬마다 정해 뒀어요. 도트 그림은 모습이 조금 달라요 */
const NK={3:.38,6:.34,9:.4,12:.64,25:.66,52:.3,68:.33,94:.66,99:.46,131:.38,133:.72,143:.42,569:.46,809:.3,812:.5,815:.28,818:.42,823:.74,826:.6,834:.44,839:.2,841:.36,842:.36,844:.5,849:.2,851:.45,858:.5,861:.36,869:.36,879:.24,884:.3,890:.34,892:.38},NKD={12:.7,25:.56,52:.52,133:.56,823:.44,849:.64};
const nkOf=im=>{try{let id=+im.dataset.id||0;if(id>=20000)id-=20000;if(id>1000&&id<2000)id-=1000;return((im.classList.contains('gmDot')||/gen5\//.test(im.currentSrc||im.src))&&NKD[id])||NK[id]||.42;}catch(e){return .42;}};
/* 구름 고리의 크기: 그림 너비·높이에서 정해요 */
const ringW=(w,h)=>min(w*1.24,h*1.5);
/* o: old 처음 모습 <img> 글 · neu 거다이맥스 모습 <img> 글 · name 이름 · et 무한다이맥스 · onFlash 모습이 바뀌는 순간 */
function cine(o){return new Promise(res=>{const lite=skLite(),pal=o.et?ETP:GMP,old=document.getElementById('megaFx');if(old)old.remove();
 const S=F.S(),IW=VW(),IH=VH(),w=ceil(IW/S),h=ceil(IH/S),hz0=round(h*(w>h?.8:.67)),gy=hz0+round(h*(w>h?.05:.035)),GH=min(h*(w>h?.66:.5),w*.94),px=GH*S,T=[430,770,1130],SCL=[.24,.4,.64,1],T1=2420,T2=2800,sd=Math.random()*500|0;
 const e=document.createElement('div');e.id='megaFx';e.className='gx'+(o.et?' et':'');e.innerHTML=`<div class=gxCam><canvas class=gxB></canvas><canvas class=gxC></canvas><div class=gxMon style="width:${px}px;height:${px}px;left:50%;top:${gy*S}px"><i class=gxOld>${o.old}</i><i class="gxOld w">${o.old}</i><i class=gxNew>${o.neu}</i><i class="gxNew w">${o.neu}</i></div><canvas class=gxC></canvas><canvas class=gxF></canvas></div><div class=gxName style="top:${round(min(IH-62,gy*S+(IH-gy*S)*(w>h?.5:.34)-24))}px">${esc(o.name||'')}</div>`;
 document.body.appendChild(e);document.documentElement.classList.add('megaBusy');
 const cam=e.querySelector('.gxCam'),mon=e.querySelector('.gxMon'),[a0,a1]=e.querySelectorAll('.gxOld'),[b0,b1]=e.querySelectorAll('.gxNew'),mk=s=>{const c=e.querySelector(s);c.width=w;c.height=h;c.style.width=w*S+'px';c.style.height=h*S+'px';const x=c.getContext('2d'),im=x.createImageData(w,h);return{w,h,d:new Uint32Array(im.data.buffer),im,x};},B_=mk('.gxB'),F_=mk('.gxF'),base=cineBase(w,h,hz0,pal,sd),cs=pal.cl.map(C),gl=C(pal.glow),mt=pal.mote.map(C),rim=C(pal.rim),cx=w/2,crp=softRamp(pal.rc);
 let t0=0,fl=0,ph=-1,end=0,lastF=-99,ih=GH,iw=GH*.8;const nim=b0.querySelector('img');
 // 구름은 조금 굵은 칸에 그려서 부드럽게 늘려요 (도트가 아니라 은은한 안개처럼 보이게)
 const CS=S*(lite?2:1.5),cW=ceil(IW/CS),cH=ceil(GH*S*.62/CS),cl2=[...e.querySelectorAll('.gxC')].map(c=>{c.width=cW;c.height=cH;c.style.width=cW*CS+'px';c.style.height=cH*CS+'px';const x=c.getContext('2d'),im=x.createImageData(cW,cH);return{c,w:cW,h:cH,im,x,d:new Uint32Array(im.data.buffer)};});puffs();
 const fire=()=>{if(fl)return;fl=1;try{o.onFlash&&o.onFlash();}catch(x){}};
 const done=()=>{if(end)return;end=1;fire();e.remove();if(!document.getElementById('megaFx'))document.documentElement.classList.remove('megaBusy');res();};
 SND_('b_chG',{pr:1,rate:.92,vary:0});
 const step=now=>{if(end)return;if(!t0)t0=now;const t=now-t0;if(t>=T2||!e.isConnected){done();return;}requestAnimationFrame(step);if(lite&&t-lastF<30)return;lastF=t;
  // 몇 번째 쿵인지, 지금 크기
  let j=0;while(j<3&&t>=T[j])j++;if(j!==ph){ph=j;if(j>0){SND_(j<3?'slam':'b_rel',{pr:j===1?1:j===2?.84:1,vary:0});if(j===3)SND_('slam',{pr:1,rate:.7,vary:0});}if(j===3){fire();a0.style.opacity=a1.style.opacity=0;b0.style.opacity=1;b1.style.opacity=1;}}
  const s=j?lerp(SCL[j-1],SCL[j],bk(q(t,T[j-1],j<3?230:300))):SCL[0],br=j===3?1+.008*sin((t-T[2])*.0045):1,tr=t<T[0]?0:0;mon.style.transform=`translate(-50%,-100%) scale(${(s*(2-br)).toFixed(4)},${(s*br).toFixed(4)})`;
  if(j<3){const gk=sm(q(t,190,330));a1.style.opacity=(gk*.94).toFixed(3);}else b1.style.opacity=(.95*(1-sm(q(t,T[2]+90,430)))).toFixed(3);
  // 쿵 할 때마다 땅이 흔들려요
  const sh=j?max(0,1-(t-T[j-1])/(j===3?420:220)):0,am=[0,1,1.6,2.6][j]*sh*sh,ox=round(sin(t*.09)*am)*S,oy=round(cos(t*.113)*am)*S;cam.style.transform=`translate(${ox}px,${oy}px)`;
  if(nim&&nim.naturalWidth>8){const z=nim.naturalHeight/nim.naturalWidth;ih=GH*min(1,z);iw=GH*min(1,1/z);}const rw=ringW(iw,ih),crx=min(rw*.42,w*.46),cry=crx*.27,cy=max(cry+rw*.16,gy-ih+ih*(nim?nkOf(nim):.42)),mh=GH*s*.92,k3=j===3?eo(q(t,T[2]+60,520)):0;
  G.onto(B_,()=>{const D=B_.d;D.set(base.d);ellA(cx,gy-1,iw*s*.4+1,GH*s*.035+1,SHD,.55);ellA(cx,gy-1,iw*s*.28,GH*s*.022+.6,SHD,.5);
   const g0=sm(q(t,60,380)),pu=1+.06*sin(t*.008);dglow(cx,gy-mh*.45,max(14,mh*(.95+.25*k3))*pu,max(12,mh*.8)*pu,gl,(.4+.3*g0)*(j===3?.85:1),6);
   if(k3>0&&!lite)dglow(cx,cy,crx*1.35*k3,crx*.52*k3,rim,.2,5);});
  // 하늘에서 소용돌이치며 내려와 몸을 감싸고 도는 구름 (몸 뒤쪽 · 앞쪽)
  if(k3>0){const g=(1.5-.5*k3)*S/CS,oy=round(cy*S-cH*CS*.5);cl2.forEach((q_,i)=>{ring(q_,cx*S/CS,(cy*S-oy)/CS,crx*g,cry*g,rw*.095*S/CS,t*.0009,i,crp,.84,sd,k3,lite);q_.x.putImageData(q_.im,0,0);if(q_.oy!==oy){q_.oy=oy;q_.c.style.top=oy+'px';}});}
  G.onto(F_,()=>{F_.d.fill(0);
   // 땅과 하늘에서 모여드는 붉은 기운
   if(t<T[2]+60){const n=lite?20:44,R=max(w,h)*.42;for(let i=0;i<n;i++){const c=(t+i*97)/620,p=c%1,z=floor(c)*n+i;if(t<140&&p<.3)continue;const an=(i%4===0?-PI/2+(r1(z)-.5)*2:PI*(i&1?.02:.98)-(r1(z)-.5)*.9),d=R*(.5+.6*r1(z+1))*(1-p*p)+mh*.15,ty=gy-mh*.42,x=cx+cos(an)*d,y=ty+sin(an)*d*.75,d2=R*(.5+.6*r1(z+1))*(1-pow(max(0,p-.06),2))+mh*.15;if(y>gy+3)continue;tap(x,y,cx+cos(an)*d2,ty+sin(an)*d2*.75,.75,.15,mt[z%3]);}}
   // 쿵: 발밑에서 퍼지는 흙먼지와 튀는 돌
   for(let q_=0;q_<j;q_++){const h_=t-T[q_],sz=GH*SCL[q_+1]*(q_===2?.2:.17),wd=GH*SCL[q_+1]*(q_===2?.95:.7);if(h_>900)continue;const n=q_===2?(lite?9:16):7;for(let i=0;i<n;i++){const u=(i+.5)/n*2-1,k=h_/(520+260*r1(i+q_*20));puff(cx+u*wd*(.35+.75*eo3(min(1,k))),gy-sz*.25-sz*.5*k*(1-abs(u)*.5),sz*(.55+.5*r1(i*3+q_)),k,DUSK,i*5+q_*31+sd,{nz:G.N8});}
    if(!lite)bits(cx,gy-1,q_===2?16:7,h_,{sd:q_*40+sd,rx:wd*.4,ry:1,a0:-PI/2,aw:1.9,sp:GH*SCL[q_+1]*1.7,g:GH*3.6,life:900,dr:.6},(X,Y,ro,i,k)=>{if(Y<gy+3)rock(X,Y,(1+1.6*r1(i))*(.6+SCL[q_+1]),i,ro,ROK);});}
   if(k3>0){// 구름 사이 작은 번개 · 위로 떠오르는 불빛 · 놀라 날아가는 작은 새
    if(!lite)for(let i=0;i<2;i++){const c=floor((t+i*310)/620),p=((t+i*310)%620)/620;if(p<.11){const a=r1(c*3+i+sd)*PI,x=cx+cos(a)*crx,y=cy+sin(a)*cry;const bp=jagp(x,y+GH*.03,x+(r1(c+i)-.5)*GH*.24,y+GH*.17,.2,c+i);for(let b=1;b<bp.length;b++){ln(bp[b-1][0]+1,bp[b-1][1],bp[b][0]+1,bp[b][1],cs[4]);ln(bp[b-1][0],bp[b-1][1],bp[b][0],bp[b][1],WHT);}}}
    for(let i=0;i<(lite?8:18);i++){const p=((t+i*173)%1900)/1900,x=cx+(r1(i+sd)-.5)*GH*1.5+sin(t*.002+i)*3,y=gy-p*GH*.95;pset(x,y,CA(pal.mote[i%3],.9*(1-p)));if(i%4===0)pset(x,y-1,CA(pal.mote[0],.8*(1-p)));}
    for(let i=0;i<5;i++){const u=(t-T[2]-60-i*50)/1500;if(u<=0||u>=1)continue;const s2=i&1?1:-1,x=cx+s2*(GH*.4+u*w*.45)+i*4,y=gy-GH*.08-u*GH*(.4+.15*i),f=floor(t/90+i)&1,c=C(pal.gnd[3]);pset(x,y,c);pset(x-1,y+(f?-1:1),c);pset(x+1,y+(f?-1:1),c);pset(x-2,y+(f?-1:0),c);pset(x+2,y+(f?-1:0),c);}
   }});
  B_.x.putImageData(B_.im,0,0);F_.x.putImageData(F_.im,0,0);
  if(t>=T1&&!e.classList.contains('out'))e.classList.add('out');if(t>=T[2]+240&&!e.classList.contains('nm'))e.classList.add('nm');};
 requestAnimationFrame(step);setTimeout(done,T2+900);/* 화면이 가려져 그리기가 멈춰도 게임은 이어져요 */});}
const SHD=C('#140a16');
const DUSK=rampA([['#4a2a3a',.7],['#6e4048',.76],['#965a54',.8],['#bc7a64',.84],['#dca080',.86],['#f6cca4',.88]]),ROK=['#2c1822','#55323e','#7c4e50','#a87464','#d8a688','#f4d0ac'].map(C);

/* ---------- 거다이맥스가 풀릴 때 : 붉은 구름이 흩어지며 원래 크기로 줄어들어요 ---------- */
function release(el,faint){if(!el||pxFxOff())return false;const r=fxRect(el);if(!r.width||!r.height)return false;const im=el.querySelector('.sp img'),S=F.S(),x=(r.left+r.width/2)/S,yb=(r.top+r.height*.95)/S,R=max(r.width,r.height)/S*.5,sd=Math.random()*300|0,cr=(el.classList.contains('eterna')?ETP:GMP).cr,rp=rampA(cr.map((c,i)=>[c,.66+.05*i]).concat([['#fff4ee',.9]]));
 if(im&&im.tagName==='IMG'){const b=zRect(im),c=document.createElement('img');c.src=im.currentSrc||im.src;c.className='gxGone';c.style.cssText=`left:${b.left}px;top:${b.top}px;width:${b.width}px;height:${b.height}px`;document.body.appendChild(c);try{c.animate([{transform:'scale(1)',filter:'brightness(1)',opacity:1},{transform:'scale(1.05)',filter:'brightness(1.5)',offset:.2},{transform:'scale(.62)',filter:'brightness(2)',opacity:.95,offset:.55},{transform:'scale(.34)',filter:'brightness(2.4)',opacity:0}],{duration:620,easing:'ease-in',fill:'forwards'});}catch(e){}setTimeout(()=>c.remove(),640);}
 play(1150,t=>{const k=q(t,0,520);hal(x,yb-R,R*(1.5-.9*k),faint?'#8a6a78':'#ff6a6a',.4*(1-q(t,300,500)));for(let i=0;i<(thin()?9:15);i++){const a=i/15*TAU+t*.002,e=1-.55*eio(k)+.5*eo(q(t,480,560)),kk=q(t,420,620)*.72+.24;puff(x+cos(a)*R*1.15*e,yb-R*(1.5-1.05*k)+sin(a)*R*.4*e,R*(.2+.1*r1(i+sd)),kk,faint?R_SMK:rp,i*7+sd,{nz:G.N8,grow:1});}sparks(x,yb-R*.5,22,t-470,{sd,sp:R*3.4,g:R*2,life:560,cols:[WHT,C('#ffd0b8'),C('#ff7a7a')],w:.9});});
 try{SND.go('summon',{pr:1,rate:.9});}catch(e){}return true;}

/* ---------- 전투 중인 거다이맥스 포켓몬을 감싸고 도는 구름 ----------
   작은 그림판 두 장(몸 뒤 · 몸 앞)에 1초에 열 번쯤만 그려요. 화면을 다시 그려도 같은 그림판을 옮겨 달아서 깜빡이지 않고 이어서 돌아요.
   상대 포켓몬 이름과 안내 줄은 가리지 않게 그 아래로 내려와요 */
const CRN={};let CRT=0;
/* 구름 고리의 너비: 가운데 안내 줄(gmMidFit)도 이만큼 비켜요 */
const crownW=(r,z)=>min(ringW(r.width,r.height)/z,132*F.S());
const crownDraw=()=>{const t=performance.now()*.00034;for(const k in CRN){const c=CRN[k];if(!c.l[0].c.isConnected)continue;c.l.forEach((q_,i)=>{ring(q_,c.cx,c.cy,c.rx,c.rx*.27,c.r,t,i,c.rp,.82,c.sd,1,c.few);q_.x.putImageData(q_.im,0,0);});}};
function crownTick(){CRT=0;try{if(!Object.values(CRN).some(c=>c.l[0].c.isConnected))return;const h=document.documentElement.classList;if(!document.hidden&&!h.contains('lowfx')&&!document.getElementById('megaFx'))crownDraw();CRT=setTimeout(crownTick,thin()?200:95);}catch(e){}}
function crown(){try{if(window.__sim)return;const S=F.S(),z=typeof ZR==='function'?ZR():1;document.querySelectorAll('#battle .gmaxLane .unit.gmax .sp').forEach(sp=>{const im=sp.querySelector('img'),my=!!sp.closest('#myLane'),key=my?'m':'f';if(!im)return;const r=im.getBoundingClientRect(),b=sp.getBoundingClientRect();if(r.width<30||r.height<30){const o=CRN[key];if(o&&o.id===im.dataset.id)o.l.forEach(q=>{if(q.c.parentNode!==sp)sp.appendChild(q.c);});return;}
  const wp=crownW(r,z)*z,rx=wp*.42,rr=wp*.095,up=rx*.27+rr*2.1,few=skLite();let cy=r.top+r.height*nkOf(im);
  if(my){document.querySelectorAll('#foeLane .unit,#battle .mid>*').forEach(u=>{const q=u.getBoundingClientRect();if(q.height&&q.width>4&&q.left<r.left+r.width/2+wp*.5&&q.right>r.left+r.width/2-wp*.5&&q.top<r.top+r.height*.5)cy=max(cy,min(q.bottom+up*.86,r.top+r.height*.6));});}else{const h=document.querySelector('#battle .bTop'),q=h&&h.getBoundingClientRect();if(q&&q.height)cy=max(cy,min(q.bottom+up*.86,r.top+r.height*.6));}
  // 화면 밖으로 나가는 부분은 그리지 않아요
  const cs=S*z*(few?2:1.6),cx=r.left+r.width/2,x0=max(-2,cx-wp*.64),x1=min(innerWidth+2,cx+wp*.64),y0=max(-2,cy-up),w=ceil((x1-x0)/cs),h=ceil((cy+up-y0)/cs);if(w<8||h<8)return;
  let c=CRN[key];if(!c||c.w!==w||c.h!==h){const o=c;c=CRN[key]={w,h,sd:Math.random()*300|0,l:[0,1].map(i=>{const e=o?o.l[i].c:document.createElement('canvas');e.className='gcl'+(i?' f':'');e.width=w;e.height=h;const x=e.getContext('2d'),q=x.createImageData(w,h);return{c:e,x,im:q,w,h,d:new Uint32Array(q.data.buffer)};})};}
  Object.assign(c,{id:im.dataset.id,cx:(cx-x0)/cs,cy:(cy-y0)/cs,rx:rx/cs,r:rr/cs,few,rp:sp.closest('.eterna')?(ETP.sr=ETP.sr||softRamp(ETP.rb)):(GMP.sr=GMP.sr||softRamp(GMP.rb))});
  for(const q of c.l){const t=q.c.style;t.left=((x0-b.left)/z).toFixed(1)+'px';t.top=((y0-b.top)/z).toFixed(1)+'px';t.width=(w*cs/z).toFixed(1)+'px';t.height=(h*cs/z).toFixed(1)+'px';if(q.c.parentNode!==sp)sp.appendChild(q.c);}});
  crownDraw();if(!CRT)CRT=setTimeout(crownTick,95);}catch(e){console.warn('ultfx crown',e);}}
try{document.addEventListener('load',e=>{const t=e.target;if(t&&t.tagName==='IMG'&&t.closest&&t.closest('.gmaxLane'))requestAnimationFrame(crown);},true);addEventListener('resize',()=>requestAnimationFrame(crown));}catch(e){}

/* 변신 장면이 끝나고 전투로 돌아온 순간: 쿵 내려앉으며 발밑에 먼지가 퍼져요 */
function land(el){if(!el||pxFxOff())return false;const sp=el.querySelector('.sp'),r=fxRect(el);if(!sp||!r.width||!r.height)return false;const o='50% 100%';
 try{sp.animate([{transform:'translateY(-7%)',transformOrigin:o},{transform:'translateY(0) scale(1.035,.95)',transformOrigin:o,offset:.34},{transform:'scale(.99,1.02)',transformOrigin:o,offset:.64},{transform:'none',transformOrigin:o}],{duration:430,easing:'ease-out'});}catch(e){}
 const S=F.S(),x=(r.left+r.width/2)/S,yb=(r.top+r.height*.97)/S,w=r.width/S*.5,R=cl(w*.2,4,14),sd=Math.random()*300|0,n=thin()?8:14;
 play(760,t=>{for(let i=0;i<n;i++){const d=i&1?1:-1,u=.5+.6*r1(i+sd),k=(t-130-40*r1(i*3+sd))/(420+160*r1(i*5+sd));if(k>0&&k<1)puff(x+d*w*(.35+u*.75*eo(k)),yb-R*(.15+.7*k)*u,R*(.6+.6*r1(i*7+sd)),k,R_DSA,i*3+sd,{nz:G.N8});}});
 setTimeout(()=>{try{SND.go('thud',{pr:1,rate:.8});screenShake(4);}catch(e){}},140);return true;}

window.ULTFX={geo,strike,volley,bossHit,bossWarn,bossRage,bossDeco,BNAME,cine,release,land,crown,crownW,ring,puffs,SC,TH,MOTE,COINS,HEARTS,GNAME,DNAME,CA,rampA,R_DSA,EXS,bodyRect,bodyPre,mouth};
})();
