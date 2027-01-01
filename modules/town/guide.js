'use strict';
window.TownModules.guide = function(api){
const {gmImg, townFishArt} = api;

// =====================================================================
// 🖼 시작 안내 그림 — 게임마다 세 장: 어떻게 하는지 · 점수를 가르는 기술 · 조심할 것
//    낚시왕의 그림 안내와 같은 자리에 나와요. 글을 안 읽어도 알 수 있게 그림이 먼저예요.
// =====================================================================
const W=176,H=132,INK='#1b1430';
const cache=Object.create(null);

function sheet(draw){
 const c=document.createElement('canvas');c.width=W;c.height=H;
 const g=c.getContext('2d');g.imageSmoothingEnabled=false;draw(g);return c.toDataURL();
}
const box=(g,x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h));};
const disc=(g,x,y,r,c)=>{g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,6.283);g.fill();};
function rr(g,x,y,w,h,r,c,line,lw){
 g.beginPath();g.moveTo(x+r,y);g.arcTo(x+w,y,x+w,y+h,r);g.arcTo(x+w,y+h,x,y+h,r);g.arcTo(x,y+h,x,y,r);g.arcTo(x,y,x+w,y,r);g.closePath();
 if(c){g.fillStyle=c;g.fill();}if(line){g.strokeStyle=line;g.lineWidth=lw||3;g.stroke();}
}
// 그림 조각: 가운데(x,y)에 원래 크기의 z배로
function art(g,k,x,y,z,a){const im=gmImg(k),w=im.naturalWidth*(z||1),h=im.naturalHeight*(z||1);if(a!==undefined)g.globalAlpha=a;g.drawImage(im,Math.round(x-w/2),Math.round(y-h/2),Math.round(w),Math.round(h));g.globalAlpha=1;}
const rows=(g,cs,y0,y1)=>{const h=(y1-y0)/cs.length;cs.forEach((c,i)=>box(g,0,y0+i*h,W,h+1,c));};
const hand=(g,x,y)=>g.drawImage(townFishArt('hand'),x-8,y,40,48);
const ticks=(g,x,y)=>{for(const d of [-1,1]){box(g,x+d*18-3,y+2,7,4,'#fff8c9');box(g,x+d*14-2,y-9,4,6,'#fff8c9');}};
const tap=(g,x,y)=>{ticks(g,x,y);hand(g,x,y);};
function arrow(g,x,y,dir,c,z){ // dir 0 위 · 1 오른쪽 · 2 아래 · 3 왼쪽
 z=z||1;g.save();g.translate(x,y);g.rotate((dir-1)*Math.PI/2);g.scale(z,z);
 const P=s=>{g.beginPath();g.moveTo(-17-s,-5-s);g.lineTo(1,-5-s);g.lineTo(1,-13-s*1.6);g.lineTo(16+s*1.7,0);g.lineTo(1,13+s*1.6);g.lineTo(1,5+s);g.lineTo(-17-s,5+s);g.closePath();};
 P(3);g.fillStyle=INK;g.fill();P(0);g.fillStyle=c||'#ffd23f';g.fill();g.restore();
}
function say(g,t,x,y,z,c){ // 짧은 숫자나 낱말
 g.font='900 '+z+'px "Jua","Galmuri11","Apple SD Gothic Neo","Malgun Gothic",sans-serif';g.textAlign='center';g.textBaseline='middle';
 g.lineJoin='round';g.lineWidth=Math.max(4,z*.28);g.strokeStyle=INK;g.strokeText(t,x,y);g.fillStyle=c||'#ffe37a';g.fillText(t,x,y);
}
const cross=(g,x,y,r)=>{g.lineCap='round';for(const [c,w] of [[INK,r*.62],['#ff4d6d',r*.36]]){g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.moveTo(x-r,y-r);g.lineTo(x+r,y+r);g.moveTo(x+r,y-r);g.lineTo(x-r,y+r);g.stroke();}};
function burst(g,x,y,r,c){g.fillStyle=c||'#ffe27a';g.beginPath();for(let i=0;i<16;i++){const a=i*Math.PI/8,q=i%2?r*.55:r;g.lineTo(x+Math.cos(a)*q,y+Math.sin(a)*q);}g.closePath();g.fill();}
// 어느 게임에도 안 나오는 동글동글한 몬스터 (c 몸 · d 그림자 · dir 보는 쪽 · m 표정: 0 보통 1 기쁨 2 어질)
function mon(g,x,y,r,c,d,dir,m){
 dir=dir||1;for(const s of [-1,1]){g.fillStyle=INK;g.beginPath();g.ellipse(x+s*r*.55,y-r*.86,r*.3,r*.46,s*.4,0,6.283);g.fill();g.fillStyle=c;g.beginPath();g.ellipse(x+s*r*.55,y-r*.82,r*.17,r*.32,s*.4,0,6.283);g.fill();}
 disc(g,x,y,r+3,INK);disc(g,x,y,r,d);disc(g,x,y-r*.1,r*.92,c);g.globalAlpha=.55;disc(g,x-dir*r*.34,y-r*.5,r*.2,'#fff');g.globalAlpha=1;
 const ex=x+dir*r*.22,ey=y-r*.02;
 if(m===2){g.strokeStyle=INK;g.lineWidth=2.5;for(const s of [-1,1]){g.beginPath();g.moveTo(ex+s*r*.34-3,ey-3);g.lineTo(ex+s*r*.34+3,ey+3);g.moveTo(ex+s*r*.34+3,ey-3);g.lineTo(ex+s*r*.34-3,ey+3);g.stroke();}}
 else for(const s of [-1,1]){g.fillStyle=INK;g.beginPath();g.ellipse(ex+s*r*.34,ey,r*.12,r*.18,0,0,6.283);g.fill();box(g,ex+s*r*.34-1,ey-r*.12,2,2,'#fff');}
 g.strokeStyle=INK;g.lineWidth=2.4;g.beginPath();if(m===1)g.arc(ex,ey+r*.22,r*.2,.1,3.04);else if(m===2)g.arc(ex,ey+r*.52,r*.16,3.3,6.1);else g.arc(ex,ey+r*.2,r*.13,.2,2.94);g.stroke();
}
const C={y:['#ffd83d','#e0a51c'],o:['#ff9a5c','#d8641f'],p:['#ff8fc4','#d8558f'],b:['#7fb8ff','#4379d1'],g:['#63d99a','#2f9f63'],v:['#b79bff','#7656d6']};
const m=(g,k,x,y,r,dir,f)=>mon(g,x,y,r,C[k][0],C[k][1],dir,f);

