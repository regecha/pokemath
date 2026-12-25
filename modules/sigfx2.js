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
const q=(t,a,d)=>t<=a?0:t>=a+d?1:(t-a)/d,eo=k=>1-(1-k)*(1-k),eo3=k=>1-(1-k)*(1-k)*(1-k),eo5=k=>1-pow(1-k,5),ei=k=>k*k,ei3=k=>k*k*k,eio=k=>k<.5?2*k*k:1-2*(1-k)*(1-k),bk=k=>{const u=k-1;return 1+2.7*u*u*u+1.7*u*u;},hump=k=>sin(k*PI);
/* 고정 난수표 (같은 번호는 늘 같은 값) */
const RT=new Float32Array(2048);{let s=20261225;for(let i=0;i<2048;i++){s=(Math.imul(s,1103515245)+12345)&0x7fffffff;RT[i]=(s>>8)/0x7fffff;}}
const r1=i=>RT[(i*7+13)&2047],rr=(i,a,b)=>a+(b-a)*RT[(i*7+13)&2047];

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
function prep(){if(AN)return;N32=noise(32,4,11);N16=noise(16,3,23);N8=noise(8,2,37);N4=noise(4,1,53);const a=new Uint8Array(65536);DS=new Float32Array(65536);for(let y=0;y<256;y++)for(let x=0;x<256;x++){const dx=x-128,dy=y-128,i=y<<8|x;DS[i]=sqrt(dx*dx+dy*dy);a[i]=((atan2(dy,dx)/TAU+1)*256)&255;}AN=a;}

/* ---------- 그림판 ---------- */
let W=0,H=0,D=null,IM=null,CV=null,CX=null,POST=[];
function begin(){const S=F.S(),w=ceil(VW()/S),h=ceil(VH()/S);if(w!==W||h!==H||!CV){W=w;H=h;CV=document.createElement('canvas');CV.width=w;CV.height=h;CX=CV.getContext('2d',{willReadFrequently:true});IM=CX.createImageData(w,h);D=new Uint32Array(IM.data.buffer);}D.fill(0);POST=[];}
function end(){CX.putImageData(IM,0,0);P.blit(CV,0,0);if(POST.length){P.blend('lighter');for(const h of POST)P.halo(h[0],h[1],h[2],h[3],h[4]);P.blend();}}
/* 빛무리: hal=그림 뒤에 깔리는 빛, bloom=그림 위로 번지는 빛 (색마다 한 장씩 구워 둔 그림이라 가벼워요) */
const hal=(x,y,r,c,a)=>{P.halo(x,y,r,c,a);},bloom=(x,y,r,c,a)=>{if(a>.03&&POST.length<14)POST.push([x,y,r,c,a]);};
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
function tap(x0,y0,x1,y1,w0,w1,c){const L=max(abs(x1-x0),abs(y1-y0)),n=max(1,ceil(L));for(let i=0;i<=n;i++){const u=i/n,r=w0+(w1-w0)*u,x=x0+(x1-x0)*u,y=y0+(y1-y0)*u;if(r<=.75)pset(x,y,c);else if(r<=1.3)rect(x-.5,y-.5,2,2,c);else disc(x,y,r,c);}}
function poly(pts,c){const n=pts.length;if(n<3)return;let a=1e9,b=-1e9;for(let i=0;i<n;i++){const y=pts[i][1];if(y<a)a=y;if(y>b)b=y;}a=max(0,ceil(a-.5));b=min(H-1,floor(b+.5));const xs=[];
 for(let j=a;j<=b;j++){xs.length=0;const yy=j+.01;for(let i=0;i<n;i++){const p=pts[i],r=pts[(i+1)%n];if((p[1]<=yy)!==(r[1]<=yy))xs.push(p[0]+(yy-p[1])/(r[1]-p[1])*(r[0]-p[0]));}
  if(xs.length>2)xs.sort((u,v)=>u-v);else if(xs.length===2&&xs[0]>xs[1])xs.reverse();for(let i=0;i+1<xs.length;i+=2)hspan(j,round(xs[i]),round(xs[i+1]),c);}}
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
function wring(x,y,r,w,rp,o){o=o||{};const sy=o.sy||1,er=(o.er||0)*256,fl=o.flow||0,nz=o.nz||N16,wb=o.wb==null?.5:o.wb,R=min(126,ceil(r+w)),Ry=min(126,ceil(R*sy));if(r<1)return;x=round(x);y=round(y);const a0=o.a0,a1=o.a1;
 for(let j=-Ry;j<=Ry;j++){const yy=y+j;if(yy<0||yy>=H)continue;const jj=j/sy,ju=round(jj);if(ju<-127||ju>127)continue;const b=(ju+128)<<8,rw=yy*W+x,in2=(r-w*2)*(r-w*2),jq=jj*jj;for(let i=-R;i<=R;i++){const xx=x+i;if(xx<0||xx>=W)continue;const dq=i*i+jq;if(dq<in2)continue;const k=b|(i+128),d=sy===1?DS[k]:sqrt(dq);if(d>r+w)continue;const a=AN[k];if(a0!=null){const z=(a-a0)&255;if(z>a1)continue;}const n=nz[(fl&127)<<7|((a+(jj>0?0:0))&127)],ww=w*(1-wb+wb*n/128),e=abs(d-r);if(e>ww)continue;if(er&&nz[((d*3+40)&127)<<7|((a*2)&127)]<er)continue;const c=rp[min(255,(1-e/ww)*255)|0];if(c)D[rw+i]=c;}}}
