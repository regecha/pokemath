// mul-cra.html의 화면 코드(둘째 <script>)를 브라우저 없이 Node에서 불러온다. 검사용. 그림을 그리는 함수만 돌려준다.
const fs=require('fs'),path=require('path'),{fake}=require('./load-add-sub.js');
module.exports=(E,file=path.join(__dirname,'mul-cra.html'))=>{
  const src=[...fs.readFileSync(file,'utf8').matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1])[1].trim();
  if(!src.endsWith('})();'))throw new Error('화면 코드의 끝이 달라졌어요');
  const document=fake();document.getElementById=()=>null;document.querySelector=()=>null;document.addEventListener=()=>{};
  document.createElement=()=>({getContext:()=>({measureText:x=>({width:[...String(x)].reduce((w,c)=>w+(c>'가'?16:9),0)})})}); // 글 너비는 어림으로
  const window={MonsterdyMultiplyEngine:E,addEventListener(){},removeEventListener(){},dispatchEvent(){},matchMedia:()=>({matches:false,addEventListener(){}}),innerWidth:390,innerHeight:844};
  const names='window,document,requestAnimationFrame,cancelAnimationFrame,getComputedStyle,setTimeout,clearTimeout,setInterval,clearInterval,navigator,location';
  return new Function(names,'return '+src.slice(0,-5)+'\nreturn {PICK,pickPic,pickView,mxPairView,record,formatMath};})()')(window,document,()=>0,()=>{},()=>({}),()=>0,()=>{},()=>0,()=>{},{},{search:'',href:''});
};