/* ---- 게임별 장면 ---- */
// 점프
const sky=g=>{rows(g,['#8fd3ff','#a9e0ff','#c5ecff','#dff6ff'],0,96);box(g,0,96,W,36,'#7ccf63');box(g,0,96,W,5,'#a8ec85');box(g,0,110,W,22,'#c58a4e');box(g,0,108,W,3,'#4f9a44');};
const hopPath=(g,x0,x1,top,y)=>{for(let i=0;i<=9;i++){const p=i/9;disc(g,x0+(x1-x0)*p,y-Math.sin(p*Math.PI)*top,2.6,'#ffffff');}};
// 레이싱: 길 위에서 본 모습
function road(g,night){box(g,0,0,W,H,night?'#1f4a47':'#5fc468');box(g,26,0,124,H,INK);box(g,30,0,116,H,night?'#2a2c46':'#555a72');for(const x of [68,107])for(let y=-6;y<H;y+=26)box(g,x,y,3,14,night?'#9aa0c8':'#eef0fa');}
// 리듬 댄스: 네 줄과 누르는 선
const LN=['l','d','u','r'];
function lanes(g,y){rows(g,['#201746','#2a1d58','#33246b'],0,H);for(let i=0;i<4;i++){box(g,12+i*38,0,36,H,i%2?'rgba(255,255,255,.05)':'rgba(255,255,255,.1)');art(g,'t_p_'+LN[i],30+i*38,y,.47,.95);}box(g,8,y-21,160,2,'#ffe37a');box(g,8,y+20,160,2,'#ffe37a');}
// 뽑기 기계 안쪽
function cabin(g){rows(g,['#3a2a73','#46348a','#523f9f'],0,96);box(g,0,10,W,6,'#c9ccf0');box(g,0,15,W,3,'#8a8fc0');box(g,0,96,W,36,'#2a1d58');for(let i=0;i<7;i++)art(g,i%3?'c_cap_n':'c_cap_r',14+i*25,112+(i%2)*6,.62,.9);}
// 카드
function card(g,x,y,w,h,k,o){o=o||{};rr(g,x,y,w,h,6,k?'#fffdf4':'#6a58d8',INK,3);if(k){m(g,k,x+w/2,y+h/2+2,w*.28,1,1);if(o.gold)rr(g,x+2,y+2,w-4,h-4,5,null,'#ffc93c',3);}else{rr(g,x+5,y+5,w-10,h-10,4,null,'#a99bff',2);disc(g,x+w/2,y+h/2,w*.16,'#a99bff');}}
const table=(g,a,b)=>rows(g,[a,b],0,H);
// 팡 판
function tiles(g,x0,y0,s,map){map.forEach((row,j)=>row.forEach((k,i)=>{const x=x0+i*s,y=y0+j*s;rr(g,x+1,y+1,s-2,s-2,7,k?C[k][0]:'#2a1f52',k?C[k][1]:'#3a2e6b',2);if(k)m(g,k,x+s/2,y+s/2+2,s*.27,1,1);}));}
// 두더지 구멍
function hole(g,x,y,k,f,cut){art(g,'w_hole_bg',x,y+12,.62);if(k==='bomb')art(g,'w_bomb',x,y-8,.9);else if(k){g.save();g.beginPath();g.rect(x-40,y-60,80,72);g.clip();m(g,k,x,y-6,17,1,f);g.restore();}art(g,'w_hole_fg',x,y+12,.62);}
const grass=g=>{rows(g,['#a7e28a','#93d676','#82ca66'],0,H);for(let i=0;i<9;i++)box(g,(i*47)%W,(i*31)%H,6,3,'#6bb552');};
// 꼬리물기 판
function field(g){const s=22;for(let j=0;j<6;j++)for(let i=0;i<8;i++)box(g,i*s,j*s,s,s,(i+j)%2?'#1f4a45':'#245650');}
const chain=(g,P,f)=>{for(let i=P.length-1;i>=0;i--)m(g,['y','o','p','b','g','v'][i%6],P[i][0],P[i][1],i?10:13,P[0][2]||1,i?0:f);};
const food=(g,x,y)=>{g.globalAlpha=.35;disc(g,x,y,18,'#fff6b0');g.globalAlpha=1;disc(g,x,y,13,INK);disc(g,x,y,11,'#ffd23f');disc(g,x-3,y-4,3.5,'#fff6d0');};
// 한방 승부 무대
function ring(g){rows(g,['#1c2453','#26306b','#314083'],0,92);disc(g,146,22,11,'#fff3c4');box(g,0,92,W,40,'#8a5a3a');box(g,0,92,W,5,'#d09a63');for(let i=0;i<8;i++)box(g,i*24,106+(i%2)*10,16,3,'#6e432a');}
// 번개 계산 무대
function quiz(g,q,ops,pick,ok){rows(g,['#2b1d63','#372678','#43308d'],0,H);rr(g,30,10,116,40,9,'#fff6df',INK,4);g.font='900 24px "Jua","Galmuri11",sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillStyle='#3b2a6b';g.fillText(q,W/2,31);
 ops.forEach((t,i)=>{const x=8+i*55,on=i===pick,gd=i===ok;rr(g,x,64,50,38,8,gd?'#55cf7c':on?'#ffcf4a':'#8c7bea',INK,4);g.font='900 21px "Jua","Galmuri11",sans-serif';g.fillStyle=gd||on?'#25351f':'#ffffff';g.fillText(t,x+25,84);});}

