/* ===== 낚시왕 화면 =====
   물속이 들여다보이는 도트 호수, 낚싯대·릴·찌·부두, 헤엄치는 물 포켓몬 그림자, 오락실 계기판을 그려요.
   그리기만 하고 점수·입질·힘겨루기 규칙은 건드리지 않아요. 못 불러오면 town-mode.js의 예전 화면이 그대로 나와요.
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
function back(vw,vh,Q){const ok=['j_mtn','j_tree1','j_sun','r_tree_d'].map(k=>H.ok(k)?1:0).join(''),key=[vw,vh,Q.waterY,Q.pierW,Q.bar.y,ok].join('_');if(BG&&BG._k===key)return BG;
 const W=Math.round(vw*R),Hh=Math.round(vh*R),b=mk(W,Hh),x=b.getContext('2d'),wy=Q.waterY*R,sand=Math.round((Q.bar.y-(Q.wide?5:9))*R);b._k=key;x.imageSmoothingEnabled=false;
 bands(x,W,0,wy,['#4fa8ea','#6cbcf0','#8ccff5','#b2e1f8','#d8f0f6','#ffeecb']);
 x.save();x.scale(R,R);const S=vw/207;
 H.draw(x,'j_sun',vw*.8,Q.waterY-(Q.waterY-Q.yo)*.66,26,26,{center:true});
 const mw=Math.max(104,vw*.36),mh=mw*.24;for(let i=-1;i*mw*.94<vw;i++)H.draw(x,'j_mtn',i*mw*.94+mw*.4,Q.waterY-mh-1,mw,mh+2,{alpha:.88});
 for(let i=0,a=Q.pierW*.2;a<vw+14;i++){const z=[17,22,15,20,25,16,19][i%7];H.draw(x,i%3===1?'j_tree1':'r_tree_d',a,Q.waterY-z*1.18+1,z,z*1.22,{});a+=z*[.8,.72,1.35,.7,.78,1.1,.84][i%7];}
 x.restore();
 // 건너편 물가
 x.fillStyle='#4aa35c';x.fillRect(0,wy-5,W,5);x.fillStyle='#7ed07a';for(let a=0;a<W;a+=5)x.fillRect(a,wy-6-(a*7%3),3,3);x.fillStyle='#2f7446';x.fillRect(0,wy-1,W,1);
 // 물속
 bands(x,W,wy,sand+4,['#5fd0ee','#3fb2e4','#2c93d6','#2179c2','#1a62aa','#164f92','#12407c']);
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
function draw(g,G,tx,vw,vh,yo,ts,Q){const F=window.ARCFX,low=H.low(),{waterY,pierW,pierY,bar,btn,wide}=Q,sy=bar.y-(wide?5:9),dpt=sy-waterY,run=G.st==='run',ph=G.phase,reel=ph==='reel',bite=ph==='bite',cat=ph==='catch'&&G.catchInfo;
 g.save();g.imageSmoothingEnabled=false;g.drawImage(back(vw,vh,Q),0,0,vw,vh);
 // 흘러가는 구름 · 물결
 if(!low)for(let i=0;i<3;i++){const w=[34,24,29][i],x=((i*97+ts/(95+i*30))%(vw+60))-50;H.draw(g,'j_cloud1',q(x),q(yo+[8,30,16][i]*(wide?.5:1)),w,w*.58,{alpha:.92});}
 for(let i=0;i<(low?5:12);i++){const x=((i*43+ts/(60+i%3*25)*(i%2?1:-1))%(vw+20)+vw+20)%(vw+20)-10,w=5+(i*5%9);g.fillStyle=i%3?'rgba(255,255,255,.55)':'rgba(214,246,255,.75)';g.fillRect(q(x),q(waterY+1.5+(i%4)*1.8),w,.5+(i%2)*.5);}
 // 물속 빛줄기
 if(!low){for(let i=0;i<4;i++){const x=vw*(.16+i*.25)+Math.sin(ts/2600+i)*9,w=9+i%2*7,L=dpt*(.62+.12*(i%3));g.globalAlpha=.075+.045*Math.sin(ts/1300+i*1.9);g.fillStyle='#e8fbff';g.beginPath();g.moveTo(x,waterY+3);g.lineTo(x+w,waterY+3);g.lineTo(x+w*1.7-L*.2,waterY+L);g.lineTo(x-w*.6-L*.2,waterY+L);g.closePath();g.fill();}g.globalAlpha=1;}
 weeds(g,vw,sy+1.5,ts,low?4:wide?11:7);
 // 물 포켓몬 그림자
 const L=G.shadows||[],span=Math.max(20,dpt-30),px=(n)=>pierW*.55+n*(vw-pierW*.55),pyy=n=>waterY+17+n*span*.86;
 if(G.fish&&G._fid!==G.fish.id){G._fid=G.fish.id;G._fts=ts;}
 for(let i=0;i<L.length;i++){const s=L[i],near=i===0&&(ph==='wait'||bite);if(i===0&&(reel||cat))continue;const lg=near&&G._fb,id=near&&G.fish?G.fish.id:i===0?129:IDS[i],x=near?G.bx+(s.nx-(G.bx-pierW)/(vw-pierW+.1))*(vw-pierW)+(bite?Math.sin(ts/38)*3:0):px(s.nx),y=(near?pyy(s.ny)+4:pyy(s.ny))+Math.sin(ts/520+s.ph)*2.4,z=Math.min(dpt*.6,(s.sz*1.55+13)*(lg?1.8:s.gold?1.35:1)),a=(near&&G.fish?Math.min(1,(ts-(G._fts||0))/420):1);
  if(lg||s.gold){shadow(g,id,x,y,z*1.12,'#ffe27a',.34*a+.1*Math.sin(ts/190)*a,s.vx>0,0);shadow(g,id,x,y,z,'#d69a1e',.72*a,s.vx>0,0);}else{shadow(g,id,x,y+1.5,z*1.04,'#7fd4ff',.16*a,s.vx>0,Math.sin(ts/330+s.ph)*.06);shadow(g,id,x,y,z,'#0c2f66',.66*a,s.vx>0,Math.sin(ts/330+s.ph)*.06);}}
 if(!low)bubbles(g,vw,waterY+8,sy-4,ts);
 // 낚싯줄 자리 계산 → 부두 위 파트너 → 낚싯대
 const hop=reel||bite?Math.abs(Math.sin(ts/95))*4:cat?Math.abs(Math.sin(ts/120))*7:Math.sin(ts/320),psz=wide?36:33,bend=reel?7+Math.sin(ts/55)*3+(G.hold?6:0):bite?6+Math.sin(ts/40)*2:ph==='cast'?-3*G.castP:0;
 const rx=pierW-13,ry=pierY-9,tX=Q.tipX+(reel?4+(G.hold?2:0):ph==='cast'?-G.castP*13:0),tY=Q.tipY+bend;
 H.pet(g,G.pid,Math.round(pierW*.44),pierY+1-hop,psz,true,1);
 let bx=tX,by=tY+13,show=ph!=='cast'&&!cat;if(ph==='fly'){const k=1-Math.max(0,G.flyT)/220;bx=tX+(G.bx-tX)*k;by=tY+(G.by-tY)*k-Math.sin(k*Math.PI)*34;}
 else if(ph==='wait'||bite||reel){const w=reel?Math.sin(ts/50)*2:bite?5+Math.sin(ts/45)*3:Math.sin(ts/300)*1.1,dip=G.bobDip>0?G.bobDip/420*7:0;bx=G.bx+(reel?Math.sin(ts/75)*6:0);by=G.by+w+dip;}
 // 물속 줄 · 바늘 · 힘겨루기 하는 포켓몬
 const hd=waterY+17+span*.26*.86-2,line=(x1,y1,x2,y2,sag,c,w)=>{g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.moveTo(x1,y1);g.quadraticCurveTo((x1+x2)/2,(y1+y2)/2+sag,x2,y2);g.stroke();};
 if(ph==='wait'||bite){line(bx,by+4,bx,hd-3,0,'rgba(235,248,255,.7)',.8);put(g,'hook',bx,hd+1,1.6);if(G._fb||G.bait){g.fillStyle='#8a5312';g.fillRect(q(bx-3),q(hd-1),5,4);g.fillStyle='#ffd23f';g.fillRect(q(bx-2.5),q(hd-.5),4,3);g.fillStyle='#fff4c0';g.fillRect(q(bx-2.5),q(hd-.5),1.5,1);}}
 if(reel&&G.fish){const k=G.prog/100,fx=bx+Math.sin(ts/110)*(9-k*4),fy=waterY+15+(1-k)*(1-k)*span*.62+Math.sin(ts/70)*2.2,z=Math.min(dpt*.7,[34,38,46,52][G.fish.r]),fl=Math.sin(ts/420)>0;line(bx,by+4,fx,fy-z*.3,Math.sin(ts/60)*3,'rgba(245,252,255,.85)',.9);
  if(G.fish.r>=2){g.globalAlpha=.3+.12*Math.sin(ts/120);g.fillStyle=GLOW[G.fish.r];g.beginPath();g.arc(fx,fy,z*.56,0,6.283);g.fill();g.globalAlpha=1;}
  H.pet(g,G.fish.id,fx,fy+z*.46,z,fl,1);shadow(g,G.fish.id,fx,fy,z,'#1f7fd0',.34,fl,0);
  if(!low){const c=F.part('bub','#e2f8ff');for(let i=0;i<5;i++){const t=(ts/420+i*.2)%1;g.globalAlpha=(1-t)*.85;const s=1+i%3*.4;g.drawImage(c,q(fx+Math.sin(i*2.4)*z*.5),q(fy-t*24),c.width/R*1.3*s,c.height/R*1.3*s);}g.globalAlpha=1;}}
 // 물속까지 이어진 부두 앞에 낚싯대 · 물 위 줄 · 몬스터볼 찌
 rod(g,rx,ry,rx+(tX-rx)*.34,ry-(ry-tY)*.92,tX,tY,ts,reel?(G.hold?ts/55:-ts/190):0);
 if(show){line(tX,tY+1,bx,by-6,reel?0:ph==='fly'?6:15,reel?'#ffffff':'rgba(245,252,255,.88)',reel?1.1:.8);
  const z=12;g.fillStyle='#2a1420';g.fillRect(q(bx-1),q(by-z*.5-5),2,6);g.fillStyle=G.bait||G._fb?'#ffd23f':'#ff5a5f';g.fillRect(q(bx-.5),q(by-z*.5-4.5),1,5);H.draw(g,G.bait||G._fb?'k_ball_g':'k_ball_n',bx,by,z,z,{center:true});
  if(ph!=='fly'&&by>waterY-3){g.globalAlpha=.5;g.fillStyle='#58c6ec';g.fillRect(q(bx-7.5),q(Math.max(waterY+3,by+1)),15,7);g.globalAlpha=1;g.fillStyle='rgba(255,255,255,.85)';const w=9+Math.sin(ts/130)*2;g.fillRect(q(bx-w),q(Math.max(waterY+2.5,by+.5)),w*2,.5);}}
 else if(ph==='cast'){line(tX,tY+1,tX-2+Math.sin(ts/300)*2,tY+15,2,'rgba(245,252,255,.88)',.8);H.draw(g,G.bait?'k_ball_g':'k_ball_n',tX-2+Math.sin(ts/300)*2,tY+19,11,11,{center:true});}
 // 물결 · 물보라 (네모 도트)
 for(const r of G.ripples||[]){const k=r.t/r.d,rr=r.r+(r.m-r.r)*k;g.globalAlpha=Math.max(0,1-k);g.strokeStyle='#f2fcff';g.lineWidth=1.4;g.beginPath();g.ellipse(r.x,Math.max(waterY+2,Math.min(waterY+6,r.y)),rr,rr*.2,0,0,6.283);g.stroke();}
 for(const s of G.splashes||[]){if(s.y>waterY+6&&s.vy>0)continue;const k=s.t/s.m;g.globalAlpha=Math.max(0,1-k);g.fillStyle=s.c;g.fillRect(q(s.x-1.4),q(s.y-1.6),2.4,3);g.fillStyle='#ffffff';g.fillRect(q(s.x-1.4),q(s.y-1.6),1,1);}g.globalAlpha=1;
 // 입질: 크게 번쩍!
 if(bite&&run){const pu=1+.13*Math.sin(ts/55),ex=Math.max(50,Math.min(vw-50,bx)),ey=waterY-(wide?26:34);g.globalAlpha=.9;g.strokeStyle='#ffd23f';g.lineWidth=2.4;const r1=9+(ts/13%22);g.beginPath();g.arc(bx,by,r1,0,6.283);g.stroke();g.strokeStyle='#ff6b9d';g.lineWidth=1.6;g.beginPath();g.arc(bx,by,9+((ts/13+11)%22),0,6.283);g.stroke();g.globalAlpha=1;H.draw(g,'w_fx_pow',ex,ey,(wide?66:78)*pu,(wide?50:58)*pu,{center:true,alpha:.95});F.txt(g,'지금!',ex,ey,wide?28:32,'red',{sc:pu,t:ts,wave:1.4});}
 // 잡았다!
 if(cat){const ci=G.catchInfo,f=ci.f,k=1-Math.max(0,G.catchT)/900,i=Math.min(1,k/.24),e=i<1?F.back(i):1,side=dpt<130,cx=side?vw/2-Math.min(56,vw*.25):vw/2,z=Math.min(dpt*(side?.74:.62),[54,58,66,74][f.r]),cy=side?waterY+dpt*.5:Math.min(sy-z*.62-52,waterY+Math.max(z*.55,dpt*.34)),x=G.bx+(cx-G.bx)*i,y=waterY+(cy-waterY)*i-Math.sin(i*Math.PI)*40;
  g.save();g.translate(x,y);if(!low)g.rotate(ts/800);const w=z*1.75*e;H.draw(g,f.r>=2?'t_hit_perf':'t_hit_star',0,0,w,w,{center:true,alpha:.95});g.restore();
  H.pet(g,f.id,x,y+z*.46-(k>.24&&k<.6?Math.abs(Math.sin((k-.24)*17))*5:0),z*Math.max(.3,e),true,1);
  if(k>.1){const a=Math.min(1,(k-.1)/.1),px2=side?vw/2+Math.min(46,vw*.2):x,ty=side?y-17:y+z*.62+9,cg=side&&ci.big?' 대어!':'';F.txt(g,(ci.big&&!side?'대어! ':'')+f.n,px2,ty,side?Math.min(24,vw*.098):Math.min(26,vw*.12),RS[f.r],{a,t:ts,wave:f.r>=2?1.3:0,sc:1+(1-a)*.6});F.txt(g,ci.cm+'cm'+cg,px2,ty+(side?20:19),side?16:18,ci.big?'gold':'white',{a});if(ci.big)H.draw(g,'crown',x,y-z*.6,24,15,{center:true,alpha:a});
   for(let j=0;j<=f.r;j++)H.draw(g,'star_on',px2+(j-f.r/2)*13,ty+(side?36:34),13*F.back(Math.min(1,Math.max(.01,(k-.16-j*.05)/.14))),13,{center:true,alpha:a});}}
 if(G.msg&&run){const a=Math.min(1,G.msg.t/260);F.txt(g,H.clean(G.msg.txt),vw/2,waterY+Math.min(46,dpt*.3),Math.min(25,vw*.115),'red',{a,rot:Math.sin(ts/60)*.02});}
 H.combo(g,G,wide?8:7,yo+(wide?17:19),ts,{z:wide?.86:.95});
 panel(g,G,tx,vw,vh,ts,Q);g.restore();}
/* ---- 아래 계기판과 단추 ---- */
function panel(g,G,tx,vw,vh,ts,Q){const F=window.ARCFX,{bar,btn,wide}=Q,ph=G.phase,run=G.st==='run',reel=ph==='reel'&&G.fish,cast=ph==='cast',bite=ph==='bite',cat=ph==='catch',edge=reel?(G.prog>70?'#ffd23f':'#7dffb0'):cast?'#ffd23f':bite?((ts/110|0)%2?'#ff6b9d':'#ffd23f'):cat?'#7dffb0':'#7ad7ff';
 F.plate(g,bar.x,bar.y,bar.w,bar.h,edge,{bg:'#182250'});const x=bar.x+8,w=bar.w-16;
 if(reel){const h=wide?17:18,y=bar.y+5,inZ=G.fPos>=G.zPos-.025&&G.fPos<=G.zPos+G.zw+.025;
  g.fillStyle='#0b1230';g.fillRect(q(x-1),q(y-.5),q(w+2),h+1);g.fillRect(q(x-.5),q(y-1),q(w+1),h+2);g.fillStyle='#2b6fc0';g.fillRect(q(x),q(y),q(w),h);g.fillStyle='#3f8fe0';g.fillRect(q(x),q(y),q(w),h*.42);g.fillStyle='rgba(255,255,255,.2)';for(let i=0;i<w/14;i++)g.fillRect(q(x+((i*14+ts/40)%w)),q(y+3+(i*5%9)),5,.5);
  const zx=x+G.zPos*w,zw=G.zw*w;g.fillStyle='#0e4a2c';g.fillRect(q(zx-.5),q(y-1.5),q(zw+1),h+3);g.fillStyle=inZ?'#46d97c':'#3a9c66';g.fillRect(q(zx+.5),q(y-.5),q(zw-1),h+1);g.fillStyle=inZ?'#a8ffc0':'#7fcf9d';g.fillRect(q(zx+.5),q(y-.5),q(zw-1),3);g.fillStyle='rgba(8,60,30,.35)';for(let a=4;a<zw-3;a+=7)g.fillRect(q(zx+a),q(y+5),1,h-8);
  const fx=x+G.fPos*w,fy=y+h/2,z=h+(inZ?5+Math.sin(ts/60)*1.4:3),c=['#7ad7ff','#7dffb0','#d4a8ff','#ffd23f'][G.fish.r],ds=(r,col)=>{g.fillStyle=col;for(let j=-r;j<r;j+=.5){const hw=Math.sqrt(Math.max(0,r*r-(j+.25)*(j+.25)));g.fillRect(q(fx-hw),q(fy)+j,q(hw*2)||.5,.5);}};ds(z*.54,'#0b1230');ds(z*.47,c);ds(z*.4,'#f6fbff');const s=H.snap(G.fish.id);if(s){g.imageSmoothingEnabled=true;g.drawImage(s,fx-z*.46,fy-z*.48,z*.92,z*.92);g.imageSmoothingEnabled=false;}
  F.gauge(g,x-1,y+h+4,w+2,wide?8:9,G.prog/100,{n:16,c:['#ff9a3c','#ffd23f','#7dffb0','#5ce1e6']});
  if(wide)tx(H.touch()?'누르면 오른쪽, 떼면 왼쪽! 초록 칸에 맞춰요':'스페이스를 누르면 오른쪽, 떼면 왼쪽! 초록 칸에 맞춰요',bar.x+bar.w/2,y+h+17.5,7.5,'#cfe2ff','center',1);}
 else if(cast){const h=wide?14:16,y=wide?bar.y+14:bar.y+bar.h-h-6,n=Math.max(20,Math.round(w/6.5)),bw=w/n;g.fillStyle='#0b1230';g.fillRect(q(x-1.5),q(y-1.5),q(w+3),h+3);
  for(let i=0;i<n;i++){const m=(i+.5)/n,gd=m>=.74&&m<=.96,on=m<=G.castP,c=gd?(on?'#fff0a0':'#ffc52e'):m<.42?(on?'#8fdcff':'#2b62ac'):m<.74?(on?'#a8ffc0':'#2f8f5a'):(on?'#ff9a86':'#a03a44');g.fillStyle=c;g.fillRect(q(x+i*bw+.5),q(y),q(bw-1),h);g.fillStyle='rgba(255,255,255,.35)';g.fillRect(q(x+i*bw+.5),q(y),q(bw-1),2);if(gd&&(ts/160|0)%2===i%2){g.fillStyle='rgba(255,255,255,.4)';g.fillRect(q(x+i*bw+.5),q(y),q(bw-1),h);}}
  const p=x+G.castP*w;g.fillStyle='#0b1230';g.fillRect(q(p-2.5),q(y-4),5,h+8);g.fillStyle='#ffffff';g.fillRect(q(p-1.5),q(y-3),3,h+6);for(let i=0;i<4;i++){g.fillStyle='#0b1230';g.fillRect(q(p-5+i),q(y-9.5+i*1.5),10-i*2,2);}for(let i=0;i<3;i++){g.fillStyle='#ff5a5f';g.fillRect(q(p-3.8+i),q(y-8.8+i*1.5),7.6-i*2,1.5);}
  F.txt(g,'황금!',x+w*.85,bar.y+(wide?7.5:9),12,'gold',{sc:1+.07*Math.sin(ts/110)});tx(wide?(H.touch()?'황금 칸에서 화면을 눌러 던져요':'황금 칸에서 스페이스로 던져요'):'황금 칸에서 던져요!',wide?bar.x+bar.w/2:x+1,wide?y+h+8:bar.y+9.5,wide?8:9,'#cfe2ff',wide?'center':'left',1);}
 else if(bite)F.txt(g,'입질이다!',bar.x+bar.w/2,bar.y+bar.h/2,21,'rainbow',{t:ts,wave:1.6});
 else if(cat)F.txt(g,'잡았다!',bar.x+bar.w/2,bar.y+bar.h/2,21,'gold',{wave:1.4,t:ts});
 else{tx('찌가 쏙 들어가면 바로 눌러요',bar.x+bar.w/2,bar.y+bar.h/2-1,Math.min(12,vw*.055),'#dff0ff','center',1);for(let i=0;i<3;i++){g.fillStyle=(ts/300|0)%3===i?'#ffffff':'#5f7fc0';g.fillRect(q(bar.x+bar.w/2-7+i*6),q(bar.y+bar.h/2+8),2.5,2.5);}}
 if(!btn)return;const c=cast?'pink':bite?'gold':reel?'blue':cat?'green':'off',pu=bite&&run?1.5+1.5*Math.sin(ts/60):0,dn=!!(reel&&G.hold);
 F.btn(g,btn.x-pu,btn.y-pu*.6,btn.w+pu*2,btn.h+pu*1.2,{c,dn,t:cast?'던지기!':bite?'지금!':reel?(G.hold?'당기는 중!':'꾹 눌러 당기기'):cat?'또 던지기':'기다려요…',sz:bite?23:cast?20:17,ic:cast?(G.bait?'k_ball_g':'k_ball_n'):bite?'w_fx_pow':'',iz:cast?20:24});}
window.ARCFISH={link:h=>{H=h;},draw,ready:()=>!!(H&&window.ARCFX),clear:()=>{BG=null;SH.clear();}};
})();
