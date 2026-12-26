// mul-cra.html 안의 계산 엔진(첫 번째 <script>)만 꺼내 Node에서 쓰게 한다.
const fs=require('fs'),path=require('path'),Module=require('module');
module.exports=(file=path.join(__dirname,'mul-cra.html'))=>{
  const html=fs.readFileSync(file,'utf8'),src=html.match(/<script>(\/\*! 몬스터디[\s\S]*?)<\/script>/)[1];
  const m=new Module('mul-engine');m._compile(src,'mul-engine.js');return m.exports;
};
