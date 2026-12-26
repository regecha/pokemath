/* ===== 도트 그림판으로 그리는 이펙트 =====
   선생님이 '현재'로 고르신 것만 여기 있어요: 파도타기 · 섀도볼 · 미스트볼 · 공간격 · 초승달춤 · 사이코필드 · 정신 독,
   기본 기술의 힘껏 주먹 · 바위 떨구기 · 어둠 할퀴기, 그리고 거다이맥스를 하는 리자몽의 불대문자(daimonji2).
   나머지 이펙트는 모두 modules/sigfx.js(전용)와 index.html(기본)에 있어요.
   작은 그림판(숫자 하나 = 도트 하나)에 색을 직접 찍고 한 번에 올려서, 결이 살아 있는 그림도 가볍게 그려요.
   · sigfx.js 다음, sig-sfx.js(소리) 앞에 불러요. 같은 이름의 이펙트를 바꿔 끼워요. 그리다 오류가 나면 sigfx.js 그림이 나와요.
   · 시각은 modules/sig-sfx.js의 소리 시각표에 맞췄어요. (맞는 순간을 옮기면 소리 시각도 같이 바꿔 주세요)
   · 좌표는 모두 '도트 칸' 단위예요. 난수는 Math.random만 써요 (친구 대전의 씨앗 난수는 건드리지 않아요) */