const S={
 duel:{a:[],c:['가까이 가서 빠른 공격!','휘두르면 방어!','막고 나서 되받아치기'],d:[
  g=>{ring(g);arrow(g,30,34,1,'#ffd23f',.9);m(g,'y',62,72,20,1,1);burst(g,96,66,17);g.strokeStyle='#fff';g.lineWidth=4;for(let i=0;i<3;i++){g.beginPath();g.moveTo(78,56+i*9);g.lineTo(92,52+i*9);g.stroke();}m(g,'b',124,74,20,-1,2);},
  g=>{ring(g);m(g,'b',132,72,20,-1,0);g.lineCap='round';for(const [q,w] of [[INK,13],['#ff9a5c',8],['#ffe0c2',3]]){g.strokeStyle=q;g.lineWidth=w;g.beginPath();g.moveTo(112,56);g.quadraticCurveTo(100,58,93,70);g.stroke();}m(g,'y',50,74,20,1,0);g.globalAlpha=.4;disc(g,56,72,31,'#8ff6ff');g.globalAlpha=1;g.strokeStyle='#8ff6ff';g.lineWidth=4;g.beginPath();g.arc(56,72,31,-1.2,1.2);g.stroke();g.strokeStyle='#ffffff';g.lineWidth=2;g.beginPath();g.arc(56,72,26,-.9,.5);g.stroke();burst(g,89,72,11,'#fff6b0');},
  g=>{ring(g);m(g,'b',126,76,20,-1,2);for(let i=0;i<3;i++){burst(g,108+i*18,40-(i%2)*7,6,'#fff6b0');}arrow(g,44,36,1,'#ff8fc4',.9);m(g,'y',74,72,20,1,1);burst(g,103,70,14,'#ff9a5c');}]},
 snake:{a:[],c:['밀어서 방향 바꾸기','열매를 먹으면 길어져요','꾹 누르면 점수 1.5배'],d:[
  (g,t)=>{field(g);chain(g,[[104,44,1],[84,44],[66,44],[66,62],[66,80]],1);arrow(g,140,44,1,'#ffd23f',.85);if(t){g.globalAlpha=.45;g.drawImage(townFishArt('hand'),78,84,40,48);g.globalAlpha=1;hand(g,116,80);}else{for(const [x,y,d] of [[120,112,3],[146,112,1],[133,92,0]]){rr(g,x-11,y-9,22,18,4,'#fff6df',INK,3);arrow(g,x,y,d,'#8c7bea',.42);}}},
  g=>{field(g);chain(g,[[86,66,1],[66,66],[48,66],[30,66],[14,66]],1);food(g,128,66);for(let i=0;i<3;i++)box(g,102+i*5,64,3,3,'#fff6b0');say(g,'+1',130,34,24);},
  (g,t)=>{field(g);for(let i=0;i<3;i++){box(g,4,34+i*13,30-i*6,4,'#8ff0ff');}chain(g,[[116,48,1],[97,48],[79,48],[61,48]],1);say(g,'×1.5',140,20,22);rr(g,36,84,70,38,9,'#ff9238',INK,4);g.font='900 17px "Jua","Galmuri11",sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillStyle='#fff';g.fillText(t?'부스트':'Space',71,103);if(t)hand(g,102,92);}]},
 jump:{a:['j_rock','j_pillar','rocket','j_bush'],c:['톡 눌러 뛰어넘기','높은 기둥은 두 번 톡톡!','아슬아슬하게 세 번 넘으면 로켓!'],d:[
  g=>{sky(g);hopPath(g,34,130,50,84);art(g,'j_rock',84,88,1);m(g,'y',82,32,14,1,1);tap(g,132,82);},
  g=>{sky(g);art(g,'j_pillar',112,60,.72);for(let i=0;i<=5;i++){const p=i/5;disc(g,26+34*p,84-34*Math.sin(p*1.9),2.6,'#fff');}for(let i=1;i<=6;i++){const p=i/6;disc(g,58+98*p,54-42*Math.sin(p*2.6),2.6,'#ffe37a');}say(g,'1',34,38,21,'#ffffff');say(g,'2',78,38,21);m(g,'y',112,13,10,1,1);hand(g,18,84);hand(g,46,84);ticks(g,18,82);ticks(g,46,82);},
  g=>{sky(g);art(g,'j_bush',44,88,1);hopPath(g,16,72,34,84);burst(g,64,66,9,'#fff6b0');art(g,'rocket',118,44,1.5);for(let i=0;i<3;i++)disc(g,100-i*13,62+i*9,8-i*1.6,i%2?'#ffd23f':'#ff7a3c');for(let i=0;i<3;i++){disc(g,104+i*22,114,9,INK);disc(g,104+i*22,114,6.5,'#ffd23f');}}]},
 beat:{a:['t_p_l','t_p_d','t_p_u','t_p_r','t_n_l','t_n_d','t_n_u','t_n_r'],c:['선에 닿을 때 톡!','긴 줄은 끝까지 꾹!','빈 줄을 누르면 점수가 깎여요'],d:[
  g=>{lanes(g,96);art(g,'t_n_l',30,20,.55,.55);art(g,'t_n_l',30,52,.55,.75);art(g,'t_n_u',106,94,.6);burst(g,106,62,9,'#fff6b0');tap(g,108,88);},
  g=>{lanes(g,96);box(g,58,0,20,92,'#ff8fc4');box(g,63,0,5,92,'#ffd6eb');art(g,'t_n_d',68,94,.6);g.strokeStyle='#fff6b0';g.lineWidth=3;for(const r of [22,30]){g.beginPath();g.arc(68,94,r,-2.6,-.5);g.stroke();}hand(g,70,86);},
  g=>{lanes(g,96);art(g,'t_n_l',30,34,.6);hand(g,146,86);cross(g,144,66,15);say(g,'−1',104,40,24,'#ff9aa8');}]},
 calc:{a:['lightning'],c:['맞는 답을 톡!','빨리 맞히면 번개 점수!','틀리면 정답을 보여 줘요'],d:[
  g=>{quiz(g,'7 + 5',['11','12','13'],1);tap(g,92,92);},
  g=>{quiz(g,'6 × 4',['24','20','28'],0);art(g,'lightning',34,114,1.25);say(g,'+2',72,115,25);art(g,'lightning',110,114,1.25);},
  g=>{quiz(g,'13 − 8',['6','4','5'],0,2);cross(g,33,112,9);g.lineCap='round';for(const [c,w] of [[INK,11],['#7dffb0',6]]){g.strokeStyle=c;g.lineWidth=w;g.beginPath();g.moveTo(132,112);g.lineTo(140,121);g.lineTo(155,104);g.stroke();}}]},
 catch:{a:['k_ball_n','k_ball_g','k_bomb','k_basket_n'],c:['밀어서 바구니 옮기기','정중앙으로 이어 받으면 덤!','폭탄은 피하기'],d:[
  (g,t)=>{sky(g);art(g,'k_ball_n',112,26,.9);art(g,'k_ball_n',46,48,.8,.75);art(g,'k_basket_n',88,88,1);arrow(g,26,88,3,'#ffd23f',.8);arrow(g,150,88,1,'#ffd23f',.8);if(t)hand(g,90,84);},
  g=>{sky(g);g.strokeStyle='#ffffff';g.lineWidth=3;g.setLineDash([6,6]);g.beginPath();g.moveTo(88,4);g.lineTo(88,80);g.stroke();g.setLineDash([]);art(g,'k_ball_g',88,50,1.1);art(g,'k_basket_n',88,92,1.15);say(g,'+1',26,70,19,'#ffffff');say(g,'+2',34,40,23,'#8ff0ff');say(g,'+3',144,40,29);},
  g=>{sky(g);art(g,'k_bomb',58,38,1.5);cross(g,92,26,11);art(g,'k_basket_n',124,92,1);arrow(g,86,92,1,'#ffd23f',.7);}]},
 whack:{a:['w_hole_bg','w_hole_fg','w_bomb','w_hammer'],c:['나오면 콩!','빈 구멍은 점수가 깎여요','폭탄은 누르지 않기'],d:[
  g=>{grass(g);hole(g,40,40);hole(g,136,40);hole(g,88,86,'y',2);burst(g,104,48,14);art(g,'w_hammer',126,42,1.15);},
  g=>{grass(g);hole(g,88,78);art(g,'w_hammer',108,44,1.1,.9);say(g,'−1',40,36,27,'#ff9aa8');cross(g,88,86,13);},
  g=>{grass(g);hole(g,76,84,'bomb');cross(g,124,82,14);say(g,'−10',132,30,26,'#ff9aa8');}]},
 race:{a:['r_me_n','r_me_b','r_en_b','r_en_g','r_cone','r_flame3'],c:['차선을 바꿔 피하기','스쳐 지나면 칸이 차요','세 칸이 차면 부스트!'],d:[
  (g,t)=>{road(g);art(g,'r_cone',88,26,1.1);art(g,'r_me_n',88,96,.95,.4);art(g,'r_me_n',126,82,1);arrow(g,104,62,1,'#ffd23f',.75);if(t)for(const [x,d] of [[16,3],[160,1]]){rr(g,x-14,96,28,26,6,'#4f8ff0',INK,3);arrow(g,x,109,d,'#ffffff',.55);}},
  g=>{road(g);art(g,'r_en_b',70,52,1);art(g,'r_me_n',108,62,1);for(let i=0;i<4;i++)box(g,86+(i%2)*4,36+i*10,5,5,'#ffe37a');for(let i=0;i<3;i++){rr(g,52+i*25,106,22,13,3,i<2?'#ffd23f':'#3a2e6b',INK,3);}},
  (g,t)=>{road(g);art(g,'r_en_g',62,24,.8,.9);burst(g,88,30,20,'#ff9a5c');art(g,'r_flame3',88,104,.85);art(g,'r_me_b',88,68,1.15);for(let i=0;i<3;i++){box(g,42+i*3,40+i*22,4,18,'#ffffff');box(g,130-i*3,40+i*22,4,18,'#ffffff');}if(t)hand(g,128,84);}]},
 claw:{a:['c_cap_n','c_cap_r','c_cap_g','c_claw_open','c_claw_close','c_claw_mag'],c:['캡슐 바로 위에서 톡!','정중앙이면 점수가 커요','빈손이면 점수가 깎여요'],d:[
  (g,t)=>{cabin(g);box(g,86,16,4,14,'#c9ccf0');art(g,'c_claw_open',88,46,1.05);arrow(g,44,42,1,'#ffd23f',.75);g.strokeStyle='#ffe37a';g.lineWidth=3;g.setLineDash([5,5]);g.beginPath();g.moveTo(88,74);g.lineTo(88,98);g.stroke();g.setLineDash([]);if(t)tap(g,134,76);},
  g=>{cabin(g);box(g,86,16,4,8,'#c9ccf0');art(g,'c_cap_g',88,68,1.05);art(g,'c_claw_close',88,44,1.05);burst(g,46,46,10,'#fff6b0');say(g,'+8',136,50,30);},
  g=>{cabin(g);box(g,86,16,4,10,'#c9ccf0');art(g,'c_claw_open',88,46,1.05);say(g,'−3',136,54,28,'#ff9aa8');cross(g,46,54,13);}]},
 merge:{a:[],c:['자리를 잡고 놓기','같은 것끼리 합쳐져요','점선을 넘으면 끝나요'],d:[
  (g,t)=>{table(g,'#2b2056','#35286a');rr(g,34,-10,108,134,8,'#43348a','#c9b8ff',4);m(g,'y',88,22,13,1,1);g.strokeStyle='#ffe37a';g.lineWidth=3;g.setLineDash([5,6]);g.beginPath();g.moveTo(88,42);g.lineTo(88,84);g.stroke();g.setLineDash([]);m(g,'b',62,98,18,1,0);m(g,'y',98,102,13,1,0);if(t)hand(g,112,16);arrow(g,60,24,3,'#ffd23f',.55);},
  g=>{table(g,'#2b2056','#35286a');m(g,'y',36,54,17,1,1);m(g,'y',78,54,17,-1,1);burst(g,57,54,9);arrow(g,104,92,1,'#ffd23f',.9);m(g,'p',142,78,27,-1,1);},
  g=>{table(g,'#2b2056','#35286a');rr(g,34,4,108,122,8,'#43348a','#c9b8ff',4);m(g,'b',62,98,20,1,2);m(g,'p',110,96,23,1,2);m(g,'g',74,58,17,1,2);m(g,'o',110,44,21,1,2);g.strokeStyle='#ff5a7a';g.lineWidth=4;g.setLineDash([9,6]);g.beginPath();g.moveTo(38,38);g.lineTo(138,38);g.stroke();g.setLineDash([]);say(g,'!',18,38,30,'#ff9aa8');}]},
 pang:{a:['lightning'],c:['밀어서 셋 맞추기','넷은 번개, 다섯은 마스터볼!','안 맞으면 10점이 깎여요'],d:[
  (g,t)=>{table(g,'#1f1746','#281d57');tiles(g,22,0,44,[['y','y','b'],['g','p','y'],['b','g','p']]);arrow(g,132,46,0,'#ffffff',.6);if(t)hand(g,138,56);},
  g=>{table(g,'#1f1746','#281d57');tiles(g,0,8,44,[['p','p','p','p']]);g.strokeStyle='#fff6b0';g.lineWidth=4;rr(g,3,11,170,38,8,null,'#fff6b0',4);arrow(g,88,70,2,'#ffd23f',.6);box(g,0,98,W,14,'#7ad7ff');box(g,0,102,W,5,'#ffffff');art(g,'lightning',88,105,1.9);},
  g=>{table(g,'#1f1746','#281d57');tiles(g,44,10,44,[['y','b'],['g','p']]);cross(g,88,32,13);say(g,'−10',88,116,26,'#ff9aa8');}]},
 mem:{a:[],c:['처음에 잘 외워요','같은 그림 두 장 찾기','세 짝마다 엿보기 +1'],d:[
  g=>{table(g,'#1a2350','#222d63');['y','p','b','g','y','p'].forEach((k,i)=>card(g,16+(i%3)*50,8+Math.floor(i/3)*60,44,54,k));},
  g=>{table(g,'#1a2350','#222d63');['y','','','','y',''].forEach((k,i)=>card(g,16+(i%3)*50,8+Math.floor(i/3)*60,44,54,k,{gold:1}));burst(g,62,64,13);tap(g,92,90);},
  g=>{table(g,'#1a2350','#222d63');for(let i=0;i<3;i++){card(g,10+i*56,10,24,32,['y','p','b'][i]);card(g,28+i*56,14,24,32,['y','p','b'][i]);}arrow(g,88,64,2,'#ffd23f',.6);rr(g,40,84,96,38,10,'#b79bff',INK,4);g.fillStyle='#fff';g.beginPath();g.ellipse(66,103,15,9,0,0,6.283);g.fill();disc(g,66,103,6.5,INK);disc(g,64,101,2,'#fff');say(g,'+1',110,104,23);}]}
};
/* 그림 세 장. 조각 그림이 아직 안 펼쳐졌으면 null (다음에 다시 물어봐요) */
function townGuide(k,touch){
 const q=S[k];if(!q)return null;const key=k+(touch?'1':'0');if(cache[key])return cache[key];
 for(const a of q.a){const im=gmImg(a);if(!im||!im.complete||!im.naturalWidth)return null;}
 return cache[key]=q.d.map((f,i)=>({t:q.c[i],s:1,img:sheet(g=>f(g,!!touch))}));
}
return {townGuide};
};
