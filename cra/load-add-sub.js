// add-sub-cra.html의 두 <script>(계산 엔진, 화면)를 브라우저 없이 Node에서 불러온다. 검사용.
const fs=require('fs'),path=require('path'),Module=require('module');
// 무엇을 물어도 탈이 나지 않는 가짜 요소. innerHTML에 넣은 글은 그대로 돌려준다.
const fake=()=>{const kept={};return new Proxy(function(){},{
  get:(t,k)=>{
    if(k===Symbol.toPrimitive)return()=>'';
    if(k===Symbol.iterator)return function*(){};
    if(k==='length')return 0;
    if(k==='then')return undefined;
    if(k in kept)return kept[k];
    if(k==='forEach'||k==='map'||k==='filter')return()=>[];
    if(k==='innerHTML'||k==='textContent'||k==='value'||k==='className')return '';
    if(k==='classList')return{add(){},remove(){},toggle(){},contains(){return false}};
    if(k==='style')return kept.style={setProperty(){},removeProperty(){}};
    if(k==='dataset')return kept.dataset={};
    if(k==='getBoundingClientRect')return()=>({left:0,top:0,width:390,height:800,right:390,bottom:800});
    if(k==='querySelector'||k==='closest')return()=>null;
    if(k==='querySelectorAll')return()=>[];
    return typeof k==='string'&&/^(add|remove|append|set|scroll|focus|blur|click|animate|insert)/.test(k)?()=>fake():undefined;
  },
  set:(t,k,v)=>{kept[k]=v;return true}})};
module.exports=(file=path.join(__dirname,'add-sub-cra.html'))=>{
  const src=[...fs.readFileSync(file,'utf8').matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]);
  const m=new Module('add-sub-engine');m._compile(src[0],'add-sub-engine.js');
  const els={},document=fake();
  document.getElementById=id=>els[id]??=fake();
  document.querySelector=()=>null;document.querySelectorAll=()=>[];document.addEventListener=()=>{};
  document.body=fake();document.documentElement=fake();
  const window={MonsterdyAddSubEngine:m.exports,addEventListener(){},removeEventListener(){},matchMedia:()=>({matches:false,addEventListener(){}}),innerWidth:390,innerHeight:844};
  // 시간이 지나면 일어나는 일(잠금 풀기 등)은 일어나지 않게 한다. mount는 화면 코드가 id로 바로 부르는 요소.
  const names='window,document,MonsterdyAddSubEngine,requestAnimationFrame,cancelAnimationFrame,getComputedStyle,setTimeout,clearTimeout,setInterval,clearInterval,navigator,location,mount';
  const give='SCENARIOS,state,render,ALL_STAGES,ALL_ELEM_CASES,buildDynamicV50,getAllowedStages,getDragConfig,isDragStepDone,dragStatusHtml,defaultMsg, stepHint,placeValueTableHtml,vertHtml,formatMath,mbEx,svgConfrontVisual,renderMisIntroModal,wholeAnswer,ctx:()=>DYN_CTX';
  const ui=new Function(names,src[1]+`\n;return {${give}};`)(window,document,m.exports,()=>0,()=>{},()=>({}),()=>0,()=>{},()=>0,()=>{},{},{search:'',href:''},document.getElementById('mount'));
  // 식을 넣고 자동 단계를 만든다: {sc: 단계들, p: 읽은 식, allowed: 열리는 단계}
  ui.build=(q,wrong='')=>{ui.state.prob='dyn';ui.buildDynamicV50(q,wrong);const c=ui.ctx();return {sc:ui.SCENARIOS.dyn,p:c&&c.p,ctx:c,allowed:ui.getAllowedStages()}};
  ui.screen=()=>{ui.render();return els.mount.innerHTML};
  ui.E=m.exports;
  return ui;
};
module.exports.fake=fake;
