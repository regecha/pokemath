/* ===== 전용 기술 이펙트 2판 (도트 그림판) =====
   예전에는 한 장면을 그리려고 캔버스에 원·선·삼각형 명령을 200번쯤 내렸어요. 여기서는 작은 그림판(숫자 하나 = 도트 하나)에
   색을 직접 찍고 한 번에 올려요. 그래서 물결·불길·얼음처럼 결이 살아 있는 그림을 그려도 훨씬 가벼워요.
   · sigfx.js 다음, sig-sfx.js(소리) 앞에 불러요. 같은 이름의 이펙트를 새 그림으로 바꿔요. 그리다 오류가 나면 예전 그림이 나와요.
   · 시각은 modules/sig-sfx.js의 소리 시각표에 맞췄어요. (맞는 순간을 옮기면 소리 시각도 같이 바꿔 주세요)
   · 좌표는 모두 '도트 칸' 단위예요. 난수는 Math.random만 써요 (친구 대전의 씨앗 난수는 건드리지 않아요) */
(function(){
if(typeof SIGFX==='undefined'||typeof PXF==='undefined')return;
const F=PXF,P=F.P,PI=Math.PI,TAU=PI*2,sin=Math.sin,cos=Math.cos,sqrt=Math.sqrt,abs=Math.abs,min=Math.min,max=Math.max,floor=Math.floor,ceil=Math.ceil,round=Math.round,pow=Math.pow,atan2=Math.atan2,hypot=Math.hypot;
const cl=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t;
/* 진행도와 움직임 곡선 */
const q=(t,a,d)=>t<=a?0:t>=a+d?1:(t-a)/d,eo=k=>1-(1-k)*(1-k),eo3=k=>1-(1-k)*(1-k)*(1-k),eo5=k=>1-pow(1-k,5),ei=k=>k*k,ei3=k=>k*k*k,eio=k=>k<.5?2*k*k:1-2*(1-k)*(1-k),bk=k=>{if(k<=0)return 0;const u=k-1;return 1+2.7*u*u*u+1.7*u*u;},hump=k=>sin(k*PI);
/* 고정 난수표 (같은 번호는 늘 같은 값) */
const RT=new Float32Array(2048);{let s=20261225;for(let i=0;i<2048;i++){s=(Math.imul(s,1103515245)+12345)&0x7fffffff;RT[i]=(s>>8)/0x7fffff;}}
const r1=i=>RT[(i*7+13)&2047],rr=(i,a,b)=>a+(b-a)*RT[(i*7+13)&2047];

/* 알갱이를 줄일 때: 기기가 느리거나(엔진이 판단) 이펙트가 여섯 개 넘게 겹쳤을 때 */
let NQ=0;const thin=()=>P.thin||NQ>6;

/* ---------- 색 ---------- */
const C=h=>{const n=parseInt(h.slice(1),16);return(0xff000000|((n&255)<<16)|(n&0xff00)|(n>>16))>>>0;};
const mixC=(a,b,t)=>{const u=t*256|0,v=256-u;return(0xff000000|((((a>>>16&255)*v+(b>>>16&255)*u)>>8)<<16)|((((a>>>8&255)*v+(b>>>8&255)*u)>>8)<<8)|(((a&255)*v+(b&255)*u)>>8))>>>0;};
const hexOf=c=>'#'+((1<<24)|((c&255)<<16)|(c&0xff00)|(c>>>16&255)).toString(16).slice(1);
/* 색띠: 0~255 세기를 몇 단계 색으로 딱딱 끊어 바꿔요 (도트 느낌). 빈 글자('')는 투명. th=단계 경계 */
const RC=new Map(),ramp=(cols,th)=>{const o=new Uint32Array(256),n=cols.length;for(let i=0;i<256;i++){let j;if(th){j=0;while(j<th.length&&i>=th[j])j++;j=min(n-1,j);}else j=min(n-1,i*n>>8);o[i]=cols[j]?C(cols[j]):0;}return o;};

/* ---------- 결(노이즈) · 각도표 : 처음 쓸 때 한 번만 만들어요 ---------- */
let N32,N16,N8,N4,AN,DS;
function noise(cell,oct,seed){const n=128,f=new Float32Array(n*n);let am=1;for(let k=0;k<oct&&cell>=2;k++,cell>>=1,am*=.5){const g=n/cell,v=new Float32Array(g*g);for(let i=0;i<g*g;i++){seed=(Math.imul(seed,1103515245)+12345)&0x7fffffff;v[i]=(seed>>8)/0x7fffff;}
  const sx=new Float32Array(cell);for(let i=0;i<cell;i++){const u=i/cell;sx[i]=u*u*(3-2*u);}
  for(let y=0;y<n;y++){const gy=y/cell|0,sy=sx[y%cell],a=gy*g,b=((gy+1)%g)*g;for(let x=0;x<n;x++){const gx=x/cell|0,s=sx[x%cell],h=(gx+1)%g,p=v[a+gx],r=v[b+gx];const u=p+(v[a+h]-p)*s,w=r+(v[b+h]-r)*s;f[y*n+x]+=am*(u+(w-u)*sy);}}}
 // 값이 고르게 퍼지도록 펴기 → '세기 k 아래는 지우기'가 딱 k만큼 지워요
 let lo=1e9,hi=-1e9;for(let i=0;i<f.length;i++){if(f[i]<lo)lo=f[i];if(f[i]>hi)hi=f[i];}const B=1024,ht=new Uint32Array(B),sc=(B-1)/(hi-lo);for(let i=0;i<f.length;i++)ht[(f[i]-lo)*sc|0]++;let ac=0;const mp=new Uint8Array(B);for(let i=0;i<B;i++){ac+=ht[i];mp[i]=min(255,ac/f.length*256|0);}
 const o=new Uint8Array(n*n);for(let i=0;i<f.length;i++)o[i]=mp[(f[i]-lo)*sc|0];return o;}
const PRE=[()=>{N32=N32||noise(32,4,11);},()=>{N16=N16||noise(16,3,23);},()=>{N8=N8||noise(8,2,37);},()=>{N4=N4||noise(4,1,53);},()=>{if(AN)return;const a=new Uint8Array(65536);DS=new Float32Array(65536);for(let y=0;y<256;y++)for(let x=0;x<256;x++){const dx=x-128,dy=y-128,i=y<<8|x;DS[i]=sqrt(dx*dx+dy*dy);a[i]=((atan2(dy,dx)/TAU+1)*256)&255;}AN=a;}];
function prep(){if(!AN)for(const f of PRE)f();}
/* 첫 스킬에서 덜컥하지 않게, 화면이 쉬는 틈에 한 장씩 미리 만들어 둬요 */
if(typeof window!=='undefined'&&!window.__sim){let i=0;const idle=f=>window.requestIdleCallback?requestIdleCallback(f,{timeout:5000}):setTimeout(f,80),go=()=>{if(AN||i>=PRE.length)return;PRE[i++]();idle(go);};setTimeout(()=>idle(go),2500);}

/* ---------- 그림판 ---------- */
let W=0,H=0,D=null,IM=null,CV=null,CX=null,POST=[];
function begin(){const S=F.S(),w=ceil(VW()/S),h=ceil(VH()/S);W=w;H=h;if(!CV||CV.width!==w||CV.height!==h){CV=document.createElement('canvas');CV.width=w;CV.height=h;CX=CV.getContext('2d',{willReadFrequently:true});IM=CX.createImageData(w,h);D=new Uint32Array(IM.data.buffer);}D.fill(0);POST=[];}
function end(){CX.putImageData(IM,0,0);P.blit(CV,0,0);if(POST.length){P.blend('lighter');for(const h of POST)P.halo(h[0],h[1],h[2],h[3],h[4]);P.blend();}}
/* 빛무리: hal=그림 뒤에 깔리는 빛, bloom=그림 위로 번지는 빛 (색마다 한 장씩 구워 둔 그림이라 가벼워요) */
const hal=(x,y,r,c,a)=>{if(NQ>6&&a<.4)return;P.halo(x,y,r,c,a);},bloom=(x,y,r,c,a)=>{if(a>(NQ>6?.3:.03)&&POST.length<(NQ>6?5:20))POST.push([x,y,r,c,a]);};
/* 임시 그림판: 자주 쓰는 그림(달·칼·주먹 등)을 한 번만 그려 두기 */
function bakeSpr(w,h,fn){prep();const o=[W,H,D];W=w;H=h;D=new Uint32Array(w*h);try{fn();}finally{const d=D;[W,H,D]=o;return{w,h,d};}}

/* ---------- 찍기 도구 ---------- */
const pset=(x,y,c)=>{x=round(x);y=round(y);if(x>=0&&x<W&&y>=0&&y<H)D[y*W+x]=c;};
function hspan(y,a,b,c){if(y<0||y>=H)return;a=max(0,a);b=min(W-1,b);for(let i=y*W+a,e=y*W+b;i<=e;i++)D[i]=c;}
function rect(x,y,w,h,c){x=round(x);y=round(y);w=max(1,round(w));h=max(1,round(h));for(let j=y;j<y+h;j++)hspan(j,x,x+w-1,c);}
function disc(x,y,r,c){if(r<=.3)return;if(r<.8){pset(x,y,c);return;}const a=ceil(y-r),b=floor(y+r);for(let j=a;j<=b;j++){const s=sqrt(max(0,r*r-(j-y)*(j-y)));hspan(j,round(x-s),round(x+s),c);}}
function ell(x,y,rx,ry,c){if(rx<=.3||ry<=.3)return;const a=ceil(y-ry),b=floor(y+ry);for(let j=a;j<=b;j++){const u=(j-y)/ry,s=rx*sqrt(max(0,1-u*u));hspan(j,round(x-s),round(x+s),c);}}
function ln(x0,y0,x1,y1,c){x0=round(x0);y0=round(y0);x1=round(x1);y1=round(y1);const dx=abs(x1-x0),dy=-abs(y1-y0),sx=x0<x1?1:-1,sy=y0<y1?1:-1;let e=dx+dy;for(let g=0;g<600;g++){if(x0>=0&&x0<W&&y0>=0&&y0<H)D[y0*W+x0]=c;if(x0===x1&&y0===y1)break;const f=2*e;if(f>=dy){e+=dy;x0+=sx;}if(f<=dx){e+=dx;y0+=sy;}}}
/* 끝으로 갈수록 가늘어지는 획 (불똥·빛줄기·바람 가닥) */
const CPX=new Float64Array(4),CPY=new Float64Array(4);
/* 두꺼운 획: 양 끝 원과 옆선 네모를 줄마다 한 번에 칠해요 */
function caps(x0,y0,x1,y1,r0,r1_,c){const dx=x1-x0,dy=y1-y0,d=hypot(dx,dy),sn=d>1e-6?(r0-r1_)/d:2;if(sn>=1){disc(x0,y0,r0,c);return;}if(sn<=-1){disc(x1,y1,r1_,c);return;}
 const ux=dx/d,uy=dy/d,cs=sqrt(1-sn*sn);CPX[0]=x0+r0*(ux*sn-uy*cs);CPY[0]=y0+r0*(uy*sn+ux*cs);CPX[1]=x1+r1_*(ux*sn-uy*cs);CPY[1]=y1+r1_*(uy*sn+ux*cs);CPX[2]=x1+r1_*(ux*sn+uy*cs);CPY[2]=y1+r1_*(uy*sn-ux*cs);CPX[3]=x0+r0*(ux*sn+uy*cs);CPY[3]=y0+r0*(uy*sn-ux*cs);
 for(let j=max(0,ceil(min(y0-r0,y1-r1_))),e=min(H-1,floor(max(y0+r0,y1+r1_)));j<=e;j++){let a=1e6,b=-1e6;const q0=r0*r0-(j-y0)*(j-y0),q1=r1_*r1_-(j-y1)*(j-y1);if(q0>=0){const z=sqrt(q0);a=x0-z;b=x0+z;}if(q1>=0){const z=sqrt(q1);if(x1-z<a)a=x1-z;if(x1+z>b)b=x1+z;}
  for(let i=0;i<4;i++){const k=(i+1)&3,ya=CPY[i],yb=CPY[k];if((ya<=j)!==(yb<=j)){const X=CPX[i]+(j-ya)/(yb-ya)*(CPX[k]-CPX[i]);if(X<a)a=X;if(X>b)b=X;}}
  if(a<=b)hspan(j,round(a),round(b),c);}}
function tap(x0,y0,x1,y1,w0,w1,c){const dx=x1-x0,dy=y1-y0,dw=w1-w0,L=max(abs(dx),abs(dy));if(!(L<4000))return;const n=max(1,ceil(L));let a=0,b=n;
 if(w0>1.3||w1>1.3){const m=(1.3-w0)/dw;if(w0>1.3&&w1>1.3){caps(x0,y0,x1,y1,w0,w1,c);return;}if(w0>1.3){caps(x0,y0,x0+dx*m,y0+dy*m,w0,1.3,c);a=ceil(m*n);}else{caps(x0+dx*m,y0+dy*m,x1,y1,1.3,w1,c);b=floor(m*n);}}
 for(let i=a;i<=b;i++){const u=i/n,x=x0+dx*u,y=y0+dy*u;if(w0+dw*u<=.75)pset(x,y,c);else{const X=round(x-.5),Y=round(y-.5);if(X>=-1&&X<W&&Y>=-1&&Y<H){const p=X<0?0:X,q=X+1<W?X+1:X;if(Y>=0){const k=Y*W;D[k+p]=c;D[k+q]=c;}if(Y+1<H){const k=(Y+1)*W;D[k+p]=c;D[k+q]=c;}}}}}
const PX=new Float64Array(4096*32),PC=new Uint8Array(4096);
function poly(pts,c){const n=pts.length;if(n<3)return;let a=1e9,b=-1e9;for(let i=0;i<n;i++){const y=pts[i][1];if(y<a)a=y;if(y>b)b=y;}a=max(0,ceil(a-.5));b=min(H-1,floor(b+.5));if(!(a<=b))return;for(let j=a;j<=b;j++)PC[j]=0;
 for(let i=0;i<n;i++){const p=pts[i],r=pts[i+1<n?i+1:0],p1=p[1],r1_=r[1];if(p1===r1_)continue;const lo=p1<r1_?p1:r1_,hi=p1<r1_?r1_:p1,dy=r1_-p1,dx=r[0]-p[0],p0=p[0];for(let j=max(a,ceil(lo-.01)),e=min(b,ceil(hi-.01)-1);j<=e;j++){const k=PC[j];if(k>31)continue;const x=p0+(j+.01-p1)/dy*dx,q0=j<<5;let m=k;while(m>0&&PX[q0+m-1]>x){PX[q0+m]=PX[q0+m-1];m--;}PX[q0+m]=x;PC[j]=k+1;}}
 for(let j=a;j<=b;j++){const k=PC[j],q0=j<<5;for(let i=0;i+1<k;i+=2)hspan(j,round(PX[q0+i]),round(PX[q0+i+1]),c);}}
/* 투명하게 섞기 · 빛 더하기 (a: 0~1) */
function bl(i,c,a){a=a*256|0;const d=D[i];if(!d){D[i]=(c&0xffffff|((a*255>>8)<<24))>>>0;return;}const v=256-a,da=d>>>24,oa=min(255,a+(da*v>>8));D[i]=((oa<<24)|((((c>>>16&255)*a+(d>>>16&255)*v)>>8)<<16)|((((c>>>8&255)*a+(d>>>8&255)*v)>>8)<<8)|(((c&255)*a+(d&255)*v)>>8))>>>0;}
function ad(i,c,a){a=a*256|0;const d=D[i];if(!d){D[i]=(c&0xffffff|((a*255>>8)<<24))>>>0;return;}D[i]=((max(d>>>24,a>255?255:a)<<24)|(min(255,(d>>>16&255)+((c>>>16&255)*a>>8))<<16)|(min(255,(d>>>8&255)+((c>>>8&255)*a>>8))<<8)|min(255,(d&255)+((c&255)*a>>8)))>>>0;}
function rectA(x,y,w,h,c,a){x=round(x);y=round(y);for(let j=max(0,y);j<min(H,y+h);j++)for(let i=max(0,x);i<min(W,x+w);i++)bl(j*W+i,c,a);}
function ellA(x,y,rx,ry,c,a){const y0=max(0,ceil(y-ry)),y1=min(H-1,floor(y+ry));for(let j=y0;j<=y1;j++){const u=(j-y)/ry,s=rx*sqrt(max(0,1-u*u));for(let i=max(0,round(x-s)),e=min(W-1,round(x+s));i<=e;i++)bl(j*W+i,c,a);}}
/* 테두리: 칠해진 도트 바깥 한 칸을 어두운 색으로 둘러요 (밝은 풀밭 위에서도 또렷해져요) */
function edge(c,x0,y0,x1,y1){x0=max(1,floor(x0==null?1:x0));y0=max(1,floor(y0==null?1:y0));x1=min(W-2,ceil(x1==null?W:x1));y1=min(H-2,ceil(y1==null?H:y1));const T=c&0xffffff|0xfe000000;for(let y=y0;y<=y1;y++){let i=y*W+x0;for(let x=x0;x<=x1;x++,i++){if(D[i])continue;const a=D[i-1]>>>24,b=D[i+1]>>>24,e=D[i-W]>>>24,f=D[i+W]>>>24;if(a===255||b===255||e===255||f===255)D[i]=T>>>0;}}}
/* 내 마음대로 칠하기: f(x,y,i)가 돌려준 색을 찍어요 (0이면 비워 둠) */
function shade(x0,y0,x1,y1,f){x0=max(0,floor(x0));y0=max(0,floor(y0));x1=min(W-1,ceil(x1));y1=min(H-1,ceil(y1));for(let y=y0;y<=y1;y++)for(let x=x0,i=y*W+x0;x<=x1;x++,i++){const c=f(x,y,i);if(c)D[i]=c;}}

/* ---------- 그림 조각(스프라이트) ---------- */
const mkS=(rows,pal)=>{const h=rows.length,w=max(...rows.map(r=>r.length)),d=new Uint32Array(w*h),pc={};for(const k in pal)pc[k]=C(pal[k]);rows.forEach((r,y)=>{for(let x=0;x<r.length;x++)if(pc[r[x]])d[y*w+x]=pc[r[x]];});return{w,h,d};};
const reS=(s,f)=>({w:s.w,h:s.h,d:s.d.map(v=>v?f(v):0)});
/* rot 회전 · sc 크기 · fx 좌우 뒤집기 · ox,oy 중심(0~1) · tint 한 가지 색으로 · a 투명도 · er 0~1 흩어지며 사라지기 */
function spr(s,x,y,o){o=o||{};const sc=o.sc||1,ro=o.rot||0,ox=(o.ox==null?.5:o.ox)*s.w,oy=(o.oy==null?.5:o.oy)*s.h,sy=o.sy||sc,ti=o.tint||0,a=o.a==null?1:o.a,er=(o.er||0)*256,fx=o.fx?-1:1;if(a<=.02||sc<=.02)return;
 const c=cos(ro),n=sin(ro),ex=[[-ox,-oy],[s.w-ox,-oy],[s.w-ox,s.h-oy],[-ox,s.h-oy]].map(([u,v])=>{const p=u*sc*fx,r=v*sy;return[p*c-r*n,p*n+r*c];}),x0=max(0,floor(x+min(...ex.map(e=>e[0]))-1)),x1=min(W-1,ceil(x+max(...ex.map(e=>e[0]))+1)),y0=max(0,floor(y+min(...ex.map(e=>e[1]))-1)),y1=min(H-1,ceil(y+max(...ex.map(e=>e[1]))+1)),iu=fx/sc,iv=1/sy,d=s.d,w=s.w,h=s.h;
 for(let j=y0;j<=y1;j++){const dy=j-y;let ux=((x0-x)*c+dy*n),uy=(-(x0-x)*n+dy*c);for(let i=x0;i<=x1;i++,ux+=c,uy-=n){const u=floor(ux*iu+ox),v=floor(uy*iv+oy);if(u<0||v<0||u>=w||v>=h)continue;let p=d[v*w+u];if(!p)continue;if(er&&N8[((v*3+31)&127)<<7|((u*3+17)&127)]<er)continue;if(ti)p=ti;if(a<1)bl(j*W+i,p,a);else D[j*W+i]=p;}}}

/* ---------- 재질 ---------- */
/* 기운 덩이: 결이 감아 도는 공. spin 도는 각(0~255) · tw 감김 · flow 안팎 흐름 · amp 거칠기 · fr 가장자리 일렁임 */
function ball(x,y,r,rp,o){o=o||{};const sp=o.spin||0,tw=o.tw==null?2:o.tw,fl=o.flow||0,am=(o.amp==null?70:o.amp)/128,nz=o.nz||N16,fr=o.fr==null?.12:o.fr,ga=o.ga||0,R=min(126,ceil(r*(1+fr)));x=round(x);y=round(y);if(r<1)return;const iv=255/r;
 for(let j=-R;j<=R;j++){const yy=y+j;if(yy<0||yy>=H)continue;const b=(j+128)<<8,rw=yy*W+x;for(let i=-R;i<=R;i++){const xx=x+i;if(xx<0||xx>=W)continue;const d=DS[b|(i+128)];if(d>R)continue;const n=nz[((d*2-fl)&127)<<7|(((AN[b|(i+128)]>>1)+sp+d*tw)&127)];let v=255-d*iv+(n-128)*am+ga;if(v<0)continue;const c=rp[v>255?255:v|0];if(c)D[rw+i]=c;}}}
/* 각도별 길이표로 그리는 모양 (별 폭발·꽃·일그러진 고리). ln=바깥 반지름 256칸, cu=안쪽 구멍 */
const LA=new Float32Array(256),LB=new Float32Array(256);
function spikes(n,sd,lo,hi,sh,ro){for(let a=0;a<256;a++){const p=((a+(ro||0))/256*n+n*4),i=floor(p),f=p-i,t=1-abs(f*2-1),L=lerp(lo,hi,.45+.55*r1((i%n)*17+sd));LA[a]=lo*.8+(L-lo*.8)*pow(t,sh||1.6);}return LA;}
function polar(x,y,ln_,cu,rp,o){o=o||{};const m=o.mul||1,nz=o.nz,am=(o.amp||0)/128,fl=o.flow||0,inv=o.inv,sy=o.sy||1,er=(o.er||0)*256;let R=0;for(let a=0;a<256;a++)R=max(R,ln_[a]);R=min(126,ceil(R*m));const Ry=min(126,ceil(R*sy));x=round(x);y=round(y);
 for(let j=-Ry;j<=Ry;j++){const yy=y+j;if(yy<0||yy>=H)continue;const jj=round(j/sy);if(jj<-127||jj>127)continue;const b=(jj+128)<<8,rw=yy*W+x;for(let i=-R;i<=R;i++){const xx=x+i;if(xx<0||xx>=W)continue;const k=b|(i+128),d=DS[k],a=AN[k],L=ln_[a]*m;if(d>L)continue;const u=cu?cu[a]*m:0;if(d<u)continue;let v=inv?(d-u)/(L-u+.01)*255:255-(d-u)/(L-u+.01)*255;if(nz||er){const n=(nz||N16)[((d*2-fl)&127)<<7|((a>>1)&127)];if(er&&n<er)continue;v+=(n-128)*am;}if(v<0)v=0;const c=rp[v>255?255:v|0];if(c)D[rw+i]=c;}}}
/* 부서지는 충격 고리: r 반지름 · w 두께 · er 끊어짐 · sy 눕힌 정도 */
function wring(x,y,r,w,rp,o){o=o||{};const sy=o.sy||1,er=(o.er||0)*256,fl=o.flow||0,nz=o.nz||N16,wb=o.wb==null?.85:o.wb,R=min(126,ceil(r+w)),Ry=min(126,ceil(R*sy));if(r<1)return;x=round(x);y=round(y);const a0=o.a0,a1=o.a1;
 for(let j=-Ry;j<=Ry;j++){const yy=y+j;if(yy<0||yy>=H)continue;const jj=j/sy,ju=round(jj);if(ju<-127||ju>127)continue;const b=(ju+128)<<8,rw=yy*W+x,in2=(r-w*2)*(r-w*2),jq=jj*jj,ot=(r+w)*(r+w)-jq;if(ot<-2)continue;const io=min(R,floor(sqrt(max(0,ot)))+1),ii=in2>jq?ceil(sqrt(in2-jq))-1:0;for(let i=max(-io,-x),ie=min(io,W-1-x);i<=ie;i++){if(i>-ii&&i<ii)i=ii;if(i>ie)break;const dq=i*i+jq;if(dq<in2)continue;const k=b|(i+128),d=sy===1?DS[k]:sqrt(dq);if(d>r+w)continue;const a=AN[k];if(a0!=null){const z=(a-a0)&255;if(z>a1)continue;}const n=nz[(fl&127)<<7|(a&127)];if(wb>.8&&n<46)continue;const ww=w*(1-wb+wb*n/128),e=abs(d-r);if(e>ww)continue;if(er&&nz[((d*3+40)&127)<<7|((a*2)&127)]<er)continue;const c=rp[min(255,(1-e/ww)*255)|0];if(c)D[rw+i]=c;}}}
/* 휘두르는 베기 자국(초승달): a0 시작 각도(0~255) · sw 도는 양(±) · k 그어진 정도 0~1 · tk 꼬리 지워진 정도 0~1 */
const SWW=new Float64Array(256),SWC=new Float64Array(256),SWE=new Float64Array(256);
function slash(x,y,r,a0,sw,w,k,tk,rp,o){o=o||{};if(k<=tk)return;const sy=o.sy||1,er=(o.er||0)*256,R=min(126,ceil(r+1)),dir=sw<0?-1:1,A=abs(sw);x=round(x);y=round(y);const ro=o.ro||0,cr=cos(ro),sr=sin(ro);
 const fast=!ro||sy===1,q2=(r+1.6)*(r+1.6),q1=r-w*1.6-1.6;for(let a=0;a<256;a++){const z=(((a-a0)*dir)&255)/A;if(z>k||z<tk){SWW[a]=0;continue;}const m=(z-tk)/(1-tk);SWW[a]=w*pow(sin(PI*min(1,m*.92+.04)),.7)*(.35+.65*(z/k));SWC[a]=.55+.45*(z/k);SWE[a]=er*(1.4-z);}for(let j=-R;j<=R;j++){const yy=y+j;if(yy<0||yy>=H)continue;const rw=yy*W+x;let io=R,ii=0;if(fast){const jj=j/sy,ot=q2-jj*jj;if(ot<0)continue;io=min(R,ceil(sqrt(ot)));if(q1>0&&q1*q1>jj*jj)ii=floor(sqrt(q1*q1-jj*jj));}for(let i=max(-io,-x),ie=min(io,W-1-x);i<=ie;i++){if(i>-ii&&i<ii)i=ii;if(i>ie)break;let u=i,v=j;if(ro){u=i*cr+j*sr;v=-i*sr+j*cr;}if(sy!==1){v/=sy;if(v<-127||v>127)continue;}const b=(round(v)+128)<<8|(round(u)+128);if(b<0||b>65535)continue;const d=DS[b];if(d>r||d<r-w*1.6)continue;const an=AN[b],ww=SWW[an];if(!ww)continue;const e=(r-d)/ww;if(e>1)continue;if(er&&N8[((d*3)&127)<<7|(an&127)]<SWE[an])continue;const c=rp[min(255,(1-e)*255*SWC[an])|0];if(c)D[rw+i]=c;}}}
/* 빔: 어느 방향이든. w 반폭 · t 흐르는 시간 · hd 창끝 머리(넓어졌다가 뾰족해지는 정도) · tl 꼬리 가늘기 · fu 결 길이 */
function beam(x0,y0,x1,y1,w,rp,o){o=o||{};const dx=x1-x0,dy=y1-y0,L=hypot(dx,dy);if(L<1||w<.5)return;const ux=dx/L,uy=dy/L,t=o.t||0,sp=o.sp==null?.12:o.sp,am=(o.amp==null?60:o.amp)/128,fu=o.fu||1,fv=o.fv||2,nz=o.nz||N16,tl=o.tl==null?.12:o.tl,hd=o.hd||0,rd=o.rd==null?1:o.rd,M=w*(1.35+hd),X0=max(0,floor(min(x0,x1)-M)),X1=min(W-1,ceil(max(x0,x1)+M)),Y0=max(0,floor(min(y0,y1)-M)),Y1=min(H-1,ceil(max(y0,y1)+M)),sh=t*sp,tw=o.tw||0,wf=o.wf;let wm=1;if(wf)for(let i=0;i<=16;i++)wm=max(wm,wf(i/16,L*i/16)*1.3);const hl=min(w*4.6,(L+w*rd)*.85),vm=(w*(1+hd)*wm+.01)*1.3+1.5,ay_=abs(uy)>.02?1/uy:0;
 for(let j=Y0;j<=Y1;j++){let A=X0,B=X1;if(ay_){const c0=x0+(j-y0)*ux*ay_,h0=abs(vm*ay_);A=max(A,floor(c0-h0));B=min(B,ceil(c0+h0));if(A>B)continue;}let u=(A-x0)*ux+(j-y0)*uy,v=-(A-x0)*uy+(j-y0)*ux;const rw=j*W;for(let i=A;i<=B;i++,u+=ux,v-=uy){if(u<0||u>L+w*rd)continue;let ww=w;const s=u/L;if(s<tl)ww*=sqrt(s/tl);if(hd){const z=(L+w*rd-u)/hl;if(z<1)ww*=z<.46?(1+hd)*pow(z*2.174,.85):1+hd*(1-z)*1.852;}else if(u>L){const e=(u-L)/(w*rd);ww*=sqrt(max(0,1-e*e));}if(wf)ww*=wf(s,u);const e=abs(v)/(ww+.01);if(e>1.3)continue;const n=nz[((u*fu-sh)&127)<<7|((v*fv+64+u*tw)&127)],vv=255*(1.06-e)+(n-128)*am*(.45+e);if(vv<0)continue;const c=rp[vv>255?255:vv|0];if(c)D[rw+i]=c;}}}
/* 불길: 바닥 (x,y)에서 위로 h만큼. w 반폭 · t 시간 · ln 기울기 · up -1이면 위, 1이면 아래로 */
function flame(x,y,w,h,t,rp,o){o=o||{};const sd=(o.sd||0)*37,up=o.up||-1,le=o.lean||0,am=o.amp==null?1:o.amp,sp=o.sp||.09,ro=round(y),n1=o.nz||N16;if(h<2)return;for(let j=0;j<=h;j++){const yy=ro+up*j;if(yy<0||yy>=H)continue;const v=j/h,sw=sin(t*.012+j*.16+sd)*w*.16*v,cx=x+le*v*v*h+sw,ww=w*(1-v*.35)*(j<w*.5?.72+.28*sqrt(j/(w*.5)):1),a=max(0,ceil(cx-ww*1.2)),b=min(W-1,floor(cx+ww*1.2)),ny=((j*1.1-t*sp*(-1)*(-1))|0),rw=yy*W;for(let i=a;i<=b;i++){const e=abs(i-cx)/ww,n=n1[((j-t*sp)&127)<<7|((i+sd+64)&127)],m=N8[((j*2-t*sp*2.1)&127)<<7|((i*2+sd)&127)],vv=255*((1-e*e)*1.18-v*.95)+((n*.65+m*.35)-128)*am*(.55+v*1.05);if(vv<=0)continue;const c=rp[vv>255?255:vv|0];if(c)D[rw+i]=c;}}}
/* 뭉게 연기·폭발 구름: k 0~1 (커졌다가 구멍이 나며 흩어져요) */
function puff(x,y,r,k,rp,sd,o){o=o||{};if(k<=0||k>=1)return;const R=r*(o.grow==null?(.45+.55*eo3(k)):o.grow),er=max(0,(k-.35)/.65),lx=o.lx==null?-.45:o.lx,ly=o.ly==null?-.8:o.ly,Rr=min(126,ceil(R));x=round(x);y=round(y);const sx=(sd*53+(o.dx||0))|0,sy=(sd*91+(o.dy||0))|0,nz=o.nz||N16,ht=(o.hot||0)*255;
 for(let j=-Rr;j<=Rr;j++){const yy=y+j;if(yy<0||yy>=H)continue;const rw=yy*W+x,ot=R*R-j*j;if(ot<0)continue;const io=min(Rr,floor(sqrt(ot))+1);for(let i=max(-io,-x),ie=min(io,W-1-x);i<=ie;i++){const d=sqrt(i*i+j*j)/R;if(d>1)continue;const n=nz[((j+sy)&127)<<7|((i+sx)&127)];if(d>.62+.38*n/255)continue;if(er&&n+(1-d)*50<er*300)continue;let v=118+(i*lx+j*ly)/R*105+(n-128)*.55+ht*(1-d)*(1-k);v=v<0?0:v>255?255:v;const c=rp[v|0];if(c)D[rw+i]=c;}}}

/* ---------- 알갱이 묶음 (위치를 식으로 바로 계산해서 기억할 것이 없어요) ---------- */
/* 튀는 불똥·물방울: n개, t(ms) 지난 뒤. sp 속도(칸/초) · g 중력 · life(ms) · ln 꼬리 길이(ms) · cols 밝은 것부터 */
function sparks(x,y,n,t,o){if(t<0)return;const sd=o.sd||0,g=o.g==null?90:o.g,dr=o.dr==null?2.4:o.dr,ln_=o.ln==null?46:o.ln,cols=o.cols,m=cols.length,a0=o.a0==null?0:o.a0,aw=o.aw==null?TAU:o.aw,sy=o.sy||1;if(thin())n=ceil(n*.6);
 for(let i=0;i<n;i++){const z=sd+i*5,life=o.life*(.55+.6*r1(z)),k=t/life;if(k>=1)continue;const a=a0+(r1(z+1)-.5)*aw,s=o.sp*(.35+.85*r1(z+2)),ox=(o.rx||0)*(r1(z+3)-.5)*2,oy=(o.ry||0)*(r1(z+4)-.5)*2,ca=cos(a)*s,sa=sin(a)*s,u=t/1000,e=dr?(1-Math.exp(-dr*u))/dr:u,px=x+ox+ca*e,py=y+oy+sa*e*sy+g*u*u*.5,u2=max(0,t-ln_*(1-k*.5))/1000,e2=dr?(1-Math.exp(-dr*u2))/dr:u2,c=cols[min(m-1,k*m|0)],w=(o.w||1)*(1-k)*(.6+.6*r1(z+6));tap(px,py,x+ox+ca*e2,y+oy+sa*e2*sy+g*u2*u2*.5,w,.3,c);if(w>1.1)pset(px,py,cols[0]);}}
/* 한 점으로 모여드는 기운 */
function gather(x,y,R,n,k,cols,sd,o){o=o||{};if(k<=0||k>=1)return;if(thin())n=ceil(n*.6);for(let i=0;i<n;i++){const z=sd+i*7,st=r1(z)*.55,u=(k-st)/(1-st);if(u<=0||u>=1)continue;const a=r1(z+1)*TAU+u*(o.tw==null?1.6:o.tw),d=R*(.6+.6*r1(z+2))*(1-u*u),u2=max(0,u-.09),a2=a-(u-u2)*(o.tw==null?1.6:o.tw),d2=R*(.6+.6*r1(z+2))*(1-u2*u2);tap(x+cos(a)*d,y+sin(a)*d*(o.sy||.9),x+cos(a2)*d2,y+sin(a2)*d2*(o.sy||.9),u<.7?.9:.5,.3,cols[i%cols.length]);}}
/* 떨어지는·날리는 조각(잎·꽃잎·깃털·파편): draw(x,y,rot,i,k)로 그려요 */
function bits(x,y,n,t,o,draw){if(t<0)return;const sd=o.sd||0,g=o.g==null?120:o.g,dr=o.dr==null?1.6:o.dr;if(thin())n=ceil(n*.65);for(let i=0;i<n;i++){const z=sd+i*9,life=o.life*(.65+.5*r1(z)),k=t/life;if(k>=1)continue;const a=(o.a0==null?0:o.a0)+(r1(z+1)-.5)*(o.aw==null?TAU:o.aw),s=o.sp*(.4+.8*r1(z+2)),u=t/1000,e=dr?(1-Math.exp(-dr*u))/dr:u;draw(x+(o.rx||0)*(r1(z+3)-.5)*2+cos(a)*s*e+(o.sway?sin(u*6+z)*o.sway*u:0),y+(o.ry||0)*(r1(z+4)-.5)*2+sin(a)*s*e+g*u*u*.5,r1(z+5)*TAU+u*(r1(z+6)-.5)*(o.sp2||14),i,k);}}

/* ---------- 틀 ---------- */
/* 단체 보스전 학생 화면(화면 꼭대기를 겨눔)에서는 문제를 덜 가리게 조금 작게 */
const mk=c=>{const S=F.S();if(!DRY){W=ceil(VW()/S);H=ceil(VH()/S);}const ax=c.x0/S,ay=c.y0/S,bx=c.x1/S,by=c.y1/S,L=hypot(bx-ax,by-ay)||1;return{S,ax,ay,bx,by,L,ux:(bx-ax)/L,uy:(by-ay)/L,ang:atan2(by-ay,bx-ax),v:by<=ay?-1:1,sc:cl(c.pw||1,.6,1.8),R:max(c.mini?8:14,c.R/S)*(c.rs||1)*(c.mini&&c.y1<20?.85:1),mini:!!c.mini,epic:!!c.epic,big:(c.pw||1)>=1,sd:Math.random()*900|0};};
const shk=()=>{try{shakeBoard();}catch(e){}};
const lift=(el,dy,ms)=>{try{if(el&&el.animate)el.animate([{transform:'none'},{transform:`translateY(${-dy}px) rotate(-2deg)`,offset:.35},{transform:`translateY(${-dy*.8}px) rotate(2deg)`,offset:.7},{transform:'none'}],{duration:ms,easing:'ease-in-out'});}catch(e){}};
/* 이펙트 틀기. ev=[[시각,할 일],…] 은 그 시각이 되면 한 번 해요 (흔들림 등)
   여러 이펙트가 한꺼번에 나와도(단체 보스전 등) 그림판 한 장에 모아 그려서 화면에는 한 프레임에 한 번만 올려요 */
let SHM=null,DRY=null,LN=0,LT=1;const RAW={};
/* 한꺼번에 많이 겹칠 때(단체 보스전에서 스무 명이 같이 때릴 때 등)는 스스로 가벼워져요:
   여섯 개가 넘으면 알갱이를 줄이고 맞은 뒤 흩어지는 끝 장면을 빨리 감고, 그래도 무거우면 가장 오래된 끝 장면부터 정리해요 */
function play(dur,draw,ev,dl,back){prep();if(DRY){DRY.push(draw,dur);return;}ev=(ev||[]).slice().sort((a,b)=>a[0]-b[0]);const now=performance.now(),e={t:-(dl||0),dur,draw,ev,i:0,tl:(ev.length?ev[ev.length-1][0]:dur*.4)+240,st:LN,ts:LT};
 if(!SHM||SHM.off||now-SHM.at>400){const old=SHM;if(old)old.dead=1;const M=SHM={q:old&&!old.off?old.q:[],at:now,last:0,off:0,dead:0,ms:0};F.add(0,1e9,0,0,(P_,p)=>{if(M.dead){p.dur=0;return;}const dt=p.age-M.last,ov=NQ-6,t0=performance.now();M.last=p.age;M.at=t0;begin();let n=0,on=0,cut=M.ms>4&&ov>0?1:0;
   for(let j=0;j<M.q.length;j++){const g=M.q[j],tail=g.t>g.tl;g.t+=tail?dt*max(g.ts,ov>0?min(3,1.4+ov*.2):1):dt;while(g.i<g.ev.length&&g.t>=g.ev[g.i][0]){const f=g.ev[g.i++][1];try{f();}catch(x){}}if(g.t>=g.dur)continue;if(cut&&tail){cut=0;continue;}M.q[n++]=g;if(g.t<g.st)continue;on++;try{g.draw(g.t);}catch(x){if(!g.er){g.er=1;console.warn('sigfx2',x);}}}
   M.q.length=n;NQ=on;end();M.ms+=(performance.now()-t0-M.ms)*.2;if(!n){M.off=1;NQ=0;p.dur=0;}},{nf:1});}
 if(back)SHM.q.unshift(e);else SHM.q.push(e);}
{const c0=F.clear;F.clear=function(){if(SHM)SHM.dead=1;SHM=null;NQ=0;return c0.apply(F,arguments);};}
/* 화면 가라앉히기: a 진하기, t0~t1 동안 */
const dim=(t,c,a,t0,t1,m)=>{if(NQ>4&&m&&m.mini)return;const k=min(q(t,t0,180),1-q(t,t1-260,260));if(k>0)P.fill(c,a*k*(m&&m.mini?.5:1));};
/* 번쩍: 딱 두세 장면만 */
const pop=(t,T0,c,a,d)=>{const k=q(t,T0,d||110);if(t>=T0&&k<1)P.fill(c,a*(1-k));};

const FX={};
window.SIGFX2={FX,get kit(){return{C,mixC,ramp,ball,polar,spikes,wring,slash,beam,flame,puff,sparks,gather,bits,disc,ell,ln,tap,poly,edge,shade,spr,mkS,bakeSpr,play,begin,end,rock,crys,bolt,crack,boom,twister,drill,pillar,blast,splash,foam,focus};}};
/*FX-BEGIN*/
//# 색띠
const R_WAT=ramp(['','#0a2a78','#1450c0','#2487f0','#58c4ff','#aef0ff','#ffffff'],[14,58,108,158,204,238]),R_WATs=ramp(['#0a2a78','#1450c0','#2487f0','#58c4ff','#aef0ff','#ffffff']),
 R_ICE=ramp(['','#1c3f98','#3b86dc','#74c8ff','#bdf1ff','#ffffff'],[12,64,120,172,222]),R_ICEs=ramp(['#1c3f98','#3b86dc','#74c8ff','#bdf1ff','#ffffff']),
 R_FIR=ramp(['','#5e0d14','#ad1d10','#e8481c','#ff8a1f','#ffc53a','#fff0a0','#ffffff'],[14,46,84,124,164,204,238]),R_FIRs=ramp(['#5e0d14','#ad1d10','#e8481c','#ff8a1f','#ffc53a','#fff0a0']),
 R_BLU=ramp(['','#141c6e','#1d3fc4','#2f7cff','#5cc0ff','#b8f2ff','#ffffff'],[14,54,100,150,200,238]),
 R_PSY=ramp(['','#3d0a56','#8c1a96','#dd35ae','#ff76c8','#ffc4e6','#ffffff'],[14,58,108,160,206,240]),R_PSYs=ramp(['#3d0a56','#8c1a96','#dd35ae','#ff76c8','#ffc4e6','#ffffff']),
 R_VIO=ramp(['','#24093f','#5a1a92','#9a3fe0','#cf86ff','#f3d0ff','#ffffff'],[14,58,108,160,206,240]),R_VIOs=ramp(['#24093f','#5a1a92','#9a3fe0','#cf86ff','#f3d0ff','#ffffff']),
 R_GOL=ramp(['','#7a3a06','#c8720c','#ffae1c','#ffdc4a','#fff6b4','#ffffff'],[14,52,98,150,200,236]),R_GOLs=ramp(['#c05a10','#ff9a1f','#ffd23e','#fff3a8','#ffffff']),
 R_GRS=ramp(['','#0c3b22','#157a35','#38b842','#8de84d','#e2ff9a','#ffffff'],[14,58,108,160,206,240]),R_GRSs=ramp(['#0c3b22','#157a35','#38b842','#8de84d','#e2ff9a']),
 R_TOX=ramp(['','#1c0a34','#4a1684','#8a2fd0','#c46cf4','#efc0ff','#ffffff'],[14,58,108,160,206,240]),
 R_DRK=ramp(['','#0a0618','#1e1040','#3d2280','#6b46c8','#ac8cf8','#efe2ff'],[14,60,112,164,208,240]),
 R_WND=ramp(['','#2a6f8f','#5fb4c8','#a4e4ea','#e2fbfb','#ffffff'],[14,66,122,178,226]),
 R_SMK=ramp(['#3a3f58','#5b6280','#8a92ae','#bcc4d8','#e8eef8','#ffffff']),R_DST=ramp(['#6a5636','#93794c','#bca06c','#dcc598','#f4e6c4','#fffaf0']),
 R_EXP=ramp(['#4a1420','#8f2418','#d8481a','#ff8f26','#ffd048','#fff6c0']),R_FOM=ramp(['#5fa8e8','#93d2fa','#c6eeff','#ecfbff','#ffffff']);
const WHT=C('#ffffff');
//# 재질2
/* 물보라 왕관: 바닥 (x,yb)에서 여러 갈래로 솟았다가 흩어져요. k 0~1 */
const WC=['#ffffff','#ecfbff','#aef0ff','#6fd0ff','#3a9cf8','#1f6fe0','#1450b8','#0a2a78'].map(C);
function splash(x,yb,w,h,k,sd,o){if(k<=0||k>=1)return;o=o||{};const cs=o.cols||WC,rs=sin(pow(k,.5)*PI),sp=.55+.6*eo(k),ww=w*sp,er=max(0,(k-.5)/.5)*270,ny=(sd*29)&127,x0=max(0,floor(x-ww)),x1=min(W-1,ceil(x+ww));for(let i=x0;i<=x1;i++){const e=(i-x)/ww,a=1-e*e;if(a<=0)continue;const s0=(i-x)/sp,j=N8[(ny<<7)|((s0*1.7+sd*13+640)&127)]/255,f=N4[(((ny+9)&127)<<7)|((s0*2+sd*7+640)&127)]/255,tp=yb-h*rs*pow(a,.6)*(.28+.62*j*j+.24*f),hh=yb-tp+w*.16*a*(1-k);if(hh<1)continue;for(let y=max(0,ceil(tp)),ye=min(H-1,floor(tp+hh));y<=ye;y++){const s=(y-tp)/hh,n=N8[((y*.6-k*90)&127)<<7|((i*2+sd)&127)];if(er&&N8[((y+sd)&127)<<7|((i+sd*3)&127)]<er*(1.25-s*.5))continue;const v=s*5.4+(n-128)/128*1.3;D[y*W+i]=cs[s<.07?0:n>216?1:cl(v+.6|0,0,cs.length-1)];}}}
/* 거품·눈·먼지 뭉치: 작은 덩이를 바닥에 둥글게 퍼뜨려요 */
function foam(x,y,rx,ry,k,n,r,rp,sd){if(k<=0||k>=1)return;if(thin())n=ceil(n*.6);for(let j=0;j<n;j++){const a=(j+r1(sd+j))/n*TAU,u=.72+.4*r1(sd+j*3),z=k*(.8+.35*r1(sd+j*5));if(z>=1)continue;puff(x+cos(a)*rx*u,y+sin(a)*ry*u-r*.5*z,r*(.55+.6*r1(sd+j*7)),z,rp,j*3+sd,{nz:N8});}}
//# surf
/* 파도타기: 화면을 가로지르는 큰 파도가 솟아 상대에게 밀려가 부서져요 */
FX.surf=c=>{const m=mk(c),{ax,ay,bx,by,R,sd}=m,tH=1345,far=abs(by-ay)<R*2.2,v=far?-1:m.v,ys=far?by+R*3.4:ay-v*R*1.6,ye=by-v*R*.2;
 const F0=['#ffffff','#ecfbff','#c6eeff','#93d2fa','#5fa8e8'].map(C),B=['#0a2a78','#1246ae','#1b66d8','#2f8df2','#58b8ff','#8edcff','#c2f3ff'].map(C),SH=C('#04143c');
 const WD=m.mini?R*5:1e4; /* 단체 보스전에서는 파도 폭을 좁혀서 옆 글씨와 문제를 덜 가려요 */
 const wave=(t,lag,amp,al)=>{const T=t-lag,k=q(T,60,tH-60),z=pow(k,1.55),out=q(T,tH,760),y0=lerp(ys,ye,z)+v*R*1.9*eo(out),hW=R*(.5+1.75*eo(q(T,0,tH*.8)))*amp*(1-out),ln_=R*(1.2+4.6*k)*amp,er=out*out*300;if(T<0||out>=1)return;
  const up=v<0,fr=T*.05,cm=lerp(ax,bx,k),wd=m.mini?WD*2:W,x0=max(0,floor(cm-WD)),x1=min(W-1,ceil(cm+WD)),cr=new Float32Array(W);let lo=1e9,hi=-1e9;
  for(let x=x0;x<=x1;x++){const e=(x-cm)/wd,bow=R*1.5*e*e*4*(1-k*.55);cr[x]=y0-v*bow+sin(x*.085+T*.0035+lag)*R*.16+sin(x*.21-T*.006)*R*.07;}
  if(up){ // 뒤에서 본 파도: 거품 마루 → 솟은 등줄기 → 뒤따르는 물판
   for(let x=x0;x<=x1;x++){const ed=(WD-abs(x-cm))/(R*1.6)*255,yc=cr[x],fm=R*(.34+.5*N8[((T*.02|0)&127)<<7|(x*1&127)]/255)*amp*(1-out*.6),top=ceil(yc-fm),bot=min(H-1,floor(yc+hW+ln_));
    for(let y=max(0,top);y<=bot;y++){if(ed<255&&N8[((y*2-fr*2)&127)<<7|((x*3)&127)]>ed)continue;const s=y-yc,i=y*W+x;let c;
     if(s<fm*.15){const n=N8[((y*1+fr*2)&127)<<7|(x&127)];c=n>150?F0[0]:n>86?F0[1]:n>34?F0[2]:F0[3];}
     else if(s<hW){const u=s/hW,n=N8[((y*.55-fr*3)&127)<<7|((x*2)&127)],g=u*5.6+(n-128)/128*1.1;c=n>214&&u<.75?F0[2]:B[cl(6-g|0,0,6)];if(u<.16&&n>90)c=F0[2];}
     else{const u=(s-hW)/ln_,n=N16[((y+fr)&127)<<7|(x&127)],w=abs(N16[((y*2-fr*1.6)&127)<<7|((x+40)&127)]-128);if(n<u*u*250+er)continue;c=w<9?F0[u<.35?2:3]:w<18?B[5]:n>190?B[3]:u<.3?B[1]:B[2];
      if(u>.25){bl(i,c,.86-u*.55);continue;}}
     if(er&&N8[(y&127)<<7|(x&127)]<er)continue;D[i]=c;}}
  }else{ // 앞에서 본 파도: 말린 거품 마루 → 속이 비치는 물벽 → 바닥 거품
   for(let x=x0;x<=x1;x++){const ed=(WD-abs(x-cm))/(R*1.6)*255,yb=cr[x],fm=R*(.3+.42*N8[((T*.02|0)&127)<<7|(x&127)]/255)*amp,top=ceil(yb-hW-fm),t2=max(0,ceil(yb-hW-ln_));
    for(let y=t2,b=min(H-1,floor(yb+fm*.7));y<=b;y++){if(ed<255&&N8[((y*2+fr*2)&127)<<7|((x*3)&127)]>ed)continue;const s=yb-y,i=y*W+x;let c;
     if(s>hW+fm){const u=(s-hW-fm)/ln_,n=N16[((y-fr)&127)<<7|(x&127)],w=abs(N16[((y*2+fr*1.6)&127)<<7|((x+40)&127)]-128);if(n<u*u*250+er)continue;c=w<9?F0[2]:n>190?B[3]:B[2];bl(i,c,.86-u*.6);continue;}
     if(s<0){const n=N8[((y-fr*2)&127)<<7|(x&127)];if(n<70)continue;c=n>170?F0[0]:F0[2];}
     else if(s>hW*.8){const n=N8[((y-fr*2)&127)<<7|(x&127)],dr=N8[((T*.012)&127)<<7|((x*2)&127)];if(s<hW*(1-.0016*dr)&&s<hW*.92){const u=s/hW;c=B[u>.86?6:5];}else c=n>140?F0[0]:n>60?F0[1]:F0[2];}
     else{const u=s/hW,n=N8[((y*.6+fr*3)&127)<<7|((x*2)&127)];c=u<.1?F0[n>120?0:2]:B[cl(u*7.4+(n-128)/128*.9|0,0,6)];if(n>222)c=F0[2];}
     if(er&&N8[(y&127)<<7|(x&127)]<er)continue;D[i]=c;}}}
  return[y0,hW,k,out];};
 play(tH+900,t=>{dim(t,'#062a6a',.28,0,tH+900,m);
  const k=q(t,60,tH-60),z=pow(k,1.55),yc=lerp(ys,ye,z);
  wave(t,150,.72);const w=wave(t,0,1);
  // 마루에서 튀는 물방울
  if(w&&k<1&&k>.05)for(let j=0;j<(thin()?16:30);j++){const T0=(t+j*97)%520,ph=T0/520,x=m.mini?lerp(ax,bx,k)+(r1(j*5+floor((t+j*97)/520))-.5)*WD*1.7:r1(j*5+floor((t+j*97)/520))*W,y=w[0]+(v<0?0:-w[1])-R*(.3+1.5*r1(j*3+1))*(ph*2.2-ph*ph*2.4)*(.4+k);pset(x,y,j%3?F0[0]:F0[2]);if(j%4===0)pset(x,y+1,F0[1]);}
  // 부딪히는 순간: 물기둥이 솟고 물보라가 쏟아져요
  const h=t-tH;if(h>=0){const by0=by+R*1.05,g=eo(q(h,0,620));
   splash(bx,by0-R*.5,R*3.1,R*4.6,q(h,0,760),sd);splash(bx+R*.5,by0+R*.1,R*2.5,R*2.9,q(h,60,640),sd+5);
   wring(bx,by0,R*(1.2+4*g),R*.36*(1-g)+.6,R_FOM,{sy:.34,er:q(h,160,460),flow:7});
   foam(bx,by0,R*(1+2.7*g),R*(.35+.9*g),q(h,30,720),thin()?10:18,R*.62,R_FOM,sd);
   sparks(bx,by0-R*1.6,54,h,{sd,sp:R*15,life:1000,a0:-PI/2,aw:2.6,g:R*26,dr:1.3,rx:R*1.8,w:1.7,ln:56,cols:[F0[0],F0[1],F0[2],B[5]]});}
  if(h>=0&&h<90)bloom(bx,by,R*4,'#dff6ff',.8*(1-h/90));
  if(k>.02&&k<1)hal(lerp(ax,bx,k),yc,R*5,'#4db8ff',.3*k);
 },[[tH,shk],[tH+130,shk],[tH+290,shk],[tH,()=>lift(c.toEl,14,560)]]);
 return wait(1360);};
//# 재질3
/* 모난 바위: sd마다 다른 모양, ro 회전. cs=[테두리,그늘,중간,밝은면,반짝] */
const K_RCK=['#2a1d16','#54402f','#7d6248','#a88a66','#d8bf96'].map(C),K_ICE=['#143a8c','#3f86d8','#7cc8fb','#c2f1ff','#ffffff'].map(C),K_LAV=['#2a0f12','#4d1f1c','#74332a','#a8583c','#ff9a3a'].map(C),K_STL=['#1c2440','#4a5878','#8492b4','#c2cde4','#ffffff'].map(C);
const RS1=Float64Array.from({length:32},(_,i)=>sin(i/32*.7854)),RS2=Float64Array.from({length:32},(_,i)=>sin(.7854-i/32*.7854)),RKV=new Float64Array(8);
function rock(x,y,r,sd,ro,cs,o){o=o||{};if(r<1.2){pset(x,y,cs[2]);return;}const R=min(126,ceil(r+1)),V=RKV;for(let i=0;i<8;i++)V[i]=r*(.74+.3*r1(sd*8+i));x=round(x);y=round(y);const ra=(ro||0)/TAU*256+2560,hot=o.hot||0,am=o.crack;
 for(let j=-R;j<=R;j++){const yy=y+j;if(yy<0||yy>=H)continue;const b=(j+128)<<8,rw=yy*W+x;for(let i=-R;i<=R;i++){const xx=x+i;if(xx<0||xx>=W)continue;const d=DS[b|(i+128)];if(d>R)continue;const a=(AN[b|(i+128)]+ra)&255,s=a>>5,f=a&31,ra0=V[s],rb=V[(s+1)&7],L=ra0*rb*.7071/(ra0*RS1[f]+rb*RS2[f]+1e-6);if(d>L+.6)continue;if(d>L-.55){D[rw+i]=cs[0];continue;}
  const inn=d<L*.52,u=(-i*.55-j*.83)/r,g=u*1.5+(r1(sd*8+s+(inn?40:20))-.5)*1.1+(inn?.35:0);let c=cs[g>.95?4:g>.3?3:g>-.42?2:1];if(am&&abs(N16[((j+sd*9)&127)<<7|((i+sd*17)&127)]-128)<am)c=o.cc||cs[4];if(hot&&u<-.1+hot*.6-.6)c=o.hc||cs[4];D[rw+i]=c;}}}
/* 수정·얼음·돌기둥: 밑동 (x,y)에서 an(라디안, 0=위)으로 자라요 */
function crys(x,y,w,h,an,cs,k,sd){k=k==null?1:k;h*=k;if(h<2||w<.8)return;w*=.45+.55*min(1,k*1.4);const s=sin(an),c=cos(an),T=(u,v)=>[x+u*c+v*s,y+u*s-v*c],tp=(r1((sd||0)*3+7)-.5)*w*.7,sh=.62+.16*r1((sd||0)*5+2);
 poly([T(-w-1,-1),T(-w-1,h*sh),T(tp,h+1.6),T(w+1,h*(sh-.08)),T(w+1,-1)],cs[0]);poly([T(-w,0),T(-w,h*sh),T(tp,h),T(w,h*(sh-.08)),T(w,0)],cs[2]);
 poly([T(w*.28,0),T(w*.3,h*(sh-.16)),T(tp,h),T(w,h*(sh-.08)),T(w,0)],cs[1]);poly([T(-w,0),T(-w,h*sh),T(tp,h),T(-w*.38,h*(sh-.12)),T(-w*.42,0)],cs[3]);
 if(w>=2){const a=T(-w*.66,h*.12),b=T(-w*.62,h*(sh-.06));ln(a[0],a[1],b[0],b[1],cs[4]);}const a=T(tp*.9,h*.96),b=T(-w*.3,h*(sh-.08));ln(a[0],a[1],b[0],b[1],cs[4]);}
/* 번개 줄기: 큰 꺾임과 잔 꺾임이 섞인 길. br=곁가지 수 */
function jagp(x0,y0,x1,y1,rg,sd){let p=[[x0,y0],[x1,y1]];const L=hypot(x1-x0,y1-y0),n=max(1,min(5,ceil(Math.log2(max(2,L/5)))));for(let d=0;d<n;d++){const o=[p[0]];for(let i=0;i<p.length-1;i++){const a=p[i],b=p[i+1],dx=b[0]-a[0],dy=b[1]-a[1],z=(r1(sd*31+i*7+d*101)-.5)*2*rg*(1-d*.08);o.push([(a[0]+b[0])/2-dy*z,(a[1]+b[1])/2+dx*z],b);}p=o;}return p;}
const K_ELC=['#8a4a00','#ffb300','#ffe64a','#fffbd6'].map(C);
function bolt(x0,y0,x1,y1,w,sd,cs,o){o=o||{};const p=jagp(x0,y0,x1,y1,o.rg==null?.28:o.rg,sd),n=p.length,br=o.br==null?3:o.br,B=[];for(let b=0;b<br;b++){const i=1+floor(r1(sd*3+b*11)*(n-2)),q0=p[i],a=atan2(y1-y0,x1-x0)+(r1(sd+b*17)>.5?1:-1)*(.5+.6*r1(sd+b*5)),L=hypot(x1-x0,y1-y0)*(.14+.22*r1(sd*2+b));B.push(jagp(q0[0],q0[1],q0[0]+cos(a)*L,q0[1]+sin(a)*L,.3,sd+b*7+3));}
 const m=cs.length;for(let l=0;l<m;l++){const ww=max(.5,w*(1-l/(m-.4)));for(const b of B){for(let i=1;i<b.length;i++){const f=1-i/b.length;tap(b[i-1][0],b[i-1][1],b[i][0],b[i][1],ww*.6*f+.4,ww*.5*f+.3,cs[l]);}}for(let i=1;i<n;i++)tap(p[i-1][0],p[i-1][1],p[i][0],p[i][1],ww,ww,cs[l]);}return p;}
/* 땅 갈라짐: 눕혀서 퍼지는 금 */
function crack(x,y,R,k,sd,cs,o){o=o||{};if(k<=0)return;const n=o.n||7,sy=o.sy||.36,G=[];for(let i=0;i<n;i++){const a=(i+.6*r1(sd+i))/n*TAU,L=R*(.6+.5*r1(sd+i*3))*min(1,k),x1=x+cos(a)*L,y1=y+sin(a)*L*sy;G.push(jagp(x,y,x1,y1,.22,sd+i*5));const g=G[G.length-1],h=g[g.length>>1],a2=a+(r1(sd+i*9)>.5?.7:-.7);G.push(jagp(h[0],h[1],h[0]+cos(a2)*L*.42,h[1]+sin(a2)*L*.42*sy,.22,sd+i*5+2));}for(let l=0;l<cs.length;l++)for(let i=0;i<G.length;i++){const p=G[i],w=(o.w||1.6)*(1-l/cs.length)*(i&1?.6:1);for(let j=1;j<p.length;j++){const f=1-(j-.5)/p.length,ww=w*f+.35;if(l&&ww<.62)continue;tap(p[j-1][0],p[j-1][1],p[j][0],p[j][1],ww,ww*.9,cs[l]);}}}
/* 집중선: 화면 바깥에서 한 점으로 몰리는 가는 속도선 (만화 느낌, 길이와 간격이 제각각) */
function focus(x,y,r0,k,n,sd,c,a){const fr=floor(k*9),R=hypot(max(x,W-x),max(y,H-y))*1.05;n=n*1.3|0;for(let i=0;i<n;i++){const z=sd+i*3+fr*37,an=(i+1.7*r1(z))/n*TAU,u=r1(z+1),g=r1(z+2),d=min(R*.8,r0*(1+1.5*u*u)),w=.4+1.7*g*g*g,cx=cos(an),cy=sin(an),p=[[x+cx*d,y+cy*d],[x+cx*R-cy*w,y+cy*R+cx*w],[x+cx*R+cy*w,y+cy*R-cx*w]];
  let y0=max(0,ceil(min(p[0][1],p[1][1],p[2][1]))),y1=min(H-1,floor(max(p[0][1],p[1][1],p[2][1])));for(let j=y0;j<=y1;j++){let lo=1e9,hi=-1e9;for(let e=0;e<3;e++){const u=p[e],v=p[(e+1)%3];if((u[1]<=j)!==(v[1]<=j)){const xx=u[0]+(j-u[1])/(v[1]-u[1])*(v[0]-u[0]);lo=min(lo,xx);hi=max(hi,xx);}}if(hi>=lo)for(let i2=max(0,round(lo)),e2=min(W-1,round(hi));i2<=e2;i2++)bl(j*W+i2,c,a);}}}
/* 만화 폭발 별: 테두리 → 색 → 노랑 → 흰 심 */
function boom(x,y,r,n,sd,cs,o){o=o||{};if(r<1.5)return;const ro=o.ro||0,L=spikes(n,sd,r*(o.lo||.5),r,o.sh||1.25,ro);const B=LB;for(let i=0;i<256;i++)B[i]=L[i];const m=cs.length;let R=0;for(let i=0;i<256;i++)R=max(R,B[i]);R=min(126,ceil(R+1));x=round(x);y=round(y);const st=o.st||[1,.86,.62,.38,.2];
 for(let j=-R;j<=R;j++){const yy=y+j;if(yy<0||yy>=H)continue;const b=(j+128)<<8,rw=yy*W+x;for(let i=-R;i<=R;i++){const xx=x+i;if(xx<0||xx>=W)continue;const d=DS[b|(i+128)],l=B[AN[b|(i+128)]];if(d>l)continue;const u=d/l;if(o.ho&&u<o.ho)continue;let c=0;while(c<m-1&&u<st[c+1])c++;D[rw+i]=cs[c];}}}
/* 회오리: 바닥 (x,yb)에서 위로 h, 아래폭 w0 → 위폭 w1. 감긴 띠가 앞쪽은 밝고 뒤쪽은 어두워요 */
const TAS=Float64Array.from({length:1025},(_,i)=>Math.asin(cl((i-512)/512,-1,1))/PI*1.05),TZ=Float64Array.from({length:1025},(_,i)=>.4+.6*sqrt(max(0,1-pow((i-512)/512,2)*.92))),TSN=Float64Array.from({length:257},(_,i)=>.2+.8*sin(i/256*PI));
function twister(x,yb,h,w0,w1,t,rp,o){o=o||{};const sw=o.sway==null?.16:o.sway,sp=o.sp||.012,gp=o.gap==null?.36:o.gap,a=o.a==null?1:o.a,er=(o.er||0)*256,tn=o.turns||5,pw=o.pw||1.3;for(let j=0;j<=h;j++){const yy=round(yb-j);if(yy<0||yy>=H)continue;const v=j/h,w=lerp(w0,w1,pow(v,pw))*(1+.06*sin(t*.018+j*.45)),cx=x+sin(t*.007+v*4.4)*w1*sw*(.35+v)+(o.lean||0)*v*h,ph=tn*pow(v,.72)*1.0;for(let i=max(0,ceil(cx-w*1.14)),e=min(W-1,floor(cx+w*1.14));i<=e;i++){const u=(i-cx)/w,au=abs(u),nn=(N16[((j*1.6-t*.05)&127)<<7|((i*1.2+t*.07)&127)]-128)/128;if(au>1&&nn<.35)continue;if(er&&N8[(yy&127)<<7|(i&127)]<er)continue;const ti=au>=1?(u<0?0:1024):(u*512+512.5)|0,th=TAS[ti];let p=ph+th-t*sp+nn*.2+u*u*.22;p-=floor(p);let c=0;if(p>gp){const s=(p-gp)/(1-gp);c=rp[cl(TSN[(s*256+.5)|0]*TZ[ti]*255+(s<.45?30:-14),0,255)|0];}else{let r=ph-th+.5-t*sp-u*u*.22;r-=floor(r);if(r>gp+.08)c=rp[o.bk||52];else if(nn>.45)c=rp[30];}if(!c)continue;if(a<1)bl(yy*W+i,c,a);else D[yy*W+i]=c;}}}
/* 드릴 바람·소용돌이 관: (x0,y0)→(x1,y1)을 나선 띠가 감고 돌아요 */
function drill(x0,y0,x1,y1,wf,t,rp,o){o=o||{};const dx=x1-x0,dy=y1-y0,L=hypot(dx,dy);if(L<2)return;const ux=dx/L,uy=dy/L,M=(o.mw||12)*1.15,n=o.n||2,pt=o.pt||.14,sp=o.sp||.02,X0=max(0,floor(min(x0,x1)-M)),X1=min(W-1,ceil(max(x0,x1)+M)),Y0=max(0,floor(min(y0,y1)-M)),Y1=min(H-1,ceil(max(y0,y1)+M)),gp=o.gap==null?.42:o.gap;
 for(let j=Y0;j<=Y1;j++){let u=(X0-x0)*ux+(j-y0)*uy,v=-(X0-x0)*uy+(j-y0)*ux;const rw=j*W;for(let i=X0;i<=X1;i++,u+=ux,v-=uy){if(u<0||u>L)continue;const w=wf(u/L,u);if(w<.6)continue;const e=v/w;if(e>1||e<-1)continue;const th=Math.asin(e)/PI,z=sqrt(1-e*e),nn=(N16[((u*1.5-t*.1)&127)<<7|((v*2+64)&127)]-128)/128;let p=(u*pt+th*n*.5-t*sp+nn*.16);p-=floor(p);let c=0;if(p>gp){const s=(p-gp)/(1-gp);c=rp[cl((.18+.82*sin(s*PI))*(.42+.58*z)*255+(s<.5?26:-12),0,255)|0];}else{let r=(u*pt-th*n*.5+.5-t*sp);r-=floor(r);if(r>gp+.12)c=rp[46];}if(c)D[rw+i]=c;}}}
/* 빛기둥: 위에서 내려오는 줄무늬 빛 (가장자리는 섞어서 부드럽게) */
function pillar(x,y0,y1,w,cs,t,o){o=o||{};if(w<.5)return;const a=o.a==null?1:o.a,X0=max(0,ceil(x-w*1.5)),X1=min(W-1,floor(x+w*1.5));y0=max(0,floor(y0));y1=min(H-1,floor(y1));for(let i=X0;i<=X1;i++){const e=abs(i-x)/w,n=N8[((t*.08)&127)<<7|((i*3)&127)]/255,m=e+(n-.5)*.34;let c,al;if(m<.3){c=cs[3];al=1;}else if(m<.62){c=cs[2];al=.96;}else if(m<.92){c=cs[1];al=.8;}else if(m<1.28){c=cs[0];al=.38;}else continue;al*=a;for(let y=y0;y<=y1;y++){const s=N16[((y*.6+t*.22)&127)<<7|((i*4)&127)];bl(y*W+i,s>205&&m<.9?cs[3]:c,al>=.99?.999:al);}}}
/* 폭발: 불덩이 구름 여러 개가 겹쳐 커졌다가 연기로 흩어져요 */
function blast(x,y,r,k,sd,rp,sm,o){o=o||{};if(k<=0||k>=1)return;const n=thin()?6:10;if(sm)for(let i=0;i<n;i++){const a=(i+r1(sd+i))/n*TAU,u=eo(k);puff(x+cos(a)*r*(.35+.75*u),y+sin(a)*r*(.3+.6*u)-r*.45*u,r*(.42+.22*r1(sd+i*3)),cl(k*1.02,0,1),sm,i*5+sd,{nz:N16});}const k2=k*1.75;if(k2<1){for(let i=0;i<n;i++){const a=(i+.5+r1(sd+i*2))/n*TAU,u=eo3(k2);puff(x+cos(a)*r*(.2+.62*u),y+sin(a)*r*(.18+.56*u)-r*.12*u,r*(.5+.25*r1(sd+i*7)),k2,rp,i*3+sd,{hot:.9});}puff(x,y,r*.95,k2*.9,rp,sd+77,{hot:1.2});}}
//# 격투그림
/* 불타는 기운으로 된 주먹 (위쪽이 손가락 마디) */
const FIST=mkS([
'....kkk.kkkk.kkk....',
'...khhlkhhllkhhlkk..',
'..khhllkhlllkhllkhk.',
'..khlllkllllklllkllk',
'..klllmklllmkllmkllk',
'..kllmmkllmmklmmklmk',
'..klmmdkmmmdkmmdkmdk',
'.kkkkkkkkkkkkkkkkkkk',
'khhhllllllllmkmmmmdk',
'khhllllllllmmdkmmmdk',
'khllllmmmmmmddkmmddk',
'.kkmmmmmmddddkmmmddk',
'..kkkkkkkkkkkmmmmdk.',
'..kddmmmmmmmmmmmddk.',
'...kddmmmmmmmmmddk..',
'....kddddmmmmdddk...',
'.....kkdddddddkk....',
'.....kmllmmmmddk....',
'.....kmllmmmmddk....',
'.....kmmmmmmmddk....'],{k:'#4a0f0a',d:'#a62c12',m:'#e8601c',l:'#ffa63a',h:'#fff0a8'});
const K_HIT=['#7a1408','#ff6a1c','#ffc93a','#fff6cc','#ffffff'].map(C),K_CRK=['#2a120c','#ff7a22','#ffe27a'].map(C);
//# closecombat
/* 인파이트: 불타는 주먹 아홉 번 연타 → 온 힘을 실은 마지막 한 방 */
FX.closecombat=c=>{const m=mk(c),{ax,ay,bx,by,R,sd,ang,ux,uy}=m,PT=[505,592,695,758,864,941,1012,1096,1181],tH=1285,ro=ang+PI/2,nx=-uy,ny=ux,
 HP=PT.map((T,i)=>{const s=i%2?1:-1,a=s*R*(.35+.75*r1(sd+i)),b=R*(r1(sd+i*3)-.5)*1.3;return{T,s,x:bx+nx*a+ux*b,y:by+ny*a+uy*b,ro:ro+s*(.12+.3*r1(sd+i*5))};}),gy=by+R*1.05;
 play(tH+1150,t=>{const h=t-tH;dim(t,'#2a0905',.36,60,tH+760,m);
  // 기합: 발밑에서 치솟는 투지
  if(t<tH+60){const k=min(q(t,0,200),1-q(t,tH-120,180));for(let j=0;j<6;j++){const o=(j-2.5)/2.5;flame(ax+o*R*1.35,ay+R*1.25-abs(o)*2,R*.34,R*(1.1+.7*r1(j+sd))*k*(1.15-.3*abs(o)),t+j*140,R_FIR,{sd:j,amp:1.1,sp:.1});}gather(ax,ay,R*2.6,20,q(t,20,460),K_HIT.slice(1,4),sd);wring(ax,ay+R*1.1,R*2.4*eo(q(t,60,420)),R*.2*(1-q(t,60,420))+.3,R_GOL,{sy:.36,flow:3});}
  if(t>420&&t<tH+140)focus(bx,by,R*(2.5-.5*q(t,420,860)),t*.006,thin()?14:24,sd,C('#fff2c8'),.4);
  // 연타
  for(let i=0;i<9;i++){const g=HP[i],u=(t-g.T+85)/85,k=(t-g.T)/170,S0=R/11.5;if(u>0&&k<.75){const e=u<1?ei(u):1,X=g.x-ux*R*3.4*(1-e)*(u<1?1:0),Y=g.y-uy*R*3.4*(1-e)*(u<1?1:0);if(u<1)for(let j=3;j>0;j--)spr(FIST,X-ux*R*.62*j,Y-uy*R*.62*j,{rot:g.ro,sc:S0,fx:g.s>0,tint:C(j>1?'#ff7a22':'#ffc04a'),a:.42-.1*j});
    if(k<0||k>=.12)spr(FIST,X,Y,{rot:g.ro,sc:S0*(k>0?1.06:1),fx:g.s>0,a:k>.3?1-(k-.3)*2:1});}
   if(k>=0&&k<1){const r=R*(1.35+.35*r1(sd+i*7));boom(g.x+ux*R*.35,g.y+uy*R*.35,r*(.62+.38*eo3(k)),9,sd+i*13,K_HIT,{ro:i*23,ho:k>.42?(k-.42)*1.72:0,lo:.45});sparks(g.x,g.y,5,t-g.T,{sd:sd+i*31,sp:R*11,life:300,g:0,dr:5,w:1.3,ln:50,cols:K_HIT.slice(1,4).reverse()});}}
  // 마지막 한 방
  const u=q(t,1130,155);if(u>0&&h<150){const e=ei3(u),X=lerp(ax,bx-ux*R*.5,e),Y=lerp(ay,by-uy*R*.5,e),S1=R/11.5*(1.35+1.05*e);if(h<0)for(let j=4;j>0;j--)spr(FIST,X-ux*R*.95*j*u,Y-uy*R*.95*j*u,{rot:ro,sc:S1*(1-.06*j),tint:C(j>2?'#e8481c':'#ffb03a'),a:.5-.1*j});
   if(h>=0)boom(bx,by,R*3.5*(.7+.3*eo5(q(h,0,120))),17,sd+3,K_HIT,{lo:.42,ro:9});spr(FIST,X,Y,{rot:ro,sc:S1});if(h>=0)boom(bx-ux*R*.2,by-uy*R*.2,R*2.1*(1-q(h,30,120)*.6),13,sd+8,K_HIT.slice(1),{lo:.4,ro:30});}
  if(h>=0){pop(t,tH,'#fff4d8',.6,90);const k=q(h,90,640);
   if(h>=150&&h<420)boom(bx,by,R*3.6,17,sd+3,K_HIT,{lo:.42,ro:9,ho:q(h,150,270)});
   crack(bx,gy,R*3.4,eo3(q(h,20,230)),sd,h>760?K_CRK.slice(0,1):K_CRK,{w:1.9,n:8});
   blast(bx,by+R*.3,R*2.2,q(h,60,720),sd,R_EXP,R_DST);wring(bx,gy,R*(1+4.4*eo(q(h,0,520))),R*.34*(1-q(h,0,520))+.4,R_DST,{sy:.34,er:q(h,120,400),flow:5});
   bits(bx,gy-R*.4,13,h,{sd,sp:R*13,g:R*30,life:900,a0:-PI/2,aw:2.5,dr:.8,rx:R},(x,y,r,i,k)=>rock(x,y,R*(.2+.24*r1(i+sd))*(1-k*.3),i+sd,r,K_RCK));
   foam(bx,gy,R*(1.4+2.2*eo(q(h,222,520))),R*.9,q(h,222,620),12,R*.55,R_DST,sd+9);
   sparks(bx,by,26,h,{sd:sd+99,sp:R*17,life:520,g:R*5,dr:3,w:1.8,ln:60,cols:K_HIT.slice(1,4).reverse()});if(h<140)bloom(bx,by,R*4.4,'#ffd98a',.9*(1-h/140));}
 },[...PT.map(T=>[T,shk]),[tH,shk],[tH+110,shk],[1507,shk],[tH,()=>lift(c.toEl,20,520)]]);
 return wait(1915);};
//# 얼음그림
/* 눈 결정(도트 세 크기 + 크게 그리는 것) · 파편 조각 */
const FK=[['..w..','w.w.w','.www.','w.w.w','..w..'],['...w...','.w.w.w.','..www..','wwwwwww','..www..','.w.w.w.','...w...'],['.....w.....','...w.w.w...','....www....','w.w..w..w.w','.ww..w..ww.','..wwwwwww..','.ww..w..ww.','w.w..w..w.w','....www....','...w.w.w...','.....w.....']].map(r=>{const s=mkS([...r,'.'.repeat(r.length)],{w:'#ffffff'}),B=C('#4a9be8');for(let i=s.w;i<s.d.length;i++)if(!s.d[i]&&s.d[i-s.w]===WHT)s.d[i]=B;return s;});
const flk=(x,y,z,a)=>spr(FK[z],round(x)+.5,round(y)+.5,{a:a==null?1:a});
function snow(x,y,r,ro,sy,c,w,k){k=k==null?1:k;for(let i=0;i<6;i++){const a=ro+i*PI/3,L=r*k,ex=cos(a),ey=sin(a);tap(x,y,x+ex*L,y+ey*L*sy,w,w*.6,c);for(const d of[.38,.62,.84]){if(d>k)continue;const b=r*(d<.5?.3:d<.7?.26:.14);for(const s of[-1,1])tap(x+ex*r*d,y+ey*r*d*sy,x+ex*r*d+cos(a+s*PI/3)*b,y+(ey*r*d+sin(a+s*PI/3)*b)*sy,w*.8,.4,c);}}}
function chip(x,y,r,s,cs){const f=(a,d)=>[x+cos(r+a)*d,y+sin(r+a)*d];if(s<1.4){pset(x,y,cs[3]);return;}const a=f(0,s*1.25),b=f(2.2,s),c=f(4,s*.9);poly([f(0,s*1.25+1),f(2.2,s+1),f(4,s*.9+1)],cs[0]);poly([a,b,c],cs[2]);poly([a,b,[x,y]],cs[3]);if(s>2.4)ln(a[0],a[1],x,y,cs[4]);}
/* 바람에 날리는 결: 방향 (ux,uy)로 길게 늘어진 눈안개 */
function gust(ux,uy,t,cv,cs,a,o){o=o||{};const sp=o.sp||.17,cx=o.x,cy=o.y,rr=o.r,r2=rr*rr,s1=6400-t*sp,s2=6400-t*sp*.6,s3=t*.02+640,b2=a*.62;if(cv<=0)return;let ya=0,yb=H-1;if(rr){ya=max(0,ceil(cy-rr));yb=min(H-1,floor(cy+rr));}
 for(let y=ya;y<=yb;y++){let xa=0,xb=W-1;const dy=y-cy;if(rr){const z=sqrt(max(0,r2-dy*dy));xa=max(0,ceil(cx-z));xb=min(W-1,floor(cx+z));}const uy1=y*uy,vy1=y*ux;for(let x=xa,i=y*W+xa;x<=xb;x++,i++){let th=cv;if(rr){const dx=x-cx;th=cv*(1-(dx*dx+dy*dy)/r2);if(th<=0)continue;}const u=x*ux+uy1,v=vy1-x*uy,lm=255-th*255,n=N8[((v*1.5+640)&127)<<7|((u*.42+s1)&127)]*.55;if(n+114.75<=lm)continue;const k=255-(n+N32[((v+s3)&127)<<7|((u+s2)&127)]*.45);if(k<th*255){const h=k<th*120;bl(i,h?cs[0]:cs[1],h?a:b2);}}}}
//# blizzard
/* 눈보라: 눈 회오리가 비스듬한 눈발과 함께 덮쳐 → 상대를 얼음 수정에 가두고 → 산산이 깨져요 */
const R_SNW=ramp(['#3f86cc','#74b6ea','#aedcfa','#dcf4ff','#ffffff']);
FX.blizzard=c=>{const m=mk(c),{ax,ay,bx,by,R,sd,ux,uy,L}=m,tH=1564,gy=by+R*1.1,S2=['#ffffff','#d6f6ff'].map(C),
 CR=[[-2.1,-.62,1.9,.42,1010],[2.1,.6,2,.42,1040],[-1.35,-.34,2.9,.55,1090],[1.4,.36,2.8,.55,1130],[-.6,-.12,3.7,.66,1180],[.75,.14,3.5,.62,1215],[-1.75,-.8,1.4,.36,1270],[1.8,.85,1.5,.36,1290],[.05,.02,2.5,.6,1330]];
 play(tH+1050,t=>{const h=t-tH;dim(t,'#0a2450',.5,0,tH+700,m);
  // 발밑의 눈 결정 무늬
  if(t<760){const k=eo(q(t,0,380)),f=1-q(t,560,200);if(f>0){snow(ax,ay+R*.9,R*2.7,t*.0011,.4,S2[1],1.3,k);wring(ax,ay+R*.9,R*2.95*k,R*.16,R_ICE,{sy:.4,flow:t*.05,er:1-f});wring(ax,ay+R*.9,R*1.5*k,R*.1,R_ICE,{sy:.4,flow:t*.05+30,er:1-f});}gather(ax,ay,R*2.8,26,q(t,0,480),S2,sd);}
  // 몰아치는 눈보라: 비스듬한 눈발 + 눈 회오리가 상대를 덮쳐요
  const w=min(q(t,380,260),1-q(t,tH-40,340));if(w>0){const g=eio(q(t,470,500)),X=lerp(ax,bx,g),Y=lerp(ay+R*1.2,gy,g),th=.62*(ux<-.05?-1:1),vx=ux*cos(th)-uy*sin(th),vy=ux*sin(th)+uy*cos(th),SP=hypot(W,H)*.62,cx=(ax+bx)/2,cy=(ay+by)/2;
   gust(vx,vy,t,.42*w,S2,.34,{x:X,y:Y-R*2,r:R*(4.6+2.6*g)});
   const n=thin()?44:92;for(let i=0;i<n;i++){const T0=520+420*r1(i+sd),p=((t-380+i*61)%T0)/T0,z=i*3+floor((t-380+i*61)/T0)*7+sd,o=(r1(z)-.5)*SP*1.7,d=(p-.5)*SP*2.1,x=cx+vx*d-vy*o,y=cy+vy*d+vx*o,l=(i%6===0?9:4)+6*r1(z+1);if(r1(z+2)>w)continue;tap(x,y,x-vx*l,y-vy*l,i%6===0?1.3:.7,.4,S2[i%3?0:1]);}
   const tw=bk(q(t,440,260))*(1-ei(q(t,1150,330)));if(tw>.03){const h0=R*(3.4+3.4*g)*min(1,tw);ellA(X,Y+R*.1,R*(1.4+.8*g),R*.5,C('#0a2450'),.4*min(1,tw));twister(X,Y,h0,R*.55,R*(1.7+.9*g),t*1.35,R_SNW,{turns:5,gap:.42,sp:.015,sway:.2,er:q(t,1150,330),pw:1.15});foam(X,Y,R*(1.1+.7*g),R*.34,.3+.25*sin(t*.02),thin()?5:9,R*.55,R_FOM,sd+floor(t/90));
    for(let i=0;i<(thin()?7:13);i++){const v=(i*.317+t*.0007)%1,a=t*.011+i*2.4,r=R*(1+2.5*v);flk(X+cos(a)*r+sin(t*.007+v*4.4)*R*.4,Y-v*h0+sin(a)*r*.3,(i+(sin(a)>0?1:0))%3,min(1,tw)*(1-q(t,1150,330)));}}
   for(let i=0;i<9;i++){const p=((t-420)/620+i*.31)%1;if(t<420+i*50)continue;const o=(r1(i+sd)-.5)*SP*1.3,d=(p-.5)*SP*1.9;flk(cx+vx*d-vy*o+sin(p*9+i)*3,cy+vy*d+vx*o,(i+floor(p*3))%3,w);}}
  // 서리가 깔리고 얼음 수정이 솟아요
  const fr=eo(q(t,960,420));if(fr>0&&h<700){const rx=R*3.1*fr,ry=R*1.05*fr,e2=q(h,120,560)*256;shade(bx-rx,gy-ry,bx+rx,gy+ry,(x,y,i)=>{const d=hypot((x-bx)/rx,(y-gy)/ry),n=N8[(y*2&127)<<7|(x&127)];if(d>.72+.28*n/255||n<e2)return 0;const w2=abs(N16[(y*3&127)<<7|(x&127)]-128);return w2<12?S2[0]:n>150?K_ICE[3]:K_ICE[2];});}
  if(h<0)for(const g of CR){const k=q(t,g[4],150);if(k>0){crys(bx+g[0]*R,gy+(abs(g[0])<1?R*.22:abs(g[0])<1.6?0:R*.18),g[3]*R,g[2]*R*(1+.02*sin(t*.03+g[0])),g[1],K_ICE,bk(k),g[4]);if(k<1)sparks(bx+g[0]*R,gy,4,t-g[4],{sd:g[4],sp:R*7,life:300,a0:-PI/2,aw:1.8,g:R*16,cols:S2});}}
  if(t>1010&&h<0)bloom(bx,by-R*.4,R*2.6,'#bfefff',.25+.12*sin(t*.03));
  if(h>=0){pop(t,tH,'#eafaff',.62,120);boom(bx,by,R*3.1*(.6+.4*eo5(q(h,0,140))),15,sd,['#2f78d8','#74c8ff','#c2f1ff','#ffffff','#ffffff'].map(C),{lo:.4,ho:q(h,70,230)});
   wring(bx,by,R*(1+4.2*eo(q(h,0,520))),R*.5*(1-q(h,0,520))+.4,R_ICE,{er:q(h,140,380),flow:11});wring(bx,gy,R*(1+5*eo(q(h,60,600))),R*.34*(1-q(h,60,600))+.3,R_FOM,{sy:.34,er:q(h,240,420),flow:3});
   foam(bx,gy,R*(1.2+2.6*eo(q(h,0,560))),R*1.1,q(h,0,820),16,R*.72,R_FOM,sd);
   bits(bx,by-R*.6,thin()?24:40,h,{sd,sp:R*15,g:R*24,life:950,dr:1.4,rx:R*1.6,ry:R*1.4,a0:-PI/2,aw:4.6},(x,y,r,i,k)=>chip(x,y,r,R*(.14+.34*r1(i+sd))*(1-k*.4),K_ICE));
   for(let i=0;i<16;i++){const p=q(h,100+i*26,860);if(p>0&&p<1)flk(bx+(r1(i+sd)-.5)*R*8+sin(p*6+i)*R*.4,by-R*3+p*R*3.6+(r1(i*3)-.5)*R*2.4,i%3,min(1,(1-p)*3));}
   if(h<160)bloom(bx,by,R*4.4,'#d8f6ff',.9*(1-h/160));}
 },[[470,shk],[1010,shk],[1180,shk],[tH,shk],[tH+130,shk]]);
 return wait(2108);};
//# psycho
/* 사이코키네시스: 염력 고리가 날아가 → 최면 소용돌이에 가두고 조였다가 → 한 점으로 짜부라뜨려 터뜨려요 */
FX.psycho=c=>{const m=mk(c),{ax,ay,bx,by,R,sd,ux,uy}=m,tH=1785,Q=['#ff5fc0','#7a2be0','#ffd0f0','#3a1290'].map(C),RK=['#2a1338','#5a3a78','#8a68a8','#c4a4dc','#f4e4ff'].map(C);
 const eye=(x,y,r,t,a,k)=>{const R0=ceil(r);shade(x-R0,y-R0,x+R0,y+R0,(px,py,i)=>{const dx=px-x,dy=py-y,b=((round(dy)+128)<<8)|(round(dx)+128),d=DS[b];if(d>r)return 0;const e=d/r,s=(d*.13+pow(e,.6)*1.4-t*.0042+AN[b]/128)%1,f=s<0?s+1:s;if(e>.93)return Q[2];const cc=e<.16?Q[2]:f<.42?Q[0]:f<.5?Q[2]:f<.92?Q[1]:Q[3];bl(i,cc,a*(e>.8?1:.78));return 0;});};
 play(tH+900,t=>{const h=t-tH;dim(t,'#200638',.42,40,tH+620,m);
  if(t<560){for(let i=0;i<4;i++){const k=q(t,40+i*85,300);if(k>0&&k<1)wring(ax,ay,R*(3.1*(1-eo(k))+.5),R*.3*k+.5,i%2?R_VIO:R_PSY,{er:.05,flow:i*9});}ball(ax,ay,R*.95*hump(q(t,120,520)),R_PSY,{spin:t*.12,tw:4,flow:t*.05});}
  // 고리들이 줄지어 날아가요
  for(let i=0;i<6;i++){const k=q(t,430+i*48,330);if(k<=0||k>=1)continue;const e=k*k*.4+k*.6;wring(lerp(ax,bx,e),lerp(ay,by,e),R*(.55+1.25*e),R*(.3-.1*e),i%2?R_VIO:R_PSY,{sy:.62,flow:i*13+t*.02,wb:.3});}
  // 최면 소용돌이 속에 갇힌 상대 (세 번 조여요)
  if(t>740&&h<0){const g=bk(q(t,740,220)),sq=1-.16*(hump(q(t,1010,170))+hump(q(t,1270,170))+hump(q(t,1500,150))),im=ei3(q(t,1650,135)),r=max(1,R*2.25*g*sq*(1-.93*im));
   for(let i=0;i<9;i++){const a=i/9*TAU+t*.0016,b=q(t,820+i*30,500),rd=R*(2.75+.35*sin(t*.004+i))*(1-.85*im);if(b>0&&sin(a)<0)rock(bx+cos(a)*rd,by+sin(a)*rd*.42-R*.2*b+R*.5,R*(.2+.16*r1(i+sd))*b,i+sd,t*.002+i,RK);}
   eye(bx,by,r,t,.8);
   for(let i=0;i<9;i++){const a=i/9*TAU+t*.0016,b=q(t,820+i*30,500),rd=R*(2.75+.35*sin(t*.004+i))*(1-.85*im);if(b>0&&sin(a)>=0)rock(bx+cos(a)*rd,by+sin(a)*rd*.42-R*.2*b+R*.5,R*(.2+.16*r1(i+sd))*b,i+sd,t*.002+i,RK);}
   for(const T0 of[1010,1270,1500]){const k=q(t,T0-40,260);if(k>0&&k<1)wring(bx,by,R*(3.8-1.6*eo(k)),R*.26*(1-k)+.4,R_PSY,{er:k*.5,flow:T0});}
   bloom(bx,by,r*1.5,'#ff5fc0',.34);if(im>0)gather(bx,by,R*4.5,30,q(t,1600,185),[Q[2],Q[0]],sd+5,{tw:.8});}
  if(h>=0){pop(t,tH,'#ffe0f6',.62,110);const k=q(h,0,560),L1=spikes(18,sd,R*1.6,R*4.1,1.5,h*.03),a=q(h,120,420);if(a<1)polar(bx,by,L1,null,R_PSYs,{mul:.55+.45*eo5(q(h,0,150)),er:a,nz:N8,amp:40});
   for(let i=0;i<3;i++){const z=q(h,i*80,480);if(z>0&&z<1)wring(bx,by,R*(1+4.4*eo(z)),R*.42*(1-z)+.4,i%2?R_VIO:R_PSY,{er:q(z,.35,.65),flow:i*21});}
   if(h<260)ball(bx,by,R*1.5*(1-q(h,60,200)),R_PSY,{spin:h*.3,tw:3,amp:50});
   bits(bx,by,12,h,{sd,sp:R*13,g:R*22,life:900,dr:1.2},(x,y,r,i,k)=>rock(x,y,R*(.2+.16*r1(i+sd)),i+sd,r,RK));
   sparks(bx,by,34,h,{sd,sp:R*16,life:680,g:0,dr:3.4,w:1.7,ln:70,cols:[WHT,Q[2],Q[0],Q[1]]});if(h<170)bloom(bx,by,R*4.6,'#ff9ade',.95*(1-h/170));}
 },[[1010,shk],[1270,shk],[1500,shk],[tH,shk],[tH+120,shk],[790,()=>lift(c.toEl,16,980)]]);
 return wait(1880);};
//# 용그림
const R_DRA=ramp(['','#2a0a5a','#7a1a9a','#e0407a','#ff8a3a','#ffd25a','#fffbe0'],[14,56,104,152,198,234]),R_DRAs=ramp(['#2a0a5a','#7a1a9a','#e0407a','#ff8a3a','#ffd25a','#fffbe0']),R_DRB=ramp(['','#160a4a','#3a1ea8','#6a4af0','#9f8cff','#d8d0ff','#ffffff'],[14,58,108,160,206,240]);
//# dracometeor
/* 용성군: 하늘로 쏘아 올린 용의 기운이 운석이 되어 쏟아지고, 마지막에 거대한 운석이 떨어져요 */
FX.dracometeor=c=>{const m=mk(c),{ax,ay,bx,by,R,sd}=m,tH=1529,gy=by+R*1.05,M=[[-1.5,.5,-1,600,1020],[1.6,.1,1,710,1131],[-.3,.75,1,800,1222]];
 const met=(x0,y0,x1,y1,u,r,t,i,big)=>{const X=lerp(x0,x1,u),Y=lerp(y0,y1,u),dx=x1-x0,dy=y1-y0,l=hypot(dx,dy),q0=min(l*u,r*(big?7:8.5)),tx=X-dx/l*q0,ty=Y-dy/l*q0;beam(tx,ty,X+dx/l*r*.5,Y+dy/l*r*.5,r*1.75,R_DRA,{t,tl:.95,amp:125,sp:.2,fu:1.4,nz:N16});rock(X,Y,r,i+sd,t*.009*(i%2?1:-1),K_LAV,{crack:13,cc:C('#ffc04a')});bloom(X,Y,r*2.6,'#ff8a3a',.4);};
 play(tH+1150,t=>{const h=t-tH;dim(t,'#12063a',.5,0,tH+780,m);
  if(t>200&&t<tH+500)for(let i=0;i<26;i++){const x=r1(i*3+sd)*W,y=r1(i*5+sd)*H*.62,tw=sin(t*.012+i*2);if(tw>.2)pset(x,y,tw>.75?WHT:C('#c9b8ff'));}
  // 포효하며 기운을 하늘로
  if(t<520){for(let i=0;i<3;i++){const k=q(t,i*90,330);if(k>0&&k<1)wring(ax,ay,R*(.6+2.6*eo(k)),R*.34*(1-k)+.4,R_DRB,{er:k*.5,flow:i*17});}ball(ax,ay-R*.4,R*1.05*hump(q(t,40,420)),R_DRB,{spin:-t*.12,tw:3});gather(ax,ay,R*2.6,18,q(t,0,320),[WHT,C('#9f8cff')],sd);}
  {const k=q(t,300,300);if(k>0&&k<1){const y1=lerp(ay-R*.6,-R*4,ei(k)),y0=min(ay,y1+R*6*k+4);beam(ax,y0,ax,y1,R*.62,R_DRB,{t,tl:.8,amp:90,hd:.35});}}
  // 작은 운석 셋
  M.forEach((g,i)=>{const X=bx+g[0]*R,Y=by+g[1]*R,k=q(t,g[3],g[4]-g[3]),z=t-g[4],x0=X+g[2]*(Y+R*2)*.62;if(k>0&&k<1){ellA(X,Y+R*.5,R*1.1*k,R*.36*k,C('#0a0420'),.45*k);met(x0,-R*2,X,Y,ei(k)*.5+k*.5,R*.66,t,i);}
   if(z>=0){boom(X,Y,R*1.9*(.65+.35*eo5(q(z,0,110))),11,sd+i*9,['#5a1a7a','#ff6a3a','#ffd25a','#fffbe0','#ffffff'].map(C),{ho:q(z,70,170)});blast(X,Y,R*1.25,q(z,40,560),sd+i*5,R_DRAs,R_SMK);wring(X,Y+R*.5,R*(.6+2.3*eo(q(z,0,360))),R*.24*(1-q(z,0,360))+.3,R_GOL,{sy:.36,er:q(z,120,240)});bits(X,Y,6,z,{sd:sd+i*41,sp:R*10,g:R*26,life:620,a0:-PI/2,aw:2.6},(x,y,r,j,kk)=>rock(x,y,R*(.13+.14*r1(j+i))*(1-kk*.4),j+i,r,K_LAV));}});
  // 거대한 운석
  {const k=q(t,1090,tH-1090);if(k>0&&k<1){const e=ei(k)*.7+k*.3;ellA(bx,gy,R*3*k,R*1.0*k,C('#0a0420'),.55*k);met(bx+(by+R*4)*.42,-R*5,bx,by+R*.2,e,R*1.55,t,7,1);}}
  if(h>=0){pop(t,tH,'#fff0d8',.7,120);if(h<330)boom(bx,by,R*4.6*(.6+.4*eo5(q(h,0,130))),19,sd+2,['#3a0f6a','#c0307a','#ff8a3a','#ffe27a','#ffffff'].map(C),{lo:.44,ho:q(h,110,220)});
   crack(bx,gy,R*3.9,eo3(q(h,20,220)),sd,h>700?K_CRK.slice(0,1):K_CRK,{n:9,w:2});blast(bx,by-R*.1,R*2.7,q(h,50,900),sd+4,R_DRAs,R_SMK);
   wring(bx,gy,R*(1+5.4*eo(q(h,0,560))),R*.5*(1-q(h,0,560))+.4,R_DRA,{sy:.36,er:q(h,180,380),flow:9});wring(bx,by,R*(1+4.6*eo(q(h,70,520))),R*.3*(1-q(h,70,520))+.3,R_DRB,{er:q(h,240,350),flow:33});
   for(let j=0;j<7;j++){const a=(j-3)/3,fk=hump(q(h,120+j*12,680));if(fk>0)flame(bx+a*R*2.7,gy+R*.5*(1-abs(a)),R*.36,R*(1.6-.5*abs(a))*fk,t+j*200,R_DRA,{sd:j,sp:.1});}
   bits(bx,by,thin()?10:18,h,{sd,sp:R*17,g:R*30,life:1000,a0:-PI/2,aw:3,dr:.9},(x,y,r,i,k)=>rock(x,y,R*(.16+.3*r1(i+sd))*(1-k*.3),i+sd,r,K_LAV,i%3?null:{crack:12,cc:C('#ffb23a')}));
   sparks(bx,by,40,h,{sd,sp:R*19,life:760,g:R*6,dr:2.6,w:1.9,ln:70,cols:['#ffffff','#ffd25a','#ff8a3a','#e0407a'].map(C)});if(h<180)bloom(bx,by,R*5.4,'#ffb06a',1-h/180);}
 },[[1020,shk],[1131,shk],[1222,shk],[tH,shk],[tH+110,shk],[tH+260,shk]]);
 return wait(1684);};
//# 꾸밈그림
/* 깃털 · 초승달 조각 · 다섯뿔 별(두 크기) · 반짝임 */
const FEA=mkS(['...kk..','..kwwk.','.kwwlk.','.kwllk.','kwwlmk.','kwllmk.','kwlmmk.','kllmk..','kllmk..','.klmk..','.kmk...','..kk...','..k....'],{k:'#3a5a8a',w:'#ffffff',l:'#d8ecff',m:'#9cc4ee'}),
 CRS=mkS(['...wwll.','..wwl...','.wwl....','.wwl....','wwwl....','wwwl....','.wwl....','.wwll...','..wwll..','...wwwl.','.....ww.'],{w:'#fffbe8',l:'#ffd9a8'}),
 ST5=mkS(['......k......','.....kwk.....','.....kwk.....','....kwyyk....','kkkkkwyykkkkk','kwwwwyyyyyyok','.kwyyyyyyyok.','..kyyyyyyok..','...kyyyyok...','..kwyyyyyok..','..kyyokyyok..','.kyok...kook.','.kkk.....kkk.'],{k:'#8a4a00',w:'#ffffff',y:'#ffe45a',o:'#ffb020'}),
 ST3=mkS(['...k...','..kwk..','kkkykkk','kwyyyok','.kyyok.','kwokyok','kk...kk'],{k:'#8a4a00',w:'#ffffff',y:'#ffe45a',o:'#ffb020'});
const twk=(x,y,r,c,c2)=>{x=round(x);y=round(y);if(r<1){pset(x,y,c);return;}const s=max(1,round(r*.45));for(let i=1;i<=r;i++){const cc=i>r*.6?c2||c:c;pset(x+i,y,cc);pset(x-i,y,cc);pset(x,y+i,cc);pset(x,y-i,cc);}if(r>=3)for(let i=1;i<=s;i++){const w=c2||c;pset(x+i,y+s-i+1>y+s?y:y+1,w);pset(x-i,y+1,w);pset(x+1,y-i,w);pset(x-1,y-i,w);pset(x+1,y+i,w);pset(x-1,y+i,w);pset(x+i,y-1,w);pset(x-i,y-1,w);}pset(x,y,WHT);};
/* 밤하늘에 반짝이는 별들 */
const stars=(t,n,sd,yk,c1,c2)=>{for(let i=0;i<n;i++){const x=r1(i*3+sd)*W,y=r1(i*5+sd)*H*yk,w=sin(t*.008+i*2.1);if(w<-.2)continue;if(w>.86&&i%4===0)twk(x,y,2,c1,c2);else pset(x,y,w>.4?c1:c2);}};
/* 펼친 날개: side -1 왼쪽/1 오른쪽 · op 0~1 펼친 정도 · cs [테두리, 긴 깃, 가운데 깃, 어깨 깃, 반짝] */
function wing(x,y,s,side,op,cs,t){const G=[[8,1,.2],[7,.68,.18],[5,.4,.17]];for(let l=0;l<3;l++){const n=G[l][0],w=s*G[l][2]*.5;for(let i=n-1;i>=0;i--){const f=i/(n-1),a=-PI/2+op*lerp(.18,2.05,f),L=s*G[l][1]*(.86+.42*sin(min(1,f*1.7)*PI)-.42*f*f)*(.5+.5*op)*(1+.05*sin(t*.02+i*1.7+l)),dx=cos(a)*side,dy=sin(a),nx=-dy,ny=dx,X=x+side*s*.16*f*op,Y=y+s*.2*f*op-s*.04*l,p=(u,v)=>[X+dx*u*L+nx*v*w,Y+dy*u*L+ny*v*w+u*u*L*.16*op],o=1+1.1/w;
   poly([p(-.05,-.3*o),p(.35,-.62*o),p(.8,-.5*o),p(1+1.3/L,0),p(.86,.5*o),p(.4,.62*o),p(-.05,.3*o)],cs[0]);poly([p(0,-.3),p(.35,-.6),p(.8,-.46),p(1,0),p(.85,.46),p(.4,.6),p(0,.3)],cs[1+l]);const A=p(.12,-.22*side),B=p(.8,-.24*side);ln(A[0],A[1],B[0],B[1],cs[min(4,2+l)]);}}}
/* 톱니바퀴 */
function gear(x,y,r,n,ro,cs){const g=(a0,a1)=>{const p=[];for(let i=0;i<n;i++)for(const[f,d]of[[0,a0],[.16,a1],[.5,a1],[.66,a0]]){const a=ro+(i+f)/n*TAU;p.push([x+cos(a)*d,y+sin(a)*d]);}return p;};if(r<2){disc(x,y,r,cs[2]);return;}poly(g(r*.78+1,r+1),cs[0]);poly(g(r*.78,r),cs[2]);disc(x-r*.05,y-r*.06,r*.64,cs[3]);disc(x,y,r*.55,cs[1]);disc(x,y,r*.36,cs[0]);disc(x,y,r*.18,cs[3]);}
//# 빛그림
const K_GLD=['#6a3a06','#d8860c','#ffc02e','#ffea8a','#ffffff'].map(C),K_LIT=['#ffb52e','#ffdc6a','#fff3b8','#ffffff'].map(C);
/* 황금 바퀴: 테 두 줄 + 뾰족 장식 여덟 */
function wheel(x,y,r,ro,t,er){for(let i=0;i<8;i++){const a=ro+i*PI/4,L=r*(i%2?1.3:1.62),w=r*(i%2?.1:.16),dx=cos(a),dy=sin(a),p=(u,v)=>[x+dx*u-dy*v,y+dy*u+dx*v];poly([p(r*.92,-w-1),p(L+2,0),p(r*.92,w+1)],K_GLD[0]);poly([p(r*.92,-w),p(L,0),p(r*.92,0)],K_GLD[3]);poly([p(r*.92,0),p(L,0),p(r*.92,w)],K_GLD[1]);}
 wring(x,y,r,r*.15,R_GOL,{flow:t*.02,wb:.15,er});wring(x,y,r*.66,max(1,r*.06),R_GOL,{flow:9,wb:.1,er});for(let i=0;i<12;i++){const a=-ro*1.6+i*PI/6,d=r*.82;pset(x+cos(a)*d,y+sin(a)*d,K_GLD[4]);if(i%3===0)disc(x+cos(a)*d,y+sin(a)*d,max(1,r*.05),K_GLD[3]);}}
//# judgment
/* 심판의 뭉치: 황금 바퀴가 돌며 빛을 하늘로 올려 보내고 → 빛의 창이 쏟아진 뒤 → 거대한 빛기둥이 내려와요 */
FX.judgment=c=>{const m=mk(c),{ax,ay,bx,by,R,sd}=m,tH=984,gy=by+R*1.05,LN=[[-2.3,.3,690],[1.9,-.2,735],[-.9,.75,785],[2.5,.8,830],[-1.7,-.6,872],[.9,.5,910]],yA=ay-R*.5;
 play(tH+1000,t=>{const h=t-tH;dim(t,'#1a1440',.46,0,tH+700,m);if(t<tH+500)stars(t,22,sd,.6,K_LIT[3],K_LIT[1]);
  // 황금 바퀴
  const wk=bk(q(t,0,260)),wo=q(t,680,240);if(wo<1){hal(ax,yA,R*3.2*wk,'#ffd23e',.5*(1-wo));wheel(ax,yA,R*1.5*wk*(1+.25*wo),t*.0035+eo(q(t,300,400))*3,t,wo);if(t<640)ball(ax,yA,R*.8*ei(q(t,260,360)),R_GOL,{spin:t*.2,tw:3});gather(ax,yA,R*3.4,26,q(t,220,420),[K_LIT[3],K_LIT[2],K_LIT[0]],sd);}
  // 하늘로 쏘아 올린 빛
  {const k=q(t,600,190);if(k>0&&k<1)beam(ax,lerp(yA,-R*2,ei(k)*.4),ax,lerp(yA,-R*3,eo(k)),R*.6*(1-k*.4),R_GOL,{t,tl:.7,sp:.3});}
  // 쏟아지는 빛의 창
  LN.forEach((g,i)=>{const X=bx+g[0]*R,Y=gy+g[1]*R*.5,k=q(t,g[2],110),z=t-g[2]-110;if(k<=0||z>330)return;const y1=lerp(-R*3,Y,ei(k)),f=z>0?1-z/330:1;beam(X-(g[0]>0?-1:1)*(Y-(-R*2))*.12*(1-(z>0?1:k)*0),z>0?lerp(-R*2,Y,ei(z/330)*.9):y1-R*4.5,X,z>0?Y:y1,R*.34*f+.5,R_GOL,{t,sp:.35,tl:.6});if(z>0){boom(X,Y,R*.95*f,8,sd+i*5,K_GLD.slice(0),{lo:.35,ro:i*9});wring(X,Y,R*(.4+1.5*eo(z/330)),R*.18*f+.3,R_GOL,{sy:.36});sparks(X,Y,6,z,{sd:sd+i*17,sp:R*9,life:420,g:R*14,a0:-PI/2,aw:2.2,cols:[K_LIT[3],K_LIT[2],K_LIT[0]],w:1.3});}});
  // 마지막 빛기둥
  if(t>tH-120&&h<760){const w=h<0?R*.35*q(t,tH-120,100):h<420?R*(1.75-.25*sin(h*.05))*(.75+.25*eo5(q(h,0,120))):R*1.75*(1-ei(q(h,420,320)));ellA(bx,gy,w*2.1,w*.62,K_LIT[1],.5);pillar(bx,0,gy,w,K_LIT,t,{});hal(bx,gy-R,R*5,'#ffe27a',.6*(1-q(h,300,400)));ell(bx,gy,w*1.05,w*.3,K_LIT[3]);
   for(let i=0;i<3;i++){const z=((h*.0022+i/3)%1);if(h>0&&w>R*.4)wring(bx,gy-z*R*7,w*(1.25+.25*sin(z*6)),max(1,R*.16*(1-z)),R_GOL,{sy:.28,er:z*.7,flow:i*23});}}
  if(h>=0){pop(t,tH,'#fff6d0',.72,130);const k=q(h,0,560);wring(bx,gy,R*(1.4+4.6*eo(k)),R*.46*(1-k)+.4,R_GOL,{sy:.36,er:q(h,180,380),flow:3});wring(bx,gy,R*(1+3.2*eo(q(h,120,520))),R*.3*(1-q(h,120,520))+.3,R_GOL,{sy:.36,er:q(h,300,340),flow:31});
   if(h<620)wheel(bx,by-R*.3,R*(1.6+1.5*eo3(q(h,0,300))),h*.0035,t,q(h,260,360));
   for(let i=0;i<14;i++){const a=(i+.4*r1(i+sd))/14*TAU,k2=q(h,i%3*30,520);if(k2>0&&k2<1){const d=R*(1.4+4*eo(k2));tap(bx+cos(a)*d,by+sin(a)*d*.8,bx+cos(a)*d*(.72+.2*k2),by+sin(a)*d*.8*(.72+.2*k2),1.5*(1-k2)+.4,.4,K_LIT[i%2?3:1]);}}
   for(let i=0;i<20;i++){const p=q(h,120+i*24,760);if(p>0&&p<1)twk(bx+(r1(i+sd)-.5)*R*6+sin(p*7+i)*2,gy-p*R*(3+3*r1(i*3))-R*.3,p>.7?1:r1(i*7)*3.2,K_LIT[3],K_LIT[1]);}
   if(h<170)bloom(bx,by,R*5,'#fff0b0',1-h/170);}
 },[[tH,shk],[tH+120,shk],[tH+260,shk],[tH,()=>lift(c.toEl,10,520)]]);
 return wait(1590);};
//# sacredfire
/* 성스러운 불꽃: 무지갯빛 불길을 내뿜고 → 불기둥에서 불꽃 날개가 활짝 펼쳐져요 */
const R_SAC=ramp(['','#4a2ac8','#b02ab0','#f2303a','#ff8420','#ffce3a','#fff6b0','#ffffff'],[14,44,78,118,158,200,236]),K_WNG=['#7a0f22','#e8402a','#ff8c26','#ffcf4a','#fff6c0'].map(C),FEF=reS(FEA,v=>v===C('#3a5a8a')?C('#8a1a1a'):v===C('#9cc4ee')?C('#ff7a26'):v===C('#d8ecff')?C('#ffc23e'):C('#fff3b0'));
FX.sacredfire=c=>{const m=mk(c),{ax,ay,bx,by,R,sd,ux,uy}=m,tH=939,gy=by+R*1.1;
 play(tH+1420,t=>{const h=t-tH;dim(t,'#2a0a2a',.42,0,tH+1100,m);
  // 발밑의 성스러운 불 고리
  if(t<760){const k=eo(q(t,0,320)),f=1-q(t,600,160);wring(ax,ay+R*.95,R*2.3*k,R*.26*f+.3,R_SAC,{sy:.36,flow:t*.05});for(let i=0;i<9;i++){const a=i/9*TAU+t*.0024;if(f>0)flame(ax+cos(a)*R*2.3*k,ay+R*.95+sin(a)*R*.82*k,R*.26,R*(1.1+.5*r1(i))*k*f,t+i*130,R_SAC,{sd:i,sp:.1});}ball(ax,ay-R*.1,R*1.05*q(t,120,300)*f,R_SAC,{spin:t*.1,tw:3,flow:-t*.05});
   for(let i=0;i<7;i++){const z=((t*.0011+i/7)%1),a=i*2.4+z*5;spr(FEF,ax+cos(a)*R*(2.2-1.5*z),ay-R*1.6*z+sin(a)*R*.5+R*.4,{rot:a+z*6,a:min(1,(1-z)*3)*f*q(t,60,200)});}}
  // 무지갯빛 불길
  {const k=q(t,420,300),f=q(t,tH-40,260);if(k>0&&f<1){const e=eo(k),X=lerp(ax,bx,e),Y=lerp(ay,by,e),s=ei(f);beam(lerp(ax,bx,s)+ux*R*.6*(1-s),lerp(ay,by,s)+uy*R*.6*(1-s),X,Y,R*(1.15+.15*sin(t*.05))*(1-f*.4),R_SAC,{t,sp:.26,amp:110,fu:1.3,hd:.4,tl:.3});
    for(let i=0;i<8;i++){const p=((t*.0021+i/8)%1);if(p<e&&p>s){const w=sin(p*14+i*2)*R*1.7;spr(FEF,lerp(ax,bx,p)-uy*w,lerp(ay,by,p)+ux*w,{rot:p*9+i,a:.95});}}}}
  // 불기둥과 날개
  if(h>=0){pop(t,tH,'#ffe9b0',.68,120);const g=eo3(q(h,0,260)),f=1-q(h,900,460);if(h<240)boom(bx,by,R*3.9*(.6+.4*eo5(q(h,0,120))),16,sd,['#5a1a9a','#f2303a','#ff9a26','#ffe27a','#ffffff'].map(C),{lo:.42,ho:q(h,90,150)});
   wring(bx,gy,R*(1+5*eo(q(h,0,560))),R*.44*(1-q(h,0,560))+.4,R_SAC,{sy:.36,er:q(h,180,380),flow:7});
   if(f>0){const op=bk(q(h,70,360))*(1-.25*(1-f)),fl=.1*sin(h*.008);hal(bx,by-R*.8,R*5.4,'#ff9a3a',.65*f);wing(bx-R*.25,by+R*.35,R*3.7*(.4+.6*f),-1,min(1.1,op+fl),K_WNG,t);wing(bx+R*.25,by+R*.35,R*3.7*(.4+.6*f),1,min(1.1,op+fl),K_WNG,t);
    for(let i=0;i<7;i++){const o=(i-3)/3;flame(bx+o*R*2.5,gy+R*.3*(1-abs(o)),R*.4,R*(1.9-.7*abs(o)+.5*r1(i))*g*f,t+i*170,R_SAC,{sd:i,sp:.12});}flame(bx,gy+R*.25,R*1.25*(.5+.5*f),R*5.4*g*f,t,R_SAC,{sd:3,sp:.2,amp:1.15});}
   for(let i=0;i<15;i++){const p=q(h,160+i*46,900);if(p>0&&p<1)spr(FEF,bx+(r1(i+sd)-.5)*R*8+sin(p*7+i)*R*.6,by-R*4.2+p*R*5.4+(r1(i*3)-.5)*R*2,{rot:sin(p*8+i)*.9,sc:1,fx:sin(p*11+i)<0,a:min(1,(1-p)*3)});}
   sparks(bx,by,40,h,{sd,sp:R*16,life:820,g:-R*5,dr:2.6,w:1.7,ln:60,cols:['#ffffff','#ffe27a','#ff8a1f','#f2303a','#b02ab0'].map(C)});if(h<160)bloom(bx,by,R*5,'#ffc060',1-h/160);}
 },[[tH,shk],[tH+130,shk],[tH+300,shk],[tH,()=>lift(c.toEl,14,620)]]);
 return wait(2140);};
//# 달그림
let MOO=null;const K_MOO=['#8a5a9a','#c48ab8','#eab8c8','#ffe0cc','#fff4dc','#ffffff'].map(C),moonS=()=>MOO||(MOO=bakeSpr(64,64,()=>{const r=30;shade(0,0,63,63,(x,y)=>{const dx=(x-31.5)/r,dy=(y-31.5)/r,d=hypot(dx,dy);if(d>1)return 0;const v=.86-(dx*.42+dy*.55)*.85-d*d*.22+(N32[((y*2)&127)<<7|((x*2)&127)]/255-.5)*.28;return d>.955?K_MOO[0]:K_MOO[cl(v*5.4|0,1,5)];});
 for(const[x,y,z]of[[22,19,6],[41,15,4],[45,35,7],[25,43,8],[13,33,4],[37,52,4],[51,49,2.6],[33,29,3]]){ell(x+1,y+1,z,z*.88,K_MOO[5]);ell(x,y,z,z*.88,K_MOO[1]);ell(x+z*.2,y+z*.24,z*.74,z*.6,K_MOO[2]);}}));
const moon=(x,y,r,o)=>spr(moonS(),x,y,Object.assign({sc:r/30},o||{}));
//# moonblast
/* 문포스: 둥근 달이 떠올라 → 별빛 꼬리를 끌며 날아가 → 달 조각과 별가루로 터져요 */
FX.moonblast=c=>{const m=mk(c),{ax,ay,bx,by,R,sd,ux,uy}=m,tH=825,PK=['#ffffff','#fff0c8','#ffc0dc','#ff8ac0'].map(C),R_MN=ramp(['','#5a2a7a','#b0508f','#ff8ac0','#ffc0dc','#fff0c8','#ffffff'],[14,58,108,160,206,240]);
 play(tH+1200,t=>{const h=t-tH;dim(t,'#160a3a',.5,0,tH+900,m);if(t<tH+800)stars(t,30,sd,.75,PK[0],PK[2]);
  if(t<tH){const up=eo3(q(t,0,400)),k=q(t,440,tH-440),e=ei(k)*.75+k*.25,X=lerp(ax,bx,e),Y=lerp(ay-R*(2.3*up-1),by,e)-(1-k)*0,r=R*(1.5*bk(min(1,up*1.02))+(k>0?.5*k:0));
   hal(X,Y,r*2.6,'#ffd0e8',.75*up);for(let i=0;i<3;i++){const z=((t*.0016+i/3)%1);if(k<=0)wring(X,Y,r*(1.1+1.1*z),R*.12*(1-z)+.3,R_MN,{er:z*.8,flow:i*31});}
   if(k>0){for(let i=1;i<=22;i++){const b=max(0,e-i*.034),px=lerp(ax,bx,b)+(r1(i*3+sd)-.5)*r*1.7+sin(t*.02+i)*2,py=lerp(ay-R*1.3,by,b)+(r1(i*7+sd)-.5)*r*1.4;if(i%5===0)spr(ST3,px,py,{rot:t*.01+i});else twk(px,py,3.4*(1-i/24),PK[0],PK[2]);}beam(lerp(ax,X,.35),lerp(ay-R*1.3,Y,.35),X,Y,r*.92,R_MN,{t,tl:.95,sp:.22,amp:80});}
   moon(X,Y,r,{rot:k*2.4});if(k<=0)gather(X,Y,R*3.6,24,q(t,40,390),PK,sd);}
  else{pop(t,tH,'#ffe9f4',.7,130);const k=q(h,0,560);if(h<110)moon(bx,by,R*(2+1.6*q(h,0,110)),{tint:h<50?WHT:0,a:1-q(h,60,50)});
   if(h<250)boom(bx,by,R*4.1*(.55+.45*eo5(q(h,0,130))),17,sd,['#8a3a9a','#ff8ac0','#ffd0e6','#fff6dc','#ffffff'].map(C),{lo:.36,ho:q(h,60,190)});
   wring(bx,by,R*(1.2+4.6*eo(k)),R*.4*(1-k)+.4,R_MN,{er:.12+q(h,130,400),flow:5,wb:.8});wring(bx,by+R,R*(1+4.8*eo(q(h,70,600))),R*.32*(1-q(h,70,600))+.3,R_GOL,{sy:.36,er:q(h,260,400),flow:40});
   bits(bx,by,thin()?10:16,h,{sd,sp:R*13,g:R*16,life:900,dr:1.5},(x,y,r,i,z)=>i%2?spr(CRS,x,y,{rot:r,sc:(1+.5*r1(i))*(1-z*.3)}):rock(x,y,R*(.18+.2*r1(i+sd))*(1-z*.4),i+sd,r,K_MOO));
   for(let i=0;i<14;i++){const a=(i+.5*r1(i+sd))/14*TAU,p=q(h,i%4*20,760);if(p>0&&p<1){const d=R*(1+4.2*eo3(p));spr(i%3?ST3:ST5,bx+cos(a)*d,by+sin(a)*d*.86+p*p*R*1.2,{rot:p*7+i,a:min(1,(1-p)*3)});}}
   for(let i=0;i<30;i++){const p=q(h,90+i*22,900);if(p>0&&p<1)twk(bx+(r1(i+sd)-.5)*R*8+sin(p*6+i)*3,by-R*3+(r1(i*3)-.5)*R*4+p*R*3.4,sin(p*PI)*(1+2.6*r1(i*7)),PK[0],PK[i%2?2:1]);}
   hal(bx,by,R*4.6,'#ffc0dc',.6*(1-q(h,200,700)));if(h<170)bloom(bx,by,R*5,'#ffe0f0',1-h/170);}
 },[[tH,shk],[tH+120,shk],[tH,()=>lift(c.toEl,12,560)]]);
 return wait(1640);};
//# 바람그림
const R_WD2=ramp(['','#1c5a86','#3f95bf','#7fcbe4','#c4f0f8','#ffffff'],[14,60,112,164,214]),K_WD=['#ffffff','#d6f6fb','#8fd6ea','#3f95bf'].map(C);
/* 초승달 모양 바람 칼날 */
const gale=(x,y,r,a,k,rp)=>slash(x-cos(a)*r*.7,y-sin(a)*r*.7,r,((a/TAU*256-46)%256+256)&255,92,r*.34,1,k*.4,rp||R_WD2,{er:k});
//# aeroblast
/* 에어로블라스트: 공기를 압축해 → 나선 돌풍으로 꿰뚫고 → 회오리와 바람 칼날로 터져요 */
FX.aeroblast=c=>{const m=mk(c),{ax,ay,bx,by,R,sd,ux,uy,L,ang}=m,tH=961,gy=by+R*1.25;
 play(tH+1230,t=>{const h=t-tH;dim(t,'#08304e',.4,0,tH+900,m);
  if(t<600){const k=q(t,0,430),f=1-q(t,470,130);for(let i=0;i<5;i++){const z=((t*.0024+i/5)%1);if(f>0)wring(ax,ay,R*(3.4*(1-z)+.4),(R*.32*z+.3)*f,R_WD2,{sy:.6,er:.55*(1-z)+.1,flow:i*19+(t*.04|0),wb:1});}gather(ax,ay,R*3.4,30,k,K_WD,sd,{tw:3.4});ball(ax,ay,R*1.15*bk(k)*f,R_WD2,{spin:-t*.5,tw:6,flow:t*.08,amp:90});}
  // 나선 돌풍
  {const u=q(t,450,330),f=q(t,tH+30,240);if(u>0&&f<1){const e=eo(u),x1=lerp(ax,bx+ux*R*1.6,e),y1=lerp(ay,by+uy*R*1.6,e),s=ei(f)*.96;drill(lerp(ax,x1,s),lerp(ay,y1,s),x1,y1,(z,u2)=>R*(.4+1.35*pow(z,.8))*(1-f*.35)*(z>.86?sqrt(max(0,1-pow((z-.86)/.14,2))):1),t,R_WD2,{mw:R*1.9,n:2,pt:.055,sp:.012,gap:.34});
    for(let i=0;i<18;i++){const p=((t*.004+r1(i+sd))%1)*e,o=(r1(i*3+sd)-.5)*R*4.6;if(p<s)continue;const x=lerp(ax,x1,p)-uy*o,y=lerp(ay,y1,p)+ux*o,l=R*(.5+.9*r1(i));tap(x,y,x-ux*l,y-uy*l,.8,.3,K_WD[i%3]);}}}
  // 터지는 바람 + 회오리
  if(h>=0){pop(t,tH,'#e6fbff',.6,110);if(h<230)boom(bx,by,R*3.7*(.6+.4*eo5(q(h,0,120))),15,sd,['#1c5a86','#5fb8da','#c4f0f8','#ffffff','#ffffff'].map(C),{lo:.38,ho:q(h,60,170)});
   wring(bx,by,R*(1+5*eo(q(h,0,480))),R*.5*(1-q(h,0,480))+.4,R_WD2,{er:q(h,120,360),flow:3});wring(bx,gy,R*(1+5.2*eo(q(h,60,560))),R*.36*(1-q(h,60,560))+.3,R_DST,{sy:.34,er:q(h,220,400),flow:9});
   const g=bk(q(h,40,300)),f=q(h,760,420);if(f<1){ellA(bx,gy,R*2,R*.55,C('#06283e'),.35*(1-f));twister(bx,gy,R*6.6*g,R*.75,R*2.5,t,R_WD2,{er:f,turns:6});
    for(let i=0;i<10;i++){const a=i/10*TAU+t*.011*(1+.3*r1(i)),z=((h*.0009+r1(i+sd))%1),d=R*(1+1.9*z)*(1+f*2);const X=bx+cos(a)*d,Y=gy-z*R*6*g+sin(a)*d*.26;if(sin(a)>-.2)rock(X,Y,R*(.12+.16*r1(i*3))*(1-f*.5),i+sd,t*.01+i,K_RCK);}foam(bx,gy,R*1.7,R*.55,((h*.0016)%1),9,R*.5,R_DST,sd);}
   for(let i=0;i<7;i++){const a=(i+.3*r1(i+sd))/7*TAU+.4,p=q(h,i*22,430);if(p>0&&p<1){const d=R*(.8+5.2*eo(p));gale(bx+cos(a)*d,by+sin(a)*d*.86,R*(1.5-.4*p),atan2(sin(a)*.86,cos(a)),max(0,p*1.25-.35));}}
   sparks(bx,by,34,h,{sd,sp:R*18,life:620,g:0,dr:3,w:1.5,ln:80,cols:K_WD});if(h<140)bloom(bx,by,R*4.6,'#c8f4ff',.9*(1-h/140));}
 },[[tH,shk],[tH+110,shk],[tH+240,shk],[tH+40,()=>lift(c.toEl,26,900)]]);
 return wait(2055);};
//# 시간그림
const K_CLK=['#0e2466','#2a5cc8','#62b0ff','#c8f0ff','#ffffff'].map(C),R_CLK=ramp(['','#0e2466','#1f4fc0','#3f94f0','#8ad4ff','#dcf8ff','#ffffff'],[14,58,108,160,206,240]);
/* 빛나는 시계판: hh 짧은바늘, mm 긴바늘 (라디안, 0=12시) */
function clock(x,y,r,hh,mm,a,er,t){ellA(x,y,r,r,K_CLK[0],.62*a);wring(x,y,r,max(1.2,r*.1),R_CLK,{wb:.1,er,flow:3});wring(x,y,r*.84,max(.8,r*.035),R_GOL,{wb:.1,er,flow:9});gear(x,y,r*.5,10,(t||0)*.002,[K_CLK[0],C('#17388c'),C('#1f4aac'),C('#2a5cc8')]);
 for(let i=0;i<60;i+=r>20?2.5:5){const b=i/60*TAU-PI/2,big=i%5===0,d0=r*(big?.62:.72),c=big?K_GLD[3]:K_CLK[2];tap(x+cos(b)*d0,y+sin(b)*d0,x+cos(b)*r*.78,y+sin(b)*r*.78,i%15===0?1.4:big?.9:.4,i%15===0?1.4:big?.9:.4,c);}
 const hand=(an,L,w,c1,c2)=>{const s=sin(an),k=cos(an),p=(u,v)=>[x+u*k+v*s,y+u*s-v*k];poly([p(-w-1,-L*.16),p(0,L+2),p(w+1,-L*.16)],K_CLK[0]);poly([p(-w,-L*.14),p(0,L),p(0,-L*.14)],c1);poly([p(0,-L*.14),p(0,L),p(w,-L*.14)],c2);};hand(hh,r*.44,r*.07,K_GLD[3],K_GLD[1]);hand(mm,r*.7,r*.055,K_CLK[4],K_CLK[2]);disc(x,y,max(1.4,r*.09),K_GLD[1]);disc(x,y,max(1,r*.05),K_GLD[3]);}
//# roartime
/* 시간의 포효: 시계가 미친 듯이 돌다가 열두 시에 멈추는 순간 → 시간이 유리처럼 산산조각 나요 */
FX.roartime=c=>{const m=mk(c),{ax,ay,bx,by,R,sd,ux,uy}=m,tH=889,GS=['#1a3a9a','#4a8ae8','#8accff','#dcf6ff','#ffffff'].map(C),R3=R*3.1;
 play(tH+1100,t=>{const h=t-tH;dim(t,'#06123e',.5,0,tH+860,m);
  // 내 몸에서 도는 시계
  if(t<620){const k=bk(q(t,0,240)),f=q(t,470,150);if(f<1){hal(ax,ay,R*3.6,'#4a9cff',.5*(1-f));clock(ax,ay,R*1.75*k*(1-f*.3),t*.006,t*.05,1-f,f,t);}}
  // 포효하는 시간의 물결
  for(let i=0;i<6;i++){const k=q(t,430+i*42,320);if(k>0&&k<1){const e=k*k*.35+k*.65;wring(lerp(ax,bx,e),lerp(ay,by,e),R*(.7+2*e),R*(.36-.12*e),i%2?R_GOL:R_CLK,{sy:.66,flow:i*17+(t*.04|0),wb:.7,er:.1+k*.2});}}
  // 상대를 둘러싼 거대한 시계
  if(t>520&&h<0){const k=bk(q(t,520,220)),u=q(t,520,tH-520),mm=-(1-eo3(u))*34,hh=-(1-eo3(u))*9;hal(bx,by,R*5,'#4a9cff',.5);clock(bx,by,R3*k,hh,mm,.9,0,t*3);for(let i=0;i<3;i++){const z=q(t,620+i*80,200);if(z>0&&z<1)wring(bx,by,R3*(1.6-.6*z),R*.2*z+.3,R_CLK,{er:(1-z)*.7,flow:i*13});}}
  // 멈췄다가 와장창
  if(h>=0){pop(t,tH,'#e8f8ff',.75,120);if(h<70)clock(bx,by,R3*1.05,0,0,1,0,0);const s=h-60;
   if(s>0){for(let i=0;i<34;i++){const a=(i+.7*r1(i+sd))/34*TAU,d0=R3*(.2+.8*r1(i*3+sd)),u=s/1000,z=s/(820*(.7+.5*r1(i*5)));if(z>=1)continue;const sp=R*(3+9*r1(i*7+sd)),e=(1-Math.exp(-2.2*u))/2.2,x=bx+cos(a)*(d0+sp*e*1.9),y=by+sin(a)*(d0+sp*e*1.9)+R*17*u*u,q0=R*(.35+.62*r1(i*9+sd))*(1-z*.35);chip(x,y,a+u*(r1(i)-.5)*16,q0,GS);if(i%6===0)gear(x+R*.5,y-R*.4,R*(.4+.3*r1(i)),8,u*9+i,K_GLD);}
    if(s<260)boom(bx,by,R*4.4*(.6+.4*eo5(q(s,0,120))),18,sd,['#1a3a9a','#4a9cff','#c8f0ff','#ffffff','#ffffff'].map(C),{lo:.36,ho:q(s,50,190)});
    wring(bx,by,R*(1.4+4.8*eo(q(s,0,520))),R*.5*(1-q(s,0,520))+.4,R_CLK,{er:q(s,150,370),flow:3});wring(bx,by,R*(1+4.2*eo(q(s,90,520))),R*.24*(1-q(s,90,520))+.3,R_GOL,{er:q(s,250,360),flow:23});
    // 거꾸로 감기며 사라지는 잔상
    const g=q(s,80,760);if(g>0&&g<1){const f=hump(g)*.55;for(let i=0;i<12;i++){const b=i/12*TAU-PI/2-eo(g)*2.4,d=R3*(.8+.25*g);disc(bx+cos(b)*d,by+sin(b)*d,i%3?1:1.8,f>.3?K_GLD[3]:K_GLD[1]);}}
    sparks(bx,by,30,s,{sd,sp:R*17,life:700,g:R*4,dr:2.8,w:1.5,ln:60,cols:[GS[4],GS[3],K_GLD[3],GS[1]]});if(s<120)bloom(bx,by,R*5,'#bfe8ff',1-s/120);}}
 },[[tH,shk],[tH+70,shk],[tH+200,shk]]);
 return wait(1768);};
//# 불그림
const R_SUN=ramp(['','#7a0f0a','#d42a10','#ff6a16','#ffa62a','#ffdf5a','#fffbd8'],[10,44,86,134,184,224]),K_FIR=['#6a0f0a','#ff5a1a','#ffb52e','#fff0a0','#ffffff'].map(C),K_BLU=['#141c7a','#2f7cff','#7accff','#d8f8ff','#ffffff'].map(C),K_EMB=['#fff6c0','#ffc53a','#ff7a1f','#c0260f'].map(C),K_EMW=['#ffffff','#b8f2ff','#4aa0ff','#1d3fc4'].map(C);
/* 이글거리는 해: 몸통 + 날름대는 불꽃 테두리 */
function sun(x,y,r,t,rp,o){o=o||{};if(r<1.5)return;const a=spikes(13,floor(t/90)*7,r*.92,r*1.55,1.1,t*.05);polar(x,y,a,null,o.rc||R_FIR,{nz:N8,amp:70,flow:-t*.1});ball(x,y,r,rp,{spin:t*.1,tw:2.2,amp:100,flow:-t*.045,fr:.06});}
/* 바닥에 빙 둘러선 불꽃들 (뒤쪽 먼저) */
function fring(x,y,rx,ry,n,w,h,t,rp,sd,k){if(k<=0)return;const L=[];for(let i=0;i<n;i++){const a=(i+.3*r1(sd+i))/n*TAU+(sd%7);L.push([x+cos(a)*rx,y+sin(a)*ry,i]);}L.sort((p,r)=>p[1]-r[1]);for(const p of L)flame(p[0],p[1],w,h*(.65+.7*r1(sd+p[2]*3))*k,t+p[2]*150,rp,{sd:p[2],sp:.1});}
//# overheat
/* 오버히트: 태양처럼 달아오른 불덩이가 → 점점 굵어지는 불길을 뿜고 → 대폭발 */
FX.overheat=c=>{const m=mk(c),{ax,ay,bx,by,R,sd,ux,uy}=m,tH=1760,gy=by+R*1.1,sy0=ay-R*.7;
 play(tH+1150,t=>{const h=t-tH;dim(t,'#2a0604',.5,0,tH+760,m);
  const f=q(t,tH-60,180);
  if(f<1){const k=q(t,0,640),r=R*(.45+1.2*eo(k)+.07*sin(t*.05))*(1-.55*q(t,1000,tH-1000))*(1-f);crack(ax,ay+R*1.05,R*2.7*eo(k),1-f,sd,K_CRK,{n:7,w:1.7});fring(ax,ay+R*1.05,R*2.2*eo(k),R*.75*eo(k),thin()?7:11,R*.24,R*1.5,t,R_FIR,sd,k*(1-f));gather(ax,sy0,R*3.4,26,q(t,0,600),K_EMB,sd);hal(ax,sy0,r*2.7,'#ff8a2a',.7);sun(ax,sy0,r,t,R_SUN);}
  // 점점 굵어지는 불길
  const u=q(t,700,354);if(u>0&&f<1){const e=eo(u),w=R*(.62+.28*q(t,700,354)+1.05*ei(q(t,1090,tH-1090)))*(1-f),X=lerp(ax,bx,e),Y=lerp(sy0,by,e);
   beam(ax+ux*R*.5,sy0+uy*R*.5,X,Y,w,R_FIR,{t,sp:.34,amp:120,fu:1.15,hd:u<1?.45:.25,tl:.2});
   if(u>=1){const g=q(t,1054,500);fring(bx,gy-R*.3,R*(1.3+1.2*g),R*(.4+.4*g),thin()?6:10,R*.36,R*(1.6+1.7*g),t,R_FIR,sd+4,1-f);boom(bx,by,R*(1.5+1.1*g+.25*sin(t*.09)),11,floor(t/70)*5,K_FIR,{lo:.55});sparks(bx,by,16,(t-1054)%330,{sd:floor((t-1054)/330)*37,sp:R*14,life:330,g:-R*8,w:1.5,cols:K_EMB});}}
  if(t>=1054&&t<1260)wring(bx,by,R*(1+3.4*eo(q(t,1054,206))),R*.4*(1-q(t,1054,206))+.4,R_FIR,{er:q(t,1110,150)});
  if(h>=0){pop(t,tH,'#fff0c0',.8,140);const k=q(h,0,620);if(h<330)boom(bx,by,R*5*(.6+.4*eo5(q(h,0,130))),20,sd,K_FIR,{lo:.44,ho:q(h,120,210)});crack(bx,gy,R*3.8,eo3(q(h,20,200)),sd+3,h>800?K_CRK.slice(0,1):K_CRK,{n:9,w:2});
   blast(bx,by-R*.2,R*3.1,q(h,60,960),sd,R_EXP,R_SMK);wring(bx,gy,R*(1+5.6*eo(k)),R*.55*(1-k)+.4,R_FIR,{sy:.36,er:q(h,200,400),flow:9});wring(bx,by,R*(1+5*eo(q(h,80,520))),R*.36*(1-q(h,80,520))+.3,R_GOL,{er:q(h,220,380),flow:33});
   fring(bx,gy,R*3.1,R*.9,thin()?8:14,R*.34,R*1.9,t,R_FIR,sd+9,hump(q(h,140,860)));sparks(bx,by,46,h,{sd,sp:R*20,life:950,g:R*5,dr:2.4,w:1.9,ln:70,cols:K_EMB});if(h<190)bloom(bx,by,R*5.6,'#ffc060',1-h/190);}
 },[[1054,shk],[1300,shk],[1540,shk],[tH,shk],[tH+110,shk],[tH+260,shk]]);
 return wait(1876);};
//# blueflare
/* 푸른 불꽃: 푸른 불덩이 셋이 하나로 뭉쳐 날아가 → 불꽃 회오리로 감싸고 → 별처럼 터져요 */
FX.blueflare=c=>{const m=mk(c),{ax,ay,bx,by,R,sd,ux,uy}=m,tH=1760,gy=by+R*1.15;
 play(tH+1150,t=>{const h=t-tH;dim(t,'#04103a',.52,0,tH+780,m);
  if(t<720){const k=q(t,0,360),j=eio(q(t,380,260));fring(ax,ay+R,R*2.3*eo(k),R*.8*eo(k),thin()?7:11,R*.24,R*1.5,t,R_BLU,sd,k*(1-q(t,600,120)));for(let i=0;i<3;i++){const a=t*.009+i*TAU/3,d=R*2.1*k*(1-j),x=ax+cos(a)*d,y=ay-R*.4+sin(a)*d*.7;ball(x,y,R*.62*k,R_BLU,{spin:t*.2+i*40,tw:3});flame(x,y+R*.3,R*.42,R*1.7*k,t+i*90,R_BLU,{sd:i,sp:.12});}if(j>0)sun(ax,ay-R*.4,R*1.35*j,t,R_BLU,{rc:R_BLU});gather(ax,ay,R*3.2,24,q(t,40,560),K_EMW,sd);}
  {const k=q(t,700,354);if(k>0&&k<1){const e=ei(k)*.6+k*.4,X=lerp(ax,bx,e)-uy*sin(k*PI)*R*1.8,Y=lerp(ay-R*.4,by,e)+ux*sin(k*PI)*R*1.8;for(let i=9;i>0;i--){const b=max(0,e-i*.045),kb=b,x=lerp(ax,bx,b)-uy*sin(kb*PI)*R*1.8,y=lerp(ay-R*.4,by,b)+ux*sin(kb*PI)*R*1.8;flame(x,y+R*.5,R*(1-.08*i),R*(2-.12*i),t+i*60,R_BLU,{sd:i,sp:.16});}hal(X,Y,R*3.4,'#4a9cff',.7);sun(X,Y,R*1.35,t,R_BLU,{rc:R_BLU});}}
  // 불꽃 회오리
  if(t>=1054&&h<60){const z=t-1054,g=bk(q(z,20,320)),im=ei3(q(t,tH-130,150));if(z<260)boom(bx,by,R*3.1*(.6+.4*eo5(q(z,0,110))),14,sd,K_BLU,{lo:.4,ho:q(z,70,190)});wring(bx,gy,R*(1+4*eo(q(z,0,420))),R*.4*(1-q(z,0,420))+.3,R_BLU,{sy:.36,er:q(z,130,280)});
   twister(bx,gy,R*(3+4.4*q(z,60,560))*g*(1-im*.4),R*.95*(1-im),R*(1.7+.9*q(z,0,600))*(1-im),t*1.25,R_BLU,{turns:5,gap:.22,bk:80});fring(bx,gy,R*1.9*(1-im),R*.6*(1-im),thin()?6:9,R*.3,R*2,t,R_BLU,sd+6,g*(1-im));gather(bx,by,R*4,22,q(t,tH-330,320),K_EMW,sd+3,{tw:4});hal(bx,by-R,R*4.6,'#4a9cff',.6);}
  if(h>=0){pop(t,tH,'#e2f6ff',.8,140);const s=q(h,60,620),L=spikes(4,1,R*1.2,R*8.5,3.4,h*.012-32);if(s<1)polar(bx,by,L,null,R_BLU,{mul:(.35+.65*eo5(q(h,0,150)))*(1-.3*s),er:s,nz:N8,amp:26});const L2=spikes(14,sd,R*1.4,R*4.6,1.5,h*.03);if(s<1)polar(bx,by,L2,null,R_BLU,{mul:.5+.5*eo5(q(h,0,150)),er:q(h,90,380),nz:N8,amp:44});
   for(let i=0;i<3;i++){const z=q(h,i*85,540);if(z>0&&z<1)wring(bx,by,R*(1+(5.4-i*.6)*eo(z)),R*(.5-.1*i)*(1-z)+.4,R_BLU,{er:q(z,.3,.7),flow:i*27,sy:i===1?.36:1});}
   for(let i=0;i<(thin()?12:22);i++){const p=q(h,60+i*20,980);if(p>0&&p<1){const x=bx+(r1(i+sd)-.5)*R*9*(.5+.5*eo(p)),y=by-R*3.6+(r1(i*3)-.5)*R*3+p*p*R*5.6;flame(x,y,R*.2*(1-p*.5),R*.95*(1-p*.6),t+i*70,R_BLU,{sd:i,sp:.1});}}
   sparks(bx,by,44,h,{sd,sp:R*20,life:850,g:R*2,dr:2.8,w:1.8,ln:70,cols:K_EMW});if(h<190)bloom(bx,by,R*5.6,'#8ad0ff',1-h/190);}
 },[[1054,shk],[1160,shk],[tH,shk],[tH+110,shk],[tH+250,shk],[1090,()=>lift(c.toEl,22,680)]]);
 return wait(1876);};
//# vgenerate
/* V제너레이트: 불타는 V자를 앞세워 돌진 → 땅에서 거대한 불꽃 V가 솟구쳐요 */
FX.vgenerate=c=>{const m=mk(c),{ax,ay,bx,by,R,sd,ux,uy}=m,tH=875,gy=by+R*1.1,nx=-uy,ny=ux,R_VG=ramp(['','#7a1208','#d8300e','#ff6a16','#ffa62a','#ffe45a','#fffbd8'],[12,48,92,140,188,228]);
 const V=(x,y,s,w,k,t)=>{if(k<=0)return;for(const d of[-1,1])beam(x,y,x+d*s*.62*k,y-s*k,w,R_VG,{t:t+d*300,sp:.2,amp:105,fu:1.3,tl:.08,rd:.6});};
 play(tH+1150,t=>{const h=t-tH;dim(t,'#2a0604',.46,0,tH+800,m);
  if(t<620){const k=q(t,0,330),f=1-q(t,540,80);flame(ax,ay+R*1.2,R*1.5,R*3*k*f,t,R_FIR,{sp:.16});fring(ax,ay+R*1.1,R*2*k,R*.65*k,9,R*.26,R*1.6,t,R_FIR,sd,k*f);V(ax,ay-R*.7,R*2.1,R*.34,bk(q(t,160,260))*f,t);gather(ax,ay,R*3.2,24,q(t,0,520),K_EMB,sd);hal(ax,ay-R,R*3.4,'#ff8a2a',.6*k*f);}
  {const k=q(t,540,tH-540);if(k>0&&k<1){const e=ei(k),X=lerp(ax,bx,e),Y=lerp(ay,by,e),B=R*(1.5+3.2*min(1,k*2));for(const d of[-1,1])beam(X-ux*B+nx*d*B*.72,Y-uy*B+ny*d*B*.72,X+ux*R*.4,Y+uy*R*.4,R*.62,R_VG,{t:t+d*300,sp:.4,amp:110,tl:.9});beam(lerp(ax,X,.3),lerp(ay,Y,.3),X,Y,R*.8,R_VG,{t,sp:.4,amp:120,tl:.9});hal(X,Y,R*3,'#ffb040',.7);for(let i=0;i<14;i++){const o=(r1(i+sd)-.5)*R*5,s=r1(i*3+floor(t/60));tap(lerp(ax,X,s)+nx*o,lerp(ay,Y,s)+ny*o,lerp(ax,X,s)+nx*o-ux*R*.9,lerp(ay,Y,s)+ny*o-uy*R*.9,.9,.3,K_EMB[i%3]);}}}
  if(h>=0){pop(t,tH,'#fff0c0',.75,130);const g=bk(q(h,20,240)),f=q(h,640,460);if(h<270)boom(bx,by,R*4*(.6+.4*eo5(q(h,0,120))),16,sd,K_FIR,{lo:.44,ho:q(h,80,190)});crack(bx,gy,R*3.4,eo3(q(h,10,200)),sd,h>720?K_CRK.slice(0,1):K_CRK,{n:8,w:1.9});
   if(f<1){hal(bx,by-R*1.6,R*5.6,'#ff8a2a',.7*(1-f));V(bx,gy,R*(5.6+.25*sin(h*.03)),R*(.95-.55*f)*(1+.08*sin(h*.05)),g*(1-f*.3),t);fring(bx,gy,R*2.5,R*.75,thin()?7:12,R*.34,R*2,t,R_FIR,sd+2,g*(1-f));}
   wring(bx,gy,R*(1+5*eo(q(h,0,560))),R*.46*(1-q(h,0,560))+.4,R_FIR,{sy:.36,er:q(h,180,380)});blast(bx,gy-R*.3,R*1.7,q(h,40,600),sd,R_EXP,R_SMK);sparks(bx,gy-R,44,h,{sd,sp:R*18,life:900,a0:-PI/2,aw:2.4,g:R*9,dr:1.8,w:1.8,ln:70,cols:K_EMB});if(h<170)bloom(bx,by,R*5,'#ffb850',1-h/170);}
 },[[tH,shk],[tH+110,shk],[tH+250,shk],[tH,()=>lift(c.toEl,16,540)]]);
 return wait(1460);};
//# ruinchi
/* 재앙의 구슬: 불타는 곡옥 다섯이 돌다가 솟구쳐 → 차례로 떨어져 터져요 */
const MGT=mkS([
'....kkkkk.....',
'..kkoooorkk...',
'.kwwoooorrrk..',
'.kwooooorrrrk.',
'kwoookkoorrrdk',
'kooookkoorrrdk',
'koooooooorrrdk',
'.kooooorrrrrdk',
'..kkoorrrrrddk',
'....kkkrrrrddk',
'.......krrrddk',
'.......krrddk.',
'......krrddk..',
'....kkrrddk...',
'...krrrddk....',
'...kkkkkk.....'],{k:'#4a0610',d:'#8f1020',r:'#d8202c',o:'#ff5a3a',w:'#ffd2b0'}),magat=()=>MGT;
FX.ruinchi=c=>{const m=mk(c),{ax,ay,bx,by,R,sd}=m,tH=965,gy=by+R*.95,N=5,T0=[965,1005,1045,1085,1125],DX=[0,-1.7,1.7,-.95,1.05],DY=[0,.25,.1,.8,.75];
 play(tH+1130,t=>{const h=t-tH;dim(t,'#22040a',.5,0,tH+860,m);
  if(t<700)fring(ax,ay+R,R*2.1*eo(q(t,0,300)),R*.7*eo(q(t,0,300)),9,R*.22,R*1.3,t,R_FIR,sd,q(t,0,260)*(1-q(t,560,140)));
  for(let i=0;i<N;i++){const a=t*.0062+i/N*TAU,k=bk(q(t,i*45,260)),up=q(t,560,150+i*12),fall=q(t,T0[i]-250,250);let x,y,r=1;if(fall<=0){const d=R*2.1*k*(1-ei(up)*.7);x=ax+cos(a)*d;y=ay-R*.2+sin(a)*d*.5-ei(up)*(ay+R*4);if(y<-R*2)continue;}else if(fall<1){x=lerp(bx+DX[i]*R*.4+(bx-ax)*.12,bx+DX[i]*R,fall);y=lerp(-R*2,gy+DY[i]*R*.6-R*.6,ei(fall)*.6+fall*.4);r=1.15;}else continue;
   const F=fall>0;if(F)beam(x+(bx-ax)*-.05,y-R*3.4,x,y+R*.3,R*.62,R_FIR,{t:t+i*200,tl:.95,sp:.26,amp:110});else flame(x,y+R*.4,R*.5,R*(up>0?2.4:1.5)*k,t+i*140,R_FIR,{sd:i,sp:.12});hal(x,y,R*1.8,'#ff6a3a',.5);spr(magat(),x,y,{sc:R/12*r*(k>0?k:0),rot:F?t*.03:t*.004+i});}
  for(let i=0;i<N;i++){const z=t-T0[i];if(z<0||z>900)continue;const X=bx+DX[i]*R,Y=gy+DY[i]*R*.6-R*.4,big=i===0?1.5:1;if(z<230)boom(X,Y,R*1.9*big*(.6+.4*eo5(q(z,0,100))),11,sd+i*9,K_FIR,{lo:.45,ho:q(z,60,160)});blast(X,Y,R*1.15*big,q(z,40,560),sd+i*5,R_EXP,R_SMK);wring(X,Y+R*.4,R*(.6+2.6*big*eo(q(z,0,400))),R*.3*(1-q(z,0,400))+.3,R_FIR,{sy:.36,er:q(z,120,270),flow:i*13});flame(X,Y+R*.7,R*.62*big,R*3.1*big*hump(q(z,50,760)),t+i*200,R_FIR,{sd:i,sp:.15});sparks(X,Y,9,z,{sd:sd+i*61,sp:R*13,life:560,a0:-PI/2,aw:3,g:R*14,w:1.5,cols:K_EMB});}
  if(h>=0){pop(t,tH,'#ffe0b0',.6,110);fring(bx,gy+R*.2,R*2.9,R*.85,thin()?7:12,R*.3,R*1.8,t,R_FIR,sd+2,hump(q(h,120,900)));if(h<160)bloom(bx,by,R*4.6,'#ffb050',1-h/160);}
 },[[tH,shk],[1045,shk],[1125,shk],[tH,()=>lift(c.toEl,12,520)]]);
 return wait(1476);};
//# 어둠그림
const K_DRK=['#0a0618','#3d2280','#8a5cf0','#d8c4ff','#ffffff'].map(C),K_TOX=['#1c0a34','#6a1fb0','#b04cf0','#eab0ff','#ffffff'].map(C),R_SLG=ramp(['','#1c0a34','#43127a','#7420b8','#a63fe0','#da84fa','#fbe0ff'],[10,58,112,166,212,242]),R_GST=ramp(['','#160a34','#33186e','#5c34b4','#8f64ea','#c6a8ff','#f4eaff'],[14,58,110,162,208,242]),R_TXS=ramp(['#2a0f4a','#54208a','#8a3cc8','#bd74ee','#e6bcff','#fbeeff']),R_DKS=ramp(['#0a0618','#1e1040','#3d2280','#5c3cae','#8a68dc','#c4acff']);
/* 끈적한 방울: 매끈한 독 덩이 + 반짝이는 점 */
function glob(x,y,r,t,sd){if(r<1){pset(x,y,K_TOX[1]);return;}const w=[1+.09*sin(t*.02+sd),1-.09*sin(t*.02+sd)];ell(x,y,r*w[0]+1,r*w[1]+1,K_TOX[0]);ell(x,y,r*w[0],r*w[1],C('#54168f'));ell(x-r*.1,y-r*.14,r*.86*w[0],r*.8*w[1],K_TOX[1]);ell(x-r*.2,y-r*.26,r*.62*w[0],r*.54*w[1],C('#9034d8'));if(r>=2.4){ell(x-r*.36,y-r*.42,r*.26,r*.2,K_TOX[3]);pset(x+r*.4,y+r*.35,K_TOX[2]);}}
/* 바닥에 고이는 독 웅덩이: 거품이 뽀글뽀글 */
function pool(x,y,rx,ry,k,t,sd,er){if(k<=0)return;rx*=k;ry*=k;const e=(er||0)*256;shade(x-rx*1.15,y-ry*1.15,x+rx*1.15,y+ry*1.15,(px,py)=>{const dx=(px-x)/rx,dy=(py-y)/ry,d=hypot(dx,dy),n=N16[((py*2+sd)&127)<<7|((px+sd*3)&127)],lim=.8+.3*(n/255);if(d>lim)return 0;if(e&&N8[(py&127)<<7|(px&127)]<e)return 0;if(d>lim-.12)return K_TOX[0];const m=N8[((py*2-t*.02)&127)<<7|((px+t*.012)&127)];return m>214?K_TOX[3]:m>150?C('#9034d8'):K_TOX[1];});
 for(let i=0;i<7;i++){const p=((t*.0014+r1(i+sd))%1),z=floor(t*.0014+r1(i+sd)),bx=x+(r1(i*3+z+sd)-.5)*rx*1.4,by=y+(r1(i*5+z+sd)-.5)*ry*1.2,r=1+p*2.4*(1-(er||0));if(p<.86)glob(bx,by-r*.6,r,t,i);else wring(bx,by-2,r+1.5,.7,R_TOX,{sy:.7});}}
/* 사방으로 뻗는 검은 덩굴 연기: 휘어지는 촉수 */
function tend(x,y,a,L,w,t,sd,cs,o){o=o||{};let px=x,py=y,b=a;const n=max(4,ceil(L/3)),st=L/n,P0=[];for(let i=0;i<=n;i++){P0.push([px,py]);b+=(sin(t*.008+i*.55+sd)*.34+(o.cu||0));px+=cos(b)*st;py+=sin(b)*st*(o.sy||1);}for(let l=0;l<cs.length;l++)for(let i=1;i<=n;i++){const f=1-i/n,ww=w*(.25+.75*f)*(1-l/(cs.length+.3)),v=w*(.25+.75*(f+1/n))*(1-l/(cs.length+.3));if(ww<.35&&l)continue;tap(P0[i-1][0],P0[i-1][1],P0[i][0],P0[i][1],v,ww,cs[l]);}return P0[n];}
/* 도깨비불 */
function wisp(x,y,s,t,sd,rp){flame(x,y+s*.7,s*.7,s*2.6,t,rp||R_GST,{sd,sp:.08,amp:.9});if(s>=3){const c=K_DRK[4];pset(x-s*.26,y-s*.15,c);pset(x+s*.26,y-s*.15,c);}}
//# darkpulse
/* 악의파동: 검은 기운이 물결처럼 온 땅을 뒤덮고 → 어둠 가시가 터져 나와요 */
FX.darkpulse=c=>{const m=mk(c),{ax,ay,bx,by,R,sd,L}=m,tH=1093,gy=by+R*1.05;
 play(tH+1150,t=>{const h=t-tH;dim(t,'#05020f',.6,0,tH+820,m);
  if(t<980){const k=q(t,0,360),f=1-q(t,840,140);for(let i=0;i<(thin()?6:9);i++)tend(ax,ay+R*.3,i/9*TAU+t*.0016,R*3*k*f*(.7+.5*r1(i)),R*.32*f,t,i*2,[K_DRK[0],K_DRK[1],C('#5c34b4')],{sy:.6});ball(ax,ay,R*1.25*bk(k)*f*(1+.08*sin(t*.03)),R_DRK,{spin:-t*.16,tw:5,flow:t*.06,amp:90});gather(ax,ay,R*3.6,26,q(t,0,520),[K_DRK[2],K_DRK[1],K_DRK[3]],sd,{tw:-3});}
  // 겹겹이 밀려가는 검은 물결
  for(let i=0;i<4;i++){const T0=[560,680,800,900][i],k=q(t,T0,560);if(k<=0||k>=1)continue;const r=L*1.35*eo(k)+R,w=R*(.95-.35*k);wring(ax,ay,r,w,R_DRK,{er:.12+k*.45,flow:i*29,wb:1,nz:N8});}
  if(h>=0){if(h<110)P.fill('#1a0638',.55*(1-h/110));const s=q(h,0,560);if(h<520){const S0=spikes(17,sd,R*1.5,R*5.2,1.9,h*.02);polar(bx,by,S0,null,R_DRK,{mul:.45+.55*eo5(q(h,0,130)),er:q(h,180,340),nz:N8,amp:50});}
   ball(bx,by,R*2.1*(.6+.4*eo5(q(h,0,120)))*(1-ei(q(h,230,260))),R_DRK,{spin:h*.3,tw:7,flow:h*.12,amp:100});for(let i=0;i<9;i++){const a=(i+.4*r1(i+sd))/9*TAU,g=hump(q(h,20+i*10,430));if(g>0)tend(bx+cos(a)*R*.7,by+sin(a)*R*.5,a,R*3.4*g,R*.3*g,t*1.5,i*3+sd,[K_DRK[0],K_DRK[1],C('#6b46c8')],{sy:.85});}fring(bx,gy,R*2.5,R*.75,thin()?7:12,R*.34,R*2.4,t,R_DRK,sd,hump(q(h,120,900)));flame(bx,gy+R*.2,R*1.3,R*4.4*hump(q(h,160,800)),t,R_DRK,{sd:4,sp:.12});
   for(let i=0;i<3;i++){const z=q(h,i*95,560);if(z>0&&z<1)wring(bx,by,R*(1+(5-i*.5)*eo(z)),R*(.62-.12*i)*(1-z)+.4,R_DRK,{er:q(z,.25,.75),flow:i*21,nz:N8,wb:.9,sy:i===1?.4:1});}
   for(let i=0;i<(thin()?8:14);i++){const p=q(h,120+i*40,820);if(p>0&&p<1)puff(bx+(r1(i+sd)-.5)*R*6,gy-p*R*(2+2.6*r1(i*3)),R*(.35+.4*r1(i*5)),p,R_DKS,i+sd,{nz:N8});}
   sparks(bx,by,30,h,{sd,sp:R*17,life:800,g:-R*3,dr:2.8,w:1.7,ln:80,cols:[K_DRK[4],K_DRK[3],K_DRK[2],K_DRK[1]]});if(h<150)bloom(bx,by,R*4.4,'#7a4cf0',.85*(1-h/150));}
 },[[tH,shk],[tH+120,shk],[tH,()=>lift(c.toEl,10,480)]]);
 return wait(1078);};
//# shadowball
/* 섀도볼: 도깨비불이 모여 뭉친 그림자 공이 → 휘어 날아가 유령 연기로 터져요 */
FX.shadowball=c=>{const m=mk(c),{ax,ay,bx,by,R,sd,ux,uy}=m,tH=1061,sg=r1(sd)>.5?1:-1,yA=ay-R*.7,at=e=>[lerp(ax,bx,e)-uy*sin(e*PI)*R*2.6*sg,lerp(yA,by,e)+ux*sin(e*PI)*R*2.6*sg];
 play(tH+1150,t=>{const h=t-tH;dim(t,'#0a0424',.55,0,tH+800,m);
  if(t<660){const k=q(t,0,520);for(let i=0;i<6;i++){const a=i/6*TAU+t*.005,z=q(t,i*30,520),d=R*3.2*(1-ei(z));if(z<1)wisp(ax+cos(a)*d,yA+sin(a)*d*.7,R*.34*min(1,z*4),t+i*90,i);}hal(ax,yA,R*3*k,'#7a4cf0',.6);ball(ax,yA,R*1.3*bk(k),R_GST,{spin:t*.14,tw:5,flow:-t*.06,amp:95});for(let i=0;i<4;i++)tend(ax,yA,i/4*TAU+t*.006,R*2*k,R*.24,t,i*4,[K_DRK[0],K_DRK[1],C('#8f64ea')]);if(k>.75)twk(ax-R*.4,yA-R*.4,3,K_DRK[4],K_DRK[3]);}
  {const k=q(t,640,tH-640);if(k>0&&k<1){const e=ei(k)*.45+k*.55,p=at(e);for(let i=12;i>0;i--){const b=e-i*.035;if(b<0)continue;const s=at(b);puff(s[0]+(r1(i+sd)-.5)*R*.7,s[1]+(r1(i*3+sd)-.5)*R*.7,R*(1.05-.055*i),.18+i*.055,R_DKS,i*3+(t*.02|0),{grow:1,nz:N8});}for(let i=0;i<4;i++){const s=at(max(0,e-.1-i*.08));wisp(s[0]+sin(t*.02+i*2)*R*.9,s[1]+cos(t*.02+i*2)*R*.6,R*.3,t+i*80,i);}hal(p[0],p[1],R*3.4,'#7a4cf0',.7);ball(p[0],p[1],R*1.45,R_GST,{spin:t*.3,tw:5,flow:-t*.08,amp:95});wring(p[0],p[1],R*1.75,R*.16,R_GST,{er:.45,flow:t*.2,wb:1});}}
  if(h>=0){if(h<100)P.fill('#c8b0ff',.55*(1-h/100));if(h<260)boom(bx,by,R*3.9*(.6+.4*eo5(q(h,0,120))),15,sd,['#160a34','#5c34b4','#b08cff','#f0e4ff','#ffffff'].map(C),{lo:.42,ho:q(h,70,190)});
   blast(bx,by,R*2.5,q(h,30,820),sd,R_DKS,R_DKS);wring(bx,by,R*(1+4.8*eo(q(h,0,520))),R*.5*(1-q(h,0,520))+.4,R_GST,{er:q(h,140,380),wb:.9,flow:5});wring(bx,by+R,R*(1+5*eo(q(h,70,560))),R*.32*(1-q(h,70,560))+.3,R_GST,{sy:.36,er:q(h,240,390),flow:25});
   for(let i=0;i<8;i++){const p=q(h,60+i*26,900);if(p>0&&p<1){const a=i/8*TAU+p*3,d=R*(1+3.6*eo(p));wisp(bx+cos(a)*d,by+sin(a)*d*.7-p*R*2,R*.42*sin(min(1,p*1.6)*PI*.62+.2)*(p>.7?(1-p)/.3:1),t+i*110,i);}}
   for(let i=0;i<5;i++){const a=i/5*TAU+.5,p=q(h,i*24,460);if(p>0&&p<1)gale(bx+cos(a)*R*(1+3.6*eo(p)),by+sin(a)*R*(1+3.2*eo(p)),R*1.35,a,max(0,p*1.2-.3),R_GST);}
   sparks(bx,by,28,h,{sd,sp:R*16,life:760,g:0,dr:2.8,w:1.6,ln:70,cols:[K_DRK[4],K_DRK[3],K_DRK[2]]});if(h<160)bloom(bx,by,R*4.8,'#a07cff',1-h/160);}
 },[[tH,shk],[tH+120,shk],[tH,()=>lift(c.toEl,14,520)]]);
 return wait(1218);};
//# sludgebomb
/* 오물폭탄: 부글부글 부푼 독 덩이를 던져 → 철퍽! 독 웅덩이가 끓어올라요 */
FX.sludgebomb=c=>{const m=mk(c),{ax,ay,bx,by,R,sd}=m,tH=968,gy=by+R*1.05,hg=max(R*4,abs(by-ay)*.3+R*2),TC=['#fbe0ff','#e8a8ff','#c46cf4','#9034d8','#6a1fb0','#4a1684','#2e0f5c','#1c0a34'].map(C);
 play(tH+1500,t=>{const h=t-tH;dim(t,'#160428',.42,0,tH+700,m);
  if(t<440){const k=q(t,0,400);pool(ax,ay+R*1.1,R*2,R*.6,eo(k),t,sd,0);for(let i=0;i<10;i++){const p=((t*.0024+i/10)%1),a=i*2.1;glob(ax+cos(a)*R*2.2*(1-p),ay+R*.9-p*R*2+sin(a)*R*.5,R*.26*(1-p*.4),t,i);}const r=R*1.35*bk(k);glob(ax,ay-R*.9,r,t*1.3,1);for(let i=0;i<6;i++){const a=t*.004+i*2.4,d=r*(.55+.42*r1(i+sd));glob(ax+cos(a)*d,ay-R*.9+sin(a)*d,r*(.16+.22*r1(i*3)),t,i+3);}hal(ax,ay-R,R*2.6,'#a63fe0',.5*k);}
  {const k=q(t,430,tH-430);if(k>0&&k<1){const X=lerp(ax,bx,k),Y=lerp(ay-R*.9,by,k)-sin(k*PI)*hg,vx=(bx-ax),vy=(by-ay)-cos(k*PI)*PI*hg,vl=hypot(vx,vy)||1;ellA(lerp(ax,bx,k),lerp(ay,by,k)+R*1.1,R*1.1,R*.34,C('#160428'),.42);for(let i=1;i<9;i++){const b=max(0,k-i*.035);glob(lerp(ax,bx,b)+sin(i*2+t*.02)*R*.35,lerp(ay-R*.9,by,b)-sin(b*PI)*hg+i*.8,R*(.72-.075*i),t,i);}const r=R*1.4;for(let i=0;i<3;i++)glob(X-vx/vl*r*(.45+.42*i)+sin(t*.03+i)*2,Y-vy/vl*r*(.45+.42*i),r*(.72-.2*i),t,i+9);glob(X,Y,r,t*1.6,2);for(let i=0;i<6;i++){const a=t*.014+i*2.4,d=r*(.5+.42*r1(i+sd));glob(X+cos(a)*d,Y+sin(a)*d,r*(.15+.2*r1(i*3)),t,i);}}}
  if(h>=0){if(h<90)P.fill('#d89cff',.42*(1-h/90));const er=q(h,1000,460);pool(bx,gy,R*3.3,R*1.05,eo3(q(h,0,260)),t,sd+3,er);splash(bx,gy,R*3.2,R*4.8,q(h,0,760),sd,{cols:TC});splash(bx+R*.3,gy+R*.35,R*2.5,R*2.7,q(h,50,620),sd+7,{cols:TC});
   wring(bx,gy,R*(1+4.4*eo(q(h,0,480))),R*.4*(1-q(h,0,480))+.4,R_TOX,{sy:.36,er:q(h,150,330)});bits(bx,by,thin()?14:24,h,{sd,sp:R*13,g:R*24,life:950,dr:1,a0:-PI/2,aw:3.6},(x,y,r,i,k)=>glob(x,y,R*(.12+.3*r1(i+sd))*(1-k*.4),t,i));
   for(let i=0;i<9;i++){const p=q(h,240+i*75,820);if(p>0&&p<1)puff(bx+(r1(i+sd)-.5)*R*5+sin(p*5+i)*3,gy-p*R*4.4,R*(.5+.45*r1(i*3)),p,R_TXS,i*3+sd,{nz:N8});}if(h<150)bloom(bx,by,R*4.2,'#b04cf0',.9*(1-h/150));}
 },[[tH,shk],[tH+110,shk],[tH,()=>lift(c.toEl,8,420)]]);
 return wait(960);};
//# crosspoison
/* 크로스포이즌: 독 서린 발톱이 X자로 → 상처에서 독이 터져요 */
FX.crosspoison=c=>{const m=mk(c),{ax,ay,bx,by,R,sd}=m,tH=642,gy=by+R*1.05,TC=['#fbe0ff','#e8a8ff','#c46cf4','#9034d8','#6a1fb0','#4a1684','#2e0f5c','#1c0a34'].map(C);
 const X=(k1,k2,tk,w,er)=>{for(const[d,k]of[[1,k1],[-1,k2]]){if(k<=0)continue;for(let j=-1;j<=1;j++){const o=j*R*.72,s=R*(3.5-.5*abs(j)),x0=bx-d*s*.78+o*.7*d,y0=by-s*.86-o*.7,x1=bx+d*s*.78+o*.7*d,y1=by+s*.86-o*.7,a=max(0,tk),X0=lerp(x0,x1,a),Y0=lerp(y0,y1,a),X1=lerp(x0,x1,k),Y1=lerp(y0,y1,k),W0=w*(j?.62:1);if(k<=a)continue;const n=12;for(const[g,c]of[[1.5,K_TOX[0]],[1,K_TOX[1]],[.66,K_TOX[2]],[.36,K_TOX[3]],[.16,WHT]]){for(let i=0;i<n;i++){const u=i/n,v=(i+1)/n,W1=z=>W0*g*sin(PI*min(1,z*.94+.05))+.2;if(W1(u)<.5&&g<.5)continue;const cv=z=>sin(z*PI)*R*.35*d;tap(lerp(X0,X1,u)+cv(u),lerp(Y0,Y1,u),lerp(X0,X1,v)+cv(v),lerp(Y0,Y1,v),W1(u),W1(v),c);}}}}};
 play(tH+1300,t=>{const h=t-tH;dim(t,'#160428',.44,0,tH+760,m);
  if(t<470){const k=q(t,0,380),f=1-q(t,400,70);pool(ax,ay+R*1.1,R*1.7,R*.5,eo(k)*f,t,sd,0);const cy=ay-R*1.1,z=t-290;
   for(const d of[-1,1]){const g=eo3(q(t,50+(d>0?70:0),210)),w=-PI/2+d*(.98-.2*q(t,60,240)),l=R*(4.9+.5*hump(q(t,290,120)));if(g>0)strm(v=>[ax+cos(w)*(v-.52)*l-sin(w)*sin(v*PI)*R*.6*d,cy+sin(w)*(v-.52)*l+cos(w)*sin(v*PI)*R*.6*d],0,g,R*.4*f,[K_TOX[0],K_TOX[1],K_TOX[2],z>0&&z<70?WHT:K_TOX[3]],16);}
   for(let i=0;i<6;i++){const p=((t*.0026+r1(i*7+sd))%1),s=i%2?1:-1;glob(ax+s*R*(.7+1.1*r1(i*3)),cy-R*.5+p*p*R*2.9,R*(.12+.1*r1(i))*k*f,t,i);}
   if(z>=0&&z<150){wring(ax,cy,R*(.6+2*eo(z/150)),R*.3*(1-z/150)+.3,R_TOX,{er:z/210});sparks(ax,cy,14,z,{sd,sp:R*14,life:170,g:0,w:1.5,cols:[WHT,K_TOX[3],K_TOX[2]]});hal(ax,cy,R*2.6,'#c46cf4',.6*(1-z/150));}gather(ax,ay,R*3,22,q(t,0,420),[K_TOX[3],K_TOX[2],K_TOX[1]],sd);}
  const k1=eo3(q(t,420,110)),k2=eo3(q(t,560,75)),fl=t<tH+120?1:1-q(t,tH+120,190);if(k1>0&&fl>0)X(k1,k2,0,R*(.62+(h>=0&&h<90?.35:0))*fl*(h>90?1-.55*q(h,90,300):1),0);
  if(t>=560&&t<tH)focus(bx,by,R*2.4,t*.006,16,sd,K_TOX[3],.34);
  if(h>=0){if(h<90)P.fill('#d89cff',.45*(1-h/90));if(h<220)boom(bx,by,R*3.2*(.6+.4*eo5(q(h,0,110))),12,sd,K_TOX,{lo:.38,ho:q(h,50,150)});splash(bx,gy,R*2.8,R*4,q(h,30,740),sd,{cols:TC});pool(bx,gy,R*2.7,R*.85,eo3(q(h,60,260)),t,sd,q(h,860,420));wring(bx,by,R*(1+4.2*eo(q(h,0,460))),R*.42*(1-q(h,0,460))+.4,R_TOX,{er:q(h,140,320),wb:.9});
   bits(bx,by,thin()?12:22,h,{sd,sp:R*14,g:R*22,life:900,dr:1.2},(x,y,r,i,k)=>glob(x,y,R*(.12+.27*r1(i+sd))*(1-k*.4),t,i));for(let i=0;i<6;i++){const p=q(h,260+i*70,700);if(p>0&&p<1)puff(bx+(r1(i+sd)-.5)*R*4,gy-p*R*3.6,R*(.5+.35*r1(i*3)),p,R_TXS,i*3+sd,{nz:N8});}if(h<140)bloom(bx,by,R*4.2,'#b04cf0',.9*(1-h/140));}
 },[[430,shk],[570,shk],[tH,shk],[tH+110,shk]]);
 return wait(612);};
//# venomblast
/* 맹독 파동: 독 물결이 땅을 타고 솟구치며 달려가 → 독 수정이 땅을 뚫고 솟아요 */
const K_TCR=['#2a0a4a','#7a1fc0','#c040f0','#ff9af0','#ffffff'].map(C),R_VNM=ramp(['','#24083e','#5a129a','#a020d8','#e04cf0','#ff9ae8','#ffe6fb'],[12,56,106,158,206,240]);
/* 물줄기 한 가닥: 꼬리는 가늘고 몸통은 굵고 머리는 뾰족. f(v)=[x,y] */
function strm(f,u0,u1,w,cs,n){if(u1-u0<.02)return;n=n||22;const Q=[],m=cs.length;let len=0;for(let i=0;i<=n;i++){const v=i/n,p=f(lerp(u0,u1,v));if(i)len+=hypot(p[0]-Q[i-1][0],p[1]-Q[i-1][1]);Q.push([p[0],p[1],pow(v,.6)*min(1,(1-v)*4.4)]);}w=min(w,len*.17);for(const p of Q)p[2]*=w;for(let l=0;l<m;l++){const g=1-l/(m-.2),o=l?0:1.2;for(let i=1;i<=n;i++){const a=Q[i-1],b=Q[i];if(l&&a[2]*g<.4&&b[2]*g<.4)continue;tap(a[0],a[1],b[0],b[1],a[2]*g+(i>1?o:.3),b[2]*g+(i<n?o:.2),cs[l]);}}}
FX.venomblast=c=>{const m=mk(c),{ax,ay,bx,by,R,sd,ux,uy,L}=m,tH=947,gy=by+R*1.1,TC=['#ffe6fb','#ff9ae8','#e04cf0','#a020d8','#7a1fc0','#5a129a','#3a0c6a','#24083e'].map(C),CR=[[-2.2,-.6,2.1,.4,0],[2.2,.6,2.2,.4,40],[-1.2,-.3,3.1,.52,70],[1.3,.34,2.9,.52,100],[.05,.02,3.9,.62,130]];
 play(tH+1450,t=>{const h=t-tH;dim(t,'#1c0430',.48,0,tH+820,m);
  if(t<700){const k=q(t,0,420),f=1-q(t,560,140);pool(ax,ay+R*1.1,R*2.1,R*.62,eo(k)*f,t,sd,0);ball(ax,ay-R*.3,R*1.25*bk(k)*f,R_VNM,{spin:t*.16,tw:4,flow:t*.05,amp:90});for(let i=0;i<7;i++){const o=(i-3)/3;flame(ax+o*R*1.7,ay+R*(1.25-.12*(1-o*o)),R*.42,R*(1.9-.8*abs(o)+.7*r1(i))*k*f,t+i*130,R_VNM,{sd:i,sp:.09});}for(let i=0;i<5;i++){const p=((t*.0019+r1(i+sd))%1);if(p<.9)glob(ax+(r1(i*3+sd)-.5)*R*3.4,ay+R*1.1-p*R*3.4,R*(.14+.16*r1(i))*(1-p*.4)*f,t,i);}gather(ax,ay,R*3.4,24,q(t,20,500),[K_TCR[3],K_TCR[2],K_TCR[1]],sd);}
  // 독 물결이 땅을 타고 솟구치며 달려가요
  if(t>500&&h<420){const N=7,L=[];for(let i=0;i<N;i++){const T0=505+i*58,k=q(t,T0,460);if(k<=0||k>=1)continue;const v=(i+.7)/(N+.2),g=.75+.5*v,sx=(i%2?1:-1)*R*(1.15+.35*r1(i+sd))*min(1,(1-v)*2.2),x=lerp(ax,bx,v)-uy*sx,y=lerp(ay+R*1.1,gy,v)+ux*sx*.5;L.push([y,()=>{pool(x,y,R*1.7*g*eo(min(1,k*3)),R*.52*g*eo(min(1,k*3)),1,t,sd+i,q(k,.55,.45));splash(x,y,R*1.5*g,R*3*g,k,sd+i*7,{cols:TC});if(k<.35)hal(x,y-R,R*2.6*g,'#e04cf0',.6*(1-k/.35));sparks(x,y-R*.6,7,t-T0,{sd:sd+i*13,sp:R*13,life:420,g:R*26,a0:-PI/2,aw:1.7,w:1.7,cols:[K_TCR[3],K_TCR[2],K_TCR[1]]});if(i%2)bits(x,y-R*.4,2,t-T0,{sd:sd+i*13,sp:R*11,g:R*26,life:440,a0:-PI/2,aw:1.7},(X,Y,r,z,kk)=>glob(X,Y,R*(.1+.14*r1(z+i))*(1-kk*.4),t,z));}]);}L.sort((a,b)=>a[0]-b[0]);for(const l of L)l[1]();}
  if(h>=0){if(h<100)P.fill('#ffb0f4',.5*(1-h/100));if(h<220)boom(bx,by,R*3.6*(.6+.4*eo5(q(h,0,120))),14,sd,K_TCR,{lo:.42,ho:q(h,60,150)});const er=q(h,980,440);pool(bx,gy,R*3.2,R*1,eo3(q(h,0,240)),t,sd,er);splash(bx,gy,R*3.1,R*4.2,q(h,0,700),sd,{cols:TC});
   for(const g of CR){const k=q(h,g[4]+30,170),o=q(h,920,240);if(k>0&&o<1)crys(bx+g[0]*R,gy+(abs(g[0])<1?R*.25:0),g[3]*R*(1-o),g[2]*R*(1-o),g[1],K_TCR,bk(k),g[4]+3);}
   wring(bx,gy,R*(1+4.6*eo(q(h,0,500))),R*.42*(1-q(h,0,500))+.4,R_VNM,{sy:.36,er:q(h,160,340)});bits(bx,by,thin()?10:18,h,{sd,sp:R*13,g:R*22,life:900,dr:1.1,a0:-PI/2,aw:4},(x,y,r,i,k)=>i%2?chip(x,y,r,R*(.14+.22*r1(i))*(1-k*.4),K_TCR):glob(x,y,R*(.12+.25*r1(i+sd))*(1-k*.4),t,i));
   for(let i=0;i<7;i++){const p=q(h,260+i*80,800);if(p>0&&p<1)puff(bx+(r1(i+sd)-.5)*R*5,gy-p*R*4,R*(.5+.4*r1(i*3)),p,R_TXS,i*3+sd,{nz:N8});}if(h<160)bloom(bx,by,R*4.6,'#ff70e8',1-h/160);}
 },[[tH,shk],[tH+110,shk],[tH+230,shk]]);
 return wait(938);};
//# 사슬그림
const K_BLD=['#1a1430','#3a4f9a','#7aa8f0','#d0ecff','#ffffff','#b8862a','#ffe08a'].map(C);
const LKA=mkS(['..kkkkkkk..','.kllllllmk.','klmkkkkklmk','kmk.....kmk','kmmkkkkkmdk','.kmdddddmk.','..kkkkkkk..'],{k:'#1c0a34',l:'#f0c0ff',m:'#b04cf0',d:'#6a1fb0'}),LKB=mkS(['.kkkkkkk.','klllmmmdk','.kkkkkkk.'],{k:'#1c0a34',l:'#f0c0ff',m:'#b04cf0',d:'#6a1fb0'});
/* 사슬: 점들을 따라 납작한 고리와 옆으로 선 고리를 번갈아 놓아요. sl 흘러가는 양 */
function chain(P0,s,sl){if(!(s>.02))return;let ac=0,nx=((sl||0)%(12*s)+12*s)%(12*s),i=floor((sl||0)/(12*s));const st=6*s;let k=0;for(let j=1;j<P0.length;j++){const a=P0[j-1],b=P0[j],l=hypot(b[0]-a[0],b[1]-a[1]);while(nx<=ac+l&&l>0){const u=(nx-ac)/l,x=lerp(a[0],b[0],u),y=lerp(a[1],b[1],u),r=atan2(b[1]-a[1],b[0]-a[0]);spr(k&1?LKB:LKA,x,y,{rot:r,sc:s});k++;nx+=st;}ac+=l;}}
/* 칼: 자루 (x,y)에서 a 방향으로 길이 L. cs=[테두리,어두운 날,밝은 날,빛,흰빛,코등이,코등이빛] */
function sword(x,y,a,L,w,cs,o){o=o||{};const c=cos(a),s=sin(a),p=(u,v)=>[x+c*u-s*v,y+s*u+c*v],h=o.hilt==null?.2:o.hilt,B=L*h*.35;poly([p(B,-w-1),p(L*.9,-w*.82-1),p(L+2,0),p(L*.9,w*.82+1),p(B,w+1)],cs[0]);poly([p(B,-w),p(L*.9,-w*.8),p(L,0),p(B,0)],cs[2]);poly([p(B,0),p(L,0),p(L*.9,w*.8),p(B,w)],cs[1]);poly([p(B,-w*.62),p(L*.86,-w*.5),p(L*.96,-w*.08),p(B,-w*.16)],cs[3]);const A=p(B,-w*.84),E=p(L*.88,-w*.68);ln(A[0],A[1],E[0],E[1],cs[4]);
 if(h>0){const g=w*2.3;poly([p(B-w*.7-1,-g-1),p(B+w*.35+1,-g-1),p(B+w*.35+1,g+1),p(B-w*.7-1,g+1)],cs[0]);poly([p(B-w*.7,-g),p(B+w*.35,-g),p(B+w*.35,g),p(B-w*.7,g)],cs[5]);const q0=p(B-w*.2,-g*.9),q1=p(B-w*.2,g*.9);ln(q0[0],q0[1],q1[0],q1[1],cs[6]);const e0=p(B-w*.7,0),e1=p(B-L*h*.75,0);tap(e0[0],e0[1],e1[0],e1[1],w*.62+1,w*.62+1,cs[0]);tap(e0[0],e0[1],e1[0],e1[1],w*.5,w*.5,cs[1]);disc(e1[0],e1[1],w*.9+1,cs[0]);disc(e1[0],e1[1],w*.9,cs[5]);disc(e1[0]-w*.2,e1[1]-w*.2,w*.4,cs[6]);}}
//# pecharunt
/* 악의 사슬: 독 사슬이 날아가 상대를 칭칭 감고 → 조여서 부수며 독이 터져요 */
FX.pecharunt=c=>{const m=mk(c),{ax,ay,bx,by,R,sd,ux,uy,L}=m,tH=900,gy=by+R*1.1,S0=R/15,TC=['#fbe0ff','#e8a8ff','#c46cf4','#9034d8','#6a1fb0','#4a1684','#2e0f5c','#1c0a34'].map(C);
 const wrap=(k,sq,t,fr)=>{for(let i=0;i<3;i++){const a0=t*.004+i*2.1,rx=R*(2.5-.4*abs(i-1))*sq,ry=R*.7*sq,y=by+(i-1)*R*1.15*sq,P0=[];const n=22;for(let j=0;j<=n*k;j++){const a=(fr?0:PI)+j/n*PI;P0.push([bx+cos(a)*rx,y+sin(a)*ry+cos(a)*R*.4*(i-1)]);}if(P0.length>2)chain(P0,S0,(t*.02+i*9)*(fr?1:-1));}};
 play(tH+1250,t=>{const h=t-tH;dim(t,'#140326',.5,0,tH+820,m);
  if(t<600){const k=q(t,0,340),f=1-q(t,500,100);pool(ax,ay+R*1.05,R*2.1,R*.62,eo(k)*f,t,sd,0);for(const fr of[false,true]){for(let i=0;i<2;i++){const P0=[];for(let j=0;j<=22*k;j++){const a=(fr?0:PI)+j/22*PI;P0.push([ax+cos(a)*R*(2.1+.2*i),ay+(i-.5)*R*1.3+sin(a)*R*.62]);}if(P0.length>2&&f>.2)chain(P0,S0*.9,(t*.05+i*7)*(fr?1:-1));}if(!fr)ball(ax,ay,R*1.1*k*f,R_TOX,{spin:t*.16,tw:4,amp:90});}gather(ax,ay,R*3.2,20,q(t,0,480),[K_TOX[3],K_TOX[2]],sd);}
  // 사슬 세 줄이 날아가요
  if(t>540&&t<tH+60){const u=eo(q(t,540,240));for(let i=0;i<3;i++){const P0=[],sg=(i-1)*R*2.6;for(let j=0;j<=26;j++){const p=j/26*u;P0.push([lerp(ax,bx,p)-uy*sin(p*PI)*sg+sin(p*12-t*.03+i)*R*.3*(1-p),lerp(ay,by,p)+ux*sin(p*PI)*sg]);}chain(P0,S0,t*.1);const e=P0[26];ball(e[0],e[1],R*.55,R_TOX,{spin:t*.2,tw:3});}}
  if(t>760&&h<330){const k=q(t,760,130),sq=h<0?1:1-.24*bk(q(h,0,110));wrap(k,sq,t,false);if(h>=0)ball(bx,by,R*1.3*(1+.08*sin(h*.09)),R_TOX,{spin:h*.2,tw:3,amp:80});wrap(k,sq,t,true);if(h>0&&h<250&&(h%60)<30)sparks(bx,by,8,h%60,{sd:floor(h/60)*9,sp:R*12,life:90,g:0,cols:[WHT,K_TOX[3]]});}
  if(h>=0){if(h<90)P.fill('#e0b0ff',.42*(1-h/90));wring(bx,by,R*(1.4+2.8*eo(q(h,0,300))),R*.3*(1-q(h,0,300))+.3,R_TOX,{er:q(h,120,180)});
   const z=h-330;if(z>=0){if(z<220)boom(bx,by,R*3.8*(.6+.4*eo5(q(z,0,110))),15,sd,K_TOX,{lo:.42,ho:q(z,60,150)});splash(bx,gy,R*3,R*4.4,q(z,0,700),sd,{cols:TC});pool(bx,gy,R*3,R*.95,eo3(q(z,0,240)),t,sd,q(z,640,280));wring(bx,by,R*(1+4.8*eo(q(z,0,500))),R*.46*(1-q(z,0,500))+.4,R_TOX,{er:q(z,150,340),wb:.9});bits(bx,by,thin()?12:20,z,{sd,sp:R*16,g:R*22,life:900,dr:1.2},(x,y,r,i,k)=>i%3?spr(i&1?LKA:LKB,x,y,{rot:r,sc:S0}):glob(x,y,R*.24*(1-k*.4),t,i));for(let i=0;i<6;i++){const p=q(z,120+i*60,720);if(p>0&&p<1)puff(bx+(r1(i+sd)-.5)*R*5,gy-p*R*4,R*(.5+.4*r1(i*3)),p,R_TXS,i*3+sd,{nz:N8});}if(z<140)bloom(bx,by,R*4.4,'#b04cf0',1-z/140);}}
 },[[tH,shk],[tH+110,shk],[tH+330,shk],[tH+440,shk]]);
 return wait(1477);};
//# okidogi
/* 독의 주먹: 사슬 감긴 거대한 독 주먹 한 방 */
const FISP=reS(FIST,(()=>{const M=new Map([['#4a0f0a','#1c0a34'],['#a62c12','#4a1684'],['#e8601c','#7a28c4'],['#ffa63a','#b45cf0'],['#fff0a8','#f0ccff']].map(([a,b])=>[C(a),C(b)]));return v=>M.get(v)||v;})());
FX.okidogi=c=>{const m=mk(c),{ax,ay,bx,by,R,sd,ux,uy,ang}=m,tH=825,ro=ang+PI/2,gy=by+R*1.1,S0=R/11.5,TC=['#fbe0ff','#e8a8ff','#c46cf4','#9034d8','#6a1fb0','#4a1684','#2e0f5c','#1c0a34'].map(C);
 const fist=(x,y,s)=>{spr(FISP,x,y,{rot:ro,sc:s});const w=s*6,P0=[];for(let j=0;j<=8;j++){const a=j/8*PI,u=cos(a)*w*1.05,v=s*7.4+sin(a)*w*.36;P0.push([x+u*cos(ro)-v*sin(ro),y+u*sin(ro)+v*cos(ro)]);}chain(P0,s*.6,0);};
 play(tH+1250,t=>{const h=t-tH;dim(t,'#140326',.5,0,tH+800,m);
  if(t<570){const k=bk(q(t,40,280)),f=1-q(t,520,50);if(f>0){for(let i=0;i<7;i++){const o=(i-3)/3;flame(ax+o*R*1.6,ay+R*1.3-abs(o)*2,R*.42,R*(2.2+.9*r1(i)-.8*abs(o))*k*f,t+i*130,R_TOX,{sd:i,sp:.11});}hal(ax,ay-R,R*3.6,'#a63fe0',.6*k*f);fist(ax,ay-R*(.6+.5*eo(q(t,300,220))),S0*1.05*k);gather(ax,ay-R*.6,R*3.4,24,q(t,60,460),[K_TOX[3],K_TOX[2],K_TOX[1]],sd);}}
  if(t>500&&t<tH+100)focus(bx,by,R*(2.8-.6*q(t,500,300)),t*.006,20,sd,K_TOX[3],.34);
  {const u=q(t,560,tH-560);if(u>0&&h<170){const e=ei3(u),X=lerp(ax,bx-ux*R*.4,e),Y=lerp(ay-R,by-uy*R*.4,e),S1=S0*(1.1+1.35*e);if(h<0){beam(lerp(ax,X,.2),lerp(ay,Y,.2),X,Y,R*1.4*u+1,R_TOX,{t,sp:.4,tl:.95,amp:110});for(let j=3;j>0;j--)spr(FISP,X-ux*R*1.1*j*u,Y-uy*R*1.1*j*u,{rot:ro,sc:S1*(1-.07*j),tint:K_TOX[2],a:.42-.1*j});}
    if(h>=0)boom(bx,by,R*4*(.7+.3*eo5(q(h,0,120))),16,sd+3,K_TOX,{lo:.42,ro:9});fist(X,Y,S1);}}
  if(h>=0){pop(t,tH,'#ecc8ff',.6,100);if(h>=170&&h<400)boom(bx,by,R*4.1,16,sd+3,K_TOX,{lo:.42,ro:9,ho:q(h,170,230)});crack(bx,gy,R*3.6,eo3(q(h,10,200)),sd,h>640?[K_TOX[0]]:[K_TOX[0],K_TOX[1],K_TOX[3]],{n:8,w:1.9});
   const z=h-75;if(z>0){splash(bx,gy,R*3.3,R*4.6,q(z,0,740),sd,{cols:TC});pool(bx,gy,R*3.1,R*.95,eo3(q(z,0,260)),t,sd,q(z,860,300));}
   wring(bx,gy,R*(1+5*eo(q(h,0,520))),R*.46*(1-q(h,0,520))+.4,R_TOX,{sy:.36,er:q(h,180,340)});bits(bx,gy-R*.4,thin()?12:20,h,{sd,sp:R*14,g:R*28,life:950,a0:-PI/2,aw:2.6,dr:.9,rx:R},(x,y,r,i,k)=>i%2?rock(x,y,R*(.18+.22*r1(i+sd))*(1-k*.3),i+sd,r,['#1c0a34','#3a1a5a','#5a3a7a','#8a68a8','#c4a4dc'].map(C)):glob(x,y,R*(.14+.22*r1(i))*(1-k*.4),t,i));
   for(let i=0;i<6;i++){const p=q(h,300+i*70,700);if(p>0&&p<1)puff(bx+(r1(i+sd)-.5)*R*5,gy-p*R*4,R*(.5+.4*r1(i*3)),p,R_TXS,i*3+sd,{nz:N8});}if(h<150)bloom(bx,by,R*4.8,'#c060ff',1-h/150);}
 },[[tH,shk],[tH+75,shk],[tH+200,shk],[tH,()=>lift(c.toEl,18,520)]]);
 return wait(1488);};
//# munkidori
/* 정신 독: 일그러진 염력 물결이 파고들어 → 독 해골 연기가 피어올라요 */
const SKU=mkS([
'.....kkkkkkk.....',
'...kkllllllmkk...',
'..kllllllllmmmk..',
'.klllllllllmmmmk.',
'.kllllllllllmmmk.',
'kllkkkllllkkkmmdk',
'klkkkkkllkkkkkmdk',
'klkkhkkllkkhkkmdk',
'klkkkkkllkkkkkmdk',
'kllkkkllkllkkkmdk',
'.klllllkkkllmmdk.',
'..kkllllllmmdkk..',
'...klllllmmmdk...',
'...klklmkmkmdk...',
'...klklmkmkmdk...',
'....kkkkkkkkk....'],{k:'#24083e',l:'#f6dcff',m:'#d08cf4',d:'#8a3cc8',h:'#8dffb0'});
FX.munkidori=c=>{const m=mk(c),{ax,ay,bx,by,R,sd,ux,uy}=m,tH=904,gy=by+R*1.05,R_MKD=ramp(['','#1c0a34','#4a1684','#8a2fd0','#46c878','#b0ffc4','#ffffff'],[14,56,104,156,204,240]);
 const wob=(x,y,r,w,n,ph,am,rp,er)=>{if(r<2)return;for(let a=0;a<256;a++){const z=sin(a/256*TAU*n+ph)*am+sin(a/256*TAU*(n+3)-ph*1.3)*am*.5;LA[a]=r*(1+z)+w;LB[a]=max(0,r*(1+z)-w);}const S1=LB.slice();polar(x,y,LA,S1,rp,{nz:N8,amp:60,er});};
 play(tH+1230,t=>{const h=t-tH;dim(t,'#140a30',.5,0,tH+800,m);
  if(t<640){const k=q(t,0,360),f=1-q(t,540,100);for(let i=0;i<3;i++){const z=((t*.0019+i/3)%1);wob(ax,ay-R*.3,R*(.8+2.4*z)*k,R*.24*(1-z)*f+.2,7,t*.01+i,.13,i%2?R_MKD:R_TOX,z*.7);}ball(ax,ay-R*.3,R*1.15*bk(k)*f,R_MKD,{spin:t*.18,tw:5,flow:t*.05,amp:95});gather(ax,ay-R*.3,R*3.2,22,q(t,40,480),['#b0ffc4','#c46cf4','#8a2fd0'].map(C),sd,{tw:3});}
  for(let i=0;i<5;i++){const k=q(t,550+i*36,330);if(k<=0||k>=1)continue;const e=k*k*.4+k*.6;wob(lerp(ax,bx,e),lerp(ay-R*.3,by,e),R*(.6+1.5*e),R*.26*(1-.3*e),6,t*.014+i*1.3,.16,i%2?R_MKD:R_TOX,.05);}
  if(h>=0){if(h<100)P.fill('#c8a0ff',.45*(1-h/100));
   for(let i=0;i<4;i++){const z=q(h,i*110,640);if(z>0&&z<1)wob(bx,by,R*(1+4*eo(z)),R*.42*(1-z)+.4,8,h*.012+i*2,.11,i%2?R_TOX:R_MKD,q(z,.4,.6));}
   if(h<230)boom(bx,by,R*3.4*(.6+.4*eo5(q(h,0,110))),13,sd,['#1c0a34','#6a1fb0','#46c878','#d0ffd8','#ffffff'].map(C),{lo:.42,ho:q(h,60,160)});
   const u=q(h,60,900);if(u>0&&u<1){const s=R/15*(1.5+1.7*eo3(u)),Y=by-R*.4-R*2.1*eo(u);for(let i=0;i<7;i++){const a=PI*.12+i/6*PI*.76;puff(bx+cos(a)*s*7.5+sin(t*.006+i)*2,Y+s*6+sin(a)*s*4,s*4.2,.12+u*.86,R_TXS,i*3+sd,{nz:N8});}spr(SKU,bx,Y+sin(t*.01)*1.5,{sc:s,er:q(u,.62,.38),a:.94,rot:sin(t*.007)*.08});hal(bx,Y,R*3.8,'#a63fe0',.6*(1-u));}
   splash(bx,gy,R*2.4,R*2.6,q(h,0,560),sd,{cols:['#fbe0ff','#b0ffc4','#46c878','#8a2fd0','#6a1fb0','#4a1684','#2e0f5c','#1c0a34'].map(C)});bits(bx,by,thin()?10:16,h,{sd,sp:R*12,g:R*16,life:900,dr:1.4},(x,y,r,i,k)=>glob(x,y,R*(.12+.22*r1(i+sd))*(1-k*.4),t,i));if(h<150)bloom(bx,by,R*4.4,'#9a6cff',.9*(1-h/150));}
 },[[tH,shk],[tH+110,shk],[tH,()=>lift(c.toEl,10,560)]]);
 return wait(1480);};
//# fezandipiti
/* 독깃털: 깃털을 공작처럼 활짝 펼쳤다가 → 화살처럼 쏟아부어요 */
const R_FZS=ramp(['#3a1050','#7a2c96','#c050c8','#f088d0','#ffc4e8','#fff0fa']),K_FEZ=['#1c0a24','#4a1a5a','#a83cc0','#ff8ad0','#ffe0f4'].map(C),FEZ=reS(FEA,v=>v===C('#3a5a8a')?K_FEZ[0]:v===C('#9cc4ee')?C('#5a2a78'):v===C('#d8ecff')?C('#c050d0'):C('#ff9ad8'));
/* 공작 깃 하나: 가운데서 바깥으로 뻗는 뾰족한 깃 + 깃 끝의 눈 무늬 */
function plume(x,y,a,r0,r1,w,cs,eye){if(r1-r0<2)return;const c=cos(a),s=sin(a),n=8;for(let l=0;l<3;l++){const A=[],B=[],o=l?0:1.1,g=[1,.7,.16][l];for(let i=0;i<=n;i++){const v=i/n,r=lerp(r0,r1+o,v),k=w*g*pow(sin(PI*pow(v,1.5)),.8)+(i===n||!i?0:o);A.push([x+c*r-s*k,y+s*r+c*k]);B.push([x+c*r+s*k,y+s*r-c*k]);}poly(A.concat(B.reverse()),cs[l]);}if(eye){const r=lerp(r0,r1,.7);disc(x+c*r,y+s*r,w*.46,cs[3]);disc(x+c*r,y+s*r,w*.24,C('#5a1a8a'));}}
FX.fezandipiti=c=>{const m=mk(c),{ax,ay,bx,by,R,sd,ux,uy,ang,v}=m,tH=900,gy=by+R*1.05,N=thin()?12:18,PF=[K_FEZ[0],K_FEZ[2],K_FEZ[4],K_FEZ[4]];
 play(tH+1200,t=>{const h=t-tH;dim(t,'#1a0628',.5,0,tH+760,m);
  if(t<700){const op=bk(q(t,20,360)),f=1-q(t,560,140);if(f>0){hal(ax,ay-R*.6,R*4.4,'#d050c0',.6*f*min(1,op));for(const s of[-1,1])wing(ax-s*R*.15,ay+R*.9,R*3.5*(.4+.6*f),s,min(1.05,op)*(.75+.25*f),K_FEZ,t);for(let i=0;i<9;i++){const a=-PI/2+(i-4)*.3*op;disc(ax+cos(a)*R*2.7*op,ay+R*.9+sin(a)*R*2.7*op,R*.22*f+.5,K_FEZ[4]);disc(ax+cos(a)*R*2.7*op,ay+R*.9+sin(a)*R*2.7*op,R*.12*f,C('#e0409a'));}gather(ax,ay,R*3.2,18,q(t,60,460),[K_FEZ[4],K_FEZ[3],K_FEZ[2]],sd);}}
  // 깃털 화살
  for(let i=0;i<N;i++){const T0=500+((i*7)%N)*15,k=q(t,T0,290);if(k<=0)continue;const sp=(i/(N-1)-.5)*2,sx=ax+sp*R*3.1,sy=ay-v*R*(-.4)-(1-sp*sp)*R*1.5,tx=bx+(r1(i+sd)-.5)*R*2.4,ty=by+(r1(i*3+sd)-.5)*R*2.2,e=ei(k)*.6+k*.4,cx=lerp(sx,tx,.4)+sp*R*2.2,cy=lerp(sy,ty,.4),B=p=>[(1-p)*(1-p)*sx+2*p*(1-p)*cx+p*p*tx,(1-p)*(1-p)*sy+2*p*(1-p)*cy+p*p*ty];if(k<1){const p=B(e),p0=B(max(0,e-.06)),a=atan2(p[1]-p0[1],p[0]-p0[0]),Q=[0,1,2,3,4].map(j=>B(max(0,e-.085*j)));for(let l=0;l<3;l++)for(let j=1;j<5;j++){const w=R*[.34,.22,.09][l],o=l?.2:.9;tap(Q[j-1][0],Q[j-1][1],Q[j][0],Q[j][1],w*(1-(j-1)/4)+o,w*(1-j/4)+o*.4,K_FEZ[l?l+1:1]);}plume(p[0],p[1],a,-R*1.05,R*1.05,R*.36,PF,1);}else{const z=t-T0-290;if(z<520&&h<120){const a=atan2(ty-cy,tx-cx)+sin(z*.06)*.15*(1-z/520);plume(tx,ty,a,-R*1.5,R*.5,R*.36,PF,0);if(z<150)boom(tx,ty,R*.9*(1-z/240),7,i*7,K_TOX,{lo:.35,ho:z/170});}}}
  if(h>=0){if(h<90)P.fill('#ffc0ec',.45*(1-h/90));
   // 맞은 자리에 공작 깃이 활짝 피었다가 흩어져요
   {const op=bk(q(h,40,280)),f=1-q(h,400,240);if(op>0&&f>0){hal(bx,by,R*5.4,'#d050c0',.6*f*min(1,op));for(let r=0;r<3;r++){const n2=[13,11,7][r],r1_=R*[4.5,3.3,2][r]*op*(1+(1-f)*.25),w=t*[.0007,-.0009,.0012][r]+r*.3;for(let i=0;i<n2;i++)plume(bx,by,i/n2*TAU+w,R*.3+(1-f)*r1_*.6,r1_,R*[.6,.5,.36][r]*(.3+.7*f),[[K_FEZ[0],K_FEZ[1],K_FEZ[2],K_FEZ[3]],[K_FEZ[0],K_FEZ[2],K_FEZ[3],K_FEZ[4]],[K_FEZ[1],K_FEZ[3],K_FEZ[4],WHT]][r],r<2);}}}
   if(h<230)boom(bx,by,R*3.7*(.6+.4*eo5(q(h,0,110))),16,sd,['#3a1050','#a83cc0','#ff8ad0','#ffe0f4','#ffffff'].map(C),{lo:.4,ho:q(h,60,160)});
   wring(bx,by,R*(1+4.6*eo(q(h,0,480))),R*.42*(1-q(h,0,480))+.4,R_VNM,{er:q(h,140,330),wb:.9});sparks(bx,by,26,h,{sd,sp:R*17,life:620,g:R*5,dr:2.4,w:1.6,ln:60,cols:[K_FEZ[4],K_FEZ[3],K_FEZ[2]]});for(let i=0;i<(thin()?10:18);i++){const p=q(h,380+i*10,760);if(p>0&&p<1){const a=(i+.5*r1(i+sd))/18*TAU,d=R*(3+2.4*eo3(min(1,p*1.8)));spr(i%3?FEZ:FEA,bx+cos(a)*d+sin(p*9+i)*R*.5,by+sin(a)*d*.8+p*p*R*3.4,{rot:sin(p*8+i)*1.1,sc:R/11,fx:sin(p*11+i)<0,a:min(1,min(p*6,(1-p)*3))});}}
   for(let i=0;i<7;i++){const p=q(h,60+i*55,760);if(p>0&&p<1)puff(bx+(r1(i+sd)-.5)*R*5,gy-p*R*3.8,R*(.55+.45*r1(i*3)),p,R_FZS,i*3+sd,{nz:N8});}if(h<150)bloom(bx,by,R*4.6,'#ff70d0',1-h/150);}
 },[[tH,shk],[tH+110,shk]]);
 return wait(1477);};
//# 덩굴그림
const K_VIN=['#0c1a10','#1f4a24','#3f8a34','#8cc84a','#e2ff9a'].map(C),K_DVN=['#120a1c','#2f3a30','#4f7034','#8fa64a','#dcdc8a'].map(C);
const LEF=mkS(['...k...','..klk..','.kllmk.','kllmmdk','kllmmdk','kllmddk','.klmdk.','..kdk..','...k...'],{k:'#0c3b22',l:'#b4f06a',m:'#4cc044',d:'#1f8a38'}),LED=reS(LEF,v=>v===C('#0c3b22')?C('#140c1e'):v===C('#b4f06a')?C('#9a9a50'):v===C('#4cc044')?C('#4c5a34'):C('#2e3630'));
/* 가시덩굴: a 방향으로 휘감기며 자라요. k 자란 정도 · cu 휘는 정도 */
function vine(x,y,a,L,w,k,sd,cs,o){o=o||{};if(k<=0)return;const n=max(6,ceil(L/3)),st=L/n,m=ceil(n*min(1,k)),P0=[[x,y]];let b=a;for(let i=1;i<=m;i++){b+=(o.cu||0)+(r1(sd+i)-.5)*.42+(o.cl||0)*(i/n)*(i/n);x+=cos(b)*st;y+=sin(b)*st*(o.sy||1);P0.push([x,y,b]);}
 w=min(w,m*st*.17+.3);const wd=i=>w*(1-.82*i/n)*min(1,(m-i)/5+.1);for(let i=3;i<m;i+=4){const p=P0[i],s=i%8<4?1:-1,W0=wd(i),t=p[2]+s*1.25,q0=[p[0]+cos(t)*(W0+w*.9),p[1]+sin(t)*(W0+w*.9)];tap(p[0],p[1],q0[0],q0[1],w*.34+.8,.5,cs[0]);tap(p[0],p[1],q0[0],q0[1],w*.2,.3,cs[3]);}
 for(let l=0;l<3;l++)for(let i=1;i<=m;i++){const g=l===0?1.2:0,f=l===2?.42:1,A=wd(i-1)*f+g,B=wd(i)*f+g,o2=l===2?-w*.24:0;tap(P0[i-1][0]+o2,P0[i-1][1]+o2,P0[i][0]+o2,P0[i][1]+o2,A,B,cs[[0,1,2][l]]);}if(o.leaf)for(let i=5;i<m;i+=6){const p=P0[i],s=i%12<6?1:-1;spr(o.leaf,p[0]+cos(p[2]+s*1.3)*w*1.6,p[1]+sin(p[2]+s*1.3)*w*1.6,{rot:p[2]+s*1.3+PI/2,sc:o.ls||1});}return P0[m];}
//# ruinwo
/* 재앙의 덩굴: 저주받은 목간이 떠오르고 → 검은 가시덩굴이 땅을 달려가 상대를 휘감아 조여요 */
const TBL=mkS(['kkkkkkk','kllllmk','klrrlmk','klllrmk','klrrlmk','kllllmk','klrlrmk','kllrlmk','klrrlmk','kllllmk','kmmmmdk','kkkkkkk'],{k:'#1a0f14',l:'#c09a68',m:'#8a6440',d:'#5a3c28',r:'#5a0f3a'});
FX.ruinwo=c=>{const m=mk(c),{ax,ay,bx,by,R,sd,ux,uy,L}=m,tH=910,gy=by+R*1.15,AG=[[-2.3,.1,-1.7,.05],[2.3,.15,-1.44,-.05],[-1.7,.3,-1.9,.1],[1.7,.35,-1.24,-.1],[-1,.6,-2.1,.13],[1.05,.6,-1.04,-.13],[-.3,.8,-1.3,.09],[.4,.8,-1.84,-.09]];
 play(tH+1230,t=>{const h=t-tH;dim(t,'#0c0a18',.55,0,tH+800,m);
  if(t<660){const k=q(t,0,320),f=1-q(t,560,100);pool(ax,ay+R*1.1,R*2,R*.6,eo(k)*f,t,sd,0);for(let i=0;i<5;i++){const a=t*.0035+i/5*TAU,y=ay-R*.5+sin(a)*R*.7;if(sin(a)<0)spr(TBL,ax+cos(a)*R*2.2*k,y-R*.5*k,{sc:R/13*k*f,rot:sin(t*.006+i)*.2});}for(let i=0;i<5;i++)vine(ax+(i-2)*R*.5,ay+R*1.1,-PI/2+(i-2)*.32,R*2.3,R*.2,eo(q(t,60+i*40,360))*f,sd+i*20,K_DVN,{cu:(i-2)*.05,leaf:LED});for(let i=0;i<5;i++){const a=t*.0035+i/5*TAU,y=ay-R*.5+sin(a)*R*.7;if(sin(a)>=0)spr(TBL,ax+cos(a)*R*2.2*k,y-R*.5*k,{sc:R/13*k*f,rot:sin(t*.006+i)*.2});}gather(ax,ay,R*3,18,q(t,40,460),['#c8c87a','#74863c','#8a3cc8'].map(C),sd);}
  // 땅을 달리는 덩굴
  {const n=9;for(let i=0;i<n;i++){const T0=520+i*38,k=q(t,T0,120),f=q(t,T0+260,180);if(k<=0||f>=1)continue;const p=(i+.6)/n,x=lerp(ax,bx,p)+(i%2?1:-1)*R*.55,y=lerp(ay+R,gy,p),s=(1-f);for(const d of[-1,1])vine(x,y,-PI/2+d*.6,R*(1.5+.5*r1(i)),R*.24*s+.4,bk(k)*s,sd+i*13+d,K_DVN,{cu:d*.16});foam(x,y,R*.8,R*.25,q(t,T0,380),4,R*.34,R_DST,i+sd);}}
  if(h>-40){const g=q(h,-40,330),f=q(h,860,330),sq=1-.12*hump(q(h,260,240));pool(bx,gy,R*3,R*.9,eo3(q(h,0,260)),t,sd,f);
   if(f<1)AG.forEach((a,i)=>{vine(bx+a[0]*R*sq,gy+a[1]*R*.5,a[2],R*(5.6-.5*(i%4)),R*(.25-.01*i)*(1-f)+.4,bk(q(h,-40+i*18,300))*(1-f*.5),sd+i*31,K_DVN,{cu:a[3]*.7,cl:a[3]*3.4,leaf:LED,ls:R/14});});
   if(h>=0){if(h<90)P.fill('#b8d080',.35*(1-h/90));if(h<220)boom(bx,by,R*3.3*(.6+.4*eo5(q(h,0,110))),13,sd,['#140c1e','#4c5a34','#9a9a50','#e8e8a0','#ffffff'].map(C),{lo:.4,ho:q(h,50,160)});wring(bx,gy,R*(1+4.6*eo(q(h,0,520))),R*.42*(1-q(h,0,520))+.4,R_TOX,{sy:.36,er:q(h,160,360)});
    bits(bx,by,thin()?12:22,h,{sd,sp:R*12,g:R*14,life:1000,dr:1.7,sway:R*.8},(x,y,r,i,k)=>i%4===0?spr(TBL,x,y,{rot:r,sc:R/18*(1-k*.3)}):spr(LED,x,y,{rot:r,sc:R/13,a:min(1,(1-k)*3)}));for(let i=0;i<8;i++){const p=q(h,160+i*60,760);if(p>0&&p<1)puff(bx+(r1(i+sd)-.5)*R*5.4,gy-p*R*4,R*(.45+.4*r1(i*3)),p,R_TXS,i*3+sd,{nz:N8});}if(h<140)bloom(bx,by,R*4.2,'#a0d060',.7*(1-h/140));}}
 },[[tH,shk],[tH+260,shk],[tH+380,shk]]);
 return wait(1484);};
//# ruinting
/* 재앙의 그릇: 거대한 청동 솥이 하늘에서 떨어져 땅을 뒤엎어요 */
const DNG=mkS([
'.kkk..............kkk.',
'khllk............kllmk',
'kh.lk............kl.mk',
'khllkkkkkkkkkkkkkkllmk',
'.kkhhhhhllllllmmmmmkk.',
'.khhllllllllmmmmmmmdk.',
'.kkkkkkkkkkkkkkkkkkkk.',
'..khllgllllmgmmmmgdk..',
'..khlgwglllgwgmmgwdk..',
'..khllgllllmgmmmmgdk..',
'..kllllllmmmmmmmmddk..',
'..klkklkkmkkmkkmkkdk..',
'..kllklmklmmkmmkmddk..',
'...kllllmmmmmmmmddk...',
'....kkllmmmmmmddkk....',
'.....kkkkkkkkkkkk.....',
'.....khlk.klk.kmdk....',
'.....khlk.klk.kmdk....',
'.....kkkk.kkk.kkkk....'],{k:'#1c1420',h:'#ffe0a0',l:'#d0a050',m:'#96703a',d:'#5c4426',g:'#c0301c',w:'#ffb060'});
FX.ruinting=c=>{const m=mk(c),{ax,ay,bx,by,R,sd}=m,tH=909,gy=by+R*1.15,K_BRN=['#1c120c','#4a3420','#7a5a38','#b08a58','#e8cc94'].map(C),SP=[[-2.4,-.72,2.3,.44,0],[2.4,.72,2.4,.44,20],[-1.55,-.42,3.2,.52,45],[1.6,.44,3,.52,65],[-3.1,-1,1.4,.34,90],[3.1,1,1.4,.34,105]];
 play(tH+1250,t=>{const h=t-tH;dim(t,'#1a0e08',.48,0,tH+820,m);
  if(t<640){const k=q(t,0,420),f=1-q(t,560,80);crack(ax,ay+R*1.1,R*2.6*eo(k),f,sd,[K_BRN[0],K_BRN[1]],{n:7,w:1.8});for(let i=0;i<11;i++){const a=i/11*TAU+t*.002,p=q(t,i*26,420),up=ei(q(t,470,170))*R*7;if(p>0)rock(ax+cos(a)*R*(1.6+.8*r1(i)),ay+R*1.1-eo(p)*R*(1+1.6*r1(i*3))+sin(a)*R*.5-up,R*(.2+.24*r1(i*7)),i+sd,t*.004+i,K_RCK);}spr(DNG,ax,ay-R*(.9+.3*sin(t*.006))-ei(q(t,470,170))*R*8,{sc:R/15*1.25*bk(q(t,40,300)),rot:sin(t*.01)*.06});hal(ax,ay-R,R*3.4,'#ffb050',.5*k*f);gather(ax,ay-R*.6,R*3,20,q(t,60,440),['#ffe0a0','#d0a050','#c0301c'].map(C),sd);}
  const S1=R/15*3.3,u=q(t,690,tH-690);if(u>0){ellA(bx,gy,R*3*u,R*.95*u,C('#0a0608'),.5*u*(1-q(h,0,60)));if(h<0){const Y=lerp(-R*4,gy-S1*8,ei(u)*.75+u*.25);for(let i=0;i<9;i++){const x=bx+(i-4)*R*.62;tap(x,Y-S1*9,x,Y-S1*9-R*(1.5+2*r1(i+floor(t/50))),1,.3,i%2?K_BRN[4]:WHT);}spr(DNG,bx,Y,{sc:S1});}}
  if(h>=0){pop(t,tH,'#ffe8c0',.6,110);const f=q(h,760,360),sqh=h<160?1-.16*sin(q(h,0,160)*PI):1,j=h<300?sin(h*.12)*R*.1*(1-h/300):0;crack(bx,gy,R*4,eo3(q(h,0,200)),sd,h>820?K_BRN.slice(0,1):[K_BRN[0],K_BRN[1],C('#ff9a3a')],{n:9,w:2.1});
   for(const g of SP){if(abs(g[0])>2)continue;const k=q(h,g[4],150);if(k>0&&f<1)crys(bx+g[0]*R,gy-R*.15,g[3]*R*(1-f),g[2]*R*(1-f),g[1],K_RCK,bk(k),g[4]+2);}
   if(f<1)spr(DNG,bx+j,gy-S1*8*sqh+R*.25,{sc:S1*(1+(1-sqh)*.7),sy:S1*sqh,er:f});
   for(const g of SP){if(abs(g[0])<=2)continue;const k=q(h,g[4],150);if(k>0&&f<1)crys(bx+g[0]*R,gy+R*.2,g[3]*R*(1-f),g[2]*R*(1-f),g[1],K_RCK,bk(k),g[4]+2);}
   wring(bx,gy,R*(1.5+5*eo(q(h,0,520))),R*.5*(1-q(h,0,520))+.4,R_DST,{sy:.36,er:q(h,180,340)});foam(bx,gy+R*.1,R*(1.6+2.6*eo(q(h,0,600))),R*(.5+.8*eo(q(h,0,600))),q(h,0,860),thin()?10:18,R*.85,R_DST,sd);bits(bx,gy-R*.3,thin()?12:20,h,{sd,sp:R*15,g:R*30,life:950,a0:-PI/2,aw:2.6,dr:.8,rx:R*1.6},(x,y,r,i,k)=>rock(x,y,R*(.16+.28*r1(i+sd))*(1-k*.3),i+sd,r,K_RCK));if(h<140)bloom(bx,by,R*4.4,'#ffc070',.9*(1-h/140));}
 },[[300,shk],[tH,shk],[tH+90,shk],[tH+210,shk]]);
 return wait(1483);};
//# ruinchien
/* 재앙의 검: 얼음 검 두 자루가 맴돌다 좌우에서 교차해 베고 → 얼어붙은 자리가 산산조각 나요 */
FX.ruinchien=c=>{const m=mk(c),{ax,ay,bx,by,R,sd,ux,uy}=m,tH=560,gy=by+R*1.05,K_ISW=['#0e2a6a','#3a78d0','#9adcff','#e4faff','#ffffff','#2a3a6a','#8ab8ff'].map(C),Ls=R*3.4,T2=740-tH;
 play(tH+1350,t=>{const h=t-tH;dim(t,'#0a1c4a',.46,0,tH+900,m);
  if(t<460){const k=bk(q(t,20,240)),sp=ei(q(t,200,220))*9;wring(ax,ay+R,R*2.4*eo(q(t,0,320)),R*.24*(1-q(t,60,340))+.3,R_ICE,{sy:.38,flow:t*.04});for(const d of[-1,1]){const a=-PI/2+d*(.35+sp),x=ax+d*R*1.75*k,y=ay+R*.2;sword(x-cos(a)*Ls*.3,y-sin(a)*Ls*.3,a,Ls*.82*k,R*.26*k,K_ISW);}gather(ax,ay,R*3.2,24,q(t,0,380),['#ffffff','#c2f1ff','#7cc8fb'].map(C),sd);hal(ax,ay,R*3,'#8ad8ff',.5*k);}
  // 좌우에서 날아와 교차
  {const u=q(t,380,tH-380);if(u>0&&h<130){const e=ei(u);for(const d of[-1,1]){const x0=bx+d*R*6.4,y0=by-R*4.4,x1=bx-d*R*2.6,y1=by+R*2.2,p=h<0?e*.72:.72+.28*eo(q(h,0,110)),a=atan2(y1-y0,x1-x0),X=lerp(x0,x1,p),Y=lerp(y0,y1,p);if(h<0||h<110){for(let j=3;j>0;j--){const pj=max(0,p-j*.07);beam(lerp(x0,x1,pj)-cos(a)*Ls,lerp(y0,y1,pj)-sin(a)*Ls,X,Y,R*.2,R_ICE,{t,tl:.95,sp:.3});}sword(X-cos(a)*Ls*.8,Y-sin(a)*Ls*.8,a,Ls*1.05,R*.34,K_ISW);}}}}
  if(h>=0){pop(t,tH,'#eafaff',.66,110);
   // 엇갈린 베기 자국
   if(h<330){const f=1-q(h,150,180),s=R*4.4;for(const d of[-1,1])for(const[g,cc]of[[1,K_ISW[0]],[.72,K_ISW[1]],[.46,K_ISW[2]],[.22,WHT]]){const w=R*.62*g*f*(h<50?1.4:1);for(let i=0;i<14;i++){const u=i/14*2-1,v=(i+1)/14*2-1,W0=w*(1-u*u),W1=w*(1-v*v);if(W0<.4&&W1<.4)continue;tap(bx+d*u*s*.8,by-u*s*.72*-1*-1,bx+d*v*s*.8,by-v*s*.72*-1*-1,W0+.3,W1+.3,cc);}}}
   // 얼음에 갇혔다가 깨져요
   const z=h-T2;if(z<0){const k=q(h,20,130);for(const g of[[-1.7,-.6,2,.42],[1.7,.6,2,.42],[-.95,-.28,3,.56],[1,.3,2.9,.56],[.05,0,3.6,.66]])crys(bx+g[0]*R,gy+(abs(g[0])<.5?R*.2:0),g[3]*R,g[2]*R,g[1],K_ICE,bk(k),g[2]*9);}
   else{if(z<230)boom(bx,by,R*3.6*(.6+.4*eo5(q(z,0,120))),15,sd,['#2f78d8','#74c8ff','#c2f1ff','#ffffff','#ffffff'].map(C),{lo:.4,ho:q(z,60,170)});wring(bx,by,R*(1+4.8*eo(q(z,0,500))),R*.46*(1-q(z,0,500))+.4,R_ICE,{er:q(z,140,350)});foam(bx,gy,R*(1.2+2.5*eo(q(z,0,560))),R*1,q(z,0,800),14,R*.7,R_FOM,sd);bits(bx,by-R*.6,thin()?22:38,z,{sd,sp:R*15,g:R*24,life:950,dr:1.4,rx:R*1.4,ry:R*1.4,a0:-PI/2,aw:4.6},(x,y,r,i,k)=>chip(x,y,r,R*(.14+.36*r1(i+sd))*(1-k*.4),K_ICE));for(let i=0;i<14;i++){const p=q(z,60+i*30,860);if(p>0&&p<1)flk(bx+(r1(i+sd)-.5)*R*8+sin(p*6+i)*R*.4,by-R*3+p*R*3.6+(r1(i*3)-.5)*R*2.4,i%3,min(1,(1-p)*3));}if(z<140)bloom(bx,by,R*4.4,'#d8f6ff',.9*(1-z/140));}}
 },[[tH,shk],[740,shk],[850,shk]]);
 return wait(1305);};
//# 밤그림
const R_ETN=ramp(['','#16042c','#4a0a66','#9a18b4','#ec38c4','#ff9ae6','#fff0fc'],[12,56,106,158,206,240]),K_ETN=['#16042c','#7a1494','#ec38c4','#ffc0f0','#ffffff'].map(C),R_GCO=ramp(['','#c6a8ff','#efe4ff','#ffffff']),R_ECO=ramp(['','#ff9ae6','#ffe0f8','#ffffff']),R_EDK=ramp(['','#16042c','#16042c','#4a0a66']),CRV=reS(CRS,v=>v===C('#ffd9a8')?C('#b08cff'):C('#f4eaff')),K_NGT=['#160a34','#5c34b4','#b08cff','#f0e4ff','#ffffff'].map(C),K_NRK=['#0e0628','#33186e','#6a3ac8','#b08cff','#f0e4ff'].map(C),K_ERK=['#16042c','#301248','#4e2468','#7c4494','#c484d0'].map(C),R_EXK=ramp(['#16042c','#4a0a66','#9a18b4','#f05ad0','#ffb0ec','#fff0fc']);
/* 나란한 발톱 자국: (x,y) 중심, a 긋는 방향, L 길이, w 굵기, k 그어진 정도, f 남은 굵기 */
function claw(x,y,a,L,w,k,f,n,cs,cv){if(k<=0||f<=0)return;w=min(w,k*L/13);const c=cos(a),s=sin(a),m=14;for(let l=0;l<cs.length;l++){const g=[1,.74,.48,.24][l];for(let q=0;q<n;q++){const o=(q-(n-1)/2),of=o*w*2.7,Lq=L*(1-.13*abs(o)),sh=-abs(o)*L*.06;let p0=null;for(let i=0;i<=m;i++){const u=i/m*k,z=(u-.5)*2,W0=w*g*f*sin(PI*min(1,i/m*.95+.04))*(1+.25*u)+(l===0?.9:0),V=of+(1-z*z)*L*(cv||.12),U=z*Lq*.5+sh;const p=[x+c*U-s*V,y+s*U+c*V,W0];if(p0&&(W0>.45||l===0))tap(p0[0],p0[1],p[0],p[1],p0[2],W0,cs[l]);p0=p;}}}}
//# nightclaw
/* 악몽의 발톱: 어둠 속에서 거대한 발톱이 세 번 할퀴고 → 찢긴 틈으로 악몽이 새어 나와요 */
const K_NCL=['#0c0418','#5a1a9a','#c45cf0','#fbe6ff'].map(C);
FX.nightclaw=c=>{const m=mk(c),{ax,ay,bx,by,R,sd}=m,tH=1017,gy=by+R*1.1,SL=[[460,.95,.9,3],[622,2.2,.9,3],[805,.78,1.15,3],[805,2.36,1.15,3]];
 play(tH+1450,t=>{const h=t-tH;dim(t,'#05010e',.66,0,tH+1000,m);
  if(t<560){const k=q(t,0,340),f=1-q(t,440,110);for(let i=0;i<7;i++){const o=(i-3)/3;flame(ax+o*R*1.9,ay+R*1.3,R*.55,R*(2.6-1.1*abs(o)+.6*r1(i))*k*f,t+i*120,R_DRK,{sd:i,sp:.09});}hal(ax,ay-R,R*3.4,'#7a2fc8',.5*k*f);
   if(f>0&&k>.4)for(const d of[-1,1]){const ex=ax+d*R*.62,ey=ay-R*1.35,s=R*.5*(k-.4)/.6*f;poly([[ex-d*s*1.1,ey+s*.42],[ex+d*s*1.2,ey-s*.62],[ex+d*s*.7,ey+s*.5]],C('#ff4a8a'));poly([[ex-d*s*.5,ey+s*.3],[ex+d*s*.9,ey-s*.4],[ex+d*s*.6,ey+s*.3]],C('#ffd0e4'));}}
  SL.forEach((g,i)=>{const k=eo3(q(t,g[0]-30,100)),f=1-q(t,(i<2?g[0]+170:tH-10),i<2?170:260);if(k>0&&f>0){const L=R*7.4*g[2],hot=t-g[0]<70?1.45:1;claw(bx,by,g[1],L,R*.44*g[2]*hot,k,f,g[3],K_NCL,i%2?-.1:.1);}if(t>=g[0]&&t<g[0]+320&&i<3)sparks(bx,by,14,t-g[0],{sd:sd+i*37,sp:R*16,life:330,g:0,dr:3,w:1.5,ln:60,cols:[WHT,K_NCL[2],K_NCL[1]]});});
  for(const T0 of[460,622,805])if(t>=T0&&t<T0+60)P.fill('#c45cf0',.3*(1-(t-T0)/60));
  if(h>=0){if(h<120)P.fill('#e8b0ff',.55*(1-h/120));if(h<300)boom(bx,by,R*4.4*(.6+.4*eo5(q(h,0,130))),18,sd,['#0c0418','#5a1a9a','#c45cf0','#fbe6ff','#ffffff'].map(C),{lo:.38,ho:q(h,90,200)});
   // 찢긴 틈
   const op=bk(q(h,40,200))*(1-ei(q(h,820,420)));if(op>0){const H0=R*4.2,W0=R*1.15*op,jg=y=>(N8[((y*3+sd)&127)<<7|40]/255-.5)*R*.7;for(let y=ceil(-H0);y<=H0;y++){const v=y/H0,w=W0*pow(1-v*v,.8),cx=bx+jg(y)+v*R*.5,yy=round(by+y);if(yy<0||yy>=H||w<.5)continue;for(let x=max(0,floor(cx-w-2)),e=min(W-1,ceil(cx+w+2));x<=e;x++){const d=abs(x-cx)/w;if(d>1){D[yy*W+x]=d>1+1.2/w?K_NCL[1]:K_NCL[2];continue;}const n=N16[((y-h*.05)&127)<<7|((x+h*.02)&127)];D[yy*W+x]=d>.82?K_NCL[2]:n>200?C('#5a1a9a'):n>140?C('#2a0f4a'):K_NCL[0];}}
    for(const d of[-1,1])if(op>.6&&(h%900)<760){const ex=bx+d*R*.42,ey=by-R*.5,s=R*.34;poly([[ex-d*s,ey+s*.5],[ex+d*s*1.1,ey-s*.6],[ex+d*s*.6,ey+s*.6]],C('#ff4a8a'));}
    for(let i=0;i<8;i++){const p=((h*.0013+i/8)%1),a=(i%2?0:PI)+(r1(i+sd)-.5)*1.6;puff(bx+cos(a)*R*(1+3*p),by+sin(a)*R*(1+2.6*p)-p*R,R*(.4+.4*r1(i*3))*op,.15+p*.8,R_DKS,i+sd,{nz:N8});}}
   wring(bx,by,R*(1.4+5*eo(q(h,0,520))),R*.5*(1-q(h,0,520))+.4,R_VIO,{er:q(h,140,370)});for(let i=0;i<9;i++){const a=(i+.4*r1(i))/9*TAU,p=q(h,30+i*10,520);if(p>0&&p<1)gale(bx+cos(a)*R*(1.4+4*eo(p)),by+sin(a)*R*(1.4+3.6*eo(p)),R*1.2,a,max(0,p*1.2-.3),R_VIO);}
   if(h<160)bloom(bx,by,R*5,'#c45cf0',1-h/160);}
 },[[460,shk],[622,shk],[805,shk],[tH,shk],[tH+120,shk]]);
 return wait(1965);};
//# moongeist
/* 문게이스트 빔: 검은 달이 떠올라 유령빛을 쏟아붓고 → 달무리와 초승달 조각으로 터져요 */
let MOB=null;const moonB=()=>{if(MOB)return MOB;const M=new Map([['#8a5a9a','#0e0628'],['#c48ab8','#1e1046'],['#eab8c8','#33186e'],['#ffe0cc','#4a2496'],['#fff4dc','#6a3ac8'],['#ffffff','#9a6cf0']].map(([a,b])=>[C(a),C(b)]));return MOB=reS(moonS(),v=>M.get(v)||v);};
FX.moongeist=c=>{const m=mk(c),{ax,ay,bx,by,R,sd,ux,uy}=m,tH=914,tE=1560,Y0=ay-R*1.5;
 play(tE+900,t=>{const h=t-tH,z=t-tE;dim(t,'#08031e',.62,0,tE+560,m);if(t<tE+500)stars(t,26,sd,.7,K_DRK[4],K_DRK[3]);
  const k=bk(q(t,20,420)),f=1-q(t,tE-120,220);
  if(f>0){const r=R*1.95*k*(1+.03*sin(t*.03)),S0=spikes(22,floor(t/80)*5,r*1.02,r*1.42,1.1,t*.03);hal(ax,Y0,r*2.7,'#8f64ea',.75*f);polar(ax,Y0,S0,null,R_GST,{nz:N8,amp:60,flow:-t*.08,er:1-f});spr(moonB(),ax,Y0,{sc:r/30,er:1-f});wring(ax,Y0,r*1.02,R*.12,R_GST,{er:.2+1-f,flow:t*.05,wb:.5});for(let i=0;i<5;i++){const a=t*.0045+i/5*TAU;wisp(ax+cos(a)*r*1.7,Y0+sin(a)*r*.8,R*.32*k*f,t+i*90,i);}if(t<690)gather(ax,Y0,R*4,26,q(t,60,600),[K_DRK[4],K_DRK[3],K_DRK[2]],sd,{tw:2.4});}
  // 유령빛 줄기
  const u=q(t,690,tH-690);if(u>0&&t<tE+60){const e=eo(u),g=1-q(t,tE-120,170),X=lerp(ax,bx+ux*R*.6,e),Y=lerp(Y0,by+uy*R*.6,e),w=R*(1.15+.12*sin(t*.06))*g;hal(lerp(ax,X,.5),lerp(Y0,Y,.5),R*5,'#8f64ea',.4*g);beam(ax,Y0,X,Y,w*1.35,R_GST,{t,sp:.3,amp:120,fu:1.1,hd:u<1?.4:.15,tl:.06});beam(ax,Y0,X,Y,w*.55,R_GCO,{t:t*1.4,sp:.4,amp:60});for(let s=0;s<2;s++){let p0=null;for(let i=0;i<=26;i++){const p=i/26*e,a=p*12-t*.02+s*PI,x=lerp(ax,bx,p)-uy*sin(a)*w*1.7,y=lerp(Y0,by,p)+ux*sin(a)*w*1.7;if(p0&&cos(a)>-.2)tap(p0[0],p0[1],x,y,1.3,1.3,cos(a)>.5?K_DRK[4]:K_DRK[3]);p0=[x,y];}}}
  if(h>=0){if(h<90)P.fill('#d8c4ff',.5*(1-h/90));if(z<0){boom(bx,by,R*(2.1+.35*sin(t*.08)+.5*q(h,0,500)),13,floor(t/70)*7,K_NGT,{lo:.5});for(let i=0;i<3;i++){const p=((h*.0026+i/3)%1);wring(bx,by,R*(1.4+3.6*p),R*.36*(1-p)+.3,R_GST,{er:.1+p*.7,flow:i*31+floor(h/380)*7});}sparks(bx,by,14,h%300,{sd:floor(h/300)*41,sp:R*15,life:300,g:0,w:1.5,cols:[K_DRK[4],K_DRK[3],K_DRK[2]]});}
   else{if(z<110)P.fill('#d8c4ff',.6*(1-z/110));if(z<280)boom(bx,by,R*4.6*(.6+.4*eo5(q(z,0,130))),18,sd,K_NGT,{lo:.4,ho:q(z,80,200)});const s=q(z,0,700);if(s<1)for(const d of[0,1])slash(bx,by,R*(2.6+1.6*eo(s)),d?96:224,128,R*1.05*(1-s*.5),1,0,R_GST,{er:q(s,.35,.65),ro:.5});
    wring(bx,by,R*(1+5*eo(q(z,0,540))),R*.46*(1-q(z,0,540))+.4,R_GST,{er:q(z,150,380)});bits(bx,by,thin()?10:18,z,{sd,sp:R*14,g:R*10,life:850,dr:1.8},(x,y,r,i,kk)=>i%2?spr(CRV,x,y,{rot:r,sc:1+.5*r1(i)}):rock(x,y,R*(.16+.2*r1(i))*(1-kk*.4),i+sd,r,K_NRK));for(let i=0;i<6;i++){const p=q(z,40+i*30,760);if(p>0&&p<1){const a=i/6*TAU+p*2.4,d=R*(1.2+3*eo(p));wisp(bx+cos(a)*d,by+sin(a)*d*.7-p*R*2,R*.4*(p>.7?(1-p)/.3:min(1,p*5)),t+i*110,i);}}if(z<150)bloom(bx,by,R*5,'#a07cff',1-z/150);}}
 },[[tH,shk],[1150,shk],[1360,shk],[tE,shk],[tE+110,shk],[tH,()=>lift(c.toEl,14,640)]]);
 return wait(2154);};
//# eternabeam
/* 무한다이빔: 검붉은 별을 만들어 → 화면을 가르는 거대한 광선 → 잇따른 대폭발 */
FX.eternabeam=c=>{const m=mk(c),{ax,ay,bx,by,R,sd,ux,uy}=m,tH=1404,gy=by+R*1.15,Y0=ay-R*.9;
 play(tH+1500,t=>{const h=t-tH;dim(t,'#0c0220',.62,0,tH+1100,m);
  if(t<1500){const k=eo(q(t,0,640)),f=1-q(t,tH-20,160);if(f>0){const r=R*(1.75*k+.08*sin(t*.06))*(1-.35*q(t,900,500))*f;for(let i=0;i<4;i++){const z=((t*.0021+i/4)%1);wring(ax,Y0,r*(3.1*(1-z)+.9),R*.3*z*f+.3,R_ETN,{sy:.8,er:.35*(1-z),flow:i*23});}crack(ax,ay+R*1.1,R*3*k,f,sd,[K_ETN[0],K_ETN[1],K_ETN[2]],{n:8,w:1.8});gather(ax,Y0,R*4.6,34,q(t,20,680),[K_ETN[4],K_ETN[3],K_ETN[2]],sd,{tw:-2.6});hal(ax,Y0,r*2.8,'#f050d0',.75);sun(ax,Y0,r,t,R_ETN,{rc:R_ETN});ball(ax,Y0,r*.55,R_EDK,{spin:-t*.2,tw:4,amp:60});for(let i=0;i<3;i++)if(r1(floor(t/70)+i*9)>.35){const a=r1(floor(t/70)*3+i)*TAU;bolt(ax+cos(a)*r*.7,Y0+sin(a)*r*.7,ax+cos(a+.4)*r*2.1,Y0+sin(a+.4)*r*2,1.1,floor(t/70)*7+i,[K_ETN[1],K_ETN[3]],{br:1});}}}
  // 거대한 광선
  const u=q(t,700,230),f=q(t,tH+60,260);if(u>0&&f<1){const e=eo(u),X=lerp(ax,bx+ux*R*2,e),Y=lerp(Y0,by+uy*R*2,e),w=R*(1.15+1.15*ei(q(t,930,tH-930))+.1*sin(t*.07))*(1-f);beam(ax,Y0,X,Y,w*1.5,R_ETN,{t,sp:.42,amp:125,fu:.9,hd:u<1?.4:.1,tl:.05});beam(ax,Y0,X,Y,w*.62,R_ECO,{t:t*1.3,sp:.5,amp:50});for(let i=0;i<16;i++){const p=((t*.0042+r1(i+sd))%1)*e,o=(i%2?1:-1)*w*(1.5+1.1*r1(i*3)),x=lerp(ax,X,p)-uy*o,y=lerp(Y0,Y,p)+ux*o,l=R*(.8+1.2*r1(i));tap(x,y,x-ux*l,y-uy*l,1.1,.3,K_ETN[2+i%3]);}
   if(u>=1&&h<0){boom(bx,by,R*(2.3+.9*q(t,930,470)+.3*sin(t*.09)),14,floor(t/60)*7,K_ETN,{lo:.5});for(let i=0;i<3;i++){const p=((t*.003+i/3)%1);wring(bx,by,R*(1.8+3.8*p),R*.4*(1-p)+.3,R_ETN,{er:.1+p*.7,flow:i*31+floor(t/333)*7});}sparks(bx,by,18,(t-930)%280,{sd:floor((t-930)/280)*41,sp:R*18,life:280,g:0,w:1.7,cols:[K_ETN[4],K_ETN[3],K_ETN[2]]});crack(bx,gy,R*3.6*q(t,930,400),1,sd+4,[K_ETN[0],K_ETN[1],K_ETN[2]],{n:9,w:2});}}
  if(h>=0){pop(t,tH,'#ffe0fa',.85,150);const BL=[[0,0,3.3,0],[-2.3,.5,1.9,141],[2.2,.7,2,301]];crack(bx,gy,R*4.4,1,sd+4,h>900?[K_ETN[0]]:[K_ETN[0],K_ETN[1],K_ETN[2]],{n:9,w:2.2});if(h<330)boom(bx,by,R*5.4*(.6+.4*eo5(q(h,0,140))),20,sd,K_ETN,{lo:.42,ho:q(h,110,210)});
   for(const b of BL){const z=h-b[3];if(z<0||z>950)continue;const x=bx+b[0]*R,y=by+b[1]*R;if(b[3]&&z<210)boom(x,y,R*2.7*(.6+.4*eo5(q(z,0,110))),13,sd+b[3],K_ETN,{lo:.42,ho:q(z,60,150)});blast(x,y,R*b[2],q(z,40,880),sd+b[3],R_EXK,R_EXK);if(b[3])wring(x,y,R*(.8+3*eo(q(z,0,420))),R*.36*(1-q(z,0,420))+.3,R_ETN,{er:q(z,120,290)});}
   for(let i=0;i<3;i++){const z=q(h,i*90,600);if(z>0&&z<1)wring(bx,i===1?gy:by,R*(1+(6-i*.6)*eo(z)),R*(.6-.12*i)*(1-z)+.4,R_ETN,{er:q(z,.3,.7),flow:i*27,sy:i===1?.36:1});}
   fring(bx,gy,R*3,R*.9,thin()?7:12,R*.32,R*2.1,t,R_ETN,sd+3,hump(q(h,160,1000)));bits(bx,by,thin()?10:18,h,{sd,sp:R*17,g:R*28,life:1000,a0:-PI/2,aw:3,dr:.9},(x,y,r,i,k)=>rock(x,y,R*(.16+.28*r1(i+sd))*(1-k*.3),i+sd,r,K_ERK));sparks(bx,by,44,h,{sd,sp:R*20,life:850,g:R*4,dr:2.6,w:1.9,ln:70,cols:[K_ETN[4],K_ETN[3],K_ETN[2],K_ETN[1]]});if(h<200)bloom(bx,by,R*5.8,'#e070ff',1-h/200);}
 },[[930,shk],[1080,shk],[1240,shk],[tH,shk],[tH+141,shk],[tH+301,shk]]);
 return wait(2355);};
//# 풀그림
const lum=c=>(c&255)*.3+(c>>>8&255)*.59+(c>>>16&255)*.11,R_PTL=ramp(['','#7a2050','#c84a86','#ff8abc','#ffb8d8','#ffe4f0','#ffffff'],[14,58,108,160,206,240]),K_PTS=['#ffffff','#ffd0e6','#ff8abc','#b03a78'].map(C),R_PDU=ramp(['#c86a98','#ff9ac8','#ffc4e0','#ffe8f2','#ffffff']),R_LEAF=ramp(['#0f4a26','#1f7a34','#38a840','#6fd048','#a8ec6a','#e4ffa8']),R_LFK=ramp(['#0a2c18','#0a2c18']),BLD=mkS(['.......k.......','......klk......','......klk......','.....kllmk.....','.....kllmk.....','....kllwmmk....','....kllwmmk....','...kllwwmmdk...','...klllwmmdk...','...klllwmmdk...','..kllllwmmddk..','..kllllwmmddk..','..kllllwmmddk..','..kllllwmmddk..','...klllwmmdk...','...klllwmmdk...','....kllwmdk....','.....klwdk.....','......kwk......','......kdk......','......kdk......'],{k:'#0c3b22',l:'#b4f06a',w:'#f4ffd0',m:'#4cc044',d:'#1f8a38'}),
 K_GRN=['#0c3b22','#1f8a38','#6fdc48','#dcff9a','#ffffff'].map(C),K_GSP=['#ffffff','#dcff9a','#6fdc48','#1f8a38'].map(C),
 PTL=[['.kk.kk.','kwwkllk','kwlllmk','kwlllmk','kwllmmk','.kllmk.','..kmk..','...k...'],['.kk.','kwlk','kwlk','kllk','kllk','.klk','.kk.'],['.kkk.','kwllk','klmmk','.kmk.','..k..']].map(r=>mkS(r,{k:'#a83a74',w:'#ffffff',l:'#ffc4e0',m:'#ff8abc'}));
//# leafblade
/* 리프블레이드: 거대한 잎새 칼날 셋이 맴돌다 날아가 → 두 번 베고 → 십자로 갈라요 */
FX.leafblade=c=>{const m=mk(c),{ax,ay,bx,by,R,sd,ux,uy}=m,tH=1155,gy=by+R*1.05,LS=(n,t,sd2,sp,x,y,rx)=>bits(x,y,n,t,{sd:sd2,sp,g:R*7,life:1150,dr:1.8,sway:R,rx,ry:R},(X,Y,r,i,k)=>spr(LEF,X,Y,{rot:r,sc:R/13*(1+.5*r1(i)),fx:sin(t*.012+i)<0,a:min(1,(1-k)*3)}));
 play(tH+1350,t=>{const h=t-tH;dim(t,'#06280f',.42,0,tH+800,m);
  const k=q(t,0,380),e=eio(q(t,460,440));
  if(t<tH-60)for(let i=0;i<3;i++){const a=t*(.006+.016*q(t,300,500))+i*TAU/3,d=R*(2.1+.9*sin(e*PI)),x=lerp(ax,bx,e)+cos(a)*d,y=lerp(ay-R*.3,by,e)+sin(a)*d*.72,s=R/13*1.35*bk(k)*(1-q(t,tH-150,90));if(s<=0)continue;for(let j=3;j>0;j--){const a2=a-j*.22;spr(BLD,lerp(ax,bx,e)+cos(a2)*d,lerp(ay-R*.3,by,e)+sin(a2)*d*.72,{rot:a2+PI,sc:s,tint:K_GRN[2],a:.4-.1*j});}spr(BLD,x,y,{rot:a+PI,sc:s});}
  if(t<520){for(let i=0;i<14;i++){const z=((t*.0017+i/14)%1),a=i*2.4+z*7;spr(LEF,ax+cos(a)*R*(2.6-1.4*z),ay+R*1.2-z*R*3.6+sin(a)*R*.4,{rot:a*1.4,sc:R/16,a:min(1,min(z*6,(1-z)*4))*k});}wring(ax,ay+R,R*2.4*eo(k),R*.24*(1-q(t,150,350))+.3,R_GRS,{sy:.38,flow:t*.04});hal(ax,ay,R*3,'#8de84d',.4*k*(1-q(t,400,120)));}
  // 베기
  const cut=(T0,a,L,w)=>{const k2=eo3(q(t,T0-30,90)),f=1-q(t,T0+110,170);if(k2>0&&f>0)claw(bx,by,a,L,w*(t-T0<60?1.4:1),k2,f,1,K_GRN.slice(0,2).concat([K_GRN[2],WHT]),.16);if(t>=T0&&t<T0+420)LS(thin()?5:9,t-T0,sd+T0,R*11,bx,by,R);};
  cut(970,.7,R*8,R*.68);cut(1043,2.44,R*8,R*.68);
  if(h>=-30){const k2=eo3(q(h,-30,90)),f=1-q(h,140,240);if(f>0)for(const a of[PI/2,0])claw(bx,by,a,R*(a?10:8.8),R*.95*(h<60?1.35:1),k2,f,1,K_GRN.slice(0,2).concat([K_GRN[2],WHT]),.03);}
  if(h>=0){pop(t,tH,'#eaffc8',.6,110);if(h<250)boom(bx,by,R*3.9*(.6+.4*eo5(q(h,0,120))),16,sd,K_GRN,{lo:.36,ho:q(h,60,180)});wring(bx,by,R*(1.2+4.6*eo(q(h,0,500))),R*.42*(1-q(h,0,500))+.4,R_GRS,{er:q(h,140,360)});
   const z=h-117;LS(thin()?8:14,h,sd+3,R*13,bx,by,R);if(z>0){LS(thin()?14:28,z,sd+77,R*15,bx,by,R*1.4);wring(bx,gy,R*(1+4.8*eo(q(z,0,560))),R*.34*(1-q(z,0,560))+.3,R_GRS,{sy:.36,er:q(z,200,360),flow:9});for(let i=0;i<5;i++){const a=i/5*TAU+.3,p=q(z,i*18,460);if(p>0&&p<1)gale(bx+cos(a)*R*(1.4+4*eo(p)),by+sin(a)*R*(1.4+3.4*eo(p)),R*1.4,a,max(0,p*1.2-.3),R_GRS);}}
   sparks(bx,by,26,h,{sd,sp:R*17,life:640,g:R*3,dr:2.8,w:1.6,ln:70,cols:K_GSP});if(h<140)bloom(bx,by,R*4.4,'#c8ff8a',.9*(1-h/140));}
 },[[970,shk],[1043,shk],[tH,shk],[tH+117,shk]]);
 return wait(1273);};
//# petalstorm
/* 꽃잎 폭풍: 꽃잎이 강물처럼 흘러가 → 꽃잎 회오리로 휘감았다가 → 하늘 가득 흩날려요 */
const petPal=c=>{try{if(typeof OGE_PAL==='undefined')return null;if(c.sf&&OGE_PAL[c.sf])return OGE_PAL[c.sf].PT;if(c.k&&c.k.c2===OGE_PAL[0].PT[1])return OGE_PAL[0].PT;}catch(e){}return null;};
FX.petalstorm=c=>{const m=mk(c),{ax,ay,bx,by,R,sd,ux,uy}=m,tH=1001,tE=1690,gy=by+R*1.2,pp=petPal(c);
 let RP=R_PTL,PS=PTL,CL=K_PTS,GL='#ff9ac8',DU=R_PDU;if(pp){const[d,a,b,e,w]=pp.map(C);RP=ramp(['',hexOf(d),hexOf(a),hexOf(mixC(a,b,.6)),hexOf(b),hexOf(e),'#ffffff'],[14,58,108,160,206,240]);DU=ramp([hexOf(a),hexOf(b),hexOf(e),hexOf(mixC(e,w,.5)),'#ffffff']);const M=new Map([[C('#a83a74'),mixC(d,a,.45)],[C('#ff8abc'),b],[C('#ffc4e0'),e],[WHT,mixC(e,w,.7)]]);PS=PTL.map(s=>reS(s,v=>M.get(v)||v));CL=[WHT,e,b,a];GL=hexOf(b);}
 const pet=(x,y,r,i,o)=>spr(PS[i%3],x,y,Object.assign({rot:r,sc:R/14*(1.15+.6*r1(i))},o));
 /* 꽃바람 띠: 넘실거리는 분홍 바람 (양 끝은 뾰족) */
 const rib=(p0,p1,s,wd,t0)=>{if(p1-p0<.03)return;const P=[],n=20;for(let i=0;i<=n;i++){const v=i/n,p=lerp(p0,p1,v),w=(sin(p*5.2-t0*.004+s*.35)*R*1.05+(s-1)*R*1.25)*sin(p*PI);P.push([lerp(ax,bx,p)-uy*w,lerp(ay-R*.3,by,p)+ux*w,sin(v*PI)*wd]);}for(let l=0;l<3;l++)for(let i=1;i<=n;i++){const a=P[i-1],b=P[i],g=[1,.66,.24][l],o=l?0:1;tap(a[0],a[1],b[0],b[1],a[2]*g+o,b[2]*g+o,[CL[3]||CL[2],CL[2],CL[0]][l]);}};
 play(tE+1150,t=>{const h=t-tH,z=t-tE;dim(t,hexOf(mixC(CL[3]||CL[2],C('#140814'),.72)),.4,0,tE+700,m);
  if(t<700){const k=eo(q(t,0,320)),f=1-q(t,540,160),n=thin()?18:32;for(let i=0;i<4;i++){const a=t*.009+i*PI/2,r=R*(2.1+.3*sin(t*.006+i));gale(ax+cos(a)*r,ay+R*.7+sin(a)*r*.42,R*1.5*k,a+PI/2,1-f,RP);}for(let i=0;i<n;i++){const p=((t*.0014+i/n)%1),a=i*2.4+t*.009,d=R*(1.2+1.9*sin(p*PI));pet(ax+cos(a)*d*k,ay+R*1.4-p*R*4.6+sin(a)*d*.36,a+i,i,{a:min(1,min(p*7,(1-p)*4))*k*f});}hal(ax,ay,R*3.6,GL,.6*k*f);wring(ax,ay+R,R*2.6*k,R*.26*f+.3,RP,{sy:.38,flow:t*.05,er:1-f});}
  // 꽃잎 강물
  if(t>420&&t<tH+260){const n=thin()?34:70,e=min(1,(t-430)/500),b=max(0,(t-760)/480);if(b<1)for(let k=0;k<3;k++)rib(b,min(1,e*(1-.05*abs(k-1))),k,R*(k===1?.42:.24),t);for(let i=0;i<n;i++){const p=(t-430)/500*1.12-i/n*.95;if(p<=0||p>=1)continue;const w=sin(p*5.2-t*.004+.35)*R*1.05*sin(p*PI),o=(r1(i*3+sd)-.5)*R*(2+3.6*sin(p*PI)),x=lerp(ax,bx,p)-uy*(w+o),y=lerp(ay-R*.3,by,p)+ux*(w+o);pet(x,y,p*14+i,i);}hal(lerp(ax,bx,e),lerp(ay,by,e),R*3.4,GL,.5*(1-b));}
  // 꽃잎 회오리
  if(h>=0){const g=bk(q(h,0,320)),f=q(z,0,260);if(h<100)P.fill(hexOf(CL[1]),.45*(1-h/100));if(h<240)boom(bx,by,R*3.4*(.6+.4*eo5(q(h,0,120))),14,sd,[CL[3]||CL[2],CL[2],CL[1],WHT,WHT],{lo:.42,ho:q(h,60,170)});
   if(f<1){const H0=R*6.4*g;const orb=fr=>{for(let i=0;i<(thin()?14:28);i++){const p=((h*.0008+r1(i+sd))%1),a=i*2.4+t*.0125,d=R*(.9+1.9*pow(p,1.2)),s=sin(a);if((s>0)!==fr)continue;pet(bx+cos(a)*d+sin(t*.007+p*4.4)*R*.4,gy-p*H0+s*d*.3,a*1.3+i,i,{a:min(1,(1-p)*5)});}};orb(false);twister(bx,gy,H0,R*.7,R*2.2,t,RP,{er:.12+f,turns:5,gap:.5});orb(true);foam(bx,gy,R*1.8,R*.55,((h*.0016)%1),8,R*.45,DU,sd);}
   wring(bx,gy,R*(1+4.8*eo(q(h,0,540))),R*.4*(1-q(h,0,540))+.4,RP,{sy:.36,er:q(h,180,380)});}
  if(z>=0){if(z<110)P.fill('#ffffff',.42*(1-z/110));for(let i=0;i<12;i++){const a=i/12*TAU+.2,p=q(z,i%3*25,520);if(p>0&&p<1){const d=R*(.8+4.4*eo(p));tap(bx+cos(a)*d,by-R+sin(a)*d*.85,bx+cos(a)*d*.6,by-R+sin(a)*d*.5,1.6*(1-p)+.3,.3,CL[i%2]);}}bits(bx,by-R*1.2,thin()?26:52,z,{sd,sp:R*17,g:R*6,life:1250,dr:2,sway:R,ry:R*2.4,rx:R},(x,y,r,i,k)=>pet(x,y,r,i,{fx:sin(t*.014+i)<0,a:min(1,(1-k)*3)}));if(z<150)bloom(bx,by-R,R*4.8,GL,.9*(1-z/150));}
 },[[tH,shk],[tE,shk],[tE+110,shk],[tH+60,()=>lift(c.toEl,20,640)]]);
 return wait(2103);};
//# tapubulu
/* 우드해머: 통나무 망치를 치켜들어 → 쾅! 내려친 자리에서 큰 나무가 솟아나요 */
const HMR=mkS([
'..kkkkkkkkkkkkkkkkkkkkkkkk..',
'.kwwbbbbbbbbbbbbbbbbbbmmddk.',
'kwllkbbhbbbbbbhbbbbbbmkddddk',
'klrlkbhhhbbbbhhhbbbbmmkdrddk',
'kllrkbbhbbbbbbhbbbbbmmkddrdk',
'klrlkbbbbbmbbbbbbmbbmmkdrddk',
'kllrkbbbmbbbbmbbbbbmmmkddrdk',
'klrlkbbbbbbbbbbbmbbmmmkdrddk',
'kllrkmbbbbmbbbbbbmmmmdkddrdk',
'klrlkmmbbbbbmmmmmmmmddkdrddk',
'kmllkmmmmmmmmmmmmmddddkdddk.',
'.kmmdddddddddddddddddddddk..',
'..kkkkkkkkkkkkkkkkkkkkkkk...',
'...........kbbmdk...........',
'...........kbbmdk...........',
'...........khbmdk...........',
'...........kbbmdk...........',
'...........kbbmdk...........',
'...........khbmdk...........',
'...........kbbmdk...........',
'...........kbbmdk...........',
'...........kbbmdk...........',
'...........kkkkkk...........'],{k:'#2a160c',b:'#a8713a',m:'#8a5628',d:'#5e381a',l:'#e8c078',r:'#b07a3a',w:'#fff0c0',h:'#8fd14a'});
FX.tapubulu=c=>{const m=mk(c),{ax,ay,bx,by,R,sd,v}=m,tH=904,gy=by+R*1.15,S1=R/14*1.55,dr=bx>=W/2?-1:1,K_TRK=['#2a160c','#5e381a','#8a5628','#a8713a','#e8c078'].map(C);
 play(tH+1350,t=>{const h=t-tH;dim(t,'#0a2410',.42,0,tH+800,m);
  if(t<640){const k=q(t,0,360),f=1-q(t,540,100);crack(ax,ay+R*1.1,R*2.2*eo(k),f,sd,[K_TRK[0],K_TRK[1]],{n:6,w:1.6});for(let i=0;i<8;i++)vine(ax+(i-3.5)*R*.5,ay+R*1.15,-PI/2+(i-3.5)*.2,R*(1.3+.9*r1(i)),R*.15,eo(q(t,i*30,340))*f,sd+i*9,K_VIN,{cu:(i-3.5)*.05,leaf:LEF,ls:R/20});gather(ax,ay,R*3,22,q(t,40,480),K_GSP,sd);hal(ax,ay-R,R*3,'#8de84d',.45*k*f);}
  // 망치: 머리 위로 치켜들었다가 크게 휘둘러요
  if(t>120&&h<430){const u=q(t,120,300),w=q(t,520,tH-520),e=ei3(w),px=lerp(ax,bx-dr*R*3.4,eo(w)),py=lerp(ay-R*.6,by+R*.9,eo(w)),a=(-.35+lerp(0,-.55,q(t,430,130)))*dr+e*dr*1.95+ (h>=0?dr*(-.12*sin(q(h,0,200)*PI)):0),f=1-q(h,240,190),s=S1*bk(u)*(1+.55*e);
   if(w>.35&&h<60)for(let j=4;j>0;j--){const b=a-dr*j*.17*w;spr(HMR,px,py,{rot:b,sc:s,oy:.98,tint:K_GRN[j>2?1:2],a:.36-.07*j});}
   spr(HMR,px,py,{rot:a,sc:s,oy:.98,er:1-f});}
  if(h>=0){pop(t,tH,'#fff6d0',.6,110);const f=q(h,820,420),g=bk(q(h,60,320))*(1-f);crack(bx,gy,R*3.8,eo3(q(h,0,200)),sd,h>700?[K_TRK[0]]:[K_TRK[0],K_TRK[1],K_GRN[2]],{n:8,w:2});
   if(h<230)boom(bx,by+R*.3,R*3.9*(.6+.4*eo5(q(h,0,120))),15,sd,['#3a200c','#a8713a','#ffd86a','#fff8d8','#ffffff'].map(C),{lo:.42,ho:q(h,50,170)});
   // 솟아나는 나무
   if(g>0){const H0=R*3.6*g;for(const d of[-1,1])vine(bx+d*R*.7,gy+R*.2,-PI/2+d*.9,R*2.6*g,R*.26,1,sd+d,K_TRK,{cu:d*.03});const n=ceil(H0);for(let j=0;j<=n;j++){const u=j/n,w=R*(.62-.26*u+.3*pow(1-u,6)),y=round(gy-j),n1=N8[((j*.5)&127)<<7|40];hspan(y,round(bx-w)-1,round(bx+w)+1,K_TRK[0]);for(let x=round(bx-w);x<=round(bx+w);x++){const s=(x-bx)/w,nn=N8[((j*.35)&127)<<7|((x*3+20)&127)];if(y>=0&&y<H&&x>=0&&x<W)D[y*W+x]=s>.45||nn>205?K_TRK[1]:s<-.4&&nn<150?K_TRK[3]:K_TRK[2];}}
    const L=[[0,-1.2,1.75],[-1.6,-.25,1.35],[1.6,-.2,1.4],[-.8,-1.7,1.15],[.95,-1.65,1.2],[0,.1,1.3]];for(const b of L){const x=bx+b[0]*R*g,y=gy-H0+b[1]*R*g,r=b[2]*R*g*(1+.02*sin(t*.01+b[0]));puff(x,y,r+1.2,.2,R_LFK,b[0]*7+3,{grow:1,nz:N8});puff(x,y,r,.2,R_LEAF,b[0]*7+3,{grow:1,nz:N8});}}
   wring(bx,gy,R*(1.2+5*eo(q(h,0,520))),R*.46*(1-q(h,0,520))+.4,R_DST,{sy:.36,er:q(h,180,340)});foam(bx,gy,R*(1.4+2.3*eo(q(h,0,560))),R*.9,q(h,0,760),14,R*.7,R_DST,sd);bits(bx,by-R*.4,thin()?14:28,h,{sd,sp:R*14,g:R*9,life:1150,dr:1.8,sway:R*.8,rx:R*1.4},(x,y,r,i,k)=>i%4===0?rock(x,y,R*(.16+.2*r1(i))*(1-k*.3),i+sd,r,K_TRK):spr(LEF,x,y,{rot:r,sc:R/13*(1+.4*r1(i)),fx:sin(t*.012+i)<0,a:min(1,(1-k)*3)}));if(h<140)bloom(bx,by,R*4.4,'#ffe890',.9*(1-h/140));}
 },[[tH,shk],[tH+90,shk],[tH+220,shk],[tH,()=>lift(c.toEl,20,480)]]);
 return wait(1380);};
//# 벌레그림
const R_BUG=ramp(['','#1c3206','#46700e','#86b41c','#c8e83c','#f2ffa0','#ffffff'],[14,58,108,160,206,240]),K_BUG=['#1c3206','#5a8a10','#b4e030','#f2ffa0','#ffffff'].map(C),K_BSP=['#ffffff','#f2ffa0','#b4e030','#5a8a10'].map(C);
/* 나선 무늬가 감긴 황금 뿔 */
let HNS=null;const HK=['#4a2c08','#a8620e','#e8a42e','#ffd970','#fff6c8','#ffffff'].map(C),hornS=()=>HNS||(HNS=bakeSpr(21,34,()=>{shade(0,0,20,33,(x,y)=>{const v=(y+.5)/33,w=.6+8.6*pow(v,.82),c=10+sin(v*2.2)*.7,u=(x-c)/w;if(abs(u)>1)return 0;if(abs(u)>1-1.25/w||y>31)return HK[0];const g=(y*1.05+u*3.4+u*u*2.4)%6.2;if(g<1.15)return HK[1];return HK[u<-.62?3:u<-.2?(g<2.3?5:4):u<.3?3:u<.66?2:1];});}));
/* 톱니처럼 떨리는 소리 고리 */
function buzz(x,y,r,w,t,rp,o){o=o||{};if(r<2)return;const n=o.n||26,am=o.am||.1;for(let a=0;a<256;a++){const p=(a/256*n+t*.03)%1,z=(abs(p*2-1)-.5)*2*am;LA[a]=r*(1+z)+w;LB[a]=max(0,r*(1+z)-w);}polar(x,y,LA,LB.slice(),rp,{er:o.er||0,sy:o.sy||1,nz:N8,amp:40});}
/* 반투명한 초승달 잔상 */
function ring2(x,y,r,a,d,c,al){const n=26;for(let i=0;i<n;i++){const u=i/n,b=a+d*u*2.35,w=r*.3*sin(PI*min(1,u*.9+.1));for(let e=0;e<w;e++){const X=round(x+cos(b)*(r-e)),Y=round(y+sin(b)*(r-e));if(X>=0&&X<W&&Y>=0&&Y<H)bl(Y*W+X,c,al);}}}
//# bugbuzz
/* 벌레의 야단법석: 반딧불 떼가 소용돌이치며 날아가 → 떨리는 소리 고리로 네 번 후려쳐요 */
FX.bugbuzz=c=>{const m=mk(c),{ax,ay,bx,by,R,sd,ux,uy}=m,tH=1198,HT=[783,913,1055,1198];
 play(tH+1050,t=>{const h=t-tH;dim(t,'#141f04',.46,0,tH+660,m);
  const n=thin()?26:48,u=eio(q(t,440,420)),out=q(h,60,760);
  if(t<700)for(let i=0;i<4;i++){const z=((t*.0024+i/4)%1),k=q(t,0,200)*(1-q(t,560,130));if(k>0)buzz(ax,ay-R*.2,R*(.6+2.6*z),(R*.2*(1-z)+.3)*k,t,R_BUG,{er:z*.7,am:.08});}
  const X=lerp(ax,bx,u)-uy*sin(u*PI)*R*1.2,Y=lerp(ay-R*.3,by,u)+ux*sin(u*PI)*R*1.2;hal(X,Y,R*3.4,'#c8e83c',.45*(1-out));
  for(let i=0;i<n;i++){const a=i*2.4+t*(.007+.006*r1(i)),d=R*(.7+2.1*r1(i*3+sd))*(1+.25*sin(t*.011+i))*(t<440?eo(q(t,0,320)):1)*(1+out*2.6),lagx=(1-u)*0,x=X+cos(a)*d+lagx,y=Y+sin(a)*d*.78,k=(1-out);if(k<=0)continue;const s=R*.13*(.8+.7*r1(i*7)),fl=(floor(t/45)+i)&1;
   if(s>1.5){const w=C('#f2ffe0');if(fl){tap(x-s*1.4,y-s*1.2,x,y,1,.5,w);tap(x+s*1.4,y-s*1.2,x,y,1,.5,w);}else{tap(x-s*1.7,y-s*.2,x,y,1,.5,w);tap(x+s*1.7,y-s*.2,x,y,1,.5,w);}}disc(x,y+s*.4,s*k+.9,K_BUG[0]);disc(x,y+s*.4,s*k,K_BUG[2]);pset(x-s*.3,y+s*.1,K_BUG[4]);const a2=a-.16;pset(X+cos(a2)*d,Y+sin(a2)*d*.78,K_BUG[2]);}
  HT.forEach((T0,i)=>{const z=t-T0,big=i===3?1:.55+.1*i;if(z<0||z>560)return;if(z<150*big+60)boom(bx,by,R*4*big*(.6+.4*eo5(q(z,0,100))),i===3?18:12,sd+i*9,K_BUG,{lo:.42,ho:q(z,40,130*big+30)});for(let j=0;j<(i===3?4:2);j++){const p=q(z,j*70,430);if(p>0&&p<1)buzz(bx,by,R*(1+(3.4+1.6*big)*eo(p)),R*.46*big*(1-p)+.4,t+i*50,R_BUG,{er:q(p,.35,.65),n:i===3?30:22,am:.09});}sparks(bx,by,i===3?26:9,z,{sd:sd+i*31,sp:R*(10+8*big),life:520,g:0,dr:2.6,w:1.5,ln:60,cols:K_BSP});});
  if(h>=0){pop(t,tH,'#f6ffc0',.55,110);if(h<140)bloom(bx,by,R*4.6,'#d8f060',.95*(1-h/140));}
 },[[783,shk],[913,shk],[1055,shk],[tH,shk],[tH+110,shk]]);
 return wait(1252);};
//# xscissor
/* 시저크로스: 거대한 낫 두 개가 양쪽에서 가위처럼 → 엇갈리며 X자로 갈라요 */
FX.xscissor=c=>{const m=mk(c),{ax,ay,bx,by,R,sd}=m,tH=874,K_SC=['#16280a','#3f8a18','#a8e838','#ffffff'].map(C),K_SM=['#16280a','#3f6b0c','#8ab81c','#dff77a','#ffffff'].map(C);
 const sick=(x,y,s,a,d,cs)=>{const p=(r,b)=>[x+cos(b)*r,y+sin(b)*r],A=[],B=[];const n=12;for(let i=0;i<=n;i++){const u=i/n,b=a+d*u*2.35,w=s*.36*sin(PI*min(1,u*.9+.1))*(1-u*.55);A.push(p(s,b));B.push(p(s-w*1.7,b));}const O=[],Q=[];for(let i=0;i<=n;i++){const u=i/n,b=a+d*u*2.35,w=s*.36*sin(PI*min(1,u*.9+.1))*(1-u*.55);O.push(p(s+1.4,b));Q.push(p(s-w*1.7-1.4,b));}poly(O.concat(Q.reverse()),cs[0]);poly(A.concat(B.slice().reverse()),cs[1]);const M=[];for(let i=0;i<=n;i++){const u=i/n,b=a+d*u*2.35,w=s*.36*sin(PI*min(1,u*.9+.1))*(1-u*.55);M.push(p(s-w*.8,b));}poly(A.concat(M.slice().reverse()),cs[2]);for(let i=1;i<=n;i++){ln(A[i-1][0],A[i-1][1],A[i][0],A[i][1],cs[4]);const e=p(s-1,a+d*(i/n)*2.35);pset(e[0],e[1],cs[3]);}};
 play(tH+950,t=>{const h=t-tH;dim(t,'#0e1a04',.46,0,tH+620,m);
  if(t<430){const k=bk(q(t,20,240)),f=1-q(t,370,60);if(f>0)for(const d of[-1,1])sick(ax+d*R*.5,ay-R*.3,R*1.9*k,(d>0?-1.2:PI+1.2)+d*.35*sin(t*.01),d,K_SM);gather(ax,ay,R*3.2,22,q(t,0,400),K_BSP,sd);hal(ax,ay,R*3,'#c8e83c',.45*k*f);if(t>180&&t<330){const s=q(t,180,150);twk(ax+R*1.5,ay-R*1.7,R*.9*sin(s*PI),WHT,K_BUG[3]);twk(ax-R*1.5,ay-R*1.7,R*.9*sin(s*PI),WHT,K_BUG[3]);}}
  // 양쪽에서 닫히는 낫
  {const g=q(t,430,tH-460);if(g>0&&h<90){const e=ei3(g),S1=R*3.7;for(const d of[-1,1]){const o=lerp(5,.55,e)*R*d,a=d>0?-1.9+e*.9:PI+1.9-e*.9;if(h<0)for(let j=3;j>0;j--){const e2=max(0,e-j*.09),o2=lerp(5,.55,e2)*R*d;ring2(bx+o2-d*S1*.4,by,S1,d>0?-1.9+e2*.9:PI+1.9-e2*.9,d,K_BUG[2],.3-.07*j);}sick(bx+o-d*S1*.4,by,S1,a,d,K_SM);}}}
  if(t>=600&&h<0)focus(bx,by,R*2.6,t*.006,18,sd,K_BUG[3],.36);
  // X자 자국
  const cut=(T0,a)=>{const k=eo3(q(t,T0-20,80)),f=1-q(t,tH+130,210);if(k>0&&f>0)claw(bx,by,a,R*8.6,R*(.72+(t-T0<60?.4:0)+(h>=0&&h<80?.5:0)),k,f,1,K_SC,.05);if(t>=T0&&t<T0+300)sparks(bx,by,12,t-T0,{sd:sd+T0,sp:R*14,life:300,g:0,w:1.4,cols:K_BSP});};cut(415,.82);cut(625,PI-.82);
  if(h>=0){pop(t,tH,'#f4ffd0',.6,100);if(h<240)boom(bx,by,R*3.7*(.6+.4*eo5(q(h,0,110))),16,sd,K_BUG,{lo:.36,ho:q(h,60,170)});for(const s of[-1,1])for(const v of[-1,1]){const p=q(h,20,420);if(p>0&&p<1){const a=atan2(v*.86,s*.8);gale(bx+cos(a)*R*(1+4.4*eo(p)),by+sin(a)*R*(1+4.4*eo(p)),R*2,a,max(0,p*1.2-.3),R_BUG);}}
   wring(bx,by,R*(1.2+4.4*eo(q(h,0,460))),R*.4*(1-q(h,0,460))+.4,R_BUG,{er:q(h,130,320)});sparks(bx,by,34,h,{sd,sp:R*19,life:620,g:R*4,dr:2.8,w:1.7,ln:70,cols:K_BSP});bits(bx,by,thin()?6:11,h,{sd,sp:R*13,g:R*22,life:800,dr:1.2},(x,y,r,i,k)=>chip(x,y,r,R*(.16+.2*r1(i))*(1-k*.4),K_SM));if(h<140)bloom(bx,by,R*4.4,'#e0ff80',.95*(1-h/140));}
 },[[415,shk],[625,shk],[tH,shk],[tH+100,shk]]);
 return wait(853);};
//# megahorn
/* 메가혼: 거대한 뿔이 회오리를 두르고 돌진 → 꿰뚫고 지나가요 */
FX.megahorn=c=>{const m=mk(c),{ax,ay,bx,by,R,sd,ux,uy,ang}=m,tH=690,ro=ang+PI/2,gy=by+R*1.05,S0=R/17;
 play(tH+1100,t=>{const h=t-tH;dim(t,'#1a1404',.42,0,tH+680,m);
  if(t<450){const k=bk(q(t,20,260)),f=1-q(t,410,40);for(let i=0;i<7;i++){const o=(i-3)/3;flame(ax+o*R*1.6,ay+R*1.2-abs(o)*2,R*.36,R*(1.8+.8*r1(i)-.7*abs(o))*k*f,t+i*120,R_GRS,{sd:i,sp:.12});}hal(ax,ay-R,R*3.2,'#ffe08a',.55*k*f);if(f>0)spr(hornS(),ax-ux*R*.6*q(t,300,110),ay-R*.7-uy*R*.6*q(t,300,110),{rot:ro,sc:S0*1.7*k});gather(ax,ay-R*.6,R*3.2,22,q(t,0,400),['#fffbe0','#ffe08a','#8de84d'].map(C),sd);}
  if(t>420&&h<160)focus(bx,by,R*2.6,t*.007,20,sd,C('#fff6c8'),.4);
  {const u=q(t,440,tH-440);if(u>0&&h<200){const e=h<0?ei(u):1,ov=eo(q(h,0,160))*R*1.7,X=lerp(ax,bx,e)+ux*ov,Y=lerp(ay-R*.7,by,e)+uy*ov,S1=S0*(1.7+1*e),f=1-q(h,110,90);drill(lerp(ax,X,.25+.5*q(h,0,150)),lerp(ay,Y,.25+.5*q(h,0,150)),X+ux*R*1.2,Y+uy*R*1.2,z=>R*(.5+1.6*sin(min(1,z*1.1)*PI*.62))*(z>.9?(1-z)*10:1)*f,t,R_GRS,{mw:R*2.2,n:2,pt:.06,sp:.02,gap:.55});if(h<0)for(let j=3;j>0;j--)spr(hornS(),X-ux*R*1*j*u,Y-uy*R*1*j*u,{rot:ro,sc:S1*(1-.06*j),tint:K_GLD[2],a:.4-.1*j});spr(hornS(),X,Y,{rot:ro,sc:S1,er:1-f});}}
  if(h>=0){pop(t,tH,'#fff8d8',.65,100);if(h<250)boom(bx,by,R*4*(.65+.35*eo5(q(h,0,110))),15,sd,['#4a3208','#e8a83a','#ffe08a','#fffbe0','#ffffff'].map(C),{lo:.4,ho:q(h,70,170)});
   for(let i=0;i<9;i++){const a=ang+PI+(i-4)*.3,p=q(h,i%3*16,420);if(p>0&&p<1)tap(bx+cos(a)*R*(1+4*eo(p)),by+sin(a)*R*(1+4*eo(p)),bx+cos(a)*R*(1+2.6*eo(p)),by+sin(a)*R*(1+2.6*eo(p)),1.8*(1-p)+.3,.3,K_GLD[i%2?3:4]);}
   crack(bx,gy,R*3.1,eo3(q(h,10,180)),sd,h>560?K_CRK.slice(0,1):['#2a1c08','#e8a83a','#ffe08a'].map(C),{n:7,w:1.7});wring(bx+ux*R,by+uy*R,R*(1+3.8*eo(q(h,20,440))),R*.42*(1-q(h,20,440))+.4,R_GOL,{er:q(h,150,310)});foam(bx,gy,R*(1.2+2.4*eo(q(h,0,520))),R*.85,q(h,0,700),12,R*.62,R_DST,sd);bits(bx,by,thin()?9:16,h,{sd,sp:R*15,g:R*28,life:850,dr:.9,a0:-PI/2,aw:3.4},(x,y,r,i,k)=>rock(x,y,R*(.16+.24*r1(i+sd))*(1-k*.3),i+sd,r,K_RCK));sparks(bx,by,30,h,{sd,sp:R*18,life:560,g:R*5,dr:2.8,w:1.7,ln:70,cols:['#ffffff','#ffe08a','#8de84d','#e8a83a'].map(C)});if(h<130)bloom(bx,by,R*4.4,'#ffe890',.95*(1-h/130));}
 },[[tH,shk],[tH+71,shk],[tH+190,shk],[tH,()=>lift(c.toEl,16,440)]]);
 return wait(875);};
//# 불그림2
/* 불타는 글자·도형: 뜨거움 지도 M(48×48)을 불결로 일렁이며 그려요 */
function heatMap(St){const M=new Uint8Array(2304);for(let y=0;y<48;y++)for(let x=0;x<48;x++){let h=0;for(const s of St){const dx=s[2]-s[0],dy=s[3]-s[1],u=cl(((x-s[0])*dx+(y-s[1])*dy)/(dx*dx+dy*dy),0,1),d=hypot(x-s[0]-dx*u,y-s[1]-dy*u)/lerp(s[4],s[5],u);if(d<1.25)h=max(h,255*min(1,1.28-d));}M[y*48+x]=h;}return M;}
function burnS(M,x,y,sc,t,rp,o){o=o||{};const lk=o.lick==null?11:o.lick,er=(o.er||0)*256,k=o.k==null?1:o.k,X0=max(0,floor(x-25*sc)),X1=min(W-1,ceil(x+25*sc)),Y0=max(0,floor(y-(25+lk)*sc)),Y1=min(H-1,ceil(y+25*sc)),g=(u,v)=>u<0||v<0||u>=48||v>=48?0:M[(v|0)*48+(u|0)];for(let j=Y0;j<=Y1;j++)for(let i=X0;i<=X1;i++){const u=(i-x)/sc+24,v=(j-y)/sc+24,n=N16[((j*1.4+t*.13)&127)<<7|(i*1.3&127)],m=N8[((j*2+t*.2)&127)<<7|((i*2+40)&127)];if(er&&m<er)continue;let h=max(g(u,v),g(u+(m-128)*.012,v+lk*n/255)*.86);if(h<8)continue;h=h*k+(m-128)*.42+(n-128)*.2;const c=rp[h<0?0:h>255?255:h|0];if(c)D[j*W+i]=c;}}
let DAI=null;const daiM=()=>DAI||(DAI=heatMap([[4,17,44,16,3.5,4],[24,1,24,18,3.3,4],[24,18,17,33,4,4],[17,33,5,45,4,2.4],[24,18,31,33,4,4.2],[31,33,45,45,4.2,2.6]]));
/* 불붙은 돌공 (공놀이 무늬) */
let PYB=null;const pyB=()=>PYB||(PYB=bakeSpr(29,29,()=>{const K=['#1f0a0a','#4a1c18','#7a342a','#b0583e','#ff8a1f','#ffe07a'].map(C);shade(0,0,28,28,(x,y)=>{const dx=(x-14)/13.4,dy=(y-14)/13.4,d=hypot(dx,dy);if(d>1)return 0;if(d>.93)return K[0];const a=atan2(dy,dx),z=1/(1.02-d*.62),px=dx*z,py=dy*z;let s=9;for(let i=0;i<5;i++){const b=i*TAU/5-PI/2;s=min(s,abs(hypot(px-cos(b)*1.02,py-sin(b)*1.02)-.62));}const seam=s<.075?2:s<.16?1:0;if(seam)return K[seam===2?5:4];return K[cl(2.2-(dx*.9+dy*1.1)*1.5|0,1,3)];});}));
/* 불타는 바퀴 */
function tire(x,y,r,ro,t,er){if(r<2)return;polar(x,y,spikes(15,floor(t/60)*7,r*1.05,r*1.75,1.05,ro*20),null,R_FIR,{nz:N8,amp:90,flow:-t*.16,er});gear(x,y,r*1.02,16,ro,['#1f0a10','#3a1420','#5a2230','#3a1420'].map(C));disc(x,y,r*.74,C('#1f0a10'));wring(x,y,r*.66,r*.09,R_FIR,{wb:.2,flow:ro*20});for(let i=0;i<5;i++){const a=ro+i*TAU/5,p=(u,v)=>[x+cos(a)*u-sin(a)*v,y+sin(a)*u+cos(a)*v];poly([p(r*.1,-r*.13),p(r*.64,-r*.05),p(r*.64,r*.05),p(r*.1,r*.13)],K_GLD[2]);poly([p(r*.1,-r*.13),p(r*.64,-r*.05),p(r*.1,0)],K_GLD[3]);}disc(x,y,r*.24,K_GLD[0]);disc(x,y,r*.18,K_GLD[2]);disc(x-r*.05,y-r*.05,r*.08,WHT);}
//# daimonji
/* 불대문자: 불꽃 소용돌이에서 불덩이가 날아가 → 큰 대(大)자로 활활 타오르다 → 폭발 */
FX.daimonji=c=>{const m=mk(c),{ax,ay,bx,by,R,sd,ux,uy}=m,tH=1201,gy=by+R*1.35,tL=745;
 play(tH+1250,t=>{const h=t-tH,z=t-tL;dim(t,'#240604',.5,0,tH+860,m);
  if(t<560){const k=q(t,0,360),f=1-q(t,430,130);fring(ax,ay+R*1.05,R*2.1*eo(k),R*.7*eo(k),thin()?7:11,R*.26,R*1.6,t,R_FIR,sd,k*f);for(let s=0;s<3;s++){let p0=null;for(let i=0;i<=16;i++){const u=i/16,a=u*5+t*.013+s*TAU/3,d=R*(2.2-1.5*u)*eo(k),p=[ax+cos(a)*d,ay+R*1.1-u*R*3.2+sin(a)*d*.3];if(p0&&sin(a)>-.5)tap(p0[0],p0[1],p[0],p[1],R*.17*(1-u*.7)*f,R*.17*(1-u*.7)*f,K_EMB[1+(s+i)%2]);p0=p;}}hal(ax,ay-R*2,R*3,'#ff8a2a',.7*k*f);sun(ax,ay-R*2.1,R*.95*bk(k)*(t<460?1:0),t,R_SUN);gather(ax,ay-R*2.1,R*3.2,22,q(t,30,420),K_EMB,sd);}
  {const u=q(t,460,tL-460);if(u>0&&u<1){const e=ei(u)*.4+u*.6,X=lerp(ax,bx,e),Y=lerp(ay-R*2.1,by,e),r=R*(.95+.35*u);beam(X-ux*R*3.6*min(1,u*3),Y-uy*R*3.6*min(1,u*3),X,Y,r*.85,R_FIR,{t,sp:.3,amp:120,tl:.85});sun(X,Y,r,t,R_SUN);sparks(X,Y,12,(t-460)%200,{sd:floor((t-460)/200)*29,sp:R*9,life:240,g:0,cols:K_EMB,w:1.4});}}
  // 활활 타는 큰 대(大)
  if(z>=0&&h<60){const k=bk(q(z,0,200)),S2=R/14*(1.95*k+.12*sin(t*.03)+.25*q(z,330,126));if(z<150)boom(bx,by,R*3.2*(.6+.4*eo5(q(z,0,90))),13,sd,K_FIR,{lo:.45,ho:q(z,50,100)});wring(bx,by,R*(1+4.4*eo(q(z,0,420))),R*.42*(1-q(z,0,420))+.4,R_FIR,{er:q(z,130,290)});fring(bx,gy,R*2.4,R*.7,thin()?6:10,R*.3,R*1.7,t,R_FIR,sd+5,q(z,40,200));hal(bx,by,R*4.6,'#ff7a1f',.65);burnS(daiM(),bx,by+R*.1,S2,t,R_FIR,{k:1.05});sparks(bx,by,16,z%330,{sd:floor(z/330)*31+sd,sp:R*11,life:420,g:-R*12,w:1.5,cols:K_EMB,rx:R*1.8,ry:R*1.4});}
  if(h>=0){pop(t,tH,'#fff0c0',.7,130);if(h<200)burnS(daiM(),bx,by+R*.1,R/14*(2.2+1.1*eo(q(h,0,200))),t,R_FIR,{k:1.1-.75*q(h,30,170),er:.75*q(h,60,140)});if(h<240)boom(bx,by,R*3.4*(.6+.4*eo5(q(h,0,120))),16,sd,K_FIR,{lo:.42,ho:q(h,70,170)});blast(bx,by-R*.2,R*2.7,q(h,50,900),sd,R_EXP,R_SMK);wring(bx,gy,R*(1+5.4*eo(q(h,0,580))),R*.5*(1-q(h,0,580))+.4,R_FIR,{sy:.36,er:q(h,200,380),flow:7});crack(bx,gy,R*3.2,eo3(q(h,10,200)),sd+3,h>700?K_CRK.slice(0,1):K_CRK,{n:8,w:1.9});fring(bx,gy,R*2.8,R*.8,thin()?7:12,R*.32,R*1.8,t,R_FIR,sd+9,hump(q(h,100,980)));sparks(bx,by,42,h,{sd,sp:R*19,life:900,g:R*4,dr:2.5,w:1.8,ln:70,cols:K_EMB});if(h<170)bloom(bx,by,R*5.2,'#ffb850',1-h/170);}
 },[[tL,shk],[tH,shk],[tH+110,shk]]);
 return wait(1853);};
//# pyroball
/* 화염볼: 통통 튀기던 돌공에 불이 붙어 → 뻥! 하늘로 차 올리고 → 운석처럼 떨어져요 */
FX.pyroball=c=>{const m=mk(c),{ax,ay,bx,by,R,sd,ux,uy}=m,tH=1103,gy=by+R*1.15,ag=ay+R*.95,Bs=R/14*.92,TY=min(ay,by)-R*6.2;
 play(tH+1250,t=>{const h=t-tH;dim(t,'#240604',.42,0,tH+820,m);
  if(t<542){const b=t/181,j=abs(sin(b*PI)),y=ag-R*.7-j*R*(1.7+.5*(b|0)),hot=q(t,130,300),near=1-j;if(near>.72)wring(ax,ag+R*.1,R*(1+1.2*(1-near)*3),R*.16*(near-.6)*2.5+.3,R_DST,{sy:.36});if(hot>0){polar(ax,y,spikes(12,floor(t/60)*7,R*.9,R*(1+.95*hot),1.05,t*.1),null,R_FIR,{nz:N8,amp:80,flow:-t*.14});hal(ax,y,R*2.8,'#ff7a1f',.6*hot);}ell(ax,ag+R*.15,R*(.95-.35*j),R*(.26-.1*j),C('#1c3a1a'));spr(pyB(),ax,y,{rot:t*.014,sc:Bs,sy:Bs*(near>.86?.84:1)});sparks(ax,ag,8,t%181,{sd:floor(b)*13,sp:R*8,life:200,g:R*20,a0:-PI/2,aw:2.6,cols:hot>.4?K_EMB:[C('#f4e6c4'),C('#bca06c')]});}
  if(t>=542&&t<800){const z=t-542;if(z<190)boom(ax,ag-R*.6,R*2.9*(.6+.4*eo5(q(z,0,80))),13,sd,K_FIR,{lo:.42,ho:q(z,50,130)});wring(ax,ag,R*(1+3.4*eo(q(z,0,258))),R*.4*(1-q(z,0,258))+.3,R_DST,{sy:.36,er:q(z,90,160)});sparks(ax,ag-R*.5,24,z,{sd,sp:R*16,life:300,g:0,a0:-PI/2,aw:3.4,w:1.7,cols:K_EMB});foam(ax,ag,R*(1.2+1.4*eo(q(z,0,258))),R*.6,q(z,0,258),8,R*.5,R_DST,sd);}
  // 하늘로 솟구쳤다가 → 운석처럼
  {const u=q(t,542,240);if(u>0&&u<1){const e=eo(u),X=lerp(ax,lerp(ax,bx,.35),e),Y=lerp(ag-R*.7,TY,e),px=lerp(ax,lerp(ax,bx,.35),max(0,e-.45)),py=lerp(ag-R*.7,TY,max(0,e-.45));beam(px,py,X,Y,R*.85,R_FIR,{t,sp:.3,amp:115,tl:.9});spr(pyB(),X,Y,{rot:t*.03,sc:Bs*(1+.5*u)});}}
  {const u=q(t,800,tH-800);if(u>0&&u<1){const e=ei(u)*.55+u*.45,x0=bx-(bx>=W/2?1:-1)*R*3.4,X=lerp(x0,bx,e),Y=lerp(TY,by+R*.2,e),e2=max(0,e-.42),S2=Bs*(1.5+.9*u);ellA(bx,gy,R*(.7+1.3*u),R*(.2+.34*u),C('#1a0a04'),.55);focus(bx,by,R*3,t*.006,14,sd,C('#ffd27a'),.32*u);beam(lerp(x0,bx,e2),lerp(TY,by,e2),X,Y,R*1.55,R_FIR,{t,sp:.36,amp:120,tl:.9,hd:.3});sun(X,Y,R*1.35,t,R_SUN);spr(pyB(),X,Y,{rot:t*.03,sc:S2});sparks(X,Y,14,(t-800)%150,{sd:floor((t-800)/150)*29,sp:R*13,life:220,g:-R*10,cols:K_EMB,w:1.6});}}
  if(h>=0){pop(t,tH,'#fff0c0',.75,130);if(h<300)boom(bx,by,R*4.6*(.6+.4*eo5(q(h,0,120))),18,sd,K_FIR,{lo:.42,ho:q(h,100,190)});crack(bx,gy,R*3.9,eo3(q(h,0,190)),sd+3,h>800?K_CRK.slice(0,1):K_CRK,{n:9,w:2.1});blast(bx,by-R*.2,R*2.6,q(h,40,880),sd,R_EXP,R_SMK);for(let i=0;i<2;i++){const p=q(h,i*110,540);if(p>0&&p<1)wring(bx,gy,R*(1+5.4*eo(p)),R*.5*(1-p)+.4,i?R_GOL:R_FIR,{sy:.36,er:q(p,.35,.65),flow:i*31});}
   {const p=q(h,0,780);if(p<1){const x=bx+(bx>=W/2?-1:1)*R*6.2*p,y=by-R*.4-hump(p)*R*5+p*p*R*4;polar(x,y,spikes(11,floor(t/60)*7,R*.7,R*1.35*(1-p*.6),1.05,t*.1),null,R_FIR,{nz:N8,amp:80,flow:-t*.14,er:q(p,.5,.5)});spr(pyB(),x,y,{rot:h*.022,sc:Bs*1.05,er:q(p,.78,.22)});}}
   fring(bx,gy,R*3,R*.9,thin()?8:13,R*.32,R*2,t,R_FIR,sd+9,hump(q(h,60,1080)));bits(bx,by,thin()?9:16,h,{sd,sp:R*16,g:R*30,life:900,dr:.8,a0:-PI/2,aw:3},(x,y,r,i,k)=>rock(x,y,R*(.16+.24*r1(i+sd))*(1-k*.3),i+sd,r,K_LAV,{hot:.6,hc:K_EMB[1]}));sparks(bx,by,40,h,{sd,sp:R*20,life:820,g:R*6,dr:2.5,w:1.8,ln:70,cols:K_EMB});if(h<170)bloom(bx,by,R*5,'#ffb850',1-h/170);}
 },[[542,shk],[tH,shk],[tH+100,shk],[tH+230,shk],[tH,()=>lift(c.toEl,18,460)]]);
 return wait(1295);};
//# collisioncourse
/* 충돌 코스: 불타는 바퀴가 헛돌다가 돌진 → 들이받고 갈아붙이며 세 번 터져요 */
FX.collisioncourse=c=>{const m=mk(c),{ax,ay,bx,by,R,sd,ux,uy}=m,tH=675,gy=by+R*1.15,ag=ay+R*1.05,dr=bx>=ax?1:-1;
 const track=(k,f)=>{const n=thin()?8:13;for(let i=0;i<n;i++){const u=i/n;if(u>k)break;const x=lerp(ax,bx,u)+(r1(i+sd)-.5)*R*.5,y=lerp(ag,gy,u);flame(x,y,R*.36,R*(1+.7*r1(i*3))*f*min(1,(k-u)*8),t0+i*140,R_FIR,{sd:i,sp:.11});}};let t0=0;
 play(tH+1190,t=>{const h=t-tH;t0=t;dim(t,'#260a02',.44,0,tH+780,m);
  const spin=t<440?t*t*.000095:18.4+(t-440)*.075;
  if(t<470){const k=bk(q(t,0,220)),j=sin(t*.09)*R*.06*q(t,120,300);crack(ax,ag,R*2.2*eo(q(t,60,300)),1,sd,K_CRK,{n:6,w:1.6});for(let i=0;i<7;i++){const p=((t*.0042+i/7)%1);puff(ax-ux*R*(1+3*p)-dr*R*.6*p,ag+R*.1-uy*R*(.4+2*p)*.6-p*R*.8+r1(i)*R*.5,R*(.35+.5*p)*q(t,40,200),.1+p*.85,R_DST,i+sd,{nz:N8});}sparks(ax-dr*R*.6,ag,12,t%160,{sd:floor(t/160)*17,sp:R*13,life:220,g:0,a0:atan2(-uy*.4+.1,-ux-dr*.5),aw:1.2,w:1.5,cols:K_EMB});hal(ax,ay-R*.5,R*3.4,'#ff6a1c',.6*q(t,0,200));if(t<440)tire(ax,ay-R*.5+j,R*1.55*k,spin*dr,t);}
  const u=q(t,440,tH-440);if(u>0)track(eio(u),1-q(h,420,420));
  if(u>0&&u<1){const e=ei(u)*.6+u*.4,X=lerp(ax,bx,e),Y=lerp(ay-R*.5,by,e);focus(bx,by,R*3,t*.006,16,sd,C('#ffc27a'),.34);beam(X-ux*R*4*min(1,u*3),Y-uy*R*4*min(1,u*3),X,Y,R*1.35,R_FIR,{t,sp:.4,amp:120,tl:.9});tire(X,Y,R*(1.55+.5*u),spin*dr,t);}
  if(h>=0){const HT=[[0,0,3.4],[196,-1.1,3.6],[336,.5,5]];
   if(h<430){const f=q(h,336,94),jx=sin(h*.11)*R*.1,Y=by-R*.2-f*R*5;sparks(bx,by+R*1.1,18,h%130,{sd:floor(h/130)*23,sp:R*19,life:260,g:R*10,a0:atan2(-uy,-ux),aw:1.7,w:1.8,ln:70,cols:K_EMB});tire(bx+jx,Y,R*2.05*(1-.3*f),spin*dr,t,f);}
   crack(bx,gy,R*(2.4+1.8*q(h,196,240)),eo3(q(h,0,150)),sd+3,h>720?K_CRK.slice(0,1):K_CRK,{n:9,w:2});
   for(const[T0,ox,rr0]of HT){const z=h-T0,big=T0===336;if(z<0||z>620)continue;if(z<90)P.fill('#fff0c0',(big?.75:.4)*(1-z/90));if(z<(big?290:180))boom(bx+ox*R,by-(big?0:R*.2),R*rr0*(.6+.4*eo5(q(z,0,100))),big?19:13,sd+T0,K_FIR,{lo:.44,ho:q(z,big?100:50,big?180:120)});wring(bx+ox*R*.5,gy,R*(1+(big?5.4:3.6)*eo(q(z,0,480))),R*(big?.52:.36)*(1-q(z,0,480))+.4,R_FIR,{sy:.36,er:q(z,160,320),flow:T0&127});sparks(bx+ox*R,by,big?40:14,z,{sd:sd+T0,sp:R*(big?20:14),life:620,g:R*6,dr:2.6,w:1.8,ln:70,cols:K_EMB});}
   const z=h-336;if(z>0){blast(bx,by-R*.2,R*2.7,q(z,40,800),sd,R_EXP,R_SMK);fring(bx,gy,R*2.9,R*.85,thin()?7:12,R*.32,R*1.9,t,R_FIR,sd+9,hump(q(z,40,810)));bits(bx,by,thin()?9:16,z,{sd,sp:R*16,g:R*30,life:800,dr:.8,a0:-PI/2,aw:3},(x,y,r,i,k)=>rock(x,y,R*(.16+.24*r1(i+sd))*(1-k*.3),i+sd,r,K_LAV,{hot:.6,hc:K_EMB[1]}));if(z<160)bloom(bx,by,R*5.2,'#ffa850',1-z/160);}}
 },[[tH,shk],[871,shk],[1011,shk],[1120,shk],[1011,()=>lift(c.toEl,20,460)]]);
 return wait(1592);};
//# sunsteel
/* 메테오 드라이브: 강철빛 태양이 떠올라 → 유성이 되어 내리꽂히고 → 눈부신 태양으로 타올라요 */
const R_STS=ramp(['','#5a2a08','#b8641a','#ffb02e','#ffe07a','#fff8d8','#ffffff'],[10,48,92,142,190,226]),R_MAN=ramp(['','#9a4a0a','#ff9a1c','#ffc23a','#ffe07a','#fff8d8'],[4,26,76,130,190]),K_SST=['#5a2a08','#ffa21c','#ffd65a','#fff6cc','#ffffff'].map(C);
FX.sunsteel=c=>{const m=mk(c),{ax,ay,bx,by,R,sd,ux,uy}=m,tH=1076,gy=by+R*1.15,Y0=ay-R*1.4;
 const mane=(x,y,r,t,er)=>{polar(x,y,spikes(12,3,r*1.12,r*1.95,.95,t*.035),null,R_MAN,{er,amp:20,nz:N16});polar(x,y,spikes(12,9,r*1.05,r*1.5,.95,-t*.05+10),null,R_GOL,{er});};
 play(tH+1700,t=>{const h=t-tH;dim(t,'#2a1404',.56,0,tH+1120,m);
  if(t<760){const k=eo(q(t,0,420)),f=1-q(t,690,70),r=R*1.7*k*(1+.03*sin(t*.03));hal(ax,Y0,r*3,'#ffc24a',.8*f);if(t<690){mane(ax,Y0,r,t,0);ball(ax,Y0,r,R_STS,{spin:t*.05,tw:1.4,amp:70,flow:-t*.03,fr:.03});wring(ax,Y0,r*1.04,R*.13,R_GOL,{wb:.2,flow:t*.05});for(let i=0;i<8;i++){const a=t*.0035+i*PI/4,d=r*(2.35-.3*sin(t*.01));chip(ax+cos(a)*d,Y0+sin(a)*d,a,R*.26*k,K_STL);}}gather(ax,Y0,R*4.6,34,q(t,20,660),['#ffffff','#ffe07a','#ffb02e'].map(C),sd,{tw:2.2});wring(ax,ag2(),R*2.7*k,R*.26*(1-q(t,300,390))+.3,R_GOL,{sy:.38,flow:t*.04});}
  function ag2(){return ay+R*1.05;}
  const u=q(t,690,tH-690);if(u>0&&u<1){const up=min(1,u*2.6),e=u<.38?0:ei((u-.38)/.62),TX=lerp(ax,bx,.15),TYY=min(Y0,by)-R*4.6,X=u<.38?lerp(ax,TX,eo(up)):lerp(TX,bx,e),Y=u<.38?lerp(Y0,TYY,eo(up)):lerp(TYY,by,e),dx=u<.38?0:bx-TX,dy=u<.38?-1:by-TYY,l=hypot(dx,dy)||1,vx=dx/l,vy=dy/l,r=R*(1.25+.55*u),T=R*(2.5+3.4*u);focus(bx,by,R*3.2,t*.006,20,sd,C('#ffe8a0'),.4*q(u,.4,.3));beam(X-vx*T,Y-vy*T,X+vx*r*.4,Y+vy*r*.4,r*1.25,R_STS,{t,sp:.42,amp:115,tl:.9,hd:.25});ball(X,Y,r,R_STS,{spin:t*.3,tw:2,amp:50,fr:.03});const a=atan2(vy,vx);slash(X-vx*r*.5,Y-vy*r*.5,r*2.1,((a/TAU*256-46)%256+256)&255,92,r*.42,1,0,R_GOL,{});sparks(X,Y,12,(t-690)%140,{sd:floor((t-690)/140)*29,sp:R*13,life:220,g:0,cols:K_LIT.slice().reverse(),w:1.6});}
  if(h>=0){pop(t,tH,'#fffbe0',.9,170);crack(bx,gy,R*4.3,eo3(q(h,0,200)),sd+3,h>1000?[K_SST[0]]:[K_SST[0],K_SST[1],K_SST[3]],{n:10,w:2.2});const k=bk(q(h,40,260)),f=q(h,820,420),r=R*2.05*k*(1+.05*sin(t*.03))*(1-f*.4);
   for(let i=0;i<3;i++){const p=q(h,i*130,600);if(p>0&&p<1)wring(bx,i===1?by:gy,R*(1+(6-i*.5)*eo(p)),R*(.56-.1*i)*(1-p)+.4,i===1?R_STS:R_GOL,{sy:i===1?1:.36,er:q(p,.32,.68),flow:i*29});}
   if(f<1){hal(bx,by,R*5.6,'#ffc24a',.85*(1-f));for(let i=0;i<10;i++){const a=i/10*TAU+h*.0007+.2*r1(i),L0=r*1.7,L=R*(4.4+1.9*(i%2)+.5*sin(t*.02+i*2))*k*(1-f),cx=cos(a),cy=sin(a),w0=R*.17*(1-f);if(L>L0){const M2=lerp(L0,L,.3),p=(u,v)=>[bx+cx*u-cy*v,by+cy*u+cx*v];poly([p(L0,0),p(M2,-w0),p(L,0),p(M2,w0)],i%2?K_SST[2]:K_SST[3]);poly([p(L0+2,0),p(M2,-w0*.4),p(L*.86,0),p(M2,w0*.4)],WHT);}}mane(bx,by,r,t,f);ball(bx,by,r,R_STS,{spin:-t*.07,tw:1.8,amp:80,flow:-t*.06,fr:.04,ga:40*(1-q(h,0,500))});}
   if(h<260)boom(bx,by,R*5.2*(.6+.4*eo5(q(h,0,130))),20,sd,K_SST,{lo:.4,ho:q(h,90,170)});
   bits(bx,by,thin()?14:26,h,{sd,sp:R*18,g:R*20,life:1150,dr:1.2,a0:-PI/2,aw:4.4},(x,y,rr2,i,kk)=>chip(x,y,rr2,R*(.18+.3*r1(i+sd))*(1-kk*.4),i%3?K_STL:K_GLD));sparks(bx,by,46,h,{sd,sp:R*21,life:1000,g:R*3,dr:2.5,w:1.9,ln:75,cols:[WHT,K_SST[3],K_SST[2],K_SST[1]]});for(let i=0;i<16;i++){const p=((h*.0008+r1(i*7+sd))%1),fd=min(1,(1-p)*4)*q(h,300,300)*(1-q(h,1300,360));if(fd>.1)twk(bx+(r1(i*3+sd)-.5)*R*8,gy-p*R*6.5,1+(i%3)*fd,K_SST[3],K_SST[2]);}if(h<200)bloom(bx,by,R*6,'#fff0b0',1-h/200);}
 },[[tH,shk],[tH+110,shk],[tH+240,shk],[tH,()=>lift(c.toEl,14,520)]]);
 return wait(2309);};
//# 용그림2
const K_DRA=['#2a0a5a','#c0307a','#ff8a3a','#ffe27a','#ffffff'].map(C),K_DSP=['#ffffff','#ffe27a','#ff8a3a','#c0307a'].map(C),R_EME=ramp(['','#04301e','#0c7a40','#27c964','#7df08a','#d8ffc0','#ffffff'],[14,58,108,160,206,240]),K_EME=['#04301e','#0f8a4a','#3fe07a','#c8ffb0','#ffffff'].map(C),K_ESP=['#ffffff','#c8ffb0','#3fe07a','#0f8a4a'].map(C),
 R_HYP=ramp(['','#5a1204','#c83a08','#ff8a18','#ffc836','#fff0a0','#ffffff'],[14,54,100,150,200,236]),K_HYP=['#5a1204','#ff7a14','#ffc836','#fff0a0','#ffffff'].map(C),
 R_PRL=ramp(['','#4a1058','#a83ab8','#f078d8','#ffb8ee','#ffe8fa','#ffffff'],[14,58,108,160,206,240]),K_PRL=['#4a1058','#c04ac8','#ff9ae8','#ffe0fa','#ffffff'].map(C),K_PSP=['#ffffff','#ffe0fa','#ff9ae8','#c04ac8'].map(C);
/* 길을 따라 굵어지는 리본. f(u)=[x,y,(앞뒤)] · u0 꼬리 ~ u1 머리 · side 1이면 앞쪽만, -1이면 뒤쪽만 */
function rib(f,u0,u1,w,cs,n,side){n=n||24;const P0=[];for(let i=0;i<=n;i++)P0.push(f(lerp(u0,u1,i/n)));const m=cs.length,wv=i=>{const v=i/n;return w*min(1,v*1.25)*min(1,(1-v)*6);};for(let l=0;l<m;l++)for(let i=1;i<=n;i++){if(side&&(P0[i][2]>0?1:-1)!==side)continue;const g=1-l/(m-.3),a=wv(i-1)*g,b=wv(i)*g;if(max(a,b)<.45&&l)continue;tap(P0[i-1][0],P0[i-1][1],P0[i][0],P0[i][1],a+.2,b+.2,cs[l]);}}
/* 엄니: 위아래에서 다물리는 이빨 줄. gap 벌어진 거리 */
function fangs(x,y,w,gap,s,cs,a){for(const d of[-1,1])for(let i=0;i<7;i++){const f=(i-3)/3,X=x+f*w,B=y+d*(gap+s*.1-abs(f)*abs(f)*s*.35),L=s*(abs(i-3)===2?1.55:1-.2*abs(f)),q2=w/7*1.02;poly([[X-q2-1,B+d*1.4],[X+q2+1,B+d*1.4],[X+f*s*.12,B-d*(L+2)]],cs[0]);poly([[X-q2,B],[X+q2,B],[X+f*s*.12,B-d*L]],cs[2]);poly([[X-q2,B],[X-q2*.1,B],[X+f*s*.12,B-d*L]],cs[3]);poly([[X-q2*.8,B],[X-q2*.5,B],[X+f*s*.12,B-d*L*.9]],cs[4]);}}
/* 광선을 감싸는 고리: 광선에 수직으로 선 타원. front 앞쪽 반/뒤쪽 반 */
function hoop(x,y,ux,uy,r,w,cs,front){const n=14;for(let l=0;l<cs.length;l++){let p0=null;for(let i=0;i<=n;i++){const a=(front?0:PI)+i/n*PI,p=[x-uy*cos(a)*r+ux*sin(a)*r*.34,y+ux*cos(a)*r+uy*sin(a)*r*.34],z=w*(1-l/cs.length);if(p0)tap(p0[0],p0[1],p[0],p[1],z,z,cs[l]);p0=p;}}}
/* 찢어진 공간: 틈 너머로 별하늘이 보여요 */
const K_SPA=['#0a0626','#1c1052','#46208c','#a03cc0'].map(C);
const RFT=Float64Array.from({length:257},(_,i)=>pow(max(0,1-pow((i-128)/128,2)),.75));
function rift(x,y,a,L,w,t,sd,o){if(w<.4)return;const c=cos(a),s=sin(a),M=w*1.5+4,X=abs(c)*L+abs(s)*M,Y=abs(s)*L+abs(c)*M,sl=abs(s)>.02,t1=t*.018,t2=t*.02,tw=(t*.01);
 for(let py=max(0,floor(y-Y)),y1=min(H-1,ceil(y+Y));py<=y1;py++){let A=max(0,floor(x-X)),B=min(W-1,ceil(x+X));if(sl){const m=x+(py-y)*c/s,h=abs(M/s);A=max(A,floor(m-h));B=min(B,ceil(m+h));}
  const dy=py-y,r1_=((py+t*.012)&127)<<7,r2=((py*1.3)&127)<<7;for(let px=A,i=py*W+A;px<=B;px++,i++){const dx=px-x,u=(dx*c+dy*s)/L;if(u<-1||u>1)continue;const v=-dx*s+dy*c,e=v<0?-v:v;if(e>M)continue;const lim=w*RFT[(u*128+128.5)|0]+(N8[(((u*L*1.6+sd)|0)&127)<<7|(v>0?90:20)]/255-.4)*w*.55*(1-u*u);if(e>lim+2.2)continue;
   if(e>lim+.8){D[i]=K_PRL[1];continue;}if(e>lim-1.1){D[i]=K_PRL[4];continue;}if(e>lim-2.4){D[i]=K_PRL[2];continue;}const h=(px*73+py*151+((px*py)&63)*7)&1023;if(h>1006){D[i]=((tw+h)|0)%5?WHT:K_PRL[2];continue;}
   const n=N32[r1_|((px-t1)&127)]*.6+N16[r2|((px*1.3+t2)&127)]*.4;D[i]=K_SPA[n>182?3:n>142?2:n>104?1:0];}}}
//# outrage
/* 역린: 분노한 용의 기운이 이리저리 날뛰다 → 연달아 할퀴고 → 엄니로 콱! */
FX.outrage=c=>{const m=mk(c),{ax,ay,bx,by,R,sd,ux,uy}=m,tH=1763,gy=by+R*1.15,sx=(sd&1)?1:-1,B=(u)=>{const v=1-u,x1=W/2+sx*W*.85,x2=W/2-sx*W*.85;return[v*v*v*ax+3*v*v*u*x1+3*v*u*u*x2+u*u*u*bx,v*v*v*(ay-R*.6)+3*v*v*u*lerp(ay,by,.2)+3*v*u*u*lerp(ay,by,.75)+u*u*u*by];},HT=[[1090,-1.5,-.5,.75],[1465,1.4,.2,PI-.75],[1675,0,0,PI/2]];
 play(tH+1150,t=>{const h=t-tH;dim(t,'#1c0426',.55,0,tH+780,m);
  if(t<430){const k=q(t,0,260),f=1-q(t,370,60);for(let i=0;i<9;i++){const o=(i-4)/4;flame(ax+o*R*1.7,ay+R*1.2-abs(o)*2,R*.42,R*(2.7+1.1*r1(i)-1.3*abs(o))*k*f,t+i*120,R_DRA,{sd:i,sp:.14});}hal(ax,ay-R,R*3.8,'#e0407a',.65*k*f);crack(ax,ay+R*1.1,R*2.6*eo(k),1,sd,[K_DRA[0],K_DRA[1],K_DRA[3]],{n:7,w:1.6});for(let i=0;i<3;i++){const p=q(t,90+i*80,300);if(p>0&&p<1)wring(ax,ay-R*.5,R*(1+4*eo(p)),R*.42*(1-p)+.3,R_DRA,{er:q(p,.4,.6),flow:i*31});}for(let i=0;i<2;i++)if(r1(floor(t/60)+i*9)>.4){const a=r1(floor(t/60)*3+i)*TAU;bolt(ax+cos(a)*R,ay+sin(a)*R,ax+cos(a)*R*2.7,ay+sin(a)*R*2.5,1,floor(t/60)*7+i,[K_DRA[1],K_DRA[3]],{br:1});}}
  // 화면을 휘젓고 다니는 용의 기운
  {const u=q(t,380,710);if(u>0&&u<1){const e=eio(u),p=B(e),z=B(max(0,e-.02));rib(B,max(0,e-.42),e,R*1.25,K_DRA,30);for(let s=0;s<2;s++)rib(v=>{const b=B(v),b2=B(min(1,v+.01)),d=atan2(b2[1]-b[1],b2[0]-b[0])+PI/2,o=sin(v*30-t*.02+s*PI)*R*1.35;return[b[0]+cos(d)*o,b[1]+sin(d)*o];},max(0,e-.3),e,R*.22,[K_DRA[1],K_DRA[3]],26);polar(p[0],p[1],spikes(13,floor(t/60)*7,R*1.1,R*2.1,1.1,t*.1),null,R_DRA,{nz:N8,amp:80,flow:-t*.15});ball(p[0],p[1],R*1.05,R_DRA,{spin:t*.3,tw:2,amp:60});sparks(p[0],p[1],12,(t-380)%160,{sd:floor((t-380)/160)*23,sp:R*12,life:260,g:0,w:1.6,cols:K_DSP});}}
  // 날뛰며 몰아치기
  if(t>=1090&&h<0){const w0=t-1090,sp=.011+.000012*w0,f=a=>{const r=R*(2.9-.5*sin(a*.7));return[bx+cos(a)*r,by+sin(a)*r*.62+sin(a*.5)*R*.6,sin(a)];},a=w0*sp;const g=q(t,1660,90);if(g<1){rib(v=>f(v),a-2.6,a,R*.75*(1-g),K_DRA,24,-1);for(const T of HT)hit(T,t);rib(v=>f(v),a-2.6,a,R*.75*(1-g),K_DRA,24,1);const p=f(a);ball(p[0],p[1],R*.8*(1-g),R_DRA,{spin:t*.3,amp:60});}else for(const T of HT)hit(T,t);}
  function hit(T,t){const z=t-T[0];if(z<0||z>330)return;const x=bx+T[1]*R,y=by+T[2]*R;if(z<70)P.fill('#ffb0c8',.34*(1-z/70));if(z<170)boom(x,y,R*3.1*(.6+.4*eo5(q(z,0,80))),13,sd+T[0],K_DRA,{lo:.42,ho:q(z,50,120)});claw(x,y,T[3],R*5.8,R*.44*(z<60?1.4:1),eo3(q(z,0,80)),1-q(z,110,200),3,K_DRA.slice(0,1).concat(K_DRA.slice(2)),T[1]<0?.1:-.1);sparks(x,y,14,z,{sd:sd+T[0],sp:R*16,life:330,g:0,w:1.6,cols:K_DSP});crack(bx,gy,R*3*q(z,0,140),1,sd+5,[K_DRA[0],K_DRA[1]],{n:7,w:1.7});}
  if(t>=1560&&h<150){const o=q(t,1560,130),s=ei3(q(t,1690,tH-1690)),f=q(h,40,110);if(f<1)fangs(bx,by,R*2.7,lerp(R*(4.4*bk(o)),R*.28,s)+f*R*1.2,R*1.9*bk(o)*(1-f*.4),K_DRA);}
  if(h>=0){pop(t,tH,'#ffe0c8',.8,140);if(h<300)boom(bx,by,R*5*(.6+.4*eo5(q(h,0,130))),20,sd,K_DRA,{lo:.42,ho:q(h,100,190)});crack(bx,gy,R*4.1,eo3(q(h,0,160)),sd+5,h>760?[K_DRA[0]]:[K_DRA[0],K_DRA[1],K_DRA[3]],{n:9,w:2.1});blast(bx,by-R*.2,R*2.8,q(h,50,840),sd,R_DRAs,R_TXS);for(let i=0;i<3;i++){const p=q(h,i*90,560);if(p>0&&p<1)wring(bx,i===1?by:gy,R*(1+5.6*eo(p)),R*(.54-.1*i)*(1-p)+.4,R_DRA,{sy:i===1?1:.36,er:q(p,.32,.68),flow:i*31});}fring(bx,gy,R*3,R*.9,thin()?7:12,R*.32,R*2,t,R_DRA,sd+9,hump(q(h,120,900)));sparks(bx,by,44,h,{sd,sp:R*20,life:850,g:R*5,dr:2.5,w:1.9,ln:72,cols:K_DSP});if(h<180)bloom(bx,by,R*5.4,'#ff8ab0',1-h/180);}
 },[[90,shk],[1090,shk],[1465,shk],[1675,shk],[tH,shk],[tH+110,shk],[tH+240,shk]]);
 return wait(1876);};
//# dragonascent
/* 용의 승천: 에메랄드 회오리를 타고 하늘로 솟았다가 → 금빛 고리를 꿰며 내리꽂혀요 */
FX.dragonascent=c=>{const m=mk(c),{ax,ay,bx,by,R,sd}=m,tH=1300,gy=by+R*1.15,TY=-R*3.4,x0=bx-(bx>=W/2?1:-1)*R*4.2;
 const ringG=(x,y,r,t,a)=>{wring(x,y,r,max(1,r*.09),R_GOL,{wb:.15,flow:t*.05,er:1-a});for(let i=0;i<8;i++){const b=i*PI/4+t*.004,p=[x+cos(b)*r*1.18,y+sin(b)*r*1.18];if(a>.5)disc(p[0],p[1],max(1,r*.07),K_GLD[3]);}};
 play(tH+1150,t=>{const h=t-tH;dim(t,'#04241a',.52,0,tH+760,m);
  if(t<560){const k=q(t,0,300),f=1-q(t,420,140);twister(ax,ay+R*1.3,R*(2.4+2.4*k),R*.9,R*2.1*eo(k),t,R_EME,{er:1-f,turns:4,gap:.56,sp:.016});hal(ax,ay-R*.5,R*3.4,'#3fe07a',.6*k*f);for(let i=0;i<3;i++){const p=q(t,i*80,330);if(p>0&&p<1)wring(ax,ay,R*(1+4*eo(p)),R*.4*(1-p)+.3,i%2?R_GOL:R_EME,{er:q(p,.4,.6),flow:i*31});}gather(ax,ay,R*3.6,22,q(t,0,400),K_ESP,sd,{tw:2.4});}
  // 하늘로
  {const u=q(t,390,420);if(u>0&&u<1){const e=eo(u)*1.45,y1=ay-R*.4,f=s=>v=>[lerp(ax,W/2,min(1,v)*.4)+sin(v*13+s*PI)*R*1.5*(1-.35*v),lerp(y1,TY,v),cos(v*13+s*PI)];const X=lerp(ax,W/2,min(1,e)*.4),Yh=lerp(y1,TY,e);beam(X,lerp(y1,TY,max(0,e-.6)),X,Yh,R*.8,R_EME,{t,sp:.4,amp:110,tl:.8});for(const s of[0,1])rib(f(s),max(0,e-.55),e,R*.5,[K_EME[0],K_EME[1],K_EME[3]],28);for(let i=0;i<3;i++){const y=lerp(y1,TY,.25+i*.25),p=q(e,.25+i*.25,.34);if(p>0&&p<1)ringG(X,y,R*(.8+1.5*eo(p)),t,1-p);}}}
  // 내리꽂기
  {const u=q(t,830,tH-830);if(u>0&&u<1){const e=ei(u)*.6+u*.4,X=lerp(x0,bx,e),Y=lerp(TY,by,e),dx=bx-x0,dy=by-TY,l=hypot(dx,dy),vx=dx/l,vy=dy/l,T=R*(3.4+3*u),a=atan2(vy,vx);ellA(bx,gy,R*(.6+1.3*u),R*(.2+.34*u),K_EME[0],.5);focus(bx,by,R*3,t*.006,18,sd,K_EME[3],.36*u);for(let i=0;i<3;i++){const g=.3+i*.27,p=q(e,g-.02,.34);if(p>0)ringG(lerp(x0,bx,g),lerp(TY,by,g),R*(1.5+1.6*eo(p)),t,1-p);}drill(X-vx*T,Y-vy*T,X+vx*R*1.4,Y+vy*R*1.4,z=>R*(.3+1.75*sin(min(1,z*1.12)*PI*.6))*(z>.86?(1-z)*7:1),t,R_EME,{mw:R*2.3,n:2,pt:.055,sp:.024,gap:.5});beam(X-vx*T*.9,Y-vy*T*.9,X+vx*R*.6,Y+vy*R*.6,R*.7,R_EME,{t,sp:.45,amp:90,tl:.9});const p=(v,w)=>[X+vx*v-vy*w,Y+vy*v+vx*w];poly([p(-R*1.1,-R*1.05),p(R*2.1,0),p(-R*1.1,R*1.05),p(-R*.5,0)],K_EME[0]);poly([p(-R*.9,-R*.85),p(R*1.8,0),p(-R*.4,0)],K_EME[3]);poly([p(-R*.9,R*.85),p(R*1.8,0),p(-R*.4,0)],K_EME[2]);poly([p(-R*.1,-R*.2),p(R*1.4,0),p(-R*.1,R*.2)],WHT);}}
  if(h>=0){pop(t,tH,'#e8ffd8',.75,130);{const f=1-q(h,260,420);if(f>0)pillar(bx,0,gy,R*1.5*eo(q(h,0,120))*(.5+.5*f),[K_EME[1],K_EME[2],K_EME[3],WHT],t,{a:f*.94});}if(h<280)boom(bx,by,R*4.7*(.6+.4*eo5(q(h,0,120))),18,sd,K_EME,{lo:.42,ho:q(h,90,180)});crack(bx,gy,R*4,eo3(q(h,0,180)),sd+3,h>760?[K_EME[0]]:[K_EME[0],K_EME[1],K_EME[3]],{n:9,w:2});
   for(let i=0;i<3;i++){const p=q(h,i*100,580);if(p>0&&p<1)wring(bx,gy,R*(1+(5.8-i*.6)*eo(p)),R*(.52-.1*i)*(1-p)+.4,i===1?R_GOL:R_EME,{sy:.36,er:q(p,.35,.65),flow:i*29});}{const p=q(h,40,620);if(p<1)ringG(bx,by,R*(1.6+3*eo(p)),t,1-ei(p));}for(let i=0;i<8;i++){const a=(i+.5*r1(i+sd))/8*TAU,p=q(h,30+i%3*22,560);if(p>0&&p<1)gale(bx+cos(a)*R*(1.2+4.4*eo(p)),by+sin(a)*R*(1.2+4*eo(p)),R*1.6,a,max(0,p*1.2-.3),R_EME);}foam(bx,gy,R*(1.3+2.5*eo(q(h,0,560))),R*.9,q(h,0,760),13,R*.66,R_DST,sd);bits(bx,by,thin()?12:22,h,{sd,sp:R*17,g:R*22,life:980,dr:1.1,a0:-PI/2,aw:4.2},(x,y,r,i,k)=>chip(x,y,r,R*(.16+.28*r1(i+sd))*(1-k*.4),i%4?K_EME:K_GLD));sparks(bx,by,38,h,{sd,sp:R*20,life:800,g:R*4,dr:2.6,w:1.8,ln:72,cols:K_ESP});if(h<170)bloom(bx,by,R*5,'#8affa0',1-h/170);}
 },[[tH,shk],[tH+100,shk],[tH+230,shk],[tH,()=>lift(c.toEl,16,480)]]);
 return wait(1444);};
//# hyperbeam
/* 파괴광선: 기운을 있는 대로 끌어모아 → 고리를 두른 거대한 광선 → 버섯구름 */
FX.hyperbeam=c=>{const m=mk(c),{ax,ay,bx,by,R,sd,ux,uy}=m,tH=1482,gy=by+R*1.15,ox=ax+ux*R*.8,oy=ay-R*.5+uy*R*.8;
 play(tH+1450,t=>{const h=t-tH;dim(t,'#220802',.58,0,tH+1050,m);
  if(t<tH+80){const k=q(t,0,500),f=1-q(t,tH-40,120),r=R*(.3+1.15*eo(k)+.07*sin(t*.06))*f;crack(ax,ay+R*1.1,R*3*eo(k),f,sd,[K_HYP[0],K_HYP[1],K_HYP[3]],{n:8,w:1.8});bits(ax,ay+R*1.1,thin()?7:13,t%700,{sd:sd+floor(t/700)*31,sp:R*2,g:-R*9,life:720,rx:R*2.6,ry:R*.6,a0:-PI/2,aw:1},(x,y,ro,i,kk)=>rock(x,y,R*(.14+.18*r1(i+sd))*(1-kk*.5)*f,i+sd,ro,K_RCK));if(t<560){for(let i=0;i<4;i++){const z=1-((t*.0026+i/4)%1);wring(ox,oy,r+R*3.4*z,R*.34*(1-z)+.3,R_HYP,{er:.5*z,flow:i*31});}gather(ox,oy,R*4.4,36,q(t,20,500),[WHT,K_HYP[3],K_HYP[2]],sd,{tw:.8});}hal(ox,oy,R*3.6,'#ff9a2a',.75*f*k);sun(ox,oy,r,t,R_HYP,{rc:R_HYP});for(let i=0;i<2;i++)if(r1(floor(t/60)+i*9)>.35){const a=r1(floor(t/60)*3+i)*TAU;bolt(ox+cos(a)*r,oy+sin(a)*r,ox+cos(a)*r*2.6,oy+sin(a)*r*2.6,1,floor(t/60)*7+i,[K_HYP[1],K_HYP[4]],{br:1});}}
  const u=q(t,532,170),f=q(t,tH-10,200);if(u>0&&f<1){const e=eo(u),X=lerp(ox,bx+ux*R,e),Y=lerp(oy,by+uy*R,e),w=R*(1.05+.75*q(t,700,tH-700)+.08*sin(t*.08))*(1-f),HP=[];for(let i=0;i<5;i++){const p=((t*.0024+i/5)%1);if(p<e-.04)HP.push([lerp(ox,bx,p),lerp(oy,by,p),w*(1.35+.75*p)]);}for(const o of HP)hoop(o[0],o[1],ux,uy,o[2],R*.13,[K_HYP[1],K_HYP[2]],uy>0);beam(ox,oy,X,Y,w*1.25,R_HYP,{t,sp:.44,amp:115,fu:.9,hd:u<1?.45:.12,tl:.06});for(const o of HP)hoop(o[0],o[1],ux,uy,o[2],R*.16,[K_HYP[1],K_HYP[3]],uy<=0);
   if(u>=1){const g=q(t,702,700);crack(bx,gy,R*3.8*g,1,sd+3,[K_HYP[0],K_HYP[1],K_HYP[3]],{n:9,w:2});boom(bx,by,R*(2+1.3*g+.3*sin(t*.09)),14,floor(t/60)*7,K_HYP,{lo:.5});for(let i=0;i<2;i++){const p=((t*.0032+i/2)%1);wring(bx,by,R*(1.6+3.6*p),R*.4*(1-p)+.3,R_HYP,{er:.1+p*.7,flow:i*31+floor(t/312)*7});}sparks(bx,by,20,(t-702)%240,{sd:floor((t-702)/240)*41,sp:R*19,life:260,g:0,w:1.8,ln:70,cols:[WHT,K_HYP[3],K_HYP[2],K_HYP[1]]});}}
  if(h>=0){pop(t,tH,'#fff4c8',.85,150);if(h<310)boom(bx,by,R*5.3*(.6+.4*eo5(q(h,0,130))),20,sd,K_HYP,{lo:.42,ho:q(h,110,200)});crack(bx,gy,R*4.4,1,sd+3,h>900?[K_HYP[0]]:[K_HYP[0],K_HYP[1],K_HYP[3]],{n:9,w:2.2});
   // 버섯구름
   const kk=q(h,60,1240),up=eo(q(h,60,620));if(kk>0&&kk<1){for(let i=0;i<6;i++)puff(bx+(r1(i+sd)-.5)*R*1.2,gy-up*R*(i/5)*3.1,R*(1-.32*sin(i/5*PI)),min(.98,kk*(1.02+.04*r1(i))),R_EXP,i+sd,{hot:1.1*(1-kk)});blast(bx,gy-up*R*3.3,R*(1.5+.95*up),min(.97,kk*.92),sd,R_EXP,R_SMK);wring(bx,gy-up*R*2.3,R*(1.2+1.9*up),R*.3*(1-kk)+.3,R_HYP,{sy:.3,er:q(kk,.35,.5)});}
   for(let i=0;i<3;i++){const p=q(h,i*90,620);if(p>0&&p<1)wring(bx,gy,R*(1+(6.2-i*.6)*eo(p)),R*(.58-.12*i)*(1-p)+.4,i===1?R_DST:R_HYP,{sy:.36,er:q(p,.35,.65),flow:i*29});}foam(bx,gy,R*(1.4+3*eo(q(h,0,640))),R*1,q(h,0,860),14,R*.8,R_DST,sd);bits(bx,by,thin()?10:18,h,{sd,sp:R*18,g:R*28,life:1050,dr:.9,a0:-PI/2,aw:3},(x,y,r,i,k)=>rock(x,y,R*(.18+.28*r1(i+sd))*(1-k*.3),i+sd,r,K_LAV,{hot:.5,hc:K_HYP[2]}));sparks(bx,by,46,h,{sd,sp:R*21,life:900,g:R*4,dr:2.5,w:1.9,ln:75,cols:[WHT,K_HYP[3],K_HYP[2],K_HYP[1]]});if(h<200)bloom(bx,by,R*5.8,'#ffcf70',1-h/200);}
 },[[702,shk],[960,shk],[1220,shk],[tH,shk],[tH+120,shk],[tH+280,shk]]);
 return wait(1689);};
//# spacialrend
/* 공간격: 진주빛 칼날이 공간을 찢어 → 틈 너머 별하늘이 열리고 → 유리처럼 산산조각 나요 */
FX.spacialrend=c=>{const m=mk(c),{ax,ay,bx,by,R,sd}=m,tH=365,T2=697-tH,T3=847-tH,gy=by+R*1.15;
 play(tH+1580,t=>{const h=t-tH,z=h-T3;dim(t,'#1a0628',.55,0,tH+1160,m);
  if(t<430){const k=bk(q(t,0,240)),f=1-q(t,330,100);if(f>0){ball(ax,ay-R*.5,R*1.15*k*f,R_PRL,{spin:t*.1,tw:1.4,amp:46,flow:-t*.03,fr:.02,ga:30});for(let i=0;i<2;i++)wring(ax,ay-R*.5,R*(1.7+.45*i)*k,R*.12*f,R_PRL,{sy:i?.9:.34,wb:.3,flow:t*(i?-.06:.08)});hal(ax,ay-R*.5,R*3.2,'#ff9ae8',.65*k*f);gather(ax,ay-R*.5,R*3.8,26,q(t,0,330),K_PSP,sd,{tw:2.4});}for(let i=0;i<4;i++){const p=q(t,250+i*14,130);if(p>0&&p<1)gale(lerp(ax,bx,p),lerp(ay,by,p),R*(1.2+.5*i),m.ang,p*.4,R_PRL);}}
  if(h>=0){pop(t,tH,'#ffe8fa',.6,100);if(z>=0&&z<130)P.fill('#ffffff',.8*(1-z/130));const cl2=1-ei(q(z,20,520));
   const op=(T0,a,L)=>{const k=eo5(q(h,T0,150)),w=R*1.35*k*(z<0?1+.08*sin(t*.03):(1+.3*eo(q(z,0,60)))*cl2);if(k>0&&w>.4&&h<T3+560)rift(bx,by,a,R*L*(.3+.7*k),w,t,sd+T0);if(h>=T0&&h<T0+110)claw(bx,by,a,R*L*2.1,R*.8*(1-q(h,T0,110)),1,1,1,[K_PRL[2],K_PRL[3],WHT],.02);};
   op(0,-.86,4.9);op(T2,PI+.86,4.9);
   for(const T0 of[0,T2]){const y=h-T0;bits(bx,by,thin()?9:16,y,{sd:sd+T0,sp:R*14,g:R*12,life:720,dr:1.9,rx:R*2,ry:R*2},(x,Y,r,i,k)=>chip(x,Y,r,R*(.2+.34*r1(i+sd))*(1-k*.5),K_PRL));sparks(bx,by,16,y,{sd:sd+T0+9,sp:R*17,life:380,g:0,w:1.5,cols:K_PSP});}
   if(z<0&&h>T2)focus(bx,by,R*3.4,t*.006,16,sd,K_PRL[3],.3);
   if(z>=0){if(z<270)boom(bx,by,R*4.8*(.6+.4*eo5(q(z,0,120))),18,sd,K_PRL,{lo:.4,ho:q(z,40,190)});for(let i=0;i<3;i++){const p=q(z,i*80,560);if(p>0&&p<1)wring(bx,by,R*(1.2+(5.6-i*.7)*eo(p)),R*(.5-.1*i)*(1-p)+.4,i===1?R_VIO:R_PRL,{er:q(p,.32,.68),flow:i*31});}bits(bx,by,thin()?16:30,z,{sd,sp:R*19,g:R*14,life:1050,dr:1.7,rx:R*1.6,ry:R*1.6},(x,y,r,i,k)=>{const s=R*(.24+.44*r1(i+sd))*(1-k*.5),f=(a,d)=>[x+cos(r+a)*d,y+sin(r+a)*d];if(i%3){chip(x,y,r,s*.8,K_PRL);return;}poly([f(0,s*1.3+1.2),f(1.9,s+1.2),f(3.3,s*1.1+1.2),f(4.8,s*.8+1.2)],K_PRL[3]);poly([f(0,s*1.3),f(1.9,s),f(3.3,s*1.1),f(4.8,s*.8)],K_SPA[1+i%2]);pset(x,y,WHT);pset(x+s*.4,y-s*.3,K_PRL[2]);});sparks(bx,by,36,z,{sd,sp:R*20,life:760,g:R*2,dr:2.6,w:1.7,ln:70,cols:K_PSP});for(let i=0;i<12;i++){const p=q(z,120+i*34,620);if(p>0&&p<1)twk(bx+(r1(i*3+sd)-.5)*R*8,by+(r1(i*5+sd)-.5)*R*6.5,3*sin(p*PI),WHT,K_PRL[2]);}if(z<170)bloom(bx,by,R*5.2,'#ff9ae8',1-z/170);}}
 },[[tH,shk],[697,shk],[847,shk],[960,shk]]);
 return wait(1509);};
//# 별그림
const R_LIT2=ramp(['','#fff6c0','#ffffff','#ffffff']),K_YEL=['#7a5a04','#f0c01c','#fff07a','#ffffff'].map(C),K_SKY=['#3a6a8a','#a8dcf4','#e8fbff','#ffffff'].map(C),R_SOL=ramp(['','#2f6a0c','#6fb81c','#c8ea3c','#fff28a','#fffbd8','#ffffff'],[14,54,100,150,200,236]),K_SOL=['#2f6a0c','#8fce22','#f2ee5a','#fffbd0','#ffffff'].map(C),K_SSP=['#ffffff','#fffbd0','#f2ee5a','#8fce22'].map(C),
 K_PET=['#7a1050','#e0409a','#ff8ac8','#ffd0ea','#ffffff'].map(C),K_PEG=['#8a5a04','#f0b01c','#ffe05a','#fff8c0','#ffffff'].map(C),R_FLC=ramp(['','#6a0c46','#c42a88','#ff62b0','#ffa8d6','#ffe4f4','#ffffff'],[14,58,108,160,206,240]),K_FSP=['#ffffff','#ffd0ea','#ff8ac8','#e0409a'].map(C),
 K_STA=['#8a4a00','#ffb020','#ffe45a','#fffbe0','#ffffff'].map(C),K_STS=['#ffffff','#fffbe0','#ffe45a','#ffb020'].map(C);
/* 겹꽃: 도트마다 어느 꽃잎의 어디인지 바로 셈해요. op 0~1 피어난 정도 · ro 도는 각 · sy 눕힌 정도 */
const PTT=(()=>{const a=Array.from({length:8},(_,i)=>pow(max(0,sin(PI*pow(i/7,.72))),.8));return Float64Array.from({length:65},(_,i)=>{const u=i/64*7,j=min(6,floor(u));return a[j]+(a[j+1]-a[j])*(u-j);});})(),BLA=[[.46,.5,.2],[.72,0,.26],[1,.5,.3]],BLC=new Float64Array(96),BLS=new Float64Array(96),BLL=new Float64Array(12),BLG=new Float64Array(256);
function blossom(x,y,r,op,ro,cs,cg,n,sy){n=(n||8)|0;sy=sy||1;const bs=r*.1,R=min(126,ceil(bs+r*op+2)),RY=min(126,ceil(R*sy));if(r*op>=2){const rt=((ro/TAU*n)%n+n)%n,wo=.5+.5*op;
 for(let l=0;l<3;l++){const q=BLA[l],L=r*q[0]*op,w=r*q[2]*wo;BLL[l]=L;BLL[l+3]=w;BLL[l+6]=L<2?-1:(bs+L+1.6)*(bs+L+1.6);BLL[l+9]=w*.16;for(let i=0;i<n;i++){const a=ro+(i+q[1])/n*TAU;BLC[l*32+i]=cos(a);BLS[l*32+i]=sin(a);}}
 const X0=round(x)|0,Y0=round(y)|0,fx=X0-x,fy=Y0-y,c1=cs[0],c2=cs[1],c3=cs[2],c4=cs[3],AG=BLG;for(let i=0;i<256;i++)AG[i]=i/256*n-rt+n;
 for(let j=-RY;j<=RY;j++){const yy=Y0+j;if(yy<0||yy>=H)continue;const dy=(j+fy)/sy,jj=round(dy)|0;if(jj<-127||jj>127)continue;const b=(jj+128)<<8,rw=yy*W+X0,io=min(R,ceil(sqrt(max(0,R*R-dy*dy))));
  for(let i=max(-io,-X0)|0,ie=min(io,W-1-X0)|0;i<=ie;i++){const dx=i+fx,d2=dx*dx+dy*dy,g0=AG[AN[b|(i+128)]];let col=0;
   for(let l=0;l<3;l++){if(d2>BLL[l+6])continue;const L=BLL[l],w=BLL[l+3],g=l===1?g0:g0-.5,i0=(g+.5)|0,m=l<<5;let p=i0,p2=g>i0?i0+1:i0-1;if(p>=n)p-=n;if(p>=n)p-=n;if(p<0)p+=n;if(p2>=n)p2-=n;if(p2>=n)p2-=n;if(p2<0)p2+=n;if(p<p2){const z=p;p=p2;p2=z;}
    for(let z=0;z<2;z++){const c=BLC[m+p],s=BLS[m+p],u=dx*c+dy*s-bs;if(u>=0&&u<=L+.6){let v=dy*c-dx*s;if(v<0)v=-v;const k=u/L,h=w*PTT[k>=1?64:(k*64)|0];if(v<=h+1){const vn=BLL[l+9]*(1-(k-.12)*1.47)+.59*(k-.12);col=k>.12&&k<.8&&(v<=.5||v<=vn)?c4:v<=h*.72?c3:v<=h?c2:c1;break;}}p=p2;}
    if(col){D[rw+i]=col;break;}}}}}
 disc(x,y,r*.17+1,cg[0]);disc(x,y,r*.17,cg[1]);disc(x-r*.03,y-r*.03,r*.1,cg[2]);pset(x-r*.05,y-r*.06,WHT);}
/* 커다란 다섯뿔 별 (입체 면) */
function bigstar(x,y,r,ro,cs){if(r<3){twk(x,y,2,cs[4],cs[2]);return;}const P0=[],Q0=[];for(let i=0;i<10;i++){const a=ro-PI/2+i*PI/5,d=i%2?r*.46:r;P0.push([x+cos(a)*d,y+sin(a)*d]);Q0.push([x+cos(a)*(d+1.8),y+sin(a)*(d+1.8)]);}poly(Q0,cs[0]);poly(P0,cs[2]);for(let i=0;i<5;i++){const a=P0[i*2],b=P0[(i*2+1)%10],u=(a[0]+b[0])/2-x,v=(a[1]+b[1])/2-y;poly([[x,y],a,b],u*-.5+v*-.85>0?cs[3]:cs[1]);}const h=P0[9],k0=P0[0];ln(h[0],h[1],k0[0],k0[1],cs[4]);}
//# solarbeam
/* 솔라빔: 햇살 꽃이 피어 빛을 모으고 → 굵은 햇빛 줄기 → 맞은 자리에 꽃밭이 피어나요 */
FX.solarbeam=c=>{const m=mk(c),{ax,ay,bx,by,R,sd,ux,uy}=m,tH=1029,gy=by+R*1.15,ox=ax,oy=ay-R*1.1;
 play(tH+1350,t=>{const h=t-tH;dim(t,'#1c3004',.44,0,tH+900,m);
  if(t<tH+420){const k=bk(q(t,20,560)),f=1-q(t,tH+260,160),g=q(t,300,560);
   if(t<900){for(let i=0;i<5;i++){const x=ox+(i-2)*R*1.5,p=q(t,i*60,500)*(1-q(t,800,100));if(p>0){const n=ceil((oy)/2);for(let y=0;y<oy;y+=1){const w=R*.16*(1-.4*y/oy);const X=lerp(x+R*2.4,ox,pow(y/oy,1.1));for(let e=-w;e<=w;e++){const xx=round(X+e);if(xx>=0&&xx<W&&N16[((y-t*.12)&127)<<7|((i*23)&127)]>70)bl(y*W+xx,K_SOL[3],.3*p);}}}}gather(ox,oy,R*4.8,36,q(t,30,820),K_SSP,sd,{tw:1.2});}
   hal(ox,oy,R*4,'#e8ea4a',.75*f*g);for(let i=0;i<4;i++){const a=PI*.5+(i-1.5)*.8;spr(BLD,ox+cos(a)*R*1.3*k,oy+sin(a)*R*1.3*k,{rot:a+PI/2,sc:R/16*k*f});}blossom(ox,oy,R*2.05*f,k,t*.0009,K_YEL,K_SOL,9);if(g>0)ball(ox,oy,R*(.35+.75*eo(g))*(1+.05*sin(t*.05))*f,R_SOL,{spin:t*.12,tw:2,amp:60,ga:40});}
  const u=q(t,885,tH-885),f=q(t,tH+300,240);if(u>0&&f<1){const X=lerp(ox,bx+ux*R,u),Y=lerp(oy,by+uy*R,u),w=R*(1.5+.12*sin(t*.07))*(1-f);beam(ox,oy,X,Y,w*1.25,R_SOL,{t,sp:.5,amp:90,fu:.8,hd:u<1?.35:.1,tl:.08});beam(ox,oy,X,Y,w*.6,R_LIT2,{t:t*1.3,sp:.5,amp:50});for(let i=0;i<14;i++){const p=((t*.004+r1(i+sd))%1)*u,o=(i%2?1:-1)*w*(1.25+.7*r1(i*3));spr(LEF,lerp(ox,X,p)-uy*o,lerp(oy,Y,p)+ux*o,{rot:t*.012+i,sc:R/15*(1-f)});}}
  if(h>=0){pop(t,tH,'#fffbd0',.75,130);if(h<560){const g=1-q(h,440,120);boom(bx,by,R*(3+.35*sin(t*.09)+1.2*(1-q(h,0,200)))*g,15,floor(h/70)*7,K_SOL,{lo:.48});for(let i=0;i<3;i++){const p=((h*.0028+i/3)%1);wring(bx,by,R*(1.6+4*p),(R*.42*(1-p)+.3)*g,R_SOL,{er:.1+p*.7,flow:i*31+floor(h/357)*7});}}
   sparks(bx,by,40,h,{sd,sp:R*19,life:800,g:R*3,dr:2.5,w:1.8,ln:72,cols:K_SSP});wring(bx,gy,R*(1+5.2*eo(q(h,60,640))),R*.44*(1-q(h,60,640))+.4,R_GRS,{sy:.36,er:q(h,280,400)});
   // 꽃밭
   {const f2=q(h,1040,300);for(let i=0;i<9;i++){const a=(i+.4*r1(i+sd))/9*TAU+.3,d=.55+.45*r1(i*3+sd),k=bk(q(h,260+i*38,300))*(1-f2);if(k<=0)continue;const x=bx+cos(a)*R*3*d,y=gy+sin(a)*R*1.05*d;tap(x,y+R*.2,x,y-R*.5*k,1,.8,K_GRN[0]);blossom(x,y-R*.6*k,R*(.5+.24*r1(i))*k,1,i,i%3===0?K_PET:i%3===1?K_YEL:K_SKY,K_PEG,6,.7);}}
   bits(bx,by-R*.4,thin()?10:18,h,{sd,sp:R*13,g:R*6,life:1150,dr:1.8,sway:R,rx:R},(x,y,r,i,k)=>spr(LEF,x,y,{rot:r,sc:R/14*(1+.4*r1(i)),fx:sin(t*.012+i)<0,a:min(1,(1-k)*3)}));if(h<170)bloom(bx,by,R*5,'#f4f07a',1-h/170);}
 },[[tH,shk],[tH+110,shk],[tH+250,shk]]);
 return wait(1026);};
//# fleurcannon
/* 플뢰르 캐논: 커다란 분홍 꽃이 활짝 피어 → 꽃잎이 감도는 빛줄기 → 꽃 모양 폭발 */
FX.fleurcannon=c=>{const m=mk(c),{ax,ay,bx,by,R,sd,ux,uy}=m,tH=861,tE=1330,oy=ay-R*.9,gy=by+R*1.15;
 play(tE+780,t=>{const h=t-tH,z=t-tE;dim(t,'#2a0420',.46,0,tE+420,m);
  {const k=q(t,20,430),f=1-q(t,tE-60,200);if(f>0){hal(ax,oy,R*4.2,'#ff72bc',.7*k*f);wring(ax,oy,R*2.6*bk(k),R*.13*f,R_FLC,{flow:t*.05,wb:.3});blossom(ax,oy,R*2.5*f*(1+.03*sin(t*.05)),bk(k),t*.0012+(1-k)*2.4,K_PET,K_PEG,8);for(let i=0;i<8;i++){const a=t*.0035+i*PI/4,d=R*(3+.2*sin(t*.01+i));twk(ax+cos(a)*d,oy+sin(a)*d,2.5*k*f,WHT,K_PET[2]);}if(t<520)gather(ax,oy,R*4.4,30,q(t,60,450),K_FSP,sd,{tw:1.6});ball(ax,oy,R*(.2+.8*eo(q(t,200,300)))*f,R_FLC,{spin:t*.12,tw:2,amp:50,ga:60});}}
  const u=q(t,520,tH-520),f=q(t,tE-40,190);if(u>0&&f<1){const e=eio(u),X=lerp(ax,bx+ux*R*.6,e),Y=lerp(oy,by+uy*R*.6,e),w=R*(1.15+.12*sin(t*.07))*(1-f);
   const pt=(p,s)=>{const a=p*15-t*.016+s*PI,o=sin(a)*w*2;return[lerp(ax,X,p)-uy*o,lerp(oy,Y,p)+ux*o,cos(a)];};const n=thin()?16:28;for(const fr of[-1,1]){if(fr===1){beam(ax,oy,X,Y,w*1.25,R_FLC,{t,sp:.4,amp:95,fu:.9,hd:u<1?.4:.1,tl:.06});beam(ax,oy,X,Y,w*.5,R_LIT2,{t:t*1.3,sp:.4,amp:40});}for(let i=0;i<n;i++){const p=((i/n+t*.0011)%1),q0=pt(p,i&1);if((q0[2]>0?1:-1)!==fr)continue;spr(PTL[i%3],q0[0],q0[1],{rot:p*20+i,sc:R/12*(fr>0?1.1:.8)*(1-f*.6)});}}}
  if(h>=0&&z<60){if(h<100)P.fill('#ffd8ee',.5*(1-h/100));boom(bx,by,R*(2.5+.4*sin(t*.09)),14,floor(t/70)*7,K_PET,{lo:.5});for(let i=0;i<3;i++){const p=((h*.0028+i/3)%1);wring(bx,by,R*(1.5+3.6*p),R*.36*(1-p)+.3,R_FLC,{er:.1+p*.7,flow:i*31+floor(h/357)*7});}sparks(bx,by,14,h%280,{sd:floor(h/280)*41,sp:R*16,life:290,g:0,w:1.6,cols:K_FSP});}
  if(z>=0){pop(t,tE,'#ffe8f4',.7,120);const k=eo3(q(z,0,300)),g=1-q(z,330,330);if(g>0){hal(bx,by,R*5,'#ff72bc',.7*g);blossom(bx,by,R*(2+2.7*k)*(.4+.6*g),1,.4+k*.5,K_PET,K_PEG,10);}for(let i=0;i<2;i++){const p=q(z,i*110,540);if(p>0&&p<1)wring(bx,i?gy:by,R*(1.4+5.2*eo(p)),R*.46*(1-p)+.4,i?R_GOL:R_FLC,{sy:i?.36:1,er:q(p,.35,.65),flow:i*31});}bits(bx,by-R*.3,thin()?20:38,z,{sd,sp:R*18,g:R*7,life:800,dr:2.1,sway:R,rx:R,ry:R},(x,y,r,i,k2)=>spr(PTL[i%3],x,y,{rot:r,sc:R/12*(1+.4*r1(i)),fx:sin(t*.014+i)<0,a:min(1,(1-k2)*3)}));sparks(bx,by,30,z,{sd,sp:R*18,life:620,g:R*2,dr:2.6,w:1.7,ln:70,cols:K_FSP});if(z<150)bloom(bx,by,R*4.8,'#ff9ad0',.95*(1-z/150));}
 },[[tH,shk],[1040,shk],[tE,shk],[tE+110,shk]]);
 return wait(1698);};
//# swift
/* 스피드스타: 별들이 맴돌다 줄지어 날아가 콕콕콕 → 커다란 별이 마무리해요 */
FX.swift=c=>{const m=mk(c),{ax,ay,bx,by,R,sd,ux,uy}=m,tH=1600,HT=[922,971,1012,1057,1152,1200,1242,1287,1385,1434,1473,1517],K_HU=[K_STA,['#8a1a5a','#ff5aa8','#ffa0d0','#fff0f8','#ffffff'].map(C),['#0c4a8a','#2fa8ff','#8adcff','#f0fcff','#ffffff'].map(C)],gy=by+R*1.15;
 play(tH+1150,t=>{const h=t-tH;dim(t,'#1a1440',.5,0,tH+760,m);if(t<tH+820)stars(t,22,sd,.75,K_STA[3],K_STA[2]);
  {const k=q(t,0,360),f=1-q(t,1200,200);hal(ax,ay-R*.3,R*3.4,'#ffe45a',.5*k*f);if(t<520){wring(ax,ay+R,R*2.5*eo(k),R*.24*(1-q(t,200,320))+.3,R_GOL,{sy:.38,flow:t*.04});gather(ax,ay,R*3.6,24,q(t,0,440),K_STS,sd);}}
  HT.forEach((T0,i)=>{const T1=T0-430,cs=K_HU[i%3],a0=i/12*TAU,r0=R*(.42+.12*(i%3));
   if(t<T1){const k=bk(q(t,i*26,260)),a=a0+t*.0055+t*t*.0000035,x=ax+cos(a)*R*(2.1+.35*(i%2)),y=ay-R*.3+sin(a)*R*(1.05+.2*(i%2));if(k>0){for(let j=3;j>0;j--){const b=a-j*.16;pset(ax+cos(b)*R*(2.1+.35*(i%2)),ay-R*.3+sin(b)*R*(1.05+.2*(i%2)),cs[2]);}bigstar(x,y,r0*k*(1+.25*sin(a)),t*.006+i,cs);}}
   else if(t<T0){const a=a0+T1*.0055+T1*T1*.0000035,x0=ax+cos(a)*R*(2.1+.35*(i%2)),y0=ay-R*.3+sin(a)*R*(1.05+.2*(i%2)),sg=i%2?1:-1,cv=sg*R*(3.2+1.6*r1(i+sd)),tx=bx+(r1(i*3+sd)-.5)*R*1.6,ty=by+(r1(i*5+sd)-.5)*R*1.6,f=u=>{const e=u*u*(1.6-.6*u),o=sin(e*PI)*cv;return[lerp(x0,tx,e)-uy*o,lerp(y0,ty,e)+ux*o];},u=(t-T1)/430,p=f(u);rib(f,max(0,u-.34),u,r0*.72,[cs[0],cs[1],cs[2],cs[4]],16);bigstar(p[0],p[1],r0*1.25,t*.02+i,cs);}
   else{const z=t-T0;if(z<260&&h<0){const tx=bx+(r1(i*3+sd)-.5)*R*1.6,ty=by+(r1(i*5+sd)-.5)*R*1.6;if(z<110)boom(tx,ty,R*1.7*(.6+.4*eo5(q(z,0,60))),9,sd+i,cs,{lo:.42,ho:q(z,40,80)});sparks(tx,ty,7,z,{sd:sd+i*17,sp:R*12,life:280,g:0,w:1.4,cols:[WHT,cs[2],cs[1]]});}}});
  {const u=q(t,1290,tH-1290);if(u>0&&u<1){const e=ei(u),y0=-R*3,Y=lerp(y0,by,e),r=R*(1.1+1.5*u);ellA(bx,gy,R*(.6+1.3*u),R*(.2+.32*u),K_STA[0],.4);beam(bx,Y-R*(2+4*u),bx,Y,r*.8,R_GOL,{t,sp:.4,amp:60,tl:.95});bigstar(bx,Y,r,t*.012,K_STA);}}
  if(h>=0){pop(t,tH,'#fffbe0',.75,130);const k=eo3(q(h,0,240)),f=q(h,260,260);if(h<240)boom(bx,by,R*4.8*(.6+.4*eo5(q(h,0,110))),15,sd,K_STA,{lo:.42,ho:q(h,70,170)});if(f<1)bigstar(bx,by,R*(2.6+1.1*k)*(1-ei(f)),h*.004,K_STA);
   for(let i=0;i<3;i++){const p=q(h,i*90,560);if(p>0&&p<1){const r=R*(1.6+(4.6-i*.5)*eo(p));for(let j=0;j<10;j++){const a=j/10*TAU+i*.3+p*(i%2?-1:1),x=bx+cos(a)*r,y=by+sin(a)*r;if(p<.92)spr(i%2?ST3:ST5,x,y,{rot:a*2+t*.01,sc:R/(i%2?9:15)*(1-p*.6)});}}}wring(bx,by,R*(1.4+5*eo(q(h,0,520))),R*.44*(1-q(h,0,520))+.4,R_GOL,{er:q(h,160,360)});
   bits(bx,by-R*.5,thin()?12:22,h,{sd,sp:R*18,g:R*18,life:1000,dr:1.5,a0:-PI/2,aw:4.6},(x,y,r,i,k2)=>bigstar(x,y,R*(.22+.2*r1(i))*(1-k2*.6),r,K_HU[i%3]));sparks(bx,by,34,h,{sd,sp:R*20,life:700,g:R*3,dr:2.6,w:1.7,ln:70,cols:K_STS});if(h<160)bloom(bx,by,R*5,'#ffe45a',1-h/160);}
 },[[1057,shk],[1287,shk],[1517,shk],[tH,shk],[tH+110,shk]]);
 return wait(1869);};
//# wishstar
/* 파멸의 소원: 소원 셋이 밤하늘의 별이 되고 → 이어진 별자리에서 큰 별이 떨어져요 */
FX.wishstar=c=>{const m=mk(c),{ax,ay,bx,by,R,sd}=m,tH=1161,gy=by+R*1.15,SK=min(ay,by)-R*2.9,SP=[[bx-R*3.4,max(8,SK+R*1.2),520],[bx+R*3.2,max(8,SK+R*.7),610],[bx,max(6,SK-R*.7),700]];
 play(tH+1250,t=>{const h=t-tH;dim(t,'#060a30',.68,0,tH+900,m);if(t<tH+950)stars(t,44,sd,.85,C('#ffffff'),C('#8fb0ff'));
  if(t<560){const k=q(t,0,300),f=1-q(t,440,120);wring(ax,ay+R,R*2.6*eo(k),R*.26*f+.3,R_GOL,{sy:.38,flow:t*.04,er:1-f});hal(ax,ay-R*.4,R*3.4,'#ffe07a',.6*k*f);gather(ax,ay-R*.4,R*3.8,30,q(t,0,420),K_STS,sd,{tw:2});for(let i=0;i<14;i++){const p=((t*.0014+r1(i+sd))%1);twk(ax+(r1(i*3)-.5)*R*4,ay+R-p*R*4,1+(i%3),K_STA[3],K_STA[2]);}}
  SP.forEach((s,i)=>{const T0=s[2]-330,u=q(t,T0,330),f=x=>[lerp(ax,s[0],x)+sin(x*PI)*R*(i-1)*-1.6,lerp(ay-R*.4,s[1],x)];if(u>0&&u<1){const e=eio(u),p=f(e);rib(f,max(0,e-.45),e,R*.42,[K_STA[1],K_STA[2],WHT],16);bigstar(p[0],p[1],R*.62,t*.02,K_STA);}const z=t-s[2];if(z>=0&&t<tH){const g=1-q(t,800,160),b=z<130?1.6-z/130*.6:1;hal(s[0],s[1],R*2,'#ffe07a',.6*g);twk(s[0],s[1],R*.95*b*g,WHT,K_STA[2]);bigstar(s[0],s[1],R*.72*b*g,t*.003,K_STA);if(z<240)wring(s[0],s[1],R*(.6+2.2*eo(q(z,0,240))),R*.2*(1-q(z,0,240))+.3,R_GOL,{er:q(z,80,160)});}});
  for(let i=0;i<3;i++){const A=SP[i],B=SP[(i+1)%3],k=q(t,max(A[2],B[2]),90)*(1-q(t,820,140));if(k>0)for(let j=0;j<=20;j+=1){const u=j/20;if(u<=k&&(j&1))pset(lerp(A[0],B[0],u),lerp(A[1],B[1],u),K_STA[3]);}}
  // 큰 별이 떨어져요
  {const u=q(t,780,tH-780);if(u>0&&u<1){const e=ei(u),x0=bx+(bx>=W/2?-1:1)*R*3.6,y0=-R*4,X=lerp(x0,bx,e),Y=lerp(y0,by-R*.2,e),dx=bx-x0,dy=by-y0,l=hypot(dx,dy),T=R*(2.6+4.4*u);ellA(bx,gy,R*(.8+1.8*u),R*(.26+.44*u),C('#030414'),.55);focus(bx,by,R*3.2,t*.006,16,sd,K_STA[3],.34*u);beam(X-dx/l*T,Y-dy/l*T,X,Y,R*1.6,R_GOL,{t,sp:.44,amp:100,tl:.92});beam(X-dx/l*T*.8,Y-dy/l*T*.8,X,Y,R*.8,R_LIT2,{t,sp:.44,amp:60,tl:.92});bigstar(X,Y,R*(1.9+.7*u),t*.014,K_STA);sparks(X,Y,12,(t-780)%150,{sd:floor((t-780)/150)*29,sp:R*12,life:230,g:-R*6,cols:K_STS,w:1.5});}}
  if(h>=0){pop(t,tH,'#fffbe0',.85,150);{const f=1-q(h,340,420);if(f>0)pillar(bx,0,gy,R*1.9*eo(q(h,0,130))*(.5+.5*f),[K_STA[1],K_STA[2],K_STA[3],WHT],t,{a:.96*f});}if(h<300)boom(bx,by,R*5.2*(.6+.4*eo5(q(h,0,130))),20,sd,K_STA,{lo:.42,ho:q(h,90,200)});crack(bx,gy,R*4.2,eo3(q(h,0,180)),sd+3,h>800?[K_STA[0]]:[K_STA[0],K_STA[1],K_STA[3]],{n:10,w:2.1});for(let i=0;i<3;i++){const p=q(h,i*110,600);if(p>0&&p<1)wring(bx,gy,R*(1+(6.2-i*.7)*eo(p)),R*(.54-.1*i)*(1-p)+.4,R_GOL,{sy:.36,er:q(p,.35,.65),flow:i*31});}{const p=q(h,30,620);if(p<1){const r=R*(1.4+4.6*eo(p));for(let l=0;l<3;l++){const w=[3.4,2.1,.8][l]*(1-p)+.2,V=j=>{const a=-PI/2+j*PI/5,d=j%2?r*.46:r;return[bx+cos(a)*d,by+sin(a)*d];};for(let j=0;j<10;j++){const A=V(j),B=V(j+1);tap(A[0],A[1],B[0],B[1],w,w,K_STA[1+l]);}}}}foam(bx,gy,R*(1.4+2.6*eo(q(h,0,600))),R*.95,q(h,0,800),13,R*.72,R_DST,sd);bits(bx,by-R*.5,thin()?12:22,h,{sd,sp:R*17,g:R*16,life:1050,dr:1.4,a0:-PI/2,aw:4.4},(x,y,r,i,k)=>bigstar(x,y,R*(.24+.24*r1(i))*(1-k*.6),r,K_STA));sparks(bx,by,46,h,{sd,sp:R*21,life:900,g:R*3,dr:2.5,w:1.9,ln:75,cols:K_STS});for(let i=0;i<14;i++){const p=((h*.0009+r1(i*7+sd))%1),fd=min(1,(1-p)*4)*q(h,260,260)*(1-q(h,920,330));if(fd>.1)twk(bx+(r1(i*3+sd)-.5)*R*8,gy-p*R*6.5,1+(i%3)*fd,K_STA[3],K_STA[2]);}if(h<190)bloom(bx,by,R*5.8,'#ffe890',1-h/190);}
 },[[tH,shk],[tH+110,shk],[tH+240,shk],[tH,()=>lift(c.toEl,16,480)]]);
 return wait(1756);};
//# 달그림2
const R_MNL=ramp(['','#3a2a7a','#7a5ac8','#c88ae8','#ffc0dc','#fff0d8','#ffffff'],[14,58,108,160,206,240]),K_MNB=['#5a3aa8','#c88ae8','#ffc0dc','#fff0d8','#ffffff'].map(C),K_GLB=['#120e44','#6a4af0','#b08cff','#ffd8e8','#ffffff'].map(C),K_MNS=['#ffffff','#fff0d8','#ffc0dc','#c88ae8'].map(C),K_AUR=[['#2fd8b0','#8affd8'],['#8a6af0','#c8b0ff'],['#ff7ac0','#ffc8e4']].map(a=>a.map(C)),
 R_GLX=ramp(['','#120e44','#33259a','#6a4af0','#b08cff','#ffd8e8','#ffffff'],[16,54,100,146,192,230]),K_GLX=['#ffffff','#ffd8e8','#b08cff','#6a4af0'].map(C),R_NEB=ramp(['#1a1060','#4a2ab8','#8a5af0','#d08cf0','#ffc0e0','#fff0f4']),
 K_DIA=['#7a2f7a','#e07ac4','#ffb4e4','#ffe4f8','#ffffff'].map(C),K_DIB=['#2a5a9a','#7ab8f0','#b8e4ff','#eafaff','#ffffff'].map(C),K_DSH=['#ffffff','#ffe4f8','#ffb4e4','#7ab8f0'].map(C),R_DIA=ramp(['','#7a2f7a','#d068b8','#ff9ad8','#ffc8ee','#fff0fc','#ffffff'],[14,58,108,160,206,240]);
/* 초승달 (크게): 결이 있는 달 조각 */
let CRM=null;const cresS=()=>CRM||(CRM=bakeSpr(50,50,()=>{shade(0,0,49,49,(x,y)=>{const dx=x-24.5,dy=y-24.5,d=hypot(dx,dy),e=hypot(dx-9.5,dy+5.5);if(d>24||e<19.4)return 0;if(d>22.8||e<20.6)return C('#7a5ac8');const v=(-dx*.5-dy*.6)/24+(N16[((y*2)&127)<<7|((x*2)&127)]/255-.5)*.5;return C(v>.42?'#ffffff':v>.12?'#fff4dc':v>-.15?'#ffe0cc':'#f0b4d0');});}));
/* 오로라 장막 */
function aurora(x0,x1,yb,h,t,a,sd){for(let l=0;l<3;l++){const cs=K_AUR[l];for(let x=max(0,floor(x0));x<=min(W-1,x1);x++){const u=(x-x0)/(x1-x0),ed=sin(u*PI),b=yb-l*h*.13+sin(x*.07+t*.0021+l*2+sd)*h*.12+sin(x*.17-t*.0032+l)*h*.05,n=N16[((l*40+t*.006)&127)<<7|((x*2.2+t*.016*(l%2?-1:1)+640)&127)]/255,L=h*(.45+.55*n)*ed;for(let y=max(0,ceil(b-L)),e=min(H-1,floor(b));y<=e;y++){const v=(b-y)/L,k=(1-v)*(v<.06?v/.06:1)*(.35+.65*n)*a*.62;if(k>.03)bl(y*W+x,v<.2?cs[1]:cs[0],k);}}}}
/* 나선 은하: sy 눕힌 정도 */
function galaxy(x,y,r,t,sy,o){o=o||{};if(r<2)return;const er=(o.er||0)*256,sp=t*(o.sp||.05),R=min(125,ceil(r)),Ry=ceil(R*sy);x=round(x);y=round(y);for(let j=-Ry;j<=Ry;j++){const yy=y+j;if(yy<0||yy>=H)continue;const jj=cl(round(j/sy),-127,127),b=(jj+128)<<8,rw=yy*W+x;for(let i=-R;i<=R;i++){const xx=x+i;if(xx<0||xx>=W)continue;const k=b|(i+128),d=DS[k]/r;if(d>1)continue;const a=AN[k],n=N8[((d*90-t*.02)&127)<<7|(((a>>1)+sp*.5+d*46)&127)];if(er&&n<er)continue;const ph=((a+sp+d*150)&127)/127,arm=abs(ph*2-1),v=255*(1-d)*(.34+.9*arm*arm)+max(0,1-d*4.2)*230+(n-128)*.5*(1-d*.6),h=(i*73+jj*151+((i*jj)&63)*7)&511;const c=(h>502&&d>.25&&!o.rp)?WHT:(o.rp||R_GLX)[cl(v,0,255)|0];if(c)D[rw+i]=c;}}}
/* 브릴리언트 보석: w 폭 눌림(도는 느낌) */
function gem(x,y,r,ro,w,cs){if(r<2){pset(x,y,cs[3]);return;}const c=cos(ro),s=sin(ro),p=(u,v)=>{u*=r*w;v*=r;return[x+u*c-v*s,y+u*s+v*c];},q2=(u,v)=>{const l=1+1.3/r;return p(u*l/(w>.3?1:1),v*l+.02);};poly([q2(-.62,-.66),q2(.62,-.66),q2(1.06,-.2),q2(0,1.06),q2(-1.06,-.2)],cs[0]);
 poly([p(-.58,-.62),p(.58,-.62),p(.34,-.2),p(-.34,-.2)],cs[3]);poly([p(-.58,-.62),p(-1,-.2),p(-.34,-.2)],cs[2]);poly([p(.58,-.62),p(1,-.2),p(.34,-.2)],cs[1]);poly([p(-1,-.18),p(-.34,-.18),p(0,1)],cs[3]);poly([p(-.34,-.18),p(.34,-.18),p(0,1)],cs[2]);poly([p(.34,-.18),p(1,-.18),p(0,1)],cs[1]);const a=p(-.5,-.56),b=p(.1,-.56),e=p(-.84,-.18),f=p(-.2,.62);ln(a[0],a[1],b[0],b[1],cs[4]);ln(e[0],e[1],f[0],f[1],cs[4]);}
//# moonlight
/* 초승달춤: 초승달들이 오로라를 끌며 춤추다 → 감싸 돌고 → 달빛 장막이 내려앉아요 */
FX.moonlight=c=>{const m=mk(c),{ax,ay,bx,by,R,sd,ux,uy}=m,tH=901,gy=by+R*1.2;
 play(tH+1200,t=>{const h=t-tH;dim(t,'#120a3a',.6,0,tH+860,m);if(t<tH+900)stars(t,30,sd,.8,C('#fff0d8'),C('#c8b0ff'));
  const ak=q(t,60,420)*(1-q(t,tH+760,360));if(ak>0)aurora(bx-R*6,bx+R*6,by+R*.6,R*5.2,t,ak,sd);
  if(t<640){const k=bk(q(t,20,340)),f=1-q(t,540,90);hal(ax,ay-R*.6,R*3.8,'#ffc0dc',.6*k*f);spr(cresS(),ax,ay-R*.6,{sc:R*2.1/25*k,rot:-.35+.12*sin(t*.006),er:1-f});for(let i=0;i<3;i++){const a=t*.0072+i*TAU/3,x=ax+cos(a)*R*2.7*k,y=ay-R*.4+sin(a)*R*1.1*k;spr(CRS,x,y,{rot:a,sc:R/9*(1+.25*sin(a))*k,er:1-f});}wring(ax,ay+R,R*2.6*eo(q(t,0,340)),R*.22*f+.3,R_MNL,{sy:.38,flow:t*.04,er:1-f});gather(ax,ay-R*.5,R*3.6,22,q(t,60,460),K_MNS,sd,{tw:2.2});}
  for(let i=0;i<3;i++){const T1=540+i*36,u=q(t,T1,tH-T1);if(u<=0||u>=1)continue;const sg=[1,-1,.25][i],f=v=>{const o=sin(v*PI*1.7)*R*2.5*sg*(1-v*.5);return[lerp(ax,bx,v)-uy*o,lerp(ay-R*.5,by,v)+ux*o];},e=eio(u),p=f(e);rib(f,max(0,e-.5),e,R*.55,[C('#7a5ac8'),K_AUR[i][0],K_AUR[i][1]],20);spr(cresS(),p[0],p[1],{sc:R*.95/25,rot:t*.02+i*2});}
  if(h>=0){pop(t,tH,'#ffeaf4',.62,120);const o=q(h,0,560);for(let i=0;i<3;i++){const p=q(h,i*110,430);if(p>0&&p<1)slash(bx,by,R*(3.7-i*.4),i*85,i%2?-210:210,R*(1.05-.15*i),eo3(min(1,p*1.5)),ei(q(p,.38,.62)),R_MNL,{sy:i===1?.62:.8,ro:i*.5-.4});}
   if(h<230)boom(bx,by,R*3.7*(.6+.4*eo5(q(h,0,110))),14,sd,K_MNB,{lo:.44,ho:q(h,50,180)});{const k=bk(q(h,90,300)),f=q(h,720,360);if(k>0&&f<1){hal(bx,by-R*.4,R*4.4,'#ffd8e4',.7*(1-f));spr(cresS(),bx,by-R*.4,{sc:R*3/25*k,rot:-.35+.1*sin(t*.005),er:f});}}
   wring(bx,gy,R*(1+5*eo(o)),R*.42*(1-o)+.4,R_MNL,{sy:.36,er:q(h,220,340)});for(let i=0;i<18;i++){const p=((h*.0008+r1(i*7+sd))%1),fd=min(1,(1-p)*4)*q(h,120,240)*(1-q(h,860,300));if(fd>.1)twk(bx+(r1(i*3+sd)-.5)*R*8,gy-p*R*6,1+(i%3)*fd,K_MNS[i%3],K_AUR[i%3][1]);}bits(bx,by-R*.5,thin()?6:11,h,{sd,sp:R*13,g:R*5,life:1100,dr:1.8,sway:R*.8},(x,y,r,i,k)=>spr(CRS,x,y,{rot:r,sc:R/13*(1+.5*r1(i)),a:min(1,(1-k)*3)}));if(h<160)bloom(bx,by,R*4.8,'#ffd0e8',.95*(1-h/160));}
 },[[tH,shk],[tH+110,shk]]);
 return wait(1478);};
//# stardust
/* 별가루 소용돌이: 작은 은하가 돌며 커지다 → 상대를 품고 휘돌고 → 별가루로 터져요 */
FX.stardust=c=>{const m=mk(c),{ax,ay,bx,by,R,sd,ux,uy}=m,tH=901,tE=1290;
 play(tE+800,t=>{const h=t-tH,z=t-tE;dim(t,'#0a0628',.64,0,tE+440,m);if(t<tE+480)stars(t,36,sd,.9,WHT,C('#b08cff'));
  if(t<tH){const u=q(t,500,tH-500),e=eio(u),k=bk(q(t,0,380)),f=v=>[lerp(ax,bx,v)-uy*sin(v*PI)*R*1.6,lerp(ay-R*.3,by,v)+ux*sin(v*PI)*R*1.6],p=f(e),r=R*lerp(1.95,2.6,e)*k;hal(p[0],p[1],r*2,'#8a6af0',.65*k);if(u>0)for(let i=0;i<(thin()?22:44);i++){const v=e-.02-.42*r1(i+sd)*min(1,u*2);if(v<0)continue;const g=f(v),s=(r1(i*3)-.5)*R*1.8;pset(g[0]-uy*s+sin(t*.01+i)*2,g[1]+ux*s,K_GLX[i%4]);if(i%9===0)twk(g[0]-uy*s,g[1]+ux*s,2,WHT,K_GLX[2]);}galaxy(p[0],p[1],r,t*(1+u*.6),.46+.3*u);if(t<520){gather(ax,ay-R*.3,R*4.2,34,q(t,0,480),K_GLX,sd,{tw:3,sy:.6});}for(let i=0;i<6;i++){const a=t*.006+i*PI/3;twk(p[0]+cos(a)*r*1.15,p[1]+sin(a)*r*.6,2+(i%2),WHT,K_GLX[1]);}}
  if(h>=0&&z<130){const k=eo3(q(h,0,220)),sh=1-.42*ei(q(h,250,tE-tH-250)),f=q(z,0,120),r=R*(2.6+1.9*k)*sh;if(h<100)P.fill('#d8c8ff',.42*(1-h/100));hal(bx,by,r*1.8,'#8a6af0',.7*(1-f));galaxy(bx,by,r,t*2.4,.86,{er:f});for(let i=0;i<4;i++){const q0=((h*.003+i/4)%1);wring(bx,by,r*(1.7-1*q0),R*.24*q0*(1-f)+.2,R_GLX,{sy:.86,er:.45*(1-q0),flow:i*31+h*.1});}gather(bx,by,R*5.4,40,q(h,0,tE-tH),K_GLX,sd+5,{tw:3.4});}
  if(z>=0){pop(t,tE,'#fff0fa',.75,130);if(z<270)boom(bx,by,R*4.8*(.6+.4*eo5(q(z,0,120))),18,sd,K_GLB,{lo:.42,ho:q(z,80,190)});for(let i=0;i<13;i++){const a=i/13*TAU+sd,u=eo(q(z,0,560)),d=1+.5*r1(i*5+sd);puff(bx+cos(a)*R*(.8+2.9*u)*d,by+sin(a)*R*(.7+2.2*u)*d,R*(.6+.4*r1(i)),.12+.86*q(z,10,540),R_NEB,i*5+sd,{hot:.4,nz:N8});}for(let i=0;i<2;i++){const p=q(z,i*100,560);if(p>0&&p<1)wring(bx,by,R*(1.4+5.6*eo(p)),R*.46*(1-p)+.4,i?R_PSY:R_GLX,{er:q(p,.34,.66),flow:i*31});}bits(bx,by,thin()?12:22,z,{sd,sp:R*17,g:R*7,life:800,dr:1.8},(x,y,r,i,k)=>bigstar(x,y,R*(.22+.22*r1(i))*(1-k*.6),r,i%3?K_STA:K_DIB));sparks(bx,by,44,z,{sd,sp:R*20,life:720,g:R*2,dr:2.5,w:1.7,ln:75,cols:K_GLX});if(z<160)bloom(bx,by,R*5,'#b898ff',1-z/160);}
 },[[tH,shk],[tE,shk],[tE+110,shk]]);
 return wait(1378);};
//# diamondstorm
/* 다이아스톰: 보석들이 솟아 맴돌다 폭풍이 되어 몰아치고 → 거대한 다이아가 피어올라 눈부시게 깨져요 */
FX.diamondstorm=c=>{const m=mk(c),{ax,ay,bx,by,R,sd,ux,uy}=m,tH=941,T2=1330-tH,gy=by+R*1.2;
 play(tH+1300,t=>{const h=t-tH,z=h-T2;dim(t,'#2a0a3a',.5,0,tH+900,m);
  const u=q(t,550,tH-550),n=thin()?8:12;
  if(t<tH){const k=bk(q(t,20,380)),e=eio(u),X=lerp(ax,bx,e),Y=lerp(ay-R*.2,by,e);hal(X,Y,R*3.6,'#ff9ad8',.55*k);if(t<560){wring(ax,ay+R,R*2.6*eo(q(t,0,320)),R*.24*(1-q(t,220,330))+.3,R_DIA,{sy:.38,flow:t*.04});gather(ax,ay,R*3.6,20,q(t,0,440),K_DSH,sd);}if(u>0)drill(X-ux*R*4.4*min(1,u*3),Y-uy*R*4.4*min(1,u*3),X+ux*R*1.6,Y+uy*R*1.6,v=>R*(.4+2.1*sin(min(1,v*1.1)*PI*.62))*(v>.9?(1-v)*10:1),t,R_WND,{mw:R*2.6,n:2,pt:.05,sp:.02,gap:.6});for(let i=0;i<n;i++){const a=i/n*TAU+t*(.004+.009*u),d=R*(2.5-.5*u)*k,rise=(1-q(t,i*24,260))*R*2,x=X+cos(a)*d,y=Y+sin(a)*d*(.42+.4*u)+rise,r=R*(.5+.2*r1(i))*(1+.22*sin(a));if(t>i*24)gem(x,y,r*k,u*sin(t*.01+i)*.7,.45+.55*abs(sin(t*.009+i*1.7)),i%2?K_DIB:K_DIA);if((floor(t/90)+i)%7===0)twk(x-r*.4,y-r*.6,3,WHT,K_DIA[3]);}}
  if(h>=0){if(h<100)P.fill('#ffe4f8',.55*(1-h/100));if(z<0){const k=q(h,0,230);for(const g of[[-2.3,-.62,2.6,.6],[2.35,.62,2.5,.6],[-1.35,-.32,3.5,.72],[1.4,.34,3.4,.72]])crys(bx+g[0]*R,gy+R*.1,g[3]*R,g[2]*R,g[1],g[0]<0?K_DIA:K_DIB,bk(q(h,abs(g[0])*30,220)),g[2]*9);const s=bk(q(h,40,260));hal(bx,by,R*4.6,'#ffb4e4',.75*s);gem(bx,by-R*.3+sin(h*.012)*R*.12,R*2.3*s,0,1,K_DIA);const w=q(h,130,240);if(w>0&&w<1)for(let y=-R*2;y<R*2.2;y++){const xx=lerp(-R*2.6,R*2.6,w)-y*.5;for(let e=0;e<R*.5;e++){const px=round(bx+xx+e),py=round(by-R*.3+y);if(px>=0&&px<W&&py>=0&&py<H&&D[py*W+px])bl(py*W+px,WHT,.55);}}for(let i=0;i<7;i++){const a=i*2.4+h*.002,p=sin(h*.02+i*1.9);if(p>.2)twk(bx+cos(a)*R*2.7,by-R*.3+sin(a)*R*2.3,4*p,WHT,i%2?K_DIB[2]:K_DIA[2]);}
     if(h<220)boom(bx,by,R*4*(.6+.4*eo5(q(h,0,110))),14,sd,K_DIA,{lo:.42,ho:q(h,40,170)});}
   else{if(z<120)P.fill('#ffffff',.6*(1-z/120));if(z<250)boom(bx,by,R*4.6*(.6+.4*eo5(q(z,0,110))),18,sd,K_DIA,{lo:.4,ho:q(z,60,180)});for(let i=0;i<3;i++){const p=q(z,i*90,540);if(p>0&&p<1)wring(bx,i===1?gy:by,R*(1.2+5.6*eo(p)),R*(.48-.1*i)*(1-p)+.4,i===1?R_ICE:R_DIA,{sy:i===1?.36:1,er:q(p,.34,.66),flow:i*31});}bits(bx,by-R*.3,thin()?20:36,z,{sd,sp:R*18,g:R*19,life:950,dr:1.4,rx:R*1.2,ry:R*1.2},(x,y,r,i,k)=>i%4===0?gem(x,y,R*(.3+.24*r1(i))*(1-k*.4),r,.5+.5*abs(sin(z*.012+i)),i%8?K_DIB:K_DIA):chip(x,y,r,R*(.16+.3*r1(i+sd))*(1-k*.4),i%2?K_DIB:K_DIA));sparks(bx,by,36,z,{sd,sp:R*20,life:680,g:R*3,dr:2.6,w:1.7,ln:72,cols:K_DSH});for(let i=0;i<12;i++){const p=q(z,40+i*36,520);if(p>0&&p<1)twk(bx+(r1(i*3+sd)-.5)*R*8,by+(r1(i*5+sd)-.5)*R*6.5,4*sin(p*PI),WHT,i%2?K_DIB[2]:K_DIA[2]);}if(z<160)bloom(bx,by,R*5.2,'#ffc8ee',1-z/160);}
   foam(bx,gy,R*(1.3+2*eo(q(h,0,520))),R*.8,q(h,0,700),10,R*.55,R_FOM,sd);}
 },[[tH,shk],[tH+110,shk],[1330,shk],[1440,shk]]);
 return wait(1541);};
//# 빛그림2
const K_RB=['#ff3a4a','#ff9a2a','#ffe83a','#4ae86a','#3adcf0','#4a7aff','#b05aff'].map(C),K_RBL=['#ffb0b8','#ffd8a8','#fffac0','#c8ffd0','#c8f8ff','#c0d4ff','#e4c8ff'].map(C),
 R_LUS=ramp(['','#2a3a9a','#5a7af0','#9ac4ff','#d8f0ff','#ffffff'],[14,60,114,170,220]),K_LUS=['#2a3a9a','#6a8cf8','#b0d8ff','#f0faff','#ffffff'].map(C),K_LSP=['#ffffff','#d8f0ff','#9ac4ff','#c8b0ff'].map(C),R_LIT3=ramp(['','#e8f4ff','#ffffff','#ffffff']),K_OBS=['#0a0814','#1c1830','#342e52','#6a62a0','#e4dcff'].map(C);
/* 십자 빛살 (렌즈 반짝임) */
function flare(x,y,r,cs,o){o=o||{};if(r<2)return;const w=o.w||.07;for(let l=0;l<cs.length;l++){const g=1-l*.28;for(const[a,k]of[[0,1],[PI/2,o.v||.8],[PI/4,.38],[-PI/4,.38]]){const L=r*k*g,z=r*w*g*(k<.5?.8:1),c=cos(a+(o.ro||0)),s=sin(a+(o.ro||0));poly([[x-c*L,y-s*L],[x+s*z,y-c*z],[x+c*L,y+s*L],[x-s*z,y+c*z]],cs[l]);}}disc(x,y,r*.13,WHT);}
/* 무지개 고리 */
function rbring(x,y,r,w,sy,er){for(let i=0;i<7;i++)wring(x,y,r-i*w*.95,w*.62,RBR[i],{sy,er,wb:.35,flow:i*3});}
const RBR=K_RB.map((c,i)=>{const a=new Uint32Array(256);for(let j=0;j<256;j++)a[j]=j<26?0:j>205?K_RBL[i]:c;return a;});
//# luster
/* 라스터퍼지: 여섯 빛구슬이 렌즈를 이루고 → 빛줄기들이 한 점에 모여 → 눈부신 빛살이 터져요 */
FX.luster=c=>{const m=mk(c),{ax,ay,bx,by,R,sd,ux,uy}=m,tH=1001,tE=1330,oy=ay-R*.7,gy=by+R*1.15;
 play(tE+780,t=>{const h=t-tH,z=t-tE;dim(t,'#0c1440',.58,0,tE+440,m);
  const k=bk(q(t,20,380)),f=q(t,tE-20,160),O=[];for(let i=0;i<6;i++){const a=t*.0022+t*t*.0000016+i*PI/3;O.push([ax+cos(a)*R*2.5*k,oy+sin(a)*R*2.1*k]);}
  if(f<1){hal(ax,oy,R*3.8,'#8ab4ff',.65*k*(1-f));for(let i=0;i<6;i++){const p=O[i],n=O[(i+1)%6];tap(p[0],p[1],n[0],n[1],.9*(1-f),.9*(1-f),K_LUS[2]);tap(p[0],p[1],ax,oy,.5,.5,K_LUS[1]);}wring(ax,oy,R*1.35*k,R*.14*(1-f),R_LUS,{wb:.2,flow:t*.05});ball(ax,oy,R*(.35+.75*eo(q(t,120,420)))*(1-f),R_LUS,{spin:t*.12,tw:1.8,amp:46,ga:50});flare(ax,oy,R*(1.6+.5*sin(t*.03))*k*(1-f),[K_LUS[2],WHT],{ro:t*.0016});if(t<520)gather(ax,oy,R*4.4,30,q(t,0,460),K_LSP,sd,{tw:1.2});}
  const u=q(t,480,tH-480);if(u>0&&f<1){const e=eo(min(1,u*1.5)),w=R*(.2+.3*q(t,640,360)+(h>0?.18:0))*(1-f);for(let l=0;l<3;l++)for(let i=0;i<6;i++){const p=O[i],g=[1,.66,.32][l],c0=l===0?K_LUS[1]:l===1?(i%2?K_LUS[2]:C('#c8b0ff')):WHT;{const x1=lerp(p[0],bx,e),y1=lerp(p[1],by,e),x9=lerp(p[0],x1,.8),y9=lerp(p[1],y1,.8);tap(p[0],p[1],x9,y9,w*.55*g+.3,w*1.2*g+.3,c0);tap(x9,y9,x1,y1,w*1.2*g+.3,e<1?.2:w*g+.3,c0);}}if(e>.9&&h<0){boom(bx,by,R*(1.2+.8*u+.25*sin(t*.09)),10,floor(t/60)*7,K_LUS,{lo:.5});sparks(bx,by,10,t%200,{sd:floor(t/200)*41,sp:R*14,life:220,g:0,w:1.4,cols:K_LSP});}}
  for(const p of O)if(f<1){disc(p[0],p[1],R*.36*k*(1-f)+1,K_LUS[0]);disc(p[0],p[1],R*.36*k*(1-f),K_LUS[2]);disc(p[0]-R*.06,p[1]-R*.08,R*.2*k*(1-f),WHT);}
  if(h>=0&&z<0){if(h<110)P.fill('#e8f4ff',.6*(1-h/110));boom(bx,by,R*(2.8+.4*sin(t*.09)),16,floor(t/60)*7,K_LUS,{lo:.46});flare(bx,by,R*(5.4+.5*sin(t*.05)),[K_LUS[1],K_LUS[2],WHT],{w:.08});for(let i=0;i<3;i++){const p=((h*.003+i/3)%1);wring(bx,by,R*(1.6+4*p),R*.38*(1-p)+.3,R_LUS,{er:.1+p*.7,flow:i*31+floor(h/333)*7});}sparks(bx,by,16,h%260,{sd:floor(h/260)*41,sp:R*18,life:270,g:0,w:1.6,cols:K_LSP});}
  if(z>=0){pop(t,tE,'#ffffff',.85,150);const g=1-q(z,120,380);if(z<260)boom(bx,by,R*4.8*(.6+.4*eo5(q(z,0,120))),18,sd,K_LUS,{lo:.4,ho:q(z,70,180)});if(g>0)flare(bx,by,R*7.5*g*(.8+.2*eo(q(z,0,120))),[K_LUS[1],K_LUS[2],WHT],{w:.075,ro:z*.0009});{const p=q(z,0,640);if(p<1)rbring(bx,by,R*(1.8+5.4*eo(p)),R*.2*(1-p)+.5,1,q(p,.4,.6));}wring(bx,gy,R*(1+5.4*eo(q(z,40,560))),R*.42*(1-q(z,40,560))+.4,R_LUS,{sy:.36,er:q(z,240,360)});bits(bx,by,thin()?14:26,z,{sd,sp:R*18,g:R*15,life:850,dr:1.5},(x,y,r,i,kk)=>chip(x,y,r,R*(.16+.3*r1(i+sd))*(1-kk*.4),i%3?K_DIB:K_LUS));sparks(bx,by,40,z,{sd,sp:R*21,life:680,g:R*2,dr:2.5,w:1.8,ln:75,cols:K_LSP});for(let i=0;i<12;i++){const p=q(z,60+i*32,480);if(p>0&&p<1)twk(bx+(r1(i*3+sd)-.5)*R*8,by+(r1(i*5+sd)-.5)*R*6.5,4*sin(p*PI),WHT,K_RBL[i%7]);}if(z<170)bloom(bx,by,R*5.6,'#d8ecff',1-z/170);}
 },[[tH,shk],[1160,shk],[tE,shk],[tE+110,shk]]);
 return wait(1570);};
//# prismlaser
/* 프리즘 레이저: 흰 빛이 검은 프리즘을 지나 일곱 색으로 갈라지고 → 다시 한 점에 모여 터져요 */
FX.prismlaser=c=>{const m=mk(c),{ax,ay,bx,by,R,sd,ux,uy}=m,tH=1026,tE=1640,py=ay-R*1.2,gy=by+R*1.15,sx=ax<W/2?1:-1;
 const tri=(x,y,r,cs,sh)=>{const p=[[x,y-r*1.12],[x+r,y+r*.66],[x-r,y+r*.66]],o=[[x,y-r*1.12-2.4],[x+r+2.2,y+r*.66+1.4],[x-r-2.2,y+r*.66+1.4]];poly(o,cs[0]);poly(p,cs[1]);poly([p[0],[x,y+r*.12],p[2]],cs[3]);poly([p[0],p[1],[x,y+r*.12]],cs[2]);if(sh!=null){for(let i=0;i<7;i++){const u=((sh+i/7)%1);const a=p[0],b=p[1];pset(lerp(a[0],b[0],u),lerp(a[1],b[1],u),K_RB[i]);const d=p[2];pset(lerp(a[0],d[0],u),lerp(a[1],d[1],u),K_RB[(i+3)%7]);}}ln(p[0][0],p[0][1]+1,x,y+r*.12,cs[4]);ln(p[2][0]+1,p[2][1],x,y+r*.12,cs[4]);ln(p[1][0]-1,p[1][1],x,y+r*.12,cs[3]);};
 play(tE+1020,t=>{const h=t-tH,z=t-tE;dim(t,'#06060e',.7,0,tE+520,m);if(t<tE+520)stars(t,24,sd,.8,WHT,C('#9a94c8'));
  const k=bk(q(t,0,320)),f=q(t,tE-10,200);
  if(f<1){const g=q(t,300,360);hal(ax,py,R*3.8,'#c8c0ff',.55*k*(1-f));if(t>140){const u=eo(q(t,140,170)),x0=sx>0?W+4:-4,y0=py-R*2.4;beam(x0,y0,lerp(x0,ax,u),lerp(y0,py,u),R*.36*(1-f),R_LUS,{t,sp:.4,amp:30,tl:.01});beam(x0,y0,lerp(x0,ax,u),lerp(y0,py,u),R*.17*(1-f),R_LIT3,{t,tl:.01});}tri(ax,py+sin(t*.006)*R*.08,R*1.75*k*(1-f*.6),K_OBS,t*.0012);if(g>0)for(let i=0;i<7;i++){const a=PI/2+.0+i/7*TAU+t*.004;pset(ax+cos(a)*R*2.3,py+sin(a)*R*2,K_RB[i]);disc(ax+cos(a)*R*2.3,py+sin(a)*R*2,R*.13*g*(1-f)+.4,K_RB[i]);}if(t<690)gather(ax,py,R*4.2,24,q(t,60,600),K_RBL,sd,{tw:2});}
  // 일곱 빛줄기
  const u=q(t,690,190);if(u>0&&f<1){const e=eo(u),cs=eio(q(t,850,tH-850)),sp=lerp(R*1.28,R*.29,cs),w=R*lerp(.15,.2+(h>0?.015*sin(t*.08):0),cs)*(1-f),q0=py+R*.1;for(let l=0;l<2;l++)for(let i=0;i<7;i++){const s=i-3,X0=ax-uy*s*R*.17,Y0=q0+ux*s*R*.17,X1=lerp(X0,bx-uy*s*sp,e),Y1=lerp(Y0,by+ux*s*sp,e),g=l?1:1.5;{const x9=lerp(X0,X1,.8),y9=lerp(Y0,Y1,.8),o=l?0:.7,c=l?K_RB[i]:K_OBS[1];tap(X0,Y0,x9,y9,w*.7*g+o,w*g*1.15+o,c);tap(x9,y9,X1,Y1,w*g*1.15+o,cs>=1?w*g+o:.2,c);}if(l)for(let j=0;j<4;j++){const v=((t*.0032+j/4+i*.13)%1)*e,v2=min(e,v+.09);tap(lerp(X0,bx-uy*s*sp,v),lerp(Y0,by+ux*s*sp,v),lerp(X0,bx-uy*s*sp,v2),lerp(Y0,by+ux*s*sp,v2),w*.42,w*.42,K_RBL[i]);}if(l&&cs<1&&u>=1)sparks(X1,Y1,3,t%150,{sd:i*9+floor(t/150)*31,sp:R*8,life:170,g:0,w:1.2,cols:[WHT,K_RBL[i],K_RB[i]]});}}
  if(h>=0&&z<0){if(h<110)P.fill('#ffffff',.6*(1-h/110));for(let i=0;i<2;i++){const p=((h*.0021+i/2)%1);rbring(bx,by,R*(1.6+5*p),R*.2*(1-p)+.4,1,.1+p*.75);}boom(bx,by,R*(2.5+.4*sin(t*.09)),14,floor(t/60)*7,[K_OBS[2],K_RB[(floor(t/60))%7],K_RBL[(floor(t/60)+2)%7],WHT,WHT],{lo:.48});flare(bx,by,R*(4.4+.5*sin(t*.05)),[K_RBL[floor(t/80)%7],WHT],{w:.07,ro:t*.0007});for(let s=0;s<2;s++)sparks(bx,by,9,h%270,{sd:floor(h/270)*41+s*300,sp:R*18,life:280,g:0,w:1.7,cols:[WHT,K_RBL[(floor(h/270)*2+s*3)%7],K_RB[(floor(h/270)*2+s*3)%7]]});}
  if(z>=0){pop(t,tE,'#ffffff',.85,150);if(z<270)boom(bx,by,R*5*(.6+.4*eo5(q(z,0,120))),20,sd,[K_OBS[1],K_RB[6],K_RB[4],K_RBL[2],WHT],{lo:.4,ho:q(z,70,190)});for(let i=0;i<2;i++){const p=q(z,i*150,700);if(p>0&&p<1)rbring(bx,i?gy:by,R*(1.8+6*eo(p)),R*.25*(1-p)+.5,i?.36:1,q(p,.4,.6));}const g=1-q(z,150,400);if(g>0)flare(bx,by,R*7*g,[K_RBL[4],WHT],{w:.07,ro:.35});bits(bx,by,thin()?18:32,z,{sd,sp:R*19,g:R*17,life:980,dr:1.4},(x,y,r,i,kk)=>chip(x,y,r,R*(.17+.32*r1(i+sd))*(1-kk*.4),i%3?[K_OBS[1],K_RB[i%7],K_RB[i%7],K_RBL[i%7],WHT]:K_OBS));for(let s=0;s<7;s++)sparks(bx,by,6,z,{sd:sd+s*50,sp:R*21,life:760,g:R*3,dr:2.5,w:1.8,ln:75,cols:[WHT,K_RBL[s],K_RB[s]]});for(let i=0;i<14;i++){const p=q(z,60+i*36,520);if(p>0&&p<1)twk(bx+(r1(i*3+sd)-.5)*R*8,by+(r1(i*5+sd)-.5)*R*6.5,4*sin(p*PI),WHT,K_RB[i%7]);}if(z<180)bloom(bx,by,R*5.8,'#ffffff',.95*(1-z/180));}
 },[[tH,shk],[1200,shk],[1400,shk],[tE,shk],[tE+120,shk]]);
 return wait(2255);};
//# 마음그림
const K_PRK=['#2a0a3a','#5a2a78','#8a4ab0','#c08ae0','#ffd8f8'].map(C),K_PSC=['#3d0a56','#dd35ae','#ff76c8','#ffc4e6','#ffffff'].map(C),R_MIS=ramp(['#9a8ad8','#c0b0f0','#e2d4fc','#f8eeff','#ffffff']),R_MIK=ramp(['#6a58b0','#6a58b0']),R_MS2=ramp(['','#6a58b0','#a894e8','#d8c0fa','#ffd8f0','#fff4fc','#ffffff'],[14,54,100,150,200,236]),K_MSP=['#ffffff','#ffd8f0','#d8c0fa','#a894e8'].map(C),FEP=reS(FEA,v=>v===C('#3a5a8a')?C('#8a5aa8'):v===C('#d8ecff')?C('#ffe4f4'):v===C('#9cc4ee')?C('#ffb8dc'):v),
 K_DNA=['#5a1c08','#ff7a2a','#ffc08a'].map(C),K_DNB=['#06363e','#1fc4b8','#a0fff0'].map(C),R_DNC=ramp(['','#1c0e4a','#5a2ac8','#a05aff','#e0b8ff','#ffffff'],[14,60,114,170,222]),K_PSB=['#1c0e4a','#7a3af0','#c890ff','#f4e4ff','#ffffff'].map(C),K_PSS=['#ffffff','#f4e4ff','#c890ff','#7a3af0'].map(C),
 K_HRT=['#7a0a3a','#e8306a','#ff6a9a','#ffb0c8','#ffffff'].map(C),K_HSP=['#ffffff','#ffc8dc','#ff6a9a','#e8306a'].map(C),K_WIL=['#0c2a7a','#2f8af0','#7accff','#fff0a0','#ffffff'].map(C),K_WSP=['#ffffff','#fff0a0','#7accff','#2f8af0'].map(C),R_WIL=ramp(['','#0c2a7a','#2f6af0','#5ab8ff','#ffe87a','#fffbd8','#ffffff'],[14,58,108,160,206,240]);
/* 뭉게구름 공 */
function cloud(x,y,r,t,sd,rp){for(let l=0;l<2;l++)for(let i=0;i<9;i++){const a=i/8*TAU+t*.0016,o=i===8?0:.56,z=r*(.52+.12*r1(i+sd))*(i===8?1.35:1);puff(x+cos(a)*r*o,y+sin(a)*r*o*.86,z+(l?0:1.3),.2,l?rp:R_MIK,i*3+sd,{grow:1,nz:N16,dx:t*.012});}}
/* 이중 나선 */
function helix(x0,y0,x1,y1,w,t,k,o){o=o||{};const dx=x1-x0,dy=y1-y0,L=hypot(dx,dy)*k;if(L<3)return;const ux=dx/hypot(dx,dy),uy=dy/hypot(dx,dy),n=ceil(L/2.2),pt=o.pt||.17,P0=[[],[]];for(let i=0;i<=n;i++){const u=i/n*L,a=u*pt-t*.012,f=min(1,i/5,(n-i)/3+.25);for(const s of[0,1]){const z=a+s*PI;P0[s].push([x0+ux*u-uy*sin(z)*w*f,y0+uy*u+ux*sin(z)*w*f,cos(z)]);}}
 for(let i=2;i<n;i+=3){const A=P0[0][i],B=P0[1][i],m=[(A[0]+B[0])/2,(A[1]+B[1])/2];tap(A[0],A[1],m[0],m[1],.9,.9,K_DNA[2]);tap(m[0],m[1],B[0],B[1],.9,.9,K_DNB[2]);}
 const T=o.th||2;for(const fr of[-1,1])for(const s of[0,1]){const cs=s?K_DNB:K_DNA;for(let l=0;l<3;l++)for(let i=1;i<=n;i++){const p=P0[s][i];if((p[2]>=0?1:-1)!==fr)continue;const g=(T*(.75+.3*p[2]))*[1.5,1,.45][l];tap(P0[s][i-1][0],P0[s][i-1][1],p[0],p[1],g,g,cs[l]);}}}
/* 하트 */
const HP=[];for(let i=0;i<40;i++){const a=i/40*TAU,s=sin(a);HP.push([s*s*s,-(13*cos(a)-5*cos(2*a)-2*cos(3*a)-cos(4*a))/16+.06]);}
function heart(x,y,r,ro,cs){if(r<2){pset(x,y,cs[2]);return;}const c=cos(ro),s=sin(ro),f=(k,ox,oy)=>HP.map(p=>{const u=p[0]*k+ox,v=p[1]*k+oy;return[x+u*c-v*s,y+u*s+v*c];});poly(f(r+1.3,0,0),cs[0]);poly(f(r,0,0),cs[1]);poly(f(r*.86,-r*.05,-r*.07),cs[2]);if(r>=4){const p=(u,v)=>[x+u*c-v*s,y+u*s+v*c],a=p(-r*.48,-r*.42);disc(a[0],a[1],r*.2,cs[3]);const b=p(-r*.52,-r*.47);disc(b[0],b[1],r*.1,cs[4]);}}
function hring(x,y,r,w,cs,er){for(let l=0;l<cs.length;l++){const g=w*(1-l/(cs.length+.2));for(let i=0;i<40;i++){if(er&&r1(i*3+5)<er)continue;const a=HP[i],b=HP[(i+1)%40];tap(x+a[0]*r,y+a[1]*r,x+b[0]*r,y+b[1]*r,g,g,cs[l]);}}}
/* 네 갈래 별 칼날 */
function star4(x,y,r,ro,cs){if(r<2){twk(x,y,2,cs[4],cs[2]);return;}for(let l=0;l<2;l++)for(let i=0;i<8;i++){const a=ro+i*PI/4,k=i%2?.46:1,L=r*k+(l?0:2),w=r*(i%2?.15:.2)+(l?0:1.3),c=cos(a),s=sin(a),m=r*.2,T=[x+c*L,y+s*L],A=[x+c*m-s*w,y+s*m+c*w],B=[x+c*m+s*w,y+s*m-c*w];if(!l){poly([[x,y],A,T,B],cs[0]);continue;}poly([[x,y],A,T],i%2?cs[1]:cs[2]);poly([[x,y],B,T],i%2?cs[2]:cs[3]);}disc(x,y,r*.2+1,cs[0]);disc(x,y,r*.2,cs[1]);disc(x-r*.04,y-r*.05,r*.11,cs[4]);}
//# mistball
/* 미스트볼: 안개가 뭉게구름 공으로 뭉쳐 두둥실 떠가다 → 퐁! 깃털과 안개가 사방으로 퍼져요 */
FX.mistball=c=>{const m=mk(c),{ax,ay,bx,by,R,sd,ux,uy}=m,tH=1077,gy=by+R*1.15,oy=ay-R*1.2;
 play(tH+1050,t=>{const h=t-tH;dim(t,'#2a1c50',.46,0,tH+660,m);
  if(t<620){const k=q(t,0,420),f=1-q(t,500,120);for(let i=0;i<8;i++){const z=((t*.0014+i/8)%1),a=i*2.4+z*5;puff(ax+cos(a)*R*3*(1-z),lerp(ay+R,oy,z)+sin(a)*R*.7*(1-z),R*(.3+.42*z)*f,.2,R_MIS,i+sd,{grow:1,nz:N8});}wring(ax,ay+R,R*2.5*eo(k),R*.24*f+.3,R_MS2,{sy:.38,flow:t*.04,er:1-f});for(let i=0;i<6;i++){const a=t*.005+i*PI/3;spr(FEP,ax+cos(a)*R*2.6*k,oy+sin(a)*R*1.2,{rot:a+1.2,sc:R/15*(1+.2*sin(a)),a:f});}}
  {const u=q(t,480,tH-480),e=u<.62?eio(u/.62)*.45:.45+.55*ei((u-.62)/.38),k=bk(q(t,90,420)),w=sin(u*PI)*R*1.5+sin(t*.006)*R*.12,X=lerp(ax,bx,e)-uy*w,Y=lerp(oy,by,e)+ux*w,r=R*(1.35+.65*u)*k;if(u<1){hal(X,Y,r*2.3,'#ffd8f0',.6*k);for(let i=0;i<7;i++){const v=e-.05-.06*i;if(v<0||u<=0)continue;const w2=sin(v*PI)*R*1.5;puff(lerp(ax,bx,v)-uy*w2,lerp(oy,by,v)+ux*w2,R*(.72-.05*i),.2+i*.1,R_MIS,i+sd,{nz:N8});}if(t>850)for(let i=0;i<3;i++){const a=t*.02+i*TAU/3;slash(X,Y,r*1.5,((a/TAU*256)|0)&255,120,R*.3,1,0,R_MS2,{sy:.6});}cloud(X,Y,r,t,sd,R_MIS);wring(X,Y,r*1.35,R*.13,R_MS2,{sy:.34,flow:t*.08,wb:.3});for(let i=0;i<5;i++){const a=t*.009+i*TAU/5;twk(X+cos(a)*r*1.4,Y+sin(a)*r*.7,2+(i%2),WHT,K_MSP[1]);}}}
  if(h>=0){pop(t,tH,'#fff0fa',.62,130);if(h<210)boom(bx,by,R*3.8*(.6+.4*eo5(q(h,0,110))),12,sd,['#6a58b0','#d8c0fa','#ffe0f4','#ffffff','#ffffff'].map(C),{lo:.6,sh:.9,ho:q(h,50,150)});for(let g=0;g<2;g++){const u=eo(q(h,g*70,640)),n=g?9:13;for(let i=0;i<n;i++){const a=(i+.5*r1(i+g*20+sd))/n*TAU,z=q(h,g*70,820+120*r1(i));if(z>0&&z<1)puff(bx+cos(a)*R*(.6+(g?2.2:3.9)*u),by+R*.3+sin(a)*R*(.4+(g?1.5:2.5)*u)-R*.6*u,R*(.95+.4*r1(i*3))*(g?.9:1),z*.96,R_MIS,i*5+g*50+sd,{nz:N8});}}for(let i=0;i<3;i++){const p=q(h,i*100,580);if(p>0&&p<1)wring(bx,i===1?gy:by,R*(1.4+5.4*eo(p)),R*(.42-.08*i)*(1-p)+.4,R_MS2,{sy:i===1?.36:1,er:q(p,.34,.66),flow:i*31});}
   for(let i=0;i<4;i++){const p=q(h,40+i*70,620);if(p>0&&p<1)slash(bx,by,R*(2.4+2.2*eo(p)),i*64+p*90,130,R*.34*(1-p),1,p*.5,R_MS2,{sy:.7,er:q(p,.4,.6)});}bits(bx,by-R*.5,thin()?9:16,h,{sd,sp:R*13,g:R*4,life:1000,dr:1.7,sway:R},(x,y,r,i,k)=>spr(FEP,x,y,{rot:r*.6,sc:R/13*(1+.4*r1(i)),a:min(1,(1-k)*3)}));for(let i=0;i<14;i++){const p=q(h,60+i*36,560);if(p>0&&p<1)twk(bx+(r1(i*3+sd)-.5)*R*8,by+(r1(i*5+sd)-.5)*R*6,4*sin(p*PI),WHT,K_MSP[1+(i%2)]);}if(h<150)bloom(bx,by,R*4.8,'#ffe0f8',.95*(1-h/150));}
 },[[tH,shk],[tH+110,shk]]);
 return wait(1593);};
//# psychoboost
/* 사이코부스트: 이중 나선이 몸을 타고 올라 → 나선을 두른 염력 광선 → 육각 충격파 */
function hexr(x,y,r,w,ro,cs){for(let l=0;l<cs.length;l++){const g=w*(1-l/(cs.length+.2));for(let i=0;i<6;i++){const a=ro+i*PI/3,b=a+PI/3;tap(x+cos(a)*r,y+sin(a)*r,x+cos(b)*r,y+sin(b)*r,g,g,cs[l]);}}}
FX.psychoboost=c=>{const m=mk(c),{ax,ay,bx,by,R,sd,ux,uy}=m,tH=1041,tE=1420,gy=by+R*1.15,oy=ay-R*.8;
 play(tE+780,t=>{const h=t-tH,z=t-tE;dim(t,'#140a30',.58,0,tE+440,m);
  if(t<tH){const k=eo(q(t,0,420)),f=1-q(t,560,90);if(f>0){for(const d of[-1,1])helix(ax+d*R*2.1,ay+R*1.3,ax+d*R*1.5,ay-R*3.4,R*.55,t*d,k*f,{pt:.24,th:R*.12});}hal(ax,oy,R*3.6,'#a05aff',.65*k*(1-q(t,900,140)));ball(ax,oy,R*(.4+.95*bk(q(t,60,440)))*(1-q(t,960,80)),R_DNC,{spin:t*.14,tw:2.6,amp:80,flow:-t*.05});for(let i=0;i<2;i++)hexr(ax,oy,R*(2+.5*i+.12*sin(t*.01+i))*k*(1-q(t,900,140)),1.6,t*.002*(i?-1:1),[K_PSB[0],i?K_DNB[1]:K_DNA[1],i?K_DNB[2]:K_DNA[2]]);if(t<560)gather(ax,oy,R*4.2,30,q(t,40,500),[WHT,K_DNA[2],K_DNB[2],K_PSB[2]],sd,{tw:2});}
  const u=q(t,560,tH-600),f=q(t,tE-40,170);if(u>0&&f<1){const e=eo(u),X=lerp(ax,bx,e),Y=lerp(oy,by,e),w=R*(.62+(h>0?.2:0)+.05*sin(t*.06))*(1-f);beam(ax,oy,X,Y,w,R_DNC,{t,sp:.4,amp:90,hd:u<1?.5:.1,tl:.06});helix(ax,oy,X,Y,w*2.1,t*1.6,1,{pt:.13,th:R*.17*(1-f)});}
  if(h>=0&&z<0){if(h<100)P.fill('#e8d0ff',.5*(1-h/100));boom(bx,by,R*(2.5+.4*sin(t*.09)),12,floor(t/60)*7,K_PSB,{lo:.5});for(let i=0;i<3;i++){const p=((h*.003+i/3)%1);hexr(bx,by,R*(1.5+4*p),R*.24*(1-p)+.4,p*1.2+i,[K_PSB[0],[K_DNA,K_DNB,K_PSB][i][1],[K_DNA,K_DNB,K_PSB][i][2]]);}sparks(bx,by,14,h%260,{sd:floor(h/260)*41,sp:R*17,life:270,g:0,w:1.6,cols:[WHT,K_DNA[1],K_DNB[1],K_PSB[1]]});}
  if(z>=0){pop(t,tE,'#f4e4ff',.8,140);if(z<270)boom(bx,by,R*4.8*(.6+.4*eo5(q(z,0,120))),18,sd,K_PSB,{lo:.42,ho:q(z,80,190)});for(let i=0;i<3;i++){const p=q(z,i*80,600);if(p>0&&p<1)hexr(bx,by,R*(1.6+(5.8-i*.8)*eo(p)),R*(.42-.08*i)*(1-p)+.4,p*(i%2?-1:1)*.9+i*.5,[K_PSB[0],[K_PSB,K_DNA,K_DNB][i][1],[K_PSB,K_DNA,K_DNB][i][2],WHT]);}for(const d of[-1,1]){const p=q(z,20,640);if(p<1){const r=R*(1.5+3.4*eo(p));let p0=null;for(let i=0;i<=44;i++){const a=i/44*TAU,o=sin(a*7+t*.012+(d>0?0:PI))*R*.42*(1-p),q0=[bx+cos(a)*(r+o),by+sin(a)*(r+o)];if(p0&&r1(i+sd)>p*.8)for(let l=0;l<2;l++)tap(p0[0],p0[1],q0[0],q0[1],[1.9,1][l]*(1-p)+.3,[1.9,1][l]*(1-p)+.3,(d>0?K_DNA:K_DNB)[l]);p0=q0;}}}wring(bx,gy,R*(1+5.4*eo(q(z,0,560))),R*.46*(1-q(z,0,560))+.4,R_DNC,{sy:.36,er:q(z,200,360)});bits(bx,by,thin()?12:22,z,{sd,sp:R*17,g:R*13,life:820,dr:1.5},(x,y,r,i,k)=>chip(x,y,r,R*(.18+.26*r1(i+sd))*(1-k*.4),i%3===0?K_PSB:i%3===1?[K_DNA[0],K_DNA[1],K_DNA[1],K_DNA[2],WHT]:[K_DNB[0],K_DNB[1],K_DNB[1],K_DNB[2],WHT]));sparks(bx,by,40,z,{sd,sp:R*20,life:680,g:R*2,dr:2.6,w:1.7,ln:72,cols:K_PSS});if(z<160)bloom(bx,by,R*5,'#c890ff',1-z/160);}
 },[[tH,shk],[1200,shk],[tE,shk],[tE+110,shk]]);
 return wait(1866);};
//# psyorb
/* 염동 폭풍: 염력 구슬 셋이 상대를 가두고 → 한꺼번에 조여들며 → 염력 회오리가 몰아쳐요 */
FX.psyorb=c=>{const m=mk(c),{ax,ay,bx,by,R,sd,ux,uy}=m,tH=1073,gy=by+R*1.25;
 play(tH+1250,t=>{const h=t-tH;dim(t,'#1a0830',.6,0,tH+860,m);
  const orb=(x,y,r,i)=>{hal(x,y,r*2.4,'#dd35ae',.6);ball(x,y,r,R_PSY,{spin:t*.22*(i%2?-1:1),tw:3,amp:80,flow:-t*.05});wring(x,y,r*1.7,r*.2,R_PSY,{sy:.36,ro:.5*sin(t*.004+i*2),wb:.2,flow:t*.08+i*31});};
  if(t<560){const k=q(t,0,360),f=1-q(t,470,90);wring(ax,ay+R,R*2.7*eo(k),R*.26*f+.3,R_PSY,{sy:.38,flow:t*.05,er:1-f});bits(ax,ay+R*1.1,thin()?6:11,t%620,{sd:sd+floor(t/620)*31,sp:R*2,g:-R*9,life:640,rx:R*2.6,ry:R*.6,a0:-PI/2,aw:1},(x,y,ro,i,kk)=>rock(x,y,R*(.14+.18*r1(i+sd))*(1-kk*.5)*f,i+sd,ro,K_RCK));for(let i=0;i<4;i++){const z=((t*.0022+i/4)%1);wring(ax,ay-R*.3,R*(.8+3*z),R*.16*(1-z)*f+.2,R_PSY,{er:.3+.5*z,flow:i*31});}gather(ax,ay,R*3.8,24,q(t,0,460),['#ffffff','#ffc4e6','#dd35ae'].map(C),sd,{tw:2.4});}
  const O=[];if(t<tH)for(let i=0;i<3;i++){const a0=t*.0052+i*TAU/3,x0=ax+cos(a0)*R*2.2*bk(q(t,i*60,300)),y0=ay-R*.4+sin(a0)*R*1*bk(q(t,i*60,300)),u=eio(q(t,520+i*20,260)),a1=-PI/2+i*TAU/3+t*.0035,rr=lerp(R*3.2,R*.2,ei3(q(t,870,tH-870))),x1=bx+cos(a1)*rr,y1=by+sin(a1)*rr,sg=(i-1)*R*2.4*sin(u*PI);O.push([lerp(x0,x1,u)-uy*sg,lerp(y0,y1,u)+ux*sg,R*(.72+.14*u)*bk(q(t,i*60,300)),u]);}
  if(t>=800&&t<tH){const k=q(t,800,80);for(let l=0;l<3;l++)for(let i=0;i<3;i++){const A=O[i],B=O[(i+1)%3];tap(A[0],A[1],B[0],B[1],[2.2,1.3,.6][l]*k,[2.2,1.3,.6][l]*k,[C('#8c1a96'),C('#ff76c8'),WHT][l]);}for(let i=0;i<3;i++){const z=1-((t*.0044+i/3)%1);wring(bx,by,R*(1+3.2*z),R*.2,R_PSY,{er:.5*z,flow:i*31});}focus(bx,by,R*4,t*.006,14,sd,C('#ffc4e6'),.3*k);}
  O.forEach((p,i)=>{if(p[3]>0&&p[3]<1)beam(p[0]-ux*R*3*hump(p[3]),p[1]-uy*R*3*hump(p[3]),p[0],p[1],p[2]*.8,R_PSY,{t,sp:.3,amp:110,tl:.95});orb(p[0],p[1],p[2],i);});
  if(h>=0){pop(t,tH,'#ffd8f0',.7,130);const g=bk(q(h,0,320)),f=q(h,700,340);if(h<240)boom(bx,by,R*4*(.6+.4*eo5(q(h,0,110))),16,sd,K_PSC,{lo:.42,ho:q(h,50,190)});if(f<1){const orbR=fr=>{for(let i=0;i<(thin()?8:14);i++){const p=((h*.0007+r1(i+sd))%1),a=i*2.4+t*.011,d=R*(1+2*p),s=sin(a);if((s>0)!==fr)continue;rock(bx+cos(a)*d+sin(t*.007+p*4.4)*R*.4,gy-p*R*6*g+s*d*.3,R*(.18+.24*r1(i*3))*(1-f),i+sd,a,K_PRK);}};orbR(false);twister(bx,gy,R*6.4*g,R*.8,R*2.5,t,R_PSY,{er:.1+f,turns:4,gap:.5,sp:.015});orbR(true);for(let i=0;i<3;i++){const p=((h*.0019+i/3)%1);wring(bx,lerp(gy,gy-R*5.6*g,p),R*(1.2+2.4*p),R*.24*(1-p)*(1-f)+.2,R_VIO,{sy:.3,er:.2+.6*p,flow:i*31+h*.1});}}
   for(let i=0;i<2;i++){const p=q(h,i*120,600);if(p>0&&p<1)wring(bx,gy,R*(1+(5.8-i)*eo(p)),R*(.5-.12*i)*(1-p)+.4,R_PSY,{sy:.36,er:q(p,.35,.65),flow:i*31});}crack(bx,gy,R*3.6,eo3(q(h,0,200)),sd+3,h>820?[C('#3d0a56')]:['#3d0a56','#dd35ae','#ffc4e6'].map(C),{n:8,w:1.9});sparks(bx,by,34,h,{sd,sp:R*19,life:720,g:0,dr:2.6,w:1.7,ln:70,cols:['#ffffff','#ffc4e6','#ff76c8','#8c1a96'].map(C)});if(h<160)bloom(bx,by,R*5,'#ff76c8',1-h/160);}
 },[[tH,shk],[tH+110,shk],[tH+300,shk],[tH+80,()=>lift(c.toEl,22,680)]]);
 return wait(1874);};
//# heartwave
/* 마음의 파동: 두근두근 뛰는 하트가 → 맥박 물결을 타고 전해져 → 커다란 하트로 부풀어 터져요 */
FX.heartwave=c=>{const m=mk(c),{ax,ay,bx,by,R,sd,ux,uy}=m,tH=1061,T2=1420-tH,oy=ay-R*.9,beat=t=>{const p=(t%360)/360;return 1+.16*(p<.14?sin(p/.14*PI):p>.22&&p<.4?.7*sin((p-.22)/.18*PI):0);};
 play(tH+1150,t=>{const h=t-tH,z=h-T2;dim(t,'#3a0424',.44,0,tH+780,m);
  if(t<tH){const k=bk(q(t,0,300)),f=1-q(t,880,160);hal(ax,oy,R*3.8,'#ff6a9a',.6*k*f);for(let i=0;i<3;i++){const p=q(t,i*360,520);if(p>0&&p<1&&t<620+i*50)hring(ax,oy,R*(1.7+2.6*eo(p)),R*.2*(1-p)+.3,K_HRT.slice(1,4),q(p,.45,.55));}heart(ax,oy,R*1.75*k*f*beat(t),0,K_HRT);for(let i=0;i<9;i++){const p=((t*.0011+r1(i+sd))%1);heart(ax+(r1(i*3+sd)-.5)*R*4.4+sin(p*7+i)*R*.2,ay+R-p*R*4.4,R*(.16+.14*r1(i))*f*min(1,p*5,(1-p)*4),sin(p*6+i)*.3,K_HRT);}}
  // 맥박 물결
  const u=q(t,560,tH-560);if(t>560&&h<220){const f=q(h,60,160),n=70,wv=v=>{const p=(v*3.1-t*.0032)%1,w=p<0?p+1:p;return w<.1?0:w<.16?-(w-.1)/.06*.5:w<.24?-.5+(w-.16)/.08*2.1:w<.33?1.6-(w-.24)/.09*2.7:w<.4?-1.1+(w-.33)/.07*1.1:w<.55?0:w<.7?.42*sin((w-.55)/.15*PI):0;};for(let l=0;l<3;l++){let p0=null;for(let i=0;i<=n;i++){const v=i/n;if(v>u)break;const o=wv(v)*R*1.25*(1-f)*min(1,v*8,(1-v)*8),x=lerp(ax,bx,v)-uy*o,y=lerp(oy,by,v)+ux*o;if(p0)tap(p0[0],p0[1],x,y,[2.3,1.4,.6][l]*(1-f)+.2,[2.3,1.4,.6][l]*(1-f)+.2,[K_HRT[0],K_HRT[2],WHT][l]);p0=[x,y];}}for(let i=0;i<4;i++){const v=u-.02-i*.2;if(v<=0||h>=0)continue;hring(lerp(ax,bx,v),lerp(oy,by,v),R*(.9+1.3*v),R*.18,K_HRT.slice(1,4));}if(h<0)heart(lerp(ax,bx,u),lerp(oy,by,u),R*(.8+.5*u),0,K_HRT);}
  if(h>=0){if(h<100)P.fill('#ffd0e0',.5*(1-h/100));if(z<0){const g=bk(q(h,0,240))*(1+.12*ei(q(h,240,T2-240)))*beat(h);hal(bx,by,R*4.8,'#ff6a9a',.7);for(let i=0;i<3;i++){const p=((h*.0026+i/3)%1);hring(bx,by,R*(2.2+3.4*p),R*.24*(1-p)+.3,K_HRT.slice(1,4),q(p,.45,.55));}heart(bx,by,R*2.7*g+((floor(h/40)&1)&&h>240?.8:0),0,K_HRT);if(h<200)boom(bx,by,R*3.6*(.6+.4*eo5(q(h,0,100))),14,sd,K_HRT,{lo:.44,ho:q(h,30,160)});sparks(bx,by,16,h,{sd,sp:R*14,life:420,g:0,w:1.5,cols:K_HSP});}
   else{pop(t,tH+T2,'#fff0f4',.7,130);if(z<230)boom(bx,by,R*4.7*(.6+.4*eo5(q(z,0,110))),16,sd,K_HRT,{lo:.44,ho:q(z,50,180)});for(let i=0;i<3;i++){const p=q(z,i*90,560);if(p>0&&p<1)hring(bx,by,R*(2+(4.6-i*.6)*eo(p)),R*(.4-.08*i)*(1-p)+.3,i===1?[K_HRT[3],WHT]:K_HRT.slice(1,4),q(p,.4,.6));}bits(bx,by-R*.4,thin()?16:30,z,{sd,sp:R*17,g:R*10,life:950,dr:1.7,sp2:4},(x,y,r,i,k)=>heart(x,y,R*(.24+.34*r1(i+sd))*(1-k*.5),sin(r)*.6,i%4===0?[K_HRT[0],K_HRT[3],WHT,WHT,WHT]:K_HRT));sparks(bx,by,34,z,{sd,sp:R*19,life:660,g:R*2,dr:2.6,w:1.7,ln:70,cols:K_HSP});for(let i=0;i<10;i++){const p=q(z,60+i*36,500);if(p>0&&p<1)twk(bx+(r1(i*3+sd)-.5)*R*8,by+(r1(i*5+sd)-.5)*R*6,4*sin(p*PI),WHT,K_HRT[3]);}if(z<150)bloom(bx,by,R*5,'#ff9ab8',1-z/150);}}
 },[[tH,shk],[1420,shk],[1530,shk]]);
 return wait(1881);};
//# willstar
/* 의지의 일격: 네 조각이 모여 별 칼날이 되고 → 돌진해 갈아 베고 → 여덟 갈래 별로 번쩍! */
FX.willstar=c=>{const m=mk(c),{ax,ay,bx,by,R,sd,ux,uy}=m,tH=925,T2=1120-tH,gy=by+R*1.15,oy=ay-R*.6;
 play(tH+1200,t=>{const h=t-tH,z=h-T2;dim(t,'#081a4a',.54,0,tH+860,m);
  const sp=t<560?t*t*.00003:9.4+(t-560)*.032;
  if(t<560){const k=eo5(q(t,0,140)),g=q(t,120,120);hal(ax,oy,R*3.6,'#5ab8ff',.6*k);if(t<128)for(let i=0;i<4;i++){const a=sp+i*PI/2,d=R*4*(1-k)+R*.7,c0=cos(a),s0=sin(a),X=ax+c0*d,Y=oy+s0*d;poly([[X-c0*R*.6-s0*R*.4,Y-s0*R*.6+c0*R*.4],[X+c0*R*1.5,Y+s0*R*1.5],[X-c0*R*.6+s0*R*.4,Y-s0*R*.6-c0*R*.4]],K_WIL[2]);}else{star4(ax,oy,R*2*(1+.35*(1-g)),sp,K_WIL);if(t<420)twk(ax+R*.8,oy-R*.8,R*.9*hump(q(t,130,260)),WHT,K_WIL[3]);if(t<330)wring(ax,oy,R*(1.4+3*eo(q(t,120,210))),R*.34*(1-q(t,120,210))+.3,R_WIL,{er:q(t,200,130)});}gather(ax,oy,R*4,24,q(t,130,400),K_WSP,sd,{tw:2.6});if(t>300)wring(ax,oy,R*2.15,R*.16*q(t,300,200),R_WIL,{flow:t*.3,er:.3});}
  {const u=q(t,560,tH-560);if(u>0&&u<1){const e=ei(u)*.6+u*.4,X=lerp(ax,bx,e),Y=lerp(oy,by,e),r=R*(2+.6*u);focus(bx,by,R*3.4,t*.006,16,sd,K_WIL[3],.3*u);beam(X-ux*R*4.4*min(1,u*3),Y-uy*R*4.4*min(1,u*3),X,Y,R*.9,R_WIL,{t,sp:.4,amp:100,tl:.92});wring(X,Y,r*1.02,R*.24,R_WIL,{flow:t*.4,er:.25});for(let j=2;j>0;j--)spr4(X,Y,r,sp-j*.24,.3-.08*j);star4(X,Y,r,sp,K_WIL);}}
  function spr4(x,y,r,ro,a){for(let i=0;i<4;i++){const b=ro+i*PI/2,c0=cos(b),s0=sin(b);for(let u=r*.3;u<r;u+=1){const w=r*.2*(1-u/r)+.5;for(let v=-w;v<=w;v+=1){const px=round(x+c0*u-s0*v),py=round(y+s0*u+c0*v);if(px>=0&&px<W&&py>=0&&py<H)bl(py*W+px,K_WIL[2],a);}}}}
  if(h>=0&&z<0){if(h<80)P.fill('#d8f0ff',.45*(1-h/80));const r=R*(2.7+.2*sin(h*.1));for(const a of[.72,PI-.72])claw(bx,by,a,R*9,R*.8*(h<70?1.4:1),eo3(q(h,0,80)),1-q(h,90,110),1,[K_WIL[0],K_WIL[1],K_WIL[2],WHT],.03);wring(bx,by,r,R*.3,R_WIL,{flow:t*.4,er:.2});star4(bx,by,r,sp,K_WIL);for(let i=0;i<4;i++){const a=sp*1.5+i*PI/2;sparks(bx+cos(a)*r*.8,by+sin(a)*r*.8,5,(h+i*20)%90,{sd:floor(h/90)*23+i*50,sp:R*17,life:170,g:R*6,a0:a+PI/2,aw:1,w:1.6,cols:K_WSP});}}
  if(z>=0){pop(t,tH+T2,'#fffbe0',.75,140);const g=1-q(z,170,380);if(z<250)boom(bx,by,R*4.6*(.6+.4*eo5(q(z,0,110))),16,sd,K_WIL,{lo:.4,ho:q(z,70,180)});if(g>0){flare(bx,by,R*7*(.7+.3*eo5(q(z,0,120)))*g,[K_WIL[1],K_WIL[2],WHT],{w:.11,v:1});flare(bx,by,R*4.6*(.7+.3*eo5(q(z,0,120)))*g,[K_GLD[2],K_WIL[3],WHT],{w:.12,v:1,ro:PI/4});}for(let i=0;i<3;i++){const p=q(z,i*90,580);if(p>0&&p<1)wring(bx,i===1?gy:by,R*(1.4+(5.4-i*.5)*eo(p)),R*(.48-.1*i)*(1-p)+.4,i===1?R_GOL:R_WIL,{sy:i===1?.36:1,er:q(p,.35,.65),flow:i*31});}bits(bx,by,thin()?10:18,z,{sd,sp:R*18,g:R*12,life:920,dr:1.5},(x,y,r,i,k)=>i%3?chip(x,y,r,R*(.18+.28*r1(i+sd))*(1-k*.4),K_DIB):star4(x,y,R*(.4+.2*r1(i))*(1-k*.5),r,K_WIL));sparks(bx,by,42,z,{sd,sp:R*20,life:740,g:R*2,dr:2.6,w:1.8,ln:74,cols:K_WSP});for(let i=0;i<12;i++){const p=q(z,60+i*36,520);if(p>0&&p<1)twk(bx+(r1(i*3+sd)-.5)*R*8,by+(r1(i*5+sd)-.5)*R*6.5,4*sin(p*PI),WHT,K_WIL[2+(i&1)]);}if(z<160)bloom(bx,by,R*5.2,'#a8dcff',1-z/160);}
 },[[tH,shk],[1000,shk],[1120,shk],[1230,shk]]);
 return wait(1829);};
//# 노래그림
const K_ICB=['#1c3f98','#3b86dc','#74c8ff','#eafaff','#ffffff'].map(C),K_EBB=['#8a4a00','#ffb300','#ffe64a','#fffbd6','#ffffff'].map(C),K_SNB=['#1c2a5a','#f0489a','#7affc8','#fffbe0','#ffffff'].map(C),NT1=mkS(['....kkk...','....kwyk..','....kwkyk.','....kwkkyk','....kwk.kk','....kwk...','....kwk...','.kkkkwk...','kwwyywk...','kwyyyok...','kyyyook...','.kyook....','..kkk.....'],{k:'#2a1040',w:'#ffffff',y:'#ffe45a',o:'#ffb020'}),
 NT2=mkS(['...kkkkkkkkk','...kwwyyyyyk','...kwkkkkkyk','...kwyyyyyyk','...kwkkkkkyk','...kwk...kyk','...kwk...kyk','.kkkwk.kkkyk','kwwywkkwwyyk','kwyyokkwyyok','kyyookkyyook','.kook..kook.','..kk....kk..'],{k:'#2a1040',w:'#ffffff',y:'#ffe45a',o:'#ffb020'}),
 K_NHU=[['#ffe45a','#ffb020'],['#7affc8','#1fc48a'],['#ff9ad0','#f0489a'],['#8adcff','#2f9cf0'],['#d8a8ff','#9a5af0']].map(a=>a.map(C)),NTS=K_NHU.map(h=>[NT1,NT2].map(s=>reS(s,v=>v===C('#ffe45a')?h[0]:v===C('#ffb020')?h[1]:v))),
 R_SNG=ramp(['','#0c4a4a','#1fa88a','#6ff0c0','#d0ffe8','#ffffff'],[14,60,114,170,222]),R_SNP=ramp(['','#6a1458','#e0489a','#ff9ad0','#ffe0f0','#ffffff'],[14,60,114,170,222]),
 R_TER=ramp(['','#3d0a56','#a02aa8','#f05ac8','#ffa8e4','#ffe4f8','#ffffff'],[14,58,108,160,206,240]),K_TER=['#2a0640','#7a1c8c','#c83ab0','#ff7ad0','#ffc8ec','#ffffff'].map(C);
/* 육각 타일이 깔리는 염력 바닥. k 퍼진 정도 */
function hexfl(x,y,rx,ry,k,t,o){o=o||{};if(k<=0)return;const cs=o.cs||K_TER,Z=rx/5.2,a=o.a==null?1:o.a;shade(x-rx*1.02,y-ry*1.02,x+rx*1.02,y+ry*1.02,(px,py,i)=>{const dx=(px-x)/rx,dy=(py-y)/ry,d=sqrt(dx*dx+dy*dy);if(d>k||d>1)return 0;const X=dx*5.2,Y=dy*5.2,q0=X*2/3,r0=-X/3+Y*.57735,s0=-q0-r0;let q2=round(q0),r2=round(r0),s2=round(s0);const a1=abs(q2-q0),b1=abs(r2-r0),c1=abs(s2-s0);if(a1>b1&&a1>c1)q2=-r2-s2;else if(b1>c1)r2=-q2-s2;const cx=q2*1.5,cy=(r2+q2/2)*1.73205,ex=abs(X-cx),ey=abs(Y-cy),e=max(ey*1.1547,ex+ey*.57735),dc=sqrt(cx*cx+cy*cy)/5.2,w=(dc*1.6-t*.0016)%1,g=w<0?w+1:w,fr=max(0,(k-dc)*4);let c;if(e>.86)c=cs[g<.2?4:3];else c=cs[g<.12?4:g<.26?3:g<.42?2:((q2*7+r2*3)&3)?1:0];if(d>k-.05||d>.97)c=cs[5];const al=a*(e>.86?.95:.72)*min(1,fr+.3);if(al>=.97)return c;bl(i,c,al);return 0;});}
//# tapulele
/* 사이코필드: 육각 염력 바닥이 펼쳐지고 → 구슬이 건너가 → 상대 발밑에서 빛기둥 타일이 솟구쳐요 */
FX.tapulele=c=>{const m=mk(c),{ax,ay,bx,by,R,sd,ux,uy}=m,tH=908,gy=by+R*1.25,ag=ay+R*1.1,oy=ay-R*1.7;
 play(tH+1100,t=>{const h=t-tH;dim(t,'#1e0630',.5,0,tH+720,m);
  if(t<760){const f=1-q(t,600,160);hexfl(ax,ag,R*3.4,R*1.25,eo(q(t,0,320)),t,{a:f});for(let i=0;i<16;i++){const p=((t*.0013+r1(i+sd))%1),x=ax+(r1(i*3+sd)-.5)*R*5.4,y=ag-p*R*4.6;tap(x,y,x,y+R*.5*(1-p),.8,.4,K_TER[4]);if(i%4===0)twk(x,y,2,WHT,K_TER[4]);}}
  {const u=q(t,500,tH-500),k=bk(q(t,80,340)),e=eio(u),w=sin(u*PI)*R*1.7,X=lerp(ax,bx,e)-uy*w,Y=lerp(oy,by,e)+ux*w,r=R*(1.05+.45*u)*k;if(u<1){hal(X,Y,r*2.6,'#ff7ad0',.65*k);if(u>0)beam(lerp(ax,bx,max(0,e-.3))-uy*sin(max(0,u-.2)*PI)*R*1.7,lerp(oy,by,max(0,e-.3))+ux*sin(max(0,u-.2)*PI)*R*1.7,X,Y,r*.7,R_TER,{t,sp:.3,amp:110,tl:.95});ball(X,Y,r,R_TER,{spin:t*.13,tw:1.6,amp:56,flow:-t*.03,ga:26,fr:.03});for(let i=0;i<2;i++)wring(X,Y,r*(1.42+.32*i),R*.13,i?R_VIO:R_TER,{sy:i?.36:.9,flow:t*(i?.1:-.07),wb:.3});for(let i=0;i<6;i++){const a=t*.008+i*PI/3;heart(X+cos(a)*r*1.7,Y+sin(a)*r*.75,R*.2*k*(1+.4*sin(a)),0,K_HRT);}}}
  if(h>=0){pop(t,tH,'#ffd8f4',.62,130);const f=q(h,760,320),k=eo(q(h,0,260));hexfl(bx,gy,R*4.7,R*1.75,k,h*1.6,{a:1-f});if(h<220)boom(bx,by,R*3.6*(.6+.4*eo5(q(h,0,110))),14,sd,K_PSC,{lo:.44,ho:q(h,40,170)});
   // 솟아오르는 육각 빛기둥
   const PL=[];for(let i=0;i<13;i++){const g=i===0?0:i<5?1:2,n=g===1?4:8,a=g===0?0:((i-(g===1?1:5))/n+g*.08)*TAU,d=[0,1.55,3.1][g];PL.push([bx+cos(a)*R*d,gy+sin(a)*R*d*.37,g,i]);}PL.sort((a,b)=>a[1]-b[1]);for(const p of PL){const z=q(h,30+p[2]*75+r1(p[3])*30,620);if(z<=0||z>=1)continue;const H0=R*[5.2,3.6,2.2][p[2]]*(z<.25?eo(z/.25):1-ei((z-.25)/.75)),w=R*.62,x=p[0],y=p[1];if(H0<1)continue;const top=y-H0,ry=w*.42;rectA(x-w,top,w*.55,H0,K_TER[4],.62);rectA(x-w*.45,top,w*.95,H0,K_TER[3],.7);rectA(x+w*.5,top,w*.55,H0,K_TER[2],.66);const hx=(yy,c,g)=>poly([[x-w*g,yy],[x-w*.5*g,yy-ry*g],[x+w*.5*g,yy-ry*g],[x+w*g,yy],[x+w*.5*g,yy+ry*g],[x-w*.5*g,yy+ry*g]],c);hx(top,K_TER[5],1.08);hx(top,K_TER[3],.84);hx(top,K_TER[4],.5);ln(x-w,top,x-w,y,K_TER[5]);ln(x+w,top,x+w,y,K_TER[4]);}
   for(let i=0;i<2;i++){const p=q(h,i*150,560);if(p>0&&p<1)wring(bx,gy,R*(1.2+5.2*eo(p)),R*.42*(1-p)+.4,i?R_VIO:R_TER,{sy:.37,er:q(p,.35,.65),flow:i*31});}bits(bx,by,thin()?9:16,h,{sd,sp:R*13,g:-R*3,life:980,dr:1.8,sp2:4},(x,y,r,i,kk)=>heart(x,y,R*(.2+.24*r1(i+sd))*(1-kk*.5),sin(r)*.5,K_HRT));sparks(bx,by,30,h,{sd,sp:R*17,life:680,g:-R*3,dr:2.6,w:1.6,ln:66,cols:K_HSP});for(let i=0;i<12;i++){const p=q(h,80+i*40,520);if(p>0&&p<1)twk(bx+(r1(i*3+sd)-.5)*R*8,gy-p*R*5*r1(i*5+sd)-R,4*sin(p*PI),WHT,K_TER[4]);}if(h<150)bloom(bx,by,R*4.8,'#ff9ae0',.95*(1-h/150));}
 },[[tH,shk],[tH+110,shk],[tH+40,()=>lift(c.toEl,26,560)]]);
 return wait(1367);};
//# triattack
/* 트라이어택: 불·번개·얼음 구슬이 세모로 이어져 돌다 → 셋이 꼬여 날아가 → 세 색으로 터져요 */
FX.triattack=c=>{const m=mk(c),{ax,ay,bx,by,R,sd,ux,uy}=m,tH=965,gy=by+R*1.15,oy=ay-R*.7,T0=[0,150,310],RP=[R_FIR,R_GOL,R_ICE],CO=[['#ad1d10','#ff8a1f','#fff0a0'],['#c8720c','#ffe64a','#ffffff'],['#1c3f98','#74c8ff','#ffffff']].map(a=>a.map(C)),A0=[PI*.83,-PI/2,PI*.17];
 play(tH+1200,t=>{const h=t-tH;dim(t,'#12122e',.52,0,tH+760,m);
  const orb=(x,y,r,i)=>{if(r<1)return;if(i===0)sun(x,y,r,t,R_SUN);else if(i===1){ball(x,y,r,R_GOL,{spin:t*.3,tw:3,amp:90});for(let j=0;j<2;j++){const a=r1(floor(t/50)*3+j)*TAU;bolt(x+cos(a)*r*.6,y+sin(a)*r*.6,x+cos(a+.5)*r*2,y+sin(a+.5)*r*2,1,floor(t/50)*7+j,K_ELC.slice(1),{br:0});}}else{ball(x,y,r,R_ICE,{spin:-t*.1,tw:1.4,amp:60});for(let j=0;j<5;j++){const a=j*TAU/5+t*.004;chip(x+cos(a)*r*1.35,y+sin(a)*r*1.35,a,r*.34,K_ICE);}}};
  const sp=t<560?t*.0014+t*t*.0000042:2.1+(t-560)*.011;
  if(t<560){const O=[];for(let i=0;i<3;i++){const k=bk(q(t,T0[i],200)),a=A0[i]+sp;O.push([ax+cos(a)*R*2*(.4+.6*k),oy+sin(a)*R*1.75*(.4+.6*k),R*.78*k,k]);const z=t-T0[i];if(z>=0&&z<220)wring(O[i][0],O[i][1],R*(.6+2*eo(z/220)),R*.26*(1-z/220)+.3,RP[i],{er:q(z,90,130)});}const kk=q(t,430,70);if(kk>0)for(let l=0;l<2;l++)for(let i=0;i<3;i++){const P1=O[i],P2=O[(i+1)%3],n=12;for(let j=0;j<n;j++){const u=j/n,v=(j+1)/n;if(v>kk)break;tap(lerp(P1[0],P2[0],u),lerp(P1[1],P2[1],u),lerp(P1[0],P2[0],v),lerp(P1[1],P2[1],v),l?.8:1.9,l?.8:1.9,l?WHT:CO[u<.5?i:(i+1)%3][1]);}}hal(ax,oy,R*3.8,'#ffffff',.35*q(t,310,200));O.forEach((p,i)=>orb(p[0],p[1],p[2],i));wring(ax,ay+R,R*2.4*eo(q(t,0,320)),R*.22*(1-q(t,300,250))+.3,R_GOL,{sy:.38,flow:t*.04});}
  {const u=q(t,560,tH-560);if(u>0&&u<1){const e=ei(u)*.45+u*.55,f=i=>v=>{const a=A0[i]+2.1+v*11,w=R*(2*(1-v)+.5)*(1-.3*sin(v*PI));return[lerp(ax,bx,v)-uy*sin(a)*w,lerp(oy,by,v)+ux*sin(a)*w,cos(a)];};for(const s of[-1,1])for(let i=0;i<3;i++)rib(f(i),max(0,e-.42),e,R*.55,CO[i],24,s);for(let i=0;i<3;i++){const p=f(i)(e);orb(p[0],p[1],R*(.8+.15*p[2]),i);}}}
  if(h>=0){for(let i=0;i<3;i++){const z=h-[0,20,45][i];if(z<0)continue;if(z<100)P.fill(['#ffd0a0','#fff6b0','#d0f0ff'][i],.36*(1-z/100));const a=A0[i],x=bx+cos(a)*R*1.35,y=by+sin(a)*R*1.05;if(z<250)boom(x,y,R*3*(.6+.4*eo5(q(z,0,100))),13,sd+i*9,i===0?K_FIR:i===1?K_EBB:K_ICB,{lo:.44,ho:q(z,60,170)});sparks(x,y,14,z,{sd:sd+i*50,sp:R*17,life:620,g:i===2?R*10:0,dr:2.5,w:1.7,ln:70,cols:i===0?K_EMB:i===1?[WHT,K_ELC[2],K_ELC[1]]:K_EMW});}
   const g=1-q(h,560,340);if(g>0){const FA=[];for(let i=0;i<4;i++){const a=PI*.62+i*.3;flame(bx+cos(a)*R*2.7,gy+sin(a)*R*.7-R*.2,R*.42,R*(2.4+.7*r1(i))*g*eo(q(h,30,160)),t+i*130,R_FIR,{sd:i,sp:.12});}for(let i=0;i<4;i++){const a=PI*.38-i*.3;crys(bx+cos(a)*R*2.7,gy+sin(a)*R*.7,R*.44,R*(2+.8*r1(i*3)),(i-1.2)*.16+.12,K_ICE,bk(q(h,40+i*26,200))*g,i*9+sd);}if((floor(h/55))%3<2)for(let i=0;i<2;i++)bolt(bx+(r1(floor(h/55)*3+i)-.5)*R*3,by-R*5.5,bx+(r1(floor(h/55)*5+i)-.5)*R*2,by-R*.2,R*.13*g+.4,floor(h/55)*7+i,K_ELC,{br:2});}
   {const p=q(h,40,560);if(p<1){const r=R*(1.6+4.6*eo(p)),V=j=>{const a=A0[j%3]+p*.7;return[bx+cos(a)*r,by+sin(a)*r*.92];};for(let l=0;l<3;l++)for(let j=0;j<3;j++){const A=V(j),B=V(j+1),n=10;for(let k=0;k<n;k++){const u=k/n,v=(k+1)/n,w=[2.8,1.7,.7][l]*(1-p)+.2;tap(lerp(A[0],B[0],u),lerp(A[1],B[1],u),lerp(A[0],B[0],v),lerp(A[1],B[1],v),w,w,CO[u<.5?j:(j+1)%3][l]);}}}}
   crack(bx,gy,R*3.2,eo3(q(h,0,180)),sd+3,h>700?K_CRK.slice(0,1):[C('#2a120c'),C('#ffb300'),WHT],{n:8,w:1.8});wring(bx,gy,R*(1+5*eo(q(h,30,540))),R*.42*(1-q(h,30,540))+.4,R_GOL,{sy:.36,er:q(h,240,330)});for(let i=0;i<7;i++){const p=q(h,120+i*40,640);if(p>0&&p<1)flk(bx+R*(1+2.6*r1(i+sd)),by-R*2+p*R*3.4,i%3,min(1,(1-p)*3));}if(h<160)bloom(bx,by,R*5,'#fff4d8',1-h/160);}
 },[[tH,shk],[tH+45,shk],[tH+160,shk]]);
 return wait(1959);};
//# relicsong
/* 태고의 노래: 오선지가 물결치며 흘러가 상대를 감싸고 → 음표들이 별처럼 터져요 */
FX.relicsong=c=>{const m=mk(c),{ax,ay,bx,by,R,sd,ux,uy}=m,tH=900,gy=by+R*1.15,oy=ay-R*.6;
 const pth=(v,o)=>{if(v<.55){const u=v/.55,w=sin(u*TAU)*R*1.7*(.35+.65*sin(u*PI));const x=lerp(ax,bx-uy*R*2.6,u),y=lerp(oy,by+ux*R*2.6,u);return[x-uy*(w+o),y+ux*(w+o),1];}const u=(v-.55)/.45,a0=atan2(ux,-uy),a=a0+u*TAU*1.35,r=R*2.6+o;return[bx+cos(a)*r,by+sin(a)*r*lerp(1,.62,min(1,u*2)),sin(a)];};
 play(tH+1050,t=>{const h=t-tH;dim(t,'#102038',.5,0,tH+720,m);
  if(t<700){const k=q(t,0,260),f=1-q(t,560,140);hal(ax,oy,R*3.6,'#6ff0c0',.5*k*f);for(let i=0;i<4;i++){const z=((t*.0024+i/4)%1);wring(ax,oy,R*(.7+3.8*z),R*.22*(1-z)*f+.2,i%2?R_SNP:R_SNG,{er:z*.7,flow:i*31});}spr(NTS[1][1],ax,oy+sin(t*.012)*R*.2,{sc:R*1.7/12*bk(k)*f,rot:.12*sin(t*.009)});for(let i=0;i<6;i++){const p=((t*.0012+i/6)%1),a=i*2.4;spr(NTS[i%5][i&1],ax+cos(a)*R*(1.2+1.6*p),oy+R*.8-p*R*3.2,{sc:R/15*f*min(1,p*5),rot:sin(t*.008+i)*.4,a:min(1,(1-p)*3)});}}
  // 오선지
  const u=q(t,110,tH-130),f=q(h,20,220);if(u>0&&f<1){const e=u*(1+.0),tl=max(0,e-.95),n=64;for(let l=0;l<2;l++)for(let s=0;s<5;s++){const o=(s-2)*R*.36*(1+f*3)+sin(t*.01)*R*.05;let p0=null;for(let i=0;i<=n;i++){const v=lerp(tl,e,i/n),p=pth(v,o);if(p0)tap(p0[0],p0[1],p[0],p[1],l?.55:1.5*(1-f),l?.55:1.5*(1-f),l?(s%2?K_NHU[2][0]:C('#d0ffe8')):C('#1c2a5a'));p0=p;}}for(let i=0;i<13;i++){const v=(i/13+t*.00034)%1;if(v>e-.02)continue;const o=(floor(r1(i+sd)*5)-2)*R*.36*(1+f*3),p=pth(v,o),b=abs(sin(t*.012+i*1.3));spr(NTS[i%5][i&1],p[0],p[1]-b*R*.3,{sc:R/12.5*(1+.12*b)*(1-f),rot:sin(t*.01+i)*.25});}}
  if(h>=0){pop(t,tH,'#f0fff8',.6,130);const g=1-q(h,420,360);if(h<240)boom(bx,by,R*4.2*(.6+.4*eo5(q(h,0,110))),16,sd,K_SNB,{lo:.44,ho:q(h,50,180)});if(g>0)spr(NTS[0][1],bx,by-R*.2,{sc:R*3/12*bk(q(h,40,260))*(1+.05*sin(t*.03)),rot:.1*sin(t*.01),er:1-g});for(let i=0;i<4;i++){const p=q(h,i*85,560);if(p>0&&p<1)wring(bx,i===3?gy:by,R*(1.3+(5.6-i*.4)*eo(p)),R*(.46-.07*i)*(1-p)+.4,[R_SNG,R_SNP,R_GOL,R_SNG][i],{sy:i===3?.36:1,er:q(p,.35,.65),flow:i*31});}bits(bx,by-R*.4,thin()?15:28,h,{sd,sp:R*16,g:R*5,life:980,dr:1.8,sp2:5,sway:R*.6},(x,y,r,i,k)=>spr(NTS[i%5][i&1],x,y,{rot:sin(r)*.6,sc:R/13*(1+.35*r1(i))*(1-k*.4),a:min(1,(1-k)*3)}));for(let s=0;s<5;s++)sparks(bx,by,6,h,{sd:sd+s*40,sp:R*19,life:680,g:R*2,dr:2.6,w:1.7,ln:70,cols:[WHT,K_NHU[s][0],K_NHU[s][1]]});for(let i=0;i<12;i++){const p=q(h,60+i*36,500);if(p>0&&p<1)twk(bx+(r1(i*3+sd)-.5)*R*8,by+(r1(i*5+sd)-.5)*R*6,4*sin(p*PI),WHT,K_NHU[i%5][0]);}if(h<150)bloom(bx,by,R*4.8,'#c8ffe8',.95*(1-h/150));}
 },[[tH,shk],[tH+110,shk]]);
 return wait(1486);};
//# 물그림2
const K_WSP2=['#ffffff','#d8f6ff','#6fd0ff','#2f86f0'].map(C),R_WHL=ramp(['','#0a2a78','#1450c0','#2487f0','#58c4ff','#c8f4ff','#ffffff'],[26,66,108,150,196,232]),R_SEA=ramp(['','#06183e','#0c3a94','#1c6ae0','#4ab0ff','#b8ecff','#ffffff'],[14,58,108,160,206,240]),K_CAN=['#101a3a','#33467a','#6a82b8','#b8cce8','#ffffff'].map(C),K_SEA=['#06183e','#1c6ae0','#5cc0ff','#d8f6ff','#ffffff'].map(C);
/* 물방울(비눗방울): 얇은 막 + 반짝임 */
function bub(x,y,r,t,o){o=o||{};if(r<1.4){pset(x,y,K_WSP2[1]);return;}const a=o.a==null?1:o.a,rx=r*(1+.04*sin(t*.013+x)),ry=r*(1-.04*sin(t*.013+x));if(r>3)ellA(x,y,rx,ry,K_WSP2[3],.2*a);const n=ceil(r*6.4);for(let i=0;i<n;i++){const b=i/n*TAU,c=cos(b),s=sin(b),X=round(x+c*rx),Y=round(y+s*ry);if(X>=0&&X<W&&Y>=0&&Y<H)bl(Y*W+X,s>.25?K_WSP2[3]:s<-.5?WHT:K_WSP2[2],.95*a);if(r>5){const X2=round(x+c*(rx-1.2)),Y2=round(y+s*(ry-1.2));if(X2>=0&&X2<W&&Y2>=0&&Y2<H)bl(Y2*W+X2,K_WSP2[2],.45*a);}}
 if(r>3){for(let i=0;i<=8;i++){const b=PI*(1.08+.36*i/8);const w=r>12?1.4:r>7?.9:.5;disc(x+cos(b)*rx*.74,y+sin(b)*ry*.74,w,WHT);}disc(x+rx*.42,y+ry*.5,r>9?1.2:.6,K_WSP2[1]);}else pset(x-r*.35,y-r*.35,WHT);}
let R0=14;
const drops=(x,y,n,t,o)=>bits(x,y,n,t,Object.assign({sp:R0*15,g:R0*30,life:900,dr:.8,a0:-PI/2,aw:2.8},o),(X,Y,r,i,k)=>{const s=R0*(.1+.13*r1(i*3))*(1-k*.4);disc(X,Y,s+.9,K_WSP2[3]);disc(X,Y,s,K_WSP2[2]);pset(X-s*.4,Y-s*.4,WHT);});
/* 물결 무늬: 바닥에 번지는 동그란 잔물결 */
const ripl=(x,y,R,k,n)=>{for(let i=0;i<(n||2);i++){const p=k-i*.16;if(p>0&&p<1)wring(x,y,R*(.4+.6*eo(p)),R*.06*(1-p)+.4,R_WAT,{sy:.36,er:q(p,.4,.6),wb:.3,flow:i*31});}};
//# bubblepulse
/* 물의파동: 물구슬이 둥근 물결을 밀어내며 날아가 → 커다란 물방울에 가둔 뒤 → 톡! 터뜨려요 */
FX.bubblepulse=c=>{const m=mk(c),{ax,ay,bx,by,R,sd,ux,uy}=m,tH=862,T2=1500-tH,gy=by+R*1.2,oy=ay-R*.8;R0=R;
 play(tH+1120,t=>{const h=t-tH,z=h-T2;R0=R;dim(t,'#041c4a',.46,0,tH+780,m);
  if(t<tH){const u=q(t,480,tH-480),e=eio(u),k=bk(q(t,20,340)),X=lerp(ax,bx,e),Y=lerp(oy,by,e);if(t<620){ripl(ax,ay+R*1.05,R*3.2,(t%360)/360,3);for(let i=0;i<8;i++){const a=t*.0055+i*PI/4,p=q(t,i*30,260);bub(ax+cos(a)*R*2.2*p,oy+R*.5+sin(a)*R*.8,R*(.2+.16*r1(i))*p*(1-q(t,520,100)),t+i*90);}}for(let i=0;i<4;i++){const p=((t*.0026+i/4)%1),g=u>0?lerp(max(0,e-.36),e,p):0;if(u>0)hoop(lerp(ax,bx,g),lerp(oy,by,g),ux,uy,R*(2.4-1.2*p),R*.2*p+.3,[K_SEA[1],K_SEA[2],WHT],true),hoop(lerp(ax,bx,g),lerp(oy,by,g),ux,uy,R*(2.4-1.2*p),R*.14*p+.3,[K_SEA[1],K_SEA[2]],false);else wring(ax,oy,R*(1.2+2*p),R*.2*(1-p)*k+.2,R_WAT,{er:.2+.6*p,flow:i*31});}hal(X,Y,R*3,'#58c4ff',.55*k);ball(X,Y,R*(1.15+.25*u)*k*(1+.05*sin(t*.04)),R_WAT,{spin:t*.12,tw:1.8,amp:70,flow:-t*.04,fr:.08});disc(X-R*.4,Y-R*.45,R*.16*k,WHT);}
  if(h>=0){if(h<90)P.fill('#d8f6ff',.4*(1-h/90));splash(bx,gy,R*3.2,R*3.6,q(h,0,620),sd);wring(bx,gy,R*(1+4.6*eo(q(h,0,520))),R*.42*(1-q(h,0,520))+.4,R_WAT,{sy:.36,er:q(h,200,320)});drops(bx,by,thin()?10:18,h,{sd});
   if(z<0){const g=bk(q(h,20,300)),Y=by-R*.2-R*.5*eo(q(h,200,440))+sin(h*.009)*R*.1;ripl(bx,gy,R*4.4,(h%420)/420,3);bub(bx,Y,R*2.75*g,t);for(let i=0;i<(thin()?8:14);i++){const p=((h*.0011+r1(i+sd))%1);if(p*900>h)continue;bub(bx+(r1(i*3+sd)-.5)*R*7+sin(p*8+i)*R*.25,gy-p*R*5.6,R*(.16+.3*r1(i*5))*min(1,p*6),t+i*70,{a:min(1,(1-p)*4)});}}
   else{if(z<90)P.fill('#ffffff',.4*(1-z/90));const Y=by-R*.7;if(z<150)for(let i=0;i<16;i++){const a=i/16*TAU,d=R*(2.7+1.5*eo(z/150));tap(bx+cos(a)*d,Y+sin(a)*d,bx+cos(a)*(d+R*.9*(1-z/150)),Y+sin(a)*(d+R*.9*(1-z/150)),1.6*(1-z/150)+.3,.4,i%2?WHT:K_WSP2[2]);}drops(bx,Y,thin()?12:22,z,{sd:sd+40,aw:TAU,sp:R*13});for(let i=0;i<12;i++){const p=q(z,0,480),a=i*2.4;if(p<1)bub(bx+cos(a)*R*(1.5+2.6*eo(p))*(.6+.5*r1(i)),Y+sin(a)*R*(1.4+1.8*eo(p))-p*R*1.4,R*(.18+.26*r1(i*5)),t+i*70,{a:min(1,(1-p)*2.4)});}ripl(bx,gy,R*5.4,q(z,30,420),3);}
   if(h<130)bloom(bx,by,R*4.4,'#8adcff',.9*(1-h/130));}
 },[[tH,shk],[tH+110,shk],[1500,shk]]);
 return wait(1866);};
//# tapufini
/* 수호신의 파도: 물기둥이 꼬여 솟았다가 → 물결이 양쪽에서 휘감아 덮쳐 → 거대한 분수와 무지개가 떠요 */
FX.tapufini=c=>{const m=mk(c),{ax,ay,bx,by,R,sd,ux,uy}=m,tH=903,gy=by+R*1.3,ag=ay+R*1.1;
 play(tH+1080,t=>{const h=t-tH;R0=R;dim(t,'#06204e',.46,0,tH+700,m);
  if(t<700){const k=q(t,0,320),f=1-q(t,560,140);galaxy(ax,ag,R*3*eo(k),t,.38,{rp:R_WHL,sp:.09,er:1-f});for(const s of[-1,1])for(const fr of[s])rib(v=>{const a=v*11+t*.006+(s>0?PI:0),d=R*(2-.9*v);return[ax+cos(a)*d,ag-v*R*4.2*eo(k),sin(a)];},0,k*(1-q(t,560,140)*.6),R*.5*f,[K_SEA[0],K_SEA[1],K_SEA[2],WHT],26);splash(ax,ag,R*2.6,R*1.8,((t*.0022)%1),sd+floor(t*.0022));hal(ax,ay,R*3.4,'#58c4ff',.45*k*f);}
  // 물웅덩이에서 갈라져 나와 양쪽에서 휘감아 덮치는 물결 (가닥마다 끝이 뾰족해요)
  {const u=q(t,500,tH-500);if(u>0&&h<190){const f=q(h,-60,240);for(const s of[-1,1])for(let j=0;j<4;j++){const uu=cl(u*1.16-j*.05,0,1),e=ei(uu)*.3+uu*.7,b=max(f,e-.82+.06*j),A=R*[3.9,3.1,2.3,1.5][j],F=v=>{const o=s*sin(pow(v,.8)*PI)*A*(1+.07*sin(v*15-t*.02+j));return[lerp(ax,bx,v)-uy*o,lerp(ay+R*.7,by,v)+ux*o];};if(e<=b)continue;strm(F,b,e,R*[.62,.74,.58,.4][j],[[K_SEA[0],K_SEA[1],K_SEA[2]],[K_SEA[0],K_SEA[1],K_SEA[2],WHT],[K_SEA[0],K_SEA[2],K_SEA[3],WHT],[K_SEA[1],K_SEA[3],WHT]][j],26);
    if(j<2)for(let i=0;i<(thin()?5:10);i++){const v=b+(e-b)*((i+.5)/10),z=r1(i*3+j+floor(t/55)),p=F(v),o=s*(R*.7+z*R*.7);disc(p[0]-uy*o,p[1]+ux*o,R*(.08+.13*r1(i*5+j+floor(t/55)))+.4,i%3?WHT:K_SEA[3]);}}
    if(h<0)hal(lerp(ax,bx,u),lerp(ay,by,u),R*4,'#58c4ff',.4);}}
  if(h>=0){pop(t,tH,'#e8faff',.5,110);const g=bk(q(h,0,300))*(1-ei(q(h,640,330))),H0=R*5.6*g;ripl(bx,gy,R*5,(h%460)/460,3);
   if(g>.02){beam(bx,gy,bx,gy-H0,R*(1.25+.1*sin(t*.03)),R_WAT,{t,sp:.36,amp:105,fu:.9,tl:.02,rd:.5,wf:s=>1.15-.35*s+.35*pow(s,5)});for(let i=0;i<(thin()?14:26);i++){const p=((h*.0016+r1(i+sd))%1),s=i%2?1:-1,x=bx+s*R*(.4+(2.6+1.4*r1(i*3))*p),y=gy-H0*(.96+.1*r1(i))+(-R*1.6*p+p*p*(H0+R*1.4));if(y<gy+R*.3)tap(x,y,x-s*R*.22,y-R*(.5*p-.18),R*.15,.5,i%3?K_SEA[2]:WHT);}foam(bx,gy-H0,R*1.1,R*.4,.3+.25*sin(t*.03),7,R*.62,R_FOM,sd);}
   splash(bx,gy,R*3.6,R*3.4,q(h,0,560),sd);splash(bx,gy,R*2.8,R*2,((h*.0021)%1),sd+7+floor(h*.0021));
   // 무지개
   {const k=q(h,220,260)*(1-q(h,820,240));if(k>0.02)for(let i=0;i<7;i++){const r=R*(4.6-i*.2);let p0=null;for(let j=0;j<=40;j++){const v=j/40;if(v>q(h,220,360))break;const a=PI+v*PI,x=bx+cos(a)*r,y=gy-R*.1+sin(a)*r*1.05;if(p0){const n=ceil(max(abs(x-p0[0]),abs(y-p0[1])));for(let e=0;e<=n;e++){const X=round(lerp(p0[0],x,e/n)),Y=round(lerp(p0[1],y,e/n));for(let w=0;w<3;w++)if(X>=0&&X<W&&Y+w>=0&&Y+w<H&&!(D[(Y+w)*W+X]>>>24>200))bl((Y+w)*W+X,K_RB[i],.6*k);}}p0=[x,y];}}}
   wring(bx,gy,R*(1+5*eo(q(h,0,540))),R*.42*(1-q(h,0,540))+.4,R_WAT,{sy:.36,er:q(h,200,340)});for(let i=0;i<9;i++){const p=((h*.0009+r1(i+sd))%1);if(p*900>h)continue;bub(bx+(r1(i*3+sd)-.5)*R*8,gy-p*R*5,R*(.14+.24*r1(i*5)),t+i*70,{a:min(1,(1-p)*4)*(1-q(h,820,200))});}if(h<130)bloom(bx,by,R*4.4,'#a8e8ff',.9*(1-h/130));}
 },[[tH,shk],[tH+110,shk],[tH+30,()=>lift(c.toEl,30,620)]]);
 return wait(1380);};
//# hydrocannon
/* 하이드로캐논: 양쪽 물대포에 물을 압축해 → 두 줄기로 뿜다가 → 하나로 합쳐 해일처럼 터뜨려요 */
FX.hydrocannon=c=>{const m=mk(c),{ax,ay,bx,by,R,sd,ux,uy,ang}=m,tH=1363,gy=by+R*1.2,CN=[-1,1].map(s=>[ax-uy*s*R*2.1,ay-R*.3+ux*s*R*.6]);
 /* 물대포 포신: 진행 방향으로 세운 원통 */
 const can=(x,y,a,L,w,k)=>{const cs=K_CAN,dx=cos(a),dy=sin(a),p=(u,v)=>[x+dx*u-dy*v,y+dy*u+dx*v];poly([p(-L*.5-1,-w*.8-1),p(L*.5+1,-w-1),p(L*.5+1,w+1),p(-L*.5-1,w*.8+1)],cs[0]);poly([p(-L*.5,-w*.8),p(L*.5,-w),p(L*.5,w),p(-L*.5,w*.8)],cs[2]);poly([p(-L*.5,-w*.62),p(L*.5,-w*.78),p(L*.5,-w*.3),p(-L*.5,-w*.24)],cs[3]);poly([p(-L*.5,w*.3),p(L*.5,w*.4),p(L*.5,w),p(-L*.5,w*.8)],cs[1]);for(const u of[-.3,.42]){poly([p(L*u-w*.2-1,-w*1.16-1),p(L*u+w*.2+1,-w*1.2-1),p(L*u+w*.2+1,w*1.2+1),p(L*u-w*.2-1,w*1.16+1)],cs[0]);poly([p(L*u-w*.2,-w*1.16),p(L*u+w*.2,-w*1.2),p(L*u+w*.2,w*1.2),p(L*u-w*.2,w*1.16)],K_GLD[1]);poly([p(L*u-w*.2,-w*.8),p(L*u+w*.2,-w*.84),p(L*u+w*.2,-w*.2),p(L*u-w*.2,-w*.2)],K_GLD[3]);}};
 play(tH+1250,t=>{const h=t-tH;R0=R;dim(t,'#04184a',.5,0,tH+860,m);
  {const k=bk(q(t,0,260)),f=q(h,40,220);if(f<1){const rc=t>490&&h<0?sin(t*.1)*R*.06:0;galaxy(ax,ay+R*1.1,R*3*eo(q(t,0,300)),t,.38,{rp:R_WHL,sp:.09,er:f});CN.forEach((p,i)=>{const a=atan2(by-p[1],bx-p[0]),L=R*2.4*k*(1-f),w=R*.62*k*(1-f);can(p[0]-cos(a)*rc,p[1]-sin(a)*rc,a,L,w,k);const X=p[0]+cos(a)*L*.62,Y=p[1]+sin(a)*L*.62;if(t<560){const g=q(t,90,380);gather(X,Y,R*2.8,18,q(t,60+i*30,420),K_WSP2,sd+i*50,{tw:2});ball(X,Y,R*(.2+.62*eo(g)),R_WAT,{spin:t*.2*(i?1:-1),tw:2.4,amp:90,flow:-t*.05});wring(X,Y,R*(1.1-.3*g),R*.12*g,R_WAT,{flow:t*.2,er:.3});}});}}
  // 두 줄기 → 한 줄기
  const u=q(t,490,214),f=q(h,30,220);if(u>0&&f<1){const e=eo(u),g=ei(q(t,900,tH-900));for(const p of CN){const a=atan2(by-p[1],bx-p[0]),x0=p[0]+cos(a)*R*1.3,y0=p[1]+sin(a)*R*1.3,X=lerp(x0,bx,e),Y=lerp(y0,by,e),w=R*(.62+.55*g+.05*sin(t*.08))*(1-f);beam(x0,y0,X,Y,w*1.15,R_WAT,{t,sp:.5,amp:105,fu:1,hd:u<1?.55:.2,tl:.05,wf:s=>1-.25*sin(s*18-t*.05)*.4});}
   if(u>=1&&h<0){const z=t-704;splash(bx,gy,R*(2.6+1.2*g),R*(2.4+1.6*g),((z*.0031)%1),sd+floor(z*.0031));splash(bx,gy,R*(2.2+1*g),R*(1.8+1.2*g),((z*.0031+.5)%1),sd+9+floor(z*.0031+.5));foam(bx,by,R*(1.1+.8*g),R*(1+.7*g),((z*.004)%1),9,R*(.7+.3*g),R_FOM,sd);ripl(bx,gy,R*(4+1.6*g),(z%300)/300,3);drops(bx,by,thin()?6:10,z%420,{sd:sd+floor(z/420)*31,sp:R*(13+5*g)});if(z<130)wring(bx,by,R*(1+3.4*eo(z/130)),R*.4*(1-z/130)+.3,R_WAT);}}
  if(h>=0){pop(t,tH,'#e8faff',.7,130);if(h<230)boom(bx,by,R*4.6*(.6+.4*eo5(q(h,0,110))),16,sd,K_SEA,{lo:.46,ho:q(h,50,170)});splash(bx-R*2,gy,R*2.6,R*4.2,q(h,60,820),sd+3);splash(bx+R*2,gy,R*2.6,R*4,q(h,90,820),sd+5);splash(bx,gy+R*.3,R*4.6,R*6.4,q(h,0,860),sd);for(let i=0;i<3;i++){const p=q(h,i*90,620);if(p>0&&p<1)wring(bx,gy,R*(1+(6-i*.6)*eo(p)),R*(.56-.1*i)*(1-p)+.4,R_WAT,{sy:.36,er:q(p,.35,.65),flow:i*31});}foam(bx,gy,R*(1.6+3*eo(q(h,0,620))),R*1.1,q(h,0,900),16,R*.85,R_FOM,sd);drops(bx,by,thin()?20:40,h,{sd,sp:R*20,life:1100});drops(bx,by-R,thin()?10:20,h-120,{sd:sd+60,sp:R*13,life:1000});ripl(bx,gy,R*6,q(h,200,900),4);if(h<170)bloom(bx,by,R*5,'#a8e8ff',1-h/170);}
 },[[704,shk],[960,shk],[tH,shk],[tH+110,shk],[tH+260,shk],[tH,()=>lift(c.toEl,24,560)]]);
 return wait(1543);};
//# aquaspiral
/* 해류포: 발밑 소용돌이가 나선 물줄기로 뻗어 → 상대를 삼키는 물회오리로 → 와르르 무너져요 */
FX.aquaspiral=c=>{const m=mk(c),{ax,ay,bx,by,R,sd,ux,uy}=m,tH=730,T2=1500-tH,gy=by+R*1.3,ag=ay+R*1.1;
 play(T2+tH+900,t=>{const h=t-tH,z=h-T2;R0=R;dim(t,'#04184a',.5,0,T2+tH+560,m);
  if(t<820){const k=eo(q(t,0,360)),f=q(t,640,170);galaxy(ax,ag,R*3.6*k,t,.38,{rp:R_WHL,sp:.12,er:f});twister(ax,ag+R*.2,R*3.6*eo(q(t,80,340))*(1-f),R*.8,R*1.7,t,R_WAT,{turns:4,gap:.46,sp:.016,er:f});splash(ax,ag,R*2.8,R*1.6,((t*.0024)%1),sd+floor(t*.0024));gather(ax,ay,R*3.6,20,q(t,0,440),K_WSP2,sd,{tw:3});hal(ax,ay,R*3.4,'#58c4ff',.45*k*(1-f));}
  {const u=q(t,490,tH-490),f=q(h,160,240);if(u>0&&f<1){const e=eo(u),X=lerp(ax,bx,e),Y=lerp(ay-R*.6,by,e),w=R*(1.25+.1*sin(t*.05))*(1-f);beam(ax,ay-R*.6,X,Y,w*.72,R_WAT,{t,sp:.5,amp:95,hd:u<1?.4:.1,tl:.05});drill(ax,ay-R*.6,X+ux*R*.5,Y+uy*R*.5,s=>w*(.7+1*s)*(u<1&&s>.88?(1-s)*8.3:1),t,R_WAT,{mw:R*2.4,n:2,pt:.085,sp:.03,gap:.55});}}
  if(h>=0){const g=bk(q(h,0,340)),f=z>0?q(z,0,170):0,H0=R*6*g*(1-ei(f)*.9);galaxy(bx,gy,R*4.7*eo(q(h,0,300)),t*1.2,.38,{rp:R_WHL,sp:.13,er:q(z,300,400)});if(h<90)P.fill('#d8f6ff',.36*(1-h/90));splash(bx,gy,R*3.4,R*3.2,q(h,0,560),sd);
   if(f<1){twister(bx,gy,H0,R*1,R*2.6,t*1.15,R_WAT,{turns:4.5,gap:.42,sp:.015,er:f*.5,sway:.2});for(let i=0;i<(thin()?8:16);i++){const a=i*2.4+t*.013,p=((h*.0008+r1(i+sd))%1),d=R*(1.2+2.1*p),x=bx+cos(a)*d,y=gy-p*H0+sin(a)*d*.3;tap(x,y,x-sin(a)*-R*.4,y,R*.14,.4,i%3?K_SEA[2]:WHT);}foam(bx,gy,R*2,R*.7,((h*.002)%1),9,R*.6,R_FOM,sd+floor(h*.002));splash(bx,gy,R*3,R*1.8,((h*.0022+.4)%1),sd+7+floor(h*.0022+.4));}
   drops(bx,by,thin()?8:14,h%520,{sd:sd+floor(h/520)*31,sp:R*(z<0?13:0.01),aw:3.6});if(h<130)bloom(bx,by,R*4.4,'#a8e8ff',.9*(1-h/130));
   if(z>=0){if(z<110)P.fill('#e8faff',.5*(1-z/110));splash(bx,gy+R*.2,R*4.8,R*5,q(z,0,760),sd+13);splash(bx,gy,R*3.4,R*3.2,q(z,110,640),sd+17);for(let i=0;i<3;i++){const p=q(z,i*90,580);if(p>0&&p<1)wring(bx,gy,R*(1.4+(5.6-i*.6)*eo(p)),R*(.52-.1*i)*(1-p)+.4,R_WAT,{sy:.36,er:q(p,.35,.65),flow:i*31});}foam(bx,gy,R*(1.8+2.6*eo(q(z,0,560))),R*1.1,q(z,0,800),14,R*.8,R_FOM,sd+3);drops(bx,by,thin()?18:34,z,{sd:sd+70,sp:R*18,life:1000});}}
 },[[tH,shk],[tH+110,shk],[1100,shk],[1500,shk],[1610,shk],[tH+20,()=>lift(c.toEl,30,760)]]);
 return wait(1717);};
//# 물그림3
const K_DEP=['#1c6ae0','#58c4ff','#c8f4ff','#ffffff'].map(C),R_GLY=ramp(['','#0c3a94','#2f9cf0','#8aecff','#ffffff'],[20,80,140,200]);
/* 물수리검: 휘어진 날 네 장 */
function shur(x,y,r,ro,o){o=o||{};if(r<2)return;const o2=ro/TAU*256;for(let a=0;a<256;a++){const p=(((a-o2)/256*4)%1+1)%1;LA[a]=r*(.34+.66*pow(1-p,1.5)*(p<.05?p/.05:1));}for(let a=0;a<256;a++)LB[a]=LA[a]+1.7;polar(x,y,LB.slice(),null,o.k||R_SHK,{er:o.er||0});polar(x,y,LA,null,R_WAT,{amp:26,nz:N8,flow:-(o.t||0)*.1,er:o.er||0,mul:1});for(let i=0;i<4;i++){const b=ro+i*PI/2+.12;tap(x+cos(b)*r*.3,y+sin(b)*r*.3,x+cos(b)*r*.9,y+sin(b)*r*.9,r*.07,.4,WHT);}disc(x,y,r*.2+1,K_SEA[0]);disc(x,y,r*.2,K_SEA[2]);disc(x,y,r*.1,K_SEA[0]);}
const R_SHK=ramp(['#06183e','#06183e']),K_SLW=['#06183e','#2487f0','#8adcff','#ffffff'].map(C);
/* 고대 문양: 바닥에 빛나는 물결 문자 */
function glyph(x,y,r,k,t,er){if(k<=0)return;for(let i=0;i<3;i++)wring(x,y,r*(.42+.29*i)*k,max(1,r*.035),R_GLY,{sy:.38,wb:.2,flow:i*31+t*.03*(i%2?-1:1),er:er||0});for(let i=0;i<8;i++){const a=i*PI/4+t*.0009,c=cos(a),s=sin(a)*.38,b=r*k;tap(x+c*b*.44,y+s*b*.44,x+c*b*.68,y+s*b*.68,1.1,1.1,K_DEP[1]);const m=[x+c*b*.86,y+s*b*.86];if(!er||r1(i)>er){disc(m[0],m[1],r*.05,K_DEP[1]);pset(m[0],m[1],WHT);const a2=a+.24;tap(m[0],m[1],x+cos(a2)*b,y+sin(a2)*.38*b,.9,.6,K_DEP[2]);}}}
//# originpulse
/* 근원의 파동: 고대 문양이 빛나며 광선이 하늘로 → 푸른 빛기둥이 비처럼 쏟아지고 → 심해의 큰 기둥이 내리꽂혀요 */
FX.originpulse=c=>{const m=mk(c),{ax,ay,bx,by,R,sd}=m,tH=1035,gy=by+R*1.25,ag=ay+R*1.1,LS=[[600,-2.7,.3],[700,2.6,-.1],[800,-1.3,.75],[895,1.5,.7],[990,.1,-.55]],TL=[[1190,-2.9,.1],[1300,2.9,.25],[1410,-1.7,.8],[1500,1.9,.75]];
 play(tH+1250,t=>{const h=t-tH;R0=R;dim(t,'#030e30',.66,0,tH+900,m);
  if(t<720){const k=eo(q(t,0,320)),f=1-q(t,560,150);glyph(ax,ag,R*3.4,k,t,1-f);ball(ax,ay-R*.7,R*1.35*bk(q(t,60,340))*f,R_SEA,{spin:t*.11,tw:2,amp:80,flow:-t*.04});wring(ax,ay-R*.7,R*1.95*k,R*.13*f,R_GLY,{sy:.36,flow:t*.09,wb:.3});hal(ax,ay-R*.7,R*3.6,'#3a9cf8',.6*k*f);for(let i=0;i<14;i++){const p=((t*.0015+r1(i+sd))%1),x=ax+(r1(i*3+sd)-.5)*R*5.4;tap(x,ag-p*R*4.6,x,ag-p*R*4.6+R*.6*(1-p),.9,.4,K_DEP[1+(i%2)]);}gather(ax,ay-R*.7,R*4,24,q(t,20,440),K_WSP2,sd,{tw:2});}
  if(t>=470&&t<760){const u=q(t,470,120),f=1-q(t,600,150);pillar(ax,lerp(ay-R*.6,-4,u),ay-R*.4,R*.95*f,K_DEP,-t*3,{a:f});if(u<1)wring(ax,ay-R*.7,R*(1+2.6*u),R*.36*(1-u)+.3,R_WAT);}
  const ray=(T0,ox,oy,big)=>{const z=t-T0+60;if(z<0||z>430)return;const x=bx+ox*R,y=gy+oy*R*.8,u=q(z,0,60),f=1-ei(q(z,130,170));if(f>0)pillar(x,0,lerp(0,y,u),R*(big||.52)*f,K_DEP,t*2,{a:.98});if(z>60){const v=q(z,60,370);splash(x,y,R*1.5,R*1.7,v,sd+T0);wring(x,y,R*(.5+2.2*eo(v)),R*.22*(1-v)+.3,R_WAT,{sy:.36,er:q(v,.4,.6)});sparks(x,y,7,z-60,{sd:sd+T0,sp:R*10,life:330,g:R*16,a0:-PI/2,aw:2.6,w:1.4,cols:K_WSP2});}};
  if(t>560&&h<900){const k=eo(q(t,560,260));glyph(bx,gy,R*4.6,k,-t,q(h,620,280));}
  for(const a of LS.concat(TL).sort((a,b)=>a[2]-b[2]))ray(a[0],a[1],a[2]);
  if(h>=-70){const u=q(h,-70,70),g=1-ei(q(h,430,280));if(g>0){pillar(bx,0,lerp(0,gy,u),R*2.1*g*(1+.04*sin(t*.05)),K_DEP,t*2.4,{a:1});if(u>=1)hal(bx,by,R*5,'#58c4ff',.8*g);}}
  if(h>=0){pop(t,tH,'#e0f8ff',.7,130);if(h<240)boom(bx,by,R*4.5*(.6+.4*eo5(q(h,0,110))),16,sd,K_SEA,{lo:.46,ho:q(h,50,180)});splash(bx,gy+R*.2,R*4.3,R*4.6,q(h,0,760),sd);splash(bx,gy,R*3.2,R*2.6,q(h,260,560),sd+9);for(let i=0;i<4;i++){const p=q(h,i*120,600);if(p>0&&p<1)wring(bx,gy,R*(1+(6-i*.5)*eo(p)),R*(.52-.09*i)*(1-p)+.4,i%2?R_GLY:R_WAT,{sy:.36,er:q(p,.35,.65),flow:i*31});}foam(bx,gy,R*(1.6+2.5*eo(q(h,0,600))),R*1,q(h,0,820),14,R*.75,R_FOM,sd);drops(bx,by,thin()?14:26,h,{sd,sp:R*18,life:1000});if(h<160)bloom(bx,by,R*5,'#8ae0ff',1-h/160);}
 },[[600,shk],[800,shk],[990,shk],[tH,shk],[tH+110,shk],[tH+240,shk],[tH,()=>lift(c.toEl,18,560)]]);
 return wait(1929);};
//# shuriken
/* 물수리검: 물로 빚은 수리검 셋이 휘어 날아가 베고 → 거대한 수리검이 떨어져 갈아 버려요 */
FX.shuriken=c=>{const m=mk(c),{ax,ay,bx,by,R,sd,ux,uy}=m,tH=1343,gy=by+R*1.2,SH=[[470,686,-1,.72],[680,872,1,PI-.72],[872,1087,-.35,PI/2]],PS=[[-1.9,-.9],[1.9,-.9],[0,-2.4]];
 play(tH+1250,t=>{const h=t-tH;R0=R;dim(t,'#051a40',.5,0,tH+860,m);
  if(t<900){const k=q(t,0,300),f=1-q(t,780,120);galaxy(ax,ay+R*1.1,R*2.7*eo(k),t,.38,{rp:R_WHL,sp:.1,er:1-f});hal(ax,ay-R,R*3.2,'#58c4ff',.45*k*f);if(t<440)gather(ax,ay-R*1.1,R*3.8,26,q(t,0,400),K_WSP2,sd,{tw:3});}
  SH.forEach((s,i)=>{const[T0,T1,sg,a]=s,x0=ax+PS[i][0]*R,y0=ay+PS[i][1]*R,k=bk(q(t,40+i*70,260)),ro=t*.026*(sg>0?-1:1);if(t<T0){if(k>0)shur(x0,y0,R*1.05*k,ro,{t});return;}const u=(t-T0)/(T1-T0),f=v=>{const o=sg*sin(v*PI)*R*3.4;return[lerp(x0,bx,v)-uy*o,lerp(y0,by,v)+ux*o];};if(u<1.35){const e=u<1?ei(u)*.4+u*.6:u,p=u<1?f(e):[bx+(bx-f(.93)[0])*(u-1)*5.5,by+(by-f(.93)[1])*(u-1)*5.5];if(u<1)rib(f,max(0,e-.4),e,R*.5,[K_SEA[1],K_SEA[2],WHT],18);shur(p[0],p[1],R*(1.05+.35*min(1,u)),ro*1.6,{t,er:q(u,1.02,.33)});}
   const z=t-T1;if(z>=-20&&z<340){claw(bx,by,a,R*8.8,R*.54*(z<50?1.45:1),eo3(q(z,-20,80)),1-q(z,90,170),1,K_SLW,sg*.12);if(z>=0){splash(bx,gy,R*2.2,R*2,q(z,0,330),sd+i*9);drops(bx,by,8,z,{sd:sd+i*40,aw:TAU,sp:R*14,life:420});}}});
  // 거대한 수리검
  {const u=q(t,1040,tH-1040);if(u>0&&h<230){const k=bk(q(t,1040,130)),fall=ei(q(t,1165,tH-1165)),Y0=by-R*4.4,Y=h<0?lerp(Y0,by,fall):by,r=R*(1.2+1.9*k*(.72+.28*fall))*(h<0?1:1+.1*sin(h*.09)),f=q(h,110,110);if(h<0&&fall>0){focus(bx,by,R*3.4,t*.006,16,sd,K_SEA[3],.3*fall);ellA(bx,gy,R*(1+1.6*fall),R*(.3+.4*fall),K_SEA[0],.45);}if(f<1){wring(bx,Y,r*1.05,R*.26,R_WAT,{flow:t*.4,er:.3+f*.7});shur(bx,Y,r,t*.05,{t,er:f});}}}
  if(h>=0){if(h<90)P.fill('#d8f6ff',.45*(1-h/90));for(const a of[.76,PI-.76])claw(bx,by,a,R*10,R*.85*(h<60?1.4:1),eo3(q(h,-20,90)),1-q(h,130,220),1,K_SLW,.03);sparks(bx,by,18,h,{sd,sp:R*18,life:380,g:0,w:1.6,cols:K_WSP2});const z=h-75;if(z>=0){splash(bx,gy+R*.2,R*4.2,R*5,q(z,0,760),sd+3);splash(bx-R*1.6,gy,R*2.2,R*3,q(z,60,640),sd+5);splash(bx+R*1.6,gy,R*2.2,R*3,q(z,90,640),sd+7);for(let i=0;i<3;i++){const p=q(z,i*90,580);if(p>0&&p<1)wring(bx,gy,R*(1+(5.6-i*.6)*eo(p)),R*(.52-.1*i)*(1-p)+.4,R_WAT,{sy:.36,er:q(p,.35,.65),flow:i*31});}foam(bx,gy,R*(1.5+2.6*eo(q(z,0,560))),R*1,q(z,0,800),14,R*.75,R_FOM,sd);drops(bx,by,thin()?16:30,z,{sd:sd+90,sp:R*18,life:1000});if(z<150)bloom(bx,by,R*4.8,'#a8e8ff',.95*(1-z/150));}}
 },[[686,shk],[872,shk],[1087,shk],[tH,shk],[1418,shk],[1530,shk]]);
 return wait(1860);};
//# icelance
/* 프리즈 랜스: 얼음 창 다섯 자루가 부채처럼 떠올라 → 하나씩 내리꽂히고 → 한꺼번에 깨지며 눈꽃이 피어요 */
FX.icelance=c=>{const m=mk(c),{ax,ay,bx,by,R,sd,ux,uy}=m,tH=1314,HT=[652,794,907,1012,1133],gy=by+R*1.2,oy=ay-R*.4,EN=[[-1.25,.1,-.72],[1.25,.15,.72],[-.7,-.3,-.36],[.75,-.25,.36],[0,.5,0]];
 /* 얼음 창: 끝 (x,y)이 a 방향을 가리켜요 */
 const lance=(x,y,a,L,w)=>{const dx=cos(a),dy=sin(a),p=(u,v)=>[x-dx*u-dy*v,y-dy*u+dx*v];poly([p(-1.6,0),p(L*.3,-w-1.2),p(L*.42,-w*.5-1),p(L+1,-w*.34-1),p(L+1,w*.34+1),p(L*.42,w*.5+1),p(L*.3,w+1.2)],K_ICE[0]);poly([p(0,0),p(L*.3,-w),p(L*.42,-w*.4),p(L,-w*.3),p(L,0)],K_ICE[3]);poly([p(0,0),p(L*.3,w),p(L*.42,w*.4),p(L,w*.3),p(L,0)],K_ICE[1]);poly([p(L*.04,0),p(L*.28,-w*.4),p(L*.36,0),p(L*.28,w*.4)],K_ICE[2]);const A=p(L*.08,-w*.16),B=p(L*.3,-w*.72);ln(A[0],A[1],B[0],B[1],WHT);chip(p(L,0)[0],p(L,0)[1],a+PI,w*.5,K_ICE);};
 play(tH+1050,t=>{const h=t-tH;dim(t,'#0a1c4a',.5,0,tH+700,m);
  if(t<720){const k=q(t,0,320),f=1-q(t,560,160);wring(ax,ay+R*1.05,R*2.6*eo(k),R*.24*f+.3,R_ICE,{sy:.38,flow:t*.04,er:1-f});snow(ax,oy-R*.9,R*1.7*bk(k)*f,t*.0016,1,K_ICE[2],R*.1,1);hal(ax,oy-R*.6,R*3.6,'#8ad8ff',.55*k*f);gather(ax,oy-R*.6,R*4,24,q(t,0,460),[WHT,K_ICE[3],K_ICE[2]],sd,{tw:2});}
  if(t>560){const k=eo(q(t,652,420));for(let i=0;i<9;i++){const a=(i+.5*r1(i+sd))/9*TAU,z=h>=0?1-q(h,0,120):1;crys(bx+cos(a)*R*3*k,gy+sin(a)*R*1.05*k,R*.26,R*(.6+.6*r1(i*3))*k*z,cos(a)*.5,K_ICE,k,i+sd);}if(h<0)wring(bx,gy,R*3.3*k,R*.16,R_ICE,{sy:.35,flow:t*.03,wb:.5});}
  // 창
  const ord=[0,1,2,3,4];for(const i of ord){const T1=HT[i],T0=T1-105,fa=(i-2)*.42,e=EN[i],x0=ax+sin(fa)*R*4.3,y0=oy-cos(fa)*R*1.9+R*.9+sin(t*.007+i)*R*.12,a0=atan2(uy*cos(fa)+0,ux+sin(fa)*.7),L=R*2.7,w=R*.4,k=bk(q(t,90+i*70,240)),tx=bx+e[0]*R,ty=gy+e[1]*R*.7,a1=(uy<0?PI/2:PI/2)+e[2];if(t<T0){if(k>0){const a=atan2(ty-y0,tx-x0);lance(x0+cos(a)*L*.4,y0+sin(a)*L*.4,a,L*k,w*k);if((floor(t/70)+i)%8===0)twk(x0,y0-R*.6,3,WHT,K_ICE[3]);}}
   else if(t<T1){const u=(t-T0)/105,sx=tx-cos(a1)*R*7,sy2=ty-sin(a1)*R*7,X=lerp(sx,tx,ei(u)),Y=lerp(sy2,ty,ei(u));beam(X-cos(a1)*R*6,Y-sin(a1)*R*6,X,Y,w*.7,R_ICE,{t,tl:.95,sp:.4});lance(X,Y,a1,L*1.25,w*1.15);}
   else if(h<0){const z=t-T1,sh=z<120?sin(z*.16)*(1-z/120)*1.6:0;lance(tx+sh,ty,a1,L*1.25,w*1.15);if(z<330){if(z<120)boom(tx,ty-R*.2,R*1.9*(.6+.4*eo5(z/60>1?1:z/60)),10,sd+i,K_ICB,{lo:.44,ho:q(z,40,80)});foam(tx,ty,R*(.6+.9*eo(q(z,0,330))),R*.36,q(z,0,330),7,R*.42,R_FOM,sd+i*7);sparks(tx,ty,9,z,{sd:sd+i*30,sp:R*13,life:320,g:R*12,a0:-PI/2,aw:3,w:1.5,cols:[WHT,K_ICE[3],K_ICE[2]]});}}}
  if(t>1160&&h<0){const g=q(t,1160,154);hal(bx,by,R*4.4,'#d8f6ff',.8*g);for(let i=0;i<5;i++)twk(bx+EN[i][0]*R,by-R*.6+EN[i][1]*R,R*.5*g*(.6+.4*sin(t*.05+i)),WHT,K_ICE[3]);}
  if(h>=0){pop(t,tH,'#f0fbff',.75,130);if(h<230)boom(bx,by,R*4.6*(.6+.4*eo5(q(h,0,110))),18,sd,K_ICB,{lo:.4,ho:q(h,50,170)});{const k=eo3(q(h,20,320)),f=q(h,420,330);if(f<1){hal(bx,by,R*5,'#8ad8ff',.6*(1-f));for(const[w,cc]of[[R*.34,K_ICE[0]],[R*.22,K_ICE[2]],[R*.1,WHT]])snow(bx,by,R*4.4*(1+.1*q(h,300,500)),.26+h*.0004,1,cc,w*(1-f)+.2,k);}}for(let i=0;i<2;i++){const p=q(h,i*120,560);if(p>0&&p<1)wring(bx,i?gy:by,R*(1.2+5.4*eo(p)),R*.44*(1-p)+.4,R_ICE,{sy:i?.36:1,er:q(p,.35,.65),flow:i*31});}bits(bx,by,thin()?20:38,h,{sd,sp:R*17,g:R*22,life:900,dr:1.3,rx:R*2,ry:R*1.2,a0:-PI/2,aw:4.6},(x,y,r,i,k)=>chip(x,y,r,R*(.16+.36*r1(i+sd))*(1-k*.4),K_ICE));foam(bx,gy,R*(1.4+2.4*eo(q(h,0,540))),R*.95,q(h,0,760),13,R*.68,R_FOM,sd);for(let i=0;i<14;i++){const p=q(h,90+i*34,760);if(p>0&&p<1)flk(bx+(r1(i+sd)-.5)*R*8.4+sin(p*6+i)*R*.4,by-R*3+p*R*3.8+(r1(i*3)-.5)*R*2.4,i%3,min(1,(1-p)*3));}sparks(bx,by,30,h,{sd,sp:R*19,life:620,g:R*4,dr:2.6,w:1.6,ln:70,cols:[WHT,K_ICE[3],K_ICE[2],K_ICE[1]]});if(h<150)bloom(bx,by,R*4.8,'#d8f6ff',.95*(1-h/150));}
 },[[652,shk],[794,shk],[907,shk],[1012,shk],[1133,shk],[tH,shk],[tH+110,shk]]);
 return wait(1871);};
//# icebeam
/* 냉동빔: 지그재그 냉기가 감긴 광선이 → 상대를 커다란 얼음 속에 가두고 → 쩍! 깨져요 */
FX.icebeam=c=>{const m=mk(c),{ax,ay,bx,by,R,sd,ux,uy}=m,tH=1672,gy=by+R*1.25,oy=ay-R*.7;
 /* 얼음덩이: 모난 큰 얼음 (속이 비쳐요) */
 const V=[[-.86,1],[-1.04,.2],[-.84,-.62],[-.3,-1.02],[.36,-1.12],[.84,-.7],[1.02,.12],[.88,1]],blk=(x,y,r,k,cr,t)=>{const p=(a,g)=>[x+a[0]*r*(g||1),y+r+(a[1]-1)*r*1.18*k*(g||1)],A=V.map(a=>p(a));const X=A.map(a=>a[0]),Y=A.map(a=>a[1]),x0=min(...X),x1=max(...X),y0=min(...Y),y1=max(...Y);const msk=new Set();const n=A.length;for(let j=max(0,floor(y0));j<=min(H-1,ceil(y1));j++){let lo=1e9,hi=-1e9;for(let i=0;i<n;i++){const a=A[i],b=A[(i+1)%n];if((a[1]<=j)!==(b[1]<=j)){const xx=a[0]+(j-a[1])/(b[1]-a[1])*(b[0]-a[0]);lo=min(lo,xx);hi=max(hi,xx);}}if(hi<lo)continue;for(let i=max(0,round(lo)),e=min(W-1,round(hi));i<=e;i++){const u=(i-x)/r,v=(j-(y0+y1)/2)/((y1-y0)/2+.01),d=u*.62+v*.5,sh=((u*1.4-v*.8+1.2+t*.0006)%1.1+1.1)%1.1,s=sh<.1?1:sh<.15?.5:0;const c2=d<-.42?K_ICE[4]:d<-.05?K_ICE[3]:d<.4?K_ICE[2]:K_ICE[1];bl(j*W+i,s===1?WHT:c2,s?.82:.62);}}
  for(let i=0;i<n;i++){const a=A[i],b=A[(i+1)%n];tap(a[0],a[1],b[0],b[1],1.2,1.2,K_ICE[0]);}const q0=p([-.34,-.42]),q1=p([.42,-.3]),g0=p([-.3,1]),g1=p([.5,1]);for(const[u,v,cc]of[[A[2],q0,WHT],[A[3],q0,WHT],[A[4],q1,WHT],[A[5],q1,WHT],[q0,q1,WHT],[q0,g0,K_ICE[4]],[q1,g1,K_ICE[3]]])tap(u[0],u[1],v[0],v[1],.9,.6,cc);if(cr>0)crack(x,y-r*.1,r*1.25*cr,1,sd+7,[K_ICE[0],WHT],{n:8,sy:.95,w:1.5});};
 play(tH+1100,t=>{const h=t-tH;dim(t,'#0a1c4a',.5,0,tH+740,m);
  {const k=bk(q(t,20,360)),f=1-q(t,1120,200);if(f>0){wring(ax,ay+R*1.05,R*2.5*eo(q(t,0,320)),R*.22*f,R_ICE,{sy:.38,flow:t*.04,wb:.5});hal(ax,oy,R*3.6,'#8ad8ff',.6*k*f);for(const[w,cc]of[[R*.26,K_ICE[0]],[R*.15,K_ICE[2]],[R*.07,WHT]])snow(ax,oy,R*2.1*k*f,t*.0022,1,cc,w,1);ball(ax,oy,R*(.35+.6*eo(q(t,120,290)))*f,R_ICE,{spin:t*.14,tw:1.6,amp:56,ga:40});if(t<430)gather(ax,oy,R*4,26,q(t,0,400),[WHT,K_ICE[3],K_ICE[2]],sd,{tw:1.6});}}
  // 광선: 곧은 심 + 지그재그 냉기
  const u=q(t,415,245),f=q(t,1090,180);if(u>0&&f<1){const e=eo(u),X=lerp(ax,bx,e),Y=lerp(oy,by,e),w=R*(.62+.07*sin(t*.07))*(1-f);beam(ax,oy,X,Y,w*1.3,R_ICE,{t,sp:.46,amp:90,hd:u<1?.5:.15,tl:.05});for(let s=0;s<2;s++){const n=max(2,round((s?8:6)*e)),fr=floor(t/70);let p0=null;for(let l=0;l<2;l++){p0=null;for(let i=0;i<=n;i++){const v=i/n,o=(i===0||i===n)?0:((r1(i*5+s*29+fr*3)-.5)*3.6+(s?-.5:.5))*w*1.15,p=[lerp(ax,X,v)-uy*o,lerp(oy,Y,v)+ux*o];if(p0)tap(p0[0],p0[1],p[0],p[1],(l?.6:1.7)*(1-f),(l?.6:1.7)*(1-f),l?WHT:K_ICE[1]);p0=p;}}}for(let i=0;i<8;i++){const v=((t*.0035+r1(i+sd))%1)*e,o=(i%2?1:-1)*w*(1.8+r1(i*3));flk(lerp(ax,X,v)-uy*o,lerp(oy,Y,v)+ux*o,i%3,1-f);}}
  // 얼어붙기
  if(t>=660&&h<0){const z=t-660,k=eo(q(t,660,420)),b=bk(q(t,1080,170)),cr=q(t,1470,190);if(z<150)boom(bx,by,R*3*(.6+.4*eo5(q(z,0,80))),13,sd,K_ICB,{lo:.44,ho:q(z,50,100)});for(let i=0;i<11;i++){const a=(i+.5*r1(i+sd))/11*TAU,kk=q(t,660+i*26,240);crys(bx+cos(a)*R*3.1*k,gy+sin(a)*R*1.1*k,R*(.3+.12*r1(i)),R*(.9+.9*r1(i*3)),cos(a)*.55,K_ICE,bk(kk),i+sd);}wring(bx,gy,R*3.5*k,R*.18,R_ICE,{sy:.36,flow:t*.03,wb:.5});if(t<1200)foam(bx,gy,R*2.2*k,R*.8,((z*.0024)%1),8,R*.55,R_FOM,sd+floor(z*.0024));if(b>0){const sx=cr>0?sin(t*.2)*cr*1.2:0;hal(bx,by,R*4,'#a8e8ff',.6);blk(bx+sx,by-R*.35,R*2.3*(.6+.4*b),b,cr,t);for(const g of[[-2.1,-.5,1.7],[2.1,.5,1.8],[-1.35,-.25,1.2],[1.5,.3,1.25]])crys(bx+g[0]*R,gy+R*.15,R*.44,R*g[2],g[1],K_ICE,b,g[2]*9);if(t<1230){wring(bx,by,R*(1.4+3.4*eo(q(t,1080,150))),R*.36*(1-q(t,1080,150))+.3,R_ICE);}}for(let i=0;i<9;i++){const p=((t*.0007+r1(i+sd))%1);flk(bx+(r1(i*3+sd)-.5)*R*8,by-R*3.4+p*R*5,i%3,min(1,p*5,(1-p)*4)*k);}}
  if(h>=0){pop(t,tH,'#f0fbff',.75,130);if(h<230)boom(bx,by,R*4.6*(.6+.4*eo5(q(h,0,110))),17,sd,K_ICB,{lo:.42,ho:q(h,50,170)});bits(bx,by-R*.2,thin()?26:48,h,{sd,sp:R*18,g:R*26,life:980,dr:1.2,rx:R*1.8,ry:R*2,a0:-PI/2,aw:4.8},(x,y,r,i,k)=>{const s=R*(i%5===0?.6:.16+.34*r1(i+sd))*(1-k*.4);chip(x,y,r,s,K_ICE);});for(let i=0;i<3;i++){const p=q(h,i*90,560);if(p>0&&p<1)wring(bx,i===1?gy:by,R*(1.2+(5.6-i*.5)*eo(p)),R*(.48-.09*i)*(1-p)+.4,R_ICE,{sy:i===1?.36:1,er:q(p,.35,.65),flow:i*31});}foam(bx,gy,R*(1.5+2.6*eo(q(h,0,560))),R*1,q(h,0,800),15,R*.75,R_FOM,sd);for(let i=0;i<16;i++){const p=q(h,60+i*30,820);if(p>0&&p<1)flk(bx+(r1(i+sd)-.5)*R*8.6+sin(p*6+i)*R*.4,by-R*3.2+p*R*4+(r1(i*3)-.5)*R*2.4,i%3,min(1,(1-p)*3));}sparks(bx,by,34,h,{sd,sp:R*20,life:640,g:R*5,dr:2.6,w:1.7,ln:70,cols:[WHT,K_ICE[3],K_ICE[2],K_ICE[1]]});if(h<150)bloom(bx,by,R*5,'#d8f6ff',1-h/150);}
 },[[660,shk],[1080,shk],[1500,shk],[1590,shk],[tH,shk],[tH+110,shk]]);
 return wait(1770);};
//# 번개그림
const R_ELC=ramp(['','#8a4a00','#e08a00','#ffc81e','#fff06a','#fffde0','#ffffff'],[14,54,98,150,200,236]),K_ELS=['#ffffff','#fff8b0','#ffe64a','#ffb300'].map(C),K_ELB=['#8a4a00','#ffb300','#ffe64a','#fffbd6','#ffffff'].map(C),R_ELG=ramp(['','','','#ffb300','#ffe64a','#fffbd6','#ffffff'],[90,120,140,170,205,236]),R_STF=ramp(['#4a4a70','#7e7a9c','#c0b8b8','#fff0b0','#fffbe0','#ffffff']),R_STO=ramp(['#1a1e38','#2a3052','#404870','#626c98','#8e98c0','#b8c0dc']),
 K_NEO=['#0a0630','#5a2af0','#2ad8ff','#d8faff','#ffffff'].map(C),K_NES=['#ffffff','#b8f6ff','#2ad8ff','#a05aff'].map(C),R_NEO=ramp(['','#0a0630','#4a1ed0','#8a4aff','#3ad8ff','#c8f8ff','#ffffff'],[14,54,98,146,196,234]),K_NET=['#0a0630','#1c1470','#4a1ed0','#8a4aff','#3ad8ff','#e8fcff'].map(C),K_ELK=['#2a1a00','#ffb300','#fffbd6'].map(C),K_ELF=['#2a1a00','#6a4200','#b87400','#ffb300','#ffe64a','#fffbd6'].map(C),K_TG=['#e8344a','#2f7cf0','#ffd23a'].map(C),K_TGL=['#ff8a94','#8ab8ff','#fff0a0'].map(C);
const zap=(x0,y0,x1,y1,w,sd,o)=>bolt(x0,y0,x1,y1,w,sd,(o&&o.cs)||K_ELC,o);
/* 땅을 기는 전기 */
function crawl(x,y,R,t,n,cs,k){if(k<=0)return;const fr=floor(t/60);for(let i=0;i<n;i++){if(r1(fr*3+i*7)<.35)continue;const a=r1(fr*5+i*11)*TAU,d=R*(.35+.5*r1(fr+i*3))*k,a2=a+(r1(fr*7+i)-.5)*1.4,d2=R*(.75+.45*r1(fr*2+i*5))*k;bolt(x+cos(a)*d,y+sin(a)*d*.36,x+cos(a2)*d2,y+sin(a2)*d2*.36,1.2,fr*9+i,cs,{br:1});}}
/* 삼태극 북 */
function drum(x,y,r,lit,ro){if(r<2)return;disc(x,y,r*1.12+1,K_GLD[0]);disc(x,y,r*1.12,K_GLD[1]);disc(x-r*.05,y-r*.07,r*1.02,K_GLD[2]);shade(x-r,y-r,x+r,y+r,(px,py)=>{const dx=px-x,dy=py-y,d=hypot(dx,dy)/r;if(d>.86)return 0;if(d>.76)return K_GLD[0];const a=((atan2(dy,dx)-ro)/TAU+d*.42+2)%1,i=floor(a*3)%3;return(lit||(dx+dy)<-r*.62*(1-d*.2)?K_TGL:K_TG)[i];});if(lit)wring(x,y,r*1.32,r*.14,R_ELC,{wb:.4});}
//# tapukoko
/* 수호신의 번개: 삼태극 북이 둥둥둥 차례로 울리고 → 북마다 번개가 뻗어 → 하늘에서 큰 벼락이 떨어져요 */
FX.tapukoko=c=>{const m=mk(c),{ax,ay,bx,by,R,sd,ux,uy}=m,tH=900,gy=by+R*1.2,oy=ay-R*.4,N=7;
 play(tH+1080,t=>{const h=t-tH;dim(t,'#1c1604',.54,0,tH+700,m);
  const D2=[];{const k=bk(q(t,0,260)),f=1-q(t,tH+60,200);if(f>0){hal(ax,oy,R*4,'#ffc81e',.5*k*f);for(let i=0;i<N;i++){const a=-PI/2+(i-(N-1)/2)*.44+.04*sin(t*.01),x=ax+cos(a)*R*3.15*k,y=oy+R*.6+sin(a)*R*2.7*k;D2.push([x,y,a]);}for(let l=0;l<3;l++)for(let i=1;i<N;i++)tap(D2[i-1][0],D2[i-1][1],D2[i][0],D2[i][1],[2.6,1.7,.7][l]*f,[2.6,1.7,.7][l]*f,K_GLD[l+1]);for(let i=0;i<N;i++){const T1=90+i*54,z=t-T1,hit=z>=0&&z<90,b=z>=0&&z<200?1+.35*(1-z/200):1;drum(D2[i][0],D2[i][1],R*.56*k*b*f,hit||t>500,t*.004+i);if(z>=0&&z<240)wring(D2[i][0],D2[i][1],R*(.7+1.5*eo(z/240)),R*.2*(1-z/240)+.3,R_ELC,{er:q(z,90,150)});if(z>=0&&t<520&&r1(floor(t/50)+i*7)>.62){const n=D2[(i+1)%N];zap(D2[i][0],D2[i][1],n[0],n[1],1.2,floor(t/50)*7+i,{br:0,cs:K_ELC.slice(1)});}}crawl(ax,ay+R*1.1,R*3,t,5,K_ELC,k*f);}}
  // 북마다 뻗는 번개
  const u=q(t,520,200);if(u>0&&h<90){const fr=floor(t/55);for(let i=0;i<N;i++){if(!D2[i]||(r1(fr*3+i*5)<.28&&t<800))continue;const e=eo(q(t,520+i*12,150));if(e<=0)continue;zap(D2[i][0],D2[i][1],lerp(D2[i][0],bx,e),lerp(D2[i][1],by,e),R*(.1+.06*q(t,700,200)),fr*11+i,{rg:.16,br:1});}if(t>700&&h<0){const g=q(t,700,200);ball(bx,by,R*(.5+1.1*g),R_ELC,{spin:t*.4,tw:3,amp:90});crawl(bx,gy,R*3*g,t,6,K_ELC,1);}}
  if(h>=0){pop(t,tH,'#fffbd6',.8,130);const g=1-q(h,330,260),fr=floor(h/50);if(g>0){pillar(bx,0,gy,R*1.15*g*(h<60?1.5:1),[K_ELB[1],K_ELB[2],K_ELB[3],WHT],t*3,{a:.96});for(let i=0;i<3;i++)zap(bx+(r1(fr*3+i)-.5)*R*5,0,bx+(r1(fr*5+i)-.5)*R*.8,gy,R*(.22-.05*i)*g+.4,fr*13+i,{rg:.14,br:3});}
   if(h<240)boom(bx,by+R*.2,R*4.5*(.6+.4*eo5(q(h,0,110))),17,sd,K_ELB,{lo:.4,ho:q(h,70,170)});
   // 전기 돔
   {const k=bk(q(h,60,220)),f=q(h,640,300);if(k>0&&f<1){for(let i=0;i<8;i++){const a=(i/8)*TAU+t*.0012,w=cos(a);let p0=null;for(let j=0;j<=9;j++){const b=j/9*PI/2,x=bx+w*cos(b)*R*3.5*k,y=gy-sin(b)*R*3.7*k+(r1(floor(t/60)*3+i*13+j)-.5)*R*.55;if(p0&&r1(i*7+j+floor(t/60))>f*1.1)for(let l=0;l<2;l++)tap(p0[0],p0[1],x,y,l?.6:1.5,l?.6:1.5,l?K_ELC[3]:K_ELC[1]);p0=[x,y];}}wring(bx,gy,R*3.5*k,R*.24,R_ELC,{sy:.36,flow:t*.2,er:.2+f*.8});}}
   crawl(bx,gy,R*4.4,t,9,K_ELC,1-q(h,700,300));crack(bx,gy,R*3.6,eo3(q(h,0,160)),sd+3,h>640?[C('#2a1a00')]:K_ELK,{n:8,w:1.9});for(let i=0;i<2;i++){const p=q(h,i*120,560);if(p>0&&p<1)wring(bx,gy,R*(1+5.4*eo(p)),R*.48*(1-p)+.4,R_ELC,{sy:.36,er:q(p,.35,.65),flow:i*31});}sparks(bx,by,44,h,{sd,sp:R*20,life:740,g:R*8,dr:2.4,w:1.8,ln:72,cols:K_ELS});if(h<160)bloom(bx,by,R*5.2,'#ffe64a',1-h/160);}
 },[[90,shk],[250,shk],[tH,shk],[tH+100,shk],[tH+230,shk]]);
 return wait(1377);};
//# voltdrive
/* 일렉트릭 드라이브: 네온 바퀴가 헛돌다가 → 직각으로 꺾으며 빛줄기를 남기고 질주 → 네온 벌집이 터져요 */
FX.voltdrive=c=>{const m=mk(c),{ax,ay,bx,by,R,sd,ux,uy}=m,tH=762,gy=by+R*1.25,oy=ay-R*.3,s0=(sd&1)?1:-1,PT=[[0,0],[.12,2.6*s0],[.36,2.6*s0],[.5,-2.4*s0],[.76,-2.4*s0],[.86,.9*s0],[1,0]].map(p=>[lerp(ax,bx,p[0])-uy*p[1]*R,lerp(oy,by,p[0])+ux*p[1]*R]);const SL=[0];for(let i=1;i<PT.length;i++)SL.push(SL[i-1]+hypot(PT[i][0]-PT[i-1][0],PT[i][1]-PT[i-1][1]));const TL=SL[SL.length-1],at=u=>{const d=cl(u,0,1)*TL;let i=1;while(i<PT.length-1&&d>SL[i])i++;const v=(d-SL[i-1])/(SL[i]-SL[i-1]);return[lerp(PT[i-1][0],PT[i][0],v),lerp(PT[i-1][1],PT[i][1],v),i];};
 const nw=(x,y,r,ro)=>{if(r<2)return;disc(x,y,r+1,K_NEO[0]);wring(x,y,r*.86,r*.17,R_NEO,{wb:.2,flow:ro*20});disc(x,y,r*.6,K_NEO[0]);for(let i=0;i<3;i++){const a=ro+i*TAU/3;for(let l=0;l<2;l++)tap(x+cos(a)*r*.15,y+sin(a)*r*.15,x+cos(a+.5)*r*.66,y+sin(a+.5)*r*.66,l?.6:1.7,l?.5:1.4,l?K_NEO[3]:K_NEO[1]);}wring(x,y,r*.42,1,R_NEO,{wb:.1});disc(x,y,r*.16,K_NEO[2]);pset(x,y,WHT);};
 play(tH+1180,t=>{const h=t-tH;dim(t,'#08041e',.62,0,tH+780,m);
  const sp=t<430?t*t*.00012:22+(t-430)*.09;
  if(t<440){const k=bk(q(t,0,220));hexfl(ax,ay+R*1.2,R*3.2,R*1.15,eo(q(t,0,280)),t*1.4,{cs:K_NET,a:.95});hal(ax,oy,R*3.8,'#8a4aff',.65*k);nw(ax,oy+sin(t*.09)*R*.05,R*1.5*k,sp);for(let i=0;i<3;i++){const z=((t*.003+i/3)%1);hexr(ax,oy,R*(1.7+2.6*z),R*.16*(1-z)+.3,z+i,[K_NEO[1],K_NEO[2]]);}for(let i=0;i<3;i++)if(r1(floor(t/50)+i*9)>.35){const a=r1(floor(t/50)*3+i)*TAU;zap(ax+cos(a)*R*1.5,oy+sin(a)*R*1.5,ax+cos(a+.4)*R*3,oy+sin(a+.4)*R*2.8,1.2,floor(t/50)*7+i,{cs:K_NEO.slice(1,4),br:1});}sparks(ax,ay+R*1.1,10,t%150,{sd:floor(t/150)*17,sp:R*13,life:210,g:0,a0:atan2(-uy,-ux),aw:1.5,w:1.5,cols:K_NES});}
  // 네온 궤적
  const u=q(t,430,tH-430);if(u>0){const e=u*.55+ei(u)*.45,f=q(h,140,420),p=at(e),n=PT.length;for(let l=0;l<4;l++){const w=[R*.4,R*.31,R*.19,R*.05][l]*(1-f)+.2;let q0=PT[0];for(let i=1;i<=p[2];i++){const q1=i===p[2]?p:PT[i];if(f<1&&(f<=0||r1(i*5)>f*.6))tap(q0[0],q0[1],q1[0],q1[1],w,w,[K_NEO[0],K_NEO[2],K_NEO[0],C('#a06aff')][l]);q0=q1;}}for(let i=1;i<p[2];i++){const z=q(t,430+(SL[i]/TL)*(tH-430),260);if(z<1)hexr(PT[i][0],PT[i][1],R*(.5+1.7*eo(z)),R*.18*(1-z)+.3,i,[K_NEO[1],K_NEO[2]]);}if(u<1){hal(p[0],p[1],R*2.8,'#3ad8ff',.7);nw(p[0],p[1],R*(1.15+.35*u),sp);sparks(p[0],p[1],10,(t-430)%110,{sd:floor(t/110)*23,sp:R*13,life:190,g:0,w:1.5,cols:K_NES});}}
  if(h>=0){pop(t,tH,'#d8f8ff',.75,120);const g=1-q(h,520,300),fr=floor(h/50);hexfl(bx,gy,R*4.9,R*1.8,eo(q(h,0,280)),h*1.8,{cs:K_NET,a:g});if(h<240)boom(bx,by,R*4.6*(.6+.4*eo5(q(h,0,100))),17,sd,K_NEO,{lo:.4,ho:q(h,60,180)});
   for(const a of[.6,PI-.6]){const k=eo3(q(h,0,90)),f=1-q(h,170,200);if(f>0)claw(bx,by,a,R*9.6,R*.7*(h<60?1.4:1),k,f,1,[K_NEO[0],K_NEO[1],K_NEO[2],WHT],0);}
   if(h>200&&h<600){const z=h-200;if(z<90)P.fill('#b8f0ff',.4*(1-z/90));for(let i=0;i<3;i++)zap(bx+(r1(fr*3+i)-.5)*R*4,0,bx+(r1(fr*5+i)-.5)*R,gy,R*(.24-.05*i)*(1-z/400)+.4,fr*13+i,{rg:.14,br:3,cs:K_NEO.slice(1)});}
   for(let i=0;i<4;i++){const p=q(h,i*90,560);if(p>0&&p<1)hexr(bx,by,R*(1.4+(5.4-i*.5)*eo(p)),R*(.4-.06*i)*(1-p)+.4,p*(i%2?-1:1)+i*.4,[K_NEO[0],i%2?K_NEO[2]:K_NEO[1],i%2?K_NEO[3]:C('#b88aff')]);}crawl(bx,gy,R*4.4,t,8,K_NEO.slice(1,4),1-q(h,620,300));bits(bx,by,thin()?10:18,h,{sd,sp:R*17,g:R*12,life:880,dr:1.5},(x,y,r,i,k)=>hexr(x,y,R*(.2+.24*r1(i+sd))*(1-k*.5),.9,r,[i%2?K_NEO[2]:C('#a05aff')]));sparks(bx,by,42,h,{sd,sp:R*20,life:740,g:R*2,dr:2.5,w:1.8,ln:75,cols:K_NES});if(h<160)bloom(bx,by,R*5,'#5ab8ff',1-h/160);}
 },[[tH,shk],[tH+100,shk],[tH+210,shk]]);
 return wait(1690);};
//# thunder100k
/* 10만볼트: 온몸에 전기가 튀다가 → 굵어지는 번개 다발이 쭉 뻗어 → 상대를 지지직 감전시켜요 */
FX.thunder100k=c=>{const m=mk(c),{ax,ay,bx,by,R,sd,ux,uy}=m,tH=851,gy=by+R*1.15,oy=ay-R*.4;
 play(tH+1080,t=>{const h=t-tH,fr=floor(t/45);dim(t,'#241a02',.52,0,tH+700,m);
  if(t<tH+420){const k=bk(q(t,0,260)),f=1-q(h,240,180);hal(ax,oy,R*3.8,'#ffc81e',.65*k*f);polar(ax,oy,spikes(15,fr*7,R*.9*k*f,R*(1.7+.8*q(t,200,600))*k*f,1.3,0),null,R_ELC,{nz:N8,amp:70});ball(ax,oy,R*(.55+.4*q(t,100,700))*k*f,R_ELC,{spin:t*.4,tw:3,amp:90,ga:30});const n=2+floor(4*q(t,0,600));for(let i=0;i<n;i++)if(r1(fr*3+i*5)>.25){const a=r1(fr*7+i*3)*TAU,b=a+(r1(fr+i)-.5)*1.6,d=R*(1+.4*r1(fr*2+i));zap(ax+cos(a)*d*.6,oy+sin(a)*d*.6,ax+cos(b)*d*2.4,oy+sin(b)*d*2.2,1.4*f+.2,fr*7+i,{br:1});}crawl(ax,ay+R*1.1,R*2.9,t,5,K_ELC,k*f);if(t<420)gather(ax,oy,R*3.8,24,q(t,0,400),K_ELS,sd,{tw:.8});}
  // 번개 다발
  const u=q(t,330,150);if(u>0&&h<430){const g=q(t,480,tH-480),f=1-q(h,220,210),n=h>=0?5:2+floor(3*g),e=eo(u);for(let i=0;i<n;i++){const s=(i-(n-1)/2),o=s*R*(.34+.3*g),z=fr*11+i*3;let p0=null;const Pp=jagp(ax,oy,lerp(ax,bx,e),lerp(oy,by,e),.2,z),L=Pp.length-1,w=(R*(.12+.11*g+(h>=0?.12:0))*(i===floor(n/2)?1.5:.8))*f+.3,Q=Pp.map((p,j)=>{const v=j/L,b=sin(v*PI)*o;return[p[0]-uy*b,p[1]+ux*b];});for(let l=0;l<4;l++)for(let j=1;j<Q.length;j++)tap(Q[j-1][0],Q[j-1][1],Q[j][0],Q[j][1],max(.5,w*(1-l/3.6)),max(.5,w*(1-l/3.6)),K_ELC[l]);if(e>.9&&i%2===0){const q1=Q[floor(L*.5)],a=m.ang+(i?1:-1)*.9;zap(q1[0],q1[1],q1[0]+cos(a)*R*2,q1[1]+sin(a)*R*2,1.1,z+5,{br:0});}}if(e>=1&&h<0){boom(bx,by,R*(1.3+.9*g+.3*r1(fr)),11,fr*7,K_ELB,{lo:.44});sparks(bx,by,10,t%130,{sd:floor(t/130)*31,sp:R*15,life:200,g:0,w:1.5,cols:K_ELS});}}
  if(h>=0){pop(t,tH,'#fffbd6',.8,120);if(h>120&&h<560&&(floor(h/60)%2))P.fill('#fff6a0',.16);if(h<240)boom(bx,by,R*4.8*(.6+.4*eo5(q(h,0,100))),19,sd,K_ELB,{lo:.38,ho:q(h,70,170)});const g=1-q(h,520,300);if(g>0){ball(bx,by,R*1.7*g,R_ELG,{spin:t*.5,tw:4,amp:120});for(let i=0;i<6;i++)if(r1(fr*3+i*5)>.2){const a=r1(fr*7+i*3)*TAU,b=a+1.1+r1(fr+i);zap(bx+cos(a)*R*2.1*g,by+sin(a)*R*1.9*g,bx+cos(b)*R*2.5*g,by+sin(b)*R*2.2*g,1.6*g+.3,fr*9+i,{br:1,rg:.32});}}
   crawl(bx,gy,R*4.2,t,8,K_ELC,1-q(h,640,300));for(let i=0;i<3;i++){const p=q(h,i*100,540);if(p>0&&p<1)wring(bx,i===1?gy:by,R*(1.2+5.2*eo(p)),R*(.46-.09*i)*(1-p)+.4,R_ELC,{sy:i===1?.36:1,er:q(p,.35,.65),flow:i*31});}sparks(bx,by,46,h,{sd,sp:R*21,life:760,g:R*8,dr:2.4,w:1.8,ln:72,cols:K_ELS});if(h<160)bloom(bx,by,R*5.4,'#ffe64a',1-h/160);}
 },[[480,shk],[660,shk],[tH,shk],[tH+100,shk],[tH+220,shk]]);
 return wait(915);};
//# stormbolt
/* 번개: 먹구름이 몰려와 우르릉 → 작은 벼락 둘 → 하늘을 가르는 큰 벼락이 내리쳐요 */
FX.stormbolt=c=>{const m=mk(c),{ax,ay,bx,by,R,sd}=m,tH=1037,gy=by+R*1.2,CY=max(R*.7,by-R*4.4);
 const clouds=(k,t,fl)=>{const n=thin()?9:13;for(let l=0;l<2;l++)for(let i=0;i<n;i++){const u=i/(n-1)*2-1,sg=u<0?-1:1,x=bx+u*R*5.4+sg*R*7*(1-k)+sin(t*.0012+i)*R*.2,y=CY-R*.3+(l?R*.5:-R*.3)*(1-u*u*.5)+sin(t*.0016+i*2)*R*.12+abs(u)*R*.2;puff(x,y,R*(1.15+.45*r1(i+l*20))*(l?1:1.15),.2,fl&&r1(i*3+fl)>.45?R_STF:R_STO,i*5+l*60,{grow:1,dx:t*.008});}};
 play(tH+1120,t=>{const h=t-tH,fr=floor(t/45);dim(t,'#0a0c20',.68,0,tH+740,m);const ck=eo(q(t,0,460))*(1-ei(q(h,560,400)));
  if(t<640){const k=q(t,40,300),f=1-q(t,520,120);crawl(ax,ay+R*1.1,R*2.6,t,5,K_ELC,k*f);hal(ax,ay-R*.4,R*3,'#ffc81e',.45*k*f);if(t>240&&t<560)for(let i=0;i<2;i++)if(r1(fr*3+i)>.3)zap(ax,ay-R*.6,ax+(r1(fr+i)-.5)*R*2,lerp(ay-R,CY,q(t,240,200)),1.5,fr*7+i,{rg:.12,br:1});gather(ax,ay-R*.4,R*3.4,18,q(t,40,460),K_ELS,sd);}
  const strike=(T0,ox,oy2,w,d)=>{const z=t-T0;if(z<0||z>d)return;const x=bx+ox*R,y=gy+oy2*R,f=1-ei(q(z,d*.35,d*.65));if(z<70)P.fill('#fffbd6',(w>.3?.8:.3)*(1-z/70));const sd2=T0+floor(z/50)*7;zap(x-ox*R*.4+(r1(sd2)-.5)*R*2,CY,x,y,R*w*f+.4,sd2,{rg:.17,br:w>.3?5:2});if(z<170)boom(x,y-R*.2,R*(w>.3?4.6:2)*(.6+.4*eo5(q(z,0,80))),w>.3?18:11,sd+T0,K_ELB,{lo:.4,ho:q(z,60,110)});crack(x,y,R*(w>.3?4:1.9),eo3(q(z,0,120)),sd+T0,[C('#2a1a00'),K_ELC[1],K_ELC[3]],{n:w>.3?9:6,w:w>.3?2.1:1.4});sparks(x,y-R*.2,w>.3?44:14,z,{sd:sd+T0,sp:R*(w>.3?21:13),life:w>.3?760:360,g:R*14,a0:-PI/2,aw:4,w:1.8,ln:70,cols:K_ELS});wring(x,y,R*(.6+(w>.3?5.4:2.6)*eo(q(z,0,d))),R*(w>.3?.5:.28)*(1-q(z,0,d))+.3,R_ELC,{sy:.36,er:q(z,d*.4,d*.6)});};
  strike(630,-2.2,.2,.17,300);strike(820,2.3,.35,.19,300);
  if(t>860&&h<0)focus(bx,by,R*3.4,t*.006,14,sd,K_ELC[3],.26*q(t,860,170));
  if(h>=0){const g=1-q(h,240,240);if(g>0)pillar(bx,CY,gy,R*1.35*g*(h<60?1.5:1),[K_ELB[1],K_ELB[2],K_ELB[3],WHT],t*3,{a:.97});for(let i=0;i<2;i++)if(g>0)zap(bx+(i?1:-1)*R*1.6*r1(fr+i),CY,bx+(i?1:-1)*R*.5,gy,R*.16*g+.4,fr*13+i,{rg:.18,br:3});}
  strike(tH,0,0,.42,620);if(h>=0){crawl(bx,gy,R*4.6,t,9,K_ELC,1-q(h,640,300));blast(bx,gy-R*.4,R*1.7,q(h,60,640),sd,R_GOLs,R_SMK);bits(bx,gy,thin()?8:14,h,{sd,sp:R*15,g:R*28,life:820,dr:.9,a0:-PI/2,aw:2.8},(x,y,r,i,k)=>rock(x,y,R*(.16+.22*r1(i+sd))*(1-k*.3),i+sd,r,K_RCK));if(h<170)bloom(bx,by,R*5.6,'#ffe64a',1-h/170);}
  if(ck>0){const fl=(t>40&&t<240&&(floor(t/60)%2))||(t>560&&t<680)||(t>800&&t<880)||(h>=0&&h<130)?fr:0;clouds(ck,t,fl);if(h>=130&&h<520&&r1(fr*3)>.55)zap(bx+(r1(fr)-.5)*R*8,CY,bx+(r1(fr*5)-.5)*R*8,CY+R*.4,1.2,fr*7,{br:1});}
 },[[630,shk],[820,shk],[tH,shk],[tH+90,shk],[tH+200,shk],[tH+330,shk]]);
 return wait(1630);};
//# 바위그림
const K_SLB=['#1f1510','#4a3626','#7a5c3e','#b08c5e','#e0c48c'].map(C),K_ERT=['#ffffff','#ffe0a0','#e0b070','#a88a66'].map(C),K_CRG=['#1f1008','#c8541a','#ffb43a','#fff0b0'].map(C),K_CRD=['#1f1008','#3a2416'].map(C),K_RIP=['#2a1608','#e07a1e','#ffd060','#fff6d0','#ffffff'].map(C),
 K_OBN=['#05030a','#17101f','#2c2038','#5a4470','#ff8a2a'].map(C),K_LVG=['#3a0a04','#d83a08','#ff9a1e','#ffe27a','#fff8d8'].map(C),K_LVS=['#fff8d8','#ffd04a','#ff8a1e','#d83a08'].map(C),R_LVA=ramp(['','#4a0e04','#a82406','#f0560c','#ffa02a','#ffe27a','#fffbe0'],[18,62,108,152,198,236]),
 K_FOS=['#241a14','#5a4634','#8f7455','#c8a97c','#f0dcb0'].map(C),K_GLO=['#0a5a6a','#2ac8c8','#8afff0','#f0fffc'].map(C),R_GLO=ramp(['','#0a4a5a','#1a9aa8','#5af0e0','#d8fff8','#ffffff'],[20,70,120,170,220]);
/* 땅판: 위로 들리는 넓적한 흙바위 (윗면 밝게, 옆면 어둡게, 결 무늬) */
function slab(x,y,w,h,an,cs,k,sd){k=k==null?1:k;h*=k;if(h<1.5||w<1)return;const s=sin(an),c=cos(an),T=(u,v)=>[x+u*c+v*s,y+u*s-v*c],a=r1(sd*7+1)*.2,b=r1(sd*5+2)*.2,P0=[T(-w,-h*.05),T(-w*(.86+b*.4),h*(.66+a)),T(-w*.3,h*1.02),T(w*(.34+b),h*(.92-a*.5)),T(w*.9,h*(.6+b)),T(w,-h*.05)],O=[T(-w-1.2,-h*.05),T(-w*(.86+b*.4)-1.2,h*(.66+a)+1),T(-w*.3,h*1.02+1.4),T(w*(.34+b)+.6,h*(.92-a*.5)+1.4),T(w*.9+1.2,h*(.6+b)+.6),T(w+1.2,-h*.05)];poly(O,cs[0]);poly(P0,cs[2]);poly([P0[0],P0[1],P0[2],T(-w*.12,h*.5),T(-w*.3,-h*.05)],cs[3]);poly([T(w*.4,-h*.05),T(w*.46,h*.56),P0[3],P0[4],P0[5]],cs[1]);tap(P0[1][0],P0[1][1],P0[2][0],P0[2][1],.9,.9,cs[4]);tap(P0[2][0],P0[2][1],P0[3][0],P0[3][1],.8,.6,cs[4]);for(let i=0;i<2;i++){const v=h*(.28+.26*i),p=T(-w*.5+w*.9*r1(sd+i),v),q0=T(-w*.1+w*.8*r1(sd+i*3),v+h*.05);tap(p[0],p[1],q0[0],q0[1],.6,.4,cs[1]);}}
/* 땅 가시: 줄기 여러 개가 한꺼번에 솟는 바위 무더기 */
function crag(x,y,w,h,an,cs,k,sd,n){n=n||3;const L=[];for(let i=0;i<n;i++){const u=n>1?i/(n-1)*2-1:0;L.push([x+u*w*.62,h*(1-.42*abs(u))*(.86+.24*r1(sd+i*3)),an+u*.34,abs(u)]);}L.sort((a,b)=>b[3]-a[3]);for(const l of L)crys(l[0],y,w*.62,l[1],l[2],cs,k,sd+L.indexOf(l)*7);}
/* 암모나이트 화석: 나선 껍데기 + 마디 홈 (뒤쪽 것은 홈이 빛나요) */
let FOS=null;const K_GLB2=['#063a44','#1a9aa8','#5af0e0','#d8fff8','#ffffff'].map(C);
const foss=()=>FOS||(FOS=[0,1].map(l=>bakeSpr(29,29,()=>{shade(0,0,28,28,(x,y)=>{const dx=x-14,dy=y-14.4,d=hypot(dx,dy),a=atan2(dy,dx),g=.165,b=3.05,th=(Math.log(max(d,.9)/b)/g-a)/TAU,n=floor(th),fr=th-n,edge=b*Math.exp(g*(a+TAU*2.0)),max_=min(14,edge);if(d>max_)return 0;if(d>max_-1.3)return K_FOS[0];if(d<1.6)return l?K_GLO[3]:K_FOS[1];if(fr<.12||fr>.94)return l?K_GLO[fr<.05||fr>.97?2:1]:K_FOS[0];const lg=(-dx*.5-dy*.8)/14,rb=((a+(fr-.5)*.5)/TAU*22+n*3+50)%1,v=.52+.55*sin(fr*PI)*.8+lg*.55-(rb<.3?.42:0);return K_FOS[v<.3?1:v<.62?2:v<1?3:4];});})));
function glyph2(x,y,r,k,t,er){if(k<=0||er>=1)return;for(let i=0;i<3;i++)wring(x,y,r*(.4+.3*i)*k,max(1,r*.035),R_GLO,{sy:.38,wb:.2,flow:i*31+t*.03*(i%2?-1:1),er:er||0});for(let i=0;i<9;i++){const a=i/9*TAU+t*.0007;if(er&&r1(i)<er)continue;const b=r*.85*k,X=x+cos(a)*b,Y=y+sin(a)*b*.38,s=r*.06,z=i%3;if(z===0){tap(X-s,Y+s*.7,X,Y-s,1,1,K_GLO[1]);tap(X,Y-s,X+s,Y+s*.7,1,1,K_GLO[1]);tap(X+s,Y+s*.7,X-s,Y+s*.7,1,1,K_GLO[2]);}else if(z===1){wring(X,Y,s*1.2,1,R_GLO,{sy:.7,wb:0});pset(X,Y,WHT);}else{tap(X-s,Y,X+s,Y,1,1,K_GLO[2]);tap(X,Y-s,X,Y+s,1,1,K_GLO[1]);}}}
const dust=(x,y,R,k,n,sd)=>foam(x,y,R*(.5+1*eo(k)),R*.34,k,n,R*.5,R_DST,sd);
//# earthquake
/* 지진: 풀쩍 뛰었다 쿵! 땅이 물결치며 달려가 → 땅판이 연꽃처럼 들리고 → 한 번 더 뒤집혀요 */
FX.earthquake=c=>{const m=mk(c),{ax,ay,bx,by,R,sd,ux,uy}=m,T1=383,tH=813,T2=1118-tH,ag=ay+R*1.15,gy=by+R*1.25,N=max(4,round(hypot(bx-ax,gy-ag)/(R*1.05)));
 play(tH+1450,t=>{const h=t-tH,z=h-T2;dim(t,'#1e1206',.46,0,tH+880,m);
  if(t<T1){const k=q(t,0,T1);ellA(ax,ag,R*(1.5-.5*sin(k*PI)),R*.4*(1-.4*sin(k*PI)),K_SLB[0],.5);gather(ax,ag,R*3,14,k,K_ERT,sd,{sy:.4});}
  if(t>=T1&&t<T1+620){const y=t-T1,k=q(y,0,560);if(y<90)P.fill('#ffe8b8',.3*(1-y/90));crack(ax,ag,R*2.9,eo3(q(y,0,140))*(1-q(y,430,190)),sd+5,K_CRG,{n:7,w:1.7});for(let i=0;i<2;i++){const p=q(y,i*90,470);if(p>0&&p<1)wring(ax,ag,R*(.8+3.4*eo(p)),R*.4*(1-p)+.3,R_DST,{sy:.36,er:q(p,.35,.65),flow:i*31});}foam(ax,ag,R*(1+1.6*eo(k)),R*.6,k,9,R*.6,R_DST,sd);sparks(ax,ag,12,y,{sd,sp:R*13,life:460,g:R*30,a0:-PI/2,aw:2.6,w:1.6,cols:K_ERT});}
  // 달려가는 땅 물결
  for(let i=1;i<N;i++){const v=i/N,Ti=T1+20+v*(tH-T1-40),y=t-Ti;if(y<0||y>560)continue;const x=lerp(ax,bx,v)+(i%2?1:-1)*R*.34,Y=lerp(ag,gy,v),k=bk(q(y,0,110))*(1-ei(q(y,150,170))),s=1+.5*v;tap(lerp(ax,bx,v-.5/N),lerp(ag,gy,v-.5/N),lerp(ax,bx,min(1,v+.5/N)),lerp(ag,gy,min(1,v+.5/N)),2.2*(1-q(y,300,260)),1.6*(1-q(y,300,260)),K_CRG[0]);if(y<300)tap(lerp(ax,bx,v-.5/N),lerp(ag,gy,v-.5/N),lerp(ax,bx,v+.4/N),lerp(ag,gy,v+.4/N),1,.6,K_CRG[2]);foam(x,Y,R*.9*s,R*.4,q(y,40,520),6,R*.55,R_DST,sd+i*9);slab(x+(i%2?1:-1)*R*.45*s,Y+1,R*.78*s,R*.95*s,(i%2?1:-1)*.42,K_SLB,k,sd+i);slab(x-(i%2?1:-1)*R*.95*s,Y+1,R*.42*s,R*.6*s,-(i%2?1:-1)*.6,K_SLB,k,sd+i+40);if(y<330)sparks(x,Y,5,y,{sd:sd+i*21,sp:R*11,life:320,g:R*26,a0:-PI/2,aw:2,w:1.6,cols:K_ERT});}
  if(h>=0){if(h<100)P.fill('#ffe0a0',.5*(1-h/100));if(z>=0&&z<110)P.fill('#fff0c8',.6*(1-z/110));
   crack(bx,gy,R*4.6,eo3(q(h,0,200)),sd,z>640?K_CRD:K_CRG,{n:10,w:2.4});
   const pl=(rr,n,hh,ww,T0,s2,bk2)=>{for(let i=0;i<n;i++){const a=(i+.5)/n*TAU+s2,sa=sin(a);if((sa<0)!==bk2)continue;const y=h-T0-r1(sd+i)*40;if(y<0)continue;const d=R*rr*(1+.12*q(y,0,500)),an=cos(a)*(.5+.35*q(y,0,260)),dn=ei(q(z,420+i*18,300));slab(bx+cos(a)*d,gy+sa*d*.36+1,R*ww,R*hh*(.8+.35*r1(sd+i*3)),an,K_SLB,bk(q(y,0,170))*(1-dn),sd+i*3+n);}};
   pl(3.1,9,1.9,.78,0,.2,true);pl(1.9,6,2.6,.8,60,.5,true);if(z>=0)pl(2.5,7,4.3,.86,T2,.1,true);
   if(h<230)boom(bx,by+R*.2,R*3.9*(.6+.4*eo5(q(h,0,110))),15,sd,K_RIP,{lo:.46,ho:q(h,60,160)});if(z>=0&&z<240)boom(bx,by,R*4.8*(.6+.4*eo5(q(z,0,110))),17,sd+9,K_RIP,{lo:.44,ho:q(z,60,170)});
   {const g=q(h,0,120)*(1-q(z,300,340));if(g>0)beam(bx,gy,bx,gy-R*(2.4+(z>0?3:0)*eo(q(z,0,200)))*g,R*(.9+(z>0?.5:0))*g,R_FIR,{t,sp:.3,amp:110,fu:1,tl:.05,hd:.6,wf:s=>1.2-.6*s});}
   blast(bx,by+R*.5,R*1.8,q(h,40,620),sd,R_EXP,R_DST);if(z>=0)blast(bx,by,R*2.6,q(z,30,820),sd+20,R_EXP,R_DST);
   pl(1.9,6,2.2,.8,60,.5,false);pl(3.1,9,1.7,.78,0,.2,false);if(z>=0)pl(2.7,7,2.6,.82,T2,.1,false);
   bits(bx,gy-R*.4,thin()?8:14,h,{sd,sp:R*14,g:R*32,life:760,a0:-PI/2,aw:2.6,dr:.8,rx:R*1.6},(x,y,r,i,k)=>rock(x,y,R*(.2+.28*r1(i+sd))*(1-k*.3),i+sd,r,K_RCK));if(z>=0)bits(bx,gy-R*.6,thin()?12:22,z,{sd:sd+50,sp:R*19,g:R*32,life:1100,a0:-PI/2,aw:2.7,dr:.7,rx:R*2},(x,y,r,i,k)=>rock(x,y,R*(.24+.4*r1(i+sd))*(1-k*.3),i+sd,r,K_RCK));
   for(let i=0;i<2;i++){const p=q(h,i*T2,620);if(p>0&&p<1)wring(bx,gy,R*(1+5.4*eo(p)),R*.5*(1-p)+.4,R_DST,{sy:.36,er:q(p,.35,.65),flow:i*31});}foam(bx,gy,R*(1.6+2.6*eo(q(h,0,640))),R*1,q(h,0,860),12,R*.75,R_DST,sd+3);if(z>=0)foam(bx,gy,R*(2+2.6*eo(q(z,0,640))),R*1.1,q(z,0,900),14,R*.85,R_DST,sd+7);sparks(bx,by,30,z>=0?z:h,{sd:sd+(z>=0?9:0),sp:R*18,life:620,g:R*18,a0:-PI/2,aw:3.6,w:1.8,ln:65,cols:K_ERT});}
 },[[0,()=>lift(c.fromEl,34,400)],[T1,shk],[T1+100,shk],[tH,shk],[tH+100,shk],[1118,shk],[1118+100,shk],[1118+230,shk],[tH,()=>lift(c.toEl,18,300)],[1118,()=>lift(c.toEl,30,520)]]);
 return wait(1462);};
//# stoneedge
/* 스톤에지: 바위가 몸을 맴돌다 → 돌 이빨이 줄지어 솟으며 쫓아가 → 양옆에서 거대한 바위가 콱 물고 → 산봉우리가 솟아요 */
FX.stoneedge=c=>{const m=mk(c),{ax,ay,bx,by,R,sd,ux,uy}=m,tH=1812,TS=[1020,1135,1180,1260,1340,1420,1500],ag=ay+R*1.15,gy=by+R*1.3;
 play(tH+1480,t=>{const h=t-tH;dim(t,'#181008',.5,0,tH+900,m);
  // 떠오른 바위들
  if(t<1120){const k=eo(q(t,60,460)),f=1-ei(q(t,960,150));hal(ax,ay,R*3.4,'#ffb43a',.4*k*f);wring(ax,ag,R*(1.5+1.7*k),R*.2*f,R_DST,{sy:.36,flow:t*.05,er:.2});for(const fr of[0,1]){for(let i=0;i<9;i++){const a=i/9*TAU+t*.0052+t*t*.0000021,s=sin(a);if((s>0)!==!!fr)continue;const d=R*(2.6-.5*q(t,700,300)),y0=ag-R*(.2+2.1*r1(sd+i))*k;rock(ax+cos(a)*d*(.5+.5*k),y0+s*d*.34,R*(.36+.3*r1(sd+i*3))*k*f,sd+i,a+t*.002,K_RCK,{hot:.5*q(t,500,400),crack:q(t,300,500),cc:K_CRG[1]});}}bits(ax,ag,14,t%700,{sd:sd+floor(t/700),sp:0.1,g:-R*5,life:640,rx:R*2.4,ry:R*.6},(x,y,r,i,kk)=>disc(x,y,R*.1*(1-kk),K_SLB[3]));foam(ax,ag,R*2,R*.6,((t*.0016)%1),7,R*.45,R_DST,sd+floor(t*.0016));}
  // 쫓아가는 돌 이빨
  const L=[];for(let i=0;i<7;i++){const y=t-TS[i];if(y<0)continue;const v=(i+1)/7.6,s=i%2?1:-1,x=lerp(ax,bx,v)+s*R*.42,Y=lerp(ag,gy,v),g=1+.09*i,dn=ei(cl((i<5?q(y,330,230):0)+q(h,460,300),0,1));L.push([Y,()=>{const k=bk(q(y,0,120))*(1-dn);if(y<70)boom(x,Y-R*.3,R*1.7*g,9,sd+i,K_RIP,{lo:.5});crag(x,Y+R*.1,R*1.05*g,R*2.5*g,ux*.35+s*.16,K_RCK,k,sd+i*11,3);dust(x,Y,R*1.2*g,q(y,0,480),7,sd+i*5);if(y<420)sparks(x,Y,7,y,{sd:sd+i*17,sp:R*14,life:400,g:R*28,a0:-PI/2,aw:1.8,w:1.7,cols:K_ERT});}]);}
  L.sort((a,b)=>a[0]-b[0]);for(const l of L)l[1]();
  // 양옆에서 무는 바위
  const bite=q(t,1530,tH-1530),dn=ei(q(h,520,320));
  if(bite>0){const e=ei(bite);crack(bx,gy,R*4.4,eo(q(t,1530,240)),sd,h>820?K_CRD:K_CRG,{n:9,w:2.2});if(h<0)focus(bx,by,R*3.4,t*.006,14,sd,K_ERT[1],.3*bite);
   const side=(s,fr)=>{for(let i=0;i<3;i++){const k=bk(q(t,1530+i*34,190)),g=[1,.76,.58][i];crag(bx+s*R*(lerp(4.4,2.2,e)+i*.75),gy+(fr?1:-1)*R*(.12+.3*i),R*1.1*g,R*4.2*g,-s*lerp(-.1,.46,e),K_RCK,k*(1-dn),sd+i*13+(s>0?50:0)+(fr?90:0),3);}};
   side(-1,false);side(1,false);
   if(h>=0){const k=bk(q(h,0,150))*(1-dn);crag(bx,gy-R*.1,R*2.1,R*6.4,0,K_RCK,k,sd+77,5);{const g=1-q(h,200,500);if(g>0&&k>.1)for(let i=0;i<5;i++){const x=bx+(i-2)*R*.62;bolt(x,gy,x+(r1(sd+i)-.5)*R*.8,gy-R*(4.6-1.1*abs(i-2))*k,1.4*g+.3,sd+i*7,K_CRG.slice(1),{br:0});}}}
   side(-1,true);side(1,true);}
  if(h>=0){pop(t,tH,'#fff0c8',.7,120);if(h<240)boom(bx,by,R*4.9*(.6+.4*eo5(q(h,0,110))),18,sd,K_RIP,{lo:.44,ho:q(h,50,180)});for(let i=0;i<2;i++){const p=q(h,i*110,600);if(p>0&&p<1)wring(bx,gy,R*(1.2+5.4*eo(p)),R*.52*(1-p)+.4,R_DST,{sy:.36,er:q(p,.35,.65),flow:i*31});}const z=h-500;
   bits(bx,gy-R,thin()?12:22,h,{sd,sp:R*19,g:R*32,life:1050,a0:-PI/2,aw:2.9,dr:.7,rx:R*2},(x,y,r,i,k)=>rock(x,y,R*(.22+.4*r1(i+sd))*(1-k*.3),i+sd,r,K_RCK));if(z>=0)bits(bx,gy-R*2.6,thin()?12:20,z,{sd:sd+60,sp:R*9,g:R*30,life:900,a0:-PI/2,aw:4.4,dr:.6,rx:R*2.6,ry:R*3},(x,y,r,i,k)=>rock(x,y,R*(.3+.5*r1(i+sd))*(1-k*.4),i+sd+9,r,K_RCK));
   foam(bx,gy,R*(1.8+2.8*eo(q(h,0,640))),R*1.1,q(h,0,900),15,R*.85,R_DST,sd+3);if(z>=0)foam(bx,gy-R*.4,R*(2+1.8*eo(q(z,0,600))),R*1.5,q(z,0,860),13,R*.9,R_DST,sd+11);sparks(bx,by,40,h,{sd,sp:R*21,life:720,g:R*16,w:1.9,ln:70,cols:K_ERT});if(h<150)bloom(bx,by,R*5,'#ffd890',.95*(1-h/150));}
 },[...TS.map(T=>[T,shk]),[tH,shk],[tH+100,shk],[tH+230,shk],[tH+510,shk],[tH,()=>lift(c.toEl,34,520)]]);
 return wait(1872);};
//# precipice
/* 단애의 칼: 땅속 용암이 끓어올라 → 흑요석 칼날이 번갈아 솟고 → 용암을 머금은 거대한 칼날이 땅을 갈라요 */
FX.precipice=c=>{const m=mk(c),{ax,ay,bx,by,R,sd,ux,uy}=m,tH=1373,TS=[850,938,1030,1130,1235],ag=ay+R*1.15,gy=by+R*1.3,FS=[];{const Pp=jagp(ax,ag,bx,gy,.2,sd);for(const p of Pp)FS.push(p);}
 /* 흑요석 칼날: 휘어진 검은 날 + 달궈진 가장자리 */
 const blade=(x,y,w,h,an,cv,k,hot)=>{h*=k;if(h<3)return;const s=sin(an),c2=cos(an),pt=v=>{const b=cv*h*v*v;return[x+(b)*c2+v*h*s,y+b*s-v*h*c2];},n=9,Lf=[],Rt=[],Lo=[],Ro=[],Mid=[];for(let i=0;i<=n;i++){const v=i/n,p=pt(v),ww=w*(1-pow(v,1.7))*(1+.16*(i%2)),g=ww+1.6;Lf.push([p[0]-ww*c2,p[1]-ww*s]);Rt.push([p[0]+ww*c2,p[1]+ww*s]);Lo.push([p[0]-g*c2,p[1]-g*s]);Ro.push([p[0]+g*c2,p[1]+g*s]);Mid.push([p[0]-ww*.1*c2,p[1]-ww*.1*s]);}for(let i=0;i<n;i++)poly([Lo[i],Ro[i],Ro[i+1],Lo[i+1]],hot>.02?K_LVG[1]:K_OBN[0]);for(let i=0;i<n;i++){poly([Lf[i],Mid[i],Mid[i+1],Lf[i+1]],i%3===2?K_OBN[3]:K_OBN[2]);poly([Mid[i],Rt[i],Rt[i+1],Mid[i+1]],K_OBN[1]);}for(let i=0;i<n;i++){tap(Lf[i][0],Lf[i][1],Lf[i+1][0],Lf[i+1][1],.8,.8,i%4===1?WHT:K_OBN[3]);if(hot>.02){tap(Rt[i][0],Rt[i][1],Rt[i+1][0],Rt[i+1][1],1.5*hot,1.4*hot,K_LVG[2]);if(i<n-3)tap(Mid[i][0],Mid[i][1],Mid[i+1][0]+(i%2?1:-1)*w*.14,Mid[i+1][1],1.2*hot,1*hot,K_LVG[i%2?3:2]);}}};
 play(tH+1480,t=>{const h=t-tH,dn=ei(q(h,640,340));dim(t,'#200602',.56,0,tH+920,m);
  // 용암이 끓는 발밑
  {const k=eo(q(t,0,420)),f=1-q(t,1240,300);if(f>0){polar(ax,ag,(()=>{const L=spikes(11,sd,R*1.7*k*f,R*2.5*k*f,1.6,0);return L;})(),null,R_LVA,{sy:.38,nz:N16,amp:80,flow:t*.05});hal(ax,ag-R*.4,R*3.8,'#ff7a1e',.6*k*f);for(let i=0;i<4;i++){const p=((t*.0021+r1(i+sd))%1),x=ax+(r1(i*3+sd)-.5)*R*3,r=R*.26*p;if(p<.85){disc(x,ag+(r1(i)-.5)*R*.6,r+.8,K_LVG[1]);disc(x,ag+(r1(i)-.5)*R*.6,r,K_LVG[3]);}}bits(ax,ag,16,t%760,{sd:sd+floor(t/760)*7,sp:.1,g:-R*6,life:720,rx:R*2.2,ry:R*.5},(x,y,r,i,kk)=>disc(x+sin(t*.01+i)*2,y,R*.1*(1-kk)+.4,K_LVS[1+i%3]));for(let i=0;i<5;i++)flame(ax+(i-2)*R*.9,ag+R*.1-abs(i-2)*.6,R*.4,R*(1.1+.6*r1(i))*k*f,t+i*90,R_FIR,{sd:i,sp:.09});}}
  // 달려가는 균열: 삐죽삐죽 벌어진 틈으로 용암이 비쳐요 (머리는 뾰족)
  {const u=eo(q(t,560,320)),n=FS.length-1,f=q(h,700,360);if(u>0&&f<1){const K=11,P=[],nx=-uy,ny=ux,at=v=>{const g=min(n-1,v|0);return[lerp(FS[g][0],FS[g+1][0],v-g),lerp(FS[g][1],FS[g+1][1],v-g)];};for(let i=0;i<=K;i++){const g=i/K;if(g>=u&&i){const e=at(n*u);P.push([e[0],e[1],.2,.2,i]);break;}const e=at(n*g),z=(i&1?.34:-.34)*R*(.5+r1(sd+i*3)),tp=min(1,(u-g)*7+.2)*(1-f)*R;P.push([e[0]+nx*z,e[1]+ny*z,(.08+.36*r1(sd+i*7+1))*tp,(.08+.36*r1(sd+i*7+2))*tp,i]);}const N=P.length-1;
    for(let i=1;i<N;i++){const a=P[i],d=i&1?1:-1,l=R*(.7+1.2*r1(sd+i*3))*(1-f)*min(1,(u-i/K)*8),x1=a[0]+nx*d*l+ux*l*.5,y1=a[1]+ny*d*l+uy*l*.5;tap(a[0],a[1],x1,y1,R*.17+.9,.7,K_OBN[0]);tap(a[0],a[1],lerp(a[0],x1,.72),lerp(a[1],y1,.72),R*.1+.3,.3,K_LVG[2]);}
    for(let l=0;l<4;l++){const g=[1,.76,.48,.2][l],o=l?.35:1.6;for(let i=0;i<N;i++){const a=P[i],b=P[i+1],la=a[2]*g+o,ra=a[3]*g+o,lb=b[2]*g+o,rb=b[3]*g+o;poly([[a[0]+nx*la,a[1]+ny*la],[a[0]-nx*ra,a[1]-ny*ra],[b[0]-nx*rb,b[1]-ny*rb],[b[0]+nx*lb,b[1]+ny*lb]],[K_OBN[0],K_LVG[1],K_LVG[2],K_LVG[3]][l]);}}
    if(u<1){const b=P[N];sparks(b[0],b[1],10,t-560,{sd,sp:R*11,life:320,g:R*18,a0:-PI/2,aw:1.8,cols:K_LVS});}}}
  const L=[];for(let i=0;i<5;i++){const y=t-TS[i];if(y<0)continue;const v=(i+1)/5.7,s=i%2?1:-1,x=lerp(ax,bx,v)+s*R*1.25,Y=lerp(ag,gy,v),g=1+.12*i,d2=1-(1-dn)*(1-(i<3?ei(q(y,360,240)):0));L.push([Y,()=>{const dn=d2,k=bk(q(y,0,110))*(1-dn);if(y<80)boom(x,Y-R*.3,R*1.8*g,9,sd+i,K_LVG,{lo:.46});blade(x+s*R*.5,Y,R*.42*g,R*2.2*g,s*.4,-s*.2,bk(q(y,40,120))*(1-dn),1-q(y,500,500)*.7);blade(x,Y+R*.1,R*.66*g,R*3.5*g,s*.12,-s*.34,k,1-q(y,600,500)*.6);foam(x,Y,R*1*g,R*.36,q(y,0,460),6,R*.5,R_FIR,sd+i*5);if(y<440)sparks(x,Y,9,y,{sd:sd+i*17,sp:R*16,life:420,g:R*28,a0:-PI/2,aw:1.7,w:1.8,cols:K_LVS});}]);}
  L.sort((a,b)=>a[0]-b[0]);for(const l of L)l[1]();
  if(h>=0){pop(t,tH,'#fff0c8',.75,120);const k=bk(q(h,0,140))*(1-dn);{const p=1-q(h,760,340);if(p>0)polar(bx,gy,spikes(13,sd+3,R*2.6*eo(q(h,0,220))*p,R*3.7*eo(q(h,0,220))*p,1.5,0),null,R_LVA,{sy:.38,nz:N16,amp:80,flow:t*.05});}crack(bx,gy,R*5,eo3(q(h,0,180)),sd,[K_OBN[0],K_LVG[1],K_LVG[3]],{n:10,w:2.5});
   blade(bx-R*2.9,gy-R*.3,R*.7,R*3.4,-.42,.26,bk(q(h,60,130))*(1-dn),1);blade(bx+R*2.9,gy-R*.3,R*.7,R*3.4,.42,-.26,bk(q(h,90,130))*(1-dn),1);
   {const g=q(h,30,120)*(1-ei(q(h,560,340)));if(g>0){beam(bx,gy,bx,gy-R*6.4*g,R*1.5*g,R_FIR,{t,sp:.42,amp:115,fu:1,tl:.03,hd:.55,wf:s=>1.25-.5*s+.25*pow(s,4)});for(let i=0;i<(thin()?10:20);i++){const p=((h*.0017+r1(i+sd))%1),s=i%2?1:-1,x=bx+s*R*(.4+(3+1.8*r1(i*3))*p),y=gy-R*(6*(.8+.3*r1(i)))*g-R*1.4*p+p*p*R*8.4;if(y<gy)rock(x,y,R*(.16+.2*r1(i*5)),i+sd,p*9,K_LAV,{hot:1,hc:K_LVG[3]});}}}
   blade(bx-R*.1,gy+R*.1,R*1.35,R*6.6,.05,.1,k,1-q(h,500,600)*.6);if(h<240)boom(bx,by,R*4.8*(.6+.4*eo5(q(h,0,110))),17,sd,K_LVG,{lo:.44,ho:q(h,50,170)});blade(bx-R*1.7,gy+R*.4,R*.6,R*2.8,-.3,.2,bk(q(h,120,130))*(1-dn),1);blade(bx+R*1.6,gy+R*.4,R*.6,R*3,.28,-.2,bk(q(h,150,130))*(1-dn),1);
   blast(bx,by+R*.4,R*2.4,q(h,40,800),sd,R_EXP,R_SMK);for(let i=0;i<2;i++){const p=q(h,i*110,600);if(p>0&&p<1)wring(bx,gy,R*(1.2+5.4*eo(p)),R*.52*(1-p)+.4,R_FIR,{sy:.36,er:q(p,.35,.65),flow:i*31});}bits(bx,gy-R,thin()?10:18,h,{sd,sp:R*19,g:R*32,life:1000,a0:-PI/2,aw:2.8,dr:.7,rx:R*2},(x,y,r,i,k2)=>rock(x,y,R*(.2+.36*r1(i+sd))*(1-k2*.3),i+sd,r,K_LAV,{hot:1-k2,hc:K_LVG[2],crack:.6,cc:K_LVG[2]}));fring(bx,gy,R*3.2,R*1.1,9,R*.42,R*1.6,t,R_FIR,sd,q(h,160,200)*(1-q(h,700,340)));sparks(bx,by,44,h,{sd,sp:R*21,life:820,g:R*14,w:1.9,ln:70,cols:K_LVS});if(h<160)bloom(bx,by,R*5.2,'#ff9a3a',1-h/160);}
 },[[0,shk],[420,shk],...TS.map(T=>[T,shk]),[tH,shk],[tH+100,shk],[tH+230,shk],[tH,()=>lift(c.toEl,34,520)]]);
 return wait(1429);};
//# ancientpower
/* 고대의 힘: 암모나이트 화석이 땅에서 솟아 문양을 빛내며 맴돌다 → 하나씩 날아가 부딪히고 → 거대한 화석이 떨어져요 */
FX.ancientpower=c=>{const m=mk(c),{ax,ay,bx,by,R,sd,ux,uy}=m,TS=[1258,1381,1486,1601],tH=1716,ag=ay+R*1.15,gy=by+R*1.3;
 play(tH+1130,t=>{const h=t-tH,FS2=foss();dim(t,'#08201e',.52,0,tH+760,m);
  const k0=eo(q(t,40,460)),fz=q(t,1180,420);
  if(t<1700){const f=1-fz;glyph2(ax,ag,R*3.3,k0,t,fz);hal(ax,ay-R*.6,R*3.6,'#2ac8c8',.55*k0*f);for(let i=0;i<12;i++){const p=((t*.0012+r1(i+sd))%1),x=ax+(r1(i*3+sd)-.5)*R*5;if(f>.2)tap(x,ag-p*R*4,x,ag-p*R*4+R*.5*(1-p),.8,.4,K_GLO[1+(i%2)]);}if(t<620)foam(ax,ag,R*(1.2+1.4*k0),R*.6,q(t,40,560),9,R*.55,R_DST,sd);if(t>260&&t<1200)gather(ax,ay-R*.6,R*4,18,((t-260)%620)/620,K_GLO.slice(1),sd+floor((t-260)/620)*9,{tw:2});}
  // 도는 화석 넷 + 던지기
  const L=[];for(let i=0;i<4;i++){const T1=TS[i],T0=T1-150,a=i/4*TAU+t*.0036+t*t*.0000016,up=bk(q(t,80+i*70,380)),d=R*2.7,s=sin(a),x=ax+cos(a)*d,Y=ay-R*.7+s*d*.36+R*2.4*(1-up),sc=R/12*(1+.16*s),ro=t*.0022*(i%2?1:-1)+i;if(t<T0){if(up>0)L.push([s,()=>{const lit=q(t,560+i*110,120);spr(FS2[lit>0?1:0],x,Y,{rot:ro,sc:sc*min(1,up)});if(lit>0&&lit<1)wring(x,Y,R*(.6+1.6*lit),R*.2*(1-lit)+.3,R_GLO);}]);}
   else if(t<T1){L.push([9,()=>{const u=(t-T0)/150,a0=i/4*TAU+T0*.0036+T0*T0*.0000016,x0=ax+cos(a0)*d,y0=ay-R*.7+sin(a0)*d*.36,o=(i%2?1:-1)*sin(u*PI)*R*1.2,e=ei(u)*.6+u*.4,X=lerp(x0,bx,e)-uy*o,Y2=lerp(y0,by,e)+ux*o;beam(lerp(x0,X,.35),lerp(y0,Y2,.35),X,Y2,R*.62,R_GLO,{t,tl:.9,sp:.4});spr(FS2[1],X,Y2,{rot:t*.02,sc:sc*1.1});}]);}
   else{const y=t-T1;if(y<460)L.push([10+i,()=>{const x=bx+(i%2?1:-1)*R*(.5+.5*r1(sd+i)),Y2=by+(r1(sd+i*3)-.6)*R*1.4;if(y<130)boom(x,Y2,R*2.5*(.6+.4*eo5(q(y,0,70))),11,sd+i*7,K_GLB2,{lo:.46,ho:q(y,40,90)});blast(x,Y2,R*1.2,q(y,10,450),sd+i*9,R_DST,R_DST);bits(x,Y2,9,y,{sd:sd+i*31,sp:R*14,g:R*28,life:440,dr:.9},(X,YY,r,j,k)=>rock(X,YY,R*(.18+.26*r1(j+i))*(1-k*.4),j+i*9,r,K_FOS));wring(x,Y2,R*(.6+2.6*eo(q(y,0,330))),R*.28*(1-q(y,0,330))+.3,R_GLO,{er:q(y,120,210)});}]);}}
  L.sort((a,b)=>a[0]-b[0]);for(const l of L)l[1]();
  // 거대한 화석
  {const u=q(t,1480,tH-1480),dn=q(h,300,260);if(u>0&&dn<1){const e=ei3(u),Y=h<0?lerp(by-R*6.4,by-R*.3,e):by-R*.3+sin(h*.11)*(h<150?(1-h/150)*2:0),sc=R/12*2.55*bk(q(t,1480,160));if(h<0){ellA(bx,gy,R*(1+1.9*e),R*(.3+.45*e),K_FOS[0],.5);beam(bx,Y-R*4.6,bx,Y,R*1.7,R_GLO,{t,tl:.95,sp:.4});}spr(FS2[1],bx,Y,{rot:h<0?t*.006:tH*.006,sc,er:dn});if(h>=0&&dn<.4){for(let i=0;i<7;i++){const a=i/7*TAU+sd,d=R*2.3;bolt(bx,Y,bx+cos(a)*d*q(h,30,200),Y+sin(a)*d*q(h,30,200),1.3,sd+i*5,K_GLO,{br:0});}}}}
  if(h>=0){pop(t,tH,'#e0fffa',.7,120);if(h<230)boom(bx,by,R*4.9*(.6+.4*eo5(q(h,0,110))),17,sd,K_GLB2,{lo:.5,ho:q(h,40,170)});glyph2(bx,gy,R*4.6,eo(q(h,0,240)),-t,q(h,560,320));crack(bx,gy,R*4,eo3(q(h,0,170)),sd,h>700?K_CRD:[K_CRD[0],K_GLO[1],K_GLO[2]],{n:9,w:2.1});const z=h-300;if(z>=0){if(z<110)bloom(bx,by,R*4,'#8afff0',.8*(1-z/110));bits(bx,by-R*.3,thin()?14:26,z,{sd:sd+9,sp:R*16,g:R*30,life:880,dr:.8,rx:R*1.6,ry:R*1.6},(x,y,r,i,k)=>rock(x,y,R*(.22+.5*r1(i+sd))*(1-k*.4),i+sd,r,K_FOS,i%3?null:{hot:1-k,hc:K_GLO[2]}));}
   foam(bx,gy,R*(1.7+2.7*eo(q(h,0,620))),R*1,q(h,0,860),14,R*.8,R_DST,sd+3);for(let i=0;i<2;i++){const p=q(h,i*120,580);if(p>0&&p<1)wring(bx,gy,R*(1.2+5.4*eo(p)),R*.5*(1-p)+.4,i?R_GLO:R_DST,{sy:.36,er:q(p,.35,.65),flow:i*31});}sparks(bx,by,36,h,{sd,sp:R*20,life:720,g:R*12,w:1.8,ln:70,cols:[WHT,K_GLO[2],K_GLO[1],K_FOS[3]]});if(h<150)bloom(bx,by,R*5,'#8afff0',.95*(1-h/150));}
 },[[60,shk],...TS.map(T=>[T,shk]),[tH,shk],[tH+110,shk],[tH+300,shk]]);
 return wait(1765);};
//# 강철그림
/* 도트를 두 배로 매끈하게 키우기 (Scale2x) */
const epx=s=>{const w=s.w,h=s.h,d=s.d,o=new Uint32Array(w*h*4),g=(x,y)=>x<0||y<0||x>=w||y>=h?0:d[y*w+x];for(let y=0;y<h;y++)for(let x=0;x<w;x++){const p=g(x,y),a=g(x,y-1),b=g(x+1,y),c=g(x-1,y),e=g(x,y+1),i=(y*2)*w*2+x*2;o[i]=c===a&&c!==e&&a!==b?a:p;o[i+1]=a===b&&a!==c&&b!==e?b:p;o[i+w*2]=e===c&&e!==b&&c!==a?c:p;o[i+w*2+1]=b===e&&b!==a&&e!==c?e:p;}return{w:w*2,h:h*2,d:o};};
const FCOL=(s,m)=>{const M=new Map(m.map(e=>[C(e[0]),C(e[1])]));return reS(s,v=>M.get(v)||v);};
let FSB=null;const fistS=()=>FSB||(FSB=(()=>{const a=FCOL(FIST,[['#4a0f0a','#0a1030'],['#a62c12','#2f4a8c'],['#e8601c','#6485c8'],['#ffa63a','#b4d0f6'],['#fff0a8','#ffffff']]),b=epx(a);return[a,b,epx(b)];})());
const R_COM=ramp(['','#0a1850','#1c4ad0','#3f9cff','#9adcff','#ffffff','#ffffff'],[20,64,112,160,206,240]),K_COM=['#0a1850','#2a6ae8','#7cc8ff','#e0f4ff','#ffffff'].map(C),K_COS=['#ffffff','#b8e4ff','#5ab0ff','#ffe27a'].map(C),K_MET=['#ffffff','#e8f0ff','#a8bce0','#ffd86a'].map(C);
//# cometpunch
/* 코멧펀치: 강철 주먹이 푸른 혜성이 되어 세 번 → 하늘에서 거대한 강철 주먹이 떨어져요 */
FX.cometpunch=c=>{const m=mk(c),{ax,ay,bx,by,R,sd,ang,ux,uy}=m,PT=[726,913,1026],tH=1835,ro=ang+PI/2,nx=-uy,ny=ux,gy=by+R*1.25;
 play(tH+1150,t=>{const h=t-tH,F3=fistS();dim(t,'#050a2a',.6,0,tH+800,m);stars(t,thin()?10:18,sd,0,WHT,K_COM[2]);
  // 양쪽에 떠서 기를 모으는 주먹
  {const k=bk(q(t,30,300)),f=1-q(t,1060,120);if(f>0){wring(ax,ay+R*1.1,R*2.7*k,R*.2*f,R_COM,{sy:.36,flow:t*.05,er:1-f});hal(ax,ay,R*3.6,'#3f9cff',.5*k*f);if(t<560)gather(ax,ay-R*.3,R*4.2,28,q(t,0,540),K_COS,sd,{tw:2});for(const s of[-1,1]){const n=s<0?0:1,out=PT.some((T,i)=>i%2===n&&t>T-150&&t<T+30);if(out)continue;const y=sin(t*.008+s)*R*.12,cx2=ax+nx*s*R*2.1,cy2=ay+ny*s*R*2.1-R*.2+y,back=eo(q(t,300,280))*R*.6;ball(cx2-ux*back,cy2-uy*back,R*1.25*k*f,R_COM,{spin:t*.1*s,tw:2,amp:90,ga:-30});spr(F3[0],cx2-ux*back,cy2-uy*back,{rot:ro+s*.12,sc:R/12.5*k*f,fx:s>0});}}}
  // 혜성 주먹 셋
  PT.forEach((T,i)=>{const s=i%2?1:-1,y=t-T,T0=T-140,x1=bx+nx*s*R*(.7-.2*i)+ux*0,y1=by+ny*s*R*.7+(i-1)*R*.35;if(t>=T0&&y<150){const u=cl((t-T0)/140,0,1),e=ei(u),b=v=>{const o=s*sin((1-v)*PI*.5)*0+s*sin(v*PI)*R*1.6;return[lerp(ax+nx*s*R*2.1,x1,v)+nx*o,lerp(ay+ny*s*R*2.1,y1,v)+ny*o];},p=b(e),p2=b(max(0,e-.06)),a=atan2(p[1]-p2[1],p[0]-p2[0]),f=1-q(y,60,90);if(y<60){const L=R*(2+4.5*e);beam(p[0]-cos(a)*L,p[1]-sin(a)*L,p[0]+cos(a)*R*.5,p[1]+sin(a)*R*.5,R*1.25,R_COM,{t,tl:.9,sp:.5,hd:.25,amp:100});}spr(F3[1],p[0],p[1],{rot:a+PI/2,sc:R/12.5*.72*(y>0?1.12:1)*f+.01,fx:s>0});}
   if(y>=0&&y<460){const x=x1+ux*R*.3,Y=y1+uy*R*.3;if(y<70)P.fill('#d8ecff',.3*(1-y/70));if(y<180)boom(x,Y,R*2.9*(.6+.4*eo5(q(y,0,70))),12,sd+i*7,K_COM,{lo:.44,ho:q(y,50,130),ro:i*31});wring(x,Y,R*(.7+3.4*eo(q(y,0,340))),R*.34*(1-q(y,0,340))+.3,R_COM,{er:q(y,120,220)});sparks(x,Y,14,y,{sd:sd+i*31,sp:R*17,life:430,g:R*6,w:1.7,ln:60,cols:K_COS});for(let j=0;j<4;j++){const a=j*1.7+i+sd,d=R*(1+3.4*eo(q(y,0,440)));star4(x+cos(a)*d,Y+sin(a)*d,R*.34*(1-q(y,0,440)),y*.01,K_COM);}}});
  // 멀리서 다가오는 혜성
  if(t>1090&&t<1540){const k=q(t,1090,390),g=ei(k),X=bx+R*3.4,Y=R*.9,z=R*(.25+1.5*g)*(1+.12*sin(t*.06));hal(X,Y,R*(1.5+3*g),'#7cc8ff',.8*g);for(let i=0;i<2;i++){const p=((t*.004+i/2)%1);wring(X,Y,z*(1+2.2*p),R*.16*(1-p)*k+.3,R_COM);}flare(X,Y,z*2,[K_COM[1],K_COM[2],WHT],{w:.09,ro:t*.0012});ball(X,Y,z*.7,R_COM,{spin:t*.3,tw:2,amp:80,ga:30});}
  // 하늘에서 떨어지는 거대한 주먹
  {const u=q(t,1480,tH-1480),f=q(h,430,300);if(u>0&&f<1){const e=ei(u),X=bx+(1-e)*R*2.8,Y=h<0?lerp(-R*1.4,by-R*.5,e):by-R*.5+(h<160?sin(h*.13)*(1-h/160)*2:0)-R*2.2*ei(q(h,360,370)),a=PI+(1-e)*.35;if(h<0){ellA(bx,gy,R*(1+2.4*e),R*(.3+.6*e),K_COM[0],.55);focus(bx,by,R*3.8,t*.006,16,sd,K_COM[3],.32*e);beam(X+(1-e)*R*3+R*1.2,Y-R*7.5,X,Y+R*1.4,R*3.1,R_COM,{t,tl:.9,sp:.6,hd:.22,amp:110,fu:.7});}else if(h<260)beam(bx,Y-R*7*(1-h/260),bx,Y,R*2.6*(1-h/260),R_COM,{t,tl:.95,sp:.6});if(f<.02||r1(floor(t/40))>f*.4)spr(F3[2],X,Y,{rot:a,sc:R/12.5*.86*(h>=0?1+.16*(1-q(h,0,120)):1),er:f});}}
  if(h>=0){pop(t,tH,'#f0f8ff',.8,120);if(h<240)boom(bx,by+R*.8,R*5.2*(.6+.4*eo5(q(h,0,100))),19,sd,K_COM,{lo:.46,ho:q(h,20,170)});crack(bx,gy,R*5,eo3(q(h,0,170)),sd,h>700?K_CRD:[K_CRD[0],K_COM[1],K_COM[3]],{n:11,w:2.6});for(let i=0;i<9;i++){const a=(i+.5)/9*TAU,d=R*3;slab(bx+cos(a)*d,gy+sin(a)*d*.36,R*.62,R*(1.2+.8*r1(i+sd)),cos(a)*.7,K_SLB,bk(q(h,20,140))*(1-ei(q(h,560,300))),sd+i);}
   for(let i=0;i<3;i++){const p=q(h,i*100,600);if(p>0&&p<1)wring(bx,gy,R*(1.2+(6-i*.5)*eo(p)),R*(.56-.1*i)*(1-p)+.4,i===1?R_DST:R_COM,{sy:.36,er:q(p,.35,.65),flow:i*31});}foam(bx,gy,R*(1.8+2.8*eo(q(h,0,620))),R*1.1,q(h,0,880),15,R*.85,R_DST,sd+3);bits(bx,gy-R*.6,thin()?10:18,h,{sd,sp:R*18,g:R*30,life:950,a0:-PI/2,aw:2.9,dr:.7,rx:R*2},(x,y,r,i,k)=>rock(x,y,R*(.2+.34*r1(i+sd))*(1-k*.3),i+sd,r,i%3?K_RCK:K_STL));for(let i=0;i<8;i++){const a=i/8*TAU+sd,p=q(h,0,700),d=R*(2+4*eo(p));if(p<1)star4(bx+cos(a)*d,by+sin(a)*d*.9,R*.62*(1-p),h*.008+i,K_COM);}sparks(bx,by,46,h,{sd,sp:R*22,life:760,g:R*8,w:2,ln:75,cols:K_MET});if(h<160)bloom(bx,by,R*5.4,'#9adcff',1-h/160);}
 },[...PT.map(T=>[T,shk]),[tH,shk],[tH+100,shk],[tH+220,shk],[tH+360,shk],[tH,()=>lift(c.toEl,20,460)]]);
 return wait(1911);};
//# shieldbash
/* 거수탄: 황금 판이 모여 거대한 방패가 되고 → 그대로 돌진 → 쩌엉! 육각 충격파가 번져요 */
let SHD=null;const K_SHD=['#3a0c10','#7a1420','#b8242e','#e84a48','#ff9a80'].map(C),R_RGD=ramp(['','#5a0c14','#b8242e','#f0602a','#ffb43a','#ffe27a','#fffbe0'],[20,62,108,154,200,236]);
/* 방패: 붉은 바탕, 금테, 별 보석, 양옆 날개 판 */
const shieldS=()=>SHD||(SHD=bakeSpr(61,63,()=>{const cx=30,cy=30;const wingp=(s)=>{const Q=[[[8,-25],[27,-29],[20,-15],[11,-13]],[[12,-15],[30,-15],[21,-3],[12,-3]],[[12,-5],[29,0],[19,9],[11,7]],[[11,5],[24,14],[14,18],[8,15]]];for(const q0 of Q){const e=q0.map(p=>[cx+s*p[0],cy+p[1]]),mx=(e[0][0]+e[2][0])/2,my=(e[0][1]+e[2][1])/2;poly(e.map(p=>[p[0]+Math.sign(p[0]-mx)*1.3,p[1]+Math.sign(p[1]-my)*1.3]),K_GLD[0]);poly(e,K_GLD[2]);poly([e[0],e[1],[lerp(e[1][0],e[2][0],.4),lerp(e[1][1],e[2][1],.4)],[lerp(e[0][0],e[3][0],.45),lerp(e[0][1],e[3][1],.45)]],K_GLD[3]);tap(e[3][0],e[3][1],e[1][0],e[1][1],.6,.5,K_GLD[1]);}};wingp(-1);wingp(1);
 const w=(y)=>{const v=(y-4)/54;return v<0||v>1?-1:v<.5?16.5-1.6*pow(1-v*2,2)*1.2:16.5*sqrt(max(0,1-pow((v-.5)/.5,2.1)));};shade(cx-20,2,cx+20,62,(x,y)=>{const W0=w(y),top=4+3.4*pow(abs(x-cx)/16,1.6)-(abs(x-cx)<4?(4-abs(x-cx))*.9:0),d=W0-abs(x-cx);if(W0<0||d<-1.3||y<top-1.3)return 0;const dt=min(d,y-top,(59-y)*.9);if(dt<0)return K_GLD[0];const L=(-(x-cx)*.6-(y-26)*.5)/16;if(dt<3.2)return dt<.9?K_GLD[L>.1?4>3?3:3:1]:K_GLD[L>.5?3:L>-.5?2:1];if(dt<4.3)return K_SHD[0];const u=(x-cx),v=y-27;if(abs(u)<1.4&&v>8)return K_GLD[2];if(abs(v)<1.4&&abs(u)>8)return K_GLD[u<0?3:2];const g=L+.25*sin((x*.5+y*.9))*.25;return K_SHD[g>.62?4:g>.12?3:g>-.55?2:1];});
 bigstar4(cx,27,10.5,K_GLD);disc(cx,27,4.6,K_GLD[0]);disc(cx,27,3.6,K_COM[1]);disc(cx-.8,26.2,2.2,K_COM[2]);disc(cx-1.2,25.8,.9,WHT);}));
function bigstar4(x,y,r,cs){const L=(k,c)=>{const p=[];for(let i=0;i<8;i++){const a=i*PI/4-PI/2,d=(i%2?r*.42:r)*1+k;p.push([x+cos(a)*d,y+sin(a)*d]);}poly(p,c);};L(1.4,cs[0]);L(0,cs[2]);for(let i=0;i<4;i++){const a=i*PI/2-PI/2,b=a-PI/4;poly([[x,y],[x+cos(a)*r,y+sin(a)*r],[x+cos(b)*r*.42,y+sin(b)*r*.42]],cs[i===0||i===3?4:1]);}}
FX.shieldbash=c=>{const m=mk(c),{ax,ay,bx,by,R,sd,ang,ux,uy}=m,tH=907,gy=by+R*1.25,oy=ay-R*.6;
 play(tH+1180,t=>{const h=t-tH,S1=shieldS();dim(t,'#200808',.5,0,tH+760,m);
  // 모이는 금판
  if(t<640){const k=q(t,0,330),f=1-q(t,520,120);glyph3(ax,ay+R*1.1,R*3*eo(k),t,1-f);hal(ax,oy,R*4,'#ffb43a',.6*k*f);for(let i=0;i<10;i++){const p=q(t,i*18,300);if(p<=0||p>=1)continue;const a=i/10*TAU+.3,d=R*4.6*(1-ei(p));rock2(ax+cos(a)*d,oy+sin(a)*d,R*.5*min(1,p*4),a+p*5,i%2?K_GLD:K_SHD);}gather(ax,oy,R*4,24,k,K_MET,sd,{tw:1});}
  if(t>=250&&h<0){const k=bk(q(t,250,200)),u=q(t,560,tH-560),e=ei3(u),bk2=eo(q(t,460,110))*R*.7,X=lerp(ax-ux*bk2,bx-ux*R*.9,e),Y=lerp(oy-uy*bk2,by-uy*R*.9,e),sc=R/14*(1.05+.5*u)*k;if(t<430&&t>300)wring(ax,oy,R*(1+3.4*eo(q(t,300,130))),R*.4*(1-q(t,300,130))+.3,R_GOL);if(u>0){const L=R*7*u;for(const s of[-1,0,1])beam(X-ux*L-uy*s*R*1.5,Y-uy*L+ux*s*R*1.5,X-uy*s*R*1.3,Y+ux*s*R*1.3,R*(s?.75:1.15),R_RGD,{t:t+s*90,tl:.95,sp:.6,amp:100});for(let i=0;i<3;i++){const z=((t*.006+i/3)%1);gale(X+ux*R*(2.6-3*z),Y+uy*R*(2.6-3*z),R*(1.6+1.8*z),ang,min(1,z*2)*(1-z*.5),R_GOL);}for(let j=2;j>0;j--)spr(S1,X-ux*R*1.1*j*u,Y-uy*R*1.1*j*u,{sc,tint:j>1?K_SHD[2]:K_GLD[2],a:.38});}spr(S1,X,Y,{sc,rot:u>0?sin(t*.05)*.02:0});if(t>400&&t<560){const g=q(t,400,130);const L=R*2*sc/(R/14);tap(X-L*.9+g*L*1.8,Y-R*2.4,X-L*.9+g*L*1.8-R*.9,Y+R*2.4,1.3,1.3,WHT);twk(X-R*1.2,Y-R*2,R*.9*hump(g),WHT,K_GLD[3]);}}
  if(h>=0){pop(t,tH,'#fff4d0',.8,120);const f=q(h,480,320),push=eo(q(h,0,120))*R*.5,X=bx-ux*(R*.9-push)-ux*R*1.2*ei(q(h,330,400)),Y=by-uy*(R*.9-push)-uy*R*1.2*ei(q(h,330,400));
   if(h<250)boom(bx,by,R*5.4*(.6+.4*eo5(q(h,0,100))),20,sd,[K_GLD[0],K_GLD[1],K_GLD[2],K_GLD[3],WHT],{lo:.44,ho:q(h,60,180)});for(let i=0;i<4;i++){const p=q(h,i*85,560);if(p>0&&p<1)hexr(bx,by,R*(2+(6-i*.7)*eo(p)),R*(.5-.08*i)*(1-p)+.5,PI/6+i*.1,[K_GLD[0],i%2?K_SHD[3]:K_GLD[2],i%2?K_SHD[4]:K_GLD[3]]);}
   if(f<1){spr(S1,X,Y,{sc:R/14*1.55*(1+.14*(1-q(h,0,130))),er:f,rot:h<200?sin(h*.12)*.035*(1-h/200):0});if(h<140){const L=R*2.6;tap(X-L+h/140*L*2,Y-R*3,X-L+h/140*L*2-R*1.2,Y+R*3,2.2,2.2,WHT);}}
   crack(bx,gy,R*4.2,eo3(q(h,0,170)),sd,h>700?K_CRD:[K_CRD[0],K_GLD[1],K_GLD[3]],{n:9,w:2.2});foam(bx,gy,R*(1.8+2.8*eo(q(h,0,600))),R*1.1,q(h,0,860),14,R*.8,R_DST,sd);wring(bx,gy,R*(1.2+5.4*eo(q(h,0,560))),R*.5*(1-q(h,0,560))+.4,R_RGD,{sy:.36,er:q(h,200,340)});if(f>0&&f<1)bits(X,Y,thin()?14:26,h-480,{sd,sp:R*7,g:-R*5,life:560,rx:R*3,ry:R*3.4,dr:1},(x,y,r,i,k)=>star4(x,y,R*(.16+.22*r1(i))*(1-k),r,K_GLD));sparks(bx,by,50,h,{sd,sp:R*22,life:760,g:R*14,w:2,ln:70,cols:K_MET});bits(bx,gy-R*.5,thin()?8:14,h,{sd,sp:R*17,g:R*30,life:900,a0:-PI/2,aw:2.9,dr:.7,rx:R*2},(x,y,r,i,k)=>rock(x,y,R*(.18+.28*r1(i+sd))*(1-k*.3),i+sd,r,K_RCK));if(h<170)bloom(bx,by,R*5.4,'#ffd86a',1-h/170);}
 },[[330,shk],[tH,shk],[tH+90,shk],[tH+200,shk],[tH,()=>lift(c.toEl,26,480)]]);
 return wait(1483);};
/* 떠다니는 판 조각 */
function rock2(x,y,r,a,cs){if(r<1)return;const p=(u,v)=>[x+cos(a)*u*r-sin(a)*v*r,y+sin(a)*u*r+cos(a)*v*r];poly([p(-1.1,-.5),p(.5,-1),p(1.2,.3),p(-.5,1)],cs[0]);poly([p(-.8,-.36),p(.4,-.74),p(.9,.22),p(-.36,.74)],cs[2]);poly([p(-.8,-.36),p(.4,-.74),p(.1,0)],cs[3]);}
function glyph3(x,y,r,t,er){if(r<3||er>=1)return;hexr2(x,y,r,1.6,t*.0009,K_GLD[2],er);hexr2(x,y,r*.72,1.1,-t*.0012,K_GLD[3],er);wring(x,y,r*1.08,max(1,r*.05),R_GOL,{sy:.38,wb:.4,flow:t*.05,er});}
function hexr2(x,y,r,w,ro,c,er){let p0=null;for(let i=0;i<=6;i++){const a=ro+i*PI/3,p=[x+cos(a)*r,y+sin(a)*r*.38];if(p0&&r1(i*7)>=er)tap(p0[0],p0[1],p[0],p[1],w,w,c);p0=p;}}
//# aurasphere
/* 파동탄: 푸른 파동이 불꽃처럼 타올라 구슬로 뭉치고 → 물결을 남기며 날아가 → 푸른 폭발이 일어요 */
const R_AUR=ramp(['','#061c5a','#1450d0','#2a9cff','#7ae0ff','#e8fcff','#ffffff'],[18,60,108,156,202,236]),R_AUF=ramp(['','#0a2a8a','#1c78f0','#4ac8ff','#c0f4ff','#ffffff'],[40,90,140,190,228]),K_AUB=['#061c5a','#1c78f0','#4ac8ff','#c8f6ff','#ffffff'].map(C),K_AUP=['#ffffff','#a8ecff','#4ac8ff','#1c78f0'].map(C),R_AUS=ramp(['#0c2a78','#1c5ac8','#3f9cf0','#8ad8ff','#d8f8ff','#ffffff']);
FX.aurasphere=c=>{const m=mk(c),{ax,ay,bx,by,R,sd,ang,ux,uy}=m,tH=961,gy=by+R*1.2,ox=ax+ux*R*.4,oy=ay-R*.5+uy*R*.9;
 play(tH+1180,t=>{const h=t-tH;dim(t,'#04103a',.54,0,tH+780,m);
  if(t<760){const k=eo(q(t,0,360)),f=1-q(t,590,160);hal(ax,ay-R*.4,R*4,'#2a9cff',.6*k*f);for(let i=0;i<7;i++){const s=i-3;flame(ax+s*R*.62,ay+R*1.2-abs(s)*1.2,R*.5,R*(2.9-.42*abs(s)+.5*r1(i+sd))*k*f,t+i*97,R_AUF,{sd:i,sp:.1,amp:1.2});}for(let i=0;i<3;i++){const p=((t*.0026+i/3)%1);wring(ax,ay+R*1.1,R*(1+2.4*p),R*.22*(1-p)*f+.3,R_AUR,{sy:.36,flow:i*31});}bits(ax,ay+R,14,t%640,{sd:sd+floor(t/640)*7,sp:.1,g:-R*10,life:600,rx:R*2.2,ry:R*.5},(x,y,r,i,kk)=>rock2(x,y,R*.14*(1-kk)+.4,r,K_AUB));}
  // 파동 구슬
  const orb=(x,y,r)=>{hal(x,y,r*2.8,'#4ac8ff',.7);polar(x,y,spikes(9,floor(t/60)*3,r*1.05,r*1.62,1.4,-t*.3),null,R_AUF,{nz:N8,amp:80,flow:t*.2});ball(x,y,r,R_AUR,{spin:t*.24,tw:2.6,amp:86,flow:-t*.09,fr:.08});for(let i=0;i<2;i++){const a=t*.007*(i?1:-1)+i*1.3;hoop(x,y,cos(a),sin(a),r*1.75,r*.14,[K_AUB[1],K_AUB[2],WHT],true);}};
  if(t<600){const g=q(t,120,440);if(g>0){gather(ox,oy,R*4,30,q(t,100,470),K_AUP,sd,{tw:2.6});const bk1=q(t,500,100)*R*.5;orb(ox-ux*bk1,oy-uy*bk1,R*(.3+.85*eo(g))*(1+.05*sin(t*.05)));for(let i=0;i<2;i++){const p=((t*.004+i/2)%1);wring(ox,oy,R*(2.9-1.7*p)*g,R*.14*p*g+.3,R_AUR,{er:.3});}}}
  else if(h<0){const u=(t-600)/(tH-600),e=ei(u)*.6+u*.4,X=lerp(ox-ux*R*.5,bx,e),Y=lerp(oy-uy*R*.5,by,e);if(t<760){const p=q(t,600,160);wring(ox,oy,R*(1+3*eo(p)),R*.4*(1-p)+.3,R_AUR);boom(ox,oy,R*2.2*(1-p*.4),12,sd,K_AUB,{lo:.44,ho:p});}beam(X-ux*R*(2+4*u),Y-uy*R*(2+4*u),X,Y,R*1.1,R_AUR,{t,tl:.95,sp:.5});for(let i=0;i<4;i++){const v=e-(((t*.004+i/4)%1))*.34;if(v>0)hoop(lerp(ox,bx,v),lerp(oy,by,v),ux,uy,R*(1.4+(e-v)*4.4),R*.17*(1-(e-v)*2.8)+.2,[K_AUB[1],K_AUB[2],WHT],i%2===0);}orb(X,Y,R*(1.2+.3*u));sparks(X,Y,8,t%120,{sd:floor(t/120)*31,sp:R*9,life:190,g:0,w:1.4,cols:K_AUP});}
  if(h>=0){pop(t,tH,'#e0f8ff',.8,120);if(h<240)boom(bx,by,R*5*(.6+.4*eo5(q(h,0,100))),18,sd,K_AUB,{lo:.42,ho:q(h,60,170)});
   {const k=bk(q(h,0,260)),f=q(h,430,290);if(f<1){const r=R*2.9*k*(1+.04*sin(h*.05));hal(bx,by,R*5.4,'#2a9cff',.8*(1-f));fring(bx,by+r*.55,r*1.05,r*.4,9,R*.62,R*2.4*(1-f),t,R_AUF,sd,1-f);ball(bx,by,r,R_AUR,{spin:h*.5,tw:4,amp:96,flow:-h*.16,er:f});for(let i=0;i<3;i++){const a=i*1.05+h*.004;hoop(bx,by,cos(a),sin(a),r*(1.35+.12*i),R*.2*(1-f)+.2,[K_AUB[1],K_AUB[2],WHT],i%2===0);}}}
   blast(bx,by,R*2.6,q(h,330,620),sd,R_AUS,null);for(let i=0;i<4;i++){const p=q(h,i*105,580);if(p>0&&p<1)wring(bx,i%2?gy:by,R*(1.4+(5.6-i*.4)*eo(p)),R*(.5-.08*i)*(1-p)+.4,R_AUR,{sy:i%2?.36:1,er:q(p,.35,.65),flow:i*31});}foam(bx,gy,R*(1.6+2.6*eo(q(h,0,600))),R*1,q(h,0,840),11,R*.7,R_AUS,sd+5);crack(bx,gy,R*3.8,eo3(q(h,0,170)),sd,h>700?K_CRD:[K_CRD[0],K_AUB[1],K_AUB[3]],{n:9,w:2});bits(bx,by,thin()?10:18,h,{sd,sp:R*15,g:-R*4,life:900,dr:1.8},(x,y,r,i,k)=>rock2(x,y,R*(.16+.2*r1(i+sd))*(1-k),r,K_AUB));sparks(bx,by,46,h,{sd,sp:R*21,life:760,g:R*3,w:1.9,ln:75,cols:K_AUP});if(h<160)bloom(bx,by,R*5.4,'#7ae0ff',1-h/160);}
 },[[600,shk],[tH,shk],[tH+100,shk],[tH+220,shk],[tH+20,()=>lift(c.toEl,26,480)]]);
 return wait(1523);};
//# 끝그림
/* 다섯 속성 색 (발톱 자국용 4색 + 불똥 색) */
const EL5=[['#5a0f08','#f0401c','#ffb03a','#fff6cc'],['#08246a','#1c7af0','#6ad0ff','#e8faff'],['#0c3b22','#2aa83c','#9af06a','#f4ffd8'],['#6a4200','#ffb300','#ffe64a','#ffffff'],['#4a0a5a','#e03ac0','#ff9ae8','#fff0fc']].map(a=>a.map(C)),EL5S=EL5.map(a=>[a[3],a[2],a[1]]),EL5B=EL5.map(a=>[a[0],a[1],a[2],a[3],C('#ffffff')]),EL5R=[['','#5a0f08','#c82a10','#f0641c','#ffb03a','#fff6cc','#ffffff'],['','#08246a','#1450c0','#2f90f0','#6ad0ff','#e8faff','#ffffff'],['','#0c3b22','#1f8a38','#4acc4a','#9af06a','#f4ffd8','#ffffff'],['','#6a4200','#d08400','#ffb300','#ffe64a','#fffbd6','#ffffff'],['','#4a0a5a','#a01e98','#e03ac0','#ff9ae8','#fff0fc','#ffffff']].map(a=>ramp(a,[18,60,108,156,202,236])),K_WCL=['#1c2440','#8492b4','#d8e2f4','#ffffff'].map(C),K_WBM=['#2a3258','#8492b4','#d8e2f4','#ffffff','#ffffff'].map(C);
/* 속성 원반 */
function memo(x,y,r,ro,cs){if(r<2)return;gear(x,y,r,8,ro,K_STL);disc(x,y,r*.66,cs[0]);disc(x,y,r*.54,cs[1]);disc(x-r*.12,y-r*.14,r*.3,cs[2]);disc(x-r*.18,y-r*.2,r*.12,cs[3]);}
const K_TFL=['#061030','#0a2a5a','#1a6a98','#30c0d0','#8af4f4','#e4fffd'].map(C);
/* 보석 색 일곱 (결정용 5색) */
const TER=[['#5a0a1c','#c81e3c','#ff5a6e','#ffb8c0','#ffffff'],['#0a1f6a','#1c58d8','#58a4ff','#c0e4ff','#ffffff'],['#06402c','#12a05a','#5ae894','#c8ffd8','#ffffff'],['#5a3400','#e08a00','#ffc83a','#fff0a8','#ffffff'],['#2c0a5a','#7a2ad8','#b884ff','#e8d4ff','#ffffff'],['#064a5a','#1aa8c0','#6af0f0','#d8fffc','#ffffff'],['#5a0a48','#d82a9a','#ff8ad0','#ffdcf2','#ffffff']].map(a=>a.map(C)),TERS=TER.map(a=>[a[4],a[3],a[2],a[1]]),TERR=TER.map((a,i)=>ramp(['',...[['#5a0a1c','#a81430','#e83c54','#ff7a8a','#ffc8d0'],['#0a1f6a','#1444b0','#2f7af0','#7ab8ff','#d0ecff'],['#06402c','#0e7a48','#24c878','#7af0a8','#d8ffe4'],['#5a3400','#b86a00','#f0a010','#ffd45a','#fff4c0'],['#2c0a5a','#5a1eb0','#9450f0','#c8a0ff','#f0e4ff'],['#064a5a','#1488a0','#30d0e0','#8af4f4','#e4fffd'],['#5a0a48','#a81c7a','#f050b4','#ffa4dc','#ffe8f6']][i],'#ffffff'],[18,60,108,156,202,236]));
//# multiattack
/* 멀티어택: 다섯 속성 원반이 하나씩 날아가 불·물·풀·번개·에스퍼 발톱으로 할퀴고 → 오색 발톱이 크게 갈라요 */
FX.multiattack=c=>{const m=mk(c),{ax,ay,bx,by,R,sd,ux,uy}=m,TS=[506,628,756,878,1003],AN2=[.72,PI-.72,.2,PI-.2,PI/2],tH=1175,gy=by+R*1.2;
 play(tH+1180,t=>{const h=t-tH;dim(t,'#0c1026',.55,0,tH+800,m);
  {const k=bk(q(t,0,320)),f=1-q(t,1010,130);if(f>0){hal(ax,ay,R*3.6,'#d8e2f4',.4*k*f);rbring(ax,ay+R*1.05,R*2.7*k*f,R*.13,.38,.12);if(t<430)gather(ax,ay,R*4,26,q(t,0,420),K_RB,sd,{tw:2});}}
  const L=[];for(let i=0;i<5;i++){const T1=TS[i],T0=T1-105,a=i/5*TAU+t*.005+t*t*.0000025,s=sin(a),d=R*2.5,k=bk(q(t,40+i*45,260)),pos=tt=>{const b=i/5*TAU+tt*.005+tt*tt*.0000025;return[ax+cos(b)*d,ay-R*.4+sin(b)*d*.36];};if(t<T0){if(k>0)L.push([s,()=>{const p=pos(t);hal(p[0],p[1],R*1.1,hexOf(EL5[i][1]),.5);memo(p[0],p[1],R*.62*k*(1+.16*s),t*.006+i,EL5[i]);}]);}
   else if(t<T1){L.push([9,()=>{const u=ei((t-T0)/105),p=pos(T0),X=lerp(p[0],bx,u),Y=lerp(p[1],by,u);beam(lerp(p[0],X,.3),lerp(p[1],Y,.3),X,Y,R*.6,EL5R[i],{t,tl:.95,sp:.5});memo(X,Y,R*.66,t*.03,EL5[i]);}]);}
   else if(t<T1+420)L.push([10+i,()=>{const y=t-T1,cs=EL5B[i],sg=i%2?-1:1;if(y<60)P.fill(hexOf(EL5[i][2]),.22*(1-y/60));if(y<150)boom(bx,by,R*2.7*(.6+.4*eo5(q(y,0,60))),12,sd+i*9,cs,{lo:.44,ho:q(y,40,110),ro:i*21});
     if(i===0){for(let j=0;j<6;j++)flame(bx+(j-2.5)*R*.8,gy,R*.5,R*(2.2+r1(j)*1.2)*hump(q(y,0,420)),t+j*90,R_FIR,{sd:j,sp:.1});}else if(i===1){splash(bx,gy,R*3,R*3.2,q(y,0,410),sd);}else if(i===2){bits(bx,by,14,y,{sd,sp:R*13,g:R*8,life:410,dr:1.6},(x,Y,r,j,kk)=>spr(LEF,x,Y,{rot:r,sc:R/14*(1-kk*.4)}));}else if(i===3){for(let j=0;j<4;j++){const b=r1(floor(y/50)*5+j)*TAU;bolt(bx,by,bx+cos(b)*R*3.4,by+sin(b)*R*3,1.6*(1-y/420),floor(y/50)*7+j,K_ELC,{br:1});}}else for(let j=0;j<3;j++){const p=q(y,j*60,300);if(p>0&&p<1)ring2(bx,by,R*(1+3*eo(p)),0,R*.12,EL5[4][2],1-p);}
     claw(bx,by,AN2[i],R*7.6,R*.34*(y<50?1.5:1),eo3(q(y,-15,95)),1-q(y,90,200),3,EL5[i],sg*.06);sparks(bx,by,14,y,{sd:sd+i*31,sp:R*16,life:400,g:R*5,w:1.6,ln:60,cols:EL5S[i]});}]);}
  L.sort((a,b)=>a[0]-b[0]);for(const l of L)l[1]();
  if(t>1040&&h<0){const g=q(t,1040,135);focus(bx,by,R*3.2,t*.008,18,sd,WHT,.34*g);for(let i=0;i<5;i++){const a=i/5*TAU+t*.02,d=R*3.4*(1-ei(g));disc(bx+cos(a)*d,by+sin(a)*d,R*.3,EL5[i][1]);disc(bx+cos(a)*d,by+sin(a)*d,R*.15,WHT);}}
  if(h>=0){pop(t,tH,'#ffffff',.8,120);if(h<230)boom(bx,by,R*5*(.6+.4*eo5(q(h,0,100))),18,sd,K_WBM,{lo:.42,ho:q(h,50,170)});rbring(bx,by,R*(1.5+5.6*eo(q(h,0,600))),R*.3*(1-q(h,0,600))+.2,1,q(h,260,320));const a=PI*.72,nx=-sin(a),ny=cos(a),f=1-q(h,330,360);if(f>0){for(let i=0;i<5;i++){const o=(i-2)*R*1.28;claw(bx+nx*o,by+ny*o,a,R*(10.5-1.1*abs(i-2)),R*.72*(h<60?1.4:1),eo3(q(h,-20+i*16,120)),f,1,EL5[i],.08);}}
   const z=h-74;if(z>=0&&z<520){const g=1-q(z,120,400);if(z<90)bloom(bx,by,R*4,'#ffffff',.9*(1-z/90));flare(bx,by,R*5*eo5(q(z,0,120))*g,[K_WCL[1],K_WCL[2],WHT],{w:.08,ro:z*.0006});}
   foam(bx,gy,R*(1.6+2.7*eo(q(h,0,600))),R*1,q(h,0,840),11,R*.72,R_DST,sd);for(let i=0;i<5;i++)sparks(bx,by,thin()?7:12,h,{sd:sd+i*41,sp:R*21,life:780,g:R*5,w:1.9,ln:72,cols:EL5S[i]});for(let i=0;i<10;i++){const p=q(h,60,760),b=i/10*TAU+sd,d=R*(1.4+4.4*eo(p));if(p>0&&p<1)memo(bx+cos(b)*d,by+sin(b)*d*.95,R*.4*(1-p),h*.01+i,EL5[i%5]);}if(h<150)bloom(bx,by,R*5.2,'#ffffff',.95*(1-h/150));}
 },[...TS.map(T=>[T,shk]),[tH,shk],[tH+90,shk],[tH+220,shk],[tH,()=>lift(c.toEl,22,480)]]);
 return wait(2084);};
//# terapagosrush
/* 테라클러스터: 일곱 빛 보석이 하나씩 날아가 결정을 심고 → 결정이 거대한 꽃처럼 피어나 → 눈부시게 부서져요 */
FX.terapagosrush=c=>{const m=mk(c),{ax,ay,bx,by,R,sd,ux,uy}=m,TS=[511,629,809,890,1017],CI=[0,1,2,3,4],tH=1175,gy=by+R*1.25;
 play(tH+1250,t=>{const h=t-tH;dim(t,'#0a1238',.58,0,tH+860,m);stars(t,thin()?8:14,sd,0,WHT,TER[5][2]);
  {const k=q(t,0,330),f=1-ei(q(t,1010,170));if(f>0){hexfl(ax,ay+R*1.15,R*3*eo(k),R*1.05,eo(k),t,{cs:K_TFL,a:.85*f});hal(ax,ay-R*.4,R*3.8,'#6af0f0',.5*k*f);for(let i=0;i<9;i++){const a=(i+.5)/9*TAU,s=sin(a);crys(ax+cos(a)*R*2.3,ay+R*1.15+s*R*.75,R*.34,R*(.9+.8*r1(i+sd))*f,cos(a)*.5,TER[i%7],bk(q(t,40+i*28,260)),i+sd);}if(t<440)gather(ax,ay-R*.5,R*4.2,30,q(t,0,430),TERS.map(a=>a[2]),sd,{tw:2});}}
  // 심어진 결정들 (맞을 때마다 하나씩)
  const grow=(i,y,big)=>{const a=-PI/2+(i-2)*.62,cs=TER[CI[i]],k=bk(q(y,0,130));for(let j=0;j<3;j++){const b=a+(j-1)*.24,ln=[.72,1,.66][j];crys(bx+cos(b)*R*.5,gy-R*.1+sin(b)*R*.25,R*.6*ln,R*3.7*ln*(1+.06*sin(t*.01+i)),b+PI/2,cs,k,i*9+j+sd);}};
  for(let i=0;i<5;i++){const T1=TS[i],T0=T1-115,k=bk(q(t,50+i*50,280)),a=tt=>i/5*TAU+tt*.0046+tt*tt*.000002,p=tt=>[ax+cos(a(tt))*R*2.5,ay-R*.9+sin(a(tt))*R*.95],ci=CI[i];if(t<T0){if(k>0){const z=p(t);hal(z[0],z[1],R*1.2,hexOf(TER[ci][2]),.6);gem(z[0],z[1],R*.72*k,sin(t*.004+i)*.2,.35+.65*abs(cos(t*.005+i)),TER[ci]);}}
   else if(t<T1){const u=ei((t-T0)/115),z=p(T0),X=lerp(z[0],bx,u),Y=lerp(z[1],by,u);beam(lerp(z[0],X,.25),lerp(z[1],Y,.25),X,Y,R*.75,TERR[ci],{t,tl:.95,sp:.5});gem(X,Y,R*.85,t*.03,1,TER[ci]);}
   else if(t<T1+400){const y=t-T1;if(y<60)P.fill(hexOf(TER[ci][3]),.26*(1-y/60));if(y<130)boom(bx,by+R*.2,R*2.6*(.6+.4*eo5(q(y,0,60))),11,sd+i*9,TER[ci],{lo:.5,ro:i*21});bits(bx,by,9,y,{sd:sd+i*17,sp:R*15,g:R*10,life:400,dr:1},(x,Y,r,j,kk)=>chip(x,Y,r,R*.34*(1-kk*.5),TER[ci]));sparks(bx,by,12,y,{sd:sd+i*31,sp:R*17,life:380,g:0,w:1.6,cols:TERS[ci]});}}
  if(t<tH+60)for(const i of[0,4,1,3,2])if(t>=TS[i])grow(i,t-TS[i]);
  if(t>1040&&h<0){const g=q(t,1040,135);focus(bx,by,R*3.2,t*.008,18,sd,WHT,.34*g);hal(bx,by,R*4.6,'#ffffff',.7*g);}
  if(h>=0){pop(t,tH,'#ffffff',.8,120);const brk=430,z=h-brk,N=thin()?10:14;rbring(bx,by,R*(1.6+5.6*eo(q(h,0,620))),R*.32*(1-q(h,0,620))+.2,1,q(h,260,340));
   if(z<0){const g=bk(q(h,0,220));hal(bx,by,R*5.6,'#d8fffc',.8);for(let l=0;l<2;l++)for(let i=0;i<N;i++){const a=(i+(l?.5:0))/N*TAU+.12,ln=(l?.68:1)*(.82+.3*r1(i*3+sd));crys(bx+cos(a)*R*.5,by+sin(a)*R*.5,R*(l?.58:.52),R*4.7*ln,a+PI/2,TER[(i*3+l*2)%7],cl(g*(1.1-.15*r1(i)),0,1.1),i+l*20+sd);}gem(bx,by,R*1.55*g,0,1,TER[5]);const s=q(h,74,300);flare(bx,by,R*4.6*hump(cl(s,0,1)),[TER[5][2],TER[5][3],WHT],{w:.07,ro:h*.0005});if(h>250)for(let i=0;i<6;i++){const a=i*1.05+sd,d=R*(1.4+2.6*r1(i));twk(bx+cos(a)*d,by+sin(a)*d,R*.55*hump(((h*.004+r1(i*7))%1)),WHT,TER[i][3]);}}
   else{if(z<120)P.fill('#ffffff',.75*(1-z/120));if(z<200)boom(bx,by,R*5.4*(.6+.4*eo5(q(z,0,100))),20,sd,K_WBM,{lo:.4,ho:q(z,40,150)});bits(bx,by,thin()?26:46,z,{sd,sp:R*17,g:R*14,life:820,dr:1.1,rx:R*2.6,ry:R*2.6},(x,y,r,i,k)=>{const s=R*(.24+.46*r1(i+sd))*(1-k*.5);if(i%4===0)crys(x,y,s*.7,s*2.6,r,TER[i%7],1,i);else chip(x,y,r,s,TER[i%7]);});for(let i=0;i<7;i++)sparks(bx,by,thin()?5:8,z,{sd:sd+i*41,sp:R*22,life:800,g:R*2,w:1.9,ln:75,cols:TERS[i]});for(let i=0;i<2;i++){const p=q(z,i*110,580);if(p>0&&p<1)rbring(bx,i?gy:by,R*(1.4+5.6*eo(p)),R*.26*(1-p)+.2,i?.36:1,q(p,.4,.6));}if(z<150)bloom(bx,by,R*5.4,'#d8fffc',1-z/150);}}
 },[...TS.map(T=>[T,shk]),[tH,shk],[tH+100,shk],[tH+430,shk],[tH+530,shk]]);
 return wait(2084);};
//# bravebird
/* 브레이브버드: 푸른 불꽃 날개가 활짝 → 화살처럼 접고 급강하 → 부딪치며 날개가 크게 펼쳐지고 깃털이 흩날려요 */
const K_BRV=['#0a1e6a','#1c5ae0','#4aa8ff','#b8e8ff','#ffffff'].map(C),R_BRV=ramp(['','#0a1e6a','#1c4ad8','#3a92ff','#9ae0ff','#fff6c8','#ffffff'],[18,60,108,156,204,236]),K_BRS=['#ffffff','#b8e8ff','#4aa8ff','#ffd86a'].map(C),R_BRF=ramp(['','#0a2a9a','#1c78f0','#5ac8ff','#d0f4ff','#ffffff'],[40,90,140,190,228]);
FX.bravebird=c=>{const m=mk(c),{ax,ay,bx,by,R,sd,ang,ux,uy}=m,tH=590,gy=by+R*1.2;
 /* 접은 날개 화살: 뾰족한 머리와 뒤로 젖힌 날개 */
 const dart=(x,y,s,k,t)=>{const p=(u,v)=>[x+ux*u*s-uy*v*s,y+uy*u*s+ux*v*s],W2=1.5-.5*k;for(let l=0;l<4;l++){const g=1-l*.24,cc=[K_BRV[0],K_BRV[1],K_BRV[2],K_BRV[3]][l],e=l?0:.12;for(const sg of[-1,1])for(let j=0;j<3;j++){const L=(1.9-.45*j)*g+e,wd=(W2-.34*j)*g+e;poly([p(1.5*g-.5*j+e,0),p(-.1-.4*j,sg*wd*.52),p(-L-.3*j-.12*sin(t*.05+j),sg*wd*1.15),p(-.9-.42*j,sg*.14)],cc);}}poly([p(2.1,0),p(.5,.34),p(-.6,0),p(.5,-.34)],K_BRV[3]);poly([p(1.9,0),p(.5,.16),p(-.3,0),p(.5,-.16)],WHT);};
 play(tH+1080,t=>{const h=t-tH;dim(t,'#06123c',.5,0,tH+680,m);
  if(t<300){const k=bk(q(t,0,210)),f=1-q(t,215,85);hal(ax,ay-R*.6,R*4.4,'#4aa8ff',.7*k*f);wring(ax,ay+R*1.1,R*(1+2.4*eo(q(t,0,290))),R*.36*(1-q(t,0,290))+.3,R_BRV,{sy:.36});for(const s of[-1,1])wing(ax,ay-R*.3,R*3.1*k,s,cl(k,0,1)*f,K_BRV,t);for(let i=0;i<5;i++)flame(ax+(i-2)*R*.6,ay+R*1.2,R*.42,R*(1.7-.3*abs(i-2))*k*f,t+i*80,R_BRF,{sd:i,sp:.12});gather(ax,ay,R*4,22,q(t,0,230),K_BRS,sd);}
  if(t>=215&&h<0){const u=(t-215)/(tH-215),e=ei3(u),X=lerp(ax-ux*R*.6,bx-ux*R*1.2,e),Y=lerp(ay-uy*R*.6,by-uy*R*1.2,e),L=R*(1.4+7*e);beam(X-ux*L,Y-uy*L,X,Y,R*1.15,R_BRV,{t,tl:.95,sp:.7,amp:100});for(const s of[-1,1])beam(X-ux*L*.8-uy*s*R*1.5,Y-uy*L*.8+ux*s*R*1.5,X-ux*R*1.4-uy*s*R*1.35,Y-uy*R*1.4+ux*s*R*1.35,R*.36,R_BRV,{t:t+s*70,tl:.95,sp:.7});for(const s of[-1,1])for(let j=0;j<2;j++){const g=((t*.006+j/2)%1),x0=X+ux*R*(3.4-.4*j),y0=Y+uy*R*(3.4-.4*j),bk3=R*(3.6+1.6*j),wd=R*(2.7+1.1*j+.3*g);let p0=null;for(let i=0;i<=8;i++){const v=i/8,p=[x0-ux*bk3*v*v-uy*s*wd*v,y0-uy*bk3*v*v+ux*s*wd*v];if(p0){const w=R*(.2-.07*j)*u*(1-v*.8)+.3;tap(p0[0],p0[1],p[0],p[1],w+.6,w+.5,K_BRV[1]);tap(p0[0],p0[1],p[0],p[1],w*.6,w*.5,K_BRV[3]);}p0=p;}}dart(X,Y,R*1.45,u,t);if(u>.4)focus(bx,by,R*3.2,t*.006,14,sd,K_BRV[3],.3*u);}
  if(h>=0){pop(t,tH,'#e8f6ff',.8,120);const f=q(h,360,380);if(h<240)boom(bx,by,R*5.2*(.6+.4*eo5(q(h,0,100))),18,sd,K_BRV,{lo:.42,ho:q(h,50,170)});for(let i=0;i<9;i++){const a=(i/9)*TAU,g=hump(q(h,0,700));flame(bx+cos(a)*R*2.2,gy+sin(a)*R*.7,R*.55,R*(2.2+1.2*r1(i+sd))*g,t+i*80,R_BRF,{sd:i,sp:.11,amp:1.2});}
   if(f<1){const k=bk(q(h,20,240)),op=cl(k,0,1)*(1-ei(f)*.7);hal(bx,by,R*5.4,'#4aa8ff',.7*(1-f));if(f<.6||floor(t/40)%2)for(const s of[-1,1])wing(bx,by+R*.3-f*R*1.4,R*4.3*k,s,op,K_BRV,t);}
   for(let i=0;i<3;i++){const p=q(h,i*90,560);if(p>0&&p<1)wring(bx,i===1?gy:by,R*(1.4+(5.8-i*.5)*eo(p)),R*(.52-.1*i)*(1-p)+.4,R_BRV,{sy:i===1?.36:1,er:q(p,.35,.65),flow:i*31});}foam(bx,gy,R*(1.6+2.7*eo(q(h,0,600))),R*1,q(h,0,820),12,R*.75,R_DST,sd);bits(bx,by,thin()?12:22,h,{sd,sp:R*15,g:R*4,life:1060,dr:2.2,sway:R*.5},(x,y,r,i,k)=>spr(FEA,x,y,{rot:r,sc:R/14*(1.1+.4*r1(i))*(1-k*.3),er:q(k,.75,.25)}));sparks(bx,by,46,h,{sd,sp:R*22,life:740,g:R*4,w:2,ln:75,cols:K_BRS});if(h<160)bloom(bx,by,R*5.4,'#b8e8ff',1-h/160);}
 },[[tH,shk],[tH+90,shk],[tH+200,shk],[tH,()=>lift(c.toEl,28,480)]]);
 return wait(583);};
//# 칼그림
/* 성검 네 색: [테두리, 어두움, 중간, 밝음, 빛, 손잡이, 장식] */
const K_SW4=[['#0c2a7a','#2f7ce0','#7cc4ff','#e0f4ff','#ffffff','#2a3a6a','#ffd23a'],['#0c4a22','#2aa84a','#8af07a','#ecffd8','#ffffff','#2a4a2a','#ffd23a'],['#6a3400','#e08a1a','#ffd04a','#fff6c8','#ffffff','#5a3a1a','#ff8a5a'],['#5a0a4a','#d83aa0','#ff9ad8','#ffe8f8','#ffffff','#4a1a4a','#ffd23a']].map(a=>a.map(C)),K_SWH=['#14246a','#5a9cf0','#c4e6ff','#ffffff','#ffffff','#a86a10','#ffe27a'].map(C),K_SWT=[[0,2,3],[0,1,3]],R_SW4=[['','#0c2a7a','#1c5ad0','#4a9cff','#a8dcff','#ffffff','#ffffff'],['','#0c4a22','#1f8a3a','#4ad05a','#b8ff9a','#ffffff','#ffffff'],['','#6a3400','#c87010','#ffb02a','#ffe88a','#ffffff','#ffffff'],['','#5a0a4a','#b02a84','#ff6ac0','#ffc0e8','#ffffff','#ffffff']].map(a=>ramp(a,[18,60,108,156,202,236])),K_SWS=['#ffffff','#fff0a0','#ffd23a','#7cc4ff'].map(C),K_PIL=['#e09a1a','#ffd860','#fff4c0','#ffffff'].map(C);
let HSW=null;const holyS=()=>HSW||(HSW=(()=>{const M=new Map(),A=(f,g)=>f.forEach((v,i)=>{if(g[i])M.set(v,C(g[i]));});A(K_GLD,['#14246a','#5a9cf0','#b4dcff','#ffffff','#ffffff']);A(K_ZB,['#7a4a00','#f0a81a','#ffe27a','#fff8d8','#ffffff']);A(K_ZP,['#0c4a22','#2aa84a','#8af07a','#ecffd8','#ffffff']);return reS(zsw(),v=>M.get(v)||v);})());
//# sacredsword
/* 성스러운 칼: 네 빛깔 검이 부채처럼 펼쳐졌다가 → 세 방향에서 번쩍 베고 → 거대한 빛의 검이 내리꽂혀 빛기둥이 솟아요 */
FX.sacredsword=c=>{const m=mk(c),{ax,ay,bx,by,R,sd,ang,ux,uy}=m,TS=[570,725,870],DR=[.62,PI-.62,.06],tH=940,gy=by+R*1.25;
 play(tH+1420,t=>{const h=t-tH;dim(t,'#0a1236',.56,0,tH+920,m);
  if(t<960){const k=q(t,0,320),f=1-q(t,780,160);wring(ax,ay+R*1.1,R*2.7*eo(k),R*.18*f+.2,R_GOL,{sy:.36,flow:t*.05,er:1-f});hal(ax,ay-R*.8,R*4,'#ffd860',.5*k*f);if(t<440)gather(ax,ay-R*.8,R*4.2,26,q(t,0,430),K_SWS,sd,{tw:1.6});}
  // 부채처럼 펼쳐진 네 자루
  for(let i=0;i<4;i++){const T0=(i<3?TS[i]:tH)-(i<3?95:170),k=bk(q(t,50+i*50,300)),fan=(i-1.5)*.46*eo(q(t,140,300)),a=-PI/2+fan+.03*sin(t*.008+i),bx0=ax+cos(a)*R*.5,by0=ay+R*.5+sin(a)*R*.7+sin(t*.007+i)*R*.08;if(t<T0){if(k>0){sword(bx0,by0,a,R*3.5*k,R*.33,K_SW4[i],{hilt:.2});const g=((t*.0016+i*.27)%1);if(g<.3){const v=g/.3;twk(bx0+cos(a)*R*3.3*v,by0+sin(a)*R*3.3*v,R*.42*hump(v),WHT,K_SW4[i][3]);}}}
   else if(i===3&&t<tH){const u=(t-T0)/170;beam(bx0,by0-R*2,bx0+(bx-bx0)*u*.3,lerp(by0-R*3,-R*3,ei(u)),R*.5,R_SW4[3],{t,tl:.9});sword(bx0+(bx-bx0)*u*.3,lerp(by0,-R*3,ei(u)),-PI/2,R*3.5,R*.33,K_SW4[3],{hilt:.2});}}
  // 세 번 베기: 검이 꿰뚫고 지나가요
  for(let i=0;i<3;i++){const T1=TS[i],T0=T1-95,y=t-T1;if(t<T0||y>520)continue;const a=DR[i],c1=cos(a),s1=sin(a),u=cl((t-T0)/240,0,1),d=lerp(-R*8,R*8.6,eio(u)),cs=K_SW4[i];if(y>=-10&&y<470){const k=eo3(q(y,-20,110)),f=1-q(y,150,310);claw(bx,by,a,R*11,R*.58*(y<50?1.5:1),k,f,1,[cs[0],cs[1],cs[2],WHT],i===2?.05:.02);}if(u<1){const X=bx+c1*d,Y=by+s1*d;beam(X-c1*R*5,Y-s1*R*5,X,Y,R*.42,R_SW4[i],{t,tl:.95,sp:.6});sword(X-c1*R*1.2,Y-s1*R*1.2,a,R*4.2,R*.4,cs,{hilt:.18});}if(y>=0){if(y<60)P.fill(hexOf(cs[3]),.3*(1-y/60));if(y<140)star4(bx,by,R*2.6*(1-q(y,40,100))*(.6+.4*eo5(q(y,0,50))),.4+i,[cs[0],cs[1],cs[2],cs[3],WHT]);sparks(bx,by,16,y,{sd:sd+i*31,sp:R*18,life:420,g:R*3,a0:a,aw:2,w:1.7,ln:70,cols:[WHT,cs[3],cs[2],cs[1]]});}}
  if(h>=0)for(let i=0;i<4;i++){const o=[-3.45,-1.95,1.95,3.45][i],k=bk(q(h,90+i*50,200))*(1-ei(q(h,700,300)));if(k>.05)sword(bx+o*R*1.04,gy-abs(o)*R*.12-R*2.7*k+R*.4,PI/2+o*.07,R*2.7*k,R*.3,K_SW4[i],{hilt:.2});}
  // 거대한 빛의 검
  {const fall=q(t,tH-90,90),dn=q(h,640,330);if(fall>0&&dn<1){const L=min(R*6.6,gy-R*.1),Y=h<0?lerp(-R*1,gy+R*.4,ei(fall)):gy+R*.4,g=1-ei(dn);if(h>=0){const w=R*(2.3+.2*sin(t*.04))*(h<90?1.5:1)*(1-ei(q(h,560,300)));if(w>.4)pillar(bx,0,gy,w,K_PIL,t*2.4,{a:.8});}if(g>.15&&(dn<=0||r1(floor(t/36))>dn*.7)){spr(holyS(),bx,Y-L*.5,{rot:PI,sc:L/97,sy:L/97*1.02});if(h<200){const v=q(h,20,170);tap(bx-R*.5,Y-L*(.8-.8*v),bx+R*.5,Y-L*(.8-.8*v)-R*.3,1.6,1.6,WHT);}}}}
  if(h>=0){pop(t,tH,'#fff8d8',.8,120);if(h<240)boom(bx,by+R*.6,R*5*(.6+.4*eo5(q(h,0,100))),18,sd,K_GLB3,{lo:.42,ho:q(h,50,170)});glyph3(bx,gy,R*4.7*eo(q(h,0,260)),t,q(h,820,360));crack(bx,gy,R*4.2,eo3(q(h,0,170)),sd,h>820?K_CRD:[K_CRD[0],K_GLD[2],K_GLD[4]||WHT],{n:9,w:2.1});
   for(let i=0;i<3;i++){const p=q(h,i*110,600);if(p>0&&p<1)wring(bx,gy,R*(1.2+(6-i*.5)*eo(p)),R*(.5-.09*i)*(1-p)+.4,R_GOL,{sy:.36,er:q(p,.35,.65),flow:i*31});}foam(bx,gy,R*(1.6+2.6*eo(q(h,0,600))),R*1,q(h,0,820),11,R*.7,R_DST,sd);for(let i=0;i<(thin()?12:24);i++){const p=((h*.0011+r1(i+sd))%1);if(p*900>h)continue;const x=bx+(r1(i*3+sd)-.5)*R*7,y=gy-p*R*7;star4(x,y,R*(.12+.2*r1(i*5))*min(1,(1-p)*3)*(1-q(h,1000,300)),h*.004+i,K_GLB3);}sparks(bx,by,40,h,{sd,sp:R*20,life:760,g:R*6,w:1.9,ln:72,cols:K_SWS});if(h<170)bloom(bx,by,R*5.6,'#fff0a0',1-h/170);}
 },[...TS.map(T=>[T,shk]),[tH,shk],[tH+90,shk],[tH+220,shk],[tH,()=>lift(c.toEl,24,520)]]);
 return wait(1857);};
//# zaciansword
/* 거수참: 빛 조각이 모여 황금 대검이 되고 → 빙글빙글 돌며 금빛·분홍빛으로 두 번 베고 → 하늘에서 내리꽂혀 빛이 폭발해요 */
let ZSW=null;const K_GLB3=['#7a4a00','#f0a81a','#ffe27a','#fff8d8','#ffffff'].map(C),K_ZB=['#0c2466','#2a6ae0','#6ac4ff','#d0f0ff','#ffffff'].map(C),K_ZP=['#6a0a3a','#e84a94','#ff9ac8','#ffe0f0','#ffffff'].map(C),R_ZP=ramp(['','#6a0a3a','#c82a78','#ff6ab0','#ffc0e0','#ffffff','#ffffff'],[18,60,108,156,202,236]),R_ZG=ramp(['','#7a4a00','#d8860a','#ffc02a','#ffec8a','#ffffff','#ffffff'],[18,60,108,156,202,236]);
/* 대검 (칼끝이 위): 푸른 골이 있는 금빛 날, 날개 모양 코등이, 분홍 보석 */
const zsw=()=>ZSW||(ZSW=bakeSpr(41,97,()=>{const cx=20,P2=(a,c)=>poly(a.map(p=>[cx+p[0],p[1]]),c);const bl2=[[0,1],[5.5,9],[7.5,20],[6,32],[7,46],[8.5,60],[8.5,68],[-8.5,68],[-8.5,60],[-7,46],[-6,32],[-7.5,20],[-5.5,9]];P2(bl2.map(p=>[p[0]+Math.sign(p[0])*1.6,p[1]-(p[1]<5?1.4:0)]),K_GLD[0]);P2(bl2,K_GLD[2]);P2([[0,1],[-5.5,9],[-7.5,20],[-6,32],[-7,46],[-8.5,60],[-8.5,68],[0,68]],K_GLD[3]);P2([[5.5,9],[7.5,20],[6,32],[7,46],[8.5,60],[8.5,68],[5.6,68],[4.6,46],[3.8,32],[5,20],[3.4,12]],K_GLD[1]);P2([[0,9],[3.4,19],[2.8,32],[3.6,48],[4,68],[-4,68],[-3.6,48],[-2.8,32],[-3.4,19]],K_ZB[0]);P2([[0,12],[2.4,20],[1.8,32],[2.6,48],[3,68],[-3,68],[-2.6,48],[-1.8,32],[-2.4,20]],K_ZB[1]);P2([[0,14],[-2.2,20],[-1.7,32],[-2.5,48],[-2.8,68],[-.6,68],[-.6,20]],K_ZB[2]);tap(cx-6.6,20,cx-5.2,31,.6,.6,WHT);tap(cx-5.3,33,cx-7.4,58,.6,.6,WHT);for(const y of[26,38,50])star4(cx,y,2.6,0,K_ZB);
 for(const s of[-1,1]){for(const[q0,cc]of[[[[4,66],[18,55],[19.5,60],[14,71],[7,76]],0],[[[4.6,67],[17,57],[17.6,60],[13,69.6],[7,74]],2],[[[4.6,67],[17,57],[12,64],[6.6,70]],3]])P2(q0.map(p=>[s*p[0],p[1]]),K_GLD[s>0&&cc===3?2:cc]);for(const[q0,cc]of[[[[5,72],[13.5,73],[10,80],[4,79]],0],[[[5.4,73],[12,74],[9.4,78.6],[4.6,78]],s>0?1:2]])P2(q0.map(p=>[s*p[0],p[1]]),K_ZP[cc]);}
 disc(cx,71,6.4,K_GLD[0]);disc(cx,71,5.3,K_GLD[2]);disc(cx,71,3.9,K_ZP[0]);disc(cx,71,3,K_ZP[1]);disc(cx-.8,70.2,1.6,K_ZP[2]);pset(cx-1,69,WHT);P2([[-2.6,76],[2.6,76],[2.6,91],[-2.6,91]],K_ZB[0]);P2([[-1.6,77],[1.6,77],[1.6,90],[-1.6,90]],K_ZB[1]);for(let y=78;y<90;y+=3)tap(cx-1.4,y+1,cx+1.4,y,.6,.6,K_GLD[3]);disc(cx,92.4,3.5,K_GLD[0]);disc(cx,92.4,2.5,K_GLD[3]);pset(cx-1,91,WHT);}));
FX.zaciansword=c=>{const m=mk(c),{ax,ay,bx,by,R,sd,ang,ux,uy}=m,tH=1240,T2=1401-tH,gy=by+R*1.25;
 play(tH+1300,t=>{const h=t-tH,z=h-T2,S1=zsw(),Q=R/14;dim(t,'#0c1444',.58,0,tH+880,m);
  const sw=(x,y,a,sc,o)=>spr(S1,x,y,Object.assign({rot:a+PI/2,sc:sc*Q},o)); /* a = 칼끝이 향하는 쪽 */
  if(t<520){const k=q(t,0,300),g=q(t,120,240),f=1-q(t,440,80);glyph3(ax,ay+R*1.1,R*3.1*eo(k),t,1-f);hal(ax,ay-R*1.4,R*4.4,'#ffe27a',.65*k*f);for(let i=0;i<16;i++){const p=q(t,i*12,270);if(p<=0||p>=1)continue;const a=i*2.4+sd,d=R*(5-1.5*r1(i))*(1-ei(p));rock2(ax+cos(a+p)*d,ay-R*1.6+sin(a+p)*d,R*.32*min(1,p*4),a+p*6,i%3===0?K_ZP:i%3===1?K_ZB:K_GLD);}if(g>0&&t<470){if(t<330)wring(ax,ay-R*1.5,R*(1+3.6*eo(q(t,230,170))),R*.36*(1-q(t,230,170))+.3,R_ZG);sw(ax,ay-R*1.5-R*.3*eo(q(t,330,140)),-PI/2+.02*sin(t*.02),.92*bk(g),{er:1-g});const v=q(t,300,150);if(v>0&&v<1){tap(ax-R*.6,ay+R*1.4-v*R*6,ax+R*.6,ay+R*1-v*R*6,1.6,1.6,WHT);star4(ax,ay-R*4.4,R*1.1*hump(v),v,K_GLB3);}}}
  // 빙글 돌며 날아가 두 번 베기
  if(t>=470&&t<1010){const u=q(t,470,190),e=eio(u),sp=t<660?-PI/2+(t-470)*.026:0,X=lerp(ax,bx-ux*R*1.4,e),Y=lerp(ay-R*1.8,by-uy*R*1.4,e);if(t<660){wring(X,Y,R*3.3,R*.55,R_ZG,{flow:t*.6,er:.35});wring(X,Y,R*2.6,R*.3,R_ZP,{flow:-t*.5,er:.45});sw(X,Y,sp,.86);sparks(X,Y,10,t%90,{sd:floor(t/90)*9,sp:R*13,life:160,g:0,w:1.5,cols:K_SWS});}}
  const arc=(T,a0,sg,rp,cs,cl2)=>{const y=t-T;if(y<-45||y>460)return;const u=q(y,-45,150),a=a0+sg*lerp(-1.35,1.35,eo(u)),f=q(y,130,330);const aa=((a0/TAU*256)%256+256)%256;if(u>0&&f<1)slash(bx-cos(a0)*R*2.4,by-sin(a0)*R*2.4,R*5.4,((aa-sg*61)%256+256)%256,sg*122,R*2.1*(1-f*.75),eo(u),f,rp,{});if(y<150)sw(bx-cos(a0)*R*2.4+cos(a)*R*2.9,by-sin(a0)*R*2.4+sin(a)*R*2.9,a,.84,{er:q(y,90,60)});if(y>=0){if(y<60)P.fill(hexOf(cs[3]),.3*(1-y/60));if(y<150)star4(bx,by,R*3*(1-q(y,50,100))*(.6+.4*eo5(q(y,0,50))),a0,cs);sparks(bx,by,20,y,{sd:sd+T,sp:R*19,life:430,g:R*3,w:1.8,ln:70,cols:[WHT,cs[3],cs[2],cs[1]]});}};
  arc(703,.5,1,R_ZG,K_GLB3);arc(873,PI-.5,-1,R_ZP,K_ZP);
  // 하늘에서 내리꽂기
  {const u=q(t,1010,140),fall=ei(q(t,1150,90)),dn=q(z,150,300);if(u>0&&dn<1){const Y=h<0?lerp(lerp(-R*6,-R*2,eo5(u)),by-R*1.7,fall):by-R*1.7+(h<130?sin(h*.15)*(1-h/130)*2:0);if(h<0){focus(bx,by,R*3.6,t*.006,16,sd,K_GLB3[2],.3*u);ellA(bx,gy,R*(1+1.6*u),R*(.3+.4*u),K_GLB3[0],.4*u);if(fall>0)beam(bx,Y-R*8,bx,Y+R*2,R*1.5,R_ZG,{t,tl:.95,sp:.6});}sw(bx,Y,PI/2,1.22*(h>=0&&h<90?1.12:1),{er:dn});if(h>=0&&z<0)hal(bx,by,R*(4+3*q(h,0,160)),'#ffe27a',.9);}}
  if(h>=0){if(h<90)P.fill('#fff8d8',.45*(1-h/90));if(h<210)boom(bx,gy-R*.2,R*3.8*(.6+.4*eo5(q(h,0,100))),15,sd,K_GLB3,{lo:.44,ho:q(h,50,150)});crack(bx,gy,R*4.6,eo3(q(h,0,170)),sd,z>700?K_CRD:[K_CRD[0],K_GLB3[1],K_GLB3[3]],{n:10,w:2.3});glyph3(bx,gy,R*4.9*eo(q(h,0,240)),t,q(z,640,340));foam(bx,gy,R*(1.6+2.4*eo(q(h,0,560))),R*.95,q(h,0,800),11,R*.7,R_DST,sd);wring(bx,gy,R*(1.2+5*eo(q(h,0,480))),R*.46*(1-q(h,0,480))+.4,R_ZG,{sy:.36,er:q(h,180,300)});sparks(bx,gy-R*.4,24,h,{sd,sp:R*18,life:560,g:R*18,a0:-PI/2,aw:3,w:1.8,cols:K_SWS});
   if(z>=0){if(z<130)P.fill('#ffffff',.8*(1-z/130));const g=1-ei(q(z,360,360));if(g>0)pillar(bx,0,gy,R*2.3*g*(z<80?1.5:1),K_PIL,t*2.6,{a:.96});if(z<250)boom(bx,by,R*5.5*(.6+.4*eo5(q(z,0,110))),20,sd+5,K_GLB3,{lo:.4,ho:q(z,60,180)});for(const a of[.72,PI-.72]){const k=eo3(q(z,-10,120)),f=1-q(z,190,280);claw(bx,by,a,R*11.5,R*.7*(z<60?1.4:1),k,f,1,a<1.5?K_ZC[0]:K_ZC[1],.02);}for(let i=0;i<3;i++){const p=q(z,i*100,600);if(p>0&&p<1)wring(bx,i===1?gy:by,R*(1.4+(6-i*.5)*eo(p)),R*(.5-.09*i)*(1-p)+.4,i===2?R_ZP:R_ZG,{sy:i===1?.36:1,er:q(p,.35,.65),flow:i*31});}bits(bx,by,thin()?14:26,z,{sd,sp:R*14,g:-R*3,life:980,dr:1.7},(x,y,r,i,k)=>i%2?rock2(x,y,R*(.18+.24*r1(i+sd))*(1-k),r,i%4===1?K_ZP:K_GLD):star4(x,y,R*(.3+.34*r1(i))*(1-k),r,i%4?K_ZP:K_GLB3));sparks(bx,by,46,z,{sd:sd+9,sp:R*22,life:800,g:R*4,w:2,ln:75,cols:K_SWS});if(z<170)bloom(bx,by,R*5.8,'#fff0a0',1-z/170);}}
 },[[703,shk],[873,shk],[tH,shk],[tH+90,shk],[1401,shk],[1501,shk],[1620,shk],[1401,()=>lift(c.toEl,26,520)]]);
 return wait(2299);};
const K_ZC=[[K_GLB3[0],K_GLB3[1],K_GLB3[2],WHT],[K_ZP[0],K_ZP[1],K_ZP[2],WHT]];
//# tornadus
/* 폭풍: 회오리 세 개가 휘돌며 몰려가 → 하나로 합쳐 하늘까지 닿는 태풍이 되고 → 번개와 돌이 휘몰아쳐요 */
const R_TOR=ramp(['','#17564e','#2f8f80','#6fc8b4','#c0f0e0','#ffffff'],[16,66,118,170,218]),K_TOR=['#ffffff','#d8fff4','#8adccb','#2f8f80'].map(C),R_TOC=ramp(['#1a3a44','#2c5a64','#4a8088','#7cb0b0','#b4dcd4','#e8fff8']);
FX.tornadus=c=>{const m=mk(c),{ax,ay,bx,by,R,sd,ux,uy}=m,tH=1106,gy=by+R*1.35,ag=ay+R*1.2,nx=-uy,ny=ux;
 play(tH+1380,t=>{const h=t-tH,fr=floor(t/50);dim(t,'#06201e',.56,0,tH+860,m);
  if(t<760){const k=eo(q(t,0,360)),f=1-q(t,560,180);for(let i=0;i<4;i++){const p=((t*.0026+i/4)%1);wring(ax,ag,R*(3.4-2.3*p)*k,R*.24*p*f+.3,R_TOR,{sy:.36,flow:t*.16+i*31,er:.25});}galaxy(ax,ag,R*3*k,t*1.3,.38,{rp:R_TOR,sp:.12,er:1-f});for(let i=0;i<3;i++){const a=t*.007+i*2.1;gale(ax+cos(a)*R*.4,ay+sin(a)*R*.3,R*(2.2+.4*i),a,k*f,R_TOR);}bits(ax,ag,12,t%560,{sd:sd+floor(t/560)*7,sp:R*3,g:-R*12,life:540,rx:R*2.4,ry:R*.6},(x,y,r,i,kk)=>spr(LEF,x,y,{rot:r+t*.01,sc:Q0(R)*(1-kk*.4)}));}
  // 세 회오리
  const L=[];for(let i=0;i<3;i++){const up=bk(q(t,150+i*70,320)),u=q(t,500,tH-500),e=eio(u),s=i-1,o=s*R*(2.6*(1-e)+1.9*sin(u*PI))+(i===1?sin(u*PI*2)*R*1.2:0),x=lerp(ax,bx,e)+nx*o*(u<1?1:0)+(u===0?nx*0:0),Y=lerp(ag,gy,e)+ny*o,k=up*(1-q(h,0,120));if(k>.02&&h<120)L.push([Y,()=>{foam(x,Y,R*1.1*k,R*.36,((t*.0026+i*.3)%1),6,R*.45,R_DST,sd+floor(t*.0026+i*.3)*7+i);twister(x,Y,R*(3.6+.8*u)*k,R*.3,R*(1.25+.3*u)*min(1,k),t*1.3+i*400,R_TOR,{turns:4,gap:.38,sp:.014,sway:.3});}]);}L.sort((a,b)=>a[0]-b[0]);for(const l of L)l[1]();
  if(h>=0){const g=bk(q(h,0,300)),dn=q(h,860,420),H0=gy+R*1;pop(t,tH,'#e8fff8',.6,110);
   {const ck=eo(q(h,40,340))*(1-ei(q(h,980,340))),n=thin()?8:12;if(ck>0)for(let l=0;l<2;l++)for(let i=0;i<n;i++){const a=i/n*TAU+t*.0022*(l?1:-1),d=R*(l?2.7:4.2)*ck;puff(bx+cos(a)*d,R*.5+sin(a)*R*.8+(l?R*.3:0),R*(1.05+.35*r1(i+l*9))*ck,.2,R_TOC,i*5+l*70,{grow:1,dx:t*.01});}}
   for(let i=0;i<3;i++){const p=((h*.0021+i/3)%1);wring(bx,gy,R*(2.2+3.4*p)*g*(1-dn*.4),R*.3*(1-p)*(1-dn)+.3,R_TOR,{sy:.34,flow:t*.2+i*31,er:.2+p*.4});}
   // 태풍 뒤쪽 조각 → 태풍 → 앞쪽 조각
   const deb=fr2=>{const n=thin()?9:18;for(let i=0;i<n;i++){const a=i*2.39+t*(.009+.003*r1(i)),s=sin(a);if((s>0)!==fr2)continue;const v=((h*.0005+r1(i+sd))%1),d=R*lerp(1.7,4.4,v)*g,x=bx+cos(a)*d,y=gy-v*H0*.92+s*d*.26;if(dn>r1(i))continue;const j=i%3;if(j===0)rock(x,y,R*(.2+.22*r1(i*3)),i+sd,t*.01+i,K_RCK);else if(j===1)spr(LEF,x,y,{rot:t*.012+i,sc:Q0(R)*1.1});else{const x2=bx+cos(a-.4)*d,y2=y-(s-sin(a-.4))*d*.26;tap(x,y,x2,y2,R*.1,.4,K_TOR[1]);}}};
   deb(false);twister(bx,gy,H0,R*.7,R*3.7*g,t*1.5,R_TOR,{turns:6,gap:.34,sp:.013,sway:.14,er:dn,pw:1.15});twister(bx,gy,H0*.98,R*.4,R*2*g,t*2.1+300,R_WD2,{turns:5,gap:.55,sp:.016,sway:.14,er:min(1,dn*1.3),pw:1.1});deb(true);
   if(h>120&&h<820&&r1(fr*3)>.45){const s=r1(fr*5)>.5?1:-1;if(r1(fr*7)>.6)P.fill('#d8fff4',.14);bolt(bx+s*R*(1+2*r1(fr)),R*.8,bx+s*R*(2+2.6*r1(fr*9)),gy-R*.4,R*.13,fr*11,K_TBO,{rg:.16,br:2});}
   if(h<230)boom(bx,gy-R*1,R*4.4*(.6+.4*eo5(q(h,0,100))),15,sd,K_TBM,{lo:.46,ho:q(h,40,160)});foam(bx,gy,R*(1.8+2.2*eo(q(h,0,500))),R*1,((h*.0013)%1),13,R*.75,R_DST,sd+floor(h*.0013)*9);for(let i=0;i<4;i++){const a=t*.008+i*PI/2;gale(bx+cos(a)*R*1.4,by+sin(a)*R*1,R*3,a,(1-dn)*min(1,h/200)*.9,R_TOR);}sparks(bx,by,30,h,{sd,sp:R*20,life:700,g:0,w:1.8,ln:75,cols:K_TOR});if(h<150)bloom(bx,by,R*5.2,'#c0f0e0',.9*(1-h/150));}
 },[[500,shk],[tH,shk],[tH+110,shk],[tH+260,shk],[tH+440,shk],[tH+20,()=>lift(c.toEl,44,860)]]);
 return wait(1882);};
const Q0=R=>R/14,K_TBO=['#17564e','#5fe0c0','#d8fff4','#ffffff'].map(C),K_TBM=['#0c3a34','#2f9f8c','#8adccb','#e8fff8','#ffffff'].map(C);
//# 기본그림
/* 기본 기술(속성마다 하나씩)에 쓰는 색과 작은 그림 */
const BK={nrm:['#7a4412','#ffa92a','#ffe08a','#fffbe8','#ffffff'],nsp:['#ffffff','#fff3b8','#ffc94a','#c98a3a'],fsp:['#ffffff','#fff0a0','#ffa62a','#e8481c'],hit:['#7a1408','#ff6a1c','#ffc93a','#fff6cc','#ffffff'],
 clw:['#0c0916','#43346e','#b4a2ec','#ffffff'],bsp:['#ffffff','#c8bcf0','#8a76c4','#3a2c5c'],ssp:['#ffffff','#fff2b0','#ffc94a','#ff8a2a'],fry:['#a02a70','#ff6ab4','#ffb4dc','#ffe8f6','#ffffff'],frs:['#ffffff','#ffe8f6','#ffb4dc','#ff6ab4'],
 psa:['#ffffff','#ffd0ea','#ff76c8','#dd35ae'],psb:['#3d0a56','#dd35ae','#ff8ad0','#ffe0f2','#ffffff'],drs:['#ffffff','#ddd2ff','#a48cff','#6a4af0'],gsp:['#ffffff','#e4d6ff','#a884f4','#5c34b4'],isp:['#ffffff','#d8f6ff','#8ad4ff','#3b86dc'],
 wsp:['#ffffff','#d6f6fb','#8fd6ea','#3f95bf'],esp:['#ffffff','#fff8b0','#ffe64a','#ffb300'],rsp:['#ffffff','#f4e2b0','#d0ac70','#8a6a40'],tsp:['#ffffff','#eab0ff','#b04cf0','#6a1fb0'],gld:['#8a4a00','#ffb020','#ffe45a','#ffffff'],stl:['#26304c','#7f94bf','#d3e0f6','#ffffff'],wnd:['#2f86b8','#8fd6ea','#e2fbff','#ffffff'],grn:['#0c3b22','#38b842','#c8f58a','#ffffff'],bug:['#2a2c08','#8aa010','#f0ea4a','#fff6c0']};
for(const i in BK)BK[i]=BK[i].map(C);
const R_DRE=ramp(['#160a4a','#3a1ea8','#6a4af0','#a48cff','#ddd2ff','#ffffff']),R_DSM=ramp(['#1a1238','#2e2258','#4a3c80','#7468ac','#a89cd4','#d8d0f0']),R_BLK=ramp(['#08060e','#171024','#2c2144','#4a3c6c','#76649c','#a898c8']),R_STE=ramp(['','#26304c','#5c6e96','#a8b8d8','#e8f0fc','#ffffff'],[14,54,104,156,206]),R_CLD=ramp(['#8ab8e0','#b8dcf4','#dcf2fc','#f4fcff','#ffffff']);
/* 깔끔한 칼자국: 가운데 (x,y) · a 방향 · L 길이 · w 굵기 · h0~h1 그어진 구간 · cs 바깥→안 색 · cv 휨 */
function cut(x,y,a,L,w,h0,h1,cs,cv){if(h1-h0<.05)return;const c=cos(a),s=sin(a),n=16;for(let l=0;l<cs.length;l++){const g=1-l/(cs.length+.1),A=[],B=[];for(let i=0;i<=n;i++){const e=i/n,u=h0+(h1-h0)*e,z=u*2-1,k=w*g*pow(max(0,1-z*z),.75)*pow(max(0,sin(PI*min(1,e*.95+.025))),.45)+(l?0:.7),V=(cv||0)*L*(1-z*z),U=z*L*.5;A.push([x+c*U-s*(V+k),y+s*U+c*(V+k)]);B.push([x+c*U-s*(V-k*.55),y+s*U+c*(V-k*.55)]);}poly(A.concat(B.reverse()),cs[l]);}}
/* 잎 한 장: 끝이 뾰족하고 반쪽씩 밝기가 달라요 (어느 각도로 돌려도 또렷해요) */
function leafy(x,y,L,a,cs){const c=cos(a),s=sin(a),T=(u,v)=>[x+c*u-s*v,y+s*u+c*v],n=8,e=(k,o)=>{const A=[];for(let i=0;i<=n;i++){const z=i/n;A.push([(z-.5)*L*(1+o*.12),k*(pow(sin(PI*pow(z,.8)),.85)*L*.27+o)]);}return A;},U=e(-1,.9),D=e(1,.9);poly(U.concat(D.reverse()).map(p=>T(p[0],p[1])),cs[0]);poly(e(-1,0).map(p=>T(p[0],p[1])),cs[2]);poly(e(1,0).map(p=>T(p[0],p[1])),cs[1]);const p=T(-L*.5,0),q0=T(L*.4,0);ln(p[0],p[1],q0[0],q0[1],cs[3]);}
/* 빛벌레: 줄무늬 몸통 + 파닥이는 날개 (a 날아가는 방향 · f 날갯짓) */
function bug(x,y,a,s,f,cs){const c=cos(a),n=sin(a);for(const d of[-1,1])for(const[b,l]of f?[[1.9,4.2],[2.5,3.2]]:[[1.35,4.2],[2,3.4]]){const e=a+d*b;tap(x,y,x+cos(e)*l*s,y+sin(e)*l*s,.8,1.2*s,WHT);}disc(x-c*1.5*s,y-n*1.5*s,2*s+.5,cs[0]);disc(x+c*1.7*s,y+n*1.7*s,1.4*s+.3,cs[0]);disc(x-c*1.5*s,y-n*1.5*s,1.35*s,cs[2]);const p=x-c*1.5*s,q0=y-n*1.5*s;tap(p+n*1.3*s,q0-c*1.3*s,p-n*1.3*s,q0+c*1.3*s,.6,.6,cs[0]);pset(x+c*2*s-n*.8,y+n*2*s+c*.8,cs[3]);pset(x-c*.3*s,y-n*.3*s,WHT);}
/* 발밑에서 솟는 빛기둥: 위로 갈수록 옅어져요 */
function column(x,g,h,w,cs,t,a){if(h<3||w<.8)return;for(let i=max(0,ceil(x-w*1.4)),e=min(W-1,floor(x+w*1.4));i<=e;i++){const d=abs(i-x)/w,n=N8[((t*.09)&127)<<7|((i*3)&127)]/255,m=d+(n-.5)*.32;if(m>1.25)continue;const c=cs[m<.3?3:m<.62?2:m<.95?1:0],al=a*(m<.3?1:m<.62?.92:m<.95?.74:.34),hh=h*(1-.35*d*d)*(.86+.28*n),y1=min(H-1,round(g+w*.34*sqrt(max(0,1-d*d))));for(let y=max(0,ceil(g-hh));y<=y1;y++){const v=(g-y)/hh,s=N16[((y*.8+t*.24)&127)<<7|((i*4)&127)],f=al*(v<0?1:1-v*v)*(s>190?1.12:1);if(f>.04)bl(y*W+i,s>205&&m<.8?cs[3]:c,min(.99,f));}}}
/* 각진 번개 줄기: 좌우로 꺾이며 아래로 갈수록 가늘어져요 */
function zigp(x0,y0,x1,y1,n,am,sd){const p=[],dx=x1-x0,dy=y1-y0,L=hypot(dx,dy)||1,s=r1(sd)>.5?1:-1;for(let i=0;i<=n;i++){const e=i===0||i===n,u=e?i/n:(i+(r1(sd+i*3)-.5)*.55)/n,z=e?0:s*(i&1?1:-1)*am*(.55+.7*r1(sd+i*7));p.push([x0+dx*u-dy/L*z,y0+dy*u+dx/L*z]);}return p;}
function zig(p,w0,w1,cs){const n=p.length-1;for(let l=0;l<cs.length;l++){const A=[],B=[],f=[1,.8,.52,.26][l];for(let i=0;i<=n;i++){const a=p[max(0,i-1)],b=p[i],c=p[min(n,i+1)];let ux=b[0]-a[0],uy=b[1]-a[1],vx=c[0]-b[0],vy=c[1]-b[1];const lu=hypot(ux,uy)||1,lv=hypot(vx,vy)||1;ux/=lu;uy/=lu;vx/=lv;vy/=lv;if(i===0){ux=vx;uy=vy;}if(i===n){vx=ux;vy=uy;}let mx=-(uy+vy),my=ux+vx;const lm=hypot(mx,my)||1;mx/=lm;my/=lm;const k=min(1.9,1/max(.4,mx*-uy+my*ux)),w=(lerp(w0,w1,i/n)*f+(l?0:1))*k;A.push([b[0]+mx*w,b[1]+my*w]);B.push([b[0]-mx*w,b[1]-my*w]);}poly(A.concat(B.reverse()),cs[l]);}}
/* 비치는 독 방울 */
const K_PBB=['#2a0a52','#7a28cc','#b45cf4','#f0c8ff','#ffffff'].map(C);
function pbub(x,y,r,t,sd,cs){cs=cs||K_PBB;if(r<1.6){rect(round(x),round(y),r<1?1:2,r<1?1:2,cs[2]);return;}const rx=r*(1+.07*sin(t*.02+sd)),ry=r*(1-.07*sin(t*.02+sd));ellA(x,y,rx,ry,cs[1],.62);ellA(x+r*.16,y+r*.2,rx*.66,ry*.62,cs[2],.5);const n=ceil(r*6.6);for(let i=0;i<n;i++){const b=i/n*TAU,c=cos(b),s=sin(b),X=round(x+c*(rx+.5)),Y=round(y+s*(ry+.5));if(X>=0&&X<W&&Y>=0&&Y<H)D[Y*W+X]=cs[0];if(r>3&&s>.2&&c>-.2){const X2=round(x+c*(rx-1)),Y2=round(y+s*(ry-1));if(X2>=0&&X2<W&&Y2>=0&&Y2<H)D[Y2*W+X2]=cs[2];}}if(r>2.6){disc(x-r*.36,y-r*.4,max(.8,r*.21),cs[4]);pset(x-r*.05,y-r*.62,cs[3]);}}
/* 작은 네 갈래 별 */
const TWS=mkS(['.....k.....','....kwk....','....kwk....','...kwwwk...','.kkwwwwpkk.','kwwwwwwppsk','.kkwwwppkk.','...kwppk...','....kpk....','....ksk....','.....k.....'],{k:'#b8327e',w:'#ffffff',p:'#ffc4e4',s:'#ff8ac8'});
//# 기본기술
/* 두 번째 속성이 있으면 색을 그쪽으로 살짝 돌려요 (한 번 만든 색은 기억해 둬요) */
const hueTo=(c,m,am)=>{const hsl=v=>{const r=(v&255)/255,g=(v>>>8&255)/255,b=(v>>>16&255)/255,M=max(r,g,b),n=min(r,g,b),l=(M+n)/2,d=M-n;let h=0,s=0;if(d>0){s=l>.5?d/(2-M-n):d/(M+n);h=M===r?(g-b)/d+(g<b?6:0):M===g?(b-r)/d+2:(r-g)/d+4;}return[h*60,s,l];},A=hsl(c),B=hsl(m);let d=B[0]-A[0];if(d>180)d-=360;if(d<-180)d+=360;const h=((A[0]+(B[1]<.12?0:cl(d,-am,am)))%360+360)%360/360,s=A[1],l=A[2],Q=l<.5?l*(1+s):l+s-l*s,p=2*l-Q,f=t=>{t=(t+1)%1;return round((t<1/6?p+(Q-p)*6*t:t<.5?Q:t<2/3?p+(Q-p)*(2/3-t)*6:p)*255);};return(0xff000000|f(h-1/3)<<16|f(h)<<8|f(h+1/3))>>>0;};
const RX=new Map(),re=(k,v)=>{if(!k||!k.mx)return v;let m=RX.get(v);if(!m)RX.set(v,m=new Map());let r=m.get(k.mx);if(!r){const M=C(k.mx),f=c=>c?hueTo(c,M,24):0;r=v.d?reS(v,f):v.map(f);m.set(k.mx,r);}return r;};
/* 기본 기술 한 번에 쓰는 값: U 상대 크기(칸) · z 세기에 따른 크기 · mx 두 번째 속성 불똥 색 */
const mkB=(k,pw,cb)=>{const S=F.S(),big=pw>=1,rd=typeof CLASS_RAID!=='undefined'&&CLASS_RAID.isActive&&CLASS_RAID.isActive();return{k,S,K:F.K(),big,cb:!!cb,z:(big?min(1.42,.84+.22*pw)*(cb?1.08:1):.64)*(rd?.8:1),sd:Math.random()*900|0,mx:k.mx?[WHT,mixC(C(k.mx),WHT,.45),C(k.mx)]:null,R:v=>re(k,v)};};
/* 불똥: 두 번째 속성이 있으면 셋 중 하나는 그 색이에요 */
const sp2=(o,x,y,n,t,e)=>{const m=o.mx?ceil(n*.36):0;sparks(x,y,n-m,t,e);if(m)sparks(x,y,m,t,Object.assign({},e,{cols:o.mx,sd:(e.sd||0)+311,w:(e.w||1)*1.15}));};
const BSH={
 /* 불꽃 발사: 꼬리를 길게 끄는 불덩이 */
 fire(o,t){const k=t/o.T;if(k>=1)return;const{U,z,at,sd}=o,R=o.R(R_FIR),p=at(k),b=at(k-.34),r=U*.5*z*(.55+.45*min(1,k*4));hal(p[0],p[1],r*4.2,'#ff5a1c',.55);
  for(let i=0;i<10;i++){const u=k-.03-.045*i,g=at(u);if(u<0)continue;const j=(r1(sd+i*3+floor(t/60))-.5)*r*(2.6-i*.1),c=BK.fsp[min(3,1+(i>>2))];tap(g[0]-o.uy*j,g[1]+o.ux*j,g[0]-o.uy*j-o.ux*3,g[1]+o.ux*j-o.uy*3,i<4?1:.6,.3,c);}
  beam(b[0],b[1],p[0],p[1],r*.92,R,{t,sp:.34,amp:122,fu:1,fv:2.2,tl:.96,hd:.42,rd:1.1});ball(p[0],p[1],r*.86,R,{spin:t*.4,tw:3,flow:t*.3,amp:52,fr:.2,ga:78});bloom(p[0],p[1],r*1.9,'#ffc53a',.4);},
 /* 물대포: 물줄기 두 가닥이 감기며 창처럼 뻗어 상대를 밀어붙여요 */
 water(o,t){const{T,U,z,at,sd}=o,k=min(1,t/T),e=k*k*.35+k*.65,tl=q(t,T+40,190),R=o.R(R_WAT);if(tl>=1)return;const X=v=>lerp(o.ax,o.bx,v),Y=v=>lerp(o.ay,o.by,v),w=U*.36*z*(1-tl*.35)*(.7+.3*min(1,k*4)),b=max(tl,e-.78);hal(X(e),Y(e),w*5,'#2487f0',.42);if(e-b<.03)return;
  const F=i=>v=>{const a=(v*o.L)/(w*2.1)-t*.024+i*PI,d=w*(1.15+.3*(v-b)/(e-b))*sin(a);return[X(v)-o.uy*d,Y(v)+o.ux*d,cos(a)];},sd2=sin((e*o.L)/(w*2.1)-t*.024+PI/2)>0?0:1;strm(F(1-sd2),b,e*.985,w*.36,[K_SEA[1],K_SEA[2]],18);
  beam(X(b),Y(b),X(e),Y(e),w*1.02,R,{t,sp:.42,amp:92,fu:.6,fv:2.4,tl:.75,hd:.45,rd:.9});strm(F(sd2),b,e,w*.3,[K_SEA[2],WHT],18);
  for(let i=0;i<9;i++){const v=((t*.0052+r1(i+sd))%1),u=e-v*.42;if(u<b)continue;const j=(i&1?1:-1)*w*(1+2.1*v*(.5+.5*r1(i*3+sd))),x=X(u)-o.uy*j,y=Y(u)+o.ux*j,l=w*(1.1-v*.7);tap(x,y,x-o.ux*l-o.uy*j*.18,y-o.uy*l+o.ux*j*.18,U*.05+.4,.3,K_WSP2[i%3]);}
  if(t<150)wring(o.ax,o.ay,U*(.2+.5*q(t,0,150)),1.4,R,{er:q(t,60,90),wb:.4});if(k>=1)foam(o.bx,o.by,w*2,w*1.7,q(t,T,230),8,w*.9,R_FOM,sd);},
 /* 나뭇잎 날리기: 칼날 같은 잎이 줄지어 날아가요 */
 leaf(o,t){const{T,U,z,sd,big}=o,n=big?6:3,sp=(T-290)/max(1,n-1),K=o.R(K_GRN),g=o.R(K_GSP);for(let i=0;i<n;i++){const k=(t-i*sp)/290;if(k<=0||k>=1)continue;const at=path(o,(i-(n-1)/2)*U*.5*(i&1?1.25:.8)*(i&1?1:-1)*(n>3?1:1.4)),p=at(k),b=at(k-.03),a=k<.05?o.ang:atan2(p[1]-b[1],p[0]-b[0]),L=U*z*(.66+.16*r1(sd+i));
   for(let l=0;l<3;l++){const w=[2,1.2,.6][l]*o.K;let m=at(max(0,k-.2));for(let j=1;j<=5;j++){const q0=at(max(0,k-.2+j*.036));tap(m[0],m[1],q0[0],q0[1],w*(j-1)/5+.3,w*j/5+.3,g[3-l]);m=q0;}}leafy(p[0],p[1],L,a+sin(t*.03+i*2)*.5,K);}},
 /* 얼음 화살: 서리를 흘리며 꽂히는 얼음 창 */
 ice(o,t){const{T,U,z,sd,big}=o,n=big?3:2,sp=(T-300)/(n-1),K=o.R(K_ICE),an=atan2(o.ux,-o.uy);for(let i=0;i<n;i++){const k=(t-i*sp)/300;if(k<=0||k>=1)continue;const at=path(o,(i-(n-1)/2)*U*.85),p=at(k),b=at(k-.04),h=U*.98*z*(i===1||n<3?1.12:.9),a2=k<.05?an:atan2(p[0]-b[0],-(p[1]-b[1])),dx=sin(a2),dy=-cos(a2);hal(p[0],p[1],U*.9*z,'#8ad4ff',.4);
   for(let j=0;j<5;j++){const v=(j-2)*U*.09,l=U*(.5+.7*r1(sd+i*7+j+floor(t/50)));tap(p[0]-dx*h*.45-dy*v,p[1]-dy*h*.45+dx*v,p[0]-dx*(h*.45+l)-dy*v*1.5,p[1]-dy*(h*.45+l)+dx*v*1.5,1.1,.3,BK.isp[j%3]);}
   crys(p[0]-dx*h*.5,p[1]-dy*h*.5,U*.15*z+.6,h,a2,K,1,sd+i);crys(p[0]-dx*h*.42-dy*U*.12,p[1]-dy*h*.42+dx*U*.12,U*.07*z+.5,h*.5,a2+.3,K,1,sd+i+5);
   for(let j=1;j<4;j++){const u=k-j*.09;if(u<0)continue;const g=at(u),y=(r1(sd+i*5+j)-.5)*U*.5;flk(g[0]-dy*y,g[1]+dx*y+j,j===1&&o.big?1:0,1-j*.22);}}},
 /* 독 거품: 비치는 독 방울들이 뽀글뽀글 */
 bubble(o,t){const{T,U,z,sd,big}=o,n=big?7:4,sp=(T-310)/(n-1),K=o.R(K_PBB);for(let i=0;i<n;i++){const k=(t-i*sp)/310;if(k<=0||k>=1)continue;const f=path(o,(i%2?1:-1)*U*(.35+.55*r1(sd+i)),i+1),p=f(k),r=U*z*(.2+.17*r1(sd+i*3))*(.45+.55*min(1,k*4));for(let j=1;j<4;j++){const g=f(k-j*.055),b=(r1(sd+i*5+j)-.5)*r*2;pbub(g[0]-o.uy*b,g[1]+o.ux*b,r*(.42-.1*j),t,i+j,K);}hal(p[0],p[1],r*2.2,'#9034d8',.35);pbub(p[0],p[1],r,t,i,K);}},
 /* 바람 가르기: 두툼한 초승달 바람 칼날 (뒤로 잔상이 따라가요) */
 wind(o,t){const{T,U,z,sd,big}=o,n=big?3:2,sp=(T-280)/(n-1),K=o.R(BK.wnd);for(let i=n-1;i>=0;i--){const k=(t-i*sp)/280;if(k<=0||k>=1)continue;const at=path(o,(i-(n-1)/2)*U*1.1),L=U*z*(1.5+.7*k)*(i===1&&n>2?1.15:.95);for(let j=2;j>=0;j--){const u=k-j*.055;if(u<=0)continue;const p=at(u),b=at(u-.05),a=u<.06?o.ang:atan2(p[1]-b[1],p[0]-b[0]);cut(p[0],p[1],a-PI/2,L*(1-j*.14),U*z*(.3-j*.09),0,1,j?[K[1+(j&1?0:0)],K[2]]:K,.2);}}},
 /* 염력 파동: 휘어진 고리가 겹겹이 밀려가요 */
 psy(o,t){const{T,U,z,sd,big}=o,n=big?5:3,R=o.R(R_PSY),v=abs(o.uy),at=o.at;for(let i=n-1;i>=0;i--){const k=t/T*1.22-i*.075;if(k<=0||k>=1)continue;const p=at(k),r=U*z*(.3+.62*k)*(1-i*.08);wring(p[0],p[1],r,U*.1*z+.5,R,{sy:1-.5*v,wb:.25,flow:t*.05+i*20,er:q(k,.86,.14)*.8});}
  const k=t/T*1.22;if(k<1){const p=at(k),r=U*.3*z*(1+.12*sin(t*.05));hal(p[0],p[1],r*4,'#ff76c8',.5);ball(p[0],p[1],r,R,{spin:t*.5,tw:7,amp:90,ga:30});bloom(p[0],p[1],r*1.8,'#ffc4e6',.4);}gather(at(min(1,k))[0],at(min(1,k))[1],U*.9,8,(t%240)/240,BK.psa,sd);},
 /* 벌레 떼: 윙윙거리는 빛벌레 무리가 몰려가 달라붙어요 */
 swarm(o,t){const{T,U,z,sd,big}=o,n=big?10:5,f=floor(t/42)&1,c=o.R(BK.bug);for(let i=0;i<n;i++){const st=r1(sd+i*3)*T*.36,k=(t-st)/(T*.62);if(k<=0)continue;const off=(r1(sd+i*5)-.5)*U*3.6,w=5+4*r1(sd+i),pt=u=>{const v=cl(u,0,1),e=v*v*.4+v*.6,b=sin(v*PI)*off+sin(v*w+i)*U*.34*(1-v*.5);let x=o.ax+o.dx*e-o.uy*b,y=o.ay+o.dy*e+o.ux*b;if(u>1){const s=(u-1)*5+i;x+=cos(s)*U*1*min(1,(u-1)*4);y+=sin(s)*U*.7*min(1,(u-1)*4);}return[x,y];},p=pt(k),b=pt(k-.03);hal(p[0],p[1],U*.6,'#e8f04a',.5);
   for(let j=1;j<=5;j++){if(k-j*.03<0)break;const a=pt(k-j*.03);rect(a[0],a[1],j<3?2:1,j<3?2:1,c[j<3?2:1]);}bug(p[0],p[1],atan2(p[1]-b[1],p[0]-b[0]),o.K*(big?1:.8),(f+i)&1,c);}},
 /* 그림자 공: 도깨비불을 두른 검은 공 */
 shadow(o,t){const k=t/o.T;if(k>=1)return;const{U,z,at,sd,big}=o,p=at(k),b=at(k-(big?.3:.17)),r=U*.46*z*(.5+.5*min(1,k*4)),R=o.R(R_GST);hal(p[0],p[1],r*3.6,'#5c34b4',.6);beam(b[0],b[1],p[0],p[1],r*1.05,R,{t,sp:.26,amp:120,fu:1,fv:2,tl:0,rd:.6,wf:s=>pow(max(0,s),.75)});
  for(let i=0;i<3;i++){const a=t*.012+i*TAU/3;if(sin(a)<0)wisp(p[0]+cos(a)*r*1.55,p[1]+sin(a)*r*.7,r*.36,t,sd+i,R);}ball(p[0],p[1],r*1.12,o.R(R_DRK),{spin:-t*.4,tw:4,flow:-t*.12,amp:110,fr:.2,ga:-22});wring(p[0],p[1],r*1.05,1.5,R,{wb:.5,flow:t*.1});for(let i=0;i<3;i++){const a=t*.012+i*TAU/3;if(sin(a)>=0)wisp(p[0]+cos(a)*r*1.55,p[1]+sin(a)*r*.7,r*.36,t,sd+i,R);}},
 /* 용의 숨결: 입에서 뿜어 점점 굵어지는 보랏빛 숨결 */
 dragon(o,t){const{T,U,z,sd}=o,k=min(1,t/T),e=k*k*.4+k*.6,tl=ei(q(t,T-30,150)),R=o.R(R_DRB);if(tl>=1)return;const X=v=>lerp(o.ax,o.bx,v),Y=v=>lerp(o.ay,o.by,v),w=U*.56*z*(.42+.58*min(1,k*2.2))*(1-tl*.5),l=(e-tl)*o.L;hal(X(e),Y(e),w*3.6,'#6a4af0',.55);
  if(l<w*1.7)ball(X(e),Y(e),w*.95,R,{spin:t*.5,tw:4,flow:t*.3,amp:80,fr:.24,ga:40});else{beam(X(tl),Y(tl),X(e),Y(e),w,R,{t,sp:.4,amp:112,fu:.8,fv:1.8,tl:.14,hd:.3,rd:.95,tw:.6,wf:s=>(.24+.76*s)*(1+.1*sin(s*14-t*.04))});for(let i=0;i<2;i++){let l=null;for(let j=0;j<=22;j++){const v=tl+(e-tl)*j/22,a=v*17-t*.03+i*PI,c=cos(a),b=w*(.3+.95*(v-tl)/(1-tl))*sin(a),m=[X(v)-o.uy*b,Y(v)+o.ux*b];if(l&&c>-.1){tap(l[0],l[1],m[0],m[1],1.5,1.5,BK.drs[2]);tap(l[0],l[1],m[0],m[1],.7,.7,WHT);}l=m;}}}
  if(o.mx)sparks(X(e),Y(e),6,t%200,{sd:sd+floor(t/200)*9,sp:U*6,life:240,g:0,cols:o.mx});bloom(X(e),Y(e),w*1.8,'#a48cff',.4);},
 /* 반짝반짝 빛: 별과 하트가 줄지어 날아가요 */
 fairy(o,t){const{T,U,z,sd,big}=o,n=big?6:3,sp=(T-300)/(n-1),K=o.R(BK.fry);for(let i=0;i<n;i++){const k=(t-i*sp)/300;if(k<=0||k>=1)continue;const at=path(o,(i-(n-1)/2)*U*.55,i+1),p=at(k),r=U*z*(.26+.1*r1(sd+i));for(let j=1;j<4;j++){const g=at(k-j*.07);twk(g[0],g[1]+j,3-j,BK.frs[0],BK.frs[2]);}hal(p[0],p[1],r*2.4,'#ff8ac8',.45);if(i%2)heart(p[0],p[1],r,sin(t*.01+i)*.35,K);else spr(TWS,round(p[0])+.5,round(p[1])+.5,{sc:max(.7,r*2.5/11)*(1+.12*sin(t*.03+i))});}}
};
const path=(o,off,wb)=>k=>{k=cl(k,0,1);const e=k*k*.5+k*.5,b=sin(k*PI)*off+(wb?sin(k*9+wb*2)*o.U*.1:0);return[o.ax+o.dx*e-o.uy*b,o.ay+o.dy*e+o.ux*b];};
/* 맞는 순간: 속성마다 다른 마무리. x,y 상대 가운데 · g 발밑 · up 치는 방향(-1 위로) */
const BBU={
 star:[540,(o,t)=>{const{x,y,U,z,sd,big}=o,R=U*z,K=BK.nrm;dust(x,o.g+U*.1,R*1.15,q(t,30,470),big?6:4,sd);if(t<230)boom(x,y,R*2.05*(.5+.5*eo3(q(t,0,120))),8,sd,K,{lo:.44,ho:q(t,90,130),st:[1,.86,.72,.55,.3]});if(t<190)for(let i=0;i<8;i++){const a=(i+.5)/8*TAU,k=t/190,d=R*(1.55+1.2*eo(k));tap(x+cos(a)*d,y+sin(a)*d,x+cos(a)*(d+R*.8*(1-k)),y+sin(a)*(d+R*.8*(1-k)),.9,.3,K[3]);}
  bits(x,y,big?5:2,t-60,{sd,sp:U*12*z,g:U*17,life:480,dr:1.8,rx:R*.5,ry:R*.4},(X,Y,r,i,k)=>spr(ST3,round(X)+.5,round(Y)+.5,{sc:o.K,er:q(k,.75,.25)}));sp2(o,x,y,big?10:5,t,{sd,sp:U*11*z,life:380,g:U*10,cols:BK.nsp,w:1.3});}],
 fire:[680,(o,t)=>{const{x,y,U,z,sd,big}=o,R=U*1.12*z,k=t/680,E=o.R(R_EXP),f=o.R(R_FIR);hal(x,y,R*3,'#ff5a1c',.5*(1-k));blast(x,y-R*.12,R,cl(k*1.12+.03,0,1),sd,E,big?R_SMK:null);const n=big?6:3,fk=1-q(t,150,430);if(fk>0)for(let i=0;i<n;i++){const u=n>1?i/(n-1)*2-1:0;flame(x+u*R*1.05,o.g+R*.1-abs(u)*R*.12,R*.27,R*(1.25-.5*abs(u)+.3*r1(sd+i))*fk*min(1,t/70),t,f,{sd:i+sd,lean:u*.25,amp:1.2});}
  sp2(o,x,y,big?18:8,t,{sd,sp:U*10*z,life:620,g:-U*3,dr:3,cols:BK.fsp,w:1.2});if(t<200)bloom(x,y,R*1.6,'#ffd27a',.5*(1-t/200));}],
 water:[640,(o,t)=>{const{x,y,U,z,sd,big}=o,R=U*z,k=t/600;ripl(x,o.g+U*.1,R*2.1,q(t,60,560),big?3:2);splash(x,o.g+U*.15,R*1.45,R*3.7,cl(k,.01,1),sd);R0=U*z*.95;drops(x,y,big?11:6,t,{sd,life:640});if(big&&t<560)splash(x,o.g+U*.35,R*2,R*1.5,cl(q(t,40,520),.01,.99),sd+40,{cols:K_WFR});if(o.mx)sparks(x,y,7,t,{sd,sp:U*9,life:420,g:U*8,cols:o.mx,w:1.3});if(t<120)bloom(x,y,R*1.5,'#aef0ff',.4*(1-t/120));}],
 leaf:[620,(o,t)=>{const{x,y,U,z,sd,big}=o,R=U*z,K=o.R(BK.grn),L=o.R(K_GRN),n=big?3:2;for(let i=0;i<n;i++){const s=t-i*60;if(s<0||s>250)continue;cut(x,y,[-.7,.75,-PI/2+.12][i],R*3.6,R*.3,ei(q(s,90,150)),eo(q(s,0,80)),K,[.07,-.07,.04][i]);}bits(x,y,big?11:5,t,{sd,sp:U*9*z,g:U*4,life:620,dr:2.2,sway:U*.5},(X,Y,r,i,k)=>leafy(X,Y,U*z*(.5+.22*r1(sd+i))*(1-.7*q(k,.6,.4)),r,L));sp2(o,x,y,big?10:5,t,{sd,sp:U*10*z,life:360,g:0,cols:o.R(K_GSP),w:1.1});if(t<130)bloom(x,y,R*1.6,'#c8ff8a',.35*(1-t/130));}],
 bolt:[460,(o,t)=>{const{x,y,U,z,sd,big}=o,R=U*z,fr=floor(t/50),K=o.R(K_ELB);if(t<150)boom(x,y,R*(1.1+.75*eo(t/150)),11,sd+fr,K,{lo:.34,ho:q(t,50,100)});if(t<330){const n=big?6:4;for(let i=0;i<n;i++){const a=(i+r1(fr*3+i))/n*TAU,d=R*(1.2+.8*r1(fr+i*3));zap(x+cos(a)*R*.35,y+sin(a)*R*.35,x+cos(a)*d,y+sin(a)*d*.9,1.7*(1-t/400),fr*7+i,{cs:o.R(K_ELC),br:1});}}crawl(x,o.g,R*1.7,t,big?5:3,o.R(K_ELC),1-q(t,260,200));sp2(o,x,y,big?14:7,t,{sd,sp:U*12*z,life:420,g:U*14,cols:BK.esp,w:1.2});if(t<160)bloom(x,y,R*2,'#ffe64a',.5*(1-t/160));}],
 ice:[720,(o,t)=>{const{x,U,z,sd,big}=o,y=o.y,R=U*z,K=o.R(K_ICE),n=big?7:3,g=eo5(q(t,0,130)),br=330;hal(x,y,R*2.2,'#8ad4ff',.45*(1-q(t,300,300)));if(t<br){for(let i=0;i<n;i++){const j=(i%2?-1:1)*ceil(i/2),u=n>1?j/((n-1)/2):0,h=R*(2.35-1.05*abs(u))*(.92+.16*r1(sd+i));if(i===0)continue;crys(x+u*R*.62,o.g+U*.12,R*.23,h,u*.78,K,g,sd+i);}crys(x,o.g+U*.2,R*.3,R*1.5,0,K,g,sd);for(let i=0;i<4;i++)if((floor(t/60)+i)%3===0)twk(x+(r1(sd+i)-.5)*R*2.2,y+(r1(sd+i*3)-.5)*R*1.6,3,WHT,BK.isp[2]);}
  wring(x,o.g+U*.1,R*(1+1.1*eo(q(t,0,320))),R*.13,o.R(R_ICE),{sy:.36,er:q(t,120,220),wb:.4});if(t>=br-10)bits(x,y+R*.2,big?15:7,t-br+10,{sd,sp:U*17*z,g:U*24,life:430,dr:2.4,rx:R*.9,ry:R*.8},(X,Y,r,i,k)=>chip(X,Y,r,(1.3+2.1*r1(sd+i))*o.K*(1-k*.6),K));if(t>=br&&t<br+110)flare(x,y+R*.2,R*1.7*(1-(t-br)/110),[K[2],K[3],WHT],{w:.09});for(let i=0;i<(big?6:3);i++){const u=q(t,40+i*25,520),a=(i+.6*r1(sd+i*7))/(big?6:3)*TAU;if(u>0&&u<1)flk(x+cos(a)*R*(1.3+.7*u),y+sin(a)*R*(1+.4*u)+u*R*.5,i%2,1-ei(u));}sp2(o,x,y,big?9:5,t,{sd,sp:U*9*z,life:340,g:0,cols:BK.isp,w:1.1});}],
 fist:[540,(o,t)=>{const{x,y,U,z,sd,big,up}=o,R=U*z;dust(x,o.g+U*.1,R*1.15,q(t,40,480),big?6:4,sd);if(t<260)boom(x,y,R*2.15*(.45+.55*eo3(q(t,30,120))),10,sd,[C('#a8440c'),C('#ffc93a'),C('#fff6b8'),WHT],{lo:.44,ho:q(t,150,110),st:[1,.87,.66,.42]});if(t>30&&t<220)for(let i=0;i<10;i++){const a=(i+.5)/10*TAU,k=(t-30)/190,d=R*(1.7+1.2*eo(k));tap(x+cos(a)*d,y+sin(a)*d,x+cos(a)*(d+R*.8*(1-k)),y+sin(a)*(d+R*.8*(1-k)),1,.3,BK.fsp[i&1]);}
  const s=U*z*1.7/20*(t<60?1.8-.8*q(t,0,60):1),sh=t>=60&&t<170?(floor(t/28)&1?1:-1):0,py=y-up*R*(t<60?.7*(1-q(t,0,60)):0)+up*R*.1;if(t<330)spr(FIST,x+sh,py-(t>230?-up*0:0),{sc:s,rot:up>0?PI:0,er:q(t,220,110)});sp2(o,x,y,big?16:8,t-30,{sd,sp:U*12*z,life:420,g:U*9,cols:BK.fsp,w:1.4});if(t<150)bloom(x,y,R*1.7,'#ffc93a',.45*(1-t/150));}],
 bubble:[700,(o,t)=>{const{x,y,U,z,sd,big}=o,R=U*z,K=o.R(K_PBB),n=big?8:5;hal(x,y,R*2.4,'#7420b8',.45*(1-t/700));pool(x,o.g+U*.16,R*1.6,R*.32,eo(q(t,0,150)),t,sd,q(t,430,270));for(let i=0;i<n;i++){const s=t-i*36,u=s/250;if(u<=0||u>=1)continue;const a=i*2.4+r1(sd+i),d=R*(.3+.95*(i%3)/2),X=x+cos(a)*d,Y=y+sin(a)*d*.75;if(u<.62)pbub(X,Y,R*(.18+(.3+.2*r1(sd+i))*u),t,i,K);else for(let j=0;j<8;j++){const b=j/8*TAU+i,v=(u-.62)/.38,e=R*(.36+.35*v);tap(X+cos(b)*e,Y+sin(b)*e,X+cos(b)*(e+R*.16*(1-v)),Y+sin(b)*(e+R*.16*(1-v)),1,.5,K[j&1?3:2]);}}
  for(let i=0;i<(big?5:3);i++){const u=q(t,240+i*48,330);if(u<=0||u>=1)continue;const X=x+((i+.5)/(big?5:3)-.5)*R*2.6+sin(t*.012+i)*U*.1,Y=o.g-u*R*(1.2+.8*r1(sd+i));if(u<.86)pbub(X,Y,R*(.14+.12*r1(sd+i*7))*min(1,u*5),t,i,K);else for(let j=0;j<4;j++)pset(X+cos(j*PI/2+.8)*3,Y+sin(j*PI/2+.8)*3,K[3]);}
  sp2(o,x,y,big?14:7,t,{sd,sp:U*11*z,life:460,g:U*17,cols:BK.tsp,w:1.6});if(t<120)bloom(x,y,R*1.4,'#c86aff',.35*(1-t/120));}],
 quake:[600,(o,t)=>{const{x,y,U,z,sd,big}=o,R=U*z;if(t<440)crack(x,o.g+U*.1,R*2.1*(1-.5*ei(q(t,300,140))),eo(q(t,0,120)),sd,t<300?K_CRG.slice(0,3):K_CRD,{n:8,sy:.32,w:1.9*(1-.6*q(t,300,140))});dust(x,o.g+U*.2,R*1.6,q(t,20,540),big?7:4,sd);if(t<130)boom(x,o.g-U*.3,R*1.6*(.6+.4*eo(t/130)),9,sd,K_BM0,{lo:.42,ho:q(t,50,80)});bits(x,o.g-U*.2,big?11:5,t,{sd,sp:U*16*z,g:U*44,life:600,dr:.8,a0:-PI/2,aw:1.9,rx:R*.8},(X,Y,r,i)=>rock(X,Y,U*(.13+.17*r1(sd+i))*z,i,r,K_SLB));sp2(o,x,o.g,big?9:5,t,{sd,sp:U*11*z,life:380,g:U*18,a0:-PI/2,aw:2.6,cols:BK.rsp,w:1.3});}],
 wind:[560,(o,t)=>{const{x,y,U,z,sd,big}=o,R=U*z,K=o.R(BK.wnd),n=big?3:2;for(let i=0;i<3;i++){const u=eo(q(t,90,430)),a=((t*.55+i*85)|0)&255;if(t>90)slash(x,y,R*(1.1+1.3*u),a,-70,R*.24*(1-u*.6),1,.05,o.R(R_WD2),{er:q(t,330,200),sy:.62});}for(let i=0;i<n;i++){const s=t-i*70;if(s<0||s>230)continue;cut(x,y+(i===2?R*.1:0),[-.85,.8,-.08][i]+(i&1?PI:0),R*(4-.2*i),R*.4,ei(q(s,80,140)),eo(q(s,0,80)),K,[.1,-.1,.1][i]);}
  bits(x,y,big?4:2,t-150,{sd,sp:U*8*z,g:U*4,life:400,dr:2.4,sway:U*.7,rx:R*1.2,ry:R*.9},(X,Y,r,i,k)=>spr(FEA,X,Y,{rot:round(r/(PI/4))*(PI/4),sc:o.K*.85,er:q(k,.7,.3)}));sp2(o,x,y,big?10:5,t,{sd,sp:U*11*z,life:340,g:0,cols:BK.wsp});if(t<130)bloom(x,y,R*1.6,'#d6f6fb',.4*(1-t/130));}],
 psy:[620,(o,t)=>{const{x,y,U,z,sd,big}=o,R=U*z,P0=o.R(R_PSY),K=o.R(BK.psb);hal(x,y,R*2.6,'#ff76c8',.5*(1-t/620));for(let i=0;i<(big?3:2);i++){const u=q(t,90+i*80,340);if(u>0&&u<1)wring(x,y,R*(.4+1.9*eo(u)),R*.2*(1-u*.7),P0,{wb:.25,er:q(u,.45,.55),flow:i*40+t*.06});}if(t<140)ball(x,y,R*1.35*(1-.66*ei(t/140)),P0,{spin:t*.7,tw:8,amp:84,ga:20});else if(t<330)flare(x,y,R*2.3*bk(q(t,140,70))*(1-.8*ei(q(t,210,120))),[K[1],K[2],WHT],{w:.1});
  if(t>120)for(let i=0;i<(big?6:4);i++){const u=eo(q(t,120,430)),a=i/(big?6:4)*TAU+t*.006,d=R*(.6+1.5*u),r=R*.2*(1-u*.75);if(r>.8)ball(x+cos(a)*d,y+sin(a)*d*.8,r,P0,{ga:80});}sp2(o,x,y,big?12:6,t-130,{sd,sp:U*11*z,life:400,g:0,cols:BK.psa,w:1.2});if(t>130&&t<280)bloom(x,y,R*1.8,'#ffc4e6',.55*(1-(t-130)/150));}],
 swarm:[600,(o,t)=>{const{x,y,U,z,sd,big}=o,R=U*z,n=big?8:4,f=floor(t/42)&1,c=o.R(BK.bug);for(let i=0;i<(big?5:3);i++){const s=t-i*62;if(s<0||s>190)continue;boom(x+[0,-.8,.8,-.45,.5][i]*R,y+[0,-.55,.3,.65,-.8][i]*R,R*(i?.85:1.25)*(.5+.5*eo3(q(s,0,80))),7,sd+i,[c[0],c[2],c[3],WHT],{lo:.4,ho:q(s,80,90)});}
  for(let i=0;i<n;i++){const w=(i&1?1:-1)*(.009+.007*r1(sd+i)),a=i*2.4+r1(sd+i*3)+t*w,o2=ei(q(t,250+i*14,300)),d=R*(.75+.8*r1(sd+i*7)+.2*sin(t*.03+i*2)+2.6*o2),X=x+cos(a)*d*1.08,Y=y+sin(a)*d*.78-o2*R*(.6+r1(sd+i));if(o2>=1)continue;hal(X,Y,U*.5,'#e8f04a',.45);bug(X,Y,a+(w>0?1:-1)*(PI/2-o2*.9),o.K,(f+i)&1,c);}sp2(o,x,y,big?10:5,t,{sd,sp:U*10*z,life:380,g:U*4,cols:BK.gld.slice().reverse()});}],
 rockfall:[600,(o,t)=>{const{x,y,U,z,sd,big}=o,R=U*z;if(t<430)crack(x,o.g+U*.1,R*1.8*(1-.5*ei(q(t,290,140))),eo(q(t,0,100)),sd,t<290?K_CRG.slice(0,2):K_CRD,{n:7,sy:.34,w:1.6*(1-.6*q(t,290,140))});dust(x,o.g+U*.1,R*1.4,q(t,0,540),big?8:4,sd);if(t<150)boom(x,y+U*.3,R*1.75*(.55+.45*eo(t/150)),9,sd,K_BM0,{lo:.42,ho:q(t,60,90)});bits(x,y,big?12:6,t,{sd,sp:U*13*z,g:U*38,life:600,dr:.7,a0:-PI/2,aw:3,rx:R*.5},(X,Y,r,i)=>rock(X,Y,U*(.13+.2*r1(sd+i))*z,i,r,K_RCK));sp2(o,x,y,big?8:4,t,{sd,sp:U*11*z,life:360,g:U*16,cols:BK.rsp,w:1.3});}],
 shadow:[640,(o,t)=>{const{x,y,U,z,sd,big}=o,R=U*z,G=o.R(R_GST),n=big?7:4;hal(x,y,R*2.8,'#5c34b4',.55*(1-t/640));for(let i=0;i<n;i++){const u=q(t,150+i*10,430);if(u<=0||u>=1)continue;const a=(i+.6*r1(sd+i))/n*TAU;puff(x+cos(a)*R*(.3+1.1*eo(u)),y+sin(a)*R*(.3+.9*eo(u))-u*R*.4,R*(.5+.25*r1(sd+i*3)),u,o.R(R_DKS),sd+i*3);}if(t<200){const u=t<100?.7+.75*eo(t/100):1.45*(1-ei(q(t,100,100)));ball(x,y,R*u,o.R(R_DRK),{spin:-t*.5,tw:6,flow:-t*.3,amp:120,fr:.2,ga:-26});if(t<110)wring(x,y,R*u*1.02,2,G,{wb:.4,flow:t*.2});}
  if(t>150&&t<330)boom(x,y,R*(.9+1*eo(q(t,150,150))),9,sd,[C('#160a34'),C('#6a3ac8'),C('#c6a8ff'),WHT],{lo:.4,ho:q(t,210,120)});for(let i=0;i<(big?5:3);i++){const u=q(t,170+i*25,400);if(u<=0||u>=1)continue;const s=(i-(big?2:1))*R*.62;wisp(x+s*(1+u*.7)+sin(t*.012+i*2)*U*.2,y+R*.3-u*R*(1.7+.4*r1(sd+i)),R*.36*(1-u*.55),t,sd+i,G);}sp2(o,x,y,big?12:6,t-150,{sd,sp:U*10*z,life:440,g:-U*3,cols:BK.gsp,w:1.3});}],
 dragon:[680,(o,t)=>{const{x,y,U,z,sd,big}=o,R=U*1.05*z,G=o.R(R_DRB),h=eo5(q(t,10,190))*(1-ei(q(t,360,300))),g=o.g+U*.12,HH=R*(big?3.7:3)*h;hal(x,y,R*3.1,'#6a4af0',.6*(1-t/680));for(let i=0;i<2;i++){const u=q(t,i*120,400);if(u>0&&u<1)wring(x,g,R*(.7+1.6*eo(u)),R*.17*(1-u*.6),G,{sy:.36,wb:.5,er:q(u,.45,.55),flow:t*.08+i*50});}if(t<150)boom(x,y,R*(1.15+.7*eo(t/150)),9,sd,[C('#160a4a'),C('#6a4af0'),C('#c8b8ff'),WHT],{lo:.38,ho:q(t,50,100)});
  if(h>.03){const v0=ei(q(t,230,230)),rb=f=>{if(v0<.97)for(let i=0;i<2;i++){let l=null;for(let j=0;j<=26;j++){const v=lerp(v0,1,j/26),a=v*8-t*.017+i*PI,c=cos(a),w=R*(1-.55*v),m=[x+sin(a)*w,g-v*R*(big?3.75:3.05)*eo5(q(t,10,190))+c*R*.12];if(l&&(c>0)===f){tap(l[0],l[1],m[0],m[1],f?1.7:1.2,f?1.7:1.2,BK.drs[f?2:3]);if(f)tap(l[0],l[1],m[0],m[1],.7,.7,WHT);}l=m;}}};rb(false);for(let i=-1;i<=1;i+=2)flame(x+i*R*.72,g-R*.02,R*.3,HH*(.44+.1*r1(sd+i+2)),t+i*70,G,{sd:sd+i+3,lean:i*.3,amp:1.1});flame(x,g+R*.06,R*.66,HH,t,G,{sd,amp:1.05,sp:.13});rb(true);}
  sp2(o,x,y,big?16:8,t,{sd,sp:U*11*z,life:600,g:-U*7,dr:3,cols:BK.drs,w:1.4});if(t<200)bloom(x,y,R*1.8,'#a48cff',.5*(1-t/200));}],
 claw:[540,(o,t)=>{const{x,y,U,z,sd,big,up}=o,R=U*max(.84,z),m=big?7:4;hal(x,y,R*(2.2+.8*eo(q(t,0,300))),'#140c26',.8*min(1,t/50)*(1-q(t,260,280)));for(let i=0;i<m;i++){const a=(i+r1(sd+i))/m*TAU,u=q(t,i*12,420);if(u>0&&u<1)tend(x+cos(a)*R*(.9+.6*u),y+sin(a)*R*(.8+.5*u),a-.6,R*(.7+.5*r1(sd+i*3))*sin(PI*u),R*.13,t,sd+i,K_BTN);}for(let j=0;j<(big?2:1);j++){const s=t-j*185;if(s<0||s>250)continue;const a=(j?-PI+1:-1)*(up<0?1:-1);for(let i=-1;i<=1;i++){const p=s-(i+1)*14,L=R*(3.5-.5*abs(i))*(j?.9:1),dx=-sin(a)*i*R*.68,dy=cos(a)*i*R*.68;cut(x+dx,y+dy,a,L,R*.27*(j?.9:1),ei(q(p,95,110)),eo(q(p,0,85)),BK.clw,j?-.07:.07);}}
  sp2(o,x,y,big?13:6,t,{sd,sp:U*11*z,life:360,g:U*3,cols:BK.bsp,w:1.3});if(t<120)bloom(x,y,R*1.5,'#c8bcf0',.35*(1-t/120));}],
 steel:[600,(o,t)=>{const{x,y,U,z,sd,big}=o,R=U*z,K=o.R(BK.stl);for(let i=0;i<(big?2:1);i++){const s=t-i*130;if(s<0||s>330)continue;const a=i?.68+PI:-.68;cut(x+(i?1:-1)*R*.06,y,a,R*4.6,R*.42,ei(q(s,130,190)),eo(q(s,0,95)),K,i?-.1:.1);if(s<110){const e=eo(s/95)*2-1,X=x+cos(a)*e*R*2.2,Y=y+sin(a)*e*R*2.2;twk(X,Y,R*.42,WHT,K[2]);}sp2(o,x,y,big?11:7,s-20,{sd:sd+i*50,sp:U*14*z,life:430,g:U*22,cols:BK.ssp,w:1.3});}
  const f=t-(big?165:50);if(f>0&&f<210)flare(x,y,R*2.1*(1-ei(f/210)),[C('#a8c0ea'),C('#e8f2ff'),WHT],{w:.09});if(f>0&&f<150)bloom(x,y,R*2,'#e8f2ff',.5*(1-f/150));}],
 fairy:[640,(o,t)=>{const{x,y,U,z,sd,big}=o,R=U*z,K=o.R(BK.fry);hal(x,y,R*2.4,'#ff8ac8',.5*(1-t/640));const u=eo(q(t,150,330));if(t>150)hring(x,y,R*(.8+1.3*u),R*.17*(1-u*.5),[K[0],K[1],K[3]],q(t,300,170));if(t<210)star4(x,y,R*1.9*bk(q(t,0,110))*(1-ei(q(t,130,80))),0,K);bits(x,y,big?10:4,t-60,{sd,sp:U*11*z,g:U*5,life:560,dr:2,rx:R*.5,ry:R*.5},(X,Y,r,i,k)=>i%2?heart(X,Y,R*.25*(1-k*.5),sin(r)*.4,K):spr(TWS,round(X)+.5,round(Y)+.5,{sc:o.K*(k<.6?.75:.5),er:q(k,.8,.2)}));sp2(o,x,y,big?12:6,t,{sd,sp:U*9*z,life:440,g:0,cols:BK.frs,w:1.2});if(t<140)bloom(x,y,R*1.7,'#ffd0ea',.45*(1-t/140));}]
};
const K_ZIG=['#b45a00','#ffb400','#ffe94a','#ffffff'].map(C),K_BTN=['#0a0618','#2c2050','#6a58b0'].map(C),K_BM0=['#5a3818','#e0a050','#ffe8b0','#ffffff'].map(C),K_WFR=['#ffffff','#ffffff','#d8f6ff','#8fdcff','#58b8ff','#2f86f0','#1c64d8','#1450b8'].map(C);
/* 하늘·땅에서 시작하는 기술 */
const drawBolt=(o,t)=>{const{x,y,U,z,sd,big}=o,K=o.R(K_ZIG),fr=floor(t/50),a=1-q(t,170,120);for(let i=0;i<(big?6:3);i++){const X=x+(r1(sd+i)-.5)*U*2.8;puff(X,-1,U*(.55+.3*r1(sd+i*3)),.1+t/700,R_STO,sd+i);}if(a<=0||(t>100&&fr%3===1))return;const s2=sd+(t>120?fr*5:0),w=U*(big?.27:.2)*z*(t<55?1.3:.35+.65*a),x0=x+(r1(sd)-.5)*U*1.6,gy=y+U*.35,h0=t<34?.55+.45*t/34:1,p=zigp(x0,-8,lerp(x0,x,h0),lerp(-8,gy,h0),max(4,round((gy+8)/(U*1.15))),U*.42*z,s2);hal(x,y,U*2.8*z,'#ffe64a',.6*a);
 for(let i=1;i<p.length-1;i++)if(r1(s2+i*13)>.42){const l=(i&1?1:-1)*(r1(sd+1)>.5?1:-1),e=PI/2-l*(.55+.5*r1(s2+i*5)),L=U*(.9+.9*r1(s2+i*9))*z;zig(zigp(p[i][0],p[i][1],p[i][0]+cos(e)*L,p[i][1]+sin(e)*L,3,U*.17,s2+i),w*.42,.2,K);}zig(p,w*1.15,w*.62,K);bloom(x,y,U*1.7*z,'#fff06a',.5*a);};
const drawRocks=(o,t)=>{const{x,y,U,z,sd,T,big}=o,n=big?4:2;for(let i=0;i<n;i++){const last=i===n-1,f=T*.62,st=(T-f)*(n>1?i/(n-1):1),k=(t-st)/f,ox=last?0:(i%2?-1:1)*U*(.75+.3*r1(sd+i)),r=U*z*(last?.72:.44+.1*r1(sd+i*3));if(k<=0)continue;const gy=y+U*(last?.35:.75);if(k<1){const e=ei(k),Y=lerp(-r*1.5,gy-r*.6,e),X=x+ox+(1-e)*U*(i%2?-1:1)*.8;ellA(x+ox,gy+r*.3,r*(.4+.7*k),r*.3*(.4+.7*k),C('#1a120a'),.5*k);for(let j=-1;j<=1;j++)tap(X+j*r*.6,Y-r*1.1,X+j*r*.6+(1-e)*2,Y-r*(1.8+1.6*k+(j?0:.7)),1.2,.3,K_ERT[1+abs(j)]);rock(X,Y,r,sd%7+i,sd+t*.009*(i%2?1:-1),K_RCK);}else if(!last){const s=t-st-f;dust(x+ox,gy,r*1.3,q(s,0,360),4,sd+i);bits(x+ox,gy-r*.4,6,s,{sd:sd+i*9,sp:U*9,g:U*34,life:400,a0:-PI/2,aw:2.6},(X,Y,ro,j)=>rock(X,Y,r*.3,j,ro,K_RCK));}}};
const drawHeave=(o,t)=>{const{x,U,z,sd,big}=o,R=U*z,g=o.g,n=big?5:3,gk=s=>eo5(q(s,0,130))*(1-ei(q(s,330,220)));dust(x,g-U*.1,R*1.7,q(t,0,420),big?7:4,sd+5);if(t<420)crack(x,g,R*1.8,eo(q(t,0,150)),sd,t<330?K_CRG.slice(0,3):K_CRD,{n:6,sy:.3,w:1.7});const L=[];for(let i=1;i<n;i++){const j=(i%2?-1:1)*ceil(i/2),u=j/((n-1)/2);L.push([u,t-abs(u)*70,i]);}L.sort((a,b)=>abs(a[0])-abs(b[0]));for(const[u,s,i]of L)if(s>0)slab(x+u*R*1.25,g+U*.05+abs(u)*U*.12,R*.42,R*(2.3-.7*abs(u))*(.9+.2*r1(sd+i)),u*.34,K_SLB,gk(s),sd+i);slab(x,g+U*.3,R*.5,R*1.3,(r1(sd)-.5)*.2,K_SLB,gk(t-20),sd);bits(x,g,big?8:4,t,{sd,sp:U*13*z,g:U*40,life:480,a0:-PI/2,aw:1.7,rx:R},(X,Y,r,i)=>rock(X,Y,U*.13*z,i,r,K_SLB));foam(x,g+U*.35,R*1.4,R*.25,q(t,30,360),big?6:4,R*.34,R_DST,sd+9);};
/* 게임이 부르는 자리: 예전 함수와 이름·기다리는 시간이 같아요 */
const OB={};['skShoot','skBurst','skBolt','skRockFall','skUpheave','skEpicBurst','skAura'].forEach(n=>{OB[n]=window[n];});
const hx6=h=>/^#[0-9a-f]{6}$/i.test(h)?h:/^#[0-9a-f]{3}$/i.test(h)?'#'+h[1]+h[1]+h[2]+h[2]+h[3]+h[3]:'#ffd23f',BT={fire:440,water:340,shadow:360,dragon:400},BN={fire:1,water:3,leaf:3,ice:3,bubble:4,wind:2,psy:3,swarm:8,shadow:1,dragon:1,fairy:4},BEX={water:240,dragon:260},soft=(n,f)=>(RAW[n]=f)&&function(...a){try{if(!window.__sim)return f.apply(this,a);}catch(e){console.warn('sigfx2',n,e);}return OB[n].apply(this,a);};
if(typeof OB.skShoot==='function'&&typeof OB.skBurst==='function'){
 window.skShoot=soft('skShoot',(k,a,b,pw)=>{const f=BSH[k.fx];if(!f)return OB.skShoot(k,a,b,pw);const big=pw>=1,T=!skLite()&&BT[k.fx]||320+(max(1,round((BN[k.fx]||1)*(big?1:.6)))-1)*55,o=mkB(k,pw),S=o.S;o.ax=a[0]/S;o.ay=a[1]/S;o.bx=b[0]/S;o.by=b[1]/S;o.dx=o.bx-o.ax;o.dy=o.by-o.ay;o.L=hypot(o.dx,o.dy)||1;o.ux=o.dx/o.L;o.uy=o.dy/o.L;o.ang=atan2(o.dy,o.dx);o.U=14*o.K;o.T=T;o.at=path(o,(o.sd&1?1:-1)*o.U*.55);play(T+(BEX[k.fx]||0),t=>f(o,t));return wait(T);});
 window.skBurst=soft('skBurst',(k,el,pw,cb)=>{if(!el)return;const f=BBU[k.fx]||BBU.star,o=mkB(k,pw,cb),c=center(el),r=zRect(el);o.x=c[0]/o.S;o.y=c[1]/o.S;o.U=max(24,skCap(min(r.width,r.height)/2,44,62))/o.S;o.g=o.y+o.U*.85;o.up=c[1]<VH()/2?-1:1;play(f[0],t=>{f[1](o,t);if(o.big)pop(t,0,'#ffffff',.13,130);if(o.cb)bits(o.x,o.y,7,t,{sd:o.sd+50,sp:o.U*11,g:o.U*13,life:640,dr:1.4},(X,Y,ro,i,u)=>spr(ST3,X,Y,{rot:ro,sc:o.K,er:q(u,.7,.3)}));});
  if(!DRY&&(k.fx==='quake'||k.fx==='steel'))shakeEl(el.closest?el.closest('.lane')||el:el,k.fx==='quake'?9*(o.big?1.45:.75):5*(o.big?1.45:.75));});
 window.skBolt=soft('skBolt',(k,x,y,pw)=>{const o=mkB(k,pw);o.x=x/o.S;o.y=y/o.S;o.U=14*o.K;play(300,t=>drawBolt(o,t));});
 window.skRockFall=soft('skRockFall',(k,x,y,pw)=>{const o=mkB(k,pw);o.x=x/o.S;o.y=y/o.S;o.U=14*o.K;o.T=pw>=1?395:305;play(o.T+380,t=>drawRocks(o,t));});
 /* 기 모으기: 속성 색 빛알갱이가 몸으로 모여들고 발밑에 고리가 번쩍여요 (전용 기술은 제 모으는 장면이 있어서 옅게) */
 window.skAura=soft('skAura',(k,el,pw)=>{if(!el)return;const o=mkB(k,pw),r=fxRect(el),S=o.S,x=(r.left+r.width/2)/S,y=(r.top+r.height/2)/S,R=max(10,max(r.width,r.height)/S*.55),c=[WHT,C(hx6(k.c)),C(hx6(k.c2))],lt=mixC(c[1],WHT,.4),n=(k.sig?5:o.big?11:6),rp=ramp(['',hexOf(c[2]),hexOf(c[1]),hexOf(lt),'#ffffff'],[30,90,150,215]);play(380,t=>{const u=t/380,e=sin(PI*u);hal(x,y,R*1.5,hexOf(c[2]),(k.sig?.3:.5)*e);gather(x,y,R*1.25,n,u,o.mx?[WHT,c[1],o.mx[2],c[2]]:[WHT,c[1],lt,c[2]],o.sd,{tw:2.2});if(!k.sig&&u>.35){const v=(u-.35)/.65;wring(x,y+R*.62,R*(1.05-.65*ei(v)),1+R*.05*v,rp,{sy:.34,wb:.2,er:v>.8?(v-.8)*4:0,flow:t*.1});}});});
 /* 5코스트 이상 포켓몬의 마무리: 발밑에서 빛기둥이 솟고 땅으로 파동이 퍼져요 (속성 마무리 그림 뒤에 깔려요) */
 window.skEpicBurst=soft('skEpicBurst',(k,el)=>{if(!el)return;const o=mkB(k,1.6),c=center(el),r=zRect(el),S=o.S,x=c[0]/S,y=c[1]/S,R=max(58,skCap(min(r.width,r.height)*.85,70,96))/S,g=y+R*.62,c1=C(hx6(k.c)),c2=C(hx6(k.c2)),lt=mixC(c1,WHT,.5),dk=mixC(c2,C('#0a0618'),.45),rp=ramp(['',hexOf(dk),hexOf(c2),hexOf(c1),hexOf(lt),'#ffffff'],[16,64,120,176,224]),sd=o.sd,cs=o.mx?[WHT,lt,o.mx[2],c2]:[WHT,lt,c1,c2];
  play(800,t=>{hal(x,y,R*(1.7+1.1*eo(q(t,0,400))),hexOf(c2),.6*(1-t/800));for(let i=0;i<3;i++){const u=q(t,i*110,420);if(u>0&&u<1)wring(x,g,R*(.7+1.9*eo(u)),R*.17*(1-u*.7),rp,{sy:.34,wb:.4,er:q(u,.5,.5),flow:i*50+t*.05});}
   column(x,g,R*3.9*eo5(q(t,0,170)),R*.78*bk(q(t,0,150))*(1-ei(q(t,330,250))),[c2,c1,lt,WHT],t,.92);
   for(let i=0;i<9;i++){const p=((t*.0021+r1(sd+i))%1),f=1-q(t,360,300);if(f<=0||t<60)continue;const X=x+(r1(sd+i*3)-.5)*R*1.9,Y=g-p*R*3.4,l=R*(.35+.4*r1(sd+i*5))*f*sin(PI*p);tap(X,Y,X,Y-l,.9,.3,cs[i%3]);}
   bits(x,y,14,t,{sd,sp:R*8,g:R*1.2,life:760,dr:2.4},(X,Y,ro,i,u)=>twk(X,Y,(u<.6?3-(i&1):1)*o.K,WHT,cs[1+i%3]));if(t<220)bloom(x,y,R*2.4,hexOf(lt),.5*(1-t/220));pop(t,0,'#ffffff',.2,200);},0,0,1);if(!DRY)shakeBoard();});
 window.skUpheave=soft('skUpheave',(k,x,y,R,pw)=>{const o=mkB(k,pw);o.x=x/o.S;o.y=y/o.S;o.U=max(24,R)/o.S;o.g=o.y+o.U*.85;play(640,t=>drawHeave(o,t));});
}
/*FX-END*/
/* 예전 이펙트를 새 그림으로 바꾸기 (기다리는 시간은 예전과 같아요) */
/* 단체 보스전(mini)에서는 다음 문제가 바로 뜨니까, 맞은 뒤 흩어지는 장면을 1.9배로 빨리 지나가게 해요 */
/* 기 모으기를 생략하는 자리(단체 보스전 선생님 화면 · 거다이맥스 일제 공격)에서는 이 시각(ms)부터 그려요. sig-sfx.js 시각표의 발사 순간 바로 앞이에요 */
const NCT={solarbeam:840,daimonji:410,hydrocannon:440,bugbuzz:390,crosspoison:120,bravebird:180,thunder100k:590,earthquake:350,moonblast:390,psycho:390,closecombat:205,sludgebomb:380,icebeam:365,shadowball:590,stoneedge:720,hyperbeam:482,xscissor:115,swift:450,overheat:650,blueflare:650,triattack:510,ancientpower:958,outrage:330,darkpulse:590,megahorn:390,aeroblast:410,sacredfire:370,leafblade:410,aurasphere:550,dracometeor:300,cometpunch:540,icelance:352,mistball:430,luster:430,originpulse:420,precipice:550,dragonascent:530,wishstar:480,psychoboost:510,blizzard:420,psyorb:470,heartwave:510,willstar:510,roartime:589,spacialrend:315,moonlight:510,bubblepulse:430,aquaspiral:440,petalstorm:390,judgment:590,vgenerate:490,sacredsword:130,tornadus:450,shuriken:420,venomblast:470,nightclaw:160,diamondstorm:490,multiattack:380,terapagosrush:380,tapukoko:450,tapulele:450,tapubulu:470,tapufini:470,stardust:450,sunsteel:640,moongeist:640,prismlaser:640,fleurcannon:460,pyroball:510,zaciansword:420,shieldbash:510,eternabeam:650,voltdrive:380,ruinwo:510,ruinchien:330,ruinting:510,ruinchi:510,collisioncourse:390,okidogi:510,munkidori:510,fezandipiti:470,pecharunt:490};
Object.keys(FX).forEach(k=>{const old=SIGFX[k];SIGFX[k]=function(c){LN=c&&c.nocharge?NCT[k]|0:0;LT=c&&c.mini?1.9:1;try{return FX[k](c);}catch(e){console.warn('sigfx2',k,e);return old?old.call(this,c):wait(900);}finally{LN=0;LT=1;}};});

/* ---------- 몰래 연습 ----------
   브라우저는 처음 쓰는 그림 코드를 그 자리에서 준비하느라 잠깐 멈칫해요. 그래서 전투에 나온 몬스터의 기술을
   화면이 쉬는 틈에 작은 연습판에 미리 그려 봐요. 화면·소리·점수에는 아무 영향이 없어요 */
if(typeof window!=='undefined'){const DONE=new Set(),Q=[],nop=()=>{},N=14;let DB=null,on=0;
 const dry=f=>{const o=[W,H,D,POST],sv={};for(const n of['halo','fill','blend','blit']){sv[n]=P[n];P[n]=nop;}try{W=100;H=170;D=DB||(DB=new Uint32Array(W*H));POST=[];f();}catch(e){}finally{[W,H,D,POST]=o;for(const n in sv)P[n]=sv[n];}};
 const fake=(x,y,S)=>({getBoundingClientRect:()=>({left:(x-14)*S,top:(y-14)*S,width:28*S,height:28*S})});
 const make=k=>{const S=F.S(),o=DRY=[],a=[50*S,130*S],b=[50*S+1,42*S],e=fake(50,42,S);try{if(k.sig&&FX[k.fx])FX[k.fx]({x0:a[0],y0:a[1],x1:b[0],y1:b[1],R:14*S,pw:1.25,cb:false,epic:false,k,toEl:null,fromEl:null,sf:0});
   else if(RAW.skBurst){if(k.m==='proj')RAW.skShoot(k,a,b,1.25);else if(k.fx==='bolt')RAW.skBolt(k,b[0],b[1],1.25);else if(k.m==='sky')RAW.skRockFall(k,b[0],b[1],1.25);else if(k.m==='ground')RAW.skUpheave(k,b[0],b[1],14*S,1.25);RAW.skBurst(k,e,1.25,false);}
   if(RAW.skAura)RAW.skAura(k,fake(50,130,S),1.25);}catch(x){}DRY=null;for(let i=0;i<o.length;i+=2)Q.push([o[i],o[i+1],0]);};
 const want=id=>{try{const k=skillMix(id),key=(k.sig?'':'*')+k.fx;if(DONE.has(key))return;DONE.add(key);dry(()=>make(k));}catch(e){}};
 const idle=f=>window.requestIdleCallback?requestIdleCallback(f,{timeout:4000}):setTimeout(f,90),go=()=>{if(!on&&Q.length){on=1;idle(step);}};
 const step=()=>{on=0;if(document.hidden||(SHM&&!SHM.off)||window.__skFxN>0)return;const t0=performance.now();while(Q.length&&performance.now()-t0<3){const g=Q[0];dry(()=>g[0](g[1]*(g[2]+.5)/N));if(++g[2]>=N)Q.shift();}go();};
 const look=()=>{try{if(document.hidden||window.__sim||!AN||(SHM&&!SHM.off))return;if(!Q.length){if(typeof B!=='undefined'&&B&&!B.over){for(const v of Object.values(B))if(v&&Array.isArray(v.board)){for(const u of v.board)if(u&&u.id)want(u.id);if(v===B.me)for(const u of v.hand||[])if(typeof u==='number'||typeof u==='string')want(+u);}}else if(typeof partnerId==='function')want(partnerId());}go();}catch(e){}};
 if(!window.__sim)setInterval(look,1500);}
})();