/* 휘두르는 베기 자국(초승달): a0 시작 각도(0~255) · sw 도는 양(±) · k 그어진 정도 0~1 · tk 꼬리 지워진 정도 0~1 */
function slash(x,y,r,a0,sw,w,k,tk,rp,o){o=o||{};if(k<=tk)return;const sy=o.sy||1,er=(o.er||0)*256,R=min(126,ceil(r+1)),dir=sw<0?-1:1,A=abs(sw);x=round(x);y=round(y);const ro=o.ro||0,cr=cos(ro),sr=sin(ro);
 for(let j=-R;j<=R;j++){const yy=y+j;if(yy<0||yy>=H)continue;const rw=yy*W+x;for(let i=-R;i<=R;i++){const xx=x+i;if(xx<0||xx>=W)continue;let u=i,v=j;if(ro){u=i*cr+j*sr;v=-i*sr+j*cr;}if(sy!==1){v/=sy;if(v<-127||v>127)continue;}const b=(round(v)+128)<<8|(round(u)+128);if(b<0||b>65535)continue;const d=DS[b];if(d>r||d<r-w*1.6)continue;const z=(((AN[b]-a0)*dir)&255)/A;if(z>k||z<tk)continue;const m=(z-tk)/(1-tk),ww=w*pow(sin(PI*min(1,m*.92+.04)),.7)*(.35+.65*(z/k)),e=(r-d)/ww;if(e>1)continue;if(er&&N8[((d*3)&127)<<7|(AN[b]&127)]<er*(1.4-z))continue;const c=rp[min(255,(1-e)*255*(.55+.45*(z/k)))|0];if(c)D[rw+i]=c;}}}
/* 빔: 어느 방향이든. w 반폭 · t 흐르는 시간 · hd 머리 부풀림 · tl 꼬리 가늘기 · fu 결 길이 */
function beam(x0,y0,x1,y1,w,rp,o){o=o||{};const dx=x1-x0,dy=y1-y0,L=hypot(dx,dy);if(L<1||w<.5)return;const ux=dx/L,uy=dy/L,t=o.t||0,sp=o.sp==null?.12:o.sp,am=(o.amp==null?60:o.amp)/128,fu=o.fu||1,fv=o.fv||2,nz=o.nz||N16,tl=o.tl==null?.12:o.tl,hd=o.hd||0,rd=o.rd==null?1:o.rd,M=w*(1.35+hd),X0=max(0,floor(min(x0,x1)-M)),X1=min(W-1,ceil(max(x0,x1)+M)),Y0=max(0,floor(min(y0,y1)-M)),Y1=min(H-1,ceil(max(y0,y1)+M)),sh=t*sp,tw=o.tw||0,wf=o.wf;
 for(let j=Y0;j<=Y1;j++){let u=(X0-x0)*ux+(j-y0)*uy,v=-(X0-x0)*uy+(j-y0)*ux;const rw=j*W;for(let i=X0;i<=X1;i++,u+=ux,v-=uy){if(u<0||u>L+w*rd)continue;let ww=w;const s=u/L;if(s<tl)ww*=sqrt(s/tl);if(u>L){const e=(u-L)/(w*rd);ww*=sqrt(max(0,1-e*e));}if(hd){const z=(L-u)/(w*2.4);if(z<1&&z>-1)ww*=1+hd*(1-z*z);}if(wf)ww*=wf(s,u);const e=abs(v)/(ww+.01);if(e>1.3)continue;const n=nz[((u*fu-sh)&127)<<7|((v*fv+64+u*tw)&127)],vv=255*(1.06-e)+(n-128)*am*(.45+e);if(vv<0)continue;const c=rp[vv>255?255:vv|0];if(c)D[rw+i]=c;}}}