(function(){
if(typeof SIGFX==='undefined'||typeof PXF==='undefined')return;
const F=PXF,P=F.P,PI=Math.PI,TAU=PI*2,sin=Math.sin,cos=Math.cos,sqrt=Math.sqrt,abs=Math.abs,min=Math.min,max=Math.max,floor=Math.floor,ceil=Math.ceil,round=Math.round,pow=Math.pow,atan2=Math.atan2,hypot=Math.hypot;
const cl=(v,a,b)=>v<a?a:v>b?b:v,lerp=(a,b,t)=>a+(b-a)*t;
/* 진행도와 움직임 곡선 */
const q=(t,a,d)=>t<=a?0:t>=a+d?1:(t-a)/d,eo=k=>1-(1-k)*(1-k),eo3=k=>1-(1-k)*(1-k)*(1-k),eo5=k=>1-pow(1-k,5),ei=k=>k*k,eio=k=>k<.5?2*k*k:1-2*(1-k)*(1-k),bk=k=>{if(k<=0)return 0;const u=k-1;return 1+2.7*u*u*u+1.7*u*u;},hump=k=>sin(k*PI);
/* 고정 난수표 (같은 번호는 늘 같은 값) */
const RT=new Float32Array(2048);{let s=20261225;for(let i=0;i<2048;i++){s=(Math.imul(s,1103515245)+12345)&0x7fffffff;RT[i]=(s>>8)/0x7fffff;}}
const r1=i=>RT[(i*7+13)&2047];

/* 알갱이를 줄일 때: 기기가 느리거나(엔진이 판단) 이펙트가 여섯 개 넘게 겹쳤을 때 */
let NQ=0;const thin=()=>P.thin||NQ>6;

/* ---------- 색 ---------- */
const C=h=>{const n=parseInt(h.slice(1),16);return(0xff000000|((n&255)<<16)|(n&0xff00)|(n>>16))>>>0;};
const mixC=(a,b,t)=>{const u=t*256|0,v=256-u;return(0xff000000|((((a>>>16&255)*v+(b>>>16&255)*u)>>8)<<16)|((((a>>>8&255)*v+(b>>>8&255)*u)>>8)<<8)|(((a&255)*v+(b&255)*u)>>8))>>>0;};
/* 색띠: 0~255 세기를 몇 단계 색으로 딱딱 끊어 바꿔요 (도트 느낌). 빈 글자('')는 투명. th=단계 경계 */
const ramp=(cols,th)=>{const o=new Uint32Array(256),n=cols.length;for(let i=0;i<256;i++){let j;if(th){j=0;while(j<th.length&&i>=th[j])j++;j=min(n-1,j);}else j=min(n-1,i*n>>8);o[i]=cols[j]?C(cols[j]):0;}return o;};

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
function rectA(x,y,w,h,c,a){x=round(x);y=round(y);for(let j=max(0,y);j<min(H,y+h);j++)for(let i=max(0,x);i<min(W,x+w);i++)bl(j*W+i,c,a);}
function ellA(x,y,rx,ry,c,a){const y0=max(0,ceil(y-ry)),y1=min(H-1,floor(y+ry));for(let j=y0;j<=y1;j++){const u=(j-y)/ry,s=rx*sqrt(max(0,1-u*u));for(let i=max(0,round(x-s)),e=min(W-1,round(x+s));i<=e;i++)bl(j*W+i,c,a);}}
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
window.SIGFX2={FX};
/*FX-BEGIN*/
//# 색띠
const R_FIR=ramp(['','#5e0d14','#ad1d10','#e8481c','#ff8a1f','#ffc53a','#fff0a0','#ffffff'],[14,46,84,124,164,204,238]),R_VIO=ramp(['','#24093f','#5a1a92','#9a3fe0','#cf86ff','#f3d0ff','#ffffff'],[14,58,108,160,206,240]),R_TOX=ramp(['','#1c0a34','#4a1684','#8a2fd0','#c46cf4','#efc0ff','#ffffff'],[14,58,108,160,206,240]),R_SMK=ramp(['#3a3f58','#5b6280','#8a92ae','#bcc4d8','#e8eef8','#ffffff']),R_DST=ramp(['#6a5636','#93794c','#bca06c','#dcc598','#f4e6c4','#fffaf0']),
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
const K_RCK=['#2a1d16','#54402f','#7d6248','#a88a66','#d8bf96'].map(C);
const RS1=Float64Array.from({length:32},(_,i)=>sin(i/32*.7854)),RS2=Float64Array.from({length:32},(_,i)=>sin(.7854-i/32*.7854)),RKV=new Float64Array(8);
function rock(x,y,r,sd,ro,cs,o){o=o||{};if(r<1.2){pset(x,y,cs[2]);return;}const R=min(126,ceil(r+1)),V=RKV;for(let i=0;i<8;i++)V[i]=r*(.74+.3*r1(sd*8+i));x=round(x);y=round(y);const ra=(ro||0)/TAU*256+2560,hot=o.hot||0,am=o.crack;
 for(let j=-R;j<=R;j++){const yy=y+j;if(yy<0||yy>=H)continue;const b=(j+128)<<8,rw=yy*W+x;for(let i=-R;i<=R;i++){const xx=x+i;if(xx<0||xx>=W)continue;const d=DS[b|(i+128)];if(d>R)continue;const a=(AN[b|(i+128)]+ra)&255,s=a>>5,f=a&31,ra0=V[s],rb=V[(s+1)&7],L=ra0*rb*.7071/(ra0*RS1[f]+rb*RS2[f]+1e-6);if(d>L+.6)continue;if(d>L-.55){D[rw+i]=cs[0];continue;}
  const inn=d<L*.52,u=(-i*.55-j*.83)/r,g=u*1.5+(r1(sd*8+s+(inn?40:20))-.5)*1.1+(inn?.35:0);let c=cs[g>.95?4:g>.3?3:g>-.42?2:1];if(am&&abs(N16[((j+sd*9)&127)<<7|((i+sd*17)&127)]-128)<am)c=o.cc||cs[4];if(hot&&u<-.1+hot*.6-.6)c=o.hc||cs[4];D[rw+i]=c;}}}
/* 번개 줄기: 큰 꺾임과 잔 꺾임이 섞인 길. br=곁가지 수 */
function jagp(x0,y0,x1,y1,rg,sd){let p=[[x0,y0],[x1,y1]];const L=hypot(x1-x0,y1-y0),n=max(1,min(5,ceil(Math.log2(max(2,L/5)))));for(let d=0;d<n;d++){const o=[p[0]];for(let i=0;i<p.length-1;i++){const a=p[i],b=p[i+1],dx=b[0]-a[0],dy=b[1]-a[1],z=(r1(sd*31+i*7+d*101)-.5)*2*rg*(1-d*.08);o.push([(a[0]+b[0])/2-dy*z,(a[1]+b[1])/2+dx*z],b);}p=o;}return p;}
/* 땅 갈라짐: 눕혀서 퍼지는 금 */
function crack(x,y,R,k,sd,cs,o){o=o||{};if(k<=0)return;const n=o.n||7,sy=o.sy||.36,G=[];for(let i=0;i<n;i++){const a=(i+.6*r1(sd+i))/n*TAU,L=R*(.6+.5*r1(sd+i*3))*min(1,k),x1=x+cos(a)*L,y1=y+sin(a)*L*sy;G.push(jagp(x,y,x1,y1,.22,sd+i*5));const g=G[G.length-1],h=g[g.length>>1],a2=a+(r1(sd+i*9)>.5?.7:-.7);G.push(jagp(h[0],h[1],h[0]+cos(a2)*L*.42,h[1]+sin(a2)*L*.42*sy,.22,sd+i*5+2));}for(let l=0;l<cs.length;l++)for(let i=0;i<G.length;i++){const p=G[i],w=(o.w||1.6)*(1-l/cs.length)*(i&1?.6:1);for(let j=1;j<p.length;j++){const f=1-(j-.5)/p.length,ww=w*f+.35;if(l&&ww<.62)continue;tap(p[j-1][0],p[j-1][1],p[j][0],p[j][1],ww,ww*.9,cs[l]);}}}
/* 집중선: 화면 바깥에서 한 점으로 몰리는 가는 속도선 (만화 느낌, 길이와 간격이 제각각) */
function focus(x,y,r0,k,n,sd,c,a){const fr=floor(k*9),R=hypot(max(x,W-x),max(y,H-y))*1.05;n=n*1.3|0;for(let i=0;i<n;i++){const z=sd+i*3+fr*37,an=(i+1.7*r1(z))/n*TAU,u=r1(z+1),g=r1(z+2),d=min(R*.8,r0*(1+1.5*u*u)),w=.4+1.7*g*g*g,cx=cos(an),cy=sin(an),p=[[x+cx*d,y+cy*d],[x+cx*R-cy*w,y+cy*R+cx*w],[x+cx*R+cy*w,y+cy*R-cx*w]];
  let y0=max(0,ceil(min(p[0][1],p[1][1],p[2][1]))),y1=min(H-1,floor(max(p[0][1],p[1][1],p[2][1])));for(let j=y0;j<=y1;j++){let lo=1e9,hi=-1e9;for(let e=0;e<3;e++){const u=p[e],v=p[(e+1)%3];if((u[1]<=j)!==(v[1]<=j)){const xx=u[0]+(j-u[1])/(v[1]-u[1])*(v[0]-u[0]);lo=min(lo,xx);hi=max(hi,xx);}}if(hi>=lo)for(let i2=max(0,round(lo)),e2=min(W-1,round(hi));i2<=e2;i2++)bl(j*W+i2,c,a);}}}
/* 만화 폭발 별: 테두리 → 색 → 노랑 → 흰 심 */
function boom(x,y,r,n,sd,cs,o){o=o||{};if(r<1.5)return;const ro=o.ro||0,L=spikes(n,sd,r*(o.lo||.5),r,o.sh||1.25,ro);const B=LB;for(let i=0;i<256;i++)B[i]=L[i];const m=cs.length;let R=0;for(let i=0;i<256;i++)R=max(R,B[i]);R=min(126,ceil(R+1));x=round(x);y=round(y);const st=o.st||[1,.86,.62,.38,.2];
 for(let j=-R;j<=R;j++){const yy=y+j;if(yy<0||yy>=H)continue;const b=(j+128)<<8,rw=yy*W+x;for(let i=-R;i<=R;i++){const xx=x+i;if(xx<0||xx>=W)continue;const d=DS[b|(i+128)],l=B[AN[b|(i+128)]];if(d>l)continue;const u=d/l;if(o.ho&&u<o.ho)continue;let c=0;while(c<m-1&&u<st[c+1])c++;D[rw+i]=cs[c];}}}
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
const K_CRK=['#2a120c','#ff7a22','#ffe27a'].map(C);

//# 얼음그림
function chip(x,y,r,s,cs){const f=(a,d)=>[x+cos(r+a)*d,y+sin(r+a)*d];if(s<1.4){pset(x,y,cs[3]);return;}const a=f(0,s*1.25),b=f(2.2,s),c=f(4,s*.9);poly([f(0,s*1.25+1),f(2.2,s+1),f(4,s*.9+1)],cs[0]);poly([a,b,c],cs[2]);poly([a,b,[x,y]],cs[3]);if(s>2.4)ln(a[0],a[1],x,y,cs[4]);}

//# 꾸밈그림
/* 깃털 · 초승달 조각 · 다섯뿔 별(두 크기) · 반짝임 */
const FEA=mkS(['...kk..','..kwwk.','.kwwlk.','.kwllk.','kwwlmk.','kwllmk.','kwlmmk.','kllmk..','kllmk..','.klmk..','.kmk...','..kk...','..k....'],{k:'#3a5a8a',w:'#ffffff',l:'#d8ecff',m:'#9cc4ee'}),
 CRS=mkS(['...wwll.','..wwl...','.wwl....','.wwl....','wwwl....','wwwl....','.wwl....','.wwll...','..wwll..','...wwwl.','.....ww.'],{w:'#fffbe8',l:'#ffd9a8'}),ST3=mkS(['...k...','..kwk..','kkkykkk','kwyyyok','.kyyok.','kwokyok','kk...kk'],{k:'#8a4a00',w:'#ffffff',y:'#ffe45a',o:'#ffb020'});
const twk=(x,y,r,c,c2)=>{x=round(x);y=round(y);if(r<1){pset(x,y,c);return;}const s=max(1,round(r*.45));for(let i=1;i<=r;i++){const cc=i>r*.6?c2||c:c;pset(x+i,y,cc);pset(x-i,y,cc);pset(x,y+i,cc);pset(x,y-i,cc);}if(r>=3)for(let i=1;i<=s;i++){const w=c2||c;pset(x+i,y+s-i+1>y+s?y:y+1,w);pset(x-i,y+1,w);pset(x+1,y-i,w);pset(x-1,y-i,w);pset(x+1,y+i,w);pset(x-1,y+i,w);pset(x+i,y-1,w);pset(x-i,y-1,w);}pset(x,y,WHT);};
/* 밤하늘에 반짝이는 별들 */
const stars=(t,n,sd,yk,c1,c2)=>{for(let i=0;i<n;i++){const x=r1(i*3+sd)*W,y=r1(i*5+sd)*H*yk,w=sin(t*.008+i*2.1);if(w<-.2)continue;if(w>.86&&i%4===0)twk(x,y,2,c1,c2);else pset(x,y,w>.4?c1:c2);}};

//# 바람그림
const R_WD2=ramp(['','#1c5a86','#3f95bf','#7fcbe4','#c4f0f8','#ffffff'],[14,60,112,164,214]);
/* 초승달 모양 바람 칼날 */
const gale=(x,y,r,a,k,rp)=>slash(x-cos(a)*r*.7,y-sin(a)*r*.7,r,((a/TAU*256-46)%256+256)&255,92,r*.34,1,k*.4,rp||R_WD2,{er:k});

//# 불그림
const R_SUN=ramp(['','#7a0f0a','#d42a10','#ff6a16','#ffa62a','#ffdf5a','#fffbd8'],[10,44,86,134,184,224]),K_FIR=['#6a0f0a','#ff5a1a','#ffb52e','#fff0a0','#ffffff'].map(C),K_EMB=['#fff6c0','#ffc53a','#ff7a1f','#c0260f'].map(C);
/* 이글거리는 해: 몸통 + 날름대는 불꽃 테두리 */
function sun(x,y,r,t,rp,o){o=o||{};if(r<1.5)return;const a=spikes(13,floor(t/90)*7,r*.92,r*1.55,1.1,t*.05);polar(x,y,a,null,o.rc||R_FIR,{nz:N8,amp:70,flow:-t*.1});ball(x,y,r,rp,{spin:t*.1,tw:2.2,amp:100,flow:-t*.045,fr:.06});}
/* 바닥에 빙 둘러선 불꽃들 (뒤쪽 먼저) */
function fring(x,y,rx,ry,n,w,h,t,rp,sd,k){if(k<=0)return;const L=[];for(let i=0;i<n;i++){const a=(i+.3*r1(sd+i))/n*TAU+(sd%7);L.push([x+cos(a)*rx,y+sin(a)*ry,i]);}L.sort((p,r)=>p[1]-r[1]);for(const p of L)flame(p[0],p[1],w,h*(.65+.7*r1(sd+p[2]*3))*k,t+p[2]*150,rp,{sd:p[2],sp:.1});}

//# 어둠그림
const K_DRK=['#0a0618','#3d2280','#8a5cf0','#d8c4ff','#ffffff'].map(C),K_TOX=['#1c0a34','#6a1fb0','#b04cf0','#eab0ff','#ffffff'].map(C),R_GST=ramp(['','#160a34','#33186e','#5c34b4','#8f64ea','#c6a8ff','#f4eaff'],[14,58,110,162,208,242]),R_TXS=ramp(['#2a0f4a','#54208a','#8a3cc8','#bd74ee','#e6bcff','#fbeeff']),R_DKS=ramp(['#0a0618','#1e1040','#3d2280','#5c3cae','#8a68dc','#c4acff']);
/* 끈적한 방울: 매끈한 독 덩이 + 반짝이는 점 */
function glob(x,y,r,t,sd){if(r<1){pset(x,y,K_TOX[1]);return;}const w=[1+.09*sin(t*.02+sd),1-.09*sin(t*.02+sd)];ell(x,y,r*w[0]+1,r*w[1]+1,K_TOX[0]);ell(x,y,r*w[0],r*w[1],C('#54168f'));ell(x-r*.1,y-r*.14,r*.86*w[0],r*.8*w[1],K_TOX[1]);ell(x-r*.2,y-r*.26,r*.62*w[0],r*.54*w[1],C('#9034d8'));if(r>=2.4){ell(x-r*.36,y-r*.42,r*.26,r*.2,K_TOX[3]);pset(x+r*.4,y+r*.35,K_TOX[2]);}}
/* 사방으로 뻗는 검은 덩굴 연기: 휘어지는 촉수 */
function tend(x,y,a,L,w,t,sd,cs,o){o=o||{};let px=x,py=y,b=a;const n=max(4,ceil(L/3)),st=L/n,P0=[];for(let i=0;i<=n;i++){P0.push([px,py]);b+=(sin(t*.008+i*.55+sd)*.34+(o.cu||0));px+=cos(b)*st;py+=sin(b)*st*(o.sy||1);}for(let l=0;l<cs.length;l++)for(let i=1;i<=n;i++){const f=1-i/n,ww=w*(.25+.75*f)*(1-l/(cs.length+.3)),v=w*(.25+.75*(f+1/n))*(1-l/(cs.length+.3));if(ww<.35&&l)continue;tap(P0[i-1][0],P0[i-1][1],P0[i][0],P0[i][1],v,ww,cs[l]);}return P0[n];}
/* 도깨비불 */
function wisp(x,y,s,t,sd,rp){flame(x,y+s*.7,s*.7,s*2.6,t,rp||R_GST,{sd,sp:.08,amp:.9});if(s>=3){const c=K_DRK[4];pset(x-s*.26,y-s*.15,c);pset(x+s*.26,y-s*.15,c);}}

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

//# 밤그림
/* 나란한 발톱 자국: (x,y) 중심, a 긋는 방향, L 길이, w 굵기, k 그어진 정도, f 남은 굵기 */
function claw(x,y,a,L,w,k,f,n,cs,cv){if(k<=0||f<=0)return;w=min(w,k*L/13);const c=cos(a),s=sin(a),m=14;for(let l=0;l<cs.length;l++){const g=[1,.74,.48,.24][l];for(let q=0;q<n;q++){const o=(q-(n-1)/2),of=o*w*2.7,Lq=L*(1-.13*abs(o)),sh=-abs(o)*L*.06;let p0=null;for(let i=0;i<=m;i++){const u=i/m*k,z=(u-.5)*2,W0=w*g*f*sin(PI*min(1,i/m*.95+.04))*(1+.25*u)+(l===0?.9:0),V=of+(1-z*z)*L*(cv||.12),U=z*Lq*.5+sh;const p=[x+c*U-s*V,y+s*U+c*V,W0];if(p0&&(W0>.45||l===0))tap(p0[0],p0[1],p[0],p[1],p0[2],W0,cs[l]);p0=p;}}}}

//# 불그림2
/* 불타는 글자·도형: 뜨거움 지도 M(48×48)을 불결로 일렁이며 그려요 */
function heatMap(St){const M=new Uint8Array(2304);for(let y=0;y<48;y++)for(let x=0;x<48;x++){let h=0;for(const s of St){const dx=s[2]-s[0],dy=s[3]-s[1],u=cl(((x-s[0])*dx+(y-s[1])*dy)/(dx*dx+dy*dy),0,1),d=hypot(x-s[0]-dx*u,y-s[1]-dy*u)/lerp(s[4],s[5],u);if(d<1.25)h=max(h,255*min(1,1.28-d));}M[y*48+x]=h;}return M;}
function burnS(M,x,y,sc,t,rp,o){o=o||{};const lk=o.lick==null?11:o.lick,er=(o.er||0)*256,k=o.k==null?1:o.k,X0=max(0,floor(x-25*sc)),X1=min(W-1,ceil(x+25*sc)),Y0=max(0,floor(y-(25+lk)*sc)),Y1=min(H-1,ceil(y+25*sc)),g=(u,v)=>u<0||v<0||u>=48||v>=48?0:M[(v|0)*48+(u|0)];for(let j=Y0;j<=Y1;j++)for(let i=X0;i<=X1;i++){const u=(i-x)/sc+24,v=(j-y)/sc+24,n=N16[((j*1.4+t*.13)&127)<<7|(i*1.3&127)],m=N8[((j*2+t*.2)&127)<<7|((i*2+40)&127)];if(er&&m<er)continue;let h=max(g(u,v),g(u+(m-128)*.012,v+lk*n/255)*.86);if(h<8)continue;h=h*k+(m-128)*.42+(n-128)*.2;const c=rp[h<0?0:h>255?255:h|0];if(c)D[j*W+i]=c;}}
let DAI=null;const daiM=()=>DAI||(DAI=heatMap([[4,17,44,16,3.5,4],[24,1,24,18,3.3,4],[24,18,17,33,4,4],[17,33,5,45,4,2.4],[24,18,31,33,4,4.2],[31,33,45,45,4.2,2.6]]));
//# daimonji2
/* 불대문자: 불꽃 소용돌이에서 불덩이가 날아가 → 큰 대(大)자로 활활 타오르다 → 폭발 */
FX.daimonji2=c=>{const m=mk(c),{ax,ay,bx,by,R,sd,ux,uy}=m,tH=1201,gy=by+R*1.35,tL=745;
 play(tH+1250,t=>{const h=t-tH,z=t-tL;dim(t,'#240604',.5,0,tH+860,m);
  if(t<560){const k=q(t,0,360),f=1-q(t,430,130);fring(ax,ay+R*1.05,R*2.1*eo(k),R*.7*eo(k),thin()?7:11,R*.26,R*1.6,t,R_FIR,sd,k*f);for(let s=0;s<3;s++){let p0=null;for(let i=0;i<=16;i++){const u=i/16,a=u*5+t*.013+s*TAU/3,d=R*(2.2-1.5*u)*eo(k),p=[ax+cos(a)*d,ay+R*1.1-u*R*3.2+sin(a)*d*.3];if(p0&&sin(a)>-.5)tap(p0[0],p0[1],p[0],p[1],R*.17*(1-u*.7)*f,R*.17*(1-u*.7)*f,K_EMB[1+(s+i)%2]);p0=p;}}hal(ax,ay-R*2,R*3,'#ff8a2a',.7*k*f);sun(ax,ay-R*2.1,R*.95*bk(k)*(t<460?1:0),t,R_SUN);gather(ax,ay-R*2.1,R*3.2,22,q(t,30,420),K_EMB,sd);}
  {const u=q(t,460,tL-460);if(u>0&&u<1){const e=ei(u)*.4+u*.6,X=lerp(ax,bx,e),Y=lerp(ay-R*2.1,by,e),r=R*(.95+.35*u);beam(X-ux*R*3.6*min(1,u*3),Y-uy*R*3.6*min(1,u*3),X,Y,r*.85,R_FIR,{t,sp:.3,amp:120,tl:.85});sun(X,Y,r,t,R_SUN);sparks(X,Y,12,(t-460)%200,{sd:floor((t-460)/200)*29,sp:R*9,life:240,g:0,cols:K_EMB,w:1.4});}}
  // 활활 타는 큰 대(大)
  if(z>=0&&h<60){const k=bk(q(z,0,200)),S2=R/14*(1.95*k+.12*sin(t*.03)+.25*q(z,330,126));if(z<150)boom(bx,by,R*3.2*(.6+.4*eo5(q(z,0,90))),13,sd,K_FIR,{lo:.45,ho:q(z,50,100)});wring(bx,by,R*(1+4.4*eo(q(z,0,420))),R*.42*(1-q(z,0,420))+.4,R_FIR,{er:q(z,130,290)});fring(bx,gy,R*2.4,R*.7,thin()?6:10,R*.3,R*1.7,t,R_FIR,sd+5,q(z,40,200));hal(bx,by,R*4.6,'#ff7a1f',.65);burnS(daiM(),bx,by+R*.1,S2,t,R_FIR,{k:1.05});sparks(bx,by,16,z%330,{sd:floor(z/330)*31+sd,sp:R*11,life:420,g:-R*12,w:1.5,cols:K_EMB,rx:R*1.8,ry:R*1.4});}
  if(h>=0){pop(t,tH,'#fff0c0',.7,130);if(h<200)burnS(daiM(),bx,by+R*.1,R/14*(2.2+1.1*eo(q(h,0,200))),t,R_FIR,{k:1.1-.75*q(h,30,170),er:.75*q(h,60,140)});if(h<240)boom(bx,by,R*3.4*(.6+.4*eo5(q(h,0,120))),16,sd,K_FIR,{lo:.42,ho:q(h,70,170)});blast(bx,by-R*.2,R*2.7,q(h,50,900),sd,R_EXP,R_SMK);wring(bx,gy,R*(1+5.4*eo(q(h,0,580))),R*.5*(1-q(h,0,580))+.4,R_FIR,{sy:.36,er:q(h,200,380),flow:7});crack(bx,gy,R*3.2,eo3(q(h,10,200)),sd+3,h>700?K_CRK.slice(0,1):K_CRK,{n:8,w:1.9});fring(bx,gy,R*2.8,R*.8,thin()?7:12,R*.32,R*1.8,t,R_FIR,sd+9,hump(q(h,100,980)));sparks(bx,by,42,h,{sd,sp:R*19,life:900,g:R*4,dr:2.5,w:1.8,ln:70,cols:K_EMB});if(h<170)bloom(bx,by,R*5.2,'#ffb850',1-h/170);}
 },[[tL,shk],[tH,shk],[tH+110,shk]]);
 return wait(1853);};

//# 용그림2
const R_PRL=ramp(['','#4a1058','#a83ab8','#f078d8','#ffb8ee','#ffe8fa','#ffffff'],[14,58,108,160,206,240]),K_PRL=['#4a1058','#c04ac8','#ff9ae8','#ffe0fa','#ffffff'].map(C),K_PSP=['#ffffff','#ffe0fa','#ff9ae8','#c04ac8'].map(C);
/* 길을 따라 굵어지는 리본. f(u)=[x,y,(앞뒤)] · u0 꼬리 ~ u1 머리 · side 1이면 앞쪽만, -1이면 뒤쪽만 */
function rib(f,u0,u1,w,cs,n,side){n=n||24;const P0=[];for(let i=0;i<=n;i++)P0.push(f(lerp(u0,u1,i/n)));const m=cs.length,wv=i=>{const v=i/n;return w*min(1,v*1.25)*min(1,(1-v)*6);};for(let l=0;l<m;l++)for(let i=1;i<=n;i++){if(side&&(P0[i][2]>0?1:-1)!==side)continue;const g=1-l/(m-.3),a=wv(i-1)*g,b=wv(i)*g;if(max(a,b)<.45&&l)continue;tap(P0[i-1][0],P0[i-1][1],P0[i][0],P0[i][1],a+.2,b+.2,cs[l]);}}
/* 찢어진 공간: 틈 너머로 별하늘이 보여요 */
const K_SPA=['#0a0626','#1c1052','#46208c','#a03cc0'].map(C);
const RFT=Float64Array.from({length:257},(_,i)=>pow(max(0,1-pow((i-128)/128,2)),.75));
function rift(x,y,a,L,w,t,sd,o){if(w<.4)return;const c=cos(a),s=sin(a),M=w*1.5+4,X=abs(c)*L+abs(s)*M,Y=abs(s)*L+abs(c)*M,sl=abs(s)>.02,t1=t*.018,t2=t*.02,tw=(t*.01);
 for(let py=max(0,floor(y-Y)),y1=min(H-1,ceil(y+Y));py<=y1;py++){let A=max(0,floor(x-X)),B=min(W-1,ceil(x+X));if(sl){const m=x+(py-y)*c/s,h=abs(M/s);A=max(A,floor(m-h));B=min(B,ceil(m+h));}
  const dy=py-y,r1_=((py+t*.012)&127)<<7,r2=((py*1.3)&127)<<7;for(let px=A,i=py*W+A;px<=B;px++,i++){const dx=px-x,u=(dx*c+dy*s)/L;if(u<-1||u>1)continue;const v=-dx*s+dy*c,e=v<0?-v:v;if(e>M)continue;const lim=w*RFT[(u*128+128.5)|0]+(N8[(((u*L*1.6+sd)|0)&127)<<7|(v>0?90:20)]/255-.4)*w*.55*(1-u*u);if(e>lim+2.2)continue;
   if(e>lim+.8){D[i]=K_PRL[1];continue;}if(e>lim-1.1){D[i]=K_PRL[4];continue;}if(e>lim-2.4){D[i]=K_PRL[2];continue;}const h=(px*73+py*151+((px*py)&63)*7)&1023;if(h>1006){D[i]=((tw+h)|0)%5?WHT:K_PRL[2];continue;}
   const n=N32[r1_|((px-t1)&127)]*.6+N16[r2|((px*1.3+t2)&127)]*.4;D[i]=K_SPA[n>182?3:n>142?2:n>104?1:0];}}}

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

//# 달그림2
const R_MNL=ramp(['','#3a2a7a','#7a5ac8','#c88ae8','#ffc0dc','#fff0d8','#ffffff'],[14,58,108,160,206,240]),K_MNB=['#5a3aa8','#c88ae8','#ffc0dc','#fff0d8','#ffffff'].map(C),K_MNS=['#ffffff','#fff0d8','#ffc0dc','#c88ae8'].map(C),K_AUR=[['#2fd8b0','#8affd8'],['#8a6af0','#c8b0ff'],['#ff7ac0','#ffc8e4']].map(a=>a.map(C));
/* 초승달 (크게): 결이 있는 달 조각 */
let CRM=null;const cresS=()=>CRM||(CRM=bakeSpr(50,50,()=>{shade(0,0,49,49,(x,y)=>{const dx=x-24.5,dy=y-24.5,d=hypot(dx,dy),e=hypot(dx-9.5,dy+5.5);if(d>24||e<19.4)return 0;if(d>22.8||e<20.6)return C('#7a5ac8');const v=(-dx*.5-dy*.6)/24+(N16[((y*2)&127)<<7|((x*2)&127)]/255-.5)*.5;return C(v>.42?'#ffffff':v>.12?'#fff4dc':v>-.15?'#ffe0cc':'#f0b4d0');});}));
/* 오로라 장막 */
function aurora(x0,x1,yb,h,t,a,sd){for(let l=0;l<3;l++){const cs=K_AUR[l];for(let x=max(0,floor(x0));x<=min(W-1,x1);x++){const u=(x-x0)/(x1-x0),ed=sin(u*PI),b=yb-l*h*.13+sin(x*.07+t*.0021+l*2+sd)*h*.12+sin(x*.17-t*.0032+l)*h*.05,n=N16[((l*40+t*.006)&127)<<7|((x*2.2+t*.016*(l%2?-1:1)+640)&127)]/255,L=h*(.45+.55*n)*ed;for(let y=max(0,ceil(b-L)),e=min(H-1,floor(b));y<=e;y++){const v=(b-y)/L,k=(1-v)*(v<.06?v/.06:1)*(.35+.65*n)*a*.62;if(k>.03)bl(y*W+x,v<.2?cs[1]:cs[0],k);}}}}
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

//# 마음그림
const K_PSC=['#3d0a56','#dd35ae','#ff76c8','#ffc4e6','#ffffff'].map(C),R_MIS=ramp(['#9a8ad8','#c0b0f0','#e2d4fc','#f8eeff','#ffffff']),R_MIK=ramp(['#6a58b0','#6a58b0']),R_MS2=ramp(['','#6a58b0','#a894e8','#d8c0fa','#ffd8f0','#fff4fc','#ffffff'],[14,54,100,150,200,236]),K_MSP=['#ffffff','#ffd8f0','#d8c0fa','#a894e8'].map(C),FEP=reS(FEA,v=>v===C('#3a5a8a')?C('#8a5aa8'):v===C('#d8ecff')?C('#ffe4f4'):v===C('#9cc4ee')?C('#ffb8dc'):v),K_HRT=['#7a0a3a','#e8306a','#ff6a9a','#ffb0c8','#ffffff'].map(C),K_HSP=['#ffffff','#ffc8dc','#ff6a9a','#e8306a'].map(C);
/* 뭉게구름 공 */
function cloud(x,y,r,t,sd,rp){for(let l=0;l<2;l++)for(let i=0;i<9;i++){const a=i/8*TAU+t*.0016,o=i===8?0:.56,z=r*(.52+.12*r1(i+sd))*(i===8?1.35:1);puff(x+cos(a)*r*o,y+sin(a)*r*o*.86,z+(l?0:1.3),.2,l?rp:R_MIK,i*3+sd,{grow:1,nz:N16,dx:t*.012});}}
/* 하트 */
const HP=[];for(let i=0;i<40;i++){const a=i/40*TAU,s=sin(a);HP.push([s*s*s,-(13*cos(a)-5*cos(2*a)-2*cos(3*a)-cos(4*a))/16+.06]);}
function heart(x,y,r,ro,cs){if(r<2){pset(x,y,cs[2]);return;}const c=cos(ro),s=sin(ro),f=(k,ox,oy)=>HP.map(p=>{const u=p[0]*k+ox,v=p[1]*k+oy;return[x+u*c-v*s,y+u*s+v*c];});poly(f(r+1.3,0,0),cs[0]);poly(f(r,0,0),cs[1]);poly(f(r*.86,-r*.05,-r*.07),cs[2]);if(r>=4){const p=(u,v)=>[x+u*c-v*s,y+u*s+v*c],a=p(-r*.48,-r*.42);disc(a[0],a[1],r*.2,cs[3]);const b=p(-r*.52,-r*.47);disc(b[0],b[1],r*.1,cs[4]);}}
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

//# 노래그림
const R_TER=ramp(['','#3d0a56','#a02aa8','#f05ac8','#ffa8e4','#ffe4f8','#ffffff'],[14,58,108,160,206,240]),K_TER=['#2a0640','#7a1c8c','#c83ab0','#ff7ad0','#ffc8ec','#ffffff'].map(C);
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

//# 바위그림
const K_ERT=['#ffffff','#ffe0a0','#e0b070','#a88a66'].map(C),K_CRG=['#1f1008','#c8541a','#ffb43a','#fff0b0'].map(C),K_CRD=['#1f1008','#3a2416'].map(C);
const dust=(x,y,R,k,n,sd)=>foam(x,y,R*(.5+1*eo(k)),R*.34,k,n,R*.5,R_DST,sd);

//# 기본그림
/* 기본 기술(속성마다 하나씩)에 쓰는 색과 작은 그림 */
const BK={nrm:['#7a4412','#ffa92a','#ffe08a','#fffbe8','#ffffff'],nsp:['#ffffff','#fff3b8','#ffc94a','#c98a3a'],fsp:['#ffffff','#fff0a0','#ffa62a','#e8481c'],hit:['#7a1408','#ff6a1c','#ffc93a','#fff6cc','#ffffff'],
 clw:['#0c0916','#43346e','#b4a2ec','#ffffff'],bsp:['#ffffff','#c8bcf0','#8a76c4','#3a2c5c'],ssp:['#ffffff','#fff2b0','#ffc94a','#ff8a2a'],fry:['#a02a70','#ff6ab4','#ffb4dc','#ffe8f6','#ffffff'],frs:['#ffffff','#ffe8f6','#ffb4dc','#ff6ab4'],
 psa:['#ffffff','#ffd0ea','#ff76c8','#dd35ae'],psb:['#3d0a56','#dd35ae','#ff8ad0','#ffe0f2','#ffffff'],drs:['#ffffff','#ddd2ff','#a48cff','#6a4af0'],gsp:['#ffffff','#e4d6ff','#a884f4','#5c34b4'],isp:['#ffffff','#d8f6ff','#8ad4ff','#3b86dc'],
 wsp:['#ffffff','#d6f6fb','#8fd6ea','#3f95bf'],esp:['#ffffff','#fff8b0','#ffe64a','#ffb300'],rsp:['#ffffff','#f4e2b0','#d0ac70','#8a6a40'],tsp:['#ffffff','#eab0ff','#b04cf0','#6a1fb0'],gld:['#8a4a00','#ffb020','#ffe45a','#ffffff'],stl:['#26304c','#7f94bf','#d3e0f6','#ffffff'],wnd:['#2f86b8','#8fd6ea','#e2fbff','#ffffff'],grn:['#0c3b22','#38b842','#c8f58a','#ffffff'],bug:['#2a2c08','#8aa010','#f0ea4a','#fff6c0']};
for(const i in BK)BK[i]=BK[i].map(C);
/* 깔끔한 칼자국: 가운데 (x,y) · a 방향 · L 길이 · w 굵기 · h0~h1 그어진 구간 · cs 바깥→안 색 · cv 휨 */
function cut(x,y,a,L,w,h0,h1,cs,cv){if(h1-h0<.05)return;const c=cos(a),s=sin(a),n=16;for(let l=0;l<cs.length;l++){const g=1-l/(cs.length+.1),A=[],B=[];for(let i=0;i<=n;i++){const e=i/n,u=h0+(h1-h0)*e,z=u*2-1,k=w*g*pow(max(0,1-z*z),.75)*pow(max(0,sin(PI*min(1,e*.95+.025))),.45)+(l?0:.7),V=(cv||0)*L*(1-z*z),U=z*L*.5;A.push([x+c*U-s*(V+k),y+s*U+c*(V+k)]);B.push([x+c*U-s*(V-k*.55),y+s*U+c*(V-k*.55)]);}poly(A.concat(B.reverse()),cs[l]);}}
//# 기본기술
/* 두 번째 속성이 있으면 색을 그쪽으로 살짝 돌려요 (한 번 만든 색은 기억해 둬요) */
const hueTo=(c,m,am)=>{const hsl=v=>{const r=(v&255)/255,g=(v>>>8&255)/255,b=(v>>>16&255)/255,M=max(r,g,b),n=min(r,g,b),l=(M+n)/2,d=M-n;let h=0,s=0;if(d>0){s=l>.5?d/(2-M-n):d/(M+n);h=M===r?(g-b)/d+(g<b?6:0):M===g?(b-r)/d+2:(r-g)/d+4;}return[h*60,s,l];},A=hsl(c),B=hsl(m);let d=B[0]-A[0];if(d>180)d-=360;if(d<-180)d+=360;const h=((A[0]+(B[1]<.12?0:cl(d,-am,am)))%360+360)%360/360,s=A[1],l=A[2],Q=l<.5?l*(1+s):l+s-l*s,p=2*l-Q,f=t=>{t=(t+1)%1;return round((t<1/6?p+(Q-p)*6*t:t<.5?Q:t<2/3?p+(Q-p)*(2/3-t)*6:p)*255);};return(0xff000000|f(h-1/3)<<16|f(h)<<8|f(h+1/3))>>>0;};
const RX=new Map(),re=(k,v)=>{if(!k||!k.mx)return v;let m=RX.get(v);if(!m)RX.set(v,m=new Map());let r=m.get(k.mx);if(!r){const M=C(k.mx),f=c=>c?hueTo(c,M,24):0;r=v.d?reS(v,f):v.map(f);m.set(k.mx,r);}return r;};
/* 기본 기술 한 번에 쓰는 값: U 상대 크기(칸) · z 세기에 따른 크기 · mx 두 번째 속성 불똥 색 */
const mkB=(k,pw,cb)=>{const S=F.S(),big=pw>=1,rd=typeof CLASS_RAID!=='undefined'&&CLASS_RAID.isActive&&CLASS_RAID.isActive();return{k,S,K:F.K(),big,cb:!!cb,z:(big?min(1.42,.84+.22*pw)*(cb?1.08:1):.64)*(rd?.8:1),sd:Math.random()*900|0,mx:k.mx?[WHT,mixC(C(k.mx),WHT,.45),C(k.mx)]:null,R:v=>re(k,v)};};
/* 불똥: 두 번째 속성이 있으면 셋 중 하나는 그 색이에요 */
const sp2=(o,x,y,n,t,e)=>{const m=o.mx?ceil(n*.36):0;sparks(x,y,n-m,t,e);if(m)sparks(x,y,m,t,Object.assign({},e,{cols:o.mx,sd:(e.sd||0)+311,w:(e.w||1)*1.15}));};
/* 맞는 순간: 속성마다 다른 마무리. x,y 상대 가운데 · g 발밑 · up 치는 방향(-1 위로) */
const BBU={
 fist:[540,(o,t)=>{const{x,y,U,z,sd,big,up}=o,R=U*z;dust(x,o.g+U*.1,R*1.15,q(t,40,480),big?6:4,sd);if(t<260)boom(x,y,R*2.15*(.45+.55*eo3(q(t,30,120))),10,sd,[C('#a8440c'),C('#ffc93a'),C('#fff6b8'),WHT],{lo:.44,ho:q(t,150,110),st:[1,.87,.66,.42]});if(t>30&&t<220)for(let i=0;i<10;i++){const a=(i+.5)/10*TAU,k=(t-30)/190,d=R*(1.7+1.2*eo(k));tap(x+cos(a)*d,y+sin(a)*d,x+cos(a)*(d+R*.8*(1-k)),y+sin(a)*(d+R*.8*(1-k)),1,.3,BK.fsp[i&1]);}
  const s=U*z*1.7/20*(t<60?1.8-.8*q(t,0,60):1),sh=t>=60&&t<170?(floor(t/28)&1?1:-1):0,py=y-up*R*(t<60?.7*(1-q(t,0,60)):0)+up*R*.1;if(t<330)spr(FIST,x+sh,py-(t>230?-up*0:0),{sc:s,rot:up>0?PI:0,er:q(t,220,110)});sp2(o,x,y,big?16:8,t-30,{sd,sp:U*12*z,life:420,g:U*9,cols:BK.fsp,w:1.4});if(t<150)bloom(x,y,R*1.7,'#ffc93a',.45*(1-t/150));}],
 rockfall:[600,(o,t)=>{const{x,y,U,z,sd,big}=o,R=U*z;if(t<430)crack(x,o.g+U*.1,R*1.8*(1-.5*ei(q(t,290,140))),eo(q(t,0,100)),sd,t<290?K_CRG.slice(0,2):K_CRD,{n:7,sy:.34,w:1.6*(1-.6*q(t,290,140))});dust(x,o.g+U*.1,R*1.4,q(t,0,540),big?8:4,sd);if(t<150)boom(x,y+U*.3,R*1.75*(.55+.45*eo(t/150)),9,sd,K_BM0,{lo:.42,ho:q(t,60,90)});bits(x,y,big?12:6,t,{sd,sp:U*13*z,g:U*38,life:600,dr:.7,a0:-PI/2,aw:3,rx:R*.5},(X,Y,r,i)=>rock(X,Y,U*(.13+.2*r1(sd+i))*z,i,r,K_RCK));sp2(o,x,y,big?8:4,t,{sd,sp:U*11*z,life:360,g:U*16,cols:BK.rsp,w:1.3});}],
 claw:[540,(o,t)=>{const{x,y,U,z,sd,big,up}=o,R=U*max(.84,z),m=big?7:4;hal(x,y,R*(2.2+.8*eo(q(t,0,300))),'#140c26',.8*min(1,t/50)*(1-q(t,260,280)));for(let i=0;i<m;i++){const a=(i+r1(sd+i))/m*TAU,u=q(t,i*12,420);if(u>0&&u<1)tend(x+cos(a)*R*(.9+.6*u),y+sin(a)*R*(.8+.5*u),a-.6,R*(.7+.5*r1(sd+i*3))*sin(PI*u),R*.13,t,sd+i,K_BTN);}for(let j=0;j<(big?2:1);j++){const s=t-j*185;if(s<0||s>250)continue;const a=(j?-PI+1:-1)*(up<0?1:-1);for(let i=-1;i<=1;i++){const p=s-(i+1)*14,L=R*(3.5-.5*abs(i))*(j?.9:1),dx=-sin(a)*i*R*.68,dy=cos(a)*i*R*.68;cut(x+dx,y+dy,a,L,R*.27*(j?.9:1),ei(q(p,95,110)),eo(q(p,0,85)),BK.clw,j?-.07:.07);}}
  sp2(o,x,y,big?13:6,t,{sd,sp:U*11*z,life:360,g:U*3,cols:BK.bsp,w:1.3});if(t<120)bloom(x,y,R*1.5,'#c8bcf0',.35*(1-t/120));}]
};
const K_BTN=['#0a0618','#2c2050','#6a58b0'].map(C),K_BM0=['#5a3818','#e0a050','#ffe8b0','#ffffff'].map(C);
/* 하늘·땅에서 시작하는 기술 */
const drawRocks=(o,t)=>{const{x,y,U,z,sd,T,big}=o,n=big?4:2;for(let i=0;i<n;i++){const last=i===n-1,f=T*.62,st=(T-f)*(n>1?i/(n-1):1),k=(t-st)/f,ox=last?0:(i%2?-1:1)*U*(.75+.3*r1(sd+i)),r=U*z*(last?.72:.44+.1*r1(sd+i*3));if(k<=0)continue;const gy=y+U*(last?.35:.75);if(k<1){const e=ei(k),Y=lerp(-r*1.5,gy-r*.6,e),X=x+ox+(1-e)*U*(i%2?-1:1)*.8;ellA(x+ox,gy+r*.3,r*(.4+.7*k),r*.3*(.4+.7*k),C('#1a120a'),.5*k);for(let j=-1;j<=1;j++)tap(X+j*r*.6,Y-r*1.1,X+j*r*.6+(1-e)*2,Y-r*(1.8+1.6*k+(j?0:.7)),1.2,.3,K_ERT[1+abs(j)]);rock(X,Y,r,sd%7+i,sd+t*.009*(i%2?1:-1),K_RCK);}else if(!last){const s=t-st-f;dust(x+ox,gy,r*1.3,q(s,0,360),4,sd+i);bits(x+ox,gy-r*.4,6,s,{sd:sd+i*9,sp:U*9,g:U*34,life:400,a0:-PI/2,aw:2.6},(X,Y,ro,j)=>rock(X,Y,r*.3,j,ro,K_RCK));}}};
/* 게임이 부르는 자리: 예전 함수와 이름·기다리는 시간이 같아요. 여기 없는 속성은 예전 그림(index.html)이 그대로 나와요 */
const OB={skBurst:window.skBurst,skRockFall:window.skRockFall},soft=(n,f)=>(RAW[n]=f)&&function(...a){try{if(!window.__sim)return f.apply(this,a);}catch(e){console.warn('sigfx2',n,e);}return OB[n].apply(this,a);};
if(typeof OB.skBurst==='function'){
 window.skBurst=soft('skBurst',(k,el,pw,cb)=>{if(!el)return;const f=BBU[k.fx];if(!f)return OB.skBurst(k,el,pw,cb);const o=mkB(k,pw,cb),c=center(el),r=zRect(el);o.x=c[0]/o.S;o.y=c[1]/o.S;o.U=max(24,skCap(min(r.width,r.height)/2,44,62))/o.S;o.g=o.y+o.U*.85;o.up=c[1]<VH()/2?-1:1;play(f[0],t=>{f[1](o,t);if(o.big)pop(t,0,'#ffffff',.13,130);if(o.cb)bits(o.x,o.y,7,t,{sd:o.sd+50,sp:o.U*11,g:o.U*13,life:640,dr:1.4},(X,Y,ro,i,u)=>spr(ST3,X,Y,{rot:ro,sc:o.K,er:q(u,.7,.3)}));});});
 window.skRockFall=soft('skRockFall',(k,x,y,pw)=>{const o=mkB(k,pw);o.x=x/o.S;o.y=y/o.S;o.U=14*o.K;o.T=pw>=1?395:305;play(o.T+380,t=>drawRocks(o,t));});
}
/*FX-END*/
/* 예전 이펙트를 새 그림으로 바꾸기 (기다리는 시간은 예전과 같아요) */
/* 단체 보스전(mini)에서는 다음 문제가 바로 뜨니까, 맞은 뒤 흩어지는 장면을 1.9배로 빨리 지나가게 해요 */
/* 기 모으기를 생략하는 자리(단체 보스전 선생님 화면 · 거다이맥스 일제 공격)에서는 이 시각(ms)부터 그려요. sig-sfx.js 시각표의 발사 순간 바로 앞이에요 */
const NCT={shadowball:590,mistball:430,spacialrend:315,moonlight:510,tapulele:450,munkidori:510,daimonji2:410};
Object.keys(FX).forEach(k=>{const old=SIGFX[k];SIGFX[k]=function(c){LN=c&&c.nocharge?NCT[k]|0:0;LT=c&&c.mini?1.9:1;try{return FX[k](c);}catch(e){console.warn('sigfx2',k,e);return old?old.call(this,c):wait(900);}finally{LN=0;LT=1;}};});

/* ---------- 몰래 연습 ----------
   브라우저는 처음 쓰는 그림 코드를 그 자리에서 준비하느라 잠깐 멈칫해요. 그래서 전투에 나온 몬스터의 기술을
   화면이 쉬는 틈에 작은 연습판에 미리 그려 봐요. 화면·소리·점수에는 아무 영향이 없어요 */
if(typeof window!=='undefined'){const DONE=new Set(),Q=[],nop=()=>{},N=14;let DB=null,on=0;
 const dry=f=>{const o=[W,H,D,POST],sv={};for(const n of['halo','fill','blend','blit']){sv[n]=P[n];P[n]=nop;}try{W=100;H=170;D=DB||(DB=new Uint32Array(W*H));POST=[];f();}catch(e){}finally{[W,H,D,POST]=o;for(const n in sv)P[n]=sv[n];}};
 const fake=(x,y,S)=>({getBoundingClientRect:()=>({left:(x-14)*S,top:(y-14)*S,width:28*S,height:28*S})});
 const make=k=>{const S=F.S(),o=DRY=[],a=[50*S,130*S],b=[50*S+1,42*S],e=fake(50,42,S);try{if(k.sig){if(FX[k.fx])FX[k.fx]({x0:a[0],y0:a[1],x1:b[0],y1:b[1],R:14*S,pw:1.25,cb:false,epic:false,k,toEl:null,fromEl:null,sf:0});}
   else if(BBU[k.fx]&&RAW.skBurst){if(k.m==='sky')RAW.skRockFall(k,b[0],b[1],1.25);RAW.skBurst(k,e,1.25,false);}}catch(x){}DRY=null;for(let i=0;i<o.length;i+=2)Q.push([o[i],o[i+1],0]);};
 const want=id=>{try{const k=skillMix(id),key=(k.sig?'':'*')+k.fx;if(DONE.has(key))return;DONE.add(key);dry(()=>make(k));}catch(e){}};
 const idle=f=>window.requestIdleCallback?requestIdleCallback(f,{timeout:4000}):setTimeout(f,90),go=()=>{if(!on&&Q.length){on=1;idle(step);}};
 const step=()=>{on=0;if(document.hidden||(SHM&&!SHM.off)||window.__skFxN>0)return;const t0=performance.now();while(Q.length&&performance.now()-t0<3){const g=Q[0];dry(()=>g[0](g[1]*(g[2]+.5)/N));if(++g[2]>=N)Q.shift();}go();};
 const look=()=>{try{if(document.hidden||window.__sim||!AN||(SHM&&!SHM.off))return;if(!Q.length){if(typeof B!=='undefined'&&B&&!B.over){for(const v of Object.values(B))if(v&&Array.isArray(v.board)){for(const u of v.board)if(u&&u.id)want(u.id);if(v===B.me)for(const u of v.hand||[])if(typeof u==='number'||typeof u==='string')want(+u);}}else if(typeof partnerId==='function')want(partnerId());}go();}catch(e){}};
 if(!window.__sim)setInterval(look,1500);}
})();