/* 불길: 바닥 (x,y)에서 위로 h만큼. w 반폭 · t 시간 · ln 기울기 · up -1이면 위, 1이면 아래로 */
function flame(x,y,w,h,t,rp,o){o=o||{};const sd=(o.sd||0)*37,up=o.up||-1,le=o.lean||0,am=o.amp==null?1:o.amp,sp=o.sp||.09,ro=round(y),n1=o.nz||N16;if(h<2)return;for(let j=0;j<=h;j++){const yy=ro+up*j;if(yy<0||yy>=H)continue;const v=j/h,sw=sin(t*.012+j*.16+sd)*w*.16*v,cx=x+le*v*v*h+sw,ww=w*(1-v*.35)*(j<w*.5?.72+.28*sqrt(j/(w*.5)):1),a=max(0,ceil(cx-ww*1.2)),b=min(W-1,floor(cx+ww*1.2)),ny=((j*1.1-t*sp*(-1)*(-1))|0),rw=yy*W;for(let i=a;i<=b;i++){const e=abs(i-cx)/ww,n=n1[((j-t*sp)&127)<<7|((i+sd+64)&127)],m=N8[((j*2-t*sp*2.1)&127)<<7|((i*2+sd)&127)],vv=255*((1-e*e)*1.18-v*.95)+((n*.65+m*.35)-128)*am*(.55+v*1.05);if(vv<=0)continue;const c=rp[vv>255?255:vv|0];if(c)D[rw+i]=c;}}}
/* 뭉게 연기·폭발 구름: k 0~1 (커졌다가 구멍이 나며 흩어져요) */
function puff(x,y,r,k,rp,sd,o){o=o||{};if(k<=0||k>=1)return;const R=r*(o.grow==null?(.45+.55*eo3(k)):o.grow),er=max(0,(k-.35)/.65),lx=o.lx==null?-.45:o.lx,ly=o.ly==null?-.8:o.ly,Rr=min(126,ceil(R));x=round(x);y=round(y);const sx=(sd*53+(o.dx||0))|0,sy=(sd*91+(o.dy||0))|0,nz=o.nz||N16,ht=(o.hot||0)*255;
 for(let j=-Rr;j<=Rr;j++){const yy=y+j;if(yy<0||yy>=H)continue;const rw=yy*W+x;for(let i=-Rr;i<=Rr;i++){const xx=x+i;if(xx<0||xx>=W)continue;const d=sqrt(i*i+j*j)/R;if(d>1)continue;const n=nz[((j+sy)&127)<<7|((i+sx)&127)];if(d>.62+.38*n/255)continue;if(er&&n+(1-d)*50<er*300)continue;let v=118+(i*lx+j*ly)/R*105+(n-128)*.55+ht*(1-d)*(1-k);v=v<0?0:v>255?255:v;const c=rp[v|0];if(c)D[rw+i]=c;}}}

/* ---------- 알갱이 묶음 (위치를 식으로 바로 계산해서 기억할 것이 없어요) ---------- */
/* 튀는 불똥·물방울: n개, t(ms) 지난 뒤. sp 속도(칸/초) · g 중력 · life(ms) · ln 꼬리 길이(ms) · cols 밝은 것부터 */
function sparks(x,y,n,t,o){if(t<0)return;const sd=o.sd||0,g=o.g==null?90:o.g,dr=o.dr==null?2.4:o.dr,ln_=o.ln==null?46:o.ln,cols=o.cols,m=cols.length,a0=o.a0==null?0:o.a0,aw=o.aw==null?TAU:o.aw,sy=o.sy||1;if(P.thin)n=ceil(n*.6);
 for(let i=0;i<n;i++){const z=sd+i*5,life=o.life*(.55+.6*r1(z)),k=t/life;if(k>=1)continue;const a=a0+(r1(z+1)-.5)*aw,s=o.sp*(.35+.85*r1(z+2)),ox=(o.rx||0)*(r1(z+3)-.5)*2,oy=(o.ry||0)*(r1(z+4)-.5)*2,f=T=>{const u=T/1000,e=dr?(1-Math.exp(-dr*u))/dr:u;return[x+ox+cos(a)*s*e,y+oy+sin(a)*s*e*sy+g*u*u*.5];},p=f(t),b=f(max(0,t-ln_*(1-k*.5))),c=cols[min(m-1,k*m|0)],w=(o.w||1)*(1-k)*(.6+.6*r1(z+6));tap(p[0],p[1],b[0],b[1],w,.3,c);if(w>1.1)pset(p[0],p[1],cols[0]);}}
/* 한 점으로 모여드는 기운 */
function gather(x,y,R,n,k,cols,sd,o){o=o||{};if(k<=0||k>=1)return;if(P.thin)n=ceil(n*.6);for(let i=0;i<n;i++){const z=sd+i*7,st=r1(z)*.55,u=(k-st)/(1-st);if(u<=0||u>=1)continue;const a=r1(z+1)*TAU+u*(o.tw==null?1.6:o.tw),d=R*(.6+.6*r1(z+2))*(1-u*u),u2=max(0,u-.09),a2=a-(u-u2)*(o.tw==null?1.6:o.tw),d2=R*(.6+.6*r1(z+2))*(1-u2*u2);tap(x+cos(a)*d,y+sin(a)*d*(o.sy||.9),x+cos(a2)*d2,y+sin(a2)*d2*(o.sy||.9),u<.7?.9:.5,.3,cols[i%cols.length]);}}
/* 떨어지는·날리는 조각(잎·꽃잎·깃털·파편): draw(x,y,rot,i,k)로 그려요 */
function bits(x,y,n,t,o,draw){if(t<0)return;const sd=o.sd||0,g=o.g==null?120:o.g,dr=o.dr==null?1.6:o.dr;if(P.thin)n=ceil(n*.65);for(let i=0;i<n;i++){const z=sd+i*9,life=o.life*(.65+.5*r1(z)),k=t/life;if(k>=1)continue;const a=(o.a0==null?0:o.a0)+(r1(z+1)-.5)*(o.aw==null?TAU:o.aw),s=o.sp*(.4+.8*r1(z+2)),u=t/1000,e=dr?(1-Math.exp(-dr*u))/dr:u;draw(x+(o.rx||0)*(r1(z+3)-.5)*2+cos(a)*s*e+(o.sway?sin(u*6+z)*o.sway*u:0),y+(o.ry||0)*(r1(z+4)-.5)*2+sin(a)*s*e+g*u*u*.5,r1(z+5)*TAU+u*(r1(z+6)-.5)*(o.sp2||14),i,k);}}

/* ---------- 틀 ---------- */
const mk=c=>{const S=F.S(),ax=c.x0/S,ay=c.y0/S,bx=c.x1/S,by=c.y1/S,L=hypot(bx-ax,by-ay)||1;return{S,ax,ay,bx,by,L,ux:(bx-ax)/L,uy:(by-ay)/L,ang:atan2(by-ay,bx-ax),v:by<=ay?-1:1,sc:cl(c.pw||1,.6,1.8),R:max(c.mini?8:14,c.R/S)*(c.rs||1),mini:!!c.mini,epic:!!c.epic,big:(c.pw||1)>=1,sd:Math.random()*900|0};};
const shk=()=>{try{shakeBoard();}catch(e){}};
const lift=(el,dy,ms)=>{try{if(el&&el.animate)el.animate([{transform:'none'},{transform:`translateY(${-dy}px) rotate(-2deg)`,offset:.35},{transform:`translateY(${-dy*.8}px) rotate(2deg)`,offset:.7},{transform:'none'}],{duration:ms,easing:'ease-in-out'});}catch(e){}};
/* 이펙트 하나 = 그림판 한 장. ev=[[시각,할 일],…] 은 그 시각이 되면 한 번 해요 (흔들림 등) */
function play(dur,draw,ev){prep();let i=0;ev=(ev||[]).slice().sort((a,b)=>a[0]-b[0]);F.add(0,dur,0,0,(P_,p)=>{const t=p.age;while(i<ev.length&&t>=ev[i][0]){const f=ev[i++][1];try{f();}catch(e){}}begin();try{draw(t);}finally{end();}},{nf:1});}
/* 화면 가라앉히기: a 진하기, t0~t1 동안 */
const dim=(t,c,a,t0,t1,m)=>{const k=min(q(t,t0,180),1-q(t,t1-260,260));if(k>0)P.fill(c,a*k*(m&&m.mini?.5:1));};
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
function foam(x,y,rx,ry,k,n,r,rp,sd){if(k<=0||k>=1)return;if(P.thin)n=ceil(n*.6);for(let j=0;j<n;j++){const a=(j+r1(sd+j))/n*TAU,u=.72+.4*r1(sd+j*3),z=k*(.8+.35*r1(sd+j*5));if(z>=1)continue;puff(x+cos(a)*rx*u,y+sin(a)*ry*u-r*.5*z,r*(.55+.6*r1(sd+j*7)),z,rp,j*3+sd,{nz:N8});}}
//# surf
/* 파도타기: 화면을 가로지르는 큰 파도가 솟아 상대에게 밀려가 부서져요 */
FX.surf=c=>{const m=mk(c),{ax,ay,bx,by,R,sd}=m,tH=1345,far=abs(by-ay)<R*2.2,v=far?-1:m.v,ys=far?by+R*3.4:ay-v*R*1.6,ye=by-v*R*.2;
 const F0=['#ffffff','#ecfbff','#c6eeff','#93d2fa','#5fa8e8'].map(C),B=['#0a2a78','#1246ae','#1b66d8','#2f8df2','#58b8ff','#8edcff','#c2f3ff'].map(C),SH=C('#04143c');
 const wave=(t,lag,amp,al)=>{const T=t-lag,k=q(T,60,tH-60),z=pow(k,1.55),out=q(T,tH,760),y0=lerp(ys,ye,z)+v*R*1.9*eo(out),hW=R*(.5+1.75*eo(q(T,0,tH*.8)))*amp*(1-out),ln_=R*(1.2+4.6*k)*amp,er=out*out*300;if(T<0||out>=1)return;
  const up=v<0,fr=T*.05,x0=0,x1=W-1,cr=new Float32Array(W);let lo=1e9,hi=-1e9;
  for(let x=0;x<W;x++){const e=(x-lerp(ax,bx,k))/W,bow=R*1.5*e*e*4*(1-k*.55);cr[x]=y0-v*bow+sin(x*.085+T*.0035+lag)*R*.16+sin(x*.21-T*.006)*R*.07;}
  if(up){ // 뒤에서 본 파도: 거품 마루 → 솟은 등줄기 → 뒤따르는 물판
   for(let x=x0;x<=x1;x++){const yc=cr[x],fm=R*(.34+.5*N8[((T*.02|0)&127)<<7|(x*1&127)]/255)*amp*(1-out*.6),top=ceil(yc-fm),bot=min(H-1,floor(yc+hW+ln_));
    for(let y=max(0,top);y<=bot;y++){const s=y-yc,i=y*W+x;let c;
     if(s<fm*.15){const n=N8[((y*1+fr*2)&127)<<7|(x&127)];c=n>150?F0[0]:n>86?F0[1]:n>34?F0[2]:F0[3];}
     else if(s<hW){const u=s/hW,n=N8[((y*.55-fr*3)&127)<<7|((x*2)&127)],g=u*5.6+(n-128)/128*1.1;c=n>214&&u<.75?F0[2]:B[cl(6-g|0,0,6)];if(u<.16&&n>90)c=F0[2];}
     else{const u=(s-hW)/ln_,n=N16[((y+fr)&127)<<7|(x&127)],w=abs(N16[((y*2-fr*1.6)&127)<<7|((x+40)&127)]-128);if(n<u*u*250+er)continue;c=w<9?F0[u<.35?2:3]:w<18?B[5]:n>190?B[3]:u<.3?B[1]:B[2];
      if(u>.25){bl(i,c,.86-u*.55);continue;}}
     if(er&&N8[(y&127)<<7|(x&127)]<er)continue;D[i]=c;}}
  }else{ // 앞에서 본 파도: 말린 거품 마루 → 속이 비치는 물벽 → 바닥 거품
   for(let x=x0;x<=x1;x++){const yb=cr[x],fm=R*(.3+.42*N8[((T*.02|0)&127)<<7|(x&127)]/255)*amp,top=ceil(yb-hW-fm),t2=max(0,ceil(yb-hW-ln_));
    for(let y=t2,b=min(H-1,floor(yb+fm*.7));y<=b;y++){const s=yb-y,i=y*W+x;let c;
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
  if(w&&k<1&&k>.05)for(let j=0;j<(P.thin?16:30);j++){const T0=(t+j*97)%520,ph=T0/520,x=r1(j*5+floor((t+j*97)/520))*W,y=w[0]+(v<0?0:-w[1])-R*(.3+1.5*r1(j*3+1))*(ph*2.2-ph*ph*2.4)*(.4+k);pset(x,y,j%3?F0[0]:F0[2]);if(j%4===0)pset(x,y+1,F0[1]);}
  // 부딪히는 순간: 물기둥이 솟고 물보라가 쏟아져요
  const h=t-tH;if(h>=0){const by0=by+R*1.05,g=eo(q(h,0,620));
   splash(bx,by0-R*.5,R*3.1,R*4.6,q(h,0,760),sd);splash(bx+R*.5,by0+R*.1,R*2.5,R*2.9,q(h,60,640),sd+5);
   wring(bx,by0,R*(1.2+4*g),R*.36*(1-g)+.6,R_FOM,{sy:.34,er:q(h,160,460),flow:7});
   foam(bx,by0,R*(1+2.7*g),R*(.35+.9*g),q(h,30,720),P.thin?10:18,R*.62,R_FOM,sd);
   sparks(bx,by0-R*1.6,54,h,{sd,sp:R*15,life:1000,a0:-PI/2,aw:2.6,g:R*26,dr:1.3,rx:R*1.8,w:1.7,ln:56,cols:[F0[0],F0[1],F0[2],B[5]]});}
  if(h>=0&&h<90)bloom(bx,by,R*4,'#dff6ff',.8*(1-h/90));
  if(k>.02&&k<1)hal(lerp(ax,bx,k),yc,R*5,'#4db8ff',.3*k);
 },[[tH,shk],[tH+130,shk],[tH+290,shk],[tH,()=>lift(c.toEl,14,560)]]);
 return wait(1360);};
//# 재질3
/* 모난 바위: sd마다 다른 모양, ro 회전. cs=[테두리,그늘,중간,밝은면,반짝] */
const K_RCK=['#2a1d16','#54402f','#7d6248','#a88a66','#d8bf96'].map(C),K_ICE=['#143a8c','#3f86d8','#7cc8fb','#c2f1ff','#ffffff'].map(C),K_LAV=['#2a0f12','#4d1f1c','#74332a','#a8583c','#ff9a3a'].map(C),K_STL=['#1c2440','#4a5878','#8492b4','#c2cde4','#ffffff'].map(C);
function rock(x,y,r,sd,ro,cs,o){o=o||{};if(r<1.2){pset(x,y,cs[2]);return;}const R=min(126,ceil(r+1)),V=[];for(let i=0;i<8;i++)V.push(r*(.74+.3*r1(sd*8+i)));x=round(x);y=round(y);const ra=(ro||0)/TAU*256+2560,hot=o.hot||0,am=o.crack;
 for(let j=-R;j<=R;j++){const yy=y+j;if(yy<0||yy>=H)continue;const b=(j+128)<<8,rw=yy*W+x;for(let i=-R;i<=R;i++){const xx=x+i;if(xx<0||xx>=W)continue;const d=DS[b|(i+128)];if(d>R)continue;const a=(AN[b|(i+128)]+ra)&255,s=a>>5,f=(a&31)/32,th=f*.7854,ra0=V[s],rb=V[(s+1)&7],L=ra0*rb*.7071/(ra0*sin(th)+rb*sin(.7854-th)+1e-6);if(d>L+.6)continue;if(d>L-.55){D[rw+i]=cs[0];continue;}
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
/* 집중선: 화면 바깥에서 한 점으로 몰리는 획 (만화 느낌) */
function focus(x,y,r0,k,n,sd,c,a){const fr=floor(k*9),R=hypot(max(x,W-x),max(y,H-y));for(let i=0;i<n;i++){const z=sd+i*3+fr*37,an=(i+r1(z))/n*TAU,d=r0*(1+.5*r1(z+1)),w=.02+.035*r1(z+2),p=[[x+cos(an)*d,y+sin(an)*d],[x+cos(an-w)*R*1.1,y+sin(an-w)*R*1.1],[x+cos(an+w)*R*1.1,y+sin(an+w)*R*1.1]];
  let y0=max(0,ceil(min(p[0][1],p[1][1],p[2][1]))),y1=min(H-1,floor(max(p[0][1],p[1][1],p[2][1])));for(let j=y0;j<=y1;j++){let lo=1e9,hi=-1e9;for(let e=0;e<3;e++){const u=p[e],v=p[(e+1)%3];if((u[1]<=j)!==(v[1]<=j)){const xx=u[0]+(j-u[1])/(v[1]-u[1])*(v[0]-u[0]);lo=min(lo,xx);hi=max(hi,xx);}}if(hi>=lo)for(let i2=max(0,round(lo)),e2=min(W-1,round(hi));i2<=e2;i2++)bl(j*W+i2,c,a);}}}
/* 만화 폭발 별: 테두리 → 색 → 노랑 → 흰 심 */
function boom(x,y,r,n,sd,cs,o){o=o||{};if(r<1.5)return;const ro=o.ro||0,L=spikes(n,sd,r*(o.lo||.5),r,o.sh||1.25,ro);const B=LB;for(let i=0;i<256;i++)B[i]=L[i];const m=cs.length;let R=0;for(let i=0;i<256;i++)R=max(R,B[i]);R=min(126,ceil(R+1));x=round(x);y=round(y);const st=o.st||[1,.86,.62,.38,.2];
 for(let j=-R;j<=R;j++){const yy=y+j;if(yy<0||yy>=H)continue;const b=(j+128)<<8,rw=yy*W+x;for(let i=-R;i<=R;i++){const xx=x+i;if(xx<0||xx>=W)continue;const d=DS[b|(i+128)],l=B[AN[b|(i+128)]];if(d>l)continue;const u=d/l;if(o.ho&&u<o.ho)continue;let c=0;while(c<m-1&&u<st[c+1])c++;D[rw+i]=cs[c];}}}
/* 회오리: 바닥 (x,yb)에서 위로 h, 아래폭 w0 → 위폭 w1. 감긴 띠가 앞쪽은 밝고 뒤쪽은 어두워요 */
function twister(x,yb,h,w0,w1,t,rp,o){o=o||{};const sw=o.sway==null?.16:o.sway,sp=o.sp||.012,gp=o.gap==null?.36:o.gap,a=o.a==null?1:o.a,er=(o.er||0)*256,tn=o.turns||5,pw=o.pw||1.3;for(let j=0;j<=h;j++){const yy=round(yb-j);if(yy<0||yy>=H)continue;const v=j/h,w=lerp(w0,w1,pow(v,pw))*(1+.06*sin(t*.018+j*.45)),cx=x+sin(t*.007+v*4.4)*w1*sw*(.35+v)+(o.lean||0)*v*h,ph=tn*pow(v,.72)*1.0;for(let i=max(0,ceil(cx-w*1.14)),e=min(W-1,floor(cx+w*1.14));i<=e;i++){const u=(i-cx)/w,au=abs(u),nn=(N16[((j*1.6-t*.05)&127)<<7|((i*1.2+t*.07)&127)]-128)/128;if(au>1&&nn<.35)continue;if(er&&N8[(yy&127)<<7|(i&127)]<er)continue;const uu=cl(u,-1,1),th=Math.asin(uu)/PI,z=sqrt(1-uu*uu*.92);let p=ph+th*1.05-t*sp+nn*.2+u*u*.22;p-=floor(p);let c=0;if(p>gp){const s=(p-gp)/(1-gp);c=rp[cl((.2+.8*sin(s*PI))*(.4+.6*z)*255+(s<.45?30:-14),0,255)|0];}else{let r=ph-th*1.05+.5-t*sp-u*u*.22;r-=floor(r);if(r>gp+.08)c=rp[o.bk||52];else if(nn>.45)c=rp[30];}if(!c)continue;if(a<1)bl(yy*W+i,c,a);else D[yy*W+i]=c;}}}
/* 드릴 바람·소용돌이 관: (x0,y0)→(x1,y1)을 나선 띠가 감고 돌아요 */
function drill(x0,y0,x1,y1,wf,t,rp,o){o=o||{};const dx=x1-x0,dy=y1-y0,L=hypot(dx,dy);if(L<2)return;const ux=dx/L,uy=dy/L,M=(o.mw||12)*1.15,n=o.n||2,pt=o.pt||.14,sp=o.sp||.02,X0=max(0,floor(min(x0,x1)-M)),X1=min(W-1,ceil(max(x0,x1)+M)),Y0=max(0,floor(min(y0,y1)-M)),Y1=min(H-1,ceil(max(y0,y1)+M)),gp=o.gap==null?.42:o.gap;
 for(let j=Y0;j<=Y1;j++){let u=(X0-x0)*ux+(j-y0)*uy,v=-(X0-x0)*uy+(j-y0)*ux;const rw=j*W;for(let i=X0;i<=X1;i++,u+=ux,v-=uy){if(u<0||u>L)continue;const w=wf(u/L,u);if(w<.6)continue;const e=v/w;if(e>1||e<-1)continue;const th=Math.asin(e)/PI,z=sqrt(1-e*e),nn=(N16[((u*1.5-t*.1)&127)<<7|((v*2+64)&127)]-128)/128;let p=(u*pt+th*n*.5-t*sp+nn*.16);p-=floor(p);let c=0;if(p>gp){const s=(p-gp)/(1-gp);c=rp[cl((.18+.82*sin(s*PI))*(.42+.58*z)*255+(s<.5?26:-12),0,255)|0];}else{let r=(u*pt-th*n*.5+.5-t*sp);r-=floor(r);if(r>gp+.12)c=rp[46];}if(c)D[rw+i]=c;}}}
/* 빛기둥: 위에서 내려오는 줄무늬 빛 (가장자리는 섞어서 부드럽게) */
function pillar(x,y0,y1,w,cs,t,o){o=o||{};if(w<.5)return;const a=o.a==null?1:o.a,X0=max(0,ceil(x-w*1.5)),X1=min(W-1,floor(x+w*1.5));y0=max(0,floor(y0));y1=min(H-1,floor(y1));for(let i=X0;i<=X1;i++){const e=abs(i-x)/w,n=N8[((t*.08)&127)<<7|((i*3)&127)]/255,m=e+(n-.5)*.34;let c,al;if(m<.3){c=cs[3];al=1;}else if(m<.62){c=cs[2];al=.96;}else if(m<.92){c=cs[1];al=.8;}else if(m<1.28){c=cs[0];al=.38;}else continue;al*=a;for(let y=y0;y<=y1;y++){const s=N16[((y*.6+t*.22)&127)<<7|((i*4)&127)];bl(y*W+i,s>205&&m<.9?cs[3]:c,al>=.99?.999:al);}}}
/* 폭발: 불덩이 구름 여러 개가 겹쳐 커졌다가 연기로 흩어져요 */
function blast(x,y,r,k,sd,rp,sm,o){o=o||{};if(k<=0||k>=1)return;const n=P.thin?6:10;if(sm)for(let i=0;i<n;i++){const a=(i+r1(sd+i))/n*TAU,u=eo(k);puff(x+cos(a)*r*(.35+.75*u),y+sin(a)*r*(.3+.6*u)-r*.45*u,r*(.42+.22*r1(sd+i*3)),cl(k*1.02,0,1),sm,i*5+sd,{nz:N16});}const k2=k*1.75;if(k2<1){for(let i=0;i<n;i++){const a=(i+.5+r1(sd+i*2))/n*TAU,u=eo3(k2);puff(x+cos(a)*r*(.2+.62*u),y+sin(a)*r*(.18+.56*u)-r*.12*u,r*(.5+.25*r1(sd+i*7)),k2,rp,i*3+sd,{hot:.9});}puff(x,y,r*.95,k2*.9,rp,sd+77,{hot:1.2});}}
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
  if(t>420&&t<tH+140)focus(bx,by,R*(2.5-.5*q(t,420,860)),t*.006,P.thin?14:24,sd,C('#fff2c8'),.4);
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
function gust(ux,uy,t,cv,cs,a,o){o=o||{};const sp=o.sp||.17,cx=o.x,cy=o.y,rr=o.r;for(let y=0;y<H;y++)for(let x=0,i=y*W;x<W;x++,i++){let th=cv;if(rr){const dx=x-cx,dy=y-cy,d=sqrt(dx*dx+dy*dy)/rr;if(d>1)continue;th=cv*(1-d*d);}if(th<=0)continue;const u=x*ux+y*uy,v=y*ux-x*uy,n=N8[((v*1.5+640)&127)<<7|((u*.42-t*sp+6400)&127)],m=N32[((v+t*.02+640)&127)<<7|((u-t*sp*.6+6400)&127)],k=255-(n*.55+m*.45);if(k<th*255)bl(i,k<th*120?cs[0]:cs[1],k<th*120?a:a*.62);}}
//# blizzard
/* 눈보라: 눈 결정이 돌며 휘몰아쳐 → 상대를 얼음 수정에 가두고 → 산산이 깨져요 */
FX.blizzard=c=>{const m=mk(c),{ax,ay,bx,by,R,sd,ux,uy,L}=m,tH=1564,gy=by+R*1.1,S2=['#ffffff','#d6f6ff'].map(C),
 CR=[[-2.1,-.62,1.9,.42,1010],[2.1,.6,2,.42,1040],[-1.35,-.34,2.9,.55,1090],[1.4,.36,2.8,.55,1130],[-.6,-.12,3.7,.66,1180],[.75,.14,3.5,.62,1215],[-1.75,-.8,1.4,.36,1270],[1.8,.85,1.5,.36,1290],[.05,.02,2.5,.6,1330]];
 play(tH+1050,t=>{const h=t-tH;dim(t,'#0c2a5c',.36,0,tH+700,m);
  // 발밑의 눈 결정 무늬
  if(t<760){const k=eo(q(t,0,380)),f=1-q(t,560,200);if(f>0){snow(ax,ay+R*.9,R*2.7,t*.0011,.4,S2[1],1.3,k);wring(ax,ay+R*.9,R*2.95*k,R*.16,R_ICE,{sy:.4,flow:t*.05,er:1-f});wring(ax,ay+R*.9,R*1.5*k,R*.1,R_ICE,{sy:.4,flow:t*.05+30,er:1-f});}gather(ax,ay,R*2.8,26,q(t,0,480),S2,sd);}
  // 몰아치는 눈보라
  const w=min(q(t,380,260),1-q(t,tH-60,360));if(w>0){gust(ux,uy,t,.5*w,S2,.5,{x:lerp(ax,bx,q(t,400,460)),y:lerp(ay,by,q(t,400,460)),r:R*(3.5+4.2*q(t,420,500))});
   const n=P.thin?40:78;for(let i=0;i<n;i++){const T0=700+500*r1(i+sd),p=((t-380+i*61)%T0)/T0,cy=floor((t-380+i*61)/T0),z=i*3+cy*7+sd,o=(r1(z)-.5)*2,sp=L+R*7,x=ax-ux*R*2.5+ux*sp*p-uy*o*R*4.6+sin(p*7+i)*R*.5,y=ay-uy*R*2.5+uy*sp*p+ux*o*R*4.6+cos(p*6+i)*R*.4,l=2+5*r1(z+1);if(r1(z+2)>w)continue;tap(x,y,x-ux*l,y-uy*l,i%7===0?1.2:.6,.4,S2[i%3?0:1]);}
   for(let i=0;i<11;i++){const p=((t-420)/680+i*.31)%1;if(t<420+i*50)continue;flk(ax+ux*(L+R*2)*p-uy*(r1(i+sd)-.5)*R*6+sin(p*9+i)*3,ay+uy*(L+R*2)*p+ux*(r1(i+sd)-.5)*R*6,(i+floor(p*3))%3,w);}}
  // 서리가 깔리고 얼음 수정이 솟아요
  const fr=eo(q(t,960,420));if(fr>0&&h<700){const rx=R*3.1*fr,ry=R*1.05*fr,e2=q(h,120,560)*256;shade(bx-rx,gy-ry,bx+rx,gy+ry,(x,y,i)=>{const d=hypot((x-bx)/rx,(y-gy)/ry),n=N8[(y*2&127)<<7|(x&127)];if(d>.72+.28*n/255||n<e2)return 0;const w2=abs(N16[(y*3&127)<<7|(x&127)]-128);return w2<12?S2[0]:n>150?K_ICE[3]:K_ICE[2];});}
  if(h<0)for(const g of CR){const k=q(t,g[4],150);if(k>0){crys(bx+g[0]*R,gy+(abs(g[0])<1?R*.22:abs(g[0])<1.6?0:R*.18),g[3]*R,g[2]*R*(1+.02*sin(t*.03+g[0])),g[1],K_ICE,bk(k),g[4]);if(k<1)sparks(bx+g[0]*R,gy,4,t-g[4],{sd:g[4],sp:R*7,life:300,a0:-PI/2,aw:1.8,g:R*16,cols:S2});}}
  if(t>1010&&h<0)bloom(bx,by-R*.4,R*2.6,'#bfefff',.25+.12*sin(t*.03));
  if(h>=0){pop(t,tH,'#eafaff',.62,120);boom(bx,by,R*3.1*(.6+.4*eo5(q(h,0,140))),15,sd,['#2f78d8','#74c8ff','#c2f1ff','#ffffff','#ffffff'].map(C),{lo:.4,ho:q(h,70,230)});
   wring(bx,by,R*(1+4.2*eo(q(h,0,520))),R*.5*(1-q(h,0,520))+.4,R_ICE,{er:q(h,140,380),flow:11});wring(bx,gy,R*(1+5*eo(q(h,60,600))),R*.34*(1-q(h,60,600))+.3,R_FOM,{sy:.34,er:q(h,240,420),flow:3});
   foam(bx,gy,R*(1.2+2.6*eo(q(h,0,560))),R*1.1,q(h,0,820),16,R*.72,R_FOM,sd);
   bits(bx,by-R*.6,P.thin?24:40,h,{sd,sp:R*15,g:R*24,life:950,dr:1.4,rx:R*1.6,ry:R*1.4,a0:-PI/2,aw:4.6},(x,y,r,i,k)=>chip(x,y,r,R*(.14+.34*r1(i+sd))*(1-k*.4),K_ICE));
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
   bits(bx,by,P.thin?10:18,h,{sd,sp:R*17,g:R*30,life:1000,a0:-PI/2,aw:3,dr:.9},(x,y,r,i,k)=>rock(x,y,R*(.16+.3*r1(i+sd))*(1-k*.3),i+sd,r,K_LAV,i%3?null:{crack:12,cc:C('#ffb23a')}));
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
   bits(bx,by,P.thin?10:16,h,{sd,sp:R*13,g:R*16,life:900,dr:1.5},(x,y,r,i,z)=>i%2?spr(CRS,x,y,{rot:r,sc:(1+.5*r1(i))*(1-z*.3)}):rock(x,y,R*(.18+.2*r1(i+sd))*(1-z*.4),i+sd,r,K_MOO));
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
/*FX-END*/
/* 예전 이펙트를 새 그림으로 바꾸기 (기다리는 시간은 예전과 같아요) */
Object.keys(FX).forEach(k=>{const old=SIGFX[k];SIGFX[k]=function(c){try{return FX[k](c);}catch(e){console.warn('sigfx2',k,e);return old?old.call(this,c):wait(900);}};});
})();
