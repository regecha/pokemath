// ---- 단계 풀이 팝업: 틀리면 빈칸을 채우며 같이 풀어요 (1학년 수학) ----
(function(){if(document.getElementById('stepSolCss'))return;var st=document.createElement('style');st.id='stepSolCss';st.textContent=`
.stepSol{padding:4px 2px 8px;text-align:center;overflow-anchor:none}
.stepSol h2{font-size:20px;margin:4px 0 10px}
.stepQ{font-size:19px;font-weight:700;line-height:1.5;margin-bottom:10px}
.stepModel{margin:2px 0 10px}
.stepModel svg,.stepModel img{max-width:100%;height:auto}
.stepVert{display:inline-block;text-align:right;font-size:30px;font-weight:800;line-height:1.25;margin:4px 0 10px;font-variant-numeric:tabular-nums}
.stepVertRow{display:flex;justify-content:flex-end;align-items:center;gap:10px}
.stepVertOp{width:26px;text-align:center}
.stepVertLine{border-top:3px solid #333;margin:2px 0 4px}
.stepVertAns{display:flex;gap:2px}
.stepVertDigits{display:flex;gap:2px}
.stepVertDigit{display:inline-flex;align-items:center;justify-content:center;width:34px;height:42px}
.stepVertBox{display:inline-flex;align-items:center;justify-content:center;width:34px;height:42px;border:2px dashed #b9a06a;border-radius:8px;background:#fff8e1;color:#1a73e8}
.stepVertBox.fill{border-style:solid;border-color:#2e9e5b;background:#e6f7ec;color:#1a7a3a}
.stepList{margin:4px 0}
.stepRow{margin:10px 0;padding:10px;border:2px solid #e8e0c4;border-radius:14px;background:#fffdf3;text-align:left}
.stepRow.cur{border-color:#f0a030;background:#fff6e6;box-shadow:0 2px 0 #f0a030}
.stepRow.done{border-color:#bfe3c6;background:#f0faf2}
.stepTxt{font-size:15px;line-height:1.55;margin-bottom:6px}
.stepEq{font-size:24px;font-weight:800;text-align:center;letter-spacing:1px;line-height:1.4}
.stepBlank{min-width:46px;height:48px;padding:0 8px;font-size:26px;font-weight:800;border:3px dashed #e67700;border-radius:10px;background:#fff;color:#333;vertical-align:middle;cursor:pointer}
.stepBlank.has{border-style:solid;border-color:#1a73e8;color:#1a73e8}
.stepBlank.wrong{border-color:#e03131;color:#e03131;background:#fff0f0}
.stepAns{color:#1a7a3a}
.stepMsg{font-size:15px;min-height:22px;margin:4px 0 8px;color:#5a4a2a}
.stepPad{position:sticky;bottom:0;display:grid;grid-template-columns:repeat(3,1fr);gap:8px;padding:10px 4px 6px;background:#fff;border-top:2px solid #f0e0b8;z-index:2}
.stepChoices{position:sticky;bottom:0;display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:8px;padding:10px 4px 6px;background:#fff;border-top:2px solid #f0e0b8;z-index:2}
.stepChoice{min-width:0;overflow-wrap:anywhere;min-height:56px;font-size:19px;font-weight:800;border:2px solid #d8cfae;border-radius:12px;background:#fffdf3;cursor:pointer;padding:8px 4px;line-height:1.25}
.stepChoice:active{background:#ffe9bd}
.stepChoice.wrong{border-color:#e03131;color:#e03131;background:#fff0f0}
.stepKey{height:56px;font-size:26px;font-weight:800;border:2px solid #d8cfae;border-radius:12px;background:#fffdf3;cursor:pointer}
.stepKey:active{background:#ffe9bd}
.stepKey.ok{background:#ffd43b;border-color:#e8a100}
.stepSkip{margin-top:10px;background:none;border:none;color:#8a8a8a;font-size:13px;text-decoration:underline;cursor:pointer}
.stepFinal{font-size:16px;line-height:1.6;margin:10px 0}
@keyframes stepShake{0%,100%{transform:translateX(0)}25%{transform:translateX(-6px)}75%{transform:translateX(6px)}}
.stepShake{animation:stepShake .3s ease-in-out 2}
.stepBlank{display:inline-flex;gap:3px;align-items:center;justify-content:center;padding:0 6px}
.stepDigit{display:inline-flex;align-items:center;justify-content:center;min-width:26px;height:40px}
.stepDigit.empty{color:#c9a24a;font-size:22px}
.fr .stepBlank{min-width:34px;height:36px;padding:0 4px;margin:0 0 4px;font-size:22px;gap:1px;border-width:2.5px}.fr i+i .stepBlank{margin:4px 0 0}.fr .stepDigit{min-width:18px;height:28px}.fr .stepDigit.empty{font-size:17px}
.stepEq .fr,.stepChoice .fr{letter-spacing:0}
#pvSpec .fr .stepAns{padding:0 2px;background:none}#pvSpec .fr .pvsBlank{margin:0 0 2px}#pvSpec .fr i+i .pvsBlank{margin:2px 0 0}
.stepTop{position:relative}
.stepDoodle{position:absolute;inset:0;width:100%;height:100%;z-index:3;pointer-events:none;touch-action:none}
.stepDoodle.on{pointer-events:auto;cursor:crosshair}
.stepTools{display:flex;gap:8px;justify-content:center;margin:0 0 8px}
.stepTools button{padding:6px 12px;border:2px solid #d8cfae;border-radius:999px;background:#fffdf3;font:700 14px/1 'Jua','Noto Sans KR',sans-serif;color:#5a4a2a;cursor:pointer}
.stepTools button.on{background:#ffd43b;border-color:#e8a100}
`;document.head.appendChild(st);})();

// 수 배열 빈칸(1h/1m/2j/2q): <b>3, 4, □, 6, 7</b>에서 규칙을 읽어요
function stepSeq(q){
  const m=String(q.q||'').match(/<b[^>]*>([^<]*)<\/b>/);
  if(!m)return null;
  const parts=m[1].split(',').map(s=>s.trim());
  const bi=parts.indexOf('□');
  if(bi<0)return null;
  const vals=parts.map(p=>p==='□'?null:+p);
  if(vals.some(v=>v!==null&&!isFinite(v)))return null;
  let step=null;
  for(let i=1;i<vals.length;i++){if(vals[i]!==null&&vals[i-1]!==null){const d=vals[i]-vals[i-1];if(step===null)step=d;else if(d!==step)return null;}}
  if(step===null||step===0)return null;
  let base=null,baseI=-1;
  for(let i=0;i<vals.length;i++)if(vals[i]!==null){base=vals[i];baseI=i;break;}
  const ans=base+step*(bi-baseI);
  if(ans!==+q.a)return null;
  const prev=bi>0?vals[bi-1]:null,next=bi<vals.length-1?vals[bi+1]:null;
  const rule=Math.abs(step)+(step>0?'씩 커지는':'씩 작아지는');
  const txt=(prev!==null&&next!==null?'□ 앞은 '+prev+', 뒤는 '+next+(hasJong(String(next))?'이에요. ':'예요. '):'')+'수가 '+rule+' 규칙이에요.';
  return {steps:[{text:txt,eq:parts.join(', '),ans:String(ans)}],final:ans};
}

// 국어 글 읽기·낱말·문장 심화 단계 풀이: ① 글에서 근거 고르기 ② 근거를 바탕으로 답 고르기.
// 다른 국어 유형은 팝업으로 바꾸면 해설의 규칙 설명이 사라지고 선택지를 찍어 맞히게 되므로,
// koBuild에서 해설 끝에 단계 풀이 문장(KO_STEP_HINT)을 붙이는 방식으로 둔다.
function stepSolKo(q){
  try{
    if(!q||!q.ko||!q.ch||!q.ch.includes(q.a))return null;
    if(q.koSnapshotOnly)return{steps:[{text:'저장된 원래 문제와 보기를 다시 비교해 보세요.',eq:'답: □',ans:q.a,choice:q.ch.slice()}],final:q.a};
    const shuf=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(rnd()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};
    const mkCh=(ans,pool)=>shuf([...new Set([ans,...pool.filter(x=>x&&String(x)!==String(ans))])].slice(0,4));
    const t=q.type;

    // 사후 해설(koExplain)을 아직 풀어야 할 단계의 질문으로 재사용하지 않는다.
    if(t==='reading'||t==='read'||t==='deep'){
      const last={text:'질문이 요구하는 것과 글의 내용을 견주어 답을 골라요.',eq:'답: □',ans:q.a,choice:q.ch.slice()};
      const clue=String(q.koClue||''),a=String(q.a);if(!clue||!Array.isArray(q.koClueW)||clue===a||(a.length>=2&&clue.includes(a)))return{steps:[last],final:q.a};
      const pool=[...new Set([clue,...q.koClueW])];if(pool.length<2)return{steps:[last],final:q.a};
      return{steps:[{text:q.koClueQ||'질문과 이어지는 단서를 먼저 골라요.',eq:'먼저 확인: □',ans:clue,choice:shuf(pool)},last],final:q.a};
    }

    const im=String(q.iid||'').match(/^[a-z]+(\d+)$/);
    const it=im&&typeof KO_BANK!=='undefined'&&KO_BANK[t]?KO_BANK[t][+im[1]]:null;
    if(!it)return null;

    // 규칙 기반 1단계 판별 도우미 (pick / fix / dict 공용)
    const ruleStep=(a,ws,e)=>{
      const all=[a,...ws].join(' ');
      if((/^(안|않)/.test(a)||(all.includes('안')&&all.includes('않')))&&/서술어|지 않다|아니/.test(e)){
        const isAn=a==='안'||a.startsWith('안');
        const ans=isAn?'서술어 앞에 띄어 쓰는 부정 부사':'‘-지 않다’처럼 ‘지’ 뒤에 쓰는 말';
        return {text:'‘안’과 ‘않’ 중 어디에 쓰는 말인지 먼저 구별해 봐요.',eq:'기준: □',ans,choice:mkCh(ans,['서술어 앞에 띄어 쓰는 부정 부사','‘-지 않다’처럼 ‘지’ 뒤에 쓰는 말','명사를 꾸며 주는 말'])};
      }
      if(!/돼지/.test(all)&&/[되돼됬됐]/.test(all)&&/되어|‘하’|‘해’|'하'|'해'|준말/.test(e)){
        const isDwae=/[돼됐]/.test(a);
        const ans=isDwae?'‘해’(되어)를 넣어 말이 됨':'‘하’(되)를 넣어 말이 됨';
        return {text:'빈칸 자리에 ‘하’와 ‘해’를 넣어 보세요. 어느 쪽이 자연스러운가요?',eq:'판별: □',ans,choice:mkCh(ans,['‘해’(되어)를 넣어 말이 됨','‘하’(되)를 넣어 말이 됨','‘히’를 넣어 말이 됨'])};
      }
      if(/로서/.test(all)&&/로써/.test(all)){
        const ans=/로서/.test(a)?'자격이나 신분':'수단이나 도구';
        return {text:'‘로서’와 ‘로써’의 쓰임을 먼저 구별해 봐요.',eq:'뜻: □',ans,choice:mkCh(ans,['자격이나 신분','수단이나 도구','장소나 방향'])};
      }
      if(/^(데|대)$/.test(a)||/남에게 들은 말/.test(e)){
        const ans=a==='대'?'남에게 들은 말을 전할 때':'내가 직접 겪은 일을 말할 때';
        return {text:'‘-대’와 ‘-데’ 중 어떤 상황인지 먼저 짚어봐요.',eq:'상황: □',ans,choice:mkCh(ans,['남에게 들은 말을 전할 때','내가 직접 겪은 일을 말할 때','앞으로 할 약속을 말할 때'])};
      }
      if(/^(든|던|든지|던지)$/.test(a)){
        const ans=/던/.test(a)?'지난 일을 떠올릴 때':'여러 가지 중 고를 때';
        return {text:'‘-던’과 ‘-든’ 중 어떤 뜻인지 먼저 확인해요.',eq:'뜻: □',ans,choice:mkCh(ans,['지난 일을 떠올릴 때','여러 가지 중 고를 때','명령이나 부탁을 할 때'])};
      }
      if(/어떻게/.test(all)&&/어떡해/.test(all)){
        const ans=a.includes('어떻게')?'‘어떤 방법으로’ (뒤 말을 꾸밈)':'‘어떻게 해’의 준말 (문장 끝)';
        return {text:'‘어떻게’와 ‘어떡해’ 중 어느 쓰임인지 먼저 골라 봐요.',eq:'쓰임: □',ans,choice:mkCh(ans,['‘어떤 방법으로’ (뒤 말을 꾸밈)','‘어떻게 해’의 준말 (문장 끝)','시간을 묻는 말'])};
      }
      if(/왠/.test(all)&&/웬/.test(all)){
        const ans=/왠/.test(a)?'‘왜인지’가 줄어든 말':'‘어떠한·어찌 된’ 뜻으로 뒷말을 꾸밈';
        return {text:'‘왠’과 ‘웬’ 중 어떤 뜻으로 쓰인 자리인지 먼저 골라 봐요.',eq:'뜻: □',ans,choice:mkCh(ans,['‘왜인지’가 줄어든 말','‘어떠한·어찌 된’ 뜻으로 뒷말을 꾸밈','시간의 순서를 나타냄'])};
      }
      if((/다르|달라|달랐/.test(all)&&/틀리|틀려|틀렸/.test(all))||/다르다.*틀리다/.test(e)){
        const ans=/다르|달라|달랐/.test(a)?'서로 같지 않음':'셈이나 사실이 잘못됨';
        return {text:'‘다르다’와 ‘틀리다’ 중 이 문장에 맞는 뜻을 먼저 골라 봐요.',eq:'뜻: □',ans,choice:mkCh(ans,['서로 같지 않음','셈이나 사실이 잘못됨','크기가 더 큼'])};
      }
      if((/며칠/.test(all)&&/몇\s*일/.test(all))||/며칠.*몇일/.test(e)){
        const ans='날짜나 날수는 항상 ‘며칠’로 적음';
        return {text:'날짜나 날수를 물을 때의 표준 표기 기준을 먼저 확인해요.',eq:'규칙: □',ans,choice:mkCh(ans,['날짜나 날수는 항상 ‘며칠’로 적음','‘몇’과 ‘일’을 합쳐 ‘몇일’로 적음','날짜일 때만 ‘몇칠’로 적음'])};
      }
      if((/맞히|맞혀/.test(all)&&/맞추|맞춰/.test(all))||/맞히다.*맞추다|맞추다.*맞히다/.test(e)){
        const ans=/맞히|맞혀/.test(a)?'정답이나 과녁에 적중하게 함':'둘 이상을 서로 대어 보거나 짝지음';
        return {text:'‘맞히다’와 ‘맞추다’ 중 어떤 뜻인지 먼저 구별해 봐요.',eq:'뜻: □',ans,choice:mkCh(ans,['정답이나 과녁에 적중하게 함','둘 이상을 서로 대어 보거나 짝지음','하던 일을 모두 끝냄'])};
      }
      if((/부치|부쳐/.test(all)&&/붙이|붙여/.test(all))||/부치다.*붙이다|붙이다.*부치다/.test(e)){
        const ans=/붙이|붙여/.test(a)?'떨어지지 않게 맞닿게 함':'편지·물건을 보내거나 전을 구움';
        return {text:'‘부치다’와 ‘붙이다’ 중 어떤 장면인지 먼저 구별해 봐요.',eq:'뜻: □',ans,choice:mkCh(ans,['떨어지지 않게 맞닿게 함','편지·물건을 보내거나 전을 구움','물건을 바닥에 내려놓음'])};
      }
      if((/가르치|가르쳐/.test(all)&&/가리키|가리켜/.test(all))||/가르치다.*가리키다/.test(e)){
        const ans=/가르치|가르쳐/.test(a)?'지식이나 기술을 알려 줌':'손가락·바늘로 방향이나 대상을 보임';
        return {text:'‘가르치다’와 ‘가리키다’의 뜻 차이를 먼저 확인해요.',eq:'뜻: □',ans,choice:mkCh(ans,['지식이나 기술을 알려 줌','손가락·바늘로 방향이나 대상을 보임','높은 곳을 올려다봄'])};
      }
      if((/이따가/.test(all)&&/있다가/.test(all))||/이따가.*있다가/.test(e)){
        const ans=/이따가/.test(a)?'조금 지난 뒤에':'어느 곳에 머물러 있다가';
        return {text:'‘이따가’와 ‘있다가’ 중 어떤 뜻인지 먼저 구별해 봐요.',eq:'뜻: □',ans,choice:mkCh(ans,['조금 지난 뒤에','어느 곳에 머물러 있다가','아주 오래전에'])};
      }
      if((/반드시/.test(all)&&/반듯이/.test(all))||/반드시.*반듯이/.test(e)){
        const ans=/반드시/.test(a)?'꼭, 틀림없이':'비뚤어지지 않고 바르게';
        return {text:'‘반드시’와 ‘반듯이’ 중 어떤 뜻인지 먼저 골라 봐요.',eq:'뜻: □',ans,choice:mkCh(ans,['꼭, 틀림없이','비뚤어지지 않고 바르게','아주 천천히'])};
      }
      if((/^(채|체)$/.test(a))||(/채/.test(all)&&/체/.test(all)&&/‘채’.*‘체’|‘체’.*‘채’|인 척.*상태/.test(e))){
        const ans=/채/.test(a)?'이미 있는 상태 그대로':'그럴듯하게 꾸미는 태도(척)';
        return {text:'‘채’와 ‘체’ 중 어떤 뜻으로 쓰였는지 먼저 구별해 봐요.',eq:'뜻: □',ans,choice:mkCh(ans,['이미 있는 상태 그대로','그럴듯하게 꾸미는 태도(척)','무엇을 세는 단위'])};
      }
      if((/너머/.test(all)&&/넘어/.test(all))||/너머.*넘어/.test(e)){
        const ans=/너머/.test(a)?'높은 것의 저쪽 공간':'장애물을 건너가는 움직임';
        return {text:'‘너머’와 ‘넘어’ 중 어떤 뜻인지 먼저 구별해 봐요.',eq:'뜻: □',ans,choice:mkCh(ans,['높은 것의 저쪽 공간','장애물을 건너가는 움직임','물건의 안쪽 공간'])};
      }
      if((/메다|멨|메고|메어/.test(all)&&/매다|맸|매고|매어/.test(all))||/‘메다’.*‘매다’/.test(e)){
        const ans=/메|멨/.test(a)?'어깨에 걸치거나 올려놓음':'끈이나 줄을 묶음';
        return {text:'‘메다’와 ‘매다’의 뜻 차이를 먼저 확인해요.',eq:'뜻: □',ans,choice:mkCh(ans,['어깨에 걸치거나 올려놓음','끈이나 줄을 묶음','손으로 높이 들어 올림'])};
      }
      if((/건너|건넜/.test(all)&&/건네|건넸/.test(all))||/건너다.*건네다/.test(e)){
        const ans=/건네|건넸/.test(a)?'물건이나 인사를 남에게 넘겨줌':'길이나 강을 직접 지나감';
        return {text:'‘건너다’와 ‘건네다’ 중 어떤 행동인지 먼저 구별해 봐요.',eq:'뜻: □',ans,choice:mkCh(ans,['길이나 강을 직접 지나감','물건이나 인사를 남에게 넘겨줌','제자리에서 기다림'])};
      }
      if((/낫|나아|나았/.test(all)&&/낳|낳아|낳았/.test(all))||/‘낫다’.*‘낳다’/.test(e)){
        const ans=/낳/.test(a)?'아이·새끼·알을 몸 밖으로 내놓음':'병이나 상처가 아물거나 더 좋음';
        return {text:'‘낫다’와 ‘낳다’ 중 어떤 뜻인지 먼저 확인해요.',eq:'뜻: □',ans,choice:mkCh(ans,['병이나 상처가 아물거나 더 좋음','아이·새끼·알을 몸 밖으로 내놓음','물건을 자리에 놓아둠'])};
      }
      if((/바치|바쳐/.test(all)&&/받치|받쳐/.test(all))||/바치다.*받치다/.test(e)){
        const ans=/받치|받쳐/.test(a)?'아래에서 괴거나 대어 줌':'윗사람이나 나라를 위해 드림';
        return {text:'‘바치다’와 ‘받치다’의 뜻 차이를 먼저 확인해요.',eq:'뜻: □',ans,choice:mkCh(ans,['윗사람이나 나라를 위해 드림','아래에서 괴거나 대어 줌','무언가를 멀리 던짐'])};
      }
      if(/이$|히$/.test(a)&&/-하다/.test(e)){
        const ans=a.endsWith('이')?(e.includes('겹친 말')?'같은 말이 겹친 뒤에 ‘이’':a==='깊숙이'?'끝소리가 [이]로 나는 부사':'‘ㅅ’ 받침 뒤에 ‘이’'):'‘-하다’가 붙는 말이라 끝에 ‘히’';
        return {text:'끝소리가 ‘이’인지 ‘히’인지 규칙을 먼저 확인해요.',eq:'규칙: □',ans,choice:mkCh(ans,['‘-하다’가 붙는 말이라 끝에 ‘히’','‘ㅅ’ 받침 뒤에 ‘이’','같은 말이 겹친 뒤에 ‘이’'])};
      }
      if(/율|률/.test(all)&&/받침/.test(e)){
        const ans=a.includes('율')?'모음이나 ‘ㄴ’ 받침 뒤라 ‘율’':'‘ㄴ’ 이외의 받침 뒤라 ‘률’';
        return {text:'‘율’과 ‘률’은 앞 글자의 받침에 따라 달라져요.',eq:'규칙: □',ans,choice:mkCh(ans,['모음이나 ‘ㄴ’ 받침 뒤라 ‘율’','‘ㄴ’ 이외의 받침 뒤라 ‘률’','항상 ‘률’만 씀'])};
      }
      if(/사이시옷|사이에\s*‘ㅅ’|‘ㅅ’을\s*받쳐/.test(e)){
        const ans=/위쪽|인사말|개수/.test(a)?'한자어끼리 합쳐지거나 거센소리·된소리 앞이라 사이시옷을 적지 않음':/숫자|횟수|곳간|셋방|찻간|툇간/.test(a)?'사이시옷을 예외로 적는 두 음절 한자어 6개 중 하나임':'두 낱말이 합쳐져 된소리나 ㄴ 소리가 덧나 사이시옷을 적음';
        return {text:'이 문장에 들어갈 낱말은 사이시옷을 어떻게 적는 경우인지 생각해 봐요.',eq:'원리: □',ans,choice:mkCh(ans,['두 낱말이 합쳐져 된소리나 ㄴ 소리가 덧나 사이시옷을 적음','사이시옷을 예외로 적는 두 음절 한자어 6개 중 하나임','한자어끼리 합쳐지거나 거센소리·된소리 앞이라 사이시옷을 적지 않음'])};
      }
      return null;
    };

    const NOUN_DA=new Set(['바다','사이다','소다','판다','캐나다','수다']);
    const sourceWord=(a,e)=>{
      const known={'끓였어요':'끓이다','주무세요':'주무시다','오셨어요':'오다','맞혔어요':'맞히다','맞췄어요':'맞추다','부쳤어요':'부치다','붙였어요':'붙이다','멨어요':'메다','맸어요':'매다','건넜어요':'건너다','건넸어요':'건네다','썩히지':'썩히다','썩이지':'썩이다','가리키셨어요':'가리키다','가르쳐 주었어요':'가르치다','닫혀요':'닫히다','걷히고':'걷히다','이따가':'','바닷가':''};
      if(Object.prototype.hasOwnProperty.call(known,a))return known[a];
      if(/사이시옷|사이에\s*‘ㅅ’|‘ㅅ’을\s*받쳐/.test(e))return '';
      const re=/‘([가-힣]+다)’([^‘’]{0,10})/g;
      let m,best='';
      while((m=re.exec(e))){
        const w=m[1],tail=m[2]||'';
        if(w===a||NOUN_DA.has(w))continue;
        if(/^\s*(?:처럼|와\s|과\s|하고|대신)/.test(tail))continue;
        if(!best)best=w;
        if(/^\s*(?:의|에|에서|는|가|를)/.test(tail)&&w[0]===a[0]){best=w;break;}
      }
      return best;
    };
    const baseDistractors=base=>{
      const near={
        '읽다':['익다','일다','앓다'],'앉다':['안다','앓다','얹다'],'넓다':['널다','넘다','높다'],
        '밟다':['발다','밝다','받다'],'맑다':['막다','말다','맞다'],'많다':['만다','말다','맞다'],
        '삶다':['살다','삼다','싣다'],'젊다':['절다','점다','접다'],'없다':['업다','얻다','얹다'],
        '있다':['잊다','잇다','익다'],'웃다':['울다','묻다','붓다'],'닫다':['닿다','달다','받다'],
        '닫히다':['다치다','닫치다','닿다'],'걷히다':['거치다','걷다','걸다'],'닦다':['닥다','닫다','닿다'],
        '젖다':['젓다','접다','적다'],'돕다':['돋다','돌다','덥다'],'날다':['나다','낳다','낫다'],
        '잠그다':['잠기다','잡다','감다'],'바라다':['바래다','받다','바르다'],'설레다':['설레이다','서두르다','서다'],
        '끓이다':['끓다','끌다','끊다'],'좋다':['좁다','졸다','쫓다'],'먹다':['막다','멀다','묻다'],
        '작다':['적다','잡다','자다'],'만들다':['만지다','말다','맡다'],'끝나다':['끊다','끌다','끝내다'],
        '시들다':['싣다','식다','씻다'],'괜찮다':['귀찮다','괜하다','거칠다'],'어떻다':['이렇다','그렇다','저렇다'],
        '이렇다':['그렇다','저렇다','어떻다'],'그렇다':['이렇다','저렇다','어떻다'],'고맙다':['고프다','곱다','가깝다'],
        '달리다':['달다','닿다','다루다'],'녹다':['놓다','놀다','높다'],'따뜻하다':['뚜렷하다','깨끗하다','반듯하다'],
        '깨끗하다':['따뜻하다','반듯하다','느긋하다'],'좋아하다':['조용하다','조심하다','소중하다'],
        '희한하다':['이상하다','신기하다','시원하다'],'어이없다':['관계없다','소용없다','끝없다'],
        '웬만하다':['만만하다','적당하다','무난하다'],'오시다':['오다','가시다','계시다'],
        '주무시다':['자다','드시다','계시다'],'맛있다':['멋있다','재미있다','힘있다'],
        '썩히다':['썩이다','섞다','삭히다'],'썩이다':['썩히다','섞다','속이다'],
        '가르치다':['가리키다','가르키다','거치다'],'가리키다':['가르치다','가르키다','기다리다'],
        '되었다':['되다','들다','두다'],'자다':['차다','사다','타다']
      };
      if(near[base])return near[base];
      const byLen=base.length<=2?['걷다','닫다','묻다','받다','믿다','씻다','잇다','찾다']:base.length===3?['기르다','다루다','바꾸다','지키다','고치다','배우다']:['조용하다','반듯하다','단정하다','또렷하다','자연스럽다'];
      return shuf(byLen.filter(x=>x!==base)).slice(0,3);
    };

    // 2) pick (알맞은 표현)
    if(t==='pick'){
      const [g,sent,a,ws,e]=it;
      const rs=ruleStep(a,ws,e);
      if(rs){
        return {steps:[
          rs,
          {text:'확인한 기준을 문장에 넣어 알맞은 표현을 골라요.',eq:sent.replace('▢','□'),ans:q.a,choice:q.ch.slice()}
        ],final:q.a};
      }
      return {steps:[{text:'보기 하나를 넣어 문장 전체를 읽어요. 뜻이 맞는지 확인한 뒤 다른 보기도 비교해요.',eq:sent.replace('▢','□'),ans:q.a,choice:q.ch.slice()}],final:q.a};
    }

    // 두 표기의 길이가 같고 바뀐 한글 음절이 정확히 하나일 때만 그 자리를 중간 단계에서 묻는다.
    const spellingSpot=(seen,answer)=>{const v=String(seen),a=String(answer);if(!/^[가-힣]{2,}$/.test(v)||v.length!==a.length||!/^[가-힣]+$/.test(a))return null;
      const dif=Array.from(v,(_,k)=>k).filter(k=>v[k]!==a[k]);if(dif.length!==1)return null;
      const names=Array.from(v,(_,k)=>(k+1)+'번째 글자'),ans=names[dif[0]];
      return{text:'‘'+v+'’에서 바른 표기와 달라지는 한 글자의 자리를 먼저 찾아요. 왼쪽부터 세어 보세요.',eq:'다른 자리: □',ans,choice:mkCh(ans,names)};
    };
    // 3) fix (틀린 곳 고치기)
    if(t==='fix'){
      const [g,sent,wr,a,alts,e]=it;
      const rs=ruleStep(a,[wr,...alts],e);
      if(rs){
        return {steps:[
          rs,
          {text:`‘${wr}’${koEulReul(wr)} 바르게 고친 표기를 골라요.`,eq:sent.replace('{}','□'),ans:q.a,choice:q.ch.slice()}
        ],final:q.a};
      }
      const base=sourceWord(a,e),spot=spellingSpot(wr,a);
      if(base&&base!==a){
        return {steps:[
          {text:`밑줄 친 부분을 바르게 적을 때 바탕이 되는 낱말은 무엇일까요?`,eq:'기본형: □',ans:base,choice:mkCh(base,baseDistractors(base))},
          {text:`기본형 ‘${base}’${koEulReul(base)} 떠올리며 바르게 고친 말을 골라요.`,eq:sent.replace('{}','□'),ans:q.a,choice:q.ch.slice()}
        ],final:q.a};
      }
      const last={text:'문장의 뜻과 밑줄 친 낱말을 보며 바른 표기를 골라요.',eq:sent.replace('{}','□'),ans:q.a,choice:q.ch.slice()};
      return{steps:spot?[spot,last]:[last],final:q.a};
    }

    // 4) dict (받아쓰기)
    if(t==='dict'){
      const [g,sent,a,ws,e]=it;
      const br=sent.match(/\[([^\]]+)\]/);
      const heard=br?br[1]:ws[0];
      const rs=ruleStep(a,ws,e);
      if(rs){
        return {steps:[
          rs,
          {text:'확인한 원리를 떠올려 문장에 맞는 바른 표기를 골라요.',eq:sent.replace(/\[[^\]]+\]/,'□'),ans:q.a,choice:q.ch.slice()}
        ],final:q.a};
      }
      const base=sourceWord(a,e);
      if(base&&base!==a){
        return {steps:[
          {text:`소리로 적은 ‘${heard}’와 뜻이나 형태가 이어지는 바탕 낱말은 무엇일까요?`,eq:'원래 말: □',ans:base,choice:mkCh(base,baseDistractors(base))},
          {text:`바탕 낱말의 뜻과 형태를 떠올려 바른 표기를 골라요.`,eq:sent.replace(/\[[^\]]+\]/,'□'),ans:q.a,choice:q.ch.slice()}
        ],final:q.a};
      }
      const spot=spellingSpot(heard,a),last={text:'[ ]에 적은 소리와 문장의 뜻을 함께 보고 바른 표기를 골라요.',eq:sent.replace(/\[[^\]]+\]/,'□'),ans:q.a,choice:q.ch.slice()};
      return{steps:spot?[spot,last]:[last],final:q.a};
    }

    // 5) space (띄어쓰기)
    if(t==='space'){
      const [g,src,e]=it;
      // | 는 붙여쓰기(조사/어미), _ 는 띄어쓰기 경계
      let segAns='', segWr='', segTxt='';
      const barM=src.match(/([가-힣]+)\|([가-힣]+)/);
      const pieces=src.split(/[_~]/).map(x=>x.replace(/\|/g,'').replace(/[.,!?]$/,''));
      const bounds=[...src.matchAll(/[_~]/g)].map(m=>m[0]);
      let si=bounds.findIndex((v,i)=>v==='_'&&['만큼','대로','채','뿐','것','수','지','적','리','줄','번','개','명','살','권','때','데','편','째','번째','후','전','바','중','간','동안'].some(w=>pieces[i+1]===w||pieces[i+1]===w+'을'||pieces[i+1]===w+'이'));
      if(si<0)si=bounds.indexOf('_');
      const spM=si>=0?[null,pieces[si],pieces[si+1]]:null;
      if(spM&&/단위|수|의존|명사|않|못|잘|안|함께|따로/.test(e)){
        segAns=spM[1]+' '+spM[2]; segWr=spM[1]+spM[2];
        segTxt='서로 다른 낱말이나 수·단위 사이는 띄어 써요. 바르게 띄어 쓴 것은?';
      }else if(barM){
        segAns=barM[1]+barM[2]; segWr=barM[1]+' '+barM[2];
        segTxt='이 부분은 하나의 낱말이거나 조사가 앞말에 붙은 경우예요. 바르게 쓴 것은?';
      }else if(spM){
        segAns=spM[1]+' '+spM[2]; segWr=spM[1]+spM[2];
        segTxt='낱말과 낱말 사이는 띄어 써요. 바르게 띄어 쓴 것은?';
      }
      if(segAns&&segWr){
        return {steps:[
          {text:segTxt,eq:'부분 확인: □',ans:segAns,choice:shuf([segAns,segWr])},
          {text:'이 규칙을 바탕으로 문장 전체의 바른 띄어쓰기를 골라요.',eq:'바른 문장: □',ans:q.a,choice:q.ch.slice()}
        ],final:q.a};
      }
      return {steps:[
        {text:'조사는 앞말에 붙이고, 낱말 사이는 띄어 쓴다는 규칙을 떠올리며 골라요.',eq:'바른 문장: □',ans:q.a,choice:q.ch.slice()}
      ],final:q.a};
    }

    // 새 상황의 독립적인 단서 또는 실제 한자 구성 요소만 확인한다. 뜻풀이를 그대로 복사하는 중간 채점은 하지 않는다.
    if(['vocab','hanja','proverb','idiom'].includes(t)){
      const [g,mean,a,ws,ex,hj]=it,last={text:t==='hanja'?'글자의 뜻과 낱말 전체의 뜻풀이를 함께 보세요.':t==='vocab'?'뜻풀이가 나타내는 마음·행동·대상을 떠올려 낱말을 골라요.':'표면에 나온 낱말 하나만 보지 말고, 표현 전체가 이 상황에 어울리는지 비교해요.',eq:'알맞은 표현: □',ans:q.a,choice:q.ch.slice()};
      const scenes={"발이 넓다": ["삼촌은 시장에서도 경기장에서도 인사할 친구를 만나요. 어떤 점을 알 수 있나요?", "여러 곳에 아는 사람이 있다", "걸음이 아주 빠르다", "혼자 다니기를 좋아한다"], "입이 무겁다": ["수아는 친구가 털어놓은 걱정을 다른 사람에게 말하지 않았어요. 어떤 태도인가요?", "친구의 비밀을 지킨다", "친구의 말을 못 들었다", "친구와 다투려고 한다"], "입이 가볍다": ["비밀로 해 달라는 얘기를 들은 다음 날, 민호는 반 친구들에게 그 얘기를 했어요. 무엇이 문제인가요?", "비밀을 남에게 알렸다", "큰 소리로 노래했다", "친구를 기다리게 했다"], "손이 크다": ["할머니는 손님이 더 올까 봐 음식을 넉넉하게 차렸어요. 어떤 점이 드러나나요?", "인색하지 않고 넉넉하다", "음식을 급하게 먹는다", "새로운 음식을 못 먹는다"], "귀가 얇다": ["지우는 어제는 언니 말에, 오늘은 동생 말에 마음을 바꿨어요. 무엇 때문인가요?", "남의 말에 쉽게 흔들린다", "다른 사람 말을 못 듣는다", "스스로 정한 뜻을 지킨다"], "머리를 맞대다": ["친구들이 모여 축제 안내판을 어떻게 만들지 아이디어를 냈어요. 무엇을 했나요?", "함께 의논했다", "서로 등을 돌렸다", "혼자 비밀을 지켰다"], "눈코 뜰 새 없다": ["발표 준비와 연습이 계속돼 물 한 잔 마실 틈도 없었어요. 어떤 상황인가요?", "하던 일이 끊이지 않는다", "할 일이 없어 지루하다", "편히 낮잠을 잔다"], "한눈을 팔다": ["책을 읽던 아이가 운동장 쪽만 보다가 읽던 줄을 놓쳤어요. 무엇이 달라졌나요?", "하던 일에서 주의가 벗어났다", "책을 더 자세히 보았다", "글의 의미를 설명했다"], "티끌 모아 태산": ["하루에 한 장씩 모은 색종이가 한 학기 뒤 한 상자를 채웠어요. 무엇이 달라졌나요?", "작게 모은 양이 커졌다", "많던 양이 금세 줄었다", "상자를 나누어 주었다"], "백지장도 맞들면 낫다": ["가벼운 전시판도 둘이 옮기니 훨씬 편했어요. 무엇이 도움이 되었나요?", "힘을 합한 것", "일을 미룬 것", "누가 빠른지 겨룬 것"], "우물 안 개구리": ["우리 반에서만 뛰어본 선우는 세상 누구보다 달리기를 잘한다고 생각했어요. 무엇을 놓쳤나요?", "더 넓은 세상의 모습을 모른다", "자기가 연습한 일을 잊었다", "운동 규칙이 매일 달라진다"], "원숭이도 나무에서 떨어진다": ["늘 정확한 선수도 오늘은 공을 한 번 놓쳤어요. 이 장면에서 알 수 있는 점은?", "익숙한 일에서도 실수할 수 있다", "처음부터 연습할 필요가 없다", "실력이 좋으면 실수하지 않는다"], "소 잃고 외양간 고친다": ["문이 안 잠기는 걸 알고도 두었는데 물건을 잃고 나서야 고쳤어요. 문제는 무엇인가요?", "손을 쓰는 때가 늦었다", "고치려다 물건을 망가뜨렸다", "미리 고쳐서 일이 잘됐다"], "가는 말이 고와야 오는 말이 곱다": ["지민이 공손히 부탁하자 친구도 다정하게 대답했어요. 두 말 사이에는 어떤 관계가 있나요?", "먼저 한 말이 상대의 말에 영향을 주었다", "둘 다 말없이 기다렸다", "서로 다른 곳의 이야기를 했다"], "누워서 떡 먹기": ["매일 연습한 동작이라 수빈이는 힘들이지 않고 해냈어요. 수빈이에게는 어떤 일이었나요?", "쉽게 할 수 있는 일", "아무도 못 하는 일", "무엇인지 처음 보는 일"], "세 살 버릇 여든까지 간다": ["어릴 때부터 물건을 제자리에 두던 민수는 자라서도 그렇게 해요. 무엇이 이어졌나요?", "어릴 때 들인 습관", "친구의 이름", "하루의 날씨"], "기쁘다": ["기다리던 친구가 온다는 말을 듣고 아이의 얼굴에 웃음이 번졌어요. 어떤 단서가 마음을 알려 주나요?", "웃음이 번졌다", "친구의 신발 색깔", "학교의 위치"], "절약": ["이를 닦는 동안 물을 잠갔어요. 이 행동의 목적은 무엇인가요?", "물을 헛되이 쓰지 않으려는 것", "물을 더 많이 쓰려는 것", "수도꼭지 색을 보려는 것"], "낭비": ["필요 없는 방의 불을 밤새 켜 두었어요. 어떻게 된 것인가요?", "전기를 쓸데없이 썼다", "전기를 아껴 모았다", "전깃불을 고쳤다"], "저축": ["민지는 매주 용돈 일부를 모아 두었어요. 민지가 한 일은?", "나중에 쓰려고 돈을 모았다", "용돈을 한꺼번에 다 썼다", "돈 대신 물건을 빌렸다"], "협동": ["한 명은 종이를 잡고 한 명은 테이프를 붙여서 큰 모형을 만들었어요. 무엇이 도움이 됐나요?", "역할을 나누어 함께 일한 것", "서로의 일을 가로막은 것", "먼저 끝내려고 경쟁한 것"], "노력": ["잘 안되던 줄넘기를 조금씩 연습했어요. 무엇을 보고 목표를 위한 행동이라고 할 수 있나요?", "계속 연습했다", "줄을 보자마자 내려놓았다", "평소와 같은 신발을 신었다"]},chars={"水": "물", "火": "불", "山": "산", "木": "나무", "學": "배우다", "手": "손", "人": "사람", "力": "힘", "日": "날·해", "月": "달", "心": "마음", "食": "먹다", "生": "나다·살다", "天": "하늘", "地": "땅", "海": "바다", "電": "번개·전기", "花": "꽃", "口": "입", "目": "눈", "言": "말씀", "耳": "귀", "足": "발", "雨": "비", "家": "집", "國": "나라", "文": "글", "門": "문", "車": "수레", "空": "비다", "道": "길", "自": "스스로", "長": "길다", "大": "크다", "小": "작다", "多": "많다", "同": "같다", "分": "나누다", "合": "합하다", "正": "바르다", "民": "백성", "有": "있다", "無": "없다", "公": "공평하다", "共": "함께하다", "新": "새롭다", "物": "물건", "出": "나다", "入": "들다", "校": "학교", "友": "벗", "親": "친하다", "愛": "사랑", "平": "고르다", "和": "화목하다", "安": "편안하다", "全": "온전하다", "動": "움직이다", "書": "글·책", "記": "적다", "思": "생각하다", "感": "느끼다", "保": "지키다", "護": "돕다·지키다", "然": "그러하다", "科": "과목·갈래", "技": "재주", "音": "소리", "美": "아름답다", "體": "몸", "育": "기르다", "社": "모이다", "會": "모이다", "法": "법", "責": "꾸짖다·맡다", "世": "세상", "界": "경계", "氣": "기운", "溫": "따뜻하다", "交": "사귀다·오가다", "通": "통하다", "行": "다니다", "光": "빛", "消": "사라지다", "費": "쓰다", "節": "아끼다·마디", "約": "맺다·아끼다"};
      if(scenes[a]){const [text,right,w1,w2]=scenes[a];return {steps:[{text,eq:'상황의 단서: □',ans:right,choice:shuf([right,w1,w2])},last],final:q.a};}
      if(t==='hanja'&&hj){const ch=[...hj].find(c=>chars[c]&&chars[c]!==a&&chars[c]!==mean&&!(chars[c].length>=2&&a.includes(chars[c])));if(ch){const ans=chars[ch];return{steps:[{text:'한자 '+ch+'의 대표 뜻을 골라 보세요. 이 낱말 전체의 뜻은 다음 단계에서 확인해요.',eq:'글자 뜻: □',ans,choice:mkCh(ans,['물','손','길','마음','사람','나무','하늘','글·책','움직이다','지키다'])},last],final:q.a};}}
      return{steps:[last],final:q.a};
    }

    // 8) grammar (문장 호응 · 높임 · 바른 피동 · 문장 부호 · 시제 · 문장 성분 등)
    if(t==='grammar'){
      const [g,sub,sent,a,ws,e]=it;
      const plainSent=sent.replace(/<[^>]+>/g,'').trim();
      // '어색한 문장' 찾기에서 바른 문장을 요구하는 반대 지시를 내리지 않는다.
      const findWrong=/어색한|틀린|잘못된|바르지 않은/.test(plainSent);
      const isWholeSent=/\?\s*▢\s*$/.test(plainSent)||!plainSent.includes('▢');
      const eqLast=isWholeSent?'답: □':plainSent.replace('▢','□');
      if(/높임/.test(sub)){
        const ans=a.includes('진지를 잡수셨')?'동작하는 윗사람을 높이는 주체 높임':/사물/.test(e)?'사물은 높이지 않음':/드렸|드리|여쭈|모시|뵈었|께 |객체/.test(a+' '+plainSent+' '+e)?'받는 사람·어른을 높이는 객체 높임':'동작하는 윗사람을 높이는 주체 높임';
        return {steps:[
          {text:'이 문장에서 높임 표현을 쓸 때 가장 먼저 확인할 기준은 무엇일까요?',eq:'높임 기준: □',ans,choice:mkCh(ans,['동작하는 윗사람을 높이는 주체 높임','받는 사람·어른을 높이는 객체 높임','사물은 높이지 않음'])},
          {text:findWrong?'보기를 하나씩 읽고, 질문에서 요구한 어색한 문장을 골라요.':'확인한 기준에 맞게 알맞은 표현을 골라요.',eq:eqLast,ans:q.a,choice:q.ch.slice()}
        ],final:q.a};
      }
      if(/피동|사동/.test(sub)){
        const ans=/사동/.test(e)&&!/피동/.test(e)?'누가 시키는 일인지 알맞은 사동 표현 쓰기':'피동 표현을 불필요하게 겹치지 않기';
        return {steps:[
          {text:'피동·사동 표현을 바르게 쓰려면 어떤 기준을 지켜야 할까요?',eq:'기준: □',ans,choice:mkCh(ans,['피동 표현을 불필요하게 겹치지 않기','누가 시키는 일인지 알맞은 사동 표현 쓰기','무조건 ‘-어지다’를 덧붙이기','서술어를 빼고 쓰기'])},
          {text:findWrong?'보기를 하나씩 읽고, 어색한 문장을 골라요.':'기준에 맞는 바른 표현을 골라요.',eq:eqLast,ans:q.a,choice:q.ch.slice()}
        ],final:q.a};
      }
      if(/부호/.test(sub)){
        const ans=/물음표|\?/.test(a+' '+e)?'묻는 문장 끝에 물음표(?) 쓰기':/느낌표|!/.test(a+' '+e)?'느낌·놀람을 나타내는 끝에 느낌표(!) 쓰기':/따옴표|“|‘/.test(a+' '+e)?'말이나 생각을 묶을 때 따옴표 쓰기':'설명하는 문장 끝에 마침표(.) 쓰기';
        return {steps:[
          {text:'이 문장에 어울리는 문장 부호의 쓰임을 먼저 확인해요.',eq:'부호 기준: □',ans,choice:mkCh(ans,['설명하는 문장 끝에 마침표(.) 쓰기','묻는 문장 끝에 물음표(?) 쓰기','느낌·놀람을 나타내는 끝에 느낌표(!) 쓰기','말이나 생각을 묶을 때 따옴표 쓰기'])},
          {text:findWrong?'보기를 읽고 문장 부호가 어색한 것을 골라요.':'기준에 맞는 알맞은 문장 부호나 표현을 골라요.',eq:eqLast,ans:q.a,choice:q.ch.slice()}
        ],final:q.a};
      }
      if(/시제|때/.test(sub)){
        const ans=/과거|어제|지난|이미/.test(plainSent+' '+e)?'이미 지난 일(과거)에 맞추기':/미래|내일|앞으로|것이다|거예요/.test(plainSent+' '+e)?'앞으로 일어날 일(미래)에 맞추기':'지금 일어나는 일(현재)에 맞추기';
        return {steps:[
          {text:'문장 속 때를 나타내는 말과 서술어가 어느 시간에 맞아야 할까요?',eq:'시간 기준: □',ans,choice:mkCh(ans,['이미 지난 일(과거)에 맞추기','지금 일어나는 일(현재)에 맞추기','앞으로 일어날 일(미래)에 맞추기'])},
          {text:findWrong?'보기를 읽고 시제가 어색한 문장을 골라요.':'때에 어울리는 바른 표현을 골라요.',eq:eqLast,ans:q.a,choice:q.ch.slice()}
        ],final:q.a};
      }
      if(/인용/.test(sub)){
        const ans=/직접|큰따옴표|라고/.test(e)?'남의 말을 그대로 옮기는 직접 인용(‘라고’)':'내 말로 바꾸어 전하는 간접 인용(‘고’)';
        return {steps:[
          {text:'남의 말을 어떻게 옮겨 적는 상황인지 먼저 구분해요.',eq:'인용 기준: □',ans,choice:mkCh(ans,['남의 말을 그대로 옮기는 직접 인용(‘라고’)','내 말로 바꾸어 전하는 간접 인용(‘고’)','물건을 높여 부르는 표현'])},
          {text:findWrong?'보기를 읽고 인용 표현이 어색한 문장을 골라요.':'기준에 맞는 바른 표현을 골라요.',eq:eqLast,ans:q.a,choice:q.ch.slice()}
        ],final:q.a};
      }
      if(/중의/.test(sub)){
        const ans='뜻이 하나로 또렷하게 읽히도록 꾸미는 범위 분명히 하기';
        return {steps:[
          {text:'두 가지 뜻으로 오해되지 않게 하려면 무엇을 살펴야 할까요?',eq:'기준: □',ans,choice:mkCh(ans,['뜻이 하나로 또렷하게 읽히도록 꾸미는 범위 분명히 하기','꾸미는 말을 모두 없애기','문장을 무조건 길게 늘이기'])},
          {text:findWrong?'보기를 읽고 뜻이 헷갈리는 문장을 골라요.':'뜻이 하나로 분명한 문장을 골라요.',eq:eqLast,ans:q.a,choice:q.ch.slice()}
        ],final:q.a};
      }
      const ans=/추측|짐작/.test(e)?'짐작하는 말과 어울리는 표현 찾기':/만약|조건과 결과/.test(e)?'조건과 결과가 어울리는지 살피기':/부정/.test(e)?'부정 표현과 어울리는 말 찾기':/까닭|때문/.test(e)?'‘까닭은 ~ 때문이다’ 짝 맞추기':/(?:양보|비록|‘[~-]지만’|'~지만'|'-지만')/.test(e)||/비록/.test(a+' '+plainSent)?'‘비록 ~ -지만’ 호응 맞추기':'주어와 서술어의 짝 맞추기';
      return {steps:[
        {text:'문장의 앞부분과 뒷부분이 자연스럽게 이어지려면 무엇을 확인해야 할까요?',eq:'호응 기준: □',ans,choice:mkCh(ans,['부정 표현과 어울리는 말 찾기','‘까닭은 ~ 때문이다’ 짝 맞추기','주어와 서술어의 짝 맞추기','‘비록 ~ -지만’ 호응 맞추기','조건과 결과가 어울리는지 살피기'])},
        {text:findWrong?'보기를 하나씩 읽고, 질문에서 요구한 어색한 문장을 골라요.':'앞뒤 말의 호응이 바르게 이어지도록 골라요.',eq:eqLast,ans:q.a,choice:q.ch.slice()}
      ],final:q.a};
    }

    return null;
  }catch(e){return null;}
}
function koRuleOf(q){
  if(!q||!q.ko)return null;
  if(q.koSnapshotOnly)return 'type:'+(q.type||'');
  const type=q.type||'', match=String(q.iid||'').match(/^[a-z]+(\d+)$/), it=match&&typeof KO_BANK!=='undefined'&&KO_BANK[type]&&KO_BANK[type][+match[1]];
  const a=String(q.a||''), e=it?String(it[it.length-1]||''):String(q.e||'').split('<br>')[0];
  const chStr=(q.ch||[]).join(' '), s=a+' '+chStr+' '+e;
  if(q.type==='grammar'){
    const sub=q.koSub||'';
    if(/높임/.test(sub))return 'honorific';
    if(/피동|사동/.test(sub))return 'passive';
    if(/부호/.test(sub))return 'punct';
    if(/시제|때/.test(sub))return 'tense';
    return 'agreement';
  }
  if(q.type==='read'&&q.koKind==='접속 표현')return 'conj';
  if(!['pick','fix','dict','space'].includes(type))return 'type:'+type;
  if((/^(안|않)/.test(a))&&/서술어|지 않다/.test(s))return 'an_anh';
  if(!/돼지/.test(s)&&/^[되돼됐]/.test(a)&&/‘하’|‘해’|'하'|'해'|되었다|되어/.test(e))return 'doe_dwae';
  if(/로서/.test(s)&&/로써/.test(s))return 'roseo_rosseo';
  if(/남에게 들은 말/.test(s))return 'de_dae';
  if(/^(던|든|던지|든지)$/.test(a))return 'deun_deon';
  if(/어떡해|어떻해/.test(s)||(q.ch&&q.ch.some(c=>/어떻게|어떡해/.test(c))))return 'eo_tteo';
  if(/왠/.test(chStr)&&/웬/.test(chStr))return 'waen_wen';
  if((/다르|달라|달랐/.test(chStr)&&/틀리|틀려|틀렸/.test(chStr))||/다르다.*틀리다/.test(e))return 'dareu_teulli';
  if((/맞히|맞혀/.test(chStr)&&/맞추|맞춰/.test(chStr))||/맞히다.*맞추다|맞추다.*맞히다/.test(e))return 'matchi_matchu';
  if((/부치|부쳐/.test(chStr)&&/붙이|붙여/.test(chStr))||/부치다.*붙이다|붙이다.*부치다/.test(e))return 'buchi_buti';
  if((/가르치|가르쳐/.test(chStr)&&/가리키|가리켜/.test(chStr))||/가르치다.*가리키다/.test(e))return 'gareu_gari';
  if((/이따가/.test(chStr)&&/있다가/.test(chStr))||/이따가.*있다가/.test(e))return 'ittaga';
  if((/반드시/.test(chStr)&&/반듯이/.test(chStr))||/반드시.*반듯이/.test(e))return 'bandeusi';
  if((/너머/.test(chStr)&&/넘어/.test(chStr))||/너머.*넘어/.test(e))return 'neomeo';
  if(/며칠/.test(chStr)&&/몇\s*일/.test(chStr))return 'myeochil';
  if(/-하다.*‘이’|‘히’/.test(s))return 'i_hi';
  if(/‘율’|‘률’/.test(s))return 'yul_ryul';
  if(/사이시옷|사이에\s*‘ㅅ’|‘ㅅ’을\s*받쳐/.test(e))return 'saisiot';
  if(type!=='space'&&(/겹받침/.test(e)||/[밟넓짧삶닭흙앉읽]|여덟/.test(a)))return 'gyeop';
  if(/두음|두음법칙/.test(s))return 'dueum';
  if(/의존\s*명사|의존명사|띄어\s*써요.*(것|수|뿐|만큼|대로)/.test(s))return 'uijon';
  if(type==='space'&&/조사/.test(e))return 'josa_space';
  if(/‘ㅐ’|‘ㅔ’|ㅐ와 ㅔ/.test(s))return 'ye_ae';
  return 'type:'+q.type;
}
function scheduleKoRuleFollowUp(q){
  try{
    if(!q||!q.ko||q.koFollowUp||q.koSnapshotOnly||typeof KO_BANK==='undefined')return;
    const rule=koRuleOf(q),m=S.meta,from=(KO_BANK[q.type]||[])[+String(q.iid||'').slice(q.type.length)],sourceGrade=from?from[0]:koGrade();
    const can=(t,i)=>KO_BANK[t][i][0]<=Math.min(sourceGrade,koLvFor(t,m))&&!((m.koMast&&m.koMast.g)||{})[t+i];
    const allowed=S.koForce?S.koForce:(koModesOf(m)||KO_MODE_ALL);
    const cands=[];
    for(const t of allowed){
      const arr=KO_BANK[t];if(!arr)continue;
      for(let i=0;i<arr.length;i++){
        if(!can(t,i))continue;
        if(t+i===q.iid)continue;
        if(koRuleAt(t,i)===rule)cands.push({type:t,idx:i,rule,parentIid:q.iid});
      }
    }
    if(!cands.length){
      const arr=KO_BANK[q.type];
      if(arr&&allowed.includes(q.type)){for(let i=0;i<arr.length;i++){if(can(q.type,i)&&q.type+i!==q.iid)cands.push({type:q.type,idx:i,rule,parentIid:q.iid,sameTypeOnly:true});}}
    }
    if(cands.length){
      const pick=cands[Math.floor(rnd()*cands.length)];
      S._koFollowUp=pick;
    }
  }catch(e){}
}
const KO_RULE_NAME={an_anh:'안 / 않 구분',doe_dwae:'되 / 돼 구분',roseo_rosseo:'로서 / 로써 구분',de_dae:'-데 / -대 구분',deun_deon:'-든 / -던 구분',eo_tteo:'어떻게 / 어떡해',waen_wen:'왠 / 웬 구분',dareu_teulli:'다르다 / 틀리다',matchi_matchu:'맞히다 / 맞추다',buchi_buti:'부치다 / 붙이다',gareu_gari:'가르치다 / 가리키다',ittaga:'이따가 / 있다가',bandeusi:'반드시 / 반듯이',neomeo:'너머 / 넘어',myeochil:'며칠 표기',i_hi:'-이 / -히 부사',yul_ryul:'율 / 률 표기',saisiot:'사이시옷',gyeop:'겹받침 표기',dueum:'두음법칙',uijon:'의존 명사 띄어쓰기',josa_space:'조사 붙여쓰기',ye_ae:'ㅐ / ㅔ 구분',honorific:'높임법',agreement:'문장 호응',passive:'바른 피동·사동',punct:'문장 부호',tense:'시제 표현',conj:'접속 표현','type:pick':'알맞은 표현','type:dict':'받아쓰기','type:space':'띄어쓰기','type:fix':'틀린 곳 고치기','type:vocab':'낱말 뜻','type:proverb':'속담','type:idiom':'관용 표현','type:hanja':'한자어 낱말','type:read':'글 읽기','type:deep':'낱말·문장 심화'};
const EN_RULE_NAME={passive:'수동태',perfect:'현재완료',relative:'관계대명사',subjunctive:'가정법',compare:'비교급·최상급',verbal:'to부정사·동명사',modal:'조동사',tense:'시제(과거·미래·진행)',prep:'전치사',be_verb:'be동사',wh_q:'의문사(육하원칙)',en_conj:'접속사·연결어',en_tense:'시제·시간 표현','type:grammar':'기초 문법','type:vocabulary':'영단어','type:translation':'문장 해석','type:reading':'영어 독해','type:dialogue':'영어 대화','type:listen':'영어 듣기'};
function enRuleOf(q){
  if(!q||!q.en)return null;
  if(q.type==='grammar'){
    const s=String(q.e||'')+' '+String(q.q||'');
    if(/수동태|be\s*\+\s*p\.p/i.test(s))return 'passive';
    if(/현재완료|have\s*\+\s*p\.p|has\s*\+\s*p\.p/i.test(s))return 'perfect';
    if(/관계대명사|\b(who|which|whose|whom)\b/i.test(s))return 'relative';
    if(/가정법|if .* would/i.test(s))return 'subjunctive';
    if(/비교급|최상급|\b(than|most)\b/i.test(s))return 'compare';
    if(/to부정사|동명사|-ing/i.test(s))return 'verbal';
    if(/조동사|\b(can|will|must|should|may)\b/i.test(s))return 'modal';
    if(/시제|과거|미래|진행/i.test(s))return 'tense';
    if(/전치사|\b(in|on|at|for|since|during)\b/i.test(s))return 'prep';
    if(/be동사|\b(am|is|are|was|were)\b/i.test(s))return 'be_verb';
    return 'type:grammar';
  }
  const s2=String(q.q||'')+' '+String(q.e||'');
  if(q.type==='translation'||q.type==='reading'||q.type==='dialogue'||q.type==='listen'){
    if(/\b(who|what|where|when|why|how|which)\b/i.test(s2))return 'wh_q';
    if(/\b(because|although|though|however|therefore|unless|while)\b|접속사/i.test(s2))return 'en_conj';
    if(/시제|과거|미래|yesterday|tomorrow|last |next /i.test(s2))return 'en_tense';
  }
  return 'type:'+q.type;
}
function scheduleEnRuleFollowUp(q){
  try{
    if(!q||!q.en||q.enFollowUp||!q.ref||typeof enBuild0!=='function')return;
    const rule=enRuleOf(q),lv=q.ref.l,t=q.type;
    const sz=enSize(lv,t),all=[];
    for(let i=0;i<sz;i++){
      const js=t==='reading'?EN_READ[lv-1][i].qs.map((_,j)=>j):t==='dialogue'?EN_DIAL[lv-1][i].qs.map((_,j)=>j):[0];
      for(const j of js){
        if(i===q.ref.i&&j===q.ref.j)continue;
        const ds=typeof enDirsFor==='function'?enDirsFor(lv,t,i,j):((t==='reading'&&j>0)?['ek']:enDirs(lv,t,i));
        const d=ds.includes(q.ref.d)?q.ref.d:ds[0];
        if(!d)continue;
        all.push({t,i,j,d,l:lv,k:`${lv}|${t}|${i}|${j}|${d}`});
      }
    }
    // 같은 규칙 문제를 먼저 찾고, 없으면 같은 유형의 다른 문제로 이어가요
    const pick=pickFirstMatch(all,x=>enRuleAt(x)===rule)||pickFirstMatch(all,x=>enRuleAt(x)!=null);
    if(pick)S._enFollowUp=Object.assign({},pick,{rule,parentK:q.ref.k});
  }catch(e){}
}
function scheduleMathFollowUp(q){
  try{
    if(!q||q.ko||q.en||q.iq||q.mathFollowUp||!q.sk||typeof SKM==='undefined'||!SKM[q.sk])return;
    S._mathFollowUp={sk:q.sk,prevKey:q.wbVar||q.key,...(q.topId?{topId:q.topId}:{})};
  }catch(e){}
}
function koWeakRules(m=S.meta){
  const st=(m&&m.koRuleStat)||{};
  return Object.entries(st).filter(([,v])=>v&&v.n>=5&&v.c<v.n)
    .map(([k,v])=>({k,name:KO_RULE_NAME[k]||k,n:v.n,c:v.c,acc:v.c/v.n,w:v.n-v.c}))
    .sort((a,b)=>a.acc-b.acc||b.w-a.w).slice(0,3);
}
function enWeakRules(m=S.meta){
  const st=(m&&m.enRuleStat)||{};
  return Object.entries(st).filter(([,v])=>v&&v.n>=5&&v.c<v.n)
    .map(([k,v])=>({k,name:EN_RULE_NAME[k]||k,n:v.n,c:v.c,acc:v.c/v.n,w:v.n-v.c}))
    .sort((a,b)=>a.acc-b.acc||b.w-a.w).slice(0,3);
}
// 영어 독해·대화 단계 풀이 (2026-12-10): ① 글/대화에서 근거 문장 고르기 → ② 답 고르기
function stepSolEn(q){
  try{
    if(!q||!q.en||!q.ref||!q.ch||!q.ch.includes(q.a))return null;
    const r=q.ref, l=r.l, d=r.d, t=q.type;
    const shuf=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(rnd()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};
    const mkCh=(ans,pool)=>shuf([ans,...pool.filter(x=>x&&String(x)!==String(ans))].slice(0,4));
    const plain=s=>stripTags(String(s||'')).replace(/\s+/g,' ').trim();
    // 근거 문장을 단어 겹침만으로 채점하면 요지·부정·추론 문항의 근거를 잘못 판정할 수 있어요.
    if(t==='reading'||t==='dialogue'){
      // 지문을 작성하며 검증한 근거 비교만 제시한다. 자동 유추나 번역으로 답을 결정하지 않는다.
      if(d==='ek'){
        const row=(t==='reading'?EN_READ:EN_DIAL)[l-1][r.i], x=row&&row.qs[r.j], c=x&&x.evidenceStep;
        if(x&&x.a===q.a&&Array.isArray(c)&&c.length===4&&c.every(v=>typeof v==='string'&&v.trim())&&new Set(c.slice(1)).size===3)
          return {steps:[{text:c[0],eq:'단서 확인: □',ans:c[1],choice:shuf(c.slice(1))},{text:'확인한 단서를 글이나 대화에 적용해 답을 골라요.',eq:'답: □',ans:q.a,choice:q.ch.slice()}],final:q.a};
      }
      // 실제 지문에 있는 단어/없는 단어로만 첫 단계의 선택지를 구성한다.
      if(t==='reading'&&d==='nw'){
        const R=EN_READ[l-1]&&EN_READ[l-1][r.i], toks=R?(R.p.toLowerCase().match(/[a-z']+/g)||[]):[], real=R&&new Set(toks);
        const inPass=real&&q.ch.find(x=>x!==q.a&&real.has(String(x).toLowerCase()));
        if(inPass){
          const near=typeof enMakeNear==='function'?enMakeNear(toks):(w=>{
            if(real.has(w))return true;
            const s4=w.length>=4?w.slice(0,4):'';
            const dbl=/[bcdfghjklmnpqrstvwxyz]$/.test(w)?w+w[w.length-1]:'';
            const dropE=w.endsWith('e')?w.slice(0,-1):'';
            const dropY=w.endsWith('y')?w.slice(0,-1):'';
            const re=new RegExp('^(?:'+w+'(?:s|es|ed|d|ing|er|est|ly|y|ies|ied|n|en)?'+(dbl?'|'+dbl+'(?:ed|ing|er|est|y)':'')+(dropE?'|'+dropE+'(?:ing|ed|er|est|y)':'')+(dropY?'|'+dropY+'(?:ies|ied|ier|iest|ily)':'')+')$');
            return toks.some(tw=>{const c=tw.replace(/^'|'s$|'$/g,'');return c===w||re.test(c)||(s4&&c.length>=4&&c.slice(0,4)===s4)||(w.length>=3&&c.length>=3&&(c.startsWith(w)||w.startsWith(c)));});
          });
          const chLow=new Set(q.ch.map(c=>String(c).toLowerCase()));
          const absent=shuf([...new Set(EN_WORDS[l-1].map(w=>w[0].toLowerCase()))].filter(x=>/^[a-z]{3,}$/.test(x)&&!near(x)&&!chLow.has(x))).slice(0,3);
          if(absent.length===3)return{steps:[{text:'글 속에 실제로 나온 단어를 하나 골라 확인해요.',eq:'글 속 단어: □',ans:inPass,choice:mkCh(inPass,absent)},{text:'이제 글에 나오지 않은 단어를 골라요.',eq:'없는 단어: □',ans:q.a,choice:q.ch.slice()}],final:q.a};
        }
      }
      if(d==='ek'){
        const row=(t==='reading'?EN_READ:EN_DIAL)[l-1][r.i],item=row&&row.qs[r.j],focus=item&&enQuestionFocus(item.q);
        if(focus){const pool=['누구인지','어디인지','언제인지','이유가 무엇인지','몇 개·몇 명인지'];return{steps:[
          {text:'질문 첫 표현 “'+focus.word+'”는 무엇을 물어보나요?',eq:'묻는 것: □',ans:focus.meaning,choice:mkCh(focus.meaning,pool)},
          {text:t==='dialogue'?'대화에서 누가 한 말인지 확인하고 답을 골라요.':'질문과 이어지는 내용을 글에서 찾아 답을 골라요.',eq:'답: □',ans:q.a,choice:q.ch.slice()}
        ],final:q.a};}
      }
      const cue=d==='mt'?'보기 문장을 지문과 하나씩 비교해요.':d==='nw'?'보기에 있는 단어를 지문에서 하나씩 확인해요.':d==='ct'||d==='cz'?'빈칸이나 해당 낱말의 앞뒤를 읽고 문맥을 확인해요.':'지문에서 질문의 단서를 찾아 답을 골라요.';
      return{steps:[{text:cue,eq:'답: □',ans:q.a,choice:q.ch.slice()}],final:q.a};
    }

    // 2) listen
    if(t==='listen'){
      const L=EN_LISTEN[l-1]&&EN_LISTEN[l-1][r.i];
      if(!L)return null;
      const focus=enQuestionFocus(L.q),last={text:'소리를 다시 듣고 질문에 알맞은 답을 골라요.',eq:'답: □',ans:q.a,choice:q.ch.slice()};
      if(!focus){
        const goal=EN_LISTEN_DETAIL[L.q];
        return{steps:goal?[{text:'듣기 전에 질문 “'+L.q+'”를 읽어 보세요. 어떤 내용을 들어야 할까요?',eq:'들을 내용: □',ans:goal,choice:mkCh(goal,['몇 살인지','이름이 무엇인지','어느 요일인지','얼마나 자주인지'].filter(x=>!(goal.includes('이름')&&x.includes('이름'))))},last]:[last],final:q.a};
      }
      return{steps:[{text:'질문 첫 표현 “'+focus.word+'”는 무엇을 물어보나요?',eq:'묻는 것: □',ans:focus.meaning,choice:mkCh(focus.meaning,['누구인지','어디인지','언제인지','이유가 무엇인지','몇 개·몇 명인지'])},last],final:q.a};
    }

    // 3) grammar
    if(t==='grammar'){
      if((d==='er'||d==='ok')&&EN_GRAMMAR[l-1][r.i].intentCue){
        const mismatch=d==='er';return{steps:[{text:mismatch?'우리말과 영어를 함께 읽고, 뜻이나 어법이 맞지 않는 짝을 골라요.':'우리말과 뜻이 같고 어법이 자연스러운 영어 문장을 골라요.',eq:mismatch?'맞지 않는 짝: □':'알맞은 문장: □',ans:q.a,choice:q.ch.slice()}],final:q.a};
      }
      if(d==='ek'){
        // 작성자가 해설에서 하나의 문법 규칙을 명확히 표시한 문항에만 별도 규칙 단계를 둔다.
        const G=EN_GRAMMAR[l-1]&&EN_GRAMMAR[l-1][r.i], expl=G&&String(G.e||'');
        const rules=[['과거 시제',/과거 시제|단순과거/],['미래 시제',/미래 시제/],['현재완료',/현재완료/],['3인칭 단수',/3인칭 단수/],['수동태(be+p.p.)',/수동태/],['비교급/최상급',/비교급|최상급/],['가정/조건',/가정법|조건절/]], found=expl&&!/아니라|아닙|아니에요|아닌|않는/.test(expl)?rules.filter(([,re])=>re.test(expl)):[];
        if(l!==7&&found.length===1){const clue=found[0][0];return{steps:[{text:'문장 속 단서를 보고 어떤 문법 규칙을 쓰는지 골라요.',eq:'문법 규칙: □',ans:clue,choice:mkCh(clue,rules.map(([v])=>v))},{text:'규칙에 맞는 표현을 골라요.',eq:'정답: □',ans:q.a,choice:q.ch.slice()}],final:q.a};}
        return{steps:[{text:l===7&&r.i<146?'알파벳의 모양과 소리, 철자 규칙을 살펴보세요.':'문장의 뜻과 문법 단서를 살피며 알맞은 표현을 골라요.',eq:'정답: □',ans:q.a,choice:q.ch.slice()}],final:q.a};
      }
      if(d==='er'){
        return{steps:[{text:'주어·동사 수 일치, 시제, 어법이 어긋난 문장을 하나씩 따져 골라요.',eq:'틀린 문장: □',ans:q.a,choice:q.ch.slice()}],final:q.a};
      }
      if(d==='ok'){
        return{steps:[{text:'시제·수 일치·어순이 모두 바른 문장을 골라요.',eq:'바른 문장: □',ans:q.a,choice:q.ch.slice()}],final:q.a};
      }
      if(d==='pr'){
        const p1=String(q.a).split(', ')[0].trim();
        const c1=[...new Set(q.ch.map(c=>String(c).split(', ')[0].trim()))];
        if(p1&&c1.length>=2){
          return{steps:[
            {text:'먼저 첫 번째 문장의 빈칸에 들어갈 말을 골라요.',eq:'첫째 빈칸: □',ans:p1,choice:mkCh(p1,c1)},
            {text:'두 빈칸에 알맞은 짝을 완성해요.',eq:'전체 답: □',ans:q.a,choice:q.ch.slice()}
          ],final:q.a};
        }
      }
      return{steps:[{text:'알파벳·파닉스 규칙을 떠올리며 알맞은 것을 골라요.',eq:'정답: □',ans:q.a,choice:q.ch.slice()}],final:q.a};
    }

    // 4) translation
    if(t==='translation'){
      const T=EN_TRANS[l-1]&&EN_TRANS[l-1][r.i];
      if(d==='bl'){
        return{steps:[{text:'우리말 뜻에서 빈칸 자리에 해당하는 핵심 단어를 골라요.',eq:'빈칸: □',ans:q.a,choice:q.ch.slice()}],final:q.a};
      }
      if(d==='wo'){
        const words=String(q.a).replace(/[.!?]/g,'').split(' ').filter(Boolean);
        const firstW=words[0];
        const wPool=[...new Set([...q.ch.map(c=>String(c).replace(/[.!?]/g,'').split(' ')[0]),...words])].filter(Boolean);
        if(firstW&&wPool.length>=3){
          return{steps:[
            {text:'문장의 맨 앞에 올 첫 말을 먼저 골라요.',eq:'첫 말: □',ans:firstW,choice:mkCh(firstW,wPool)},
            {text:'단어를 뜻에 맞는 바른 어순으로 배열한 문장을 골라요.',eq:'완성 문장: □',ans:q.a,choice:q.ch.slice()}
          ],final:q.a};
        }
      }
      if(T){
        return{steps:[{text:'주어(누가)와 동사(무엇을 하다)의 짝을 맞춰 문장을 골라요.',eq:'알맞은 문장: □',ans:q.a,choice:q.ch.slice()}],final:q.a};
      }
      return{steps:[{text:'문장의 뜻을 정확히 파악해 알맞은 답을 골라요.',eq:'답: □',ans:q.a,choice:q.ch.slice()}],final:q.a};
    }

    // 5) vocabulary
    if(t==='vocabulary'){
      const W=EN_WORDS[l-1]&&EN_WORDS[l-1][r.i];
      if(d==='od'){
        const rawE=String(q.e||'');
        const mb=rawE.match(/모두\s*<b>([^<]+)<\/b>/);
        const m=mb||plain(rawE).match(/모두\s*([가-힣·]+)/);
        const cat=m?m[1].replace(/(?:이에요|예요|이고|고)[.!?]?$/,''):'같은 종류';
        const cats=['동물','과일·음식','색깔','숫자','직업','장소','학용품','신체'].filter(x=>x!==cat);
        if(cat!=='같은 종류'){
          return{steps:[
            {text:'먼저 나머지 세 단어가 공통으로 속하는 종류를 골라요.',eq:'공통 종류: □',ans:cat,choice:mkCh(cat,cats)},
            {text:'이 종류에 속하지 않는 단어 하나를 골라요.',eq:'다른 하나: □',ans:q.a,choice:q.ch.slice()}
          ],final:q.a};
        }
      }
      if(d==='an'){
        if(W&&typeof EN_PAIR_CONTEXT!=='undefined'&&EN_PAIR_CONTEXT.has(W[0]+'|'+q.a))return{steps:[{text:'제시된 낱말과 비교하고, 설명한 상황에 맞는 다른 낱말을 골라요.',eq:'상황에 맞는 낱말: □',ans:q.a,choice:q.ch.slice()}],final:q.a};
        return{steps:[{text:'제시된 단어의 뜻을 먼저 떠올린 뒤, 정반대 뜻을 가진 단어를 골라요.',eq:'반대말: □',ans:q.a,choice:q.ch.slice()}],final:q.a};
      }
      if(d==='sp'||d==='ms'){
        const word=W?W[0]:'';
        if(word&&word.length>=2){
          const firstL=word[0].toLowerCase();
          const qt=plain(q.q);
          const blankAtStart=d==='sp'&&(qt.includes(' _')||qt.includes('>_')||String(q.a)===firstL);
          if(!blankAtStart){
            return{steps:[
              {text:`뜻 "${W[1]}"에 맞는 영어 단어는 어떤 알파벳으로 시작할까요?`,eq:'첫 글자: □',ans:firstL,choice:mkCh(firstL,['a','b','c','d','e','f','g','h','m','p','s','t'])},
              {text:'알맞은 철자(또는 빈칸 글자)를 골라 단어를 완성해요.',eq:'정답: □',ans:q.a,choice:q.ch.slice()}
            ],final:q.a};
          }
          return{steps:[
            {text:`우리말 뜻 "${W[1]}"(${word.length}글자)을 떠올리며 빈칸 글자를 골라요.`,eq:'정답: □',ans:q.a,choice:q.ch.slice()}
          ],final:q.a};
        }
      }
      return{steps:[{text:'단어의 핵심 뜻과 쓰임을 떠올리며 알맞은 답을 골라요.',eq:'답: □',ans:q.a,choice:q.ch.slice()}],final:q.a};
    }

    return null;
  }catch(e){return null;}
}

function stepSolDeep(q){
  try{
    if(!q||wbKind(q)!=='math')return null;
    const sk=q.sk;if(!sk||sk.slice(0,2)!=='dp')return null;
    const txt=stripTags(String(q.q||'')), eTxt=stripTags(String(q.e||''));
    const ansS=String(q.a), ansN=Number(ansS.replace(/,/g,'').replace(/[^\d.-]/g,''));
    const ch=(q.ch||[]).map(String);
    const num=(text,eq,ans)=>({text,eq,ans:String(ans)});
    const pick=(text,eq,ans,cands)=>({text,eq,ans:String(ans),choice:[...new Set([String(ans),...cands.map(String)])].slice(0,4)});
    const ns=(eTxt.match(/\d+(?:\.\d+)?/g)||[]).map(Number);

    if(sk==='dp11a'){
      const m=txt.match(/더하면\s*(\d+).*?빼면\s*(\d+)/); if(!m)return null;
      const s=+m[1], d=+m[2], a=(s+d)/2, b=(s-d)/2;
      return{steps:[pick('그림에서 두 카드를 골라 더해 봐요. 합이 맞는 두 카드는 어느 것일까요?',`두 수의 합이 ${s}인 두 카드 = □`,ansS,ch),num('고른 두 카드의 큰 수에서 작은 수를 빼서 확인해요.',`${a} − ${b} = □`,d)],final:ansS,pic:true};
    }
    if(sk==='dp11b'){
      const m=eTxt.match(/위층 블록\s*(\d+)개.*아래층은 모두\s*(\d+)개/); if(!m)return null;
      const top=+m[1], bot=+m[2];
      return{steps:[num(`위층 ${top}개 아래에는 보이지 않는 블록 ${top}개가 받치고 있어요. 위층과 아래층을 더해요.`, `${top} + ${bot} = □`, top+bot)],final:top+bot,pic:true};
    }
    if(sk==='dp12a'){
      const m=eTxt.match(/왼쪽 변의 합은\s*(\d+)\s*\+\s*(\d+)\s*\+\s*(\d+)\s*=\s*(\d+).*?−\s*(\d+)\s*−\s*(\d+)\s*=\s*(\d+)/); if(!m)return null;
      return{steps:[num('먼저 숫자가 모두 채워진 왼쪽 변의 합을 구해요.',`${m[1]} + ${m[2]} + ${m[3]} = □`,m[4]),num(`아래쪽 변의 합도 ${m[4]}이어야 해요.`, `${m[4]} - ${m[5]} - ${m[6]} = □`, m[7])],final:+m[7],pic:true};
    }
    if(sk==='dp12b'){
      const m=eTxt.match(/지금 시계는\s*([^에]+)예요?\.?\s*(\d+)시간\s*(전|뒤)/);
      const cur=eTxt.match(/지금 시계는\s*([0-9]+시(?:\s*30분)?)/);
      if(!cur)return null;
      return{steps:[pick('먼저 시계가 가리키는 현재 시각을 읽어요.','현재 시각 = □',cur[1],[ansS,'12시','6시 30분','3시']),pick('문제에서 물어본 시각을 골라요.','답 = □',ansS,ch)],final:ansS,pic:true};
    }
    if(sk==='dp21a'){
      const m=txt.match(/구슬\s*(\d+)개를 주었더니.*?각각\s*(\d+)개/); if(!m)return null;
      const g=+m[1], same=+m[2];
      return{steps:[num(`주기 전에는 ${g}개를 더 가지고 있었어요.`, `${same} + ${g} = □`, same+g)],final:same+g};
    }
    if(sk==='dp21b'){
      const m=txt.match(/(\d+)\s*m 간격으로 모두\s*(\d+)그루/); if(!m)return null;
      const gap=+m[1], t=+m[2];
      return{steps:[num(`나무가 ${t}그루이면 사이의 간격 수를 먼저 구해요.`, `${t} - 1 = □`, t-1),num('간격 길이와 간격 수를 곱해요.', `${gap} × ${t-1} = □`, gap*(t-1))],final:gap*(t-1),pic:true};
    }
    if(sk==='dp22a'){
      const m=eTxt.match(/두 수는\s*(\d+)[와과]\s*(\d+)/); if(!m)return null;
      const a=+m[1], b=+m[2];
      return{steps:[num(`곱해서 ${a*b}, 더해서 ${a+b}이 되는 두 수 중 큰 수에서 작은 수를 빼요.`, `${a} - ${b} = □`, a-b)],final:a-b};
    }
    if(sk==='dp22b'){
      const m=txt.match(/(\d+)분마다.*?(\d+)번째/); if(!m)return null;
      const gap=+m[1], n=+m[2];
      return{steps:[num(`첫 번째부터 ${n}번째까지 지나는 간격은 몇 번일까요?`, `${n} - 1 = □`, n-1),num('모두 몇 분 뒤인지 곱해요.', `${gap} × ${n-1} = □`, gap*(n-1)),pick('출발 시각을 골라요.','답 = □',ansS,ch)],final:ansS};
    }
    if(sk==='dp31a'){
      const m=txt.match(/어떤 수에\s*(\d+)[을를] 더해야.*?뺐더니\s*(\d+)/); if(!m)return null;
      const y=+m[1], w=+m[2], x=w+y;
      return{steps:[num('먼저 어떤 수를 구해요.', `${w} + ${y} = □`, x),num('이제 바르게 더해요.', `${x} + ${y} = □`, x+y)],final:x+y};
    }
    if(sk==='dp31b'){
      const m=txt.match(/(\d+)(?:으)?로 나누었을 때 몫이\s*(\d+)/); if(!m)return null;
      const d=+m[1], q0=+m[2], r=d-1;
      return{steps:[num(`${d}(으)로 나눌 때 가장 큰 나머지를 구해요.`, `${d} - 1 = □`, r),num('나누는 수 × 몫 + 나머지를 계산해요.', `${d} × ${q0} + ${r} = □`, d*q0+r)],final:d*q0+r};
    }
    if(sk==='dp32a'){
      const m=txt.match(/(\d+)(?:으)?로 나누어도\s*(\d+).*?(\d+)(?:으)?로 나누어도/); if(!m)return null;
      const a=+m[1], r=+m[2], b=+m[3], L=a*b/gcd(a,b);
      return{steps:[num(`${J(a,'와과')} ${b}의 최소공배수를 구해요.`, '최소공배수 = □', L),num(`구한 수에 나머지 ${r}을(를) 더해요.`, '답 = □', ansN)],final:ansN};
    }
    if(sk==='dp32b'){
      const m=txt.match(/각각\s*(\d+)\s*cm,\s*(\d+)\s*cm.*?(\d+)\s*cm만큼/); if(!m)return null;
      const r1=+m[1], r2=+m[2], ov=+m[3];
      return{steps:[num('두 반지름의 합을 먼저 구해요.', `${r1} + ${r2} = □`, r1+r2),num('겹친 길이를 빼요.', `${r1+r2} − ${ov} = □`, r1+r2-ov)],final:r1+r2-ov,pic:true};
    }
    if(sk==='dp41a'){
      const m=txt.match(/각이\s*(\d+)°/); if(!m)return null;
      const a=+m[1];
      return{steps:[num('접힌 두 각의 합을 구해요.', `${a} × 2 = □`, 2*a),num('일직선 180°에서 빼요.', `180 − ${2*a} = □`, 180-2*a)],final:180-2*a,pic:true};
    }
    if(sk==='dp41b'){
      const m=eTxt.match(/큰 값인\s*([\d,]+)/); if(!m)return null;
      return{steps:[pick('가장 큰 두 수를 가장 높은 자리에 놓고 곱을 비교해 골라요.','가장 큰 곱 = □',ansS,ch)],final:ansN};
    }
    if(sk==='dp41c'){
      return{steps:[pick('뒤집고 돌린 뒤의 모양을 단계별로 머릿속에 그려 골라요.','알맞은 모양 = □',ansS,ch)],final:ansS,pic:true};
    }
    if(sk==='dp42a'){
      const m=txt.match(/꼭지각이\s*(\d+)°/); if(!m)return null;
      const top=+m[1], base=(180-top)/2;
      return{steps:[num('이등변삼각형의 한 밑각을 구해요.', `(180 - ${top}) ÷ 2 = □`, base),num('180°에서 밑각을 빼면 각 ㄱ이에요.', `180 - ${base} = □`, 180-base)],final:180-base,pic:true};
    }
    if(sk==='dp42b'){
      const m=txt.match(/가로\s*(\d+)\s*cm,\s*세로\s*(\d+)\s*cm.*?한 변\s*(\d+)\s*cm/); if(!m)return null;
      const w=+m[1], h=+m[2], ov=+m[3], full=4*(w+h);
      return{steps:[num('두 직사각형의 원래 둘레 합을 구해요.', `(${w} + ${h}) × 4 = □`, full),num(`겹쳐서 사라진 4변(${ov} × 4 = ${4*ov})을 빼요.`, `${full} - ${4*ov} = □`, full-4*ov)],final:full-4*ov,pic:true};
    }
    if(sk==='dp42c'){
      const m=txt.match(/대각선이\s*(\d+)개/); if(!m)return null;
      const k=+m[1], n=k+3;
      return{steps:[num('먼저 몇 각형인지 꼭짓점 수를 구해요.', `${k} + 3 = □`, n),num('전체 대각선 수를 구해요.', `${n} × ${k} ÷ 2 = □`, n*k/2)],final:n*k/2};
    }
    if(sk==='dp51a'){
      const m=eTxt.match(/최소공배수\s*(\d+)에서\s*(\d+)[을를] 뺀\s*(\d+)/); if(!m)return null;
      return{steps:[num('두 나누는 수의 최소공배수를 구해요.', '최소공배수 = □', +m[1]),num(`나누는 수보다 ${m[2]}만큼 작으므로 ${m[2]}을(를) 빼요.`, `${m[1]} - ${m[2]} = □`, +m[3])],final:+m[3]};
    }
    if(sk==='dp51b'){
      const m=eTxt.match(/그다음부터\s*(\d+)개씩.*?1 \+ \d+ × (\d+) = (\d+)/); if(!m)return null;
      const step=+m[1], n=+m[2], ans=+m[3];
      return{steps:[num(`추가로 늘어난 성냥개비 수(${step} × ${n})를 구해요.`, `${step} × ${n} = □`, step*n),num('맨 앞의 1개를 더해요.', `1 + ${step*n} = □`, ans)],final:ans,pic:true};
    }
    if(sk==='dp51c'){
      const m=txt.match(/가로\s*(\d+)\s*m,\s*세로\s*(\d+)\s*m.*?폭이\s*(\d+)\s*m/); if(!m)return null;
      const w=+m[1], h=+m[2], rw=+m[3];
      return{steps:[num('길을 밀어 붙인 새 가로 길이를 구해요.', `${w} − ${rw} = □`, w-rw),num('새 세로 길이를 구해요.', `${h} − ${rw} = □`, h-rw),num('남은 밭의 넓이를 곱해서 구해요.', `${w-rw} × ${h-rw} = □`, (w-rw)*(h-rw))],final:(w-rw)*(h-rw),pic:true};
    }
    if(sk==='dp52a'){
      const m=eTxt.match(/첫째 날 뒤 남은 양은\s*(\d+)쪽.*?전체는\s*(\d+)쪽/); if(!m)return null;
      return{steps:[num('먼저 첫째 날 읽고 난 뒤 남은 쪽수를 구해요.', '남은 쪽수 = □', +m[1]),num('이제 책 전체 쪽수를 구해요.', '전체 쪽수 = □', +m[2])],final:+m[2]};
    }
    if(sk==='dp52b'){
      const m=eTxt.match(/겹치는 수는\s*(\d+)~(\d+)(?:으)?로\s*(\d+)개/); if(!m)return null;
      const lo=+m[1], hi=+m[2], cnt=+m[3];
      return{steps:[num('두 조건이 겹치는 가장 큰 자연수를 구해요.', '가장 큰 수 = □', hi),num('가장 큰 수에서 가장 작은 수를 빼고 1을 더해요.', `${hi} − ${lo} + 1 = □`, cnt)],final:cnt};
    }
    if(sk==='dp52c'){
      const m=txt.match(/(\d+)번의 수학 시험 평균이\s*(\d+)점.*?평균을\s*(\d+)점/); if(!m)return null;
      const n=+m[1], a1=+m[2], a2=+m[3];
      return{steps:[num(`${n}번 시험의 총점을 구해요.`, `${a1} × ${n} = □`, a1*n),num(`${n+1}번 시험의 목표 총점을 구해요.`, `${a2} × ${n+1} = □`, a2*(n+1)),num('필요한 점수를 구해요.', `${a2*(n+1)} − ${a1*n} = □`, a2*(n+1)-a1*n)],final:a2*(n+1)-a1*n};
    }
    if(sk==='dp61a'){
      const m=eTxt.match(/정가는\s*([\d,]+)원.*?판매가는\s*([\d,]+)원/); if(!m)return null;
      const lp=+m[1].replace(/,/g,''), sp=+m[2].replace(/,/g,''), cm=txt.match(/원가가\s*([\d,]+)원/);
      const cost=cm?+cm[1].replace(/,/g,''):0;
      return{steps:[num('이익을 붙여 정한 정가를 구해요.', '정가 = □원', lp),num('할인한 판매가를 구해요.', '판매가 = □원', sp),num('판매가에서 원가를 빼면 실제 이익이에요.', `${sp} − ${cost} = □`, sp-cost)],final:sp-cost};
    }
    if(sk==='dp61b'){
      const mw=txt.match(/(\d+)%인 소금물\s*(\d+)\s*g에 물\s*(\d+)\s*g/);
      if(mw){
        const pc=+mw[1], sol=+mw[2], add=+mw[3], salt=sol*pc/100, tot=sol+add;
        return{steps:[num('녹아 있는 소금의 양을 구해요.', `${sol} × ${pc} ÷ 100 = □`, salt),num('물을 넣은 뒤 전체 소금물의 양을 구해요.', `${sol} + ${add} = □`, tot),num('새로운 진하기(%)를 구해요.', `${salt} ÷ ${tot} × 100 = □`, salt*100/tot)],final:salt*100/tot};
      }
      const ms=txt.match(/(\d+)%인 소금물\s*(\d+)\s*g에 소금\s*(\d+)\s*g/);
      if(ms){
        const pc=+ms[1], sol=+ms[2], addS=+ms[3], salt=sol*pc/100+addS, tot=sol+addS;
        return{steps:[num('원래 소금에 더 넣은 소금을 더해요.', `${sol*pc/100} + ${addS} = □`, salt),num('전체 소금물의 양을 구해요.', `${sol} + ${addS} = □`, tot),num('새로운 진하기(%)를 구해요.', `${salt} ÷ ${tot} × 100 = □`, salt*100/tot)],final:salt*100/tot};
      }
      const me=txt.match(/(\d+)%인 소금물\s*(\d+)\s*g에서 물\s*(\d+)\s*g/);
      if(me){
        const pc=+me[1], sol=+me[2], ev=+me[3], salt=sol*pc/100, tot=sol-ev;
        return{steps:[num('녹아 있는 소금의 양은 그대로예요.', `${sol} × ${pc} ÷ 100 = □`, salt),num('증발 후 남은 소금물의 양을 구해요.', `${sol} - ${ev} = □`, tot),num('새로운 진하기(%)를 구해요.', `${salt} ÷ ${tot} × 100 = □`, salt*100/tot)],final:salt*100/tot};
      }
      return null;
    }
    if(sk==='dp61c'){
      const m=txt.match(/한 모서리가\s*(\d+)\s*cm/); if(!m)return null;
      const a=+m[1];
      return{steps:[num('겉넓이는 원래 정육면체와 같으므로 한 면의 넓이를 먼저 구해요.', `${a} × ${a} = □`, a*a),num('여섯 면의 넓이를 구해요.', `6 × ${a*a} = □`, 6*a*a)],final:6*a*a,pic:true};
    }
    if(sk==='dp62a'){
      const m1=txt.match(/한 변이\s*(\d+)\s*cm인 정사각형 안에/);
      if(m1){const a=+m1[1], sq=a*a;return{steps:[num('정사각형의 넓이를 구해요.', `${a} × ${a} = □`, sq),num('반원 넓이에서 정사각형 넓이를 빼요.', `(${sq} × 3.14 ÷ 2) − ${sq} = □`, ansN)],final:ansN,pic:true};}
      const m2=txt.match(/한 변이\s*(\d+)\s*cm인 정사각형에서/);
      if(m2){const a=+m2[1], r=a/2, sq=a*a;return{steps:[num('정사각형의 넓이를 구해요.', `${a} × ${a} = □`, sq),num('정사각형에서 원 넓이를 빼요.', `${sq} − (${r} × ${r} × 3.14) = □`, ansN)],final:ansN,pic:true};}
      const m3=txt.match(/지름이\s*(\d+)\s*cm인 큰 반원에서/);
      if(m3){const r=+m3[1]/2, hr=r/2;return{steps:[num('큰 반원의 넓이를 구해요.', `${r} × ${r} × 3.14 ÷ 2 = □`, +(r*r*3.14/2).toFixed(2)),num('작은 반원 2개(원 1개)의 넓이를 빼요.', `${+(r*r*3.14/2).toFixed(2)} − (${hr} × ${hr} × 3.14) = □`, ansN)],final:ansN,pic:true};}
      return null;
    }
    if(sk==='dp62b'){
      const m=eTxt.match(/전체는\s*(\d+)개,\s*처음 형은\s*(\d+)개/); if(!m)return null;
      return{steps:[num('전체 구슬 수를 먼저 구해요.', '전체 = □개', +m[1]),num('전체에서 처음 형의 비율만큼 구해요.', '처음 형 = □개', +m[2])],final:+m[2]};
    }
    if(sk==='dp11c'){
      const m=txt.match(/앞에서\s*(\d+)째,\s*뒤에서\s*(\d+)째/); if(!m)return null;
      const a=+m[1], b=+m[2];
      return{steps:[num('앞에서 센 수와 뒤에서 센 수를 먼저 더해요.', `${a} + ${b} = □`, a+b),num('민준이를 두 번 세었으니 1을 빼요.', `${a+b} - 1 = □`, a+b-1)],final:a+b-1,pic:true};
    }
    if(sk==='dp11d'){
      return{steps:[pick('두 조건을 이어서 가장 무겁거나 가벼운 것을 골라요.','답 = □',ansS,ch)],final:ansS,pic:true};
    }
    if(sk==='dp12c'){
      const m=eTxt.match(/▲\s*=\s*(\d+),\s*십의 자리.*?★\s*=\s*(\d+)/); if(!m)return null;
      const b0=+m[1], a1=+m[2];
      return{steps:[num('먼저 일의 자리에서 ▲를 구해요.', '▲ = □', b0),num('십의 자리에서 ★를 구해 ★ + ▲를 계산해요.', `${a1} + ${b0} = □`, a1+b0)],final:a1+b0};
    }
    if(sk==='dp22c'){
      const m=txt.match(/수요일이\s*(\d+)일일 때,\s*(\d+)주 뒤 수요일보다\s*(\d+)일/); if(!m)return null;
      const d0=+m[1], w=+m[2], ex=+m[3];
      return{steps:[num(`${w}주 뒤 수요일 날짜를 먼저 구해요.`, `${d0} + ${w*7} = □`, d0+w*7),num(`${ex}일을 더해요.`, `${d0+w*7} + ${ex} = □`, d0+w*7+ex)],final:d0+w*7+ex};
    }
    if(sk==='dp51d'){
      const m=eTxt.match(/합\s*(\d+)\+(\d+)\s*=\s*(\d+)에\s*(\d+)[를을] 곱하면/); if(!m)return null;
      return{steps:[num('약분된 분수의 분모와 분자의 합을 구해요.', `${m[1]} + ${m[2]} = □`, +m[3]),num('합에 몇 배를 했는지 구해요.', `${m[3]} × □ = ${+m[3]*+m[4]}`, +m[4]),pick('분자·분모에 곱한 처음 분수를 골라요.','처음 분수 = □',ansS,ch)],final:ansS};
    }
    if(sk==='dp51e'){
      return{steps:[pick('두 테이프 길이의 합에서 겹친 길이를 뺀 값을 골라요.','전체 길이 = □',ansS,ch)],final:ansS,pic:true};
    }
    if(sk==='dp61d'){
      const m=eTxt.match(/n\s*=\s*(\d+)/); if(!m)return null;
      return{steps:[num('밑면이 몇 각형인지 변의 수 n을 구해요.', '밑면의 변의 수 = □', +m[1]),pick('입체도형의 이름을 골라요.','이름 = □',ansS,ch)],final:ansS};
    }
    if(sk==='dp62d'){
      const m=txt.match(/반지름이\s*(\d+)\s*cm,\s*높이가\s*(\d+)\s*cm/); if(!m)return null;
      const r=+m[1], h=+m[2];
      return{steps:[num('단면의 가로는 밑면의 지름과 같아요.', `${r} × 2 = □`, 2*r),num('직사각형 단면의 넓이(가로 × 세로)를 구해요.', `${2*r} × ${h} = □`, 2*r*h)],final:2*r*h,pic:true};
    }
    if(sk==='dp62c'){
      return{steps:[pick('위·앞·옆에서 본 높이를 맞춰 가능한 개수를 골라요.','답 = □',ansS,ch)],final:ansN,pic:true};
    }
    return null;
  }catch(e){return null;}
}

function stepSolIQ(q){
  try{
    if(!q||!q.iq)return null;
    const t=String(q.iqType||''),m=q.iqMeta||{},ans=String(q.a||''),hasPic=!!q.pic;
    const shuf=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(rnd()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};
    const mkCh=(a,pool)=>shuf([...new Set([String(a),...(pool||[]).map(String).filter(x=>x&&x!==String(a))])].slice(0,4));
    const wr=(q.ch||[]).map(String).filter(x=>x!==ans);
    const finalChoiceStep=(txt)=>({text:txt||'앞의 단서를 바탕으로 알맞은 답을 골라 봐요.',eq:'정답 = □',ans,choice:(q.ch&&q.ch.length>=2)?q.ch.slice():mkCh(ans,wr)});
    const finalNumStep=(txt,eq,numVal)=>({text:txt||'이제 마지막 답을 구해 빈칸에 넣어 봐요.',eq:eq||'답 = □',ans:String(numVal!==undefined?numVal:ans)});

    // 상식 8개 분야 (256문항): 단서 빈칸 또는 오답 1개 소거 -> 남은 보기에서 선택
    if(t.indexOf('상식')===0){
      const cat=t.replace(/^상식\s*·\s*/,'');
      const clue=(typeof IQ_TRV_CUE!=='undefined'&&IQ_TRV_CUE[cat])||'문제를 천천히 다시 읽고 핵심 낱말을 짚어 봐요.';
      const masked=(typeof iqHintMask==='function'&&q.e)?iqHintMask(q.e,ans):'';
      const hintTxt=(masked&&masked.indexOf('□')>=0&&masked.length<90)?`힌트: ${masked}`:clue;
      return{steps:[{text:hintTxt,eq:'정답 = □',ans,choice:(q.ch||[]).slice()}],final:ans};
    }

    // 1. 수열·규칙
    if(t==='등차'&&m.d!==undefined)return{steps:[{text:'이웃한 두 수의 차이는 얼마씩 커지나요?',eq:'더하는 수 = □',ans:String(m.d)},finalNumStep(`마지막 수 ${m.last}에 ${josa(String(m.d),'을를')} 더해 봐요.`,'□')],final:ans};
    if(t==='곱'&&m.m!==undefined)return{steps:[{text:'앞의 수에 몇 배를 해야 다음 수가 될까요?',eq:'곱하는 수 = □',ans:String(m.m)},finalNumStep(`마지막 수 ${m.last}에 ${josa(String(m.m),'을를')} 곱해 봐요.`,'□')],final:ans};
    if(t==='늘어나는차'&&m.nextD!==undefined)return{steps:[{text:'차이가 1씩 커져요. 이번에 더할 수는 얼마일까요?',eq:'이번에 더할 수 = □',ans:String(m.nextD)},finalNumStep(`${m.last}에 ${josa(String(m.nextD),'을를')} 더해 봐요.`,'□')],final:ans};
    if(t==='피보나치'&&m.p1!==undefined)return{steps:[{text:'앞의 두 수를 더하면 다음 수가 돼요. 마지막 앞의 두 수 중 큰 수는?',eq:'뒤의 수 = □',ans:String(m.p2)},finalNumStep(`${m.p1} + ${josa(String(m.p2),'을를')} 계산해요.`,'□')],final:ans};
    if(t==='번갈아'&&m.da!==undefined)return{steps:[{text:'홀수째 수만 따로 보세요. 몇씩 커지나요?',eq:'커지는 수 = □',ans:String(m.da)},finalNumStep(`마지막 홀수째 수 ${m.lastOdd}에 ${josa(String(m.da),'을를')} 더해 봐요.`,'□')],final:ans};
    if(t==='제곱곱'&&m.n1!==undefined)return{steps:[{text:m.k?'이웃한 두 수의 곱이에요. 다음 식의 앞 수는?':'같은 수를 두 번 곱한 수예요. 다음은 몇 × 몇일까요?',eq:'앞 수 = □',ans:String(m.n1)},finalNumStep(`${m.n1} × ${josa(String(m.n2),'을를')} 계산해요.`,'□')],final:ans};
    if(t==='다른하나'&&m.rule)return{steps:[{text:'네 수 중 세 수가 함께 가지는 규칙은 무엇일까요?',eq:'공통 규칙: □',ans:m.rule,choice:mkCh(m.rule,['3의 배수','짝수','같은 수를 두 번 곱한 수','홀수','5의 배수'])},finalChoiceStep('그 규칙에 맞지 않는 수 하나를 골라 봐요.')],final:ans};
    if(t==='줄서기'&&m.f!==undefined)return{steps:[{text:`앞에서 ${m.f}명, 뒤에서 ${m.b}명을 더하면 ${josa(String(m.name),'을를')} 두 번 세게 돼요. 먼저 합은 얼마인가요?`,eq:`${m.f} + ${m.b} = □`,ans:String(m.f+m.b)},finalNumStep(`겹쳐 센 ${m.name} 1명을 빼 주세요.`,'□')],final:ans};
    if(t==='키논리'&&m.tall)return{steps:[{text:'조건을 이어 보면 가장 키가 큰 사람은 누구일까요?',eq:'가장 큰 사람: □',ans:m.tall,choice:shuf([m.tall,m.mid,m.short])},finalChoiceStep('순서대로 정리했으면 문제가 묻는 사람을 골라 봐요.')],final:ans};
    if(t==='기호'&&m.a!==undefined)return{steps:[{text:'첫 번째 식에서 ▲ 하나의 값을 먼저 구해 봐요.',eq:'▲ = □',ans:String(m.a)},{text:'구한 ▲ 값을 두 번째 식에 넣어 ●의 값을 구해요.',eq:'● = □',ans:String(m.b)},finalNumStep('이제 마지막 식에서 ■의 값을 구해요.','■ = □')],final:ans};
    if(t==='표규칙'&&m.rule)return{steps:[{text:'윗줄 두 개를 보고 각 줄의 규칙을 먼저 찾아봐요.',eq:'규칙: □',ans:m.rule==='add'?'더하기':m.rule==='mul'?'곱하기':'빼기',choice:['더하기','곱하기','빼기']},finalNumStep(`마지막 줄의 ${m.p}, ${m.q2}에 같은 규칙을 적용해요.`,'□')],final:ans,pic:hasPic};
    if(t==='성냥'&&m.step!==undefined)return{steps:[{text:'도형이 1개씩 늘어날 때마다 성냥개비는 몇 개씩 더 필요할까요?',eq:'늘어나는 수 = □',ans:String(m.step)},finalNumStep(`처음 ${m.base}개 + ${m.step} × ${m.n-1}개를 계산해요.`,'□')],final:ans,pic:hasPic};
    if(t==='가우스'&&m.n!==undefined)return{steps:[{text:`1과 ${m.n}, 2와 ${m.n-1}을 짝지으면 한 쌍의 합은 얼마일까요?`,eq:`1 + ${m.n} = □`,ans:String(m.pairSum)},finalNumStep(`합이 ${m.pairSum}인 규칙으로 전체 합을 구해요.`,'□')],final:ans};
    if(t==='악수'&&m.dbl!==undefined)return{steps:[{text:`${m.n}명이 각각 다른 ${m.n-1}명과 악수하면 모두 몇 번(중복 포함)일까요?`,eq:`${m.n} × ${m.n-1} = □`,ans:String(m.dbl)},finalNumStep('같은 악수를 두 번씩 셌으니 2로 나눠 주세요.','□')],final:ans};
    if(t==='도형패턴'&&m.p!==undefined)return{steps:[{text:'모양이 몇 개마다 똑같이 반복되나요?',eq:'반복 묶음 = □개',ans:String(m.p)},finalChoiceStep('반복되는 묶음의 순서를 세어 ?에 들어갈 모양을 골라 봐요.')],final:ans,pic:hasPic};

    // 2. 도형·논리·암호·길찾기
    if(t==='쌓기나무'&&m.kind!==undefined)return{steps:[{text:'먼저 맨 위 첫째 줄에 쌓인 쌓기나무는 모두 몇 개일까요?',eq:'첫째 줄 = □개',ans:String(m.row0)},finalNumStep('이제 문제가 묻는 칸의 개수를 정확히 구해 봐요.','□')],final:ans,pic:hasPic};
    if(t==='도형돌리기'&&m.op){
      const guide=m.op==='cw'?'시계 바늘 방향(오른쪽)으로 90° 돌리면 위쪽 칸이 오른쪽으로 가요.'
        :m.op==='ccw'?'시계 반대 방향(왼쪽)으로 90° 돌리면 위쪽 칸이 왼쪽으로 가요.'
        :m.op==='r180'?'180° 돌리면 위아래와 왼쪽·오른쪽이 모두 반대가 돼요.'
        :'좌우 뒤집기는 거울에 비춘 것처럼 왼쪽과 오른쪽이 서로 바뀌어요.';
      return{steps:[finalChoiceStep(guide+' 알맞은 모양을 골라 봐요.')],final:ans,pic:hasPic};
    }
    if(t==='저울'&&m.a!==undefined)return{steps:[{text:`먼저 ${m.X} 1개는 ${m.Z} 몇 개와 무게가 같을까요? (${m.a} × ${m.b})`,eq:`${m.X} 1개 = ${m.Z} □개`,ans:String(m.a*m.b)},...(m.kind===1?[finalNumStep(`${m.X} ${m.k}개는 ${m.a*m.b} × ${m.k}개와 같아요.`,'□')]:[])],final:ans,pic:hasPic};
    if(t==='마방진'&&m.S!==undefined)return{steps:[{text:'세 칸이 모두 채워진 한 줄(가로·세로·대각선)을 더해 보세요. 한 줄의 합은?',eq:'한 줄의 합 = □',ans:String(m.S)},finalNumStep(`${m.S}에서 같은 줄의 ${m.others[0]}, ${josa(String(m.others[1]),'을를')} 빼 주세요.`,'? = □')],final:ans,pic:hasPic};
    if(t==='관계'){
      if(m.num)return{steps:[{text:'앞의 두 수 사이의 규칙은 무엇인가요?',eq:'관계: □',ans:m.txt,choice:mkCh(m.txt,['2배','3배','2를 더한 수','2로 나눈 수'])},finalChoiceStep('같은 규칙을 뒤의 수에도 적용해 보세요.')],final:ans};
      return{steps:[{text:`먼저 '${m.p1} : ${m.p2}'가 어떤 관계인지 떠올리며 '${m.p3}'에 어울리는 짝을 골라 봐요.`,eq:'정답: □',ans,choice:q.ch.slice()}],final:ans};
    }
    if(t==='거짓말추리'&&m.testName)return{steps:[{text:`만약 ${josa(String(m.testName),'이가')} 범인이라면 거짓말을 한 사람은 몇 명일까요?`,eq:'거짓말한 사람 = □명',ans:String(m.wrongLies)},finalChoiceStep('거짓말한 사람이 딱 1명이 되는 경우를 골라 봐요.')],final:ans};
    if(t==='누가무엇'&&m.who){
      if(m.otherName&&m.otherItem)return{steps:[{text:`단서를 연결해 보면, 먼저 ${josa(String(m.otherName),'은는')} 어떤 물건을 가졌을까요?`,eq:`${m.otherName} = □`,ans:m.otherItem,choice:q.ch.slice()},finalChoiceStep(`이제 남은 단서로 ${josa(String(m.who),'이가')} 가진 물건을 골라 봐요.`)],final:ans};
      return{steps:[finalChoiceStep(`단서에서 확실히 정해진 친구부터 지워 가며 ${josa(String(m.who),'이가')} 가진 물건을 골라 봐요.`)],final:ans};
    }
    if(t==='암호'){
      if(m.sumMode)return{steps:[{text:`첫 글자 ${m.c0}는 알파벳 몇 번째 글자일까요? (A=1, B=2, ...)`,eq:`${m.c0} = □`,ans:String(m.v0)},finalNumStep('세 글자의 수를 모두 더해 보세요.','합 = □')],final:ans};
      return{steps:[{text:`암호의 첫 글자 '${m.c0}'를 ${m.k}칸 앞으로 되돌리면 무슨 글자일까요?`,eq:'첫 글자: □',ans:m.d0,choice:mkCh(m.d0,['A','B','C','D','S','M','T','F'])},finalChoiceStep('앞 글자로 시작하는 원래 낱말을 골라 봐요.')],final:ans};
    }
    if(t==='길찾기'&&m.start)return{steps:[{text:`출발(${m.start})에서 첫 번째 이동(${m.step1})을 하면 어느 칸일까요?`,eq:'첫 이동: □',ans:m.mid,choice:mkCh(m.mid,wr)},finalChoiceStep('이어서 남은 방향대로 끝까지 움직여 보세요.')],final:ans,pic:hasPic};
    if(t==='도형세기'&&(m.small!==undefined||m.horiz!==undefined)){
      const label=m.kd===4?'가로 방향 성냥개비 수':m.kd===0?'가장 작은 삼각형 조각 수':'가장 작은 한 칸짜리 도형 수';
      const v=m.kd===4?m.horiz:m.small;
      return{steps:[{text:`먼저 ${label}부터 차근차근 세어 볼까요?`,eq:`${label} = □`,ans:String(v)},finalNumStep('이제 크기가 큰 것(또는 세로 방향)까지 모두 합쳐 봐요.','전체 = □')],final:ans,pic:hasPic};
    }
    if(t==='집합'&&m.a!==undefined)return{steps:[{text:'먼저 축구나 농구 중 적어도 하나를 좋아하는 학생은 모두 몇 명일까요? (더한 뒤 겹치는 수 빼기)',eq:`${m.a} + ${m.b} − ${m.c} = □`,ans:String(m.un)},...(m.kind!==0?[finalNumStep(m.kind===1?`전체 ${m.T}명에서 ${m.un}명을 빼 주세요.`:`축구 ${m.a}명에서 둘 다 좋아하는 ${m.c}명을 빼 주세요.`,'□')]:[])],final:ans};
    if(t==='시계달력'){
      if(m.kind===0||m.kind===2)return{steps:[{text:'요일은 7일마다 반복돼요. 날짜 차이를 7로 나눈 나머지는 며칠일까요?',eq:'나머지 = □일',ans:String(m.rem)},finalChoiceStep(`${m.base}요일에서 ${m.rem}일 뒤 요일을 세어 봐요.`)],final:ans};
      if(m.kind===1)return{steps:[{text:'12시에서 거울 시계의 시각을 거꾸로 빼면 진짜 시각은 몇 시일까요?',eq:'진짜 시각: □',ans,choice:q.ch.slice()}],final:ans,pic:hasPic};
      return{steps:[{text:'시계에서 12와 시침 사이는 가까운 쪽으로 몇 칸일까요? (1칸 = 30°)',eq:'칸 수 = □칸',ans:String(m.steps)},finalChoiceStep(`${m.steps} × 30°를 계산해 각도를 골라 봐요.`)],final:ans,pic:hasPic};
    }

    // 3. 재미 확장 22종 + 신규 6종
    if(t==='그림식'&&m.x)return{steps:[{text:`첫 번째 식에서 ${m.x} 하나의 값은 얼마일까요?`,eq:`${m.x} = □`,ans:String(m.a)},{text:`두 번째 식에 ${m.x}=${m.a}를 넣어 ${m.y}의 값을 구해요.`,eq:`${m.y} = □`,ans:String(m.b)},finalNumStep('이제 마지막 식을 계산해 답을 구해요.','□')],final:ans};
    if(t==='동물패턴'&&m.p!==undefined)return{steps:[{text:'동물이 몇 마리마다 똑같이 반복되나요?',eq:'묶음 길이 = □',ans:String(m.p)},finalChoiceStep('반복 묶음에서 ❓ 차례의 동물을 골라 봐요.')],final:ans};
    if(t==='다른그림'&&m.ka)return{steps:[{text:'나머지 셋은 모두 어떤 같은 종류일까요?',eq:'셋의 종류: □',ans:m.ka,choice:mkCh(m.ka,[m.kb,'과일','동물','탈것','악기'])},finalChoiceStep(`'${m.ka}'에 속하지 않는 하나를 골라 봐요.`)],final:ans};
    if(t==='거꾸로낱말')return{steps:[{text:'거꾸로 읽어도 똑같으려면 첫 글자와 마지막 글자가 같아야 해요. 어떤 글자로 시작할까요?',eq:'첫=끝 글자: □',ans:ans[0],choice:mkCh(ans[0],(q.ch||[]).map(w=>w[0]))},finalChoiceStep('앞뒤가 똑같은 낱말을 골라 봐요.')],final:ans};
    if(t==='초성퀴즈')return{steps:[{text:'제시된 초성과 글자 수를 보고 알맞은 낱말을 골라 봐요.',eq:'초성 맞히기: □',ans,choice:q.ch.slice()}],final:ans};
    if(t==='글자섞기')return{steps:[{text:'뒤섞인 글자를 하나씩 지워 가며 알맞은 낱말을 골라 봐요.',eq:'정답: □',ans,choice:q.ch.slice()}],final:ans};
    if(t==='수수께끼수'){
      const tens=Math.floor(Number(ans)/10);
      return{steps:[{text:'단서를 보고 먼저 정답인 두 자리 수의 십의 자리 숫자를 구해 봐요.',eq:'십의 자리 = □',ans:String(tens)},finalChoiceStep(`십의 자리가 ${tens}인 두 자리 수 중에서 단서를 모두 만족하는 수를 골라 봐요.`)],final:ans};
    }
    if(t==='주사위'){
      if(m.kind===0&&m.a!==undefined)return{steps:[{text:`마주 보는 두 면의 합은 7이에요. 7에서 ${josa(String(m.a),'을를')} 빼면 바닥 면은?`,eq:`7 − ${m.a} = □`,ans:String(7-m.a)}],final:ans,pic:hasPic};
      if(m.a!==undefined&&m.b!==undefined&&m.c!==undefined)return{steps:[{text:`마주 보는 두 면의 합은 7이에요. 먼저 ${m.a}의 반대쪽 눈은 몇일까요?`,eq:`7 − ${m.a} = □`,ans:String(7-m.a)},finalNumStep(`나머지 ${m.b}, ${m.c}의 반대쪽 눈(${7-m.b}, ${7-m.c})까지 세 수를 모두 더해요.`,`${7-m.a} + ${7-m.b} + ${7-m.c} = □`)],final:ans,pic:hasPic};
      return{steps:[{text:'마주 보는 두 면의 눈의 합은 항상 얼마인가요?',eq:'마주 보는 합 = □',ans:'7'},finalNumStep('7에서 각 면의 눈을 뺀 뒤 모두 더해 보세요.','□')],final:ans};
    }
    if(t==='가위바위보'){
      if(m.unitLen)return{steps:[{text:`'${m.seq}'는 몇 번마다 똑같이 반복되나요?`,eq:'묶음 길이 = □번',ans:String(m.unitLen)},finalChoiceStep(`${m.N}번째는 한 묶음(${m.unitLen}개)의 ${((m.N-1)%m.unitLen)+1}번째예요. ${m.ask==='win'?'그것을 이기는 것을':'알맞은 것을'} 골라 봐요.`)],final:ans};
      return{steps:[{text:'가위·바위·보 묶음이 반복돼요. 나머지를 세어 답을 골라 봐요.',eq:'정답: □',ans,choice:q.ch.slice()}],final:ans};
    }
    if(t==='사다리타기'&&m.start)return{steps:[{text:`${m.start}에서 시작해 사다리 중간쯤 내려왔을 때 어느 세로줄에 있을까요?`,eq:'중간 세로줄: □',ans:m.midCol,choice:m.cols},finalChoiceStep('끝까지 가로줄을 따라 내려가 도착 번호를 골라 봐요.')],final:ans,pic:hasPic};
    if(t==='경우의수'){
      if((m.kind===0||m.kind===1)&&m.a!==undefined)return{steps:[{text:'첫 번째 선택마다 두 번째 선택을 각각 고를 수 있어요. 두 수를 곱해 봐요.',eq:`${m.a} × ${m.b} = □가지`,ans:String(ans)}],final:ans};
      return{steps:[{text:'각 자리마다 고를 수 있는 가짓수를 차례로 곱해 보세요.',eq:'답 = □가지',ans:String(ans)}],final:ans};
    }
    if(t==='나이퍼즐'){
      if(m.kind===2&&m.sum!==undefined)return{steps:[{text:`두 사람의 나이 합(${m.sum})에서 차이(${m.d})를 빼면 작은 나이의 2배예요. 얼마일까요?`,eq:`${m.sum} − ${m.d} = □`,ans:String(m.sum-m.d)},finalNumStep(`${m.sum-m.d} ÷ 2 = ${m.yo}살이 작은 나이예요. 이제 묻는 사람의 나이는?`,'□살')],final:ans};
      return{steps:[{text:'누가 더 나이가 많은지 차례로 적어 보고 차이를 더해 답을 구해 봐요.',eq:'답 = □살',ans:String(ans)}],final:ans};
    }
    if(t==='달팽이'&&m.net!==undefined)return{steps:[{text:`낮에 ${m.a} m 오르고 밤에 ${m.b} m 미끄러져요. 하루에 실제로 올라가는 높이는?`,eq:`${m.a} − ${m.b} = □ m`,ans:String(m.net)},finalNumStep(`마지막 날 낮에 한 번에 ${m.a} m 오르면 바로 나올 수 있어요!`,'□일째')],final:ans,pic:hasPic};
    if(t==='자르기세기'&&m.kind!==undefined){
      if(m.kind===0)return{steps:[{text:`${m.cuts1+1}도막을 만들려면 몇 번 잘라야 할까요?`,eq:'자르는 횟수 = □번',ans:String(m.cuts1)},finalNumStep(`1번 자르는 데 ${m.per}분이에요. ${m.cuts2}번 자르면 몇 분일까요?`,'□분',m.num)],final:ans,pic:hasPic};
      if(m.kind===1)return{steps:[{text:'길의 간격은 모두 몇 칸으로 나뉘나요?',eq:'칸 수 = □칸',ans:String(m.gaps)},finalNumStep('처음과 끝에도 심으니 칸 수보다 1그루 더 많아요!','□그루',m.num)],final:ans,pic:hasPic};
      return{steps:[{text:`1층에서 ${m.fl1+1}층까지는 몇 층을 올라간 걸까요?`,eq:'올라간 층 = □층',ans:String(m.fl1)},finalNumStep(`한 층에 ${m.per}초예요. ${m.fl2}층을 올라가면 몇 초일까요?`,'□초',m.num)],final:ans,pic:hasPic};
    }
    if(t==='거꾸로계산'&&m.mid!==undefined)return{steps:[{text:'마지막 계산을 거꾸로 되돌린 중간 값은 얼마일까요?',eq:'중간 값 = □',ans:String(m.mid)},finalNumStep('한 번 더 거꾸로 계산해 처음 수를 구해요.','처음 수 = □')],final:ans};
    if(t==='야바위컵'&&m.midCup)return{steps:[{text:`${m.midIdx}번째 바꾼 직후 공은 몇 번 컵 아래에 있을까요?`,eq:'중간 위치: □',ans:m.midCup,choice:['1번','2번','3번']},finalChoiceStep('남은 순서까지 따라가 마지막 컵을 골라 봐요.')],final:ans,pic:hasPic};
    if(t==='끝말잇기'&&m.need)return{steps:[{text:`마지막 낱말 '${m.lastW}'의 끝 글자는 무엇인가요?`,eq:'끝 글자: □',ans:m.need,choice:mkCh(m.need,(q.ch||[]).map(w=>w[0]))},finalChoiceStep(`'${m.need}'로 시작하는 낱말을 골라 봐요.`)],final:ans};
    if(t==='그림세기'&&m.row0!==undefined)return{steps:[{text:`맨 위 첫째 줄에 있는 ${m.tg} 그림은 몇 개일까요?`,eq:'첫째 줄 = □개',ans:String(m.row0)},finalNumStep('모든 줄의 개수를 더해 전체 개수를 구해요.','전체 = □')],final:ans,pic:hasPic};
    if(t==='동전방법'&&m.maxBig!==undefined)return{steps:[{text:`가장 큰 ${m.big}원 동전은 ${m.amt}원 안에 최대 몇 개까지 쓸 수 있을까요?`,eq:'최대 개수 = □개',ans:String(m.maxBig)},finalNumStep('큰 동전을 0개, 1개, 2개…로 나누어 모두 몇 가지인지 세어 봐요.','모두 □가지')],final:ans};
    if(t==='숫자카드')return{steps:[{text:'가장 큰 수는 큰 숫자를 높은 자리에, 가장 작은 수는 작은 숫자를 높은 자리에 놓아요.',eq:'정답 = □',ans:String(ans)}],final:ans};
    if(t==='다시만나는날'&&m.a!==undefined)return{steps:[{text:`${m.a}의 배수와 ${m.b}의 배수 중 처음으로 겹치는 수(최소공배수)는?`,eq:'최소공배수 = □',ans:String(m.l)},finalChoiceStep('며칠 뒤인지 골라 봐요.')],final:ans};
    if(t==='재치퀴즈'){
      const masked=(typeof iqHintMask==='function'&&q.e)?iqHintMask(q.e,ans):'';
      const hintTxt=(masked&&masked.indexOf('□')>=0&&masked.length<90)?`힌트: ${masked} 함정에 속지 말고 골라 봐요.`:'말놀이나 함정에 속지 말고 문제를 다시 천천히 읽어 봐요.';
      return{steps:[finalChoiceStep(hintTxt)],final:ans};
    }

    // 신규 6종
    if(t==='대칭찾기'&&m.topRow!==undefined)return{steps:[{text:'빨간 점선 바로 옆, 맨 윗줄에서 왼쪽에 색칠된 칸은 몇 개인가요?',eq:'맨 윗줄 = □칸',ans:String(m.topRow)},finalChoiceStep('빨간 선에서 같은 거리만큼 떨어진 대칭 모양을 골라 봐요.')],final:ans,pic:hasPic};
    if(t==='블록빈칸'&&m.rowSh)return{steps:[{text:'아랫줄의 왼쪽 칸을 보면, ? 자리에 들어갈 모양은 무엇일까요?',eq:'모양: □',ans:m.rowSh,choice:['동그라미','세모','네모']},finalChoiceStep('오른쪽 세로줄의 색깔과 합쳐 알맞은 보기를 골라 봐요.')],final:ans,pic:hasPic};
    if(t==='막대길이'&&m.sum!==undefined)return{steps:[{text:'먼저 두 색테이프의 길이를 그냥 더하면 몇 cm일까요?',eq:`${m.a} + ${m.b} = □ cm`,ans:String(m.sum)},finalNumStep(`겹친 부분 ${m.ov} cm를 한 번 빼 주세요.`,'전체 = □ cm',m.ans)],final:ans,pic:hasPic};
    if(t==='비밀번호'&&m.d0!==undefined)return{steps:[{text:'②번 단서를 보면 두 숫자는 정해졌지만 자리가 모두 틀렸대요. 십의 자리 숫자는?',eq:'십의 자리 = □',ans:String(m.d0)},finalNumStep('일의 자리까지 합쳐 두 자리 비밀번호를 입력해요.','비밀번호 = □')],final:ans};
    if(t==='종이접기'&&m.layers!==undefined)return{steps:[{text:`색종이를 반으로 ${m.folds}번 접으면 모두 몇 겹이 될까요?`,eq:'겹 수 = □겹',ans:String(m.layers)},finalNumStep(`${m.layers}겹에 구멍을 ${m.holes}개 뚫었으니 모두 몇 개일까요?`,'구멍 = □개',m.ans)],final:ans,pic:hasPic};
    if(t==='순서정하기'&&m.first){
      const s1AskLast=(m.ask==='first');
      const s1Ans=s1AskLast?m.last:m.first;
      const s1Txt=s1AskLast?'세 단서를 한 줄로 이었을 때 가장 마지막에 도착한 친구는 누구일까요?':'세 단서를 한 줄로 이었을 때 가장 먼저(1등) 도착한 친구는 누구일까요?';
      const s1Eq=s1AskLast?'마지막: □':'1등: □';
      return{steps:[{text:s1Txt,eq:s1Eq,ans:s1Ans,choice:mkCh(s1Ans,[m.first,m.mid,m.last,...wr])},finalChoiceStep('줄을 세운 결과에서 문제가 묻는 친구를 골라 봐요.')],final:ans};
    }

    // 안전 폴백 (모든 IQ 문항 커버)
    return{steps:[finalChoiceStep('문제를 천천히 다시 읽고 알맞은 답을 골라 봐요.')],final:ans,pic:hasPic};
  }catch(e){return null;}
}

// 계산 오류를 찾는 문제에서 정답으로 지정된 식만 먼저 보여 주면 재판별이 불가능하다.
// 실제 보기 순서대로 두 식을 계산하고 전체 보기를 다시 비교한다(원래 정답·보기 보존).
function stepCheckExpressions(q){
  if(!q||q.en||q.ko||q.iq||!['19h','20d','21b','21n','22h','23c','25e','25q','26o','27h','28c','28i'].includes(q.sk)||!q.ch||!/틀린 식/.test(q.q))return null;
  // 숫자, 실제 연산 기호, 등호만 읽는다. 분수는 나눗셈의 한 피연산자다.
  const atom='(?:[0-9]+(?:,[0-9]{3})*(?:\\.[0-9]+)?(?:\\/[0-9]+)?)';
  const num=t=>{const [a,b]=t.replace(/,/g,'').split('/');return +a/(b==null?1:+b);};
  function read(line){
    const pair=String(line).split('=');if(pair.length!==2)return null;
    const lhs=pair[0].trim(),rhs=pair[1].trim(),tokens=lhs.match(new RegExp(atom+'|[+−×÷-]','g'));
    if(!tokens||tokens.length<3||tokens.join('')!==lhs.replace(/\s+/g,''))return null;
    const rem=rhs.match(/^([0-9,]+)\s*…\s*([0-9,]+)$/);
    if(rem&&tokens.length===3&&tokens[1]==='÷'){
      const a=num(tokens[0]),b=num(tokens[2]);if(!b)return null;
      return {lhs,value:Math.floor(a/b),qrem:true,valid:num(rem[1])===Math.floor(a/b)&&num(rem[2])===a%b};
    }
    if(!new RegExp('^'+atom+'$').test(rhs))return null;
    let terms=[],t=num(tokens[0]);for(let j=1;j<tokens.length;j+=2){const o=tokens[j],v=num(tokens[j+1]||'');if(o==='×')t*=v;else if(o==='÷')t/=v;else{terms.push(t);t=(o==='+'?1:-1)*v;}}
    let exact=terms.reduce((a,b)=>a+b,t);if(!isFinite(exact)||exact<0)return null;
    return {lhs,value:exact,valid:Math.abs(exact-num(rhs))<1e-8};
  }
  const rows=q.ch.map(read);if(rows.some(r=>!r)||rows.filter(r=>!r.valid).length!==1||rows[q.ch.indexOf(q.a)]?.valid!==false)return null;
  const steps=[];for(let i=0;i<Math.min(2,rows.length);i++){
    const r=rows[i],v=String(+r.value.toFixed(6));
    // 분수 계산에서 소수 답안을 요구하지 않는다.
    const f=r.lhs.match(/^(\d+)\/(\d+)\s*([+−÷])\s*(\d+)(?:\/(\d+))?$/);
    if(f){
      const [a,b,c,d]=[+f[1],+f[2],+f[4],+(f[5]||1)],op=f[3];
      const den=op==='÷'?b*c:b===d?b:b*d,nom=Math.round(r.value*den);
      if(den>0&&nom>=0&&Math.abs(nom/den-r.value)<1e-9){steps.push({text:'보기 '+(i+1)+'에서 분모를 확인하고 분자를 계산해요.',eq:r.lhs+' = □/'+den,ans:String(nom)});continue;}
    }
    if(Math.abs(Number(v)-r.value)<1e-9&&/^\d+(?:\.\d{1,3})?$/.test(v))steps.push({text:'보기 '+(i+1)+'의 = 왼쪽을 계산해요. 맞는지 틀린지는 나중에 정해요.',eq:r.lhs+(r.qrem?'의 자연수 몫은 □':' = □'),ans:v});
  }
  if(!steps.length)return null;
  steps.push({text:'각 식의 왼쪽을 계산해 오른쪽과 비교해요. 두 값이 서로 다른 식은 어느 것인가요?',eq:'계산이 틀린 식은 □',ans:q.a,choice:q.ch.slice()});
  return {steps,final:q.a};
}
function stepSol(q){
  const checks=q?.topId?null:stepCheckExpressions(q);if(checks)return checks;
  if(q?.g6?.length&&wbKind(q)==='math')return G3Math.solve({...q,g3:q.g6});
  if(q?.g5?.length&&wbKind(q)==='math')return G3Math.solve({...q,g3:q.g5});
  if(q?.g4?.length&&wbKind(q)==='math'){
    const g4=q.sk==='4y223'?q.g4.map(s=>s&&!s.pick&&typeof s.text==='string'?{...s,text:s.text.replace(/(\d+월)→(\d+월)/g,'$1에서 $2 사이')}:s):q.g4;
    return G3Math.solve({...q,g3:g4});
  }
  if(q&&q.g3?.length&&wbKind(q)==='math')return G3Math.solve(q);
  if(q&&Array.isArray(q.g2)&&q.g2.length&&wbKind(q)==='math')return G2Math.solve(q);
  const result=stepSolBase(q);
  if(result&&q.pic&&!result.pic&&!(result.model&&q.m)&&typeof SKM!=='undefined'&&/^[23456]-[12]$/.test(SKM[q.sk]?.s||'')){
    result.model=false;
    result.pic=true;
  }
  return result;
}
function stepSolBase(q){
  try{
    if(q&&Array.isArray(q.g1)&&q.g1.length&&wbKind(q)==='math')return G1Math.solve(q);
    var r=stepSolIQ(q); if(r) return r;
    var r=stepSolKo(q); if(r) return r;
    var r=stepSolEn(q); if(r) return r;
    var r=stepSolDeep(q); if(r) return r;
    var r=stepSolEn(q); if(r) return r;
    var r=stepSolG1D(q); if(r) return r;
    var r=stepSolG1S2(q); if(r) return r;
    var r=stepSolG2D(q); if(r) return r;
    var r=stepSolG2S2(q); if(r) return r;
    var r=stepSolG3D(q); if(r) return r;
    var r=stepSolG3S2(q); if(r) return r;
    var r=stepSolG4D(q); if(r) return r;
    var r=stepSolG5D(q); if(r) return r;
    var r=stepSolG6D(q); if(r) return r;
    var r=stepSolG6A1(q); if(r) return r;
    var r=stepSolG6A2(q); if(r) return r;
    var r=stepSolG6B(q); if(r) return r;
    var r=stepSolG6C(q); if(r) return r;
    var r=stepSolG6AC(q); if(r) return r;
    var r=stepSolG5A1(q); if(r) return r;
    var r=stepSolG5A2(q); if(r) return r;
    var r=stepSolG5A3(q); if(r) return r;
  var r=stepSolG5BC(q); if(r) return r;
    var r=stepSolG4A(q); if(r) return r;
    var r=stepSolG4B(q); if(r) return r;
    var r=stepSolG4C1(q); if(r) return r;
    var r=stepSolG4C2(q); if(r) return r;
    var r=stepSolG4AC(q); if(r) return r;
    var r=stepSolG3(q); if(r) return r;
    var r=stepSolG1C(q); if(r) return r;
    var r=stepSolG1A(q); if(r) return r;
    var r=stepSolG1B(q); if(r) return r;
    var r=stepSolG2A(q); if(r) return r;
    var r=stepSolG2B(q); if(r) return r;
    var r=stepSolG2C(q); if(r) return r;
    if(!q||wbKind(q)!=='math')return null;
    const sk=q.sk;if(!sk)return null;
    const ansS=String(q.a).replace(/,/g,'').replace(/[^\d-]/g,'');const ansN=ansS===''?NaN:+ansS;if(!isFinite(ansN))return null;
    const txt=stripTags(String(q.q||''));
    const eTxt=stripTags(String(q.e||''));
    const nums=(txt.match(/\d+/g)||[]).map(Number);
    const stp=(text,eq,ans)=>({text,eq,ans:String(ans)});
    const stpCh=(text,eq)=>({text,eq,ans:String(q.a),choice:(q.ch||[]).map(String)}); // 풀이 창에는 보기가 안 보여요. 보기를 봐야 정해지는 답은 숫자판 대신 보기에서 골라요.
    const eq1=()=>{const m=txt.match(/(\d+)\s*([+−])\s*(\d+)\s*=\s*\?/);return m?{a:+m[1],op:m[2],b:+m[3]}:null;};
    let steps=null,vert=null,model=false,pic=false,final=null;
const twoDig=(a,b,op)=>{
  const o1=a%10,o2=b%10,t1=Math.floor(a/10),t2=Math.floor(b/10);
  if(op==='+'){
    const s1=o1+o2;
    if(s1<10){
      return {steps:[
        stp('일의 자리부터 더해요.',o1+' + '+o2+' = □',s1),
        stp('십의 자리끼리 더해요.',t1+' + '+t2+' = □',t1+t2),
        stp('이제 답을 써 봐요.',a+' + '+b+' = □',a+b)],vert:{a,b,op}};
    }
    return {steps:[
      stp('일의 자리부터 더해요.',o1+' + '+o2+' = □',s1),
      stp('일의 자리 합이 10 이상이라서, 10을 십의 자리로 받아올려요.',t1+' + '+t2+' + □ = '+(t1+t2+1),1),
      stp('이제 답을 써 봐요.',a+' + '+b+' = □',a+b)],vert:null};
  }
  if(o1>=o2){
    return {steps:[
      stp('일의 자리부터 빼요.',o1+' − '+o2+' = □',o1-o2),
      stp('십의 자리끼리 빼요.',t1+' − '+t2+' = □',t1-t2),
      stp('이제 답을 써 봐요.',a+' − '+b+' = □',a-b)],vert:{a,b,op}};
  }
  return {steps:[
    stp('일의 자리 '+o1+'에서 '+J(o2,'을를')+' 뺄 수 없어요. 십의 자리에서 10을 받아내려요.',(o1+10)+' − '+o2+' = □',o1+10-o2),
    stp('십의 자리 '+J(t1,'은는')+' 10을 빌려줘서 '+J(t1-1,'이가')+' 됐어요.',(t1-1)+' − '+t2+' = □',(t1-1)-t2),
    stp('이제 답을 써 봐요.',a+' − '+b+' = □',a-b)],vert:null};
};
// 자리값: n의 which 자리 숫자·값
const placeVal=(n,which)=>{
  const dig={천:Math.floor(n/1000)%10,백:Math.floor(n/100)%10,십:Math.floor(n/10)%10,일:n%10}[which];
  const unit={천:1000,백:100,십:10,일:1}[which];
  return {dig,val:dig*unit,unit};
};
// 크기 비교: 먼저 달라지는 자리 (3·4자리 공용)
const cmpPlace=(a,b,big)=>{
  const sa=String(a),sb=String(b),names=['천','백','십','일'],off=4-sa.length;
  for(let i=0;i<sa.length;i++){
    const da=+sa[i],db=+sb[i];
    if(da!==db){
      const place=names[off+i],win=big?Math.max(da,db):Math.min(da,db);
      return {place,da,db,win};
    }
  }
  return null;
};
// 자릿값 단계 (3a·4a 공용): 일의 자리면 1단계, 아니면 2단계
const placeSteps=(n,which)=>{
  const p=placeVal(n,which);if(!p.dig)return null;
  if(which==='일')return {steps:[stp(n+'의 일의 자리 숫자를 찾아봐요.','일의 자리 숫자는 □',p.dig)],final:p.val};
  return {steps:[
    stp(n+'의 '+which+'의 자리 숫자를 찾아봐요.',which+'의 자리 숫자는 □',p.dig),
    stp(which+'의 자리 숫자 '+J(p.dig,'은는')+' '+p.unit+'이 '+p.dig+'개라는 뜻이에요.',p.unit+'이 □개면 '+p.val+(hasJong(String(p.val))?'이에요.':'예요.'),p.dig)],final:p.val};
};

const threeDig=(a,b,op)=>{
  const o1=a%10,o2=b%10,t1=Math.floor(a/10)%10,t2=Math.floor(b/10)%10,h1=Math.floor(a/100),h2=Math.floor(b/100);
  if(op==='+'){
    const s1=o1+o2,c1=s1>=10?1:0,s2=t1+t2+c1,c2=s2>=10?1:0,s3=h1+h2+c2;
    return {steps:[
      stp('일의 자리부터 더해요.',o1+' + '+o2+' = □',s1),
      stp(c1?'일의 자리에서 받아올린 1을 더해요.':'십의 자리끼리 더해요.',c1?(t1+' + '+t2+' + 1 = □'):(t1+' + '+t2+' = □'),s2),
      stp(c2?'십의 자리에서 받아올린 1을 더해요.':'백의 자리끼리 더해요.',c2?(h1+' + '+h2+' + 1 = □'):(h1+' + '+h2+' = □'),s3),
      stp('이제 답을 써 봐요.',a+' + '+b+' = □',a+b)],vert:(c1||c2)?null:{a,b,op}};
  }
  let d1=o1-o2;const b1=d1<0?1:0;if(b1)d1+=10;
  const t1a=t1-b1;let d2=t1a-t2;const b2=d2<0?1:0;if(b2)d2+=10;
  const h1a=h1-b2,d3=h1a-h2;
  return {steps:[
    stp(b1?('일의 자리 '+o1+'에서 '+J(o2,'을를')+' 뺄 수 없어요. 십의 자리에서 10을 받아내려요.'):'일의 자리부터 빼요.',b1?((o1+10)+' − '+o2+' = □'):(o1+' − '+o2+' = □'),d1),
    stp(b2?('십의 자리 '+t1a+'에서 '+J(t2,'을를')+' 뺄 수 없어요. 백의 자리에서 10을 받아내려요.'):(b1?('십의 자리 '+J(t1,'은는')+' 10을 빌려줘서 '+J(t1-1,'이가')+' 됐어요. 이제 빼요.'):'십의 자리끼리 빼요.'),b2?((t1a+10)+' − '+t2+' = □'):(t1a+' − '+t2+' = □'),d2),
    stp(b2?('백의 자리 '+J(h1,'은는')+' 10을 빌려줘서 '+J(h1-1,'이가')+' 됐어요.'):'백의 자리끼리 빼요.',b2?((h1-1)+' − '+h2+' = □'):(h1+' − '+h2+' = □'),d3),
    stp('이제 답을 써 봐요.',a+' − '+b+' = □',a-b)],vert:(b1||b2)?null:{a,b,op}};
};
const mul2x1=(a,b)=>{
  const o=a%10,t=Math.floor(a/10)*10,p1=o*b,p2=t*b,p=a*b;
  return {steps:[
    stp('일의 자리 '+J(o,'와과')+' '+J(b,'을를')+' 먼저 곱해보세요.',o+' × '+b+' = □',p1),
    stp('십의 자리 '+J(t,'와과')+' '+J(b,'을를')+' 곱해보세요.',t+' × '+b+' = □',p2),
    stp('두 곱을 더해보세요.',p1+' + '+p2+' = □',p)],vert:{kind:'mul',a,b,op:'×',parts:[p1,p2],final:p}};
};
const mul3x1=(a,b)=>{
  const o=a%10,t=Math.floor(a/10)%10*10,h=Math.floor(a/100)*100,p1=o*b,p2=t*b,p3=h*b,p=a*b;
  return {steps:[
    stp('일의 자리 '+J(o,'와과')+' '+J(b,'을를')+' 먼저 곱해보세요.',o+' × '+b+' = □',p1),
    stp('십의 자리 '+J(t,'와과')+' '+J(b,'을를')+' 곱해보세요.',t+' × '+b+' = □',p2),
    stp('백의 자리 '+J(h,'와과')+' '+J(b,'을를')+' 곱해보세요.',h+' × '+b+' = □',p3),
    stp('세 곱을 모두 더해보세요.',p1+' + '+p2+' + '+p3+' = □',p)],vert:{kind:'mul',a,b,op:'×',parts:[p1,p2,p3],final:p}};
};
const mul2x2=(a,b)=>{
  const o=b%10,t=Math.floor(b/10)*10,p1=a*o,p2=a*t,p=a*b;
  return {steps:[
    stp('먼저 '+J(a,'와과')+' 일의 자리 '+J(o,'을를')+' 곱해요.',a+' × '+o+' = □',p1),
    stp('다음은 십의 자리 '+J(t,'와과')+' 곱해요. 0을 잊지 마세요!',a+' × '+t+' = □',p2),
    stp('두 곱을 더해보세요.',p1+' + '+p2+' = □',p)],vert:{kind:'mul',a,b,op:'×',parts:[p1,p2],final:p}};
};
const concatNum=(...parts)=>{const s=parts.map(String).join('');return s===''?NaN:+s;};
const jongOf=x=>{const t=String(x);const m=t.match(/(\d+)\/\d+$/);const k=m?m[1]:t;return hasJong(k);};
const ieyo=x=>jongOf(x)?'이에요':'예요';
const nikka=x=>jongOf(x)?'이니까':'니까';

const BIG_UNITS={'만':1e4,'십만':1e5,'백만':1e6,'천만':1e7,'억':1e8};
const placeStepsBig=(n,which)=>{
  const unit=BIG_UNITS[which];if(!unit)return null;
  const dig=Math.floor(n/unit)%10;if(!dig)return null;
  const val=dig*unit;
  return {steps:[
    stp(nf(n)+'의 '+which+'의 자리 숫자를 찾아봐요.',which+'의 자리 숫자는 □',dig),
    stp(which+'의 자리 숫자 '+J(dig,'은는')+' '+nf(unit)+'이 '+dig+'개라는 뜻이에요.',nf(unit)+'이 □개면 '+nf(val)+ieyo(val),dig)],final:val};
};
const PLACE_NAMES=['억','천만','백만','십만','만','천','백','십','일'];
const PLACE_UNITS=[1e8,1e7,1e6,1e5,1e4,1e3,1e2,1e1,1];
// 자리 숫자 단계 (7b·7i·7j·7e/7s·27d): n의 각 자리 숫자를 높은 자리부터 하나씩
// minPlace를 주면 그 자리까지만 (예: '백'이면 십·일은 생략)
const digSteps=(n,intro,minPlace)=>{
  const clean=intro.replace(/\s*답의 자리 숫자를 하나씩 써 봐요\.?/,'').trim()||intro;
  return [stp(clean,'답은 □',n)];
};
// 소수 문자열 → 100분의 1 단위 정수 ("4.56"→456, "4.5"→450, "5"→500)
const dec100=str=>{
  const m=String(str).split('.');const w=+m[0]||0;const f=(m[1]||'').padEnd(2,'0').slice(0,2);
  return w*100+ +f;
};
// 100분의 1 단위 정수의 자리 숫자들 (끝자리 0인 자리는 생략)
// 답이 10 이상이면 십의 자리 단계가 앞에 붙음 (8e·28m 합이 10을 넘을 수 있음)
const decDigits=v100=>{
  const tens=Math.floor(v100/1000),ones=Math.floor(v100/100)%10,t=Math.floor(v100/10)%10,h=v100%10;
  const ds=[];
  if(tens!==0)ds.push(['답의 십의 자리 숫자는 □',tens]);
  ds.push(['답의 일의 자리 숫자는 □',ones]);
  if(v100%100!==0){ds.push(['소수 첫째 자리 숫자는 □',t]);if(h!==0)ds.push(['소수 둘째 자리 숫자는 □',h]);}
  return ds;
};
const fmtDec100=v100=>String(+(v100/100).toFixed(2));
const decDigSteps=(v100,intro)=>{
  const clean=intro.replace(/\s*(?:이제 )?답의 자리 숫자를 하나씩 써 봐요\.?/,'').trim()||'소수점을 맞추어 답을 써 봐요.';
  return [stp(clean,'답은 □',fmtDec100(v100))];
};
const decFinal=v100=>+(v100/100).toFixed(2);
const decDigSteps1000=(v1000,intro)=>{
  const clean=intro.replace(/\s*(?:이제 )?답의 자리 숫자를 하나씩 써 봐요\.?/,'').trim()||'소수점을 맞추어 답을 써 봐요.';
  return [stp(clean,'답은 □',String(+(v1000/1000).toFixed(3)))];
};
const decFinal1000=v1000=>+(v1000/1000).toFixed(3);
// 분수 답 꼬리 단계 (8a·28e 공용): 분자 s까지 구한 뒤의 단계들
const fracTail=(s,d)=>{
  if(s===d)return {steps:[stp('분모와 분자가 같으면 1이에요.','답은 □',1)],final:1};
  if(s<d)return {steps:[stp('분모는 그대로예요.','분모는 □',d)],final:concatNum(s,d)};
  const W=Math.floor(s/d),r=s%d;
  if(r===0)return {steps:[stp(J(s,'을를')+' '+d+'로 나누면 나머지가 없어요.','답은 □',W)],final:W};
  return {steps:[
    stp('분자 '+J(s,'을를')+' 분모로 나누면 몫이 나와요.',s+' ÷ '+d+'의 몫은 □',W),
    stp('나머지를 구해요.',s+' − '+d+' × '+W+' = □',r),
    stp('분모는 그대로예요.','분모는 □',d)],final:concatNum(W,r,d)};
};
// (두·세 자리)×(두 자리) — mul2x2의 5자리 답 대응판 (7e·7s)
// b가 10의 배수면 7n식(×10 붙이기), 부분곱 p2>9999면 null, 곱>9999면 자리 숫자 단계
const mul2x2x=(a,b)=>{
  const o=b%10,t=Math.floor(b/10)*10,p1=a*o,p2=a*t,p=a*b;
  if(o===0){
    const k=b/10,pk=a*k;
    const first=stp(b+'은 '+k+'×10이에요. 먼저 '+J(a,'와과')+' '+J(k,'을를')+' 곱해요.',a+' × '+k+' = □',pk);
    return {steps:[first,stp('×10을 해야 하니까 0을 하나 더 붙여요.',pk+' × 10 = □',p)],vert:null};
  }
  if(p2>9999)return null;
  const base=[
    stp('먼저 '+J(a,'와과')+' 일의 자리 '+J(o,'을를')+' 곱해요.',a+' × '+o+' = □',p1),
    stp('다음은 십의 자리 '+J(t,'와과')+' 곱해요. 0을 잊지 마세요!',a+' × '+t+' = □',p2)];
  const vert={kind:'mul',a,b,op:'×',parts:[p1,p2],final:p};
  return {steps:base.concat([stp('두 곱을 더해보세요.',p1+' + '+p2+' = □',p)]),vert};
};
// 나눗셈 몫·나머지 (7f·7o·7p 공용): e에서 "d×q=dq"와 "n−dq=r이 남아요"를 파싱
const divSteps=()=>{
  const m1=eTxt.match(/(\d+)\s*×\s*(\d+)\s*=\s*(\d+)/);if(!m1)return null;
  const d=+m1[1],q=+m1[2],dq=+m1[3];
  const m2=eTxt.match(/(\d+)\s*−\s*(\d+)\s*=\s*(\d+)[이가]/);
  if(m2){
    const n=+m2[1],r=+m2[3];
    return {steps:[
      stp('몇을 곱하면 '+J(n,'을를')+' 넘지 않으면서 가장 가까울까요?',d+' × □ = '+dq,q),
      stp('남은 수를 구해요.',n+' − '+dq+' = □',r)],final:concatNum(q,r)};
  }
  return {steps:[stp('몇을 곱하면 딱 맞을까요?',d+' × □ = '+dq,q)],final:q};
};
const KN_MAP={'삼':3,'사':4,'오':5,'육':6,'칠':7,'팔':8,'구':9};
const POLY_MAP={'정삼각형':3,'정사각형':4,'정오각형':5,'정육각형':6,'정팔각형':8};

const DEC_PLACE_N=['일의 자리','십의 자리','백의 자리','천의 자리'];
const decDigStepsAny=(ansStr,intro)=>{
  const cleanStr=String(ansStr).replace(/,/g,'');
  if(!/^\d+(?:\.\d+)?$/.test(cleanStr))return null;
  const clean=intro.replace(/\s*(?:답의|원주의)?\s*자리 숫자를 하나씩 써 봐요\.?/,'').trim()||intro;
  return [stp(clean,'답은 □',cleanStr)];
};
const decFinalAny=ansStr=>{const m=String(ansStr).replace(/,/g,'').match(/^(\d+(?:\.\d+)?)$/);return m?parseFloat(m[1]):NaN;};
// 약분된 분수 꼬리 단계 (23l·23m·15q 공용): n/d를 약분한 최종 형태까지
const fracRedSteps=(n,d)=>{
  const g=gcd(n,d),n2=n/g,d2=d/g;const steps=[];
  if(g>1)steps.push(stp('약분해요. 분자와 분모를 '+J(g,'이로')+' 나눠요.','약분하면 분자는 □',n2));
  if(n2<d2){steps.push(stp(g>1?'약분한 분모를 써 봐요.':'분모는 그대로예요.','분모는 □',d2));return {steps,final:concatNum(n2,d2)};}
  const W=Math.floor(n2/d2),r=n2%d2;
  if(r===0){steps.push(stp('분모로 나누어떨어지면 자연수가 돼요.','답은 □',W));return {steps,final:W};}
  steps.push(stp('분자 '+J(n2,'을를')+' 분모로 나누면 몫이 나와요.',n2+' ÷ '+d2+'의 몫은 □',W),
    stp('나머지를 구해요.',n2+' − '+d2+' × '+W+' = □',r),
    stp('분모는 그대로예요.','분모는 □',d2));
  return {steps,final:concatNum(W,r,d2)};
};

const fmtN=(x,d=2)=>{let s=(Math.round(x*Math.pow(10,d))/Math.pow(10,d)).toFixed(d);return s.includes('.')?s.replace(/0+$/,'').replace(/\.$/,''):s;};
const fracDivSteps=(a,b,c,d,t0)=>{
  const num=a*d,den=b*c;
  const st=[stp(t0||'나누는 분수를 뒤집어 곱해요.',a+' × '+d+' = □',num),stp('분모끼리 곱해요.',b+' × '+c+' = □',den)];
  const g=gcd(num,den);
  if(g===1&&num<den)return{steps:st,final:concatNum(num,den)};
  const tail=fracRedSteps(num,den);
  return{steps:st.concat(tail.steps),final:tail.final};
};
const sumSteps=(ns,intro)=>{
  const steps=[];let s=ns[0];
  for(let i=1;i<ns.length;i++){steps.push(stp(i===1?intro:'다음 수를 더해요.',s+' + '+ns[i]+' = □',s+ns[i]));s+=ns[i];}
  return steps;
};

    if(sk==='1a'){steps=[stp('●를 하나씩 짚으며 세어 봐요.','●는 모두 □개',ansN)];model=true;final=ansN;}
    else if(sk==='1b'){const m=txt.match(/(\d+)보다 1 (큰|작은) 수/);if(!m)return null;const n=+m[1],up=m[2]==='큰';
      steps=[stp(up?n+'보다 1 큰 수는 '+n+'에 1을 더한 수예요.':n+'보다 1 작은 수는 '+n+'에서 1을 뺀 수예요.',up?n+' + 1 = □':n+' − 1 = □',up?n+1:n-1)];final=up?n+1:n-1;}
    else if(sk==='1c'){if(nums.length<2)return null;const t=nums[0],x=nums[1];
      steps=[stp(t+'개 중 '+x+'개를 덜어 내면 몇 개가 남아요?',t+' − '+x+' = □',t-x)];model=true;final=t-x;}
    else if(sk==='1d'){const e=eq1();if(!e||e.op!=='+')return null;
      steps=[stp('그림의 ●를 모두 세어 봐요.',e.a+' + '+e.b+' = □',e.a+e.b)];model=true;final=e.a+e.b;}
    else if(sk==='1e'){const e=eq1();if(!e||e.op!=='−')return null;
      steps=[stp(e.a+'개에서 '+e.b+'개를 빼면 몇 개가 남아요?',e.a+' − '+e.b+' = □',e.a-e.b)];model=true;final=e.a-e.b;}
    else if(sk==='1f'){const m=txt.match(/묶음 (\d+)개와 낱개 (\d+)개/);
      if(m){const tt=+m[1],o=+m[2];
        steps=[stp('10개씩 묶음 '+tt+'개는 10이 '+tt+'개예요.','10개씩 '+tt+'묶음은 □개',tt*10),
               stp('거기에 낱개 '+o+'개를 더해요.',(tt*10)+' + '+o+' = □',tt*10+o)];final=tt*10+o;}
      else{const m2=txt.match(/묶음 (\d+)개는\?/);if(!m2)return null;const tt=+m2[1];
        steps=[stp('10개씩 묶음 '+tt+'개는 10이 '+tt+'개예요.','10개씩 '+tt+'묶음은 □개',tt*10)];final=tt*10;}
      model=true;}
    else if(sk==='1h'||sk==='1m'||sk==='2j'||sk==='2q'||sk==='3g'||sk==='4g'||sk==='4n'||sk==='20n'){const r=stepSeq(q);if(!r)return null;steps=r.steps;final=r.final;}
    else if(sk==='1i'){if(nums.length<2)return null;const x=nums[0],y=nums[1];
      steps=[stp('모두 몇 개일까요? '+x+'개와 '+y+'개를 합해 봐요.',x+' + '+y+' = □',x+y)];model=true;final=x+y;}
    else if(sk==='1j'){if(nums.length<2)return null;const x=nums[0],y=nums[1];
      steps=[stp(x+'개에서 '+y+'개를 주면 몇 개가 남아요?',x+' − '+y+' = □',x-y)];model=true;final=x-y;}
    else if(sk==='1k'){if(nums.length<2)return null;const x=nums[0],t=nums[1];
      steps=[stp(t+'에서 '+J(x,'을를')+' 빼면 □가 나와요.',t+' − '+x+' = □',t-x)];model=true;final=t-x;}
    else if(sk==='1l'){const e=eq1();if(!e)return null;const v=e.op==='+'?e.a+e.b:e.a-e.b;
      steps=[stp(e.a===e.b&&e.op==='−'?'같은 수를 빼면 아무것도 남지 않아요.':'0을 더하거나 빼면 그대로예요.',e.a+' '+e.op+' '+e.b+' = □',v)];final=v;}
    else if(sk==='2b'){const e=eq1();if(!e)return null;const n=e.a,k=e.b,op=e.op,o=n%10,v=op==='+'?n+k:n-k,ov=op==='+'?o+k:o-k;
      steps=[stp('낱개끼리만 계산해요.',o+' '+op+' '+k+' = □',ov),
             stp('10개씩 묶음의 수는 그대로예요. 답을 써 봐요.',n+' '+op+' '+k+' = □',v)];final=v;}
    else if(sk==='2d'){const m=txt.match(/(\d+) \+ □ = 10/);if(!m)return null;const x=+m[1];
      steps=[stp('10이 되려면 몇이 더 필요할까요?','10 − '+x+' = □',10-x)];model=true;final=10-x;}
    else if(sk==='2e'){if(nums.length<3)return null;let pi=-1,pj=-1;
      for(let i=0;i<3;i++)for(let j=i+1;j<3;j++)if(nums[i]+nums[j]===10){pi=i;pj=j;}
      if(pi<0)return null;const z=nums[3-pi-pj];
      steps=[stp(J(nums[pi],'와과')+' '+J(nums[pj],'을를')+' 먼저 더해서 다음 수를 더할 준비를 해요.',nums[pi]+' + '+nums[pj]+' = □',10),
             stp('10에 남은 수를 더해요.','10 + '+z+' = □',10+z)];model=true;final=10+z;}
    else if(sk==='2f'||sk==='2s'){const e=sk==='2f'?eq1():null;let x,y;
      if(sk==='2f'){if(!e||e.op!=='+')return null;x=e.a;y=e.b;}else{if(nums.length<2)return null;x=nums[0];y=nums[1];}
      const k=10-x,r=y-k;if(k<1||k>9||r<1)return null;
      steps=[stp(x+'에 몇을 더하면 10이 될까요?',x+' + □ = 10',k),
             stp('10을 만들고 남은 수를 찾아요.',y+' = '+k+' + □',r),
             stp('10에 남은 수를 더해요.','10 + '+r+' = □',x+y)];model=true;final=x+y;}
    else if(sk==='2g'||sk==='2t'){const e=sk==='2g'?eq1():null;let x,y;
      if(sk==='2g'){if(!e||e.op!=='−')return null;x=e.a;y=e.b;}else{if(nums.length<2)return null;x=nums[0];y=nums[1];}
      const k=x-10,r=y-k;if(k<1||k>9||r<1)return null;
      steps=[stp(x+'에서 몇을 빼면 10이 될까요?',x+' − □ = 10',k),
             stp('모두 '+y+'개를 빼야 해요. 더 빼야 할 수를 구해요.',y+' − '+k+' = □',r),
             stp('10에서 나머지를 빼요.','10 − '+r+' = □',x-y)];model=true;final=x-y;}
    else if(sk==='2h'){if(nums.length<2)return null;const n=nums[0],d=nums[1],t=Math.floor(n/10),o=n%10;
      if(d===t){steps=[stp(n+'의 앞 숫자 '+J(t,'은는')+' 10개씩 묶음의 수예요. 10개씩 '+t+'묶음은 얼마일까요?','10개씩 '+t+'묶음은 □개',t*10)];final=t*10;}
      else if(d===o){steps=[stp(n+'의 뒤 숫자 '+J(o,'은는')+' 낱개의 수예요. 낱개 '+o+'개는 얼마를 나타낼까요?','낱개 '+o+'개는 □개',o)];final=o;}
      else return null;model=true;}
    else if(sk==='2k'){const e=eq1();if(!e)return null;const x=e.a/10,y=e.b/10;
      if(e.a%10||e.b%10||!Number.isInteger(x)||!Number.isInteger(y))return null;
      const v=e.op==='+'?x+y:x-y;
      steps=[stp('10이 '+x+'개와 10이 '+y+'개예요.',x+' '+e.op+' '+y+' = □',v),
             stp('10이 '+v+'개는 얼마일까요?','□0',v)];final=v*10;}
    else if(sk==='2l'||sk==='2m'||sk==='2n'){let a,b,op;
      if(sk==='2n'){if(nums.length<2)return null;a=nums[0];b=nums[1];op=txt.indexOf('모두')>=0?'+':'−';}
      else{const e=eq1();if(!e)return null;a=e.a;b=e.b;op=e.op;if(sk==='2l'&&op!=='+')return null;if(sk==='2m'&&op!=='−')return null;}
      const o1=a%10,o2=b%10,t1=Math.floor(a/10),t2=Math.floor(b/10);
      const v1=op==='+'?o1+o2:o1-o2,v2=op==='+'?t1+t2:t1-t2,v=op==='+'?a+b:a-b;
      if(v1<0||v1>9||v2<0||v2>9)return null;
      steps=[stp(op==='+'?'낱개끼리 더해요.':'낱개끼리 빼요.',o1+' '+op+' '+o2+' = □',v1),
             stp(op==='+'?'10개씩 묶음끼리 더해요.':'10개씩 묶음끼리 빼요.',t1+' '+op+' '+t2+' = □',v2),
             stp('이제 답을 써 봐요.',a+' '+op+' '+b+' = □',v)];
      vert={a,b,op};final=v;}
    else if(sk==='2o'||sk==='3i'){const m=txt.match(/(\d+)\s*([+−])\s*(\d+)\s*([+−])\s*(\d+)\s*=\s*\?/);if(!m)return null;
      const x=+m[1],op1=m[2],y=+m[3],op2=m[4],z=+m[5];
      const v1=op1==='+'?x+y:x-y,v=op2==='+'?v1+z:v1-z;
      steps=[stp('앞의 두 수부터 계산해요.',x+' '+op1+' '+y+' = □',v1),
             stp('그 답에 남은 수를 계산해요.',v1+' '+op2+' '+z+' = □',v)];final=v;}
    else if(sk==='2p'||sk==='18e'){let m=txt.match(/(\d+) \+ □ = (\d+)에서/);
      if(m){const x=+m[1],s=+m[2];steps=[stp(s+'에서 '+J(x,'을를')+' 빼면 □가 나와요.',s+' − '+x+' = □',s-x)];final=s-x;}
      else{m=txt.match(/(\d+) − □ = (\d+)에서/);if(!m)return null;const s=+m[1],x=+m[2];
        steps=[stp(s+'에서 '+J(x,'을를')+' 빼면 □가 나와요.',s+' − '+x+' = □',s-x)];final=s-x;}
      model=true;}
    else if(sk==='17b'){if(nums.length<2)return null;const x=nums[0];
      steps=[stp(x+'보다 1 크고, '+(x+2)+'보다 1 작은 수예요.',x+' + 1 = □',x+1)];final=x+1;}
    else if(sk==='17g'){if(nums.length<2)return null;const x=nums[0],y=nums[1];
      steps=[stp('몇 개 더 많은지(적은지) 알려면 빼요.',x+' − '+y+' = □',x-y)];model=true;final=x-y;}
    else if(sk==='17j'){if(txt.indexOf('모으면')>=0){if(nums.length<2)return null;const o=nums[1];
        steps=[stp('10에 몇을 더하면 얼마일까요?','10 + '+o+' = □',10+o)];model=true;final=10+o;}
      else{if(nums.length<2)return null;const n=nums[0];
        steps=[stp(J(n,'은는')+' 10과 몇으로 가를 수 있을까요?',n+' − 10 = □',n-10)];model=true;final=n-10;}}
    else if(sk==='18b'){const m=txt.match(/(\d+)보다 (1|10) (큰|작은) 수/);if(!m)return null;
      const n=+m[1],d=+m[2],up=m[3]==='큰',v=up?n+d:n-d;
      steps=[stp(up?n+'보다 '+d+' 큰 수는 '+J(d,'을를')+' 더한 수예요.':n+'보다 '+d+' 작은 수는 '+J(d,'을를')+' 뺀 수예요.',n+' '+(up?'+':'−')+' '+d+' = □',v)];final=v;}
    else if(sk==='18g'){if(txt.indexOf('먼저 더하면')>=0){const m=txt.match(/(\d+)[와과] (\d+)[을를] 먼저 더하면 10이에요\. 10에 남은 (\d+)[을를] 더하면/);if(!m)return null;const x=+m[1],k=+m[2],r=+m[3];
        steps=[stp(J(x,'와과')+' '+J(k,'을를')+' 먼저 더하면 10이에요. 10에 남은 '+J(r,'을를')+' 더해요.','10 + '+r+' = □',x+k+r)];model=true;final=x+k+r;}
      else{const m1=txt.match(/(\d+) \+ (\d+)[을를] 10을 만들어/),m2=txt.match(/(\d+)[를을] (\d+)[와과] □로 가르면/);if(!m1||!m2)return null;const x=+m1[1],y=+m1[2],k=+m2[2];if(+m2[1]!==y)return null;const r=y-k;if(r<1)return null;
        steps=[stp(J(y,'을를')+' '+J(k,'와과')+' □로 가르면 '+x+'에 '+J(k,'을를')+' 더해 10을 만들 수 있어요.',k+' + □ = '+y,r)];model=true;final=r;}}
    else if(sk==='18i'){if(txt.indexOf('괄호 안의 값은')>=0||txt.indexOf('10에서 먼저')>=0){const m=txt.match(/(\d+) − (\d+)/);if(!m)return null;
        const x=+m[1],y=+m[2],k=x-10;
        steps=[stp(J(x,'은는')+' 10과 '+k+(hasJong(String(k))?'이에요.':'예요.')+' 10에서 '+J(y,'을를')+' 빼요.','10 − '+y+' = □',10-y)];model=true;final=10-y;}
      else{const m=txt.match(/(\d+)[를을] (\d+)[와과] □로 가르면/);if(!m)return null;const y=+m[1],k=+m[2],r=y-k;if(r<1)return null;
        steps=[stp(J(y,'을를')+' '+J(k,'와과')+' □로 가르면 '+(k+10)+'에서 '+J(k,'을를')+' 먼저 빼 10을 만들 수 있어요.',k+' + □ = '+y,r)];model=true;final=r;}}
else if(sk==='3a'){const m=txt.match(/(\d+)에서 (백|십|일)의 자리 숫자가 나타내는 값은\?/);if(!m)return null;const r=placeSteps(+m[1],m[2]);if(!r)return null;steps=r.steps;model=true;final=r.final;}
else if(sk==='4a'){const m=txt.match(/(\d+)에서 (천|백|십)의 자리 숫자가 나타내는 값은\?/);if(!m)return null;const r=placeSteps(+m[1],m[2]);if(!r)return null;steps=r.steps;model=true;final=r.final;}
else if(sk==='3b'||sk==='3c'){const e=eq1();if(!e)return null;const r=twoDig(e.a,e.b,e.op);steps=r.steps;vert=r.vert;model=true;final=e.op==='+'?e.a+e.b:e.a-e.b;}
else if(sk==='3d'){const m=txt.match(/(\d+)씩 (\d+)묶음은 모두 몇 개\?/);if(!m)return null;const e=+m[1],g=+m[2];
  steps=[stp(e+'씩 '+g+'묶음은 '+J(e,'을를')+' '+g+'번 더한 것과 같아요.',Array.from({length:g},()=>e).join(' + ')+' = □',e*g)];model=true;final=e*g;}
else if(sk==='3e'){const m=eTxt.match(/100이 (\d+)개, 10이 (\d+)개, 1이 (\d+)개/);if(!m)return null;const h=+m[1],t=+m[2],o=+m[3],n=h*100+t*10+o;
  steps=[stp('100이 몇 개인지 세어 봐요.','100 × '+h+' = □',h*100),
         stp('10이 몇 개인지 세어 봐요.','10 × '+t+' = □',t*10),
         stp('모두 더해요.',(h*100)+' + '+(t*10)+' + '+o+' = □',n)];model=true;final=n;}
else if(sk==='3f'||sk==='4f'){const m=txt.match(/(\d+)[와과] (\d+) 중 더 (큰|작은) 수/);if(!m)return null;
  const a=+m[1],b=+m[2],big=m[3]==='큰',c=cmpPlace(a,b,big);if(!c)return null;
  steps=[stp(c.place+'의 자리부터 비교해요. '+c.place+'의 자리 '+J(c.da,'와과')+' '+c.db+' 중 더 '+(big?'큰':'작은')+' 쪽이 더 '+(big?'큰':'작은')+' 수예요.',J(c.da,'와과')+' '+c.db+' 중 더 '+(big?'큰':'작은')+' 수는 □',c.win)];final=ansN;}
else if(sk==='3g'||sk==='4g'||sk==='4n'||sk==='20n'){const r=stepSeq(q);if(!r)return null;steps=r.steps;final=r.final;}
else if(sk==='3h'){const m=txt.match(/백의 자리 숫자가 (\d+), 십의 자리 숫자가 (\d+), 일의 자리 숫자가 (\d+)인 수/);if(!m)return null;const h=+m[1],t=+m[2],o=+m[3],n=h*100+t*10+o;
  steps=[stp('백의 자리 '+J(h,'은는')+' 100이 몇 개라는 뜻일까요?','100 × '+h+' = □',h*100),
         stp('십의 자리 '+J(t,'은는')+' 10이 몇 개라는 뜻일까요?','10 × '+t+' = □',t*10),
         stp('일의 자리 '+J(o,'은는')+' '+o+(hasJong(String(o))?'이에요.':'예요.')+' 모두 더해요.',(h*100)+' + '+(t*10)+' + '+o+' = □',n)];model=true;final=n;}
else if(sk==='3j'){let m=txt.match(/□ \+ (\d+) = (\d+)에서/);
  if(m){const b=+m[1],s=+m[2];steps=[stp('전체에서 아는 수를 빼면 □가 나와요.',s+' − '+b+' = □',s-b)];final=s-b;}
  else if(m=txt.match(/(\d+) − □ = (\d+)에서/)){const a=+m[1],r=+m[2];steps=[stp('처음 수에서 남은 수를 빼면 □가 나와요.',a+' − '+r+' = □',a-r)];final=a-r;}
  else if(m=txt.match(/□ − (\d+) = (\d+)에서/)){const b=+m[1],x=+m[2];steps=[stp('남은 수에 뺀 수를 더하면 처음 수예요.',x+' + '+b+' = □',x+b)];final=x+b;}
  else return null;}
else if(sk==='3k'||sk==='19g'){if(nums.length<2)return null;const a=nums[0],b=nums[1],op=txt.indexOf('모두')>=0?'+':'−';const r=twoDig(a,b,op);steps=r.steps;vert=r.vert;final=op==='+'?a+b:a-b;}
else if(sk==='3l'){const m=txt.match(/(\d+) \+ (\d+) = (\d+)이?면 (\d+) − (\d+) = □에서/);if(!m)return null;const a=+m[1],b=+m[2],s=+m[3],s2=+m[4],b2=+m[5];if(s2!==s||(b2!==b&&b2!==a))return null;const ans=b2===b?a:b;
  steps=[stp('덧셈과 뺄셈은 서로 거꾸로예요. '+s+' − '+J(b2,'을를')+' 구하려면 '+b2+'에 무엇을 더해야 '+s+(hasJong(String(s))?'이':'가')+' 되는지 생각해 봐요.',s+' − '+b2+' = □',ans)];final=ans;}
else if(sk==='3m'){const m=txt.match(/(\d+) m (\d+) cm = □ cm에서/);if(!m)return null;const mm=+m[1],cm=+m[2];
  steps=[stp('1 m는 100 cm예요. '+mm+' m는 몇 cm일까요?','100 × '+mm+' = □',mm*100),
         stp('거기에 '+cm+' cm를 더해요.',(mm*100)+' + '+cm+' = □',mm*100+cm)];final=mm*100+cm;}
else if(sk==='3p'){let m=txt.match(/(\d+)의 (\d+)배는\?/);
  if(m){const a=+m[1],k=+m[2];steps=[stp(a+'의 '+k+'배는 '+a+'씩 '+k+'번 더한 거예요.',a+' × '+k+' = □',a*k)];final=a*k;}
  else if(m=txt.match(/(\d+)의 □배가 (\d+)일 때 □는\?/)){const a=+m[1],p=+m[2];if(p%a!==0)return null;steps=[stp(J(a,'을를')+' 몇 번 더하면 '+J(p,'이가')+' 될까요?',a+' × □ = '+p,p/a)];final=p/a;}
  else return null;}
else if(sk==='3q'||sk==='4j'){const m=txt.match(/(\d+)개씩 (\d+)(봉지|상자|접시|바구니)/);if(!m)return null;const e=+m[1],g=+m[2];
  steps=[stp(e+'씩 '+g+'묶음은 '+J(e,'을를')+' '+g+'번 더한 거예요.',e+' × '+g+' = □',e*g)];model=true;final=e*g;}
else if(/^4b[2-9]$/.test(sk)){const m=txt.match(/(\d+) × (\d+) = \?/);if(!m)return null;const t=+m[1],k=+m[2];
  if(k===1){steps=[stp(J(t,'을를')+' 1번 더하면 얼마일까요?',t+' × 1 = □',t)];}
  else{steps=[stp('먼저 '+t+' × '+J(k-1,'을를')+' 구해요.',t+' × '+(k-1)+' = □',t*(k-1)),
             stp('거기에 '+J(t,'을를')+' 한 번 더 더해요.',(t*(k-1))+' + '+t+' = □',t*k)];}
  model=!!q.m;final=t*k;}
else if(sk==='4c'){let m=txt.match(/1 × (\d+) = \?/);
  if(m){const k=+m[1];steps=[stp('1을 '+k+'번 더하면 얼마일까요?','1 × '+k+' = □',k)];final=k;}
  else if(m=txt.match(/(\d+) × 0 = \?/)){const k=+m[1];steps=[stp(J(k,'을를')+' 0번 더하면 몇 개가 될까요?',k+' × 0 = □',0)];final=0;}
  else return null;}
else if(sk==='4e'){const m=txt.match(/(\d+)시간 (\d+)분은 몇 분일까요\?/);if(!m)return null;const h=+m[1],mn=+m[2];
  steps=[stp('1시간은 60분이에요. '+h+'시간은 몇 분일까요?','60 × '+h+' = □',60*h),
         stp('거기에 '+mn+'분을 더해요.',(60*h)+' + '+mn+' = □',60*h+mn)];final=60*h+mn;}
else if(sk==='4h'){const m=txt.match(/1000이 (\d+)개, 100이 (\d+)개, 10이 (\d+)개, 1이 (\d+)개인 수/);if(!m)return null;const th=+m[1],h=+m[2],t=+m[3],o=+m[4],n=th*1000+h*100+t*10+o;
  steps=[stp('1000이 '+th+'개면 얼마일까요?','1000 × '+th+' = □',th*1000),
         stp('100이 '+h+'개면 얼마일까요?','100 × '+h+' = □',h*100),
         stp('10이 '+t+'개면 '+(t*10)+', 1이 '+o+'개면 '+o+(hasJong(String(o))?'이에요.':'예요.')+' 모두 더해요.',(th*1000)+' + '+(h*100)+' + '+(t*10)+' + '+o+' = □',n)];final=n;}
else if(sk==='4i'){const m=txt.match(/(\d+) × □ = (\d+)에서/);if(!m)return null;const a=+m[1],p=+m[2];if(p%a!==0)return null;const b=p/a;if(b<2||b>9)return null;
  const list=Array.from({length:b},(_,i)=>a*(i+1)).join(', ');
  steps=[stp(a+'씩 뛰어 세어요: '+list+' → '+a+'에 몇을 곱하면 '+J(p,'이가')+' 될까요?',a+' × □ = '+p,b)];final=b;}
else if(sk==='4m'){let m=txt.match(/(\d+)주일은 며칠일까요\?/);
  if(m){const k=+m[1];steps=[stp('1주일은 7일이에요.','7 × '+k+' = □',7*k)];final=7*k;}
  else if(m=txt.match(/(\d+)일은 모두 몇 시간일까요\?/)){const k=+m[1];steps=[stp('하루는 24시간이에요.','24 × '+k+' = □',24*k)];final=24*k;}
  else return null;}
else if(sk==='13i'){const m=eTxt.match(/(삼각형|사각형|오각형|육각형)은 변과 꼭짓점이 각각 (\d+)개씩/);if(!m)return null;const nm=m[1],n=+m[2],isV=txt.indexOf('꼭짓점')>=0;
  steps=[stp('이 도형은 '+nm+'이에요. '+nm+'의 '+(isV?'꼭짓점':'변')+'을 하나씩 세어 봐요.',nm+'의 '+(isV?'꼭짓점은':'변은')+' □개',n)];pic=true;final=n;}
else if(sk==='13j'){const m=eTxt.match(/변이 (\d+)개인 도형을 찾아 세면 (\d+)개/);if(!m)return null;const sd=+m[1],cnt=+m[2];
  const qm=txt.match(/(\S+)은 모두 몇 개일까요\?/);if(!qm)return null;const nm=qm[1];
  steps=[stp('변이 '+sd+'개인 도형을 찾아 세어 봐요.',J(nm,'은는')+' 모두 □개',cnt)];pic=true;final=cnt;}
else if(sk==='13k'){const m=eTxt.match(/다른 쪽 끝이 (\d+)에 있으니까 (\d+) cm/);if(!m)return null;const L=+m[2];
  steps=[stp('막대의 한쪽 끝이 눈금 0에 있어요. 다른 쪽 끝의 눈금을 읽어 봐요.','막대의 길이는 □ cm',L)];pic=true;final=L;}
else if(sk==='13l'){const m=eTxt.match(/눈금 (\d+)에서 (\d+)까지이?니까 (\d+) − (\d+) = (\d+)/);if(!m)return null;const a=+m[1],b=+m[2],L=+m[5];if(b-a!==L)return null;
  steps=[stp('막대의 시작 눈금을 읽어 봐요.','시작 눈금은 □',a),
         stp('끝 눈금에서 시작 눈금을 빼요.',b+' − '+a+' = □',L)];pic=true;final=L;}
else if(sk==='13m'){const m=eTxt.match(/가는 (\d+) cm, 나는 (\d+) cm예요. (\d+) − (\d+) = (\d+)/);if(!m)return null;const l1=+m[1],l2=+m[2],d=+m[5];if(l1-l2!==d)return null;
  steps=[stp('막대 가의 길이를 읽어 봐요.','가는 □ cm',l1),
         stp('막대 나의 길이를 읽어 봐요.','나는 □ cm',l2),
         stp('얼마나 더 긴지 빼 봐요.',l1+' − '+l2+' = □',d)];pic=true;final=d;}
else if(sk==='13n'){const qm=txt.match(/(\S+) 도형은 모두 몇 개일까요\?/);if(!qm)return null;const col=qm[1];
  const m=eTxt.match(/(\S+) 도형만 골라서 세면 (\d+)개/);if(!m)return null;const cnt=+m[2];
  steps=[stp(col+' 도형만 골라서 세어 봐요.',col+' 도형은 모두 □개',cnt)];pic=true;final=cnt;}
else if(sk==='13o'){const qm=txt.match(/^(.*?)는 모두 몇 개일까요\?/);if(!qm)return null;const subj=qm[1];
  const m=eTxt.match(/색깔과 모양이 모두 맞는 것만 세면 (\d+)개/);if(!m)return null;const cnt=+m[1];
  steps=[stp('색깔과 모양이 모두 맞는 것만 골라서 세어 봐요.',J(subj,'은는')+' 모두 □개',cnt)];pic=true;final=cnt;}
else if(sk==='13q'){const m=eTxt.match(/표에서 (\S+) 칸을 찾아.*?(\d+)명이에요/);if(!m)return null;const nm=m[1],cnt=+m[2];
  steps=[stp('표에서 '+nm+' 칸을 찾아 그 아래 수를 읽어 봐요.',J(nm,'을를')+' 좋아하는 학생은 □명',cnt)];pic=true;final=cnt;}
else if(sk==='13r'){const m=eTxt.match(/(\d+) \+ (\d+) \+ (\d+) \+ (\d+) = (\d+)/);if(!m)return null;const v1=+m[1],v2=+m[2],v3=+m[3],v4=+m[4],sum=+m[5];
  if(v1+v2+v3+v4!==sum)return null;
  steps=[stp('첫 두 수를 더해요.',v1+' + '+v2+' = □',v1+v2),
         stp('거기에 세 번째 수를 더해요.',(v1+v2)+' + '+v3+' = □',v1+v2+v3),
         stp('마지막 수를 더해요.',(v1+v2+v3)+' + '+v4+' = □',sum)];pic=true;final=sum;}
else if(sk==='13s'){const m=eTxt.match(/(\S+) 위의 ○를 세어 보면 (\d+)개이?니까 (\d+)명/);if(!m)return null;const nm=m[1],cnt=+m[3];
  steps=[stp(nm+' 위에 있는 ○를 하나씩 세어 봐요.',J(nm,'을를')+' 좋아하는 학생은 □명',cnt)];pic=true;final=cnt;}
else if(sk==='19a'){const m=txt.match(/숫자 카드 ([\d, ]+)[을를] 한 번씩 써서 만들 수 있는 가장 (큰|작은) 세 자리 수/);if(!m)return null;
  const ds=m[1].split(',').map(s=>+s.trim()).sort((x,y)=>x-y);if(ds.length!==3)return null;const ord=m[2]==='큰'?[...ds].reverse():ds;
  steps=[stp((m[2]==='큰'?'큰 수부터':'작은 수부터')+' 백, 십, 일의 자리에 놓아요.','백의 자리는 □',ord[0]),
         stp((m[2]==='큰'?'다음으로 큰 수를':'다음으로 작은 수를')+' 십의 자리에 놓아요.','십의 자리는 □',ord[1]),
         stp('남은 수를 일의 자리에 놓아요.','일의 자리는 □',ord[2])];final=ord[0]*100+ord[1]*10+ord[2];}
else if(sk==='19b'){const m=txt.match(/(\d+)보다 (10|100) (큰|작은) 수/);if(!m)return null;const n=+m[1],d=+m[2],up=m[3]==='큰';
  const dig=d===10?Math.floor(n/10)%10:Math.floor(n/100)%10,pl=d===10?'십':'백';
  const carry=up?dig===9:dig===0;
  steps=[stp(carry?(pl+'의 자리 숫자가 '+(up?'9라서 1 커지면 윗자리로 받아올려져요.':'0이라서 1 작아지면 윗자리에서 10을 받아내려요.')):(pl+'의 자리 숫자만 1 '+(up?'커져요.':'작아져요.')),n+' '+(up?'+':'−')+' '+d+' = □',up?n+d:n-d)];final=up?n+d:n-d;}
else if(sk==='19c'){const m=txt.match(/(\d{2})□는 (\d{3})보다 (큰|작은) 수예요/);if(!m)return null;const pre=m[1],cmp=+m[2],dir=m[3],o=cmp%10;
  const ans=dir==='큰'?o+1:o-1;if(ans<0||ans>9)return null;
  steps=[stp(pre+'□가 '+cmp+'보다 '+(dir==='큰'?'크려면':'작으려면')+' 일의 자리 □가 '+o+'보다 '+(dir==='큰'?'커야':'작아야')+' 해요.',o+'보다 '+(dir==='큰'?'큰':'작은')+' 수 중 가장 '+(dir==='큰'?'작은':'큰')+' 수는 □',ans)];final=ans;}
else if(sk==='19d'){const m=txt.match(/(\S+)의 꼭짓점은 모두 몇 개일까요\?/);if(!m)return null;const nm=m[1],NM={삼각형:3,사각형:4,오각형:5,육각형:6},n=NM[nm];if(!n)return null;
  steps=[stp('변과 꼭짓점의 수는 항상 같아요. '+nm+'의 변은 '+n+'개예요.',nm+'의 꼭짓점은 □개',n)];final=n;}
else if(sk==='19e'){const m=txt.match(/(\d+)□ \+ (\d+) = (\d+)에서/);if(!m)return null;const t1=+m[1],b=+m[2],s=+m[3],tgt=s-b;if(Math.floor(tgt/10)!==t1||tgt<10)return null;const x=tgt%10;
  steps=[stp('합이 '+s+(hasJong(String(s))?'이니까 ':'니까 ')+'□가 들어 있는 수는 '+s+' − '+b+(hasJong(String(b))?'이에요.':'예요.'),s+' − '+b+' = □',tgt),
         stp(tgt+'의 일의 자리 숫자가 □예요.',tgt+'의 일의 자리는 □',x)];final=x;}
else if(sk==='19j'){const m=txt.match(/약 (\d+) cm예요. 한 뼘씩 (\d+)번/);if(!m)return null;const u=+m[1],k=+m[2];
  steps=[stp(u+' cm씩 '+k+'번이니까 '+J(u,'을를')+' '+k+'번 더해요.',u+' × '+k+' = □',u*k)];final=u*k;}
else if(sk==='19l'){const m=txt.match(/(\d+) × (\d+)[은는] (\d+)[을를] 몇 번 더한/);if(!m)return null;const a=+m[1],b=+m[2],a2=+m[3];if(a2!==a)return null;
  steps=[stp(a+' × '+J(b,'을를')+' 덧셈으로 바꾸면 '+J(a,'이가')+' 몇 번 나올까요?',J(a,'이가')+' □번 나왔어요',b)];final=b;}
else if(sk==='19m'){const m=txt.match(/(\d+) × (\d+) = (\d+) × □에서/);if(!m)return null;const a=+m[1],b=+m[2],b2=+m[3];if(b2!==b)return null;const p=a*b;
  steps=[stp(a+' × '+b+' = '+p+(hasJong(String(p))?'이에요.':'예요.')+' '+b2+' × □ = '+J(p,'이가')+' 되려면 □는 몇일까요?',b2+' × □ = '+p,a)];final=a;}
else if(sk==='20a'){const m=txt.match(/숫자 카드 ([\d, ]+)[을를] 한 번씩 써서 만들 수 있는 가장 (큰|작은) 네 자리 수/);if(!m)return null;
  const ds=m[1].split(',').map(s=>+s.trim()).sort((x,y)=>x-y);if(ds.length!==4)return null;const ord=m[2]==='큰'?[...ds].reverse():ds;
  steps=[stp((m[2]==='큰'?'큰 수부터':'작은 수부터')+' 천, 백, 십, 일의 자리에 놓아요.','천의 자리는 □',ord[0]),
         stp('다음 수를 백의 자리에 놓아요.','백의 자리는 □',ord[1]),
         stp('다음 수를 십의 자리에 놓아요.','십의 자리는 □',ord[2]),
         stp('남은 수를 일의 자리에 놓아요.','일의 자리는 □',ord[3])];final=ord[0]*1000+ord[1]*100+ord[2]*10+ord[3];}
else if(sk==='20b'){const m=txt.match(/(\d+)보다 (10|100|1000) (큰|작은) 수/);if(!m)return null;const n=+m[1],d=+m[2],up=m[3]==='큰';
  const place=d===10?'십':d===100?'백':'천';
  const dig=d===10?Math.floor(n/10)%10:d===100?Math.floor(n/100)%10:Math.floor(n/1000)%10;
  const carry=up?dig===9:dig===0;
  steps=[stp(carry?(place+'의 자리 숫자가 '+(up?'9라서 1 커지면 윗자리로 받아올려져요.':'0이라서 1 작아지면 윗자리에서 10을 받아내려요.')):(place+'의 자리 숫자만 1 '+(up?'커져요.':'작아져요.')),n+' '+(up?'+':'−')+' '+d+' = □',up?n+d:n-d)];final=up?n+d:n-d;}
else if(sk==='20c'){const m=txt.match(/(\d)□(\d{2})[은는] (\d{4})보다 (큰|작은) 수예요/);if(!m)return null;const first=m[1],last2=m[2],cmp=+m[3],dir=m[4],o=Math.floor(cmp/100)%10;
  const ans=dir==='큰'?o+1:o-1;if(ans<0||ans>9)return null;
  steps=[stp(J(first+'□'+last2,'이가')+' '+cmp+'보다 '+(dir==='큰'?'크려면':'작으려면')+' 백의 자리 □가 '+o+'보다 '+(dir==='큰'?'커야':'작아야')+' 해요.',o+'보다 '+(dir==='큰'?'큰':'작은')+' 수 중 가장 '+(dir==='큰'?'작은':'큰')+' 수는 □',ans)];final=ans;}
else if(sk==='20f'){const m=txt.match(/(\d+)개씩 (\d+)(접시|봉지|상자)와 낱개 (\d+)개/);if(!m)return null;const e=+m[1],g=+m[2],unit=m[3],r=+m[4];
  steps=[stp('한 '+unit+'에 '+e+'개씩 '+g+unit+'예요. 먼저 곱해요.',e+' × '+g+' = □',e*g),
         stp('낱개 '+r+'개를 더해요.',(e*g)+' + '+r+' = □',e*g+r)];model=!!q.m;final=e*g+r;}
else if(sk==='20i'){const m=txt.match(/(오전|오후) (\d+)시부터 (오전|오후) (\d+)시까지는 몇 시간일까요\?/);if(!m)return null;
  const ap1=m[1],s=+m[2],ap2=m[3],e2=+m[4];
  const s24=ap1==='오후'?s+12:s,e24=ap2==='오후'?e2+12:e2,d=e24-s24;if(d<=0||d!==ansN)return null;
  const fmt=h=>h<12?'오전 '+h+'시':h===12?'오후 12시':'오후 '+(h-12)+'시';
  const list=[];for(let h=s24;h<=e24;h++)list.push(fmt(h));
  steps=[stp('시계의 짧은바늘이 몇 칸 움직였는지 세어 봐요: '+list.join(' → '),'움직인 칸은 □칸',d)];final=d;}
else if(sk==='20k'){
  if(txt.indexOf('몇 명 더 많을까요')>=0){
    const m=txt.match(/^(바나나|사과|딸기|귤|포도|배)[은는] (바나나|사과|딸기|귤|포도|배)보다 몇 명 더 많을까요\?/);
    if(!m)return null;
    const em=eTxt.match(/(\d+) − (\d+) = (\d+)\(명\)/);
    if(!em)return null;
    const c1=+em[1],c2=+em[2];
    steps=[stp('표에서 두 과일의 학생 수를 보고 빼요.',c1+' − '+c2+' = □',c1-c2)];
    pic=true;final=c1-c2;
  } else {
    if(txt.indexOf('모두 몇 명')<0)return null;
    const m=eTxt.match(/(\d+) \+ (\d+) = (\d+)/);
    if(!m)return null;
    const v1=+m[1],v2=+m[2],sum=+m[3];
    if(v1+v2!==sum)return null;
    steps=[stp('표에서 두 과일을 좋아하는 학생 수를 찾아 더해요.',v1+' + '+v2+' = □',sum)];
    pic=true;final=sum;
  }
}
else if(sk==='20l'){const m=txt.match(/(\d+) × (\d+) = (\d+)일 때, (\d+) × (\d+) = □에서/);if(!m)return null;const a=+m[1],b=+m[2],v=+m[3],a2=+m[4],nb=+m[5];if(a2!==a||v!==a*b||Math.abs(nb-b)!==1)return null;const up=nb>b;
  steps=[stp('곱하는 수가 1 '+(up?'커지면':'작아지면')+' 곱은 '+a+'만큼 '+(up?'커져요.':'작아져요.'),v+' '+(up?'+':'−')+' '+a+' = □',up?v+a:v-a)];final=up?v+a:v-a;}
else if(sk==='5a'||sk==='5b'){
  const m=txt.match(/(\d+)\s*([+−])\s*(\d+)\s*=\s*\?/);if(!m)return null;
  const r=threeDig(+m[1],+m[3],m[2]);steps=r.steps;vert=r.vert;model=!!q.m;final=ansN;
}
else if(sk==='5c'){
  const m=txt.match(/(\d+)\s*÷\s*(\d+)\s*=\s*\?/);if(!m)return null;
  const n=+m[1],g=+m[2];if(n%g)return null;
  steps=[stp(J(n,'을를')+' '+g+'묶음으로 똑같이 나누면 한 묶음에 몇 개씩일까요?',g+' × □ = '+n,n/g)];
  model=!!q.m;final=ansN;
}
else if(sk==='5d'||sk==='5o'||sk==='6i'){
  const m=txt.match(/(\d+)\s*×\s*(\d+)\s*=\s*\?/);
  let a1,b1;
  if(m){a1=+m[1];b1=+m[2];}
  else{
    const nm=nums;
    if(sk==='5o'||sk==='6i'){if(nm.length<2)return null;a1=nm[0];b1=nm[1];}
    else return null;
  }
  if(String(a1).length!==2||String(b1).length!==1)return null;
  const r=mul2x1(a1,b1);steps=r.steps;vert=r.vert;model=!!q.m;final=ansN;
}
else if(sk==='5e'){
  const m=txt.match(/(\d+) (cm|km) (\d+) (mm|m) = □/);if(!m)return null;
  const c1=+m[1],uB=m[2],mm=+m[3],w=uB==='cm'?10:1000;
  steps=[stp('1 '+uB+'는 '+w+(uB==='cm'?' mm':' m')+'예요. '+c1+' '+uB+'는 몇 '+(uB==='cm'?'mm':'m')+'예요?',c1+' × '+w+' = □',c1*w),
    stp('남은 작은 단위도 더해요.',(c1*w)+' + '+mm+' = □',c1*w+mm)];
  model=!!q.m;final=ansN;
}
else if(sk==='5f'){
  const m=txt.match(/(\d+)분 (\d+)초는 몇 초일까요/);if(!m)return null;
  const mi=+m[1],s=+m[2];
  steps=[stp('1분은 60초예요. '+mi+'분은 몇 초예요?','60 × '+mi+' = □',mi*60),
    stp('남은 초도 더해요.',(mi*60)+' + '+s+' = □',mi*60+s)];
  model=!!q.m;final=ansN;
}
else if(sk==='5i'){
  const m=txt.match(/0\.1이 (\d+)개이면\?/);if(!m)return null;
  const n=+m[1],w=Math.floor(n/10),f=n%10;
  if(f===0){steps=[stp('0.1이 10개면 1이에요. '+n+'개는 몇이에요?',n+' ÷ 10 = □',w)];}
  else steps=[stp('0.1이 10개면 1이에요. 일의 자리 숫자는 몇이에요?','□.'+f,w),
    stp('소수 첫째 자리 숫자는 몇이에요?',w+'.□',f)];
  model=!!q.m;final=ansN;
}
else if(sk==='5j'){
  const nm=nums;if(nm.length<2)return null;
  const op=txt.includes('모두')?'+':'−';
  if(op==='−'&&nm[0]<nm[1])return null;
  const r=threeDig(nm[0],nm[1],op);steps=r.steps;vert=r.vert;model=!!q.m;final=ansN;
}
else if(sk==='5k'){
  const m1=txt.match(/□ \+ (\d+) = (\d+)에서 □는/);
  const m2=txt.match(/(\d+) − □ = (\d+)에서 □는/);
  if(m1){const b=+m1[1],c=+m1[2];steps=[stp('합에서 아는 수를 빼면 □가 돼요.',c+' − '+b+' = □',c-b)];}
  else if(m2){const a=+m2[1],c=+m2[2];steps=[stp('처음 수에서 남은 수를 빼면 □가 돼요.',a+' − '+c+' = □',a-c)];}
  else return null;
  model=!!q.m;final=ansN;
}
else if(sk==='5l'){
  const m=eTxt.match(/(\d+)\s*÷\s*(\d+)\s*=\s*(\d+)/);if(!m)return null;
  const p=+m[1],d=+m[2],r=+m[3];
  steps=[stp(d+'에 몇을 곱하면 '+J(p,'이가')+' 될까요?',d+' × □ = '+p,r)];
  model=!!q.m;final=ansN;
}
else if(sk==='5m'){
  const nm=nums;if(nm.length<2)return null;
  const t=nm[0],g=nm[1];
  const um=txt.match(/한 명이 몇 (\S+?)씩/);
  steps=[stp(g+'명이 똑같이 나누면 한 명이 몇 '+(um?um[1]:'개')+'씩 가질까요?',g+' × □ = '+t,t/g)];
  model=!!q.m;final=ansN;
}
else if(sk==='5n'){
  const m=eTxt.match(/(\d+)\s*×\s*(\d+)\s*=\s*(\d+)/);if(!m)return null;
  const a=+m[1],k=+m[2];
  steps=[stp('먼저 '+J(a,'와과')+' '+J(k,'을를')+' 곱해요.',a+' × '+k+' = □',a*k),
    stp('그 답의 10배를 구해요.',(a*k)+' × 10 = □',a*k*10)];
  model=!!q.m;final=ansN;
}
else if(sk==='5p'){
  const m=txt.match(/(\d+)(시간|분) (\d+)(분|초) ([+−]) (\d+)(시간|분) (\d+)(분|초) = \?/);if(!m)return null;
  const a1=+m[1],uB=m[2],a2=+m[3],uS=m[4],op=m[5],b1=+m[6],b2=+m[8];
  const base=60;let r1,r2;
  if(op==='+'){
    const s2=a2+b2;r2=s2%base;r1=a1+b1+Math.floor(s2/base);
    steps=[stp('작은 단위끼리 먼저 더해요.',a2+' + '+b2+' = □',s2),
      stp(s2>=base?(J('60'+uS,'은는')+' 1'+uB+ieyo(uB)+'. 큰 단위끼리 더하고 1을 더해요.'):'큰 단위끼리 더해요.',s2>=base?(a1+' + '+b1+' + 1 = □'):(a1+' + '+b1+' = □'),r1)];
  }else{
    if(a2>=b2){r2=a2-b2;r1=a1-b1;
      steps=[stp('작은 단위끼리 빼요.',a2+' − '+b2+' = □',r2),stp('큰 단위끼리 빼요.',a1+' − '+b1+' = □',r1)];
    }else{r2=a2+base-b2;r1=a1-1-b1;
      steps=[stp('작은 단위가 모자라서 1'+J(uB,'을를')+' '+J('60'+uS,'이로')+' 바꿔요.',(a2+base)+' − '+b2+' = □',r2),
        stp('1'+J(uB,'을를')+' 빌려줬으니까 큰 단위는 '+(a1-1)+ieyo(a1-1)+'.',(a1-1)+' − '+b1+' = □',r1)];
    }
  }
  final=r1>0&&r2>0?concatNum(r1,r2):(r1>0?r1:r2);
  model=!!q.m;
}
else if(sk==='5q'){
  const m=txt.match(/(\d+)\.(\d+)(?:와|과) (\d+)\.(\d+) 중 더 (큰|작은) 수는/);if(!m)return null;
  const a1=+m[1],a2=+m[2],b1=+m[3],b2=+m[4],dir=m[5];
  const av=a1*10+a2,bv=b1*10+b2;
  const wv=dir==='큰'?Math.max(av,bv):Math.min(av,bv);
  const w=Math.floor(wv/10),f=wv%10;
  steps=[stp('더 '+dir+' 수는 '+w+'.'+f+ieyo(w+'.'+f)+'. 소수 첫째 자리는 몇이에요?',w+'.□',f)];
  model=!!q.m;final=ansN;
}
else if(sk==='5r'){
  if(txt.includes('를 분수로 나타내면'))return null;
  const m=txt.match(/(\d+)\/10[을를] 소수로 나타내면/);if(!m)return null;
  const k=+m[1];
  steps=[stp('1/10은 0.1이에요. '+J(k+'/10','은는')+' 0.1이 몇 개예요?',J(k+'/10','은는')+' 0.1이 □개',k)];
  model=!!q.m;final=ansN;
}
else if(sk==='6a'){
  const m=txt.match(/(\d+)\s*×\s*(\d+)\s*=\s*\?/);if(!m)return null;
  const a1=+m[1],b1=+m[2];if(String(a1).length!==3||String(b1).length!==1)return null;
  const r=mul3x1(a1,b1);steps=r.steps;vert=r.vert;model=!!q.m;final=ansN;
}
else if(sk==='6b'){
  const m=txt.match(/(\d+)\s*×\s*(\d+)\s*=\s*\?/);if(!m)return null;
  const a1=+m[1],b1=+m[2];if(String(a1).length!==2||String(b1).length!==2)return null;
  const r=mul2x2(a1,b1);steps=r.steps;vert=r.vert;model=!!q.m;final=ansN;
}
else if(sk==='6c'){
  const m=txt.match(/(\d+) ÷ (\d+)의 몫과 나머지는/);if(!m)return null;
  const n=+m[1],b=+m[2],q0=Math.floor(n/b),r=n-b*q0;
  steps=[stp(n+' 안에 '+J(b,'이가')+' 몇 번 들어갈까요?',b+' × □ = '+(b*q0),q0),
    stp('남은 수를 구해요.',n+' − '+(b*q0)+' = □',r)];
  final=concatNum(q0,r);model=!!q.m;
}
else if(sk==='6d'){
  const m=txt.match(/(\d+)\s*÷\s*(\d+)\s*=\s*\?/);if(!m)return null;
  const n=+m[1],b=+m[2];if(n%b)return null;
  steps=[stp(n+' 안에 '+J(b,'이가')+' 몇 번 들어갈까요?',b+' × □ = '+n,n/b)];
  model=!!q.m;final=ansN;
}
else if(sk==='6g'){
  const m=txt.match(/(\d+)의 (\d+)\/(\d+)[은는] 얼마일까요/);if(!m)return null;
  const T=+m[1],n=+m[2],d=+m[3];
  if(T%d)return null;
  const e=T/d;
  steps=[stp(J(T,'을를')+' 똑같이 '+d+'묶음으로 나누면 한 묶음에 몇 개예요?',T+' ÷ '+d+' = □',e),
    stp('그중 '+n+'묶음은 몇 개예요?',e+' × '+n+' = □',e*n)];
  model=!!q.m;final=ansN;
}
else if(sk==='6h'){
  const m=txt.match(/(\d+) (L|kg) (\d+) (mL|g) = □/);if(!m)return null;
  const k=+m[1],L=m[2],mm=+m[3],s=m[4];
  steps=[stp('1 '+L+(L==='L'?'는':'은')+' 1000 '+s+(s==='mL'?'예요':'이에요')+'. '+k+' '+L+(L==='L'?'는':'은')+' 몇 '+s+(s==='mL'?'예요':'이에요')+'?',k+' × 1000 = □',k*1000),
    stp('남은 '+s+'도 더해요.',(k*1000)+' + '+mm+' = □',k*1000+mm)];
  model=!!q.m;final=ansN;
}
else if(sk==='6j'){
  const m=eTxt.match(/(\d+)\s*×\s*(\d+)\s*=\s*(\d+)/);if(!m)return null;
  const a=+m[1],b=+m[2],mult=ansN/(a*b);
  if(mult!==10&&mult!==100)return null;
  steps=[stp('먼저 '+J(a,'와과')+' '+J(b,'을를')+' 곱해요.',a+' × '+b+' = □',a*b),
    stp('그 답의 '+mult+'배를 구해요.',(a*b)+' × '+mult+' = □',a*b*mult)];
  model=!!q.m;final=ansN;
}
else if(sk==='6k'){
  const m=txt.match(/□ ÷ (\d+) = (\d+) … (\d+)에서 □는/);if(!m)return null;
  const d=+m[1],q0=+m[2],r=+m[3],n=d*q0+r;
  steps=[stp('나누는 수와 몫을 곱해요.',d+' × '+q0+' = □',d*q0),
    stp('거기에 나머지를 더해요.',(d*q0)+' + '+r+' = □',n)];
  model=!!q.m;final=ansN;
}
else if(sk==='6l'){
  const m=eTxt.match(/(\d+) ÷ (\d+) = (\d+) … (\d+)/);if(!m)return null;
  const n=+m[1],d=+m[2],q0=+m[3],r=+m[4];
  steps=[stp(n+' 안에 '+J(d,'이가')+' 몇 번 들어갈까요?',d+' × □ = '+(d*q0),q0),
    stp('남은 수를 구해요.',n+' − '+(d*q0)+' = □',r)];
  final=txt.includes('남을까요')?r:q0;model=!!q.m;
}
else if(sk==='6n'){
  const m=txt.match(/(\d+) (L|kg) (\d+) (mL|g) ([+−]) (\d+) (L|kg) (\d+) (mL|g) = \?/);if(!m)return null;
  const a1=+m[1],uB=m[2],a2=+m[3],op=m[5],b1=+m[6],b2=+m[8];
  const base=1000;let r1,r2;
  if(op==='+'){
    const s2=a2+b2;r2=s2%base;r1=a1+b1+Math.floor(s2/base);
    steps=[stp('작은 단위끼리 먼저 더해요.',a2+' + '+b2+' = □',s2),
      stp(s2>=base?(J('1000 '+m[4],'은는')+' 1 '+uB+(uB==='kg'?'이에요':'예요')+'. 큰 단위끼리 더하고 1을 더해요.'):'큰 단위끼리 더해요.',s2>=base?(a1+' + '+b1+' + 1 = □'):(a1+' + '+b1+' = □'),r1)];
  }else{
    if(a2>=b2){r2=a2-b2;r1=a1-b1;
      steps=[stp('작은 단위끼리 빼요.',a2+' − '+b2+' = □',r2),stp('큰 단위끼리 빼요.',a1+' − '+b1+' = □',r1)];
    }else{r2=a2+base-b2;r1=a1-1-b1;
      steps=[stp('작은 단위가 모자라서 1 '+J(uB,'을를')+' '+J('1000 '+m[4],'이로')+' 바꿔요.',(a2+base)+' − '+b2+' = □',r2),
        stp('1 '+J(uB,'을를')+' 빌려줬으니까 큰 단위는 '+(a1-1)+ieyo(a1-1)+'.',(a1-1)+' − '+b1+' = □',r1)];
    }
  }
  final=r1>0&&r2>0?concatNum(r1,r2):(r1>0?r1:r2);
  model=!!q.m;
}
else if(sk==='6o'){
  if(!eTxt)return null;
  if(eTxt.includes('지름은 반지름의 2배')){const v=ansN/2;if(v%1)return null;steps=[stp('지름은 반지름의 2배예요.',v+' × 2 = □',v*2)];}
  else if(eTxt.includes('반지름은 지름의 반')){const v=ansN*2;steps=[stp('반지름은 지름의 절반이에요.',v+' ÷ 2 = □',v/2)];}
  else return null;
  model=!!q.m;final=ansN;
}
else if(sk==='13x'){
  let n=null;
  if(eTxt.includes('하나도 없어요'))n=0;
  else{const m=eTxt.match(/직각이 (\d+)개 있어요/);if(m)n=+m[1];}
  if(n===null)return null;
  steps=[stp('삼각자의 직각 부분을 대어 봐요. 직각은 몇 개예요?','직각은 □개',n)];
  pic=true;final=n;
}
else if(sk==='14b'){
  if(txt.includes('반지름은')){
    const m=eTxt.match(/지름이 (\d+) cm이면 반지름은 그 반인 (\d+) cm예요/);if(!m)return null;
    const d=+m[1],r=+m[2];
    steps=[stp('지름의 절반이 반지름이에요.',d+' ÷ 2 = □',r)];
    pic=true;final=r;
  }else if(txt.includes('지름은')){
    const m=eTxt.match(/반지름이 (\d+) cm이면 지름은 그 두 배인 (\d+) cm예요/);if(!m)return null;
    const r=+m[1],d=+m[2];
    steps=[stp('지름은 반지름의 2배예요.',r+' × 2 = □',d)];
    pic=true;final=d;
  }else return null;
}
else if(sk==='14c'){
  const m=eTxt.match(/가로 (\d+) cm에 원 (\d+)개의 지름이 꼭 맞아요\. 지름은 (\d+) ÷ (\d+) = (\d+)\(cm\)이고, 반지름은 그 반인 (\d+) cm예요/);if(!m)return null;
  const L=+m[1],n=+m[2],d=+m[5],r=+m[6];
  steps=[stp('가로에 원 '+n+'개의 지름이 꼭 맞아요. 지름은 몇 cm예요?',L+' ÷ '+n+' = □',d),
    stp('반지름은 지름의 절반이에요.',d+' ÷ 2 = □',r)];
  pic=true;final=r;
}
else if(sk==='14d'){
  const m=eTxt.match(/큰 그림 (\d+)개는 ([\d,]+)(\S+), 작은 그림 (\d+)개는 ([\d,]+)\S+(?:이에요|예요)\. 모두 ([\d,]+)/);if(!m)return null;
  const nb=+m[1],bigVal=+m[2].replace(/,/g,''),u=m[3],ns=+m[4],smallVal=+m[5].replace(/,/g,''),v=+m[6].replace(/,/g,'');
  steps=[];
  if(nb>0){const bu=bigVal/nb;if(bu%1)return null;steps.push(stp('큰 그림 '+nb+'개는 몇 '+u+ieyo(u)+'?',nb+' × '+bu+' = □',bigVal));}
  if(ns>0){const su=smallVal/ns;if(su%1)return null;steps.push(stp('작은 그림 '+ns+'개는 몇 '+u+ieyo(u)+'?',ns+' × '+su+' = □',smallVal));}
  steps.push(stp('모두 몇 '+u+ieyo(u)+'?',bigVal+' + '+smallVal+' = □',v));
  pic=true;final=v;
}
else if(sk==='14f'){
  if(eTxt.includes('합을 구하는 덧셈')){
    const m=eTxt.match(/(.+?) ([\d,]+)(\S+), (.+?) ([\d,]+)\S+이니까 합을 구하는 덧셈이에요\. ([\d,]+) \+ ([\d,]+) = ([\d,]+)/);if(!m)return null;
    const nA=m[1],v1=+m[2].replace(/,/g,''),u=m[3],nB=m[4],v2=+m[5].replace(/,/g,''),sum=+m[8].replace(/,/g,'');
    steps=[stp(nA+'의 수를 읽어 봐요.',nA+'의 수는 □ '+u,v1),
      stp(nB+'의 수를 읽어 봐요.',nB+'의 수는 □ '+u,v2),
      stp('합하면 몇 '+u+ieyo(u)+'?',v1+' + '+v2+' = □',sum)];
    pic=true;final=sum;
  }else if(eTxt.includes('큰 값에서 작은 값을 빼요')){
    const m=eTxt.match(/그림의 수를 읽어 큰 값에서 작은 값을 빼요\(차\)\. ([\d,]+) − ([\d,]+) = ([\d,]+)/);if(!m)return null;
    const hi=+m[1].replace(/,/g,''),lo=+m[2].replace(/,/g,''),d=+m[3].replace(/,/g,'');
    const nm=txt.match(/^(.+?)[은는] (.+?)보다/);if(!nm)return null;
    const um=txt.match(/몇 (\S+) 더 많을까요/);if(!um)return null;
    const nH=nm[1],nL=nm[2],u=um[1];
    steps=[stp(nH+'의 수를 읽어 봐요.',nH+'의 수는 □ '+u,hi),
      stp(nL+'의 수를 읽어 봐요.',nL+'의 수는 □ '+u,lo),
      stp('큰 값에서 작은 값을 빼요.',hi+' − '+lo+' = □',d)];
    pic=true;final=d;
  }else return null;
}
else if(sk==='21a'){
  const m=eTxt.match(/(\d+) ([+−]) (\d+) = (\d+)(?:이에요|예요)/);if(!m)return null;
  const pm=eTxt.match(/빈칸은 (\S+)의 자리이고 (\d+)(?:이에요|예요)/);if(!pm)return null;
  const a=+m[1],op=m[2],b=+m[3],r=+m[4],place=pm[1],digit=+pm[2];
  const r3=threeDig(a,b,op);
  steps=[r3.steps[0],r3.steps[1],r3.steps[2],
    stp('빈칸은 '+place+'의 자리예요. '+r+'에서 '+place+'의 자리 숫자는?',r+'에서 '+place+'의 자리 숫자는 □',digit)];
  pic=true;final=digit;
}
else if(sk==='21c'){
  const m=eTxt.match(/가장 큰 수는 큰 숫자부터 백·십·일의 자리에 놓은 (\d+), 가장 작은 수는 (\d+)\. (\d+) ([+−]) (\d+) = (\d+)/);if(!m)return null;
  const bg=+m[1],sm=+m[2],op=m[4],ans=+m[6];
  steps=[stp('가장 큰 수는 큰 숫자부터 백, 십, 일의 자리에 놓아요.','가장 큰 수는 □',bg),
    stp('가장 작은 수는 작은 숫자부터 백, 십, 일의 자리에 놓아요.','가장 작은 수는 □',sm),
    stp('두 수의 '+(op==='+'?'합을':'차를')+' 구해요.',bg+' '+op+' '+sm+' = □',ans)];
  model=!!q.m;final=ans;
}
else if(sk==='21d'){
  const m1=txt.match(/어떤 수에 (\d+)[을를] 더했더니 (\d+)[이가] 되었어요/);
  const m2=txt.match(/어떤 수에서 (\d+)[을를] 뺐더니 (\d+)[이가] 되었어요/);
  const m3=txt.match(/(\d+)에서 어떤 수를 뺐더니 (\d+)[이가] 되었어요/);
  if(m1){const b=+m1[1],s=+m1[2];steps=[stp('거꾸로 생각해요. 더한 수를 빼면 돼요.',s+' − '+b+' = □',s-b)];}
  else if(m2){const b=+m2[1],dd=+m2[2];steps=[stp('거꾸로 생각해요. 뺀 수를 더하면 돼요.',dd+' + '+b+' = □',dd+b)];}
  else if(m3){const A=+m3[1],dd=+m3[2];steps=[stp('처음 수에서 남은 수를 빼면 돼요.',A+' − '+dd+' = □',A-dd)];}
  else return null;
  model=!!q.m;final=ansN;
}
else if(sk==='21g'){
  if(txt.includes('정사각형')){
    const m=eTxt.match(/한 변이 (\d+) cm이니까 빨간색 변도 (\d+) cm예요/);if(!m)return null;
    steps=[stp('정사각형은 네 변의 길이가 모두 같아요.','빨간색 변은 □ cm',+m[1])];
    pic=true;final=+m[1];
  }else if(txt.includes('직사각형')){
    const m=eTxt.match(/빨간색 변의 맞은편 변이 (\d+) cm이니까 빨간색 변도 (\d+) cm예요/);if(!m)return null;
    steps=[stp('직사각형은 마주 보는 두 변의 길이가 같아요.','빨간색 변은 □ cm',+m[1])];
    pic=true;final=+m[1];
  }else return null;
}
else if(sk==='21h'){
  const m=eTxt.match(/(\d+) ÷ (\d+) = (\d+)\./);if(!m)return null;
  const N=+m[1],k=+m[2],q0=+m[3];
  steps=[stp(k+'에 몇을 곱하면 '+J(N,'이가')+' 될까요?',k+' × □ = '+N,q0)];
  model=!!q.m;final=q0;
}
else if(sk==='21i'){
  const m1=txt.match(/(\d+) ÷ □ = (\d+)에서 □는/);
  const m2=txt.match(/□ ÷ (\d+) = (\d+)에서 □는/);
  const m3=txt.match(/□ × (\d+) = (\d+)이면 (\d+) ÷ (\d+) = □에서 □는/);
  if(m1){const n=+m1[1],q0=+m1[2];if(n%q0)return null;steps=[stp('나누는 수를 구하려면 거꾸로 곱해요.','□ × '+q0+' = '+n,n/q0)];}
  else if(m2){const k=+m2[1],q0=+m2[2];steps=[stp('나누어지는 수는 나누는 수와 몫을 곱한 거예요.',k+' × '+q0+' = □',k*q0)];}
  else if(m3){const k=+m3[1],n=+m3[2];if(n%k)return null;steps=[stp('곱셈과 나눗셈은 서로 거꾸로예요.',n+' ÷ '+k+' = □',n/k)];}
  else return null;
  model=!!q.m;final=ansN;
}
else if(sk==='21k'){
  if(!txt.includes('몇 번 빼면 0이 될까요'))return null;
  const m=txt.match(/(\d+)에서 (\d+)[을를] 몇 번 빼면 0이 될까요/);if(!m)return null;
  const n=+m[1],k=+m[2];if(n%k)return null;
  steps=[stp(J(k,'을를')+' 몇 번 빼면 0이 될까요?',k+' × □ = '+n,n/k)];
  model=!!q.m;final=n/k;
}
else if(sk==='21l'){
  const m=eTxt.match(/(\d+) × (\d+) = (\d+)이므로/);if(!m)return null;
  const pm=eTxt.match(/그래서 (\d+) × (\d+) = (\d+)이고 빈칸은 (\S+)의 자리 (\d+)(?:이에요|예요)/);if(!pm)return null;
  const a=+pm[1],k=+pm[2],r=+pm[3],place=pm[4],digit=+pm[5];
  const r2=mul2x1(a,k);
  steps=[r2.steps[0],r2.steps[1],r2.steps[2],
    stp('빈칸은 '+place+'의 자리예요. '+r+'에서 '+place+'의 자리 숫자는?',r+'에서 '+place+'의 자리 숫자는 □',digit)];
  vert=r2.vert;pic=true;final=digit;
}
else if(sk==='21p'){
  const m=txt.match(/(.+?)와 (.+?) 중 더 (긴|짧은) 것은/);if(!m)return null;
  const A=m[1],B=m[2],want=m[3];
  const ma=A.match(/(\d+) (km|cm) (\d+) (mm|m)/);if(!ma)return null;
  const k=+ma[1],uB=ma[2],mm=+ma[3],uS=ma[4];
  const mb=B.match(/(\d+) (mm|m)/);if(!mb)return null;
  const bv=+mb[1],mult=uB==='km'?1000:10,av=k*mult+mm;
  const big=want==='긴',winA=(av>bv)===big,winner=winA?av:bv;
  steps=[stp('1 '+uB+'는 '+mult+' '+uS+'예요. '+k+' '+uB+'는 몇 '+uS+'예요?',k+' × '+mult+' = □',k*mult),
    stp('남은 '+uS+'도 더해요.',(k*mult)+' + '+mm+' = □',av),
    stp('이제 단위가 같아요. '+av+' '+uS+'와 '+bv+' '+uS+' 중 더 '+want+' 것은?',J(av,'와과')+' '+bv+' 중 더 '+want+' 것은 □ '+uS,winner)];
  final=winner;model=!!q.m;
}
else if(sk==='21q'){
  const m=txt.match(/(\d+) (km|cm) (\d+) (m|mm) ([+−]) (\d+) (km|cm) (\d+) (m|mm) = \?/);if(!m)return null;
  const a1=+m[1],uB=m[2],a2=+m[3],uS=m[4],op=m[5],b1=+m[6],b2=+m[8];
  const base=uB==='km'?1000:10;let r1,r2;
  if(op==='+'){
    const s2=a2+b2;r2=s2%base;r1=a1+b1+Math.floor(s2/base);
    steps=[stp('작은 단위끼리 먼저 더해요.',a2+' + '+b2+' = □',s2),
      stp(s2>=base?(J(base+' '+uS,'은는')+' 1 '+uB+ieyo(uB)+'. 큰 단위끼리 더하고 1을 더해요.'):'큰 단위끼리 더해요.',s2>=base?(a1+' + '+b1+' + 1 = □'):(a1+' + '+b1+' = □'),r1)];
  }else{
    if(a2>=b2){r2=a2-b2;r1=a1-b1;
      steps=[stp('작은 단위끼리 빼요.',a2+' − '+b2+' = □',r2),stp('큰 단위끼리 빼요.',a1+' − '+b1+' = □',r1)];
    }else{r2=a2+base-b2;r1=a1-1-b1;
      steps=[stp('작은 단위가 모자라서 1 '+J(uB,'을를')+' '+J(base+' '+uS,'이로')+' 바꿔요.',(a2+base)+' − '+b2+' = □',r2),
        stp('1 '+J(uB,'을를')+' 빌려줬으니까 큰 단위는 '+(a1-1)+ieyo(a1-1)+'.',(a1-1)+' − '+b1+' = □',r1)];
    }
  }
  final=r1>0&&r2>0?concatNum(r1,r2):(r1>0?r1:r2);
  model=!!q.m;
}
else if(sk==='21r'){
  const m=txt.match(/(\d+)시(?: (\d+)분)?에 끝난 공연이 (\d+)시간 (\d+)분 동안/);if(!m)return null;
  const eh=+m[1],em=m[2]?+m[2]:0,dh=+m[3],dm=+m[4];
  const t=(eh*60+em)-(dh*60+dm);
  if(t<0)return null;
  const h=Math.floor(t/60)||12,mm=t%60;
  if(em>=dm){
    const hh=eh-dh;
    steps=[stp('끝난 시각에서 먼저 시간을 빼요.'+(hh===0?' 0시는 12시예요.':''),eh+' − '+dh+' = □',hh),
      stp('분은 그대로 빼요.',em+' − '+dm+' = □',em-dm)];
  }else{
    const hh=eh-dh-1;
    steps=[stp('분부터 계산해요. '+em+'분에서 '+dm+'분을 빼면 모자라니까 1시간을 60분으로 바꿔요.',(em+60)+' − '+dm+' = □',em+60-dm),
      stp('1시간을 빌려줬으니까 시간은 1을 더 빼요.'+(hh===0?' 0시는 12시예요.':''),eh+' − '+dh+' − 1 = □',hh)];
  }
  final=mm>0?concatNum(h,mm):h;
  model=!!q.m;
}
else if(sk==='21t'){
  if(txt.includes('바르게 읽은')||txt.includes('분수로 나타내면'))return null;
  const m=txt.match(/(\d+)\/(\d+)에서 (분모|분자)는/);if(!m)return null;
  const n=+m[1],d=+m[2],ask=m[3],ans=ask==='분모'?d:n;
  steps=[stp(ask==='분모'?'분수는 가로줄 아래의 수가 분모예요.':'분수는 가로줄 위의 수가 분자예요.',n+'/'+d+'에서 '+(ask==='분모'?'아래':'위')+'의 수는 □',ans)];
  model=!!q.m;final=ans;
}
else if(sk==='21u'){
  if(txt.includes('바르게 읽은'))return null;
  if(txt.includes('0.1이 몇 개')){
    const m=txt.match(/(\d+)\.(\d+)(?:은|는) 0\.1이 몇 개인 수일까요/);if(!m)return null;
    const w=+m[1],f=+m[2];
    steps=[stp('일의 자리는 0.1이 몇 개예요?',w+' × 10 = □',w*10),
      stp('소수 첫째 자리는 0.1이 몇 개예요?',J('0.'+f,'은는')+' 0.1이 □개',f),
      stp('합하면 몇 개예요?',(w*10)+' + '+f+' = □',w*10+f)];
    model=!!q.m;final=w*10+f;
  }else if(txt.includes('일의 자리 숫자가')){
    const m=txt.match(/일의 자리 숫자가 (\d+)이고 소수 첫째 자리 숫자가 (\d+)인 소수는/);if(!m)return null;
    const w=+m[1],f=+m[2];
    steps=[stp('일의 자리 숫자는 몇이에요?','□.'+f,w),
      stp('소수 첫째 자리 숫자는 몇이에요?',w+'.□',f)];
    model=!!q.m;final=concatNum(w,f);
  }else if(txt.includes('에서 소수 첫째 자리 숫자')||txt.includes('에서 일의 자리 숫자')){
    const m=txt.match(/(\d+)\.(\d+)에서 (소수 첫째 자리|일의 자리) 숫자는/);if(!m)return null;
    const w=+m[1],f=+m[2],ask=m[3],ans=ask==='소수 첫째 자리'?f:w;
    steps=[stp('소수점 앞은 일의 자리, 소수점 뒤는 소수 첫째 자리예요.',w+'.'+f+'에서 '+ask+' 숫자는 □',ans)];
    model=!!q.m;final=ans;
  }else return null;
}
else if(sk==='21v'){
  const m=eTxt.match(/(\d+)에서 (\d+)칸 간 곳이니까 (\d+)\.(\d+)(?:이에요|예요)/);if(!m)return null;
  const w=+m[1],k=+m[2],f=+m[4];
  steps=[stp('한 칸은 0.1이에요. '+w+'에서 '+k+'칸 간 곳은?',w+'.□',k)];
  pic=true;final=concatNum(w,k);
}
else if(sk==='21w'){
  const m1=txt.match(/^(\d+) mm = □ cm에서 □는/);
  const m2=txt.match(/(\d+) cm (\d+) mm = □ cm에서 □는/);
  const m3=txt.match(/(\d+)\.(\d+) cm = □ cm □ mm에서 □ 안에 알맞은 것은/);
  if(m1){const mm=+m1[1],w=Math.floor(mm/10),f=mm%10;
    steps=[stp(mm+' mm는 몇 cm예요? 일의 자리 숫자는?','□.'+f,w),
      stp('소수 첫째 자리 숫자는?',w+'.□',f)];
    model=!!q.m;final=mm;
  }else if(m2){const cm=+m2[1],mm=+m2[2];
    steps=[stp(mm+' mm는 0.'+mm+' cm예요. 소수 첫째 자리 숫자는?',cm+'.□',mm)];
    model=!!q.m;final=concatNum(cm,mm);
  }else if(m3){const cm=+m3[1],mm=+m3[2];
    steps=[stp('소수점 앞은 cm예요. 몇 cm예요?','□.'+mm+' cm',cm),
      stp('소수점 뒤는 mm예요. 몇 mm예요?',cm+'.□ cm',mm)];
    model=!!q.m;final=concatNum(cm,mm);
  }else return null;
}
else if(sk==='21x'){
  const m=eTxt.match(/가장 (큰|작은) 수는 (\S+)\./);if(!m)return null;
  const dir=m[1],ansStr=m[2];
  const items=[...eTxt.matchAll(/(\S+)(?:은|는) 0\.1이 (\d+)개/g)];
  const hit=items.find(x=>x[1]===ansStr);if(!hit)return null;
  steps=[stp('가장 '+dir+' 수는 '+ansStr+ieyo(ansStr)+'. 0.1이 몇 개예요?',J(ansStr,'은는')+' 0.1이 □개',+hit[2])];
  model=!!q.m;final=+hit[2];
}
else if(sk==='22a'){
  if(txt.includes('계산하는 과정')){
    const m=txt.match(/(\d+) × (\d+)[을를] 계산하는 과정이에요/);if(!m)return null;
    const a=+m[1],b=+m[2],x=Math.floor(b/10),y=b%10;
    steps=[stp(J(b,'은는')+' '+(x*10)+' + '+y+ieyo(y)+'. '+J(a,'와과')+' '+(x*10)+'을 먼저 곱해요.',a+' × '+(x*10)+' = □',a*x*10)];
    model=!!q.m;final=a*x*10;
  }else{
    const m=txt.match(/(\d+) × (\d+) = (\d+) × (\d+) \+ (\d+) × □에서 □는/);if(!m)return null;
    const a=+m[1],b=+m[2],x10=+m[4];
    const y=b%10;if(x10!==Math.floor(b/10)*10)return null;
    steps=[stp(J(b,'을를')+' 십의 자리와 일의 자리로 나눠요. 일의 자리는 몇이에요?',b+' = '+x10+' + □',y)];
    model=!!q.m;final=y;
  }
}
else if(sk==='22b'){
  if(!txt.includes('곱의 일의 자리 숫자'))return null;
  const m=txt.match(/(\d+) × (\d+)의 곱의 일의 자리 숫자는/);if(!m)return null;
  const a=+m[1],b=+m[2],o1=a%10,o2=b%10,prod=o1*o2;
  steps=[stp('두 수의 일의 자리 숫자끼리 곱해요.',o1+' × '+o2+' = □',prod),
    stp('그 곱의 일의 자리 숫자를 써 봐요.',prod+'의 일의 자리 숫자는 □',prod%10)];
  model=!!q.m;final=prod%10;
}
else if(sk==='22c'){
  const nm=nums;if(nm.length<2)return null;
  const x=nm[0],y=nm[1];
  if(String(x).length===2&&String(y).length===2){const r=mul2x2(x,y);steps=r.steps;vert=r.vert;model=!!q.m;final=ansN;}
  else if(String(x).length===3&&String(y).length===1){const r=mul3x1(x,y);steps=r.steps;vert=r.vert;model=!!q.m;final=ansN;}
  else return null;
}
else if(sk==='22d'){
  const m=eTxt.match(/(\d+) × (\d+) = ([\d,]+)(?:이에요|예요)\. 일의 자리부터 차례로 곱하고/);if(!m)return null;
  const pm=eTxt.match(/빈칸은 (\S+)의 자리 숫자 (\d+)(?:이에요|예요)/);if(!pm)return null;
  const a=+m[1],k=+m[2],r=+m[3].replace(/,/g,''),place=pm[1],digit=+pm[2];
  const r3=mul3x1(a,k);
  steps=[r3.steps[0],r3.steps[1],r3.steps[2],r3.steps[3],
    stp('빈칸은 '+place+'의 자리예요. '+r+'에서 '+place+'의 자리 숫자는?',r+'에서 '+place+'의 자리 숫자는 □',digit)];
  vert=r3.vert;pic=true;final=digit;
}
else if(sk==='22e'){
  if(!txt.includes('될 수 있는 가장 큰 수'))return null;
  const m=txt.match(/어떤 수를 (\d+)(?:으로|로|이) 나누었을 때 나머지가 될 수 있는 가장 큰 수는/);if(!m)return null;
  const d=+m[1];
  steps=[stp('나머지는 나누는 수보다 작아야 해요. '+d+'보다 1 작은 수는?',d+' − 1 = □',d-1)];
  model=!!q.m;final=d-1;
}
else if(sk==='22f'){
  const m=eTxt.match(/(\d+) ÷ (\d+) = (\d+) … (\d+)/);if(!m)return null;
  const N=+m[1],k=+m[2],q0=+m[3],r=+m[4];
  const ppl=/학생|보트|명씩/.test(txt);
  steps=[stp(N+' 안에 '+J(k,'이가')+' 몇 번 들어갈까요?',k+' × □ = '+(k*q0),q0),
    stp('남은 수는 몇이에요?',N+' − '+(k*q0)+' = □',r),
    stp(ppl?'남은 사람도 타야 하니까 1을 더해요.':'남은 것도 담아야 하니까 1을 더해요.',q0+' + 1 = □',q0+1)];
  model=!!q.m;final=q0+1;
}
else if(sk==='22i'){
  const m=eTxt.match(/(\d+) ÷ (\d+) = (\d+)\./);if(!m)return null;
  const N=+m[1],k=+m[2],q0=+m[3];
  steps=[stp(k+'에 몇을 곱하면 '+J(N,'이가')+' 될까요?',k+' × □ = '+N,q0)];
  model=!!q.m;final=q0;
}
else if(sk==='22l'){
  const m0=txt.match(/반지름이 (\d+) cm인 원을 그리려면 컴퍼스를 몇 cm만큼 벌려야 할까요/);
  const m1=txt.match(/지름이 (\d+) cm인 원을 그리려면 컴퍼스를 몇 cm만큼 벌려야 할까요/);
  const m2=txt.match(/컴퍼스를 (\d+) cm만큼 벌려서 원을 그렸어요/);
  if(m0){const r=+m0[1];steps=[stp('컴퍼스를 벌린 길이가 반지름이에요.','컴퍼스를 벌리는 길이는 □ cm',r)];final=r;}
  else if(m1){const d=+m1[1];steps=[stp('컴퍼스를 벌린 길이는 반지름, 곧 지름의 절반이에요.',d+' ÷ 2 = □',d/2)];final=d/2;}
  else if(m2){const r=+m2[1];steps=[stp('지름은 반지름의 2배예요.',r+' × 2 = □',2*r)];final=2*r;}
  else return null;
  model=!!q.m;
}
else if(sk==='22n'){
  if(txt.includes('첫 번째 원의 중심')){
    const m=txt.match(/반지름이 (\d+) cm인 크기가 같은 원 (\d+)개/);if(!m)return null;
    const r=+m[1],n=+m[2];
    steps=[stp('이웃한 두 원의 중심 사이는 몇 cm예요?',r+' × 2 = □',2*r),
      stp('중심 사이가 몇 칸이에요?',n+' − 1 = □',n-1),
      stp('이웃한 중심 사이가 '+(n-1)+'칸이면?', (2*r)+' × '+(n-1)+' = □',(n-1)*2*r)];
    pic=true;final=(n-1)*2*r;
  }else if(txt.includes('빨간색 선의 길이')){
    const m=txt.match(/반지름이 (\d+) cm인 크기가 같은 원 (\d+)개/);if(!m)return null;
    const r=+m[1],n=+m[2];
    steps=[stp('원 하나의 지름은 몇 cm예요?',r+' × 2 = □',2*r),
      stp('지름 '+n+'개를 이으면?',(2*r)+' × '+n+' = □',2*r*n)];
    pic=true;final=2*r*n;
  }else if(txt.includes('두 원이 서로 맞닿아')){
    const m=txt.match(/반지름이 (\d+) cm, (\d+) cm인 두 원/);if(!m)return null;
    const r1=+m[1],r2=+m[2];
    steps=[stp('두 원의 중심 사이는 반지름을 더한 거예요.',r1+' + '+r2+' = □',r1+r2)];
    pic=true;final=r1+r2;
  }else return null;
}
else if(sk==='22r'){
  if(txt.includes('개이면 얼마일까요'))return null;
  const m2=txt.match(/(\d+) (\d+)\/(\d+)(?:은|는) 1\/(\d+)이 몇 개인 수일까요/);
  const m0=txt.match(/(\d+)\/(\d+)(?:은|는) 1\/(\d+)이 몇 개인 수일까요/);
  if(m2){const w=+m2[1],n=+m2[2],d=+m2[3],tot=w*d+n;
    steps=[stp(J(w,'은는')+' 1/'+d+'이 몇 개예요?',w+' × '+d+' = □',w*d),
      stp('거기에 '+n+'/'+d+'의 '+n+'개를 더해요.',(w*d)+' + '+n+' = □',tot)];
    model=!!q.m;final=tot;
  }else if(m0){const n=+m0[1],d=+m0[2];
    steps=[stp('분자는 1/'+d+'이 몇 개인지 나타내요. 분자를 봐요.','1/'+d+'이 □개',n)];
    model=!!q.m;final=n;
  }else return null;
}
else if(sk==='22s'){
  const mq=txt.match(/(\d+)\/(\d+)만큼/);if(!mq)return null;
  const n=+mq[1],d=+mq[2];
  const me=eTxt.match(/(\d+)의 1\/(\d+)은 (\d+)(?:이에요|예요)/);if(!me)return null;
  const N=+me[1],e=+me[3];
  const ml=eTxt.match(/남은 것은 (\d+) − (\d+) = (\d+)/);if(!ml)return null;
  const used=+ml[2],left=+ml[3];
  if(e*n!==used)return null;
  steps=[stp(N+'의 1/'+d+'은 몇이에요?',N+' ÷ '+d+' = □',e),
    stp(n+'/'+d+'만큼은 몇이에요?',e+' × '+n+' = □',used),
    stp('남은 것은 몇이에요?',N+' − '+used+' = □',left)];
  model=!!q.m;final=left;
}
else if(sk==='22t'){
  const m0=txt.match(/(\d+) = □\/(\d+)에서 □는/);
  const m1=txt.match(/(\d+)\/(\d+)[은는] 자연수로 얼마일까요/);
  if(m0){const w=+m0[1],d=+m0[2];
    steps=[stp('1 = '+d+'/'+d+nikka(d+'/'+d)+' '+J(w,'은는')+' □/'+d+ieyo('□/'+d)+'.',w+' = □/'+d,w*d)];
    model=!!q.m;final=w*d;
  }else if(m1){const n=+m1[1],d=+m1[2];if(n%d)return null;
    steps=[stp(d+'/'+d+' = 1이에요. '+n+'/'+d+' 안에 '+J(d+'/'+d,'이가')+' 몇 번 들어갈까요?',n+' ÷ '+d+' = □',n/d)];
    model=!!q.m;final=n/d;
  }else return null;
}
else if(sk==='22w'){
  const m=txt.match(/^(.+?)(?:와|과) (.+?) 중 (\S+) 더 (많은|적은|무거운|가벼운) 것은/);if(!m)return null;
  const A=m[1],B=m[2],want=m[4];
  const ma=A.match(/(\d+) (L|kg|t)(?: (\d+) (mL|g))?/);if(!ma)return null;
  const k=+ma[1],uB=ma[2],mm=ma[3]?+ma[3]:0,uS=ma[4]||'kg';
  const mb=B.match(/(\d+) (mL|g|kg)/);if(!mb)return null;
  const bv=+mb[1],av=k*1000+mm;
  const big=want==='많은'||want==='무거운';
  const winA=(av>bv)===big;
  if(uB==='t'){
    steps=[stp('1 t은 1000 kg이에요. '+k+' t은 몇 kg이에요?',k+' × 1000 = □',av),
      stp('이제 단위가 같아요. '+av+' kg과 '+bv+' kg을 비교해요. 문제에서 더 '+want+' 것은?','더 '+want+' 것은 □ '+(winA?'t':'kg'),winA?k:bv)];
    final=winA?k:bv;
  }else{
    const winner=winA?av:bv;
    steps=[stp('1 '+uB+(uB==='L'?'는':'은')+' 1000 '+uS+(uS==='mL'?'예요':'이에요')+'. '+k+' '+uB+(uB==='L'?'는':'은')+' 몇 '+uS+(uS==='mL'?'예요':'이에요')+'?',k+' × 1000 = □',k*1000),
      stp('남은 '+uS+'도 더해요.',(k*1000)+' + '+mm+' = □',av),
      stp('이제 단위가 같아요. '+av+' '+uS+(uS==='mL'?'와 ':'과 ')+bv+' '+uS+' 중 더 '+want+' 것은?',J(av,'와과')+' '+bv+' 중 더 '+want+' 것은 □ '+uS,winner)];
    final=winner;
  }
  model=!!q.m;
}
else if(sk==='22x'){
  const m=txt.match(/(\d+) (mL|g)예요\. (\d+)(?:병|봉지)(?:은|는) 모두 몇 (L|kg) 몇 (mL|g)일까요/);if(!m)return null;
  const each=+m[1],u1=m[2],n=+m[3],u0=m[4],tot=each*n;
  if(tot<1000||tot%1000===0)return null;
  const kk=Math.floor(tot/1000),mm=tot%1000;
  steps=[stp('모두 몇 '+u1+(u1==='mL'?'예요':'이에요')+'?',each+' × '+n+' = □',tot),
    stp('1000 '+u1+'은 1 '+u0+(u0==='L'?'예요':'이에요')+'. 1000이 몇 번 들어가요?','1000 × □ = '+(kk*1000),kk),
    stp('남은 것은 몇 '+u1+(u1==='mL'?'예요':'이에요')+'?',tot+' − '+(kk*1000)+' = □',mm)];
  model=!!q.m;final=concatNum(kk,mm);
}
else if(sk==='22y'){
  const m=eTxt.match(/물의 높이를 눈금에서 읽으면 ([\d,]+) mL예요/);if(!m)return null;
  const lv=+m[1].replace(/,/g,''),marks=lv/50;
  if(marks%1)return null;
  steps=[stp('눈금 한 칸은 50 mL예요. 물은 몇 칸까지 차 있어요?','□ 칸',marks),
    stp('한 칸이 50 mL니까 물의 양은?',marks+' × 50 = □',lv)];
  pic=true;final=lv;
}
else if(sk==='22aa'){
  const m=eTxt.match(/보이는 세 곳의 합은 ([\d, +]+) = ([\d,]+)\S+(?:이에요|예요)\. 전체 ([\d,]+)에서 빼면 ([\d,]+) − ([\d,]+) = ([\d,]+)/);if(!m)return null;
  const sumExpr=m[1].trim(),restSum=+m[2].replace(/,/g,''),tot=+m[3].replace(/,/g,''),ans=+m[6].replace(/,/g,'');
  steps=[stp('보이는 세 곳을 모두 더해요.',sumExpr+' = □',restSum),
    stp('전체에서 빼요.',tot+' − '+restSum+' = □',ans)];
  pic=true;final=ans;
}
else if(sk==='7a'){
  const m=txt.match(/([\d,]+)에서 (천만|백만|십만|만|억)의 자리 숫자가 나타내는 값은\?/);if(!m)return null;
  const n=+m[1].replace(/,/g,'');const r=placeStepsBig(n,m[2]);if(!r)return null;
  steps=r.steps;final=r.final;
}
else if(sk==='7b'){
  const m=txt.match(/([\d,]+)에서 ([\d,]+)씩 3번 뛰어 세면\?/);if(!m)return null;
  const b=+m[1].replace(/,/g,''),st=+m[2].replace(/,/g,''),n=b+st*3;
  steps=[
    stp(nf(st)+'씩 3번이면 모두 몇 만이 될까요?',nf(st)+' × 3 = □만',st*3/10000),
    stp(nf(b)+'에 '+nf(st*3)+'을(를) 더해요.',nf(b)+' + '+nf(st*3)+' = □',n)
  ];
  final=n;
}
else if(sk==='7c'){
  const m=eTxt.match(/180°−(\d+)°−(\d+)°=(\d+)°/);if(!m)return null;
  const a=+m[1],b=+m[2],x=+m[3];
  steps=[stp('삼각형의 세 각의 합은 180°예요. 먼저 한 각을 빼요.','180 − '+a+' = □',180-a),
         stp('남은 각에서 또 빼요.','(180 − '+a+') − '+b+' = □',x)];
  pic=true;final=x;
}
else if(sk==='7d'){
  const m=txt.match(/(\d+)° ([+−]) (\d+)° = \?/);if(!m)return null;
  const a=+m[1],op=m[2],b=+m[3],r=op==='+'?a+b:a-b;
  steps=[stp(op==='+'?'각을 이어 붙이면 두 각의 크기를 더해요.':'각을 겹치면 큰 각에서 작은 각을 빼요.',a+' '+op+' '+b+' = □',r)];
  final=r;
}
else if(sk==='7e'){
  const m=txt.match(/(\d+) × (\d+) = \?/);if(!m)return null;
  const a=+m[1],b=+m[2];const r=mul2x2x(a,b);if(!r)return null;
  steps=r.steps;vert=r.vert;final=a*b;
}
else if(sk==='7s'){
  const m=txt.match(/한 (?:상자|봉지|바구니)에 (\d+)개씩 (\d+)(?:상자|봉지|바구니)가 있어요/);if(!m)return null;
  const a=+m[1],b=+m[2];const r=mul2x2x(a,b);if(!r)return null;
  steps=r.steps;vert=r.vert;final=a*b;
}
else if(sk==='7f'||sk==='7o'||sk==='7p'){
  const r=divSteps();if(!r)return null;
  steps=r.steps;final=r.final;
}
else if(sk==='7i'){
  if(txt.includes('10000이')){
    const m=txt.match(/10000이 ([\d,]+)개이면\?/);if(!m)return null;
    const k=+m[1].replace(/,/g,'');
    steps=[stp('10000이 '+nf(k)+'개면 몇 만일까요?','10000이 □만',k),
           stp(nf(k)+'만은 뒤에 0이 4개 붙은 수예요.','뒤에 0이 □개 붙어요',4)];
    final=k*10000;
  }else{
    const m=txt.match(/(\d+)억은 1만이 몇 개인 수일까요\?/);if(!m)return null;
    const k=+m[1];
    steps=[stp(nf(k)+'억은 1억의 몇 배일까요?',k+'억은 1억의 □배예요',k),
           stp('1억은 1만이 10000개예요.','1만이 □만 개예요',k)];
    final=k*10000;
  }
}
else if(sk==='7j'){
  const m=txt.match(/([\d,]+)의 (10배|100배|1\/10)[은는]\?/);if(!m)return null;
  const a=+m[1].replace(/,/g,''),op=m[2];
  if(op==='10배'){const n=a*10;
    steps=[stp('10배 하면 뒤에 0이 하나 붙어요.',a+' × 10 = □',n)];
    final=n;}
  else if(op==='100배'){const n=a*100;
    steps=[stp('100배 하면 뒤에 0이 두 개 붙어요.',a+' × 100 = □',n)];
    final=n;}
  else{const n=a/10;steps=[stp('1/10은 10으로 나눈 것이에요.',a+' ÷ 10 = □',n)];final=n;}
}
else if(sk==='7l'){
  const m=eTxt.match(/360° − (\d+)° − (\d+)° − (\d+)° = (\d+)°/);if(!m)return null;
  const a=+m[1],b=+m[2],c3=+m[3],d=+m[4];
  steps=[stp('사각형 네 각의 합은 360°예요. 먼저 한 각을 빼요.','360 − '+a+' = □',360-a),
         stp('남은 각에서 또 빼요.','(360 − '+a+') − '+b+' = □',360-a-b),
         stp('마지막 각을 빼면 나머지 한 각이 나와요.','(360 − '+a+' − '+b+') − '+c3+' = □',d)];
  final=d;
}
else if(sk==='7m'){
  const m=txt.match(/한 각이 (\d+)°일 때 나머지 한 각은 몇 도일까요\?/);if(!m)return null;
  const a=+m[1];
  steps=[stp('직선이 이루는 각은 180°예요.','180 − '+a+' = □',180-a)];
  final=180-a;
}
else if(sk==='7n'){
  const m=txt.match(/([\d,]+) × (\d+) = \?/);if(!m)return null;
  const a=+m[1].replace(/,/g,''),b=+m[2],k=b/10,p1=a*k,n=a*b;
  steps=[stp(b+'은 '+k+'×10이에요. 먼저 '+J(a,'와과')+' '+J(k,'을를')+' 곱해요.',a+' × '+k+' = □',p1)];
  steps.push(stp('×10을 해야 하니까 0을 하나 더 붙여요.',p1+' × 10 = □',n));
  final=n;
}
else if(sk==='7q'){
  const m=eTxt.match(/(\d+) ÷ (\d+) = (\d+) … (\d+)/);if(!m)return null;
  const n=+m[1],d=+m[2],q=+m[3],r=+m[4];
  steps=[stp('한 상자에 '+J(d,'을를')+' 담으면 몇 상자일까요?',d+' × □ = '+(d*q),q),
         stp('남은 개수를 구해요.',n+' − '+(d*q)+' = □',r),
         stp('남은 것도 담아야 하니까 상자가 하나 더 필요해요.',q+' + 1 = □',q+1)];
  final=q+1;
}
else if(sk==='7r'){
  const m=eTxt.match(/(\d+) × (\d+) \+ (\d+) = ([\d,]+)/);if(!m)return null;
  const d=+m[1],q=+m[2],r=+m[3],n=+m[4].replace(/,/g,'');
  steps=[stp('나누는 수에 몫을 곱해요.',d+' × '+q+' = □',d*q),
         stp('나머지를 더하면 원래 수가 나와요.',(d*q)+' + '+r+' = □',n)];
  final=n;
}
else if(sk==='7t'){
  const m1=eTxt.match(/(\d+) \+ (\d+) \+ (\d+) = (\d+)/);
  const m2=eTxt.match(/(\d+) − (\d+) − (\d+) = (\d+)/);
  const m3=eTxt.match(/(\d+) × 3 = (\d+)/);
  if(m1){const a=+m1[1],b=+m1[3],n=+m1[4];
    steps=[stp('같은 두 변을 먼저 더해요.',a+' + '+a+' = □',2*a),
           stp('나머지 한 변을 더해요.',(2*a)+' + '+b+' = □',n)];final=n;}
  else if(m2){const P=+m2[1],a=+m2[2],b=+m2[4];
    steps=[stp('세 변의 합에서 길이가 같은 두 변을 빼면 나머지 한 변이에요.',P+' − '+a+' = □',P-a),
           stp('한 변을 더 빼요.','('+P+' − '+a+') − '+a+' = □',b)];final=b;}
  else if(m3){const a=+m3[1],n=+m3[2];
    steps=[stp('정삼각형은 세 변의 길이가 같아요.',a+' × 3 = □',n)];final=n;}
  else return null;
}
else if(sk==='7u'){
  const m0=eTxt.match(/180° − (\d+)° − (\d+)° = (\d+)°/);
  const m1=eTxt.match(/\(180° − (\d+)°\) ÷ 2 = (\d+)°/);
  if(m0){const b=+m0[1],v=+m0[3];
    steps=[stp('삼각형의 세 각의 합은 180°예요. 먼저 한 각을 빼요.','180 − '+b+' = □',180-b),
           stp('남은 각에서 또 빼요.','(180 − '+b+') − '+b+' = □',v)];final=v;}
  else if(m1){const v=+m1[1],b=+m1[2];
    steps=[stp('밑각은 서로 같아요. 먼저 꼭지각을 빼요.','180 − '+v+' = □',180-v),
           stp('남은 각을 둘로 나누면 밑각 한 개가 나와요.','(180 − '+v+') ÷ 2 = □',b)];final=b;}
  else if(txt.includes('정삼각형의 한 각')){
    steps=[stp('정삼각형은 세 각의 크기가 같아요.','180 ÷ 3 = □',60)];final=60;}
  else return null;
}
else if(sk==='7z'){
  const mx=eTxt.match(/1개 늘 때마다 구슬이 (\d+)개씩 늘어요\. 구슬 수 = 상자 수 × (\d+) → (\d+) × (\d+) = (\d+)/);
  const mn=eTxt.match(/항상 (\d+)살 적어요\. (\d+) − (\d+) = (\d+)/);
  if(mx){const a=+mx[1],x=+mx[3],ans=+mx[5];
    steps=[stp('상자가 1개 늘 때마다 구슬이 몇 개씩 늘까요?','1개 늘 때마다 □개씩 늘어요',a),
           stp('구슬 수는 상자 수에 늘어난 개수를 곱한 거예요.',x+' × '+a+' = □',ans)];final=ans;}
  else if(mn){const b=+mn[1],x=+mn[2],ans=+mn[4];
    steps=[stp('동생은 형보다 항상 몇 살 적을까요?','항상 □살 적어요',b),
           stp('형의 나이에서 그만큼 빼요.',x+' − '+b+' = □',ans)];final=ans;}
  else return null;
}
else if(sk==='7za'){
  const m=eTxt.match(/(\d+) × (\d+) \+ 1 = (\d+)/);if(!m)return null;
  const d=+m[1],n=+m[2],ans=+m[3];
  steps=[stp('1개 늘 때마다 성냥개비가 몇 개씩 늘까요?','1개 늘 때마다 □개씩 늘어요',d),
         stp('늘어난 개수에 개수를 곱해요.',d+' × '+n+' = □',d*n),
         stp('처음 1개를 더해요.',(d*n)+' + 1 = □',ans)];
  final=ans;
}
else if(sk==='14k'){
  const m=eTxt.match(/180 − (\d+) − (\d+) = (\d+)/);if(!m)return null;
  const a=+m[1],b=+m[2],x=+m[3];
  steps=[stp('삼각형의 세 각의 합은 180°예요. 먼저 한 각을 빼요.','180 − '+a+' = □',180-a),
         stp('남은 각에서 또 빼요.','(180 − '+a+') − '+b+' = □',x)];
  pic=true;final=x;
}
else if(sk==='14n'){
  const m=eTxt.match(/180 − (\d+) − (\d+) = (\d+)/);if(!m)return null;
  const b=+m[1],ap=+m[3];
  steps=[stp('이등변삼각형의 두 밑각은 크기가 같아요. 먼저 한 밑각을 빼요.','180 − '+b+' = □',180-b),
         stp('남은 각에서 밑각을 한 번 더 빼요.','(180 − '+b+') − '+b+' = □',ap)];
  pic=true;final=ap;
}
else if(sk==='27a'){
  const m=txt.match(/숫자 카드 ([\d, ]+)(?:을\(를\)|[을를]) 한 번씩 모두 써서 만들 수 있는 가장 (큰|작은) 여섯 자리 수/);if(!m)return null;
  const d=m[1].split(',').map(s=>+s.trim());if(d.length!==6)return null;
  const big=m[2]==='큰';
  const desc=[...d].sort((x,y)=>y-x),asc=[...d].sort((x,y)=>x-y);
  if(asc[0]===0){const t=asc[0];asc[0]=asc[1];asc[1]=t;}
  const arr=big?desc:asc;
  const places=['십만','만','천','백','십','일'];
  steps=arr.map((dg,i)=>stp(i===0?(big?'가장 큰 수는 큰 숫자부터 높은 자리에 차례로 놓아요.':'가장 작은 수는 작은 숫자부터 높은 자리에 놓되, 맨 앞자리에는 0을 쓸 수 없어요.'):'다음 자리에는 어떤 숫자를 놓을까요?',places[i]+'의 자리에는 □',dg));
  final=concatNum(...arr);
}
else if(sk==='27d'){
  const m1=txt.match(/만 원짜리 지폐 (\d+)장, 천 원짜리 지폐 (\d+)장, 백 원짜리 동전 (\d+)개가 있어요/);
  if(m1){
    const a=+m1[1],b=+m1[2],c0=+m1[3],tot=a*10000+b*1000+c0*100;
    steps=[
      stp('만 원짜리 지폐 '+a+'장은 얼마일까요?','10,000 × '+a+' = □',a*10000),
      stp('천 원짜리 지폐 '+b+'장은 얼마일까요?','1,000 × '+b+' = □',b*1000),
      stp('백 원짜리 동전 '+c0+'개는 얼마일까요?','100 × '+c0+' = □',c0*100),
      stp('모두 더하면 얼마가 될까요?',nf(a*10000)+' + '+nf(b*1000)+' + '+nf(c0*100)+' = □',tot)];
    final=tot;
  }else{
    const m2=txt.match(/([\d,]+)원을 만 원짜리 지폐로 가장 많이 바꾸면 몇 장까지 바꿀 수 있을까요\?/);if(!m2)return null;
    const tot=+m2[1].replace(/,/g,''),a=Math.floor(tot/10000);
    steps=[stp(nf(tot)+'원에 만 원이 몇 개 들어 있는지 찾아봐요.','만 원이 □개',a)];
    final=a;
  }
}
else if(sk==='27e'){
  const m=txt.match(/(\d+)°인 각과 (\d+)°인 각을 (이어 붙이면|겹쳐서 차를 구하면)/);if(!m)return null;
  const a=+m[1],b=+m[2],plus=m[3]==='이어 붙이면',r=plus?a+b:a-b;
  steps=[stp(plus?'각을 이어 붙이면 두 각의 크기를 더해요.':'각을 겹치면 큰 각에서 작은 각을 빼서 차를 구해요.',a+' '+(plus?'+':'−')+' '+b+' = □',r)];
  final=r;
}
else if(sk==='27i'){
  const m=eTxt.match(/(\d+) ≈ ([\d,]+), (\d+) ≈ (\d+)이니까 ([\d,]+) × (\d+) = ([\d,]+)/);if(!m)return null;
  const a=+m[1],ra=+m[2].replace(/,/g,''),b=+m[3],rb=+m[4],ans=+m[7].replace(/,/g,'');
  if(ans>9999)return null;
  steps=[stp(J(a,'을를')+' 백 단위로 어림하면 얼마일까요?','백 단위로 어림하면 □',ra),
         stp(J(b,'을를')+' 십 단위로 어림하면 얼마일까요?','십 단위로 어림하면 □',rb),
         stp('어림한 수끼리 곱해요.',nf(ra)+' × '+rb+' = □',ans)];
  final=ans;
}
else if(sk==='27k'){
  if(txt.includes('곱했더니')){
    const m=eTxt.match(/□ = ([\d,]+) ÷ (\d+) = (\d+)/);if(!m)return null;
    const p=+m[1].replace(/,/g,''),b=+m[2],a=+m[3];
    steps=[stp('어떤 수를 □라 하고 거꾸로 생각해요.',nf(p)+' ÷ '+b+' = □',a)];final=a;
  }else if(txt.includes('몫이')){
    const m=eTxt.match(/(\d+) × (\d+) \+ (\d+) = (\d+)/);if(!m)return null;
    const b=+m[1],q=+m[2],r=+m[3],n=+m[4];
    steps=[stp('나누는 수에 몫을 곱해요.',b+' × '+q+' = □',b*q),
           stp('나머지를 더하면 원래 수가 나와요.',(b*q)+' + '+r+' = □',n)];final=n;
  }else{
    const m=eTxt.match(/□ = (\d+) × (\d+) = (\d+)/);if(!m)return null;
    const b=+m[1],q=+m[2],n=+m[3];
    steps=[stp('어떤 수를 □라 하고 거꾸로 생각해요.',b+' × '+q+' = □',n)];final=n;
  }
}
else if(sk==='27l'){
  const m1=eTxt.match(/(\d+) \+ (\d+) \+ (\d+) = (\d+)/);
  const m2=eTxt.match(/(\d+) − (\d+) − (\d+) = (\d+)/);
  const m3=eTxt.match(/(\d+) × 3 = (\d+)/);
  const m4=eTxt.match(/(\d+) ÷ 3 = (\d+)/);
  if(m1){const a=+m1[1],b=+m1[3],n=+m1[4];
    steps=[stp('이등변삼각형은 두 변의 길이가 같아요. 같은 두 변을 먼저 더해요.',a+' + '+a+' = □',2*a),
           stp('나머지 한 변을 더해요.',(2*a)+' + '+b+' = □',n)];final=n;}
  else if(m2){const N=+m2[1],a=+m2[2],b=+m2[4];
    steps=[stp('세 변의 합에서 길이가 같은 두 변을 빼면 나머지 한 변이에요.',N+' − '+a+' = □',N-a),
           stp('한 변을 더 빼요.','('+N+' − '+a+') − '+a+' = □',b)];final=b;}
  else if(m3){const a=+m3[1],n=+m3[2];
    steps=[stp('정삼각형은 세 변의 길이가 모두 같아요.',a+' × 3 = □',n)];final=n;}
  else if(m4){const t3=+m4[1],a=+m4[2];
    steps=[stp('정삼각형은 세 변의 길이가 같으니까 셋으로 나눠요.',t3+' ÷ 3 = □',a)];final=a;}
  else return null;
}
else if(sk==='27p'){
  if(txt.includes('몇 칸이 되어야 할까요?')){
    const m=eTxt.match(/(\d+) ÷ (\d+) = (\d+)\(칸\)/);if(!m)return null;
    const v=+m[1],pc=+m[2],k=+m[3];
    steps=[stp('눈금 한 칸이 '+nf(pc)+'명이면, '+nf(v)+'명 안에 '+nf(pc)+'명이 몇 번 들어갈까요?',v+' ÷ '+pc+' = □',k)];final=k;
  }else{
    const m=eTxt.match(/(\d+) × (\d+) = (\d+)\(명\)/);if(!m)return null;
    const pc=+m[1],k=+m[2],ans=+m[3];
    steps=[stp('한 칸이 '+nf(pc)+'명이고 '+k+'칸이니까 곱해서 구해요.',pc+' × '+k+' = □',ans)];final=ans;
  }
}
else if(sk==='27s'){
  const m=String(q.q||'').match(/<b[^>]*>([^<]*)<\/b>/);if(!m)return null;
  const parts=m[1].split(', ').map(s=>s.trim());const bi=parts.indexOf('□');if(bi<0)return null;
  const vals=parts.map(p=>p==='□'?null:+p.replace(/,/g,''));
  if(vals.some(v=>v!==null&&!isFinite(v)))return null;
  let step=null;
  for(let i=1;i<vals.length;i++){if(vals[i]!==null&&vals[i-1]!==null){const d=vals[i]-vals[i-1];if(step===null)step=d;else if(d!==step){step=null;break;}}}
  if(step!==null&&step!==0){
    let base=null,baseI=-1;
    for(let i=0;i<vals.length;i++)if(vals[i]!==null){base=vals[i];baseI=i;break;}
    const ans=base+step*(bi-baseI);
    steps=[{text:'수가 '+Math.abs(step)+(step>0?'씩 커지는':'씩 작아지는')+' 규칙이에요.',eq:parts.join(', '),ans:String(ans)}];
    final=ans;
  }else{
    const em=eTxt.match(/(\d+)배씩 커지는 규칙/);
    if(em){const mm=+em[1];const prev=vals[bi-1];if(prev===null||prev===undefined)return null;const ans=prev*mm;
      steps=[stp('수가 몇 배씩 커지는지 찾아봐요.','규칙은 □배씩 커져요',mm),
             stp('□ 앞의 수에 '+J(mm,'을를')+' 곱해요.',prev+' × '+mm+' = □',ans)];final=ans;}
    else{const dm=eTxt.match(/더하는 수가 (\d+), (\d+), (\d+), (\d+)(?:으로|로) 1씩 커지는 규칙/);if(!dm)return null;
      const d0=+dm[1];const prev=vals[bi-1];if(prev===null||prev===undefined)return null;
      const inc=d0+bi-1,ans=prev+inc;
      steps=[stp('더하는 수가 1씩 커져요. 이번에 더하는 수는?','이번에 더하는 수는 □',inc),
             stp('앞의 수에 더하는 수를 더해요.',prev+' + '+inc+' = □',ans)];final=ans;}
  }
}
else if(sk==='27t'){
  const mm=eTxt.match(/(\S+) 수는 (\S+) 수의 (\d+)배예요\. (\d+) × (\d+) = (\d+)/);
  const md=eTxt.match(/(\S+) 수는 (\S+) 수의 (\d+)배이니까 (\d+) ÷ (\d+) = (\d+)/);
  const un=(String(q&&q.q||'').match(/\d(개|대|마리)일 때/)||[0,'개'])[1];
  if(mm){const X1=mm[1],X0=mm[2],k=+mm[3],n=+mm[4],ans=+mm[6];
    steps=[stp(X1+' 수는 '+X0+' 수의 몇 배일까요?',X1+' 수는 '+X0+' 수의 □배예요',k),
           stp('표에서 1'+un+'에 '+k+'개예요. '+n+un+'면?',n+' × '+k+' = □',ans)];
    pic=true;final=ans;}
  else if(md){const X1=md[1],X0=md[2],k=+md[3],nk=+md[4],n=+md[6];
    steps=[stp(X1+' 수는 '+X0+' 수의 몇 배일까요?',X1+' 수는 '+X0+' 수의 □배예요',k),
           stp(X1+' 수가 '+nk+'개이면 '+X0+' 수는?',nk+' ÷ '+k+' = □',n)];
    pic=true;final=n;}
  else return null;
}
else if(sk==='27u'){
  const m1=eTxt.match(/(\d+)개씩 늘어나요\. (\d+)번째 = (\d+) \+ (\d+) × (\d+) = (\d+)/);
  const m2=eTxt.match(/\((\d+) − (\d+)\) ÷ (\d+) = (\d+)이니까 (\d+)번째/);
  if(m1){const d=+m1[1],n=+m1[2],a=+m1[3],ans=+m1[6];
    steps=[stp('한 번에 몇 개씩 늘어날까요?','한 번에 □개씩 늘어요',d),
           stp(n+'번째는 '+(n-1)+'번 늘어난 거예요.',d+' × '+(n-1)+' = □',d*(n-1)),
           stp('처음 수에 늘어난 수를 더해요.',a+' + '+(d*(n-1))+' = □',ans)];
    final=ans;}
  else if(m2){const ans=+m2[1],a=+m2[2],d=+m2[3],nm1=+m2[4],n=+m2[5];
    steps=[stp('한 번에 몇 개씩 늘어날까요?','한 번에 □개씩 늘어요',d),
           stp('처음 수에서 몇 번 늘어났을까요?','('+ans+' − '+a+') ÷ '+d+' = □',nm1),
           stp('늘어난 횟수에 1을 더하면 몇 번째예요.',nm1+' + 1 = □',n)];
    final=n;}
  else return null;
}
else if(sk==='27v'){
  if(txt.includes('1111 × 1111'))return null;
  if(txt.includes('1 + 3 + 5 + 7 + 9 = □')){
    steps=[stp('1부터 홀수를 차례로 더하면 합은 (더한 개수) × (더한 개수)예요. 홀수가 몇 개예요?','홀수가 □개예요',5),
           stp('5개니까 5 × 5를 해요.','5 × 5 = □',25)];final=25;
  }else{
    const m=eTxt.match(/□ = ([\d,]+)/);if(!m)return null;
    const val=+m[1].replace(/,/g,'');
    if(txt.includes('× 1000 = □')){const a=val/1000;
      steps=[stp('곱하는 수의 0이 하나씩 늘면 곱도 0이 하나씩 늘어요.',a+' × 1000 = □',val)];final=val;}
    else{const a=val*1000;
      steps=[stp('나누는 수의 0이 하나씩 늘면 몫의 0이 하나씩 줄어요.',nf(a)+' ÷ 1000 = □',val)];final=val;}
  }
}
else if(sk==='8a'){
  const m=txt.match(/(\d+)\/(\d+) \+ (\d+)\/(\d+) = \?/);if(!m)return null;
  const p=+m[1],d=+m[2],qq=+m[3],s=p+qq;
  const tail=fracTail(s,d);
  steps=[stp('분모는 그대로, 분자끼리 더해요.',p+' + '+qq+' = □',s)].concat(tail.steps);
  model=true;final=tail.final;
}
else if(sk==='8b'){
  const m=txt.match(/(\d+)\/(\d+) − (\d+)\/(\d+) = \?/);if(!m)return null;
  const p=+m[1],d=+m[2],qq=+m[3],r=p-qq;
  steps=[stp('분모는 그대로, 분자끼리 빼요.',p+' − '+qq+' = □',r),
         stp('분모는 그대로예요.','분모는 □',d)];
  model=true;final=concatNum(r,d);
}
else if(sk==='8c'){
  const m=txt.match(/(\d+) (\d+)\/(\d+) \+ (\d+) (\d+)\/(\d+) = \?/);if(!m)return null;
  const w1=+m[1],a=+m[2],d=+m[3],w2=+m[4],b=+m[5],s=a+b;
  const W=w1+w2+Math.floor(s/d),r=s%d;
  steps=[stp('자연수끼리 먼저 더해요.',w1+' + '+w2+' = □',w1+w2),
         stp('분수끼리 더해요. 분자끼리 더하면?',a+' + '+b+' = □',s)];
  if(s<d){steps.push(stp('분모는 그대로예요.','분모는 □',d));final=concatNum(W,s,d);}
  else{
    steps.push(stp(J(s,'을를')+' '+d+(hasJong(String(d))?'으로':'로')+' 나누면 몫이 나와요.',s+' ÷ '+d+'의 몫은 □',Math.floor(s/d)));
    steps.push(stp('나머지를 구해요.',s+' − '+d+' × '+Math.floor(s/d)+' = □',r));
    if(r===0){steps.push(stp('자연수끼리의 합에 몫을 더하면 답이 돼요.',(w1+w2)+' + '+Math.floor(s/d)+' = □',W));final=W;}
    else{steps.push(stp('분모는 그대로예요.','분모는 □',d));final=concatNum(W,r,d);}
  }
}
else if(sk==='8e'||sk==='8n'){
  const m=sk==='8e'?txt.match(/([\d.]+) \+ ([\d.]+) = \?/):txt.match(/각각 ([\d.]+) m, ([\d.]+) m/);if(!m)return null;
  const a100=dec100(m[1]),b100=dec100(m[2]),s100=a100+b100;
  steps=[stp('소수점끼리 맞추어 같은 자리끼리 더해요.',a100+' + '+b100+' = □',s100)]
    .concat(decDigSteps(s100,'이제 답의 자리 숫자를 하나씩 써 봐요.'));
  final=decFinal(s100);
}
else if(sk==='8f'||sk==='8o'){
  const m=sk==='8f'?txt.match(/([\d.]+) − ([\d.]+) = \?/):txt.match(/물이 ([\d.]+) L 있었는데 ([\d.]+) L만큼/);if(!m)return null;
  const a100=dec100(m[1]),b100=dec100(m[2]),d100=a100-b100;
  steps=[stp('소수점끼리 맞추어 같은 자리끼리 빼요.',a100+' − '+b100+' = □',d100)]
    .concat(decDigSteps(d100,'이제 답의 자리 숫자를 하나씩 써 봐요.'));
  final=decFinal(d100);
}
else if(sk==='8g'){
  const m=txt.match(/(\d+) (\d+)\/(\d+) − (\d+) (\d+)\/(\d+) = \?/);if(!m)return null;
  const a=+m[1],p=+m[2],d=+m[3],b=+m[4],qq=+m[5];
  if(p>=qq){
    const w=a-b,n=p-qq;
    steps=[stp('분수 부분을 먼저 빼요.',p+' − '+qq+' = □',n),
           stp('자연수끼리 빼요.',a+' − '+b+' = □',w),
           stp('분모는 그대로예요.','분모는 □',d)];
    final=n===0?w:concatNum(w,n,d);
  }else{
    const w=a-1-b,n=p+d-qq;
    steps=[stp('분수 부분을 뺄 수 없어요. 자연수 1을 빌려서 분수로 바꿔요.',p+' + '+d+' = □',p+d),
           stp('빌린 분수에서 빼요.',(p+d)+' − '+qq+' = □',n),
           stp('자연수 1을 빌려줬어요. 자연수끼리 빼요.',(a-1)+' − '+b+' = □',w),
           stp('분모는 그대로예요.','분모는 □',d)];
    final=n===0?w:concatNum(w,n,d);
  }
}
else if(sk==='8h'){
  const m=txt.match(/(\d+) − (\d+)\/(\d+) = \?/);if(!m)return null;
  const w=+m[1],p=+m[2],d=+m[3],n=d-p;
  steps=[stp('자연수 1을 '+d+'/'+d+'로 바꾸어 계산해요.',d+' − '+p+' = □',n)];
  if(w>1){steps.push(stp('자연수 1을 썼으니까 남은 자연수는?','자연수는 □',w-1));}
  steps.push(stp('분모는 그대로예요.','분모는 □',d));
  final=w===1?concatNum(n,d):concatNum(w-1,n,d);
}
else if(sk==='8i'){
  const m=txt.match(/(\d+)\/(\d+) \+ (\d+)\/(\d+) = \? \(대분수로\)/);if(!m)return null;
  const p=+m[1],d=+m[2],qq=+m[3],s=p+qq;
  steps=[stp('분모는 그대로, 분자끼리 더해요.',p+' + '+qq+' = □',s),
         stp(J(d+'/'+d,'은는')+' 1이에요. 1을 빼면 나머지가 나와요.',s+' − '+d+' = □',s-d),
         stp('분모는 그대로예요.','분모는 □',d)];
  model=true;final=concatNum(1,s-d,d);
}
else if(sk==='8j'){
  const mp=txt.match(/어제는 (\d+)\/(\d+) L, 오늘은 (\d+)\/(\d+) L/);
  const mn=txt.match(/우유 (\d+)\/(\d+) L 중에서 (\d+)\/(\d+) L/);
  if(mp){const p=+mp[1],d=+mp[2],qq=+mp[3],s=p+qq;
    steps=[stp("'모두'는 더해요. 분자끼리 더하면?",p+' + '+qq+' = □',s),
           stp('분모는 그대로예요.','분모는 □',d)];
    final=concatNum(s,d);}
  else if(mn){const p=+mn[1],d=+mn[2],qq=+mn[3],r=p-qq;
    steps=[stp("'남은'은 빼요. 분자끼리 빼면?",p+' − '+qq+' = □',r),
           stp('분모는 그대로예요.','분모는 □',d)];
    final=concatNum(r,d);}
  else return null;
}
else if(sk==='8k'||sk==='8l'){
  const m=txt.match(/([\d.]+)에서 (\d+)(은|는) 얼마를 나타낼까요\?/);if(!m)return null;
  const d=+m[2];
  const km=eTxt.match(/소수 (첫째|둘째|셋째) 자리/);if(!km)return null;
  const k=['첫째','둘째','셋째'].indexOf(km[1]);
  const unit=['0.1','0.01','0.001'][k],eq0=['0.□','0.0□','0.00□'][k];
  steps=[stp(J(d,'은는')+' 소수 몇째 자리 숫자일까요?','소수 □째 자리 숫자예요',k+1),
         stp('소수 '+km[1]+' 자리는 '+unit+' 단위예요.',eq0,d)];
  final=d;
}
else if(sk==='8p'){
  const m0=txt.match(/□ \+ ([\d.]+) = ([\d.]+)에서 □는\?/);
  const m1=txt.match(/([\d.]+) − □ = ([\d.]+)에서 □는\?/);
  let T100,b100,x100;
  if(m0){b100=dec100(m0[1]);T100=dec100(m0[2]);x100=T100-b100;
    steps=[stp('전체를 0.01 단위로 세어 봐요. ('+m0[2]+')','0.01이 □개',T100),
           stp('아는 수를 0.01 단위로 세어 봐요. ('+m0[1]+')','0.01이 □개',b100),
           stp('전체에서 아는 수를 빼요.',T100+' − '+b100+' = □',x100)];
  }else if(m1){const a100=dec100(m1[1]);const r100=dec100(m1[2]);x100=a100-r100;
    steps=[stp('처음 수를 0.01 단위로 세어 봐요. ('+m1[1]+')','0.01이 □개',a100),
           stp('남은 수를 0.01 단위로 세어 봐요. ('+m1[2]+')','0.01이 □개',r100),
           stp('처음 수에서 남은 수를 빼요.',a100+' − '+r100+' = □',x100)];
  }else return null;
  steps=steps.concat(decDigSteps(x100,'이제 답의 자리 숫자를 하나씩 써 봐요.'));
  final=decFinal(x100);
}
else if(sk==='8r'){
  if(txt.includes('마주 보는 각'))return null;
  if(txt.includes('이웃한 각')){
    const m=eTxt.match(/180° − (\d+)° = (\d+)°/);if(!m)return null;
    const a=+m[1],ans=+m[2];
    steps=[stp('평행사변형에서 이웃한 두 각의 크기의 합은 180°예요.','180 − '+a+' = □',ans)];final=ans;
  }else if(txt.includes('마름모의 네 변')){
    const m=eTxt.match(/(\d+) × 4 = (\d+)/);if(!m)return null;
    const a=+m[1],ans=+m[2];
    steps=[stp('마름모는 네 변의 길이가 같아요.',a+' × 4 = □',ans)];final=ans;
  }else{
    const m=eTxt.match(/\((\d+) \+ (\d+)\) × 2 = (\d+)/);if(!m)return null;
    const a=+m[1],b=+m[2],ans=+m[3];
    steps=[stp('마주 보는 변의 길이는 같아요. 이웃한 두 변을 먼저 더해요.',a+' + '+b+' = □',a+b),
           stp('두 변의 합을 두 배 해요.','('+a+' + '+b+') × 2 = □',ans)];final=ans;
  }
}
else if(sk==='8t'){
  const m=txt.match(/(삼|사|오|육|칠|팔|구)각형에서 한 꼭짓점에서 그을 수 있는 대각선/);if(!m)return null;
  const n=KN_MAP[m[1]];
  steps=[stp(m[1]+'각형은 변이 몇 개일까요?',J(m[1]+'각형','은는')+' 변이 □개',n),
         stp('자기 자신과 이웃한 두 꼭짓점을 빼요.',n+' − 3 = □',n-3)];
  final=n-3;
}
else if(sk==='8u'){
  const m=txt.match(/한 변이 (\d+) cm인 정(삼|사|오|육|칠|팔)각형의 (?:둘레|모든 변의 길이의 합)/);if(!m)return null;
  const a=+m[1],n=KN_MAP[m[2]];
  steps=[stp('정'+m[2]+'각형은 변이 몇 개일까요?',J('정'+m[2]+'각형','은는')+' 변이 □개',n),
         stp('정다각형은 모든 변의 길이가 같아요.',a+' × '+n+' = □',n*a)];
  final=n*a;
}
else if(sk==='8aa'){
  if(txt.includes('시계 방향으로 90°씩')){
    const m=eTxt.match(/90° × (\d+) = (\d+)°/);if(!m)return null;
    const k=+m[1],ans=+m[2];
    steps=[stp('90°씩 '+k+'번 돌렸어요.','90 × '+k+' = □',ans)];final=ans;
  }else{
    const m=eTxt.match(/360° − (\d+)° = (\d+)°/);if(!m)return null;
    const d=+m[1],ans=+m[2];
    steps=[stp('한 바퀴는 360°예요.','360 − '+d+' = □',ans)];final=ans;
  }
}
else if(sk==='14r'){
  if(!txt.includes('각 ㄴ은'))return null;
  const m=eTxt.match(/180 − (\d+) = (\d+)/);if(!m)return null;
  const a=+m[1],ans=+m[2];
  steps=[stp('평행사변형에서 이웃한 두 각의 크기의 합은 180°예요.','180 − '+a+' = □',ans)];
  pic=true;final=ans;
}
else if(sk==='28b'){
  const mp=txt.match(/(\d+)\/(\d+) \+ □ = 1/);
  const mn=txt.match(/1 − (\d+)\/(\d+) = □/);
  let n,d;
  if(mp){n=+mp[1];d=+mp[2];}else if(mn){n=+mn[1];d=+mn[2];}else return null;
  steps=[stp('1은 '+d+'/'+d+'로 생각해요.',d+' − '+n+' = □',d-n),
         stp('분모는 그대로예요.','분모는 □',d)];
  final=concatNum(d-n,d);
}
else if(sk==='28e'){
  const m=txt.match(/(\d+)\/(\d+) \+ (\d+)\/(\d+) (\+|−) (\d+)\/(\d+) = \?/);if(!m)return null;
  const a=+m[1],d=+m[2],b=+m[3],c3=+m[6],op=m[5];
  const s1=a+b,s=op==='+'?s1+c3:s1-c3;
  const tail=fracTail(s,d);
  steps=[stp('분모는 그대로 두고 분자끼리 차례로 계산해요.',a+' + '+b+' = □',s1),
         stp(op==='+'?'세 번째 분자를 더해요.':'세 번째 분자를 빼요.',s1+' '+op+' '+c3+' = □',s)]
    .concat(tail.steps);
  final=tail.final;
}
else if(sk==='28g'){
  if(txt.includes('이웃한 변은')){
    const m=eTxt.match(/이웃한 두 변의 합은 (\d+) ÷ 2 = (\d+)\(cm\)이니까 (\d+) − (\d+) = (\d+)\(cm\)/);if(!m)return null;
    const N=+m[1],half=+m[2],a=+m[4],b=+m[5];
    steps=[stp('평행사변형은 마주 보는 변의 길이가 같아요. 이웃한 두 변의 합은 네 변의 합의 절반이에요.',N+' ÷ 2 = □',half),
           stp('합에서 아는 변을 빼요.',half+' − '+a+' = □',b)];final=b;
  }else if(txt.includes('마름모예요. 한 변의 길이')){
    const m=eTxt.match(/(\d+) ÷ 4 = (\d+)/);if(!m)return null;
    const t4=+m[1],a=+m[2];
    steps=[stp('마름모는 네 변의 길이가 모두 같아요.',t4+' ÷ 4 = □',a)];final=a;
  }else{
    const m=eTxt.match(/(\d+) × 4 = (\d+)/);if(!m)return null;
    const a=+m[1],ans=+m[2];
    steps=[stp('마름모는 네 변의 길이가 같아요.',a+' × 4 = □',ans)];final=ans;
  }
}
else if(sk==='28j'){
  const m0=txt.match(/([\d.]+)(은|는) 0\.01이 몇 개/);
  const m1=txt.match(/0\.01이 (\d+)개이면/);
  const m2=txt.match(/0\.1이 (\d+)개, 0\.01이 (\d+)개인 수/);
  if(m0){const n=Math.round(parseFloat(m0[1])*100);
    steps=[stp('0.01이 100개이면 1이에요. '+J(m0[1],'은는')+' 0.01이 몇 개일까요?','0.01이 □개',n)];final=n;}
  else if(m1){const n=+m1[1];
    steps=decDigSteps(n,'0.01이 '+n+'개면 얼마일까요? 답의 자리 숫자를 하나씩 써 봐요.');
    final=decFinal(n);}
  else if(m2){const v=(+m2[1])*10+(+m2[2]);
    steps=decDigSteps(v,'0.1이 '+m2[1]+'개, 0.01이 '+m2[2]+'개예요. 답의 자리 숫자를 하나씩 써 봐요.');
    final=decFinal(v);}
  else return null;
}
else if(sk==='28l'){
  const m01=txt.match(/(\d+) (m|kg) (\d+) (cm|g) = □ (m|kg)에서 □는\?/);
  const m2=txt.match(/([\d.]+) m = □ m □ cm에서 □ 안에 알맞은 것은\?/);
  const m3=txt.match(/([\d.]+) kg = □ kg □ g에서 □ 안에 알맞은 것은\?/);
  if(m01){
    const k=+m01[1],U0=m01[2],s=+m01[3];
    if(U0==='m'){
      const v100=k*100+s;
      steps=decDigSteps(v100,'1 cm = 0.01 m예요. 답의 자리 숫자를 하나씩 써 봐요.');
      final=decFinal(v100);
    }else{
      const v1000=k*1000+s;
      steps=decDigSteps1000(v1000,'1 g = 0.001 kg이에요. 답의 자리 숫자를 하나씩 써 봐요.');
      final=decFinal1000(v1000);
    }
  }else if(m2){
    const v100=Math.round(parseFloat(m2[1])*100),k=Math.floor(v100/100),s=v100%100;
    steps=[stp('소수점 앞은 m, 소수 첫째 자리와 둘째 자리는 cm예요. 몇 m예요?','□ m',k),
           stp('소수점 뒤는 cm예요. 몇 cm예요?','□ cm',s)];
    final=concatNum(k,s);
  }else if(m3){
    const x1000=Math.round(parseFloat(m3[1])*1000),k=Math.floor(x1000/1000),g=x1000%1000;
    steps=[stp('소수점 앞은 kg이에요. 몇 kg이에요?','□ kg',k),
           stp('소수점 뒤의 수는 g이에요. 몇 g이에요?','□ g',g)];
    final=concatNum(k,g);
  }else return null;
}
else if(sk==='28m'){
  const m=eTxt.match(/가장 큰 수는 ([\d.]+), 가장 작은 수는 ([\d.]+)\. ([\d.]+) (\+|−) ([\d.]+) = ([\d.]+)/);if(!m)return null;
  const mx100=dec100(m[1]),mn100=dec100(m[2]),op=m[4];
  const s100=op==='+'?mx100+mn100:mx100-mn100;
  steps=[stp('가장 큰 수를 0.01 단위로 세어 봐요. ('+m[1]+')','0.01이 □개',mx100),
         stp('가장 작은 수를 0.01 단위로 세어 봐요. ('+m[2]+')','0.01이 □개',mn100),
         stp(op==='+'?'가장 큰 수와 가장 작은 수를 더해요.':'가장 큰 수에서 가장 작은 수를 빼요.',mx100+' '+op+' '+mn100+' = □',s100)]
    .concat(decDigSteps(s100,'이제 답의 자리 숫자를 하나씩 써 봐요.'));
  final=decFinal(s100);
}
else if(sk==='28n'){
  const m=txt.match(/(?:둘레가|모든 변의 길이의 합이) (\d+) cm인 (정삼각형|정사각형|정오각형|정육각형|정팔각형)이(?:에요| 있어요)/);if(!m)return null;
  const t=+m[1],n=POLY_MAP[m[2]];
  steps=[stp(m[2]+'은 변이 몇 개일까요?',J(m[2],'은는')+' 변이 □개',n),
         stp('변의 길이의 합을 변의 개수로 나눠요.',t+' ÷ '+n+' = □',t/n)];
  final=t/n;
}
else if(sk==='28u'){
  const m=txt.match(/수 카드 (\d+)(을|를) 시계 방향으로 180°만큼 돌렸어요/);if(!m)return null;
  const d=m[1];
  const rev=d.split('').reverse().join('');
  const mp={'0':'0','1':'1','6':'9','8':'8','9':'6'};
  const swapped=rev.split('').map(c=>mp[c]).join('');
  steps=[stp('수 카드 '+J(+d,'을를')+' 거꾸로 써 봐요.','거꾸로 하면 □',+rev),
         stp('6은 9로, 9는 6으로 바꿔요. 0, 1, 8은 그대로예요.','바꾸면 □',+swapped)];
  final=+swapped;
}
else if(sk==='9a'){
  const m1=eTxt.match(/(\d+) ÷ (\d+) = (\d+)/);
  if(m1){const x=+m1[1],a=+m1[2],r=+m1[3];
    steps=[stp('사탕 수를 '+a+'로 나누면 한 명이 받는 수예요.',x+' ÷ '+a+' = □',r)];final=r;}
  else{const m2=eTxt.match(/(\d+) \+ (\d+) = (\d+)\(살\)/);
    if(m2){const x=+m2[1],b=+m2[2],r=+m2[3];
      steps=[stp('언니는 동생보다 항상 '+b+'살 많아요.',x+' + '+b+' = □',r)];final=r;}
    else{const m3=eTxt.match(/(\d+) − (\d+) = (\d+)\(살\)/);
      if(m3){const x=+m3[1],b=+m3[2],r=+m3[3];
        steps=[stp('동생은 오빠보다 항상 '+b+'살 적어요.',x+' − '+b+' = □',r)];final=r;}
      else{const m4=eTxt.match(/(\d+) × (\d+) = (\d+)/);
        if(!m4)return null;const x=+m4[1],a=+m4[2],r=+m4[3];
        steps=[stp('1개 늘면 '+a+'개씩 늘어요.',x+' × '+a+' = □',r)];final=r;}}}
}
else if(sk==='9b'){
  const mm=eTxt.match(/○ = □ × (\d+)/);
  if(mm){const a=+mm[1];
    steps=[stp('□가 1일 때 ○는 얼마일까요?','○는 □',a),
           stp('□가 1씩 커질 때 ○가 몇씩 커질까요?','○가 □씩 커져요',a)];final=a;}
  else{const ma=eTxt.match(/○ = □ \+ (\d+)/);if(!ma)return null;const b=+ma[1];
    steps=[stp('□가 1일 때 ○는 얼마일까요?','○는 □',1+b),
           stp('□가 1씩 커질 때 ○가 몇씩 커질까요?','○는 □만큼 더 커요',b)];final=b;}
}
else if(sk==='9c'){
  const m=txt.match(/정사각형 (\d+)개를 이어 붙인/);if(!m)return null;
  const n=+m[1];
  steps=[stp('정사각형이 1개 늘 때마다 둘레가 2 cm씩 늘어요.',n+' × 2 = □',n*2),
         stp('2를 더하면 둘레가 돼요.',(n*2)+' + 2 = □',n*2+2)];
  final=n*2+2;
}
else if(sk==='9d'){
  const ms=txt.match(/한 변이 (\d+) cm인 정사각형의 둘레/);
  if(ms){const a=+ms[1];steps=[stp('정사각형의 네 변은 모두 같아요.',a+' × 4 = □',a*4)];final=a*4;pic=true;}
  else{const m=txt.match(/가로가 (\d+) cm, 세로가 (\d+) cm인 직사각형의 둘레/);if(!m)return null;
    const a=+m[1],b=+m[2];
    steps=[stp('가로와 세로를 먼저 더해요.',a+' + '+b+' = □',a+b),
           stp('둘레는 (가로 + 세로) × 2예요.',(a+b)+' × 2 = □',2*(a+b))];final=2*(a+b);pic=true;}
}
else if(sk==='9e'){
  const ms=txt.match(/한 변이 (\d+) cm인 정사각형의 넓이/);
  if(ms){const a=+ms[1];steps=[stp('정사각형의 넓이는 한 변 × 한 변이에요.',a+' × '+a+' = □',a*a)];final=a*a;pic=true;}
  else{const m=txt.match(/가로가 (\d+) cm, 세로가 (\d+) cm인 직사각형의 넓이/);if(!m)return null;
    const a=+m[1],b=+m[2];
    steps=[stp('직사각형의 넓이는 가로 × 세로예요.',a+' × '+b+' = □',a*b)];final=a*b;pic=true;}
}
else if(sk==='9f'){
  const m=txt.match(/밑변이 (\d+) cm, 높이가 (\d+) cm인 평행사변형의 넓이/);if(!m)return null;
  const b=+m[1],h=+m[2];
  steps=[stp('평행사변형의 넓이는 밑변 × 높이예요.',b+' × '+h+' = □',b*h)];final=b*h;pic=true;
}
else if(sk==='9g'){
  const m=txt.match(/밑변이 (\d+) cm, 높이가 (\d+) cm인 삼각형의 넓이/);if(!m)return null;
  const b=+m[1],h=+m[2];
  steps=[stp('먼저 밑변과 높이를 곱해요.',b+' × '+h+' = □',b*h),
         stp('삼각형은 그 절반이에요.',(b*h)+' ÷ 2 = □',b*h/2)];final=b*h/2;pic=true;
}
else if(sk==='9h'){
  const m=txt.match(/두 대각선의 길이가 (\d+) cm, (\d+) cm인 마름모의 넓이/);if(!m)return null;
  const d1=+m[1],d2=+m[2];
  steps=[stp('먼저 두 대각선을 곱해요.',d1+' × '+d2+' = □',d1*d2),
         stp('마름모는 그 절반이에요.',(d1*d2)+' ÷ 2 = □',d1*d2/2)];final=d1*d2/2;pic=true;
}
else if(sk==='9i'){
  const m=txt.match(/윗변이 (\d+) cm, 아랫변이 (\d+) cm, 높이가 (\d+) cm인 사다리꼴의 넓이/);if(!m)return null;
  const t=+m[1],b=+m[2],h=+m[3];
  steps=[stp('윗변과 아랫변을 먼저 더해요.',t+' + '+b+' = □',t+b),
         stp('높이를 곱해요.',(t+b)+' × '+h+' = □',(t+b)*h),
         stp('사다리꼴은 그 절반이에요.',((t+b)*h)+' ÷ 2 = □',(t+b)*h/2)];final=(t+b)*h/2;pic=true;
}
else if(sk==='9j'){
  if(txt.includes('km²')){
    const m=txt.match(/(\d+) km² = □ m²/);if(!m)return null;const k=+m[1],n=k*1000000;
    steps=digSteps(n,'1 km² = 1000000 m²예요. 답의 자리 숫자를 하나씩 써 봐요.');final=n;
  }else if(txt.includes('cm² = □ m²')){
    const m=txt.match(/([\d,]+) cm² = □ m²/);if(!m)return null;const n=+m[1].replace(/,/g,''),k=n/10000;
    steps=[stp('10000 cm² = 1 m²예요.',nf(n)+' ÷ 10000 = □',k)];final=k;
  }else{
    const m=txt.match(/(\d+) m² = □/);if(!m)return null;const k=+m[1],n=k*10000;
    steps=digSteps(n,'1 m² = 10000 cm²예요. 답의 자리 숫자를 하나씩 써 봐요.');final=n;
  }
}
else if(sk==='9k'){
  const m=txt.match(/넓이가 (\d+) .*?가로가 (\d+) cm인 직사각형의 세로/);if(!m)return null;
  const A=+m[1],a=+m[2];
  steps=[stp('넓이 = 가로 × 세로니까 세로 = 넓이 ÷ 가로예요.',A+' ÷ '+a+' = □',A/a)];final=A/a;
}
else if(sk==='9l'){
  const m=txt.match(/둘레가 (\d+) cm이고 가로가 (\d+) cm인 직사각형의 세로/);if(!m)return null;
  const P=+m[1],a=+m[2];
  steps=[stp('가로 + 세로 = 둘레 ÷ 2예요.',P+' ÷ 2 = □',P/2),
         stp('세로는 (가로 + 세로)에서 가로를 뺀 거예요.',(P/2)+' − '+a+' = □',P/2-a)];final=P/2-a;
}
else if(sk==='9m'){
  const m=txt.match(/넓이가 (\d+) .*?밑변이 (\d+) cm인 (평행사변형|삼각형)의 높이/);if(!m)return null;
  const A=+m[1],b=+m[2],kind=m[3];
  if(kind==='평행사변형'){
    steps=[stp('높이 = 넓이 ÷ 밑변이에요.',A+' ÷ '+b+' = □',A/b)];final=A/b;pic=true;
  }else{
    steps=[stp('삼각형의 넓이에 2를 곱해요.',A+' × 2 = □',A*2),
           stp('밑변으로 나눠요.',(A*2)+' ÷ '+b+' = □',A*2/b)];final=A*2/b;pic=true;
  }
}
else if(sk==='10a'){
  const ms=txt.match(/변 (\S+)의 길이가 (\d+) cm일 때, 변 (\S+)의 길이는 몇 cm/);
  if(ms){const a=+ms[2],p1=ms[3];
    steps=[stp('합동인 도형에서 대응변의 길이는 같아요.','변 '+p1+'의 길이는 □ cm',a)];final=a;}
  else{const ma=txt.match(/각 (\S+)의 크기가 (\d+)°일 때, 각 (\S+)의 크기는 몇 도/);if(!ma)return null;
    const d=+ma[2],p1=ma[3];
    steps=[stp('합동인 도형에서 대응각의 크기는 같아요.','각 '+p1+'의 크기는 □°',d)];final=d;}
}
else if(sk==='10b'){
  if(txt.includes('두 대응점 사이의 거리')){
    const m=txt.match(/각각 (\d+) cm 떨어져/);if(!m)return null;const a=+m[1];
    steps=[stp('대응점을 이은 선분은 대칭축과 수직으로 만나고, 양쪽 거리가 같아요.',a+' + '+a+' = □',2*a)];final=2*a;
  }else{
    const m=txt.match(/점 ㄱ까지의 거리가 (\d+) cm/);if(!m)return null;const a=+m[1];
    steps=[stp('선대칭도형에서 대칭축으로부터 대응점까지의 거리는 서로 같아요.','점 ㄱ의 대응점은 대칭축으로부터 □ cm 떨어져 있어요',a)];final=a;
  }
}
else if(sk==='10c'){
  if(txt.includes('몇 도 돌리면')||txt.includes('회전각은 몇 도')){
    steps=[stp('대칭의 중심을 사이에 둔 두 대응점은 서로 반대 방향에 있어요. 한 바퀴의 반만큼 돌리는 각을 구해요.','360 ÷ 2 = □°',180)];final=180;
  }else if(txt.includes('두 대응점 사이의 거리')){
    const m=txt.match(/각각 (\d+) cm 떨어져/);if(!m)return null;const a=+m[1];
    steps=[stp('대응점을 이은 선분은 대칭의 중심을 지나고 양쪽 거리가 같아요.',a+' + '+a+' = □',2*a)];final=2*a;
  }else{
    const m=txt.match(/점 ㄱ까지의 거리가 (\d+) cm/);if(!m)return null;const a=+m[1];
    steps=[stp('대칭의 중심으로부터 대응점까지의 거리는 서로 같아요.','점 ㄱ의 대응점은 대칭의 중심으로부터 □ cm 떨어져 있어요',a)];final=a;
  }
}
else if(sk==='10e'){
  if(txt.includes('원의 대칭축'))return null;
  const mt=txt.match(/정(삼|사|오|육|칠|팔)각형의 대칭축은 모두 몇 개/);
  if(mt){const n=KN_MAP[mt[1]];
    steps=[stp('정다각형은 변의 수와 대칭축의 수가 같아요.','정'+mt[1]+'각형의 변은 □개',n),
           stp('대칭축은 변의 수와 같아요.','정'+mt[1]+'각형의 대칭축은 □개',n)];final=n;}
  else{const mn=txt.match(/(직사각형|마름모|이등변삼각형|정사각형)의 대칭축은 모두 몇 개/);if(!mn)return null;
    const nm=mn[1];
    const tx2={직사각형:'직사각형은 가로·세로 방향으로 접으면 겹쳐요.',마름모:'마름모는 두 대각선으로 접으면 겹쳐요.',이등변삼각형:'이등변삼각형은 꼭짓점에서 밑변의 가운데로 그은 선으로 접으면 겹쳐요.',정사각형:'정사각형은 가로·세로·대각선 방향으로 접으면 겹쳐요.'}[nm];
    steps=[stp(tx2,nm+'의 대칭축은 □개',ansN)];final=ansN;}
}
else if(sk==='10f'||sk==='24j'){
  // 직육면체의 면·모서리·꼭짓점 세기: 그냥 떠올리게 하지 않고 세는 길을 단계로 보여 준다
  if(!txt.includes('몇 개일까요?'))return null;
  const no=/보이지 않는/.test(txt),see=!no&&/보이는/.test(txt),what=/면은/.test(txt)?'면':/모서리는/.test(txt)?'모서리':/꼭짓점은/.test(txt)?'꼭짓점':'';
  const F6=stp('면은 마주 보는 면끼리 2개씩 3쌍이에요.','2 × 3 = □',6),E12=stp('모서리는 가로, 세로, 높이 방향으로 4개씩 있어요.','4 × 3 = □',12),V8=stp('꼭짓점은 위쪽에 4개, 아래쪽에 4개 있어요.','4 + 4 = □',8);
  if(/수직인 면은/.test(txt)){steps=[stp('한 면과 만나는 면은 모두 그 면과 수직이에요. 한 면의 변마다 하나씩 있어요.','한 면과 수직인 면은 □개',4)];final=4;}
  else if(/평행한 면은/.test(txt)){steps=[stp('마주 보는 면끼리 서로 평행해요. 한 면과 마주 보는 면은 몇 개일까요?','한 면과 평행한 면은 □개',1)];final=1;}
  else if(/꼭짓점에서 만나는 모서리는/.test(txt)){steps=[stp('한 꼭짓점에서 가로, 세로, 높이 방향으로 모서리가 하나씩 뻗어 나가요.','1 + 1 + 1 = □',3)];final=3;}
  else if(/모서리에서 만나는 면은/.test(txt)){steps=[stp('모서리는 면과 면이 만나는 선분이에요. 한 모서리에 맞닿은 면은 몇 개일까요?','한 모서리에서 만나는 면은 □개',2)];final=2;}
  else if(what==='면'){
    if(see){steps=[stp('겨냥도에서는 앞면, 윗면, 옆면이 하나씩 보여요.','1 + 1 + 1 = □',3)];final=3;}
    else if(no){steps=[F6,stp('보이는 면은 앞면, 윗면, 옆면 3개예요. 전체에서 빼요.','6 − 3 = □',3)];final=3;}
    else{steps=[F6];final=6;}
  }else if(what==='모서리'){
    if(see){steps=[E12,stp('가려진 꼭짓점에서 만나는 모서리 3개는 점선이에요. 전체에서 빼요.','12 − 3 = □',9)];final=9;}
    else if(no){steps=[stp('가려진 꼭짓점 한 곳에서 만나는 모서리가 점선이에요. 가로, 세로, 높이 방향으로 하나씩 있어요.','1 + 1 + 1 = □',3)];final=3;}
    else{steps=[E12];final=12;}
  }else if(what==='꼭짓점'){
    if(see){steps=[V8,stp('뒤쪽 아래에 가려진 꼭짓점 1개를 빼요.','8 − 1 = □',7)];final=7;}
    else if(no){steps=[stp('점선끼리만 만나는 점이 보이지 않는 꼭짓점이에요. 몇 개일까요?','보이지 않는 꼭짓점은 □개',1)];final=1;}
    else{steps=[V8];final=8;}
  }else return null;
  if(final!==ansN)return null;
}
else if(sk==='10g'){
  const mc=txt.match(/한 모서리의 길이가 (\d+) cm인 정육면체의 모든 모서리의 길이의 합/);
  if(mc){const a=+mc[1];
    steps=[stp('정육면체는 모서리가 12개이고 길이가 모두 같아요.',a+' × 12 = □',a*12)];final=a*12;}
  else{const m=txt.match(/가로가 (\d+) cm, 세로가 (\d+) cm, 높이가 (\d+) cm인 직육면체의 모든 모서리의 길이의 합/);if(!m)return null;
    const a=+m[1],b=+m[2],h=+m[3];
    steps=[stp('가로, 세로, 높이를 먼저 더해요.',a+' + '+b+' + '+h+' = □',a+b+h),
           stp('가로, 세로, 높이에 해당하는 모서리가 각각 4개씩이에요.',(a+b+h)+' × 4 = □',4*(a+b+h))];final=4*(a+b+h);}
}
else if(sk==='10h'){
  if(txt.includes('평행한 면은?'))return null;
  if(txt.includes('평행한 면은 몇 개')){
    steps=[stp('마주 보는 면끼리 서로 평행해요. 한 면과 마주 보는 면은 몇 개일까요?','직육면체에서 한 면과 평행한 면은 □개',1)];final=1;
  }else if(txt.includes('수직인 면은 몇 개')){
    steps=[stp('한 면과 만나는 면은 모두 그 면과 수직이에요. 몇 개일까요?','직육면체에서 한 면과 수직인 면은 □개',4)];final=4;
  }else return null;
}
else if(sk==='10i'){
  const m=eTxt.match(/\(([\d +]+)\) ÷ (\d+) = (\d+) ÷ \d+ = (\d+)/);
  if(!m)return null;
  const parts=m[1],n=+m[2],S=+m[3],av=+m[4];
  steps=[stp('평균을 구하려면 먼저 모두 더해요.',parts+' = □',S),
         stp('합을 개수로 나눠요.',S+' ÷ '+n+' = □',av)];final=av;
}
else if(sk==='10j'){
  const m1=eTxt.match(/합 = 평균 × 회수 = (\d+) × (\d+) = (\d+)\(점\)/);
  if(m1){const mm=+m1[1],n=+m1[2],s=+m1[3];
    steps=[stp('합은 평균에 회수를 곱해서 구해요.',mm+' × '+n+' = □',s)];final=s;}
  else{const m2=eTxt.match(/전체 합 = (\d+) × (\d+) = (\d+)\. 마지막 점수 = \d+ − \(([\d +]+)\) = (\d+)\(점\)/);
    if(!m2)return null;const mm=+m2[1],n=+m2[2],S=+m2[3],parts=m2[4],last=+m2[5];
    steps=[stp('먼저 전체 합을 구해요.',mm+' × '+n+' = □',S),
           stp('전체 합에서 지금까지의 점수를 빼요.',S+' − ('+parts+') = □',last)];final=last;}
}
else if(sk==='10l'){
  const ev=[
    [/11 이상/,0,null],[/눈의 수가 7/,0,null],[/흰 공/,0,null],
    [/1 이상 6 이하/,6,6],[/3 이하/,3,6],[/짝수/,3,6],[/홀수/,3,6],
    [/앞면/,1,2],[/뒷면/,1,2],[/빨간 공만/,1,1],
    [/불가능한 일/,0,null],[/확실한 일/,1,1]];
  let hit=null;
  for(const [re,f,t] of ev){if(re.test(txt)){hit=[f,t];break;}}
  if(!hit)return null;
  const [f,t]=hit;
  if(t===null){
    if(f===0){steps=[stp('해당하는 경우가 하나도 없어요.','해당하는 경우는 □가지',0)];final=0;}
    else{steps=[stp('모든 경우가 해당해요.','가능성은 □',1)];final=1;}
  }else if(f===t){
    steps=[stp('모든 경우가 해당해요.','가능성은 □',1)];final=1;
  }else{
    const g=gcd(f,t),f2=f/g,t2=t/g;
    steps=[stp('해당하는 경우를 세어 봐요.','해당하는 경우는 □가지',f),
           stp('전체 경우를 세어 봐요.','전체 경우는 □가지',t)];
    if(g>1)steps.push(stp('분자와 분모를 '+g+'로 나눠 약분해요.','약분하면 분자는 □',f2),
                      stp('약분하면 분모도 '+g+'로 나눈 수가 돼요.','분모는 □',t2));
    final=concatNum(f2,t2);
  }
}
else if(sk==='15a'){
  const m=txt.match(/(\d+)번째 모양을 만들려면 성냥개비가 모두 몇 개 필요할까요\?/);if(!m)return null;
  const n=+m[1];
  steps=[stp('1번째는 4개이고, 한 번째가 늘 때마다 3개씩 늘어요.','3 × '+(n-1)+' = □',3*(n-1)),
         stp('처음 4개에 늘어난 개수를 더해요.','4 + '+(3*(n-1))+' = □',3*n+1)];final=3*n+1;pic=true;
}
else if(sk==='15b'){
  const m=txt.match(/(\d+)번째 모양을 만들려면 성냥개비가 모두 몇 개 필요할까요\?/);if(!m)return null;
  const n=+m[1];
  steps=[stp('1번째는 3개이고, 한 번째가 늘 때마다 2개씩 늘어요.','2 × '+(n-1)+' = □',2*(n-1)),
         stp('처음 3개에 늘어난 개수를 더해요.','3 + '+(2*(n-1))+' = □',2*n+1)];final=2*n+1;pic=true;
}
else if(sk==='15c'){
  const m=eTxt.match(/(\d+) ([×+−]) (\d+) = (\d+)/);if(!m)return null;
  const x3=+m[1],op=m[2],k=+m[3],ans=+m[4];
  const opWord=op==='×'?'를 곱하면':op==='+'?'를 더하면':'를 빼면';
  steps=[stp('입력과 출력의 관계를 찾아봐요. 입력에 무엇을 하면 출력이 될까요?','입력에 □'+opWord+' 출력이 돼요',k),
         stp('입력 '+x3+'에 규칙을 적용해요.',x3+' '+op+' '+k+' = □',ans)];final=ans;pic=true;
}
else if(sk==='15d'){
  const m=eTxt.match(/(\d+) × (\d+) − (\d+) × (\d+) = (\d+)/);if(!m)return null;
  const W=+m[1],H=+m[2],cw=+m[3],ch=+m[4],a=+m[5];
  steps=[stp('큰 직사각형의 넓이를 먼저 구해요.',W+' × '+H+' = □',W*H),
         stp('빈 부분의 넓이를 구해요.',cw+' × '+ch+' = □',cw*ch),
         stp('큰 직사각형에서 빈 부분을 빼요.',(W*H)+' − '+(cw*ch)+' = □',a)];final=a;pic=true;
}
else if(sk==='15e'){
  const m=eTxt.match(/\((\d+) \+ (\d+)\) × 2 = (\d+)/);if(!m)return null;
  const W=+m[1],H=+m[2],a=+m[3];
  steps=[stp('안으로 들어간 부분을 밖으로 밀어 내면 큰 직사각형과 둘레가 같아요.',W+' + '+H+' = □',W+H),
         stp('둘레는 (가로 + 세로) × 2예요.',(W+H)+' × 2 = □',a)];final=a;pic=true;
}
else if(sk==='15g'){
  const m=eTxt.match(/변 (\S+)의 대응변은 변 (\S+)이니까 (\d+) cm/);if(!m)return null;
  const p0=m[1],v=+m[3];
  steps=[stp('합동인 도형에서 대응변의 길이는 같아요.','변 '+p0+'의 길이는 □ cm',v)];final=v;pic=true;
}
else if(sk==='15h'){
  const m=eTxt.match(/각 (\S+)의 대응각은 각 (\S+)이니까 (\d+)°/);if(!m)return null;
  const p0=m[1],v=+m[3];
  steps=[stp('합동인 도형에서 대응각의 크기는 같아요.','각 '+p0+'의 크기는 □°',v)];final=v;pic=true;
}
else if(sk==='15i'){
  steps=[stp('한 직선으로 접었을 때 완전히 겹치는 직선을 찾아봐요.','이 도형의 대칭축은 □개',ansN)];final=ansN;pic=true;
}
else if(sk==='15l'){
  if(txt.includes('점 ㄴ에서 대칭축까지의 거리')){
    const m=eTxt.match(/점 ㄱ이 (\d+) cm이니까/);if(!m)return null;const d=+m[1];
    steps=[stp('대응점에서 대칭축까지의 거리는 같아요.','점 ㄴ에서 대칭축까지의 거리는 □ cm',d)];final=d;pic=true;
  }else{
    const m=eTxt.match(/각각 (\d+) cm로 같으니까 선분 ㄱㄴ은 (\d+) \+ (\d+) = (\d+)\(cm\)/);if(!m)return null;
    const d=+m[1];
    steps=[stp('대응점에서 대칭축까지의 거리가 각각 '+d+' cm로 같아요.',d+' + '+d+' = □',2*d)];final=2*d;pic=true;
  }
}
else if(sk==='15m'){
  if(txt.includes('선분 ㄴㅇ의 길이')){
    const m=eTxt.match(/선분 ㄱㅇ이 (\d+) cm이니까/);if(!m)return null;const d=+m[1];
    steps=[stp('대응점에서 대칭의 중심까지의 거리는 같아요.','선분 ㄴㅇ의 길이는 □ cm',d)];final=d;pic=true;
  }else{
    const m=eTxt.match(/(\d+) \+ (\d+) = (\d+)\(cm\)/);if(!m)return null;
    const d=+m[1];
    steps=[stp('대칭의 중심 ㅇ이 선분 ㄱㄴ을 똑같이 둘로 나누어요.',d+' + '+d+' = □',2*d)];final=2*d;pic=true;
  }
}
else if(sk==='15n'){
  const m=eTxt.match(/\((\d+) \+ (\d+) \+ (\d+)\) × 4 = (\d+)/);if(!m)return null;
  const a=+m[1],b=+m[2],c=+m[3],s=+m[4];
  steps=[stp('길이가 다른 모서리를 먼저 더해요.',a+' + '+b+' + '+c+' = □',a+b+c),
         stp('각각 4개씩 있어요.',(a+b+c)+' × 4 = □',s)];final=s;pic=true;
}
else if(sk==='15p'){
  const m=eTxt.match(/\(([\d +]+)\) ÷ (\d+) = (\d+) ÷ \d+ = (\d+)/);
  if(!m)return null;
  const parts=m[1],n=+m[2],S=+m[3],av=+m[4];
  steps=[stp('막대의 수를 모두 더해요.',parts+' = □',S),
         stp('합을 횟수로 나눠요.',S+' ÷ '+n+' = □',av)];final=av;pic=true;
}
else if(sk==='15q'){
  const m=eTxt.match(/전체 (\d+)칸 중 파란색이 (\d+)칸/);if(!m)return null;
  const n=+m[1],k=+m[2],g=gcd(k,n),k2=k/g,n2=n/g;
  steps=[stp('파란색 칸 수를 세어 봐요.','파란색 칸은 □칸',k),
         stp('전체 칸 수를 세어 봐요.','전체 칸은 □칸',n)];
  if(g>1)steps.push(stp('분자와 분모를 '+g+'로 나눠 약분해요.','약분하면 분자는 □',k2),
                    stp('약분하면 분모도 '+g+'로 나눈 수가 돼요.','분모는 □',n2));
  final=concatNum(k2,n2);pic=true;
}
else if(sk==='23a'){
  const m=txt.match(/(\d+) \+ (\d+) × (\d+) − (\d+) ÷ (\d+)에서 가장 먼저/);if(!m)return null;
  const b=+m[2],c=+m[3];
  steps=[stp('곱셈·나눗셈을 먼저 계산해요. 가장 먼저 계산할 부분은 어디일까요?','먼저 계산할 부분의 첫 번째 수는 □',b),
         stp('두 번째 수도 써 봐요.','두 번째 수는 □',c)];final=concatNum(b,c);
}
else if(sk==='23b'){
  const m=txt.match(/한 자루 (\d+)원인 연필과 한 개 (\d+)원인 지우개를 한 세트로 묶어 (\d+)세트/);if(!m)return null;
  const a=+m[1],b=+m[2],c=+m[3];
  steps=[stp('한 세트의 값을 먼저 식으로 써요. 연필은 얼마일까요?','연필은 □원',a),
         stp('연필 값에 지우개 값을 더해요. 지우개는 얼마일까요?','지우개는 □원',b),
         stp('한 세트의 값을 괄호로 묶고 세트 수를 곱해요. 몇 세트일까요?','('+a+' + '+b+') × □',c)];final=concatNum(a,b,c);
}
else if(sk==='23d'){
  const m=eTxt.match(/(\d+)[와과] (\d+)의 최대공약수가 (\d+)/);if(!m)return null;
  const a=+m[1],b=+m[2],g=+m[3];
  steps=[
    {text:'두 수를 남김없이 똑같이 나누려면 무엇을 구해야 할까요?',eq:'구해야 할 것은 □',choice:['최대공약수','최소공배수','두 수의 합'],ans:'최대공약수'},
    stp(a+'와(과) '+b+'의 최대공약수를 구해요.','가장 많은 친구 수는 □명',g)
  ];final=g;
}
else if(sk==='23e'){
  steps=[stp('두 버스가 동시에 출발하는 때는 두 수의 최소공배수예요.','가장 작은 공배수는 □',ansN)];final=ansN;
}
else if(sk==='23f'){
  const m=txt.match(/(\d+)의 약수가 아닌 것은\?/);if(!m)return null;
  const n=+m[1];
  steps=[stpCh('약수는 나누어떨어지게 하는 수예요. '+J(n,'을를')+' 보기의 수로 하나씩 나누어 보고, 나누어떨어지지 않는 수를 골라요.',n+'의 약수가 아닌 수는 □')];final=ansN;
}
else if(sk==='23g'){
  const mm=eTxt.match(/△ = ○ × (\d+)(?: \+ (\d+))?/);
  if(mm){const k=+mm[1],c=mm[2]?+mm[2]:0;
    const y1=eTxt.match(/○가 1일 때 △는 (\d+)/);if(!y1)return null;const v1=+y1[1];
    steps=[stp('표를 보고 ○가 1일 때 △를 찾아봐요.','○가 1일 때 △는 □',v1)];
    if(c){steps.push(stp('○가 1씩 커질 때 △는 몇씩 커질까요?','○가 1씩 커질 때 △는 □씩 커져요',k),
                  stp('△는 ○ × '+k+'에 몇을 더한 거예요?','△는 ○ × '+k+'에 □를 더해요',c));final=concatNum(k,c);}
    else{steps.push(stp('○가 1씩 커질 때 △는 몇씩 커질까요?','○가 1씩 커질 때 △는 □씩 커져요',k));final=k;}
  }else{const ma=eTxt.match(/△ = ○ \+ (\d+)/);if(!ma)return null;const c=+ma[1];
    const y1=eTxt.match(/○가 1일 때 △는 (\d+)/);if(!y1)return null;const v1=+y1[1];
    steps=[stp('표를 보고 ○가 1일 때 △를 찾아봐요.','○가 1일 때 △는 □',v1),
           stp('○는 △보다 항상 몇만큼 클까요?','△는 □만큼 더 커요',c)];final=c;}
  pic=true;
}
else if(sk==='23h'){
  const mc=eTxt.match(/\((\d+) − (\d+)\) ÷ (\d+) = (\d+)/);
  if(mc){const v=+mc[1],c=+mc[2],k=+mc[3],n=+mc[4];
    steps=[stp('먼저 처음 있던 스티커 수를 빼요.',v+' − '+c+' = □',v-c),
           stp('하루에 모으는 장수로 나눠요.',(v-c)+' ÷ '+k+' = □',n)];final=n;}
  else{const m2=eTxt.match(/(\d+) ÷ (\d+) = (\d+)/);if(!m2)return null;
    const v=+m2[1],k=+m2[2],n=+m2[3];
    steps=[stp('사탕 수를 한 봉지에 들어 있는 사탕 수로 나누면 봉지 수가 나와요.',v+' ÷ '+k+' = □',n)];final=n;}
}
else if(sk==='23i'){
  const m=String(q.a).match(/^(\d+)\/(\d+)$/);if(!m)return null;
  const n1=+m[1],d1=+m[2];
  steps=[stpCh('기약분수는 분모와 분자의 공약수가 1뿐인 분수예요. 더 약분할 수 없는 분수를 골라요.','기약분수는 □')];final=concatNum(n1,d1);
}
else if(sk==='23j'){
  const mb=eTxt.match(/(\d+)[와과] (\d+)의 공배수/);
  const mw=eTxt.match(/(\d+)(?:은\(는\)|[은는]) 두 수의 공배수가 아니에요/);
  if(!mb||!mw)return null;
  const b=+mb[1],d=+mb[2],w=+mw[1],l=lcm(b,d);
  steps=[stp('공통분모는 두 분모의 공배수여야 해요. 먼저 최소공배수를 구해요.',J(b,'와과')+' '+d+'의 최소공배수는 □',l),
         stpCh('최소공배수의 배수는 모두 공통분모가 돼요. 보기 중에서 '+l+'의 배수가 아닌 수를 골라요.','공통분모가 될 수 없는 수는 □')];final=w;
}
else if(sk==='23k'){
  const aS=String(q.a),mt=txt.match(/세 수 (.+) 중 가장 (큰|작은) 수/),md=eTxt.match(/소수로 바꾸면 ([\d., ]+)(?:이에요|예요)/);if(!mt||!md)return null;
  const it=mt[1].split(', '),dc=md[1].split(', ');if(it.length!==3||dc.length!==3)return null;
  steps=[];
  it.forEach((t,i)=>{if(t.includes('/'))steps.push(stp((steps.length?'이 분수도':'세 수를 모두 소수로 바꿔서 비교해요. 분수를')+' 소수로 바꿔 봐요.',t+' = □',dc[i]));});
  steps.push(stpCh((steps.length?'이제 ':'')+dc.join(', ')+'의 크기를 비교해요.','가장 '+mt[2]+' 수는 □'));final=ansN;
  if(!aS.includes('/'))final=decFinalAny(aS);
}
else if(sk==='23l'){
  const mt=txt.match(/어제는 (\d+)\/(\d+)시간, 오늘은 (\d+)\/(\d+)시간/);if(!mt)return null;
  const a=+mt[1],b=+mt[2],c=+mt[3],d=+mt[4];
  const m=eTxt.match(/분모를 (\d+)(?:으로|로) 통분해요\. (\d+)\/(\d+) \+ (\d+)\/(\d+) = (\d+)\/(\d+)/);
  if(!m)return null;
  const L=+m[1],n1=+m[2],n2=+m[4],n=+m[6];
  const tail=fracRedSteps(n,L);
  steps=[stp('분모를 '+J(L,'이로')+' 통분해요. 첫 번째 분수를 바꿔 봐요.',a+'/'+b+' = □/'+L,n1),
         stp('두 번째 분수도 통분해요.',c+'/'+d+' = □/'+L,n2),
         stp('두 분자를 더해요.',n1+' + '+n2+' = □',n)].concat(tail.steps);
  final=tail.final;
}
else if(sk==='23m'){
  const mq=txt.match(/□ \+ (.+?) = (.+?)에서 □는\?/);if(!mq)return null;
  const cdS=mq[1],sumS=mq[2];
  const ml=eTxt.match(/분모를 (\d+)(?:으로|로) 맞춰/);if(!ml)return null;const L=+ml[1];
  const parseFrac=s=>{const mm=s.match(/^(?:(\d+) )?(\d+)(?:\/(\d+))?$/);if(!mm)return null;const w=+mm[1]||0,n=+mm[2],d=+(mm[3]||1);return (w*d+n)/d;};
  const sv=parseFrac(sumS),cv=parseFrac(cdS);if(sv===null||cv===null)return null;
  const sN=Math.round(sv*L),cN=Math.round(cv*L);
  if(Math.abs(sv*L-sN)>1e-9||Math.abs(cv*L-cN)>1e-9)return null;
  const x=sN-cN;
  const tail=fracRedSteps(x,L);
  steps=[stp('□ = '+sumS+' − '+cdS+ieyo(cdS)+'. 분모를 '+J(L,'이로')+' 맞춰요.',sumS+' = □/'+L,sN),
         stp(J(cdS,'을를')+' 분모 '+J(L,'이로')+' 바꾸면 분자는 □',cdS+' = □/'+L,cN),
         stp('분자를 빼요.',sN+' − '+cN+' = □',x)].concat(tail.steps);
  final=tail.final;
}
else if(sk==='23o'){
  const m=txt.match(/밑변이 (\d+) cm, 높이가 (\d+) cm인 삼각형과 넓이가 같은 직사각형/);if(!m)return null;
  const b=+m[1],h=+m[2],A=b*h/2;
  const me=eTxt.match(/직사각형은 가로 (\d+) cm, 세로 (\d+) cm/);if(!me)return null;
  const x=+me[1],y=+me[2];
  steps=[stp('삼각형의 넓이를 먼저 구해요.',b+' × '+h+' ÷ 2 = □',A),
         stp('가로 × 세로가 '+A+'인 직사각형의 가로를 찾아봐요.','가로는 □ cm',x),
         stp('세로도 써 봐요.','세로는 □ cm',y)];final=concatNum(x,y);
}
else if(sk==='23p'){
  const m=txt.match(/가\(밑변 (\d+) cm\)와 나\(밑변 (\d+) cm\)/);if(!m)return null;
  const a=+m[1],ak=+m[2],k=ak/a;
  steps=[stp('높이가 같으면 밑변이 2배, 3배가 될 때 넓이도 2배, 3배가 돼요. 나의 밑변은 가의 밑변의 몇 배일까요?','나의 밑변은 가의 □배예요',k)];final=k;
}
else if(sk==='24b'){
  const m=txt.match(/학생 (\d+)명이 모두 타려면 (\d+)인승 승합차/);if(!m)return null;
  const n=+m[1],k=+m[2],q=Math.floor(n/k),a=Math.ceil(n/k);
  steps=[stp('학생 수를 승합차 한 대에 탈 수 있는 수로 나눠요.',n+' ÷ '+k+'의 몫은 □',q),
         stp('남은 학생도 타야 하니까 올림해요.','필요한 승합차는 □대',a)];final=a;
}
else if(sk==='24c'){
  const m=txt.match(/([\d,]+)원으로 한 개에 ([\d,]+)원인 빵을 최대 몇 개까지/);if(!m)return null;
  const mm=+m[1].replace(/,/g,''),p=+m[2].replace(/,/g,''),a=Math.floor(mm/p);
  steps=[stp('빵 한 개의 값을 몇 번까지 낼 수 있는지 구해요.',nf(mm)+' ÷ '+nf(p)+'의 자연수 몫은 □',a)];final=a;
}
else if(sk==='24f'){
  const m=eTxt.match(/(\d+)의 (\d+)\/(\d+) = .* = (\d+)\(m\)를 사용했어요\. 남은 끈은 (\d+) − (\d+) = (\d+)\(m\)/);
  if(!m)return null;
  const L=+m[1],a=+m[2],b=+m[3],use=+m[4],rem=+m[7];
  steps=[stp('먼저 사용한 양을 구해요.',L+'의 '+a+'/'+b+' = □',use),
         stp('전체에서 사용한 양을 빼요.',L+' − '+use+' = □',rem)];final=rem;
}
else if(sk==='24g'){
  if(txt.includes('어떻게 나누나요')||txt.includes('무엇이라고 할까요'))return null;
  if(txt.includes('각의 크기는')){
    steps=[stp('선대칭도형에서 대응점을 이은 선분은 대칭축과 수직으로 만나요.','대응점을 이은 선분과 대칭축이 이루는 각은 □°',90)];final=90;
  }else if(txt.includes('몇 °돌렸을')||txt.includes('몇 도 돌렸을')){
    steps=[stp('점대칭도형은 반 바퀴 돌렸을 때 처음 도형과 완전히 겹쳐요. 한 바퀴는 360°예요. 반 바퀴는 몇 도일까요?','□° 돌리면 처음 도형과 완전히 겹쳐요',180)];final=180;
  }else if(txt.includes('선분 ㄱㅇ이')){
    const m=txt.match(/선분 ㄱㅇ이 (\d+) cm이면/);if(!m)return null;const d=+m[1];
    steps=[stp('대칭축은 대응점을 이은 선분을 똑같이 둘로 나누어요.',d+' × 2 = □',2*d)];final=2*d;
  }else if(txt.includes('대칭의 중심 ㅇ에서 점 ㄱ까지의 거리가')){
    const m=txt.match(/대칭의 중심 ㅇ에서 점 ㄱ까지의 거리가 (\d+) cm/);if(!m)return null;const d=+m[1];
    steps=[stp('대칭의 중심에서 각 대응점까지의 거리는 같아요.','대칭의 중심에서 대응점까지의 거리는 □ cm',d)];final=d;
  }else return null;
}
else if(sk==='24h'){
  const m=eTxt.match(/소수점 아래 자릿수는 (\d+)\+(\d+)=(\d+)자리/);if(!m)return null;
  const s1=+m[1],s2=+m[2],s=+m[3];
  const ds=decDigStepsAny(q.a,'소수점 아래 자릿수만큼 소수점을 찍어요. 답의 자리 숫자를 하나씩 써 봐요.');
  if(!ds)return null;
  steps=[stp('소수점 아래 자릿수를 더해요.',s1+' + '+s2+' = □자리',s)].concat(ds);
  final=decFinalAny(q.a);
}
else if(sk==='24i'){
  const m=eTxt.match(/([\d,]+) × ([\d.]+) = ([\d,]+)\(원\)/);if(!m)return null;
  const p=+m[1].replace(/,/g,''),w=+m[2],cost=+m[3].replace(/,/g,'');
  steps=[
    {text:'전체 값을 구하려면 1 kg의 값과 무게를 어떻게 해야 할까요?',eq:nf(p)+' □ '+w,choice:['×','÷','+'],ans:'×'},
    stp('1 kg의 값에 무게를 곱해서 구해요.',nf(p)+' × '+w+' = □',cost)
  ];final=cost;
}
else if(sk==='24k'){
  const m=txt.match(/눈이 (\d+)인 면과 마주 보는 면의 눈은 몇일까요\?/);if(!m)return null;
  const x=+m[1];
  steps=[stp('마주 보는 두 면의 눈의 수의 합은 7이에요.','7 − '+x+' = □',7-x)];final=7-x;
}
else if(sk==='24l'){
  const m=eTxt.match(/\((\d+) × (\d+) \+ (\d+)\) ÷ (\d+) = (\d+) ÷ \d+ = (\d+)\(점\)/);
  if(!m)return null;
  const a=+m[1],n=+m[2],x=+m[3],n1=+m[4],S=+m[5],b=+m[6];
  steps=[stp('먼저 원래 모둠의 점수 합을 구해요.',a+' × '+n+' = □',a*n),
         stp('들어온 사람의 점수를 더해요.',(a*n)+' + '+x+' = □',S),
         stp('전체 합을 사람 수로 나눠요.',S+' ÷ '+n1+' = □',b)];final=b;
}
else if(sk==='11a'||sk==='11b'){
  const m=txt.match(/^([삼사오육칠팔구])각(기둥|뿔)의 (면|모서리|꼭짓점)/);
  if(!m)return null;
  const n=KN_MAP[m[1]],kind=m[2],what=m[3];
  let eq,v,tx;
  if(kind==='기둥'){
    if(what==='면'){v=n+2;eq=n+' + 2 = □';tx='각기둥의 면은 밑면 2개와 옆면 '+n+'개예요.';}
    else if(what==='모서리'){v=3*n;eq='3 × '+n+' = □';tx='각기둥의 모서리는 밑면의 변 수의 3배예요.';}
    else{v=2*n;eq='2 × '+n+' = □';tx='각기둥의 꼭짓점은 밑면의 꼭짓점 수의 2배예요.';}
  }else{
    if(what==='면'){v=n+1;eq=n+' + 1 = □';tx='각뿔의 면은 밑면 1개와 옆면 '+n+'개예요.';}
    else if(what==='모서리'){v=2*n;eq='2 × '+n+' = □';tx='각뿔의 모서리는 밑면의 변 수의 2배예요.';}
    else{v=n+1;eq=n+' + 1 = □';tx='각뿔의 꼭짓점은 밑면의 꼭짓점 '+n+'개와 위의 꼭짓점 1개예요.';}
  }
  steps=[stp(tx,eq,v)];final=v;
}
else if(sk==='11d'){
  const m=eTxt.match(/(\d+)개예요/);
  if(!m)return null;
  const v=+m[1];
  if(txt.includes('밑면은 몇 개')){steps=[stp(/각뿔/.test(txt)?'각뿔은 아래쪽 면이 밑면이고, 위쪽은 옆면이 모두 한 점에서 만나요. 밑면은 몇 개일까요?':'각기둥의 밑면은 서로 평행하고 합동인 면이에요. 위와 아래를 살펴보면 몇 개일까요?','밑면은 □개',v)];final=v;}
  else if(txt.includes('옆면은 모두 몇 개')){steps=[stp('옆면의 개수는 밑면의 변의 수와 같아요.','옆면은 □개',v)];final=v;}
  else return null;
}
else if(sk==='11e'){
  const m=String(q.a).match(/(\d+)\s*[:대]\s*(\d+)/);
  if(!m)return null;
  const a=+m[1],b=+m[2];
  steps=[stp('비의 앞수를 써 봐요.','앞수는 □',a),stp('비의 뒷수를 써 봐요.','뒷수는 □',b)];final=concatNum(a,b);
}
else if(sk==='11f'){
  const m=txt.match(/(\d+)\s*:\s*(\d+)의 비율/);
  if(!m)return null;
  const a=+m[1],b=+m[2],g=gcd(a,b),a2=a/g,b2=b/g;
  steps=[stp(g>1?'약분해요. 분자와 분모를 '+J(g,'이로')+' 나눠요.':'이미 기약분수예요. 분자를 써 봐요.','분자는 □',a2),stp(g>1?'약분한 분모를 써 봐요.':'분모도 써 봐요.','분모는 □',b2)];final=concatNum(a2,b2);
}
else if(sk==='11g'){
  if(txt.includes('%를 소수')){
    steps=decDigStepsAny(String(q.a),'1% = 0.01이에요. 답의 자리 숫자를 하나씩 써 봐요.');
    if(!steps)return null;
    final=decFinalAny(String(q.a));
  }else if(txt.includes('/')){
    const m=txt.match(/비율 (\d+)\/(\d+)[을를] 백분율로/);
    if(!m)return null;
    const n=+m[1],d=+m[2],p=n/d*100;
    if(!Number.isInteger(p))return null;
    steps=[stp('분수를 백분율로 바꾸려면 100을 곱해요.',n+'/'+d+' × 100 = □',p)];final=p;
  }else{
    const m=txt.match(/비율 ([\d.]+)[을를] 백분율로/);
    if(!m)return null;
    const d=parseFloat(m[1]),p=Math.round(d*100);
    steps=[stp('소수를 백분율로 바꾸려면 100을 곱해요.',m[1]+' × 100 = □',p)];final=p;
  }
}
else if(sk==='11h'){
  const m0=eTxt.match(/([\d,]+) ÷ ([\d,]+) × 100 = (\d+)\(%\)/);
  if(m0){
    const x=+m0[1].replace(/,/g,''),T=+m0[2].replace(/,/g,''),pct=+m0[3];
    steps=[stp('비교하는 양을 기준량으로 나누고 100을 곱해요.',nf(x)+' ÷ '+nf(T)+' × 100 = □',pct)];final=pct;
  }else{
    const m1=eTxt.match(/([\d,]+) × ([\d.]+) = (\d+)/);
    if(!m1)return null;
    const base=+m1[1].replace(/,/g,''),dec=m1[2],n=+m1[3];
    steps=[stp('기준량에 비율을 곱해요.',nf(base)+' × '+dec+' = □',n)];final=n;
  }
}
else if(sk==='11i'){
  const m0=txt.match(/기준량이 ([\d,]+)이고 비율이 ([\d.]+)일 때 비교하는 양/);
  if(m0){
    const B=+m0[1].replace(/,/g,''),r=m0[2],V=B*parseFloat(r);
    if(!Number.isInteger(V))return null;
    steps=[stp('비교하는 양은 기준량에 비율을 곱한 값이에요.',nf(B)+' × '+r+' = □',V)];final=V;
  }else if(txt.includes('비율은 얼마일까요?')){
    steps=decDigStepsAny(String(q.a),'비교하는 양을 기준량으로 나눠요. 답의 자리 숫자를 하나씩 써 봐요.');
    if(!steps)return null;
    final=decFinalAny(String(q.a));
  }else{
    const m2=txt.match(/비교하는 양이 ([\d,]+)이고 비율이 ([\d.]+)일 때 기준량/);
    if(!m2)return null;
    const V=+m2[1].replace(/,/g,''),r=m2[2],B=V/parseFloat(r);
    if(!Number.isInteger(B))return null;
    steps=[stp('기준량은 비교하는 양을 비율로 나눈 값이에요.',nf(V)+' ÷ '+r+' = □',B)];final=B;
  }
}
else if(sk==='6zBase'){
  const m=txt.match(/비교하는 양이 ([\d,]+)이고 비율이 (0\.\d+)일 때 기준량/);
  if(!m)return null;
  const V=+m[1].replace(/,/g,''),k=m[2].length>3?100:10,d=Math.round(m[2]*k),B=V*k/d;
  if(!Number.isInteger(B))return null;
  steps=[stp('기준량은 (비교하는 양) ÷ (비율)로 구해요. 두 수에 똑같이 '+k+'을 곱해 자연수의 나눗셈으로 바꿔요.',nf(V)+' × '+k+' = □',V*k),stp('비율에도 '+k+'을 곱해요.',m[2]+' × '+k+' = □',d),stp('자연수의 나눗셈을 해요.',(V*k)+' ÷ '+d+' = □',B)];final=B;
}
else if(sk==='11j'){
  if(txt.includes('km²')){
    const m=txt.match(/넓이가 ([\d,]+) km²인 지역에 ([\d,]+)명이/);
    if(!m)return null;
    const A=+m[1].replace(/,/g,''),P=+m[2].replace(/,/g,''),k=P/A;
    if(!Number.isInteger(k))return null;
    steps=[stp('인구 밀도는 인구를 넓이로 나눈 값이에요.',nf(P)+' ÷ '+nf(A)+' = □',k)];final=k;
  }else{
    const m=txt.match(/(\d+)시간 동안 ([\d,]+) km/);
    if(!m)return null;
    const t=+m[1],d=+m[2].replace(/,/g,''),v=d/t;
    if(!Number.isInteger(v))return null;
    steps=[stp('속력은 간 거리를 시간으로 나눈 값이에요.',nf(d)+' ÷ '+t+' = □',v)];final=v;
  }
}
else if(sk==='11k'){
  const m=eTxt.match(/([\d,]+) ÷ ([\d,]+) × 100 = (\d+)\(%\)/);
  if(!m)return null;
  const x=+m[1].replace(/,/g,''),y=+m[2].replace(/,/g,''),pct=+m[3];
  steps=[stp('비교하는 양을 기준량으로 나누고 100을 곱해요.',nf(x)+' ÷ '+nf(y)+' × 100 = □',pct)];final=pct;
}
else if(sk==='11l'||sk==='11m'){
  if(txt.includes('?에 알맞은 수는 몇 %일까요?')){
    const ps=(String(q.pic||'').match(/(\d+)%/g)||[]).map(x=>+x.replace('%',''));
    if(ps.length!==3)return null;
    const s3=ps[0]+ps[1]+ps[2];
    steps=[stp('그래프에 보이는 세 비율을 먼저 더해요.',ps[0]+' + '+ps[1]+' + '+ps[2]+' = □',s3),stp('전체가 100%예요. 100에서 빼면 ?의 비율이 나와요.','100 − '+s3+' = □',100-s3)];final=100-s3;pic=true;
  }else{
    const m=eTxt.match(/(\d+) × (\d+)\/100 = (\d+)/);
    if(!m)return null;
    const T=+m[1],pct=+m[2],n=+m[3];
    steps=[stp('전체의 몇 %인지 먼저 확인해요.',T+' × '+fmtN(pct/100,2)+' = □',n)];final=n;pic=true;
  }
}
else if(sk==='11o'||sk==='11u'){
  let m=txt.match(/가로 (\d+) cm, 세로 (\d+) cm, 높이 (\d+) cm인 직육면체/);
  if(!m)m=txt.match(/가로 (\d+)개, 세로 (\d+)개, 높이 (\d+)층으로/);
  if(!m)return null;
  const a=+m[1],b=+m[2],h=+m[3],ab=a*b;
  steps=[stp('밑면의 넓이를 먼저 구해요.',a+' × '+b+' = □',ab),stp('밑면의 넓이에 높이를 곱해요.',ab+' × '+h+' = □',ab*h)];final=ab*h;
}
else if(sk==='11p'){
  const m=txt.match(/한 모서리(?:의 길이가|가) (\d+) cm인 정육면체의 부피/);
  if(!m)return null;
  const a=+m[1],a2=a*a;
  steps=[stp('한 면의 넓이를 먼저 구해요.',a+' × '+a+' = □',a2),stp('한 면의 넓이에 모서리를 곱해요.',a2+' × '+a+' = □',a2*a)];final=a2*a;
}
else if(sk==='11q'){
  const m=txt.match(/가로 (\d+) cm, 세로 (\d+) cm, 높이 (\d+) cm인 직육면체의 겉넓이/);
  if(!m)return null;
  const a=+m[1],b=+m[2],h=+m[3],p1=a*b,p2=b*h,p3=h*a,n=2*(p1+p2+p3);
  steps=[stp('합동인 면이 3쌍 있어요. 한 면의 넓이를 구해요.',a+' × '+b+' = □',p1),stp('두 번째 면의 넓이를 구해요.',b+' × '+h+' = □',p2),stp('세 번째 면의 넓이를 구해요.',h+' × '+a+' = □',p3),stp('세 면의 넓이 합에 2를 곱해요.','('+p1+' + '+p2+' + '+p3+') × 2 = □',n)];final=n;
}
else if(sk==='11r'){
  const m=txt.match(/한 모서리(?:의 길이가|가) (\d+) cm인 정육면체의 겉넓이/);
  if(!m)return null;
  const a=+m[1],a2=a*a;
  steps=[stp('한 면의 넓이를 먼저 구해요.',a+' × '+a+' = □',a2),stp('정육면체의 면은 6개로 모두 합동이에요.',a2+' × 6 = □',a2*6)];final=a2*6;
}
else if(sk==='11s'){
  const m0=txt.match(/(\d+) m³ = □ cm³/);
  if(m0){
    const k=+m0[1],n=k*1000000;
    steps=digSteps(n,'1 m³ = 1000000 cm³예요. 답의 자리 숫자를 하나씩 써 봐요.');
    if(!steps)return null;
    final=n;
  }else{
    const m1=txt.match(/([\d,]+) cm³ = □ m³/);
    if(!m1)return null;
    const n=+m1[1].replace(/,/g,''),k=n/1000000;
    if(!Number.isInteger(k))return null;
    steps=[stp('1000000 cm³ = 1 m³예요.',nf(n)+' ÷ 1000000 = □',k)];final=k;
  }
}
else if(sk==='11t'){
  const m=txt.match(/부피가 ([\d,]+) cm³이고 밑면의 가로가 (\d+) cm, 세로가 (\d+) cm/);
  if(!m)return null;
  const V=+m[1].replace(/,/g,''),a=+m[2],b=+m[3],ab=a*b;
  if(V%ab!==0)return null;
  steps=[stp('밑면의 넓이를 먼저 구해요.',a+' × '+b+' = □',ab),stp('부피를 밑면의 넓이로 나눠요.',nf(V)+' ÷ '+ab+' = □',V/ab)];final=V/ab;
}
else if(sk==='15t'){
  const m=eTxt.match(/^([삼사오육])각(기둥|뿔)의 (면|모서리|꼭짓점)의 수는 (\d+)개예요/);
  if(!m)return null;
  const n=KN_MAP[m[1]],kind=m[2],what=m[3],v=+m[4];
  let eq,tx,exp;
  if(kind==='기둥'){
    if(what==='면'){exp=n+2;eq=n+' + 2 = □';tx='각기둥의 면은 밑면 2개와 옆면 '+n+'개예요.';}
    else if(what==='모서리'){exp=3*n;eq='3 × '+n+' = □';tx='각기둥의 모서리는 밑면의 변 수의 3배예요.';}
    else{exp=2*n;eq='2 × '+n+' = □';tx='각기둥의 꼭짓점은 밑면의 꼭짓점 수의 2배예요.';}
  }else{
    if(what==='면'){exp=n+1;eq=n+' + 1 = □';tx='각뿔의 면은 밑면 1개와 옆면 '+n+'개예요.';}
    else if(what==='모서리'){exp=2*n;eq='2 × '+n+' = □';tx='각뿔의 모서리는 밑면의 변 수의 2배예요.';}
    else{exp=n+1;eq=n+' + 1 = □';tx='각뿔의 꼭짓점은 밑면의 꼭짓점 '+n+'개와 위의 꼭짓점 1개예요.';}
  }
  if(v!==exp)return null;
  steps=[stp(tx,eq,v)];final=v;pic=true;
}
else if(sk==='15v'){
  let A,B;
  if(txt.includes('비율을 분수로')){
    const m=eTxt.match(/파란색 (\d+)개, 기준\(빨간색\) (\d+)개/);
    if(!m)return null;
    B=+m[1];A=+m[2];
  }else{
    const m=eTxt.match(/(\d+)\s*:\s*(\d+)/);
    if(!m)return null;
    B=+m[1];A=+m[2];
  }
  steps=[stp('빨간색 사각형은 몇 개일까요?','빨간색 사각형은 □개',A),stp('파란색 사각형은 몇 개일까요?','파란색 사각형은 □개',B)];final=concatNum(B,A);pic=true;
}
else if(sk==='15w'){
  const m=eTxt.match(/전체 (\d+)칸 중 (\d+)칸/);
  if(!m)return null;
  const tot=+m[1],k=+m[2],pct=Math.round(k*100/tot);
  if(Math.abs(k*100/tot-pct)>1e-9)return null;
  steps=[stp('색칠한 칸이 전체의 몇 %인지 구해요.',k+' ÷ '+tot+' × 100 = □',pct)];final=pct;pic=true;
}
else if(sk==='15x'||sk==='15y'){
  const m=eTxt.match(/100 [−-] (\d+) [−-] (\d+) [−-] (\d+) = (\d+)/);
  if(!m)return null;
  const a=+m[1],b=+m[2],c=+m[3],pct=+m[4];
  if(a+b+c+pct!==100)return null;
  steps=[stp('보이는 세 비율을 먼저 더해요.',a+' + '+b+' + '+c+' = □',a+b+c),stp('전체가 100%예요. 100에서 빼면 물음표의 비율이 나와요.','100 − '+(a+b+c)+' = □',pct)];final=pct;pic=true;
}
else if(sk==='15z'){
  if(txt.includes('부피')){
    const m=eTxt.match(/(\d+) × (\d+) × (\d+) = (\d+)\(cm³\)/);
    if(!m)return null;
    const a=+m[1],b=+m[2],c=+m[3],v=+m[4];
    if(a*b*c!==v)return null;
    steps=[stp('부피는 가로 × 세로 × 높이예요.',a+' × '+b+' = □',a*b),stp('높이를 곱해요.',(a*b)+' × '+c+' = □',v)];final=v;pic=true;
  }else if(txt.includes('겉넓이')){
    const m=eTxt.match(/\((\d+)×(\d+) \+ (\d+)×(\d+) \+ (\d+)×(\d+)\) × 2 = (\d+)/);
    if(!m)return null;
    const a=+m[1],b=+m[2],b2=+m[3],c=+m[4],c2=+m[5],a2=+m[6],n=+m[7];
    if(b!==b2||c!==c2||a!==a2)return null;
    const p1=a*b,p2=b*c,p3=c*a;
    if(2*(p1+p2+p3)!==n)return null;
    steps=[stp('합동인 면이 3쌍 있어요. 한 면의 넓이를 구해요.',a+' × '+b+' = □',p1),stp('두 번째 면의 넓이를 구해요.',b+' × '+c+' = □',p2),stp('세 번째 면의 넓이를 구해요.',c+' × '+a+' = □',p3),stp('세 면의 넓이 합에 2를 곱해요.','('+p1+' + '+p2+' + '+p3+') × 2 = □',n)];final=n;pic=true;
  }else return null;
}
else if(sk==='16a'){
  const m=eTxt.match(/\((\d+)×(\d+) \+ (\d+)×(\d+) \+ (\d+)×(\d+)\) × 2 = (\d+)/);
  if(!m)return null;
  const a=+m[1],b=+m[2],b2=+m[3],c=+m[4],c2=+m[5],a2=+m[6],n=+m[7];
  if(b!==b2||c!==c2||a!==a2)return null;
  const p1=a*b,p2=b*c,p3=c*a;
  if(2*(p1+p2+p3)!==n)return null;
  steps=[stp('합동인 면이 3쌍 있어요. 한 면의 넓이를 구해요.',a+' × '+b+' = □',p1),stp('두 번째 면의 넓이를 구해요.',b+' × '+c+' = □',p2),stp('세 번째 면의 넓이를 구해요.',c+' × '+a+' = □',p3),stp('세 면의 넓이 합에 2를 곱해요.','('+p1+' + '+p2+' + '+p3+') × 2 = □',n)];final=n;pic=true;
}
else if(sk==='25a'){
  const m=String(q.a).match(/(\d+) ÷ (\d+)/);
  if(!m)return null;
  const x=+m[1],y=+m[2];
  const sm=x<y;
  steps=[stpCh('나누어지는 수가 나누는 수보다 '+(sm?'작으면':'크면')+' 몫이 1보다 '+(sm?'작아요':'커요')+'. 그런 식을 골라요.','몫이 1보다 '+(sm?'작은':'큰')+' 식은 □')];final=concatNum(x,y);
}
else if(sk==='25b'){
  const m=eTxt.match(/(\d+) ÷ (\d+) = /);
  if(!m)return null;
  const tail=fracRedSteps(+m[1],+m[2]);
  steps=tail.steps;final=tail.final;
}
else if(sk==='25c'){
  const m=txt.match(/(\d+)\/(\d+)[^0-9]+(\d+)명/);
  if(!m)return null;
  const a=+m[1],b=+m[2],n=+m[3];
  const dv=fracDivSteps(a,b,n,1,'분자끼리 곱해요.');
  steps=[stp(J(n,'이로')+' 나누는 것은 분자가 1인 분수를 곱하는 것과 같아요. 분모는 얼마일까요?','1/□',n)].concat(dv.steps);final=dv.final;
}
else if(sk==='25d'){
  const m=txt.match(/÷ (\d+)[을를]/);
  if(!m)return null;
  const n=+m[1];
  steps=[stp('자연수로 나누는 것은 1/(그 자연수)을 곱하는 것과 같아요.','1/□',n)];final=concatNum(1,n);
}
else if(sk==='25f'){
  const m=eTxt.match(/(\d+)\/(\d+) × (\d+) = /);
  if(!m)return null;
  const p=+m[1],qq=+m[2],n=+m[3],num=p*n;
  const tail=fracRedSteps(num,qq);
  steps=[stp('분자를 먼저 구해요.',p+' × '+n+' = □',num)].concat(tail.steps);final=tail.final;
}
else if(sk==='25g'){
  const m=String(q.a).match(/(\d+)\/(\d+) ÷ (\d+)/);
  if(!m)return null;
  const a=+m[1],b=+m[2],n=+m[3];
  const big=/가장 큰/.test(txt);
  steps=[stpCh('나누어지는 수가 모두 같아요. 나누는 수가 '+(big?'작을수록 몫이 커요':'클수록 몫이 작아요')+'. 나누는 수를 비교해서 골라요.','몫이 가장 '+(big?'큰':'작은')+' 식은 □')];final=concatNum(a,b,n);
}
else if(sk==='25i'||sk==='25j'){
  const m=eTxt.match(/(\d+) × (\d+) \+ (\d+) × (\d+) = (\d+)/);
  if(!m)return null;
  const x1=+m[1],y1=+m[2],x2=+m[3],y2=+m[4],ans=+m[5];
  if(x1*y1+x2*y2!==ans)return null;
  steps=[stp('한쪽 모서리들의 길이 합을 구해요.',x1+' × '+y1+' = □',x1*y1),stp('다른 쪽 모서리들도 더해요.',x2+' × '+y2+' = □',x2*y2),stp('두 합을 더해요.',(x1*y1)+' + '+(x2*y2)+' = □',ans)];final=ans;
}
else if(sk==='25m'){
  const m=eTxt.match(/나누어지는 수가 (\d+)분의 1배가 되면/);
  if(!m)return null;
  const k=m[1];
  steps=decDigStepsAny(String(q.a),'나누어지는 수가 '+k+'분의 1배가 되면 몫도 '+k+'분의 1배가 돼요. 답의 자리 숫자를 하나씩 써 봐요.');
  if(!steps)return null;
  final=decFinalAny(String(q.a));
}
else if(sk==='25o'){
  steps=decDigStepsAny(String(q.a),'몫의 소수점은 나누어지는 수의 소수점 위치에 맞춰 찍어요. 답의 자리 숫자를 하나씩 써 봐요.');
  if(!steps)return null;
  final=decFinalAny(String(q.a));
}
else if(sk==='25p'){
  const m=eTxt.match(/([\d.]+) [×÷] ([\d.]+) = ([\d.]+)/);
  if(!m)return null;
  const op=m[0].includes('×')?'×':'÷';
  steps=decDigStepsAny(String(q.a),m[1]+' '+op+' '+m[2]+(op==='×'?'의 곱을 구해요.':'의 몫을 구해요.')+' 답의 자리 숫자를 하나씩 써 봐요.');
  if(!steps)return null;
  final=decFinalAny(String(q.a));
}
else if(sk==='25r'){
  const m=txt.match(/([\d,]+) (kg|L|m)[을를] (\d+)명이/);
  if(!m)return null;
  steps=decDigStepsAny(String(q.a),'나누어떨어질 때까지 0을 내려 계산해요. '+m[1]+' ÷ '+m[3]+'의 몫을 구해요. 답의 자리 숫자를 하나씩 써 봐요.');
  if(!steps)return null;
  final=decFinalAny(String(q.a));
}
else if(sk==='25s'){
  const m=String(q.a).match(/([\d.]+) ÷ (\d+)/);
  if(!m||!q.ch||q.ch.length<2)return null;
  const big=txt.includes('1보다 큰');
  steps=[
    {text:'나누어지는 수와 나누는 수를 비교하면 몫이 1보다 큰지 작은지 알 수 있어요. 몫이 1보다 '+(big?'클':'작을')+' 때는 언제일까요?',eq:'나누어지는 수가 나누는 수보다 □',choice:['크다','작다','같다'],ans:big?'크다':'작다'},
    {text:'보기 식 중에서 조건에 맞는 식을 골라 봐요.',eq:'답은 □',choice:q.ch.slice(),ans:String(q.a)}
  ];
  final=ansN;
}
else if(sk==='25w'){
  const m=txt.match(/정가가 ([\d,]+)원인 물건을 (\d+)% 할인/);
  if(!m)return null;
  const P=+m[1].replace(/,/g,''),pc=+m[2],u=P/100;
  if(!Number.isInteger(u))return null;
  const dis=u*pc,ans=P-dis;
  if(dis>9999||ans>9999){
    const st1=[stp('정가를 100으로 나누면 1%의 값이에요.',nf(P)+' ÷ 100 = □',u)];
    const st2=dis>9999?digSteps(dis,'할인 금액의 자리 숫자를 하나씩 써 봐요.'):null;
    const st3=ans>9999?digSteps(ans,'할인한 가격의 자리 숫자를 하나씩 써 봐요.'):null;
    if(st2===null&&dis>9999)return null;
    if(st3===null&&ans>9999)return null;
    steps=st1;
    if(dis>9999)steps=steps.concat(st2);
    else steps.push(stp('1%의 값에 할인하는 %를 곱해요.',u+' × '+pc+' = □',dis));
    if(ans>9999)steps=steps.concat(st3);
    else steps.push(stp('정가에서 할인 금액을 빼요.',nf(P)+' − '+nf(dis)+' = □',ans));
    final=ans;
  }else{
    steps=[stp('정가를 100으로 나누면 1%의 값이에요.',nf(P)+' ÷ 100 = □',u),stp('1%의 값에 할인하는 %를 곱해요.',u+' × '+pc+' = □',dis),stp('정가에서 할인 금액을 빼요.',nf(P)+' − '+nf(dis)+' = □',ans)];final=ans;
  }
}
else if(sk==='25x'){
  const m=txt.match(/소금 (\d+) g을 물 (\d+) g에/);
  if(!m)return null;
  const S=+m[1],W=+m[2],T=S+W,pct=S/T*100;
  if(!Number.isInteger(pct))return null;
  steps=[stp('소금물의 양을 먼저 구해요.',S+' + '+W+' = □',T),stp('소금의 양을 소금물의 양으로 나누고 100을 곱해요.',S+' ÷ '+T+' × 100 = □',pct)];final=pct;
}
else if(sk==='25y'){
  const conv=[...eTxt.matchAll(/([\d./%]+) = (\d+)%/g)].map(x=>[x[1],+x[2]]),big=/가장 큰/.test(txt);
  if(conv.length!==3)return null;
  steps=[];
  for(const cv of conv)if(!cv[0].includes('%'))steps.push(stp('백분율로 바꾸면 얼마일까요?',J(cv[0],'은는')+' □%',cv[1]));
  steps.push(stpCh('이제 '+conv.map(cv=>cv[1]+'%').join(', ')+'의 크기를 비교해요.','가장 '+(big?'큰':'작은')+' 수는 □'));
  final=String(q.a).includes('.')?decFinalAny(String(q.a)):ansN;
}
else if(sk==='25aa'){
  const m=eTxt.match(/(\d+) \+ (\d+) = (\d+)\(%\)/);
  if(!m)return null;
  const p1=+m[1],p2=+m[2],ans=+m[3];
  if(p1+p2!==ans)return null;
  steps=[stp('두 항목의 비율을 더해요.',p1+' + '+p2+' = □',ans)];final=ans;pic=true;
}
else if(sk==='25ab'){
  const ms=[...eTxt.matchAll(/(\d+) × (\d+)\/100 = (\d+)명/g)].map(x=>[+x[1],+x[2],+x[3]]);
  const ma=eTxt.match(/차는 (\d+)명/);
  if(ms.length!==2||!ma)return null;
  if(ms[0][0]!==ms[1][0])return null;
  const T=ms[0][0],n1=ms[0][2],n2=ms[1][2],ans=+ma[1];
  if(n1-n2!==ans)return null;
  steps=[stp('첫 번째 항목의 수를 구해요.',T+' × '+ms[0][1]+' ÷ 100 = □',n1),stp('두 번째 항목의 수를 구해요.',T+' × '+ms[1][1]+' ÷ 100 = □',n2),stp('두 수의 차를 구해요.',n1+' − '+n2+' = □',ans)];final=ans;pic=true;
}
else if(sk==='25ad'){
  const m=eTxt.match(/(\d+) × (\d+)\/100 = (\d+)/);
  if(!m)return null;
  const L=+m[1],p=+m[2],n=+m[3];
  steps=[stp('전체의 몇 %인지 먼저 확인해요.',L+' × '+p+' ÷ 100 = □',n)];final=n;
}
else if(sk==='25ae'){
  const m=eTxt.match(/한 면의 넓이는 (\d+) ÷ 6 = (\d+)\(cm²\)이고, (\d+) × (\d+) = \d+이므로 한 모서리는 (\d+) cm/);
  if(!m)return null;
  const S=+m[1],a2=+m[2],a=+m[3],aB=+m[4],a3=+m[5];
  if(a!==aB||a!==a3||a*a!==a2||S/6!==a2)return null;
  steps=[stp('정육면체의 면은 6개로 모두 합동이에요.',S+' ÷ 6 = □',a2),stp('정사각형 한 면의 넓이가 '+a2+'예요. 어떤 수를 자기 자신과 곱하면 그 넓이가 될까요?','한 모서리는 □',a)];final=a;
}
else if(sk==='25ag'){
  const m=txt.match(/(\d+)배로 늘리면 (겉넓이|부피)는/);
  if(!m)return null;
  const k=+m[1],kind=m[2];
  if(kind==='겉넓이'){steps=[stp('한 면의 넓이는 모서리를 두 번 곱한 거예요.',k+' × '+k+' = □',k*k)];final=k*k;}
  else{steps=[stp('부피는 모서리를 세 번 곱해요. 먼저 두 번 곱해요.',k+' × '+k+' = □',k*k),stp('한 번 더 곱해요.',(k*k)+' × '+k+' = □',k*k*k)];final=k*k*k;}
}
else if(sk==='25ah'){
  const m=eTxt.match(/부피는 (\d+) × (\d+) × (\d+) = ([\d,]+)\(cm³\)이고, 1000 cm³가 1 L이므로 ([\d,]+) ÷ 1000 = (\d+)\(L\)/);
  if(!m)return null;
  const a=+m[1],b=+m[2],c=+m[3],v=+m[4].replace(/,/g,''),v2=+m[5].replace(/,/g,''),L=+m[6];
  if(a*b*c!==v||v!==v2||v/1000!==L)return null;
  steps=[stp('부피를 먼저 구해요.',a+' × '+b+' = □',a*b),stp('높이를 곱하고 1000으로 나누면 L가 돼요.',(a*b)+' × '+c+' ÷ 1000 = □',L)];final=L;
}
else if(sk==='25ai'){
  const m=txt.match(/가로 (\d+) cm, 세로 (\d+) cm, 높이 (\d+) cm인 상자에 한 모서리가 (\d+) cm인/);
  if(!m)return null;
  const X=+m[1],Y=+m[2],Z=+m[3],e=+m[4],nx=X/e,ny=Y/e,nz=Z/e;
  if(!Number.isInteger(nx)||!Number.isInteger(ny)||!Number.isInteger(nz))return null;
  const ans=nx*ny*nz;
  steps=[stp('가로에 몇 개가 들어갈까요?',X+' ÷ '+e+' = □',nx),stp('세로에 몇 개가 들어갈까요?',Y+' ÷ '+e+' = □',ny),stp('높이에 몇 개가 들어갈까요?',Z+' ÷ '+e+' = □',nz),stp('세 방향의 개수를 곱해요.',nx+' × '+ny+' × '+nz+' = □',ans)];final=ans;
}
else if(sk==='25aj'){
  const m=eTxt.match(/겉넓이는 ([\d,]+) cm²이고, 없는 윗면 (\d+) × (\d+) = ([\d,]+)\(cm²\)를 빼요\. ([\d,]+) [−-] ([\d,]+) = ([\d,]+)\(cm²\)/);
  if(!m)return null;
  const full=+m[1].replace(/,/g,''),a=+m[2],b=+m[3],ab=+m[4].replace(/,/g,''),full2=+m[5].replace(/,/g,''),ab2=+m[6].replace(/,/g,''),ans=+m[7].replace(/,/g,'');
  if(full!==full2||ab!==ab2||a*b!==ab||full-ab!==ans)return null;
  steps=[stp('없는 윗면의 넓이를 먼저 구해요.',a+' × '+b+' = □',ab),stp('전체 겉넓이에서 윗면을 빼요.',nf(full)+' − '+nf(ab)+' = □',ans)];final=ans;
}
else if(sk==='12a'){
  const m=txt.match(/1층에 (\d+)개, 2층에 (\d+)개, 3층에 (\d+)개/);
  if(!m)return null;
  const a=+m[1],b=+m[2],c=+m[3];
  steps=[stp('층마다 쌓은 개수를 모두 더해요.',a+' + '+b+' = □',a+b),stp('3층 것도 더해요.',(a+b)+' + '+c+' = □',a+b+c)];final=a+b+c;
}
else if(sk==='12b'){
  const m=eTxt.match(/각 칸의 수를 모두 더해요\. ([\d +]+) = (\d+)/);
  if(!m)return null;
  const ns=m[1].split('+').map(x=>+x.trim());
  if(ns.length<2)return null;
  steps=sumSteps(ns,'각 칸의 수를 모두 더해요.');final=ansN;
}
else if(sk==='12c'){
  const m=txt.match(/(\S+) : (\S+) = (\S+) : (\S+)/);
  if(!m)return null;
  const toks=[m[1],m[2],m[3],m[4]].map(x=>x.replace(/에서$/,''));
  const pos=toks.indexOf('□');
  if(pos<0)return null;
  const em=eTxt.match(/(\d+) × (\d+) = (\d+) × (\d+) \(=/);
  if(!em)return null;
  const x1=+em[1],y1=+em[2],x2=+em[3],y2=+em[4];
  if(x1*y1!==x2*y2)return null;
  const v=toks.map(s=>s==='□'?null:+s);
  let s1,s2,ans;
  if(pos===0){s1=v[1]*v[2];s2=s1/v[3];ans=s2;steps=[stp('외항의 곱과 내항의 곱은 같아요. 알려진 쪽을 먼저 곱해요.',v[1]+' × '+v[2]+' = □',s1),stp('곱을 나머지 수로 나눠요.',s1+' ÷ '+v[3]+' = □',s2)];}
  else if(pos===1){s1=v[0]*v[3];s2=s1/v[2];ans=s2;steps=[stp('외항의 곱과 내항의 곱은 같아요. 알려진 쪽을 먼저 곱해요.',v[0]+' × '+v[3]+' = □',s1),stp('곱을 나머지 수로 나눠요.',s1+' ÷ '+v[2]+' = □',s2)];}
  else if(pos===2){s1=v[0]*v[3];s2=s1/v[1];ans=s2;steps=[stp('외항의 곱과 내항의 곱은 같아요. 알려진 쪽을 먼저 곱해요.',v[0]+' × '+v[3]+' = □',s1),stp('곱을 나머지 수로 나눠요.',s1+' ÷ '+v[1]+' = □',s2)];}
  else{s1=v[1]*v[2];s2=s1/v[0];ans=s2;steps=[stp('외항의 곱과 내항의 곱은 같아요. 알려진 쪽을 먼저 곱해요.',v[1]+' × '+v[2]+' = □',s1),stp('곱을 나머지 수로 나눠요.',s1+' ÷ '+v[0]+' = □',s2)];}
  if(!Number.isInteger(ans))return null;
  final=ans;
}
else if(sk==='12d'){
  const m=eTxt.match(/(\d+)×(\d+)\s*:\s*(\d+)×(\d+) = /);
  if(!m)return null;
  const a=+m[1],k1=+m[2],b=+m[3],k2=+m[4];
  if(k1!==k2)return null;
  steps=[stp('비의 앞과 뒤에 같은 수를 곱해요. 앞의 수에 먼저 곱해요.',a+' × '+k1+' = □',a*k1),stp('뒤의 수에도 똑같이 곱해요.',b+' × '+k1+' = □',b*k1)];final=concatNum(a*k1,b*k1);
}
else if(sk==='12e'){
  if(txt.includes('/')){
    const m=txt.match(/1\/(\d+)\s*:\s*1\/(\d+)[을를] 가장 간단한/);
    if(!m)return null;
    const p=+m[1],qq=+m[2],g=gcd(p,qq),L=p*qq/g;
    steps=[stp('두 분모의 최소공배수 '+J(L,'을를')+' 두 분수에 곱해요. 앞의 수에 먼저 곱해요.','1/'+p+' × '+L+' = □',qq/g),stp('뒤의 수에도 똑같이 곱해요.','1/'+qq+' × '+L+' = □',p/g)];final=concatNum(qq/g,p/g);
  }else if(txt.includes('.')){
    const m=txt.match(/([\d.]+)\s*:\s*([\d.]+)[을를] 가장 간단한/);
    if(!m)return null;
    const a=Math.round(parseFloat(m[1])*10),b=Math.round(parseFloat(m[2])*10);
    steps=[stp('두 소수에 10을 곱해요.',m[1]+' × 10 = □',a),stp('뒤의 수에도 10을 곱해요.',m[2]+' × 10 = □',b)];final=concatNum(a,b);
  }else{
    const m=txt.match(/(\d+)\s*:\s*(\d+)[을를] 가장 간단한/);
    if(!m)return null;
    const ag=+m[1],bg=+m[2],g=gcd(ag,bg);
    steps=[stp('두 수를 최대공약수 '+J(g,'이로')+' 나눠요.',ag+' ÷ '+g+' = □',ag/g),stp('뒤의 수도 똑같이 나눠요.',bg+' ÷ '+g+' = □',bg/g)];final=concatNum(ag/g,bg/g);
  }
}
else if(sk==='12f'){
  const m=txt.match(/사탕 (\d+)개를 지수와 민수가 (\d+)\s*:\s*(\d+)의 비로 나누어 가지려고 해요\. (지수|민수)는 사탕을 몇 개/);
  if(!m)return null;
  const T=+m[1],a=+m[2],b=+m[3],who=m[4],share=who==='지수'?a:b,s=a+b,k=T/s;
  if(!Number.isInteger(k))return null;
  steps=[stp('전체를 몇 묶음으로 볼까요?',a+' + '+b+' = □',s),stp('한 묶음은 몇 개일까요?',T+' ÷ '+s+' = □',k),stp(J(who,'은는')+' '+share+'묶음을 가져요. 모두 몇 개일까요?',k+' × '+share+' = □',k*share)];final=k*share;
}
else if(sk==='12g'){
  const m=txt.match(/연필 (\d+)자루가 ([\d,]+)원일 때 연필 (\d+)자루/);
  if(!m)return null;
  const a=+m[1],ap=+m[2].replace(/,/g,''),b=+m[3],p=ap/a;
  if(!Number.isInteger(p))return null;
  steps=[stp('연필 1자루의 값을 먼저 구해요.',nf(ap)+' ÷ '+a+' = □',p),stp('1자루의 값에 자루 수를 곱해요.',nf(p)+' × '+b+' = □',p*b)];final=p*b;
}
else if(sk==='12h'){
  if(txt.includes('원주가')){
    const m=txt.match(/원주가 ([\d.]+) cm인 원의 지름/);
    if(!m)return null;
    const C=m[1],d=Math.round(parseFloat(C)*100/314);
    if(Math.abs(d*3.14-parseFloat(C))>0.011)return null;
    steps=[stp('지름 = 원주 ÷ 원주율이에요.',C+' ÷ 3.14 = □',d)];final=d;
  }else{
    steps=decDigStepsAny(String(q.a),'원주 = 지름 × 원주율이에요. 답의 자리 숫자를 하나씩 써 봐요.');
    if(!steps)return null;
    final=decFinalAny(String(q.a));
  }
}
else if(sk==='12i'){
  steps=decDigStepsAny(String(q.a),'원의 넓이 = 반지름 × 반지름 × 3.14예요. 답의 자리 숫자를 하나씩 써 봐요.');
  if(!steps)return null;
  final=decFinalAny(String(q.a));pic=true;
}
else if(sk==='12j'){
  const m=txt.match(/넓이가 ([\d.]+) cm²인 원의 반지름/);
  if(!m)return null;
  const A=m[1],r2=Math.round(parseFloat(A)*100/314);
  if(Math.abs(r2*3.14-parseFloat(A))>0.011)return null;
  const r=Math.round(Math.sqrt(r2));
  if(r*r!==r2)return null;
  steps=[stp('원의 넓이를 3.14로 나누면 (반지름) × (반지름)이 나와요.',A+' ÷ 3.14 = □',r2),stp('같은 수를 두 번 곱해서 '+r2+'가 되게 해요. 그 수가 반지름이에요.','반지름은 □',r)];final=r;
}
else if(sk==='12m'){
  if(txt.includes('옆면(직사각형)의 가로는')){
    steps=decDigStepsAny(String(q.a),'옆면의 가로는 밑면의 둘레(원주)와 같아요. 답의 자리 숫자를 하나씩 써 봐요.');
    if(!steps)return null;
    final=decFinalAny(String(q.a));
  }else if(txt.includes('옆면(직사각형)의 세로는')){
    const m=txt.match(/높이가 (\d+) cm, 밑면의 반지름이 (\d+) cm인 원기둥의 전개도에서 옆면\(직사각형\)의 세로/);
    if(!m)return null;
    const h=+m[1];
    steps=[stp('옆면의 세로는 원기둥의 높이와 같아요.','옆면의 세로는 □',h)];final=h;
  }else return null;
}
else if(sk==='12n'){
  const m1=txt.match(/반지름이 (\d+) cm인 구의 지름/);
  if(m1){
    const r=+m1[1];
    steps=[stp('구의 지름은 반지름의 2배예요.',r+' × 2 = □',2*r)];final=2*r;
  }else{
    const m2=txt.match(/지름이 (\d+) cm인 구의 반지름/);
    if(!m2)return null;
    const d=+m2[1];
    steps=[stp('구의 반지름은 지름의 반이에요.',d+' ÷ 2 = □',d/2)];final=d/2;
  }
}
else if(sk==='16b'){
  const m=eTxt.match(/칸에 쓴 수를 모두 더해요\. ([\d +]+) = (\d+)/);
  if(!m)return null;
  const ns=m[1].split('+').map(x=>+x.trim());
  if(ns.length<2)return null;
  steps=sumSteps(ns,'칸에 쓴 수를 모두 더해요.');final=ansN;pic=true;
}
else if(sk==='16c'){
  const m=eTxt.match(/가장 높은 수는 ([\d, ]+)이니까 ([\d +]+) = (\d+)/);
  if(!m)return null;
  const ns=m[1].split(',').map(x=>+x.trim());
  if(ns.length<2)return null;
  steps=sumSteps(ns,'줄마다 가장 높은 수를 더해요.');final=ansN;pic=true;
}
else if(sk==='16e'){
  const m=txt.match(/길이가 (\d+) cm인 끈을 (\d+)\s*:\s*(\d+)(?:으로|로) 나누었어요\. (가|나)의 길이/);
  if(!m)return null;
  const T=+m[1],a=+m[2],b=+m[3],who=m[4],share=who==='가'?a:b,s=a+b,unit=T/s;
  if(!Number.isInteger(unit))return null;
  steps=[stp('전체를 몇 묶음으로 볼까요?',a+' + '+b+' = □',s),stp('한 묶음은 몇 cm일까요?',T+' ÷ '+s+' = □',unit),stp(J(who,'은는')+' '+share+'묶음이에요. 몇 cm일까요?',unit+' × '+share+' = □',unit*share)];final=unit*share;pic=true;
}
else if(sk==='16f'){
  const mr=eTxt.match(/지름은 반지름의 2배인 (\d+) cm예요\. (\d+) × 3\.14 = ([\d.]+)/);
  if(mr){
    const d=+mr[1],d2=+mr[2],C=mr[3];
    if(d!==d2)return null;
    const r=d/2;
    const ds=decDigStepsAny(C,'원주 = 지름 × 3.14예요. 답의 자리 숫자를 하나씩 써 봐요.');
    if(!ds)return null;
    steps=[stp('지름은 반지름의 2배예요.',r+' × 2 = □',d)].concat(ds);final=decFinalAny(C);pic=true;
  }else{
    const md=eTxt.match(/\(원주\) = \(지름\) × \(원주율\) = (\d+) × 3\.14 = ([\d.]+)/);
    if(!md)return null;
    const C=md[2];
    steps=decDigStepsAny(C,'원주 = 지름 × 3.14예요. 답의 자리 숫자를 하나씩 써 봐요.');
    if(!steps)return null;
    final=decFinalAny(C);pic=true;
  }
}
else if(sk==='16i'){
  const m=eTxt.match(/반지름이 (\d+) cm이니까 (\d+) × 2 × 3\.14 = ([\d.]+)/);
  if(!m)return null;
  const r=+m[1],d=2*r,C=m[3];
  if(+m[2]!==r)return null;
  const ds=decDigStepsAny(C,'원주 = 지름 × 3.14예요. 답의 자리 숫자를 하나씩 써 봐요.');
  if(!ds)return null;
  steps=[stp('지름은 반지름의 2배예요.',r+' × 2 = □',d)].concat(ds);final=decFinalAny(C);pic=true;
}
else if(sk==='16k'){
  const mr=eTxt.match(/구의 반지름이 (\d+) cm이면 지름은 그 두 배인 (\d+) cm/);
  if(mr){
    const r=+mr[1],d=+mr[2];
    steps=[stp('구의 지름은 반지름의 2배예요.',r+' × 2 = □',d)];final=d;pic=true;
  }else{
    const md=eTxt.match(/구의 지름이 (\d+) cm이면 반지름은 그 반인 (\d+) cm/);
    if(!md)return null;
    const d=+md[1],r=+md[2];
    steps=[stp('구의 반지름은 지름의 반이에요.',d+' ÷ 2 = □',r)];final=r;pic=true;
  }
}
else if(sk==='26b'){
  const m=eTxt.match(/(\d+)\/(\d+) ÷ (\d+)\/(\d+) = /);
  if(!m)return null;
  const dv=fracDivSteps(+m[1],+m[2],+m[3],+m[4]);
  steps=dv.steps;final=dv.final;
}
else if(sk==='26c'){
  const aS=String(q.a);
  if(txt.includes('역수가')||/^□ × \d+ = 1/.test(txt)){ // 예전 오답 노트의 '역수' 문제도 풀이가 나와요
    const m=aS.match(/^1\/(\d+)$/);
    if(!m)return null;
    steps=[stp('자연수는 분모가 1인 분수로 보고 분자와 분모를 바꿔요.','분자는 □',1),stp('분모를 써 봐요.','분모는 □',+m[1])];final=concatNum(1,+m[1]);
  }else if(txt.includes('의 역수는?')||/^\d+(?:\/\d+)? × □ = 1/.test(txt)){
    if(txt.includes('/')){
      const m=aS.match(/^(\d+)\/(\d+)$/);
      if(m){steps=[stp('분자와 분모를 바꾼 수를 곱하면 1이 돼요.','분자는 □',+m[1]),stp('분모도 써 봐요.','분모는 □',+m[2])];final=concatNum(+m[1],+m[2]);}
      else{
        const n2=+aS;
        if(!Number.isInteger(n2)||n2<2)return null;
        steps=[stp('분자와 분모를 바꾼 수를 곱하면 1이 돼요.','분자는 □',n2),stp('분모도 써 봐요.','분모는 □',1)];final=n2;
      }
    }else{
      const m=txt.match(/^(\d+)(?:의 역수는\?| × □ = 1)/);
      if(!m)return null;
      const n=+m[1];
      if(n===1)return null;
      steps=[stp('자연수는 분모가 1인 분수로 바꿔요.','분자는 □',1),stp('분모를 써 봐요.','분모는 □',n)];final=concatNum(1,n);
    }
  }else return null;
}
else if(sk==='26d'){
  const m=eTxt.match(/□ = (\d+)\/(\d+) ÷ (\d+)\/(\d+) = /);
  if(!m)return null;
  const dv=fracDivSteps(+m[1],+m[2],+m[3],+m[4],'□는 '+m[1]+'/'+m[2]+' ÷ '+m[3]+'/'+m[4]+'로 구해요. 나누는 분수의 분자와 분모를 바꾸어 곱해요.');
  steps=dv.steps;final=dv.final;
}
else if(sk==='26f'){
  const m=eTxt.match(/(\d+)(?:\/(\d+))? ÷ (\d+)\/(\d+) = /);
  if(!m)return null;
  const dv=fracDivSteps(+m[1],m[2]?+m[2]:1,+m[3],+m[4]);
  steps=dv.steps;final=dv.final;
}
else if(sk==='26g'){
  const m=eTxt.match(/(\d+) ÷ (\d+)\/(\d+) = (\d+) × (\d+)(?:\/(\d+))? = (\d+)/);
  if(!m)return null;
  const N=+m[1],c=+m[2],d=+m[3],N2=+m[4],d2=+m[5],c2=m[6]?+m[6]:1,ans=+m[7];
  if(N2!==N||d2!==d||c2!==c)return null;
  steps=[stp('분수로 나눌 땐 나누는 분수를 뒤집어 곱해요.',N+' × '+d+' = □',N*d)];
  if(c>1)steps.push(stp('뒤집은 분수의 분모로 나눠요.',(N*d)+' ÷ '+c+' = □',ans));
  else if(N*d!==ans)return null;
  final=ans;
}
else if(sk==='26h'){
  const m=String(q.a).match(/(\d+) ÷ (\d+)\/(\d+)/);
  if(!m)return null;
  const N=+m[1],a=+m[2],b=+m[3];
  const big=/가장 큰/.test(txt);
  steps=[stpCh('나누어지는 수가 모두 같아요. 나누는 분수가 '+(big?'작을수록 몫이 커요':'클수록 몫이 작아요')+'. 나누는 분수를 비교해서 골라요.','몫이 가장 '+(big?'큰':'작은')+' 식은 □')];final=concatNum(N,a,b);
}
else if(sk==='26i'){
  const m=eTxt.match(/가장 큰 수를 찾으면 ([\d층, ]+)이에요/);
  if(!m)return null;
  const vs=m[1].split(',').map(x=>parseInt(x,10));
  if(vs.length<2||vs.some(v=>!Number.isInteger(v)))return null;
  steps=[];
  for(let i=0;i<vs.length;i++)steps.push(stp('앞에서 보면 각 세로줄에서 가장 높게 쌓인 층만 보여요.','왼쪽에서 '+(i+1)+'번째 줄은 □층',vs[i]));
  final=concatNum(...vs);pic=true;
}
else if(sk==='26j'){
  const m=txt.match(/한 모서리에 (\d+)개씩 쌓아/);
  if(!m)return null;
  const n=+m[1],kind=txt.match(/(한 면도 칠해지지 않은|한 면만 칠해진|두 면만 칠해진|세 면이 칠해진) 쌓기나무는 모두 몇 개/);
  if(!kind)return null;
  const mm=n-2;
  steps=[stp('한 모서리에서 양쪽 끝을 빼면 가운데가 남아요.',n+' − 2 = □',mm)];
  if(kind[1]==='세 면이 칠해진'){steps.push(stp('세 면이 칠해진 쌓기나무는 정육면체의 꼭짓점 자리에 있어요. 꼭짓점은 몇 개일까요?','세 면이 칠해진 쌓기나무는 □개',8));final=8;}
  else if(kind[1]==='두 면만 칠해진'){steps.push(stp('모서리마다 가운데가 있어요. 모서리는 12개예요.','12 × '+mm+' = □',12*mm));final=12*mm;}
  else if(kind[1]==='한 면만 칠해진'){const sq=mm*mm;steps.push(stp('한 면의 가운데를 구해요.',mm+' × '+mm+' = □',sq),stp('면이 6개예요.','6 × '+sq+' = □',6*sq));final=6*sq;}
  else{const sq=mm*mm;steps.push(stp('안쪽 한 층의 개수를 구해요.',mm+' × '+mm+' = □',sq),stp('안쪽은 모두 '+mm+'층이에요.',sq+' × '+mm+' = □',sq*mm));final=sq*mm;}
}
else if(sk==='26k'){
  const m=txt.match(/([\d.]+) ÷ ([\d.]+) = □ ÷ (\d+)에서/);
  if(!m)return null;
  const aS=m[1],bS=m[2],target=+m[3],b100=Math.round(parseFloat(bS)*100);
  let mult=null;
  if(target*100===10*b100)mult=10;
  else if(target===b100)mult=100;
  else return null;
  const ans=Math.round(parseFloat(aS)*mult);
  steps=[stp('나누어지는 수와 나누는 수에 똑같이 '+mult+'을 곱하면 몫은 그대로예요.',aS+' × '+mult+' = □',ans)];final=ans;
}
else if(sk==='26m'){
  const m=eTxt.match(/([\d.]+) ÷ ([\d.]+) = (\d+) ÷ (\d+) = (\d+)/);
  if(!m)return null;
  const AS=m[1],BS=m[2],A10=+m[3],B10=+m[4],ans=+m[5];
  if(Math.round(parseFloat(AS)*10)!==A10||Math.round(parseFloat(BS)*10)!==B10)return null;
  steps=[stp('나누어지는 수와 나누는 수에 똑같이 10을 곱해 자연수로 만들어요.',AS+' × 10 = □',A10),stp('나누는 수도 10을 곱해요.',BS+' × 10 = □',B10),stp('자연수의 나눗셈으로 계산해요.',A10+' ÷ '+B10+' = □',ans)];final=ans;
}
else if(sk==='26n'){
  const mq=txt.match(/밀가루 ([\d.]+) kg을 ([\d.]+) kg씩/);
  if(!mq)return null;
  const AS=mq[1],BS=mq[2],A10=Math.round(parseFloat(AS)*10),B10=Math.round(parseFloat(BS)*10);
  const me=eTxt.match(/몫은 (\d+)(?:이고|,) ?나머지는 (\d+)/);
  if(!me)return null;
  const qq=+me[1],rr=+me[2];
  if(qq!==Math.floor(A10/B10)||rr!==A10%B10)return null;
  steps=[stp('나누어지는 수와 나누는 수에 똑같이 10을 곱해 자연수로 만들어요.',AS+' × 10 = □',A10),stp('나누는 수도 10을 곱해요.',BS+' × 10 = □',B10)];
  if(txt.includes('몇 개까지 만들 수 있을까요?')){steps.push(stp('가득 채운 봉지는 몫만큼 만들 수 있어요.',A10+' ÷ '+B10+'의 몫은 □',qq));final=qq;}
  else if(txt.includes('남는 밀가루는 몇 kg일까요?')){steps.push(stp('나머지의 소수점은 원래 나누어지는 수의 소수점 위치에 맞춰 찍어요.',A10+' ÷ '+B10+'의 나머지는 □',rr));final=rr%10===0?rr/10:rr;}
  else return null;
}
else if(sk==='26p'){
  const m=eTxt.match(/([\d.]+) [×÷] ([\d.]+) = ([\d.]+)/);
  if(!m)return null;
  const op=m[0].includes('×')?'×':'÷';
  steps=decDigStepsAny(String(q.a),m[1]+' '+op+' '+m[2]+(op==='×'?'의 곱을 구해요.':'의 몫을 구해요.')+' 답의 자리 숫자를 하나씩 써 봐요.');
  if(!steps)return null;
  final=decFinalAny(String(q.a));
}
else if(sk==='26q'){
  const mq=txt.match(/([\d.]+) ÷ ([\d.]+)의 몫에 가장 가까운/),m=eTxt.match(/(\d+) ÷ (\d+) = (\d+)에 가까워요/);
  if(!mq||!m)return null;
  const AS=mq[1],BS=mq[2],rA=+m[1],rB=+m[2],ans=+m[3];
  steps=[];
  if(+AS!==rA)steps.push(stp('나누어지는 수를 어림해요.',J(AS,'은는')+' 약 □',rA));
  if(+BS!==rB)steps.push(stp(steps.length?'나누는 수도 어림해요.':'나누는 수를 어림해요.',J(BS,'은는')+' 약 □',rB));
  steps.push(stp('어림한 수로 나눠요.',rA+' ÷ '+rB+' = □',ans));final=ans;
}
else if(sk==='26r'){
  const m=eTxt.match(/([\d,]+) ÷ ([\d.]+) = ([\d,]+)\(원\)/);
  if(!m)return null;
  const price=+m[1].replace(/,/g,''),wS=m[2],unit=+m[3].replace(/,/g,'');
  const w10=Math.round(parseFloat(wS)*10),unit10=unit/10;
  if(unit%10!==0)return null;
  steps=[stp(wS+' kg은 0.1 kg이 '+w10+'개예요. 0.1 kg의 값을 먼저 구해요.',nf(price)+' ÷ '+w10+' = □',unit10)];
  if(unit>9999){
    const ds=digSteps(unit,'1 kg의 값의 자리 숫자를 하나씩 써 봐요.');
    if(!ds)return null;
    steps=steps.concat(ds);
  }else{
    steps.push(stp('10을 곱하면 1 kg의 값이에요.',unit10+' × 10 = □',unit));
  }
  final=unit;
}
else if(sk==='26s'){
  const m=String(q.a).match(/(\d+)[와과] (\d+)/);
  if(!m)return null;
  const x=+m[1],y=+m[2];
  if(txt.includes('외항')){steps=[stp('외항은 바깥쪽 두 수예요. 첫 번째 수를 써 봐요.','첫 번째 수는 □',x),stp('두 번째 수도 써 봐요.','두 번째 수는 □',y)];}
  else{steps=[stp('내항은 안쪽 두 수예요. 첫 번째 수를 써 봐요.','첫 번째 수는 □',x),stp('두 번째 수도 써 봐요.','두 번째 수는 □',y)];}
  final=concatNum(x,y);
}
else if(sk==='26t'){
  const m=eTxt.match(/(\d+)\s*:\s*(\d+)의 앞뒤 항에 (\d+)[을를] 곱한 (\d+)\s*:\s*(\d+)도/);
  if(!m)return null;
  const a=+m[1],b=+m[2],k=+m[3],ak=+m[4],bk=+m[5];
  if(a*k!==ak||b*k!==bk)return null;
  steps=[stp('비의 앞뒤 항에 같은 수를 곱해도 비율은 같아요.',a+' × '+k+' = □',ak),stp('뒤 항도 곱해요.',b+' × '+k+' = □',bk)];final=concatNum(a,b,ak,bk);
}
else if(sk==='26u'){
  const m1=eTxt.match(/전체 비의 합은 (\d+)\+(\d+)\+(\d+) = (\d+)이므로/);
  const m2=eTxt.match(/(\d+) × (\d+)\/(\d+) = (\d+)\(개\)/);
  if(!m1||!m2)return null;
  const a=+m1[1],b=+m1[2],c=+m1[3],s=+m1[4],T=+m2[1],share=+m2[2],s2=+m2[3],ans=+m2[4];
  if(a+b+c!==s||s2!==s||(T*share)%s!==0||(T*share)/s!==ans)return null;
  steps=[stp('비의 합을 먼저 구해요.',a+' + '+b+' + '+c+' = □',s),stp('전체에 비를 곱해요.',T+' × '+share+' = □',T*share),stp('비의 합으로 나눠요.',(T*share)+' ÷ '+s+' = □',ans)];final=ans;
}
else if(sk==='26v'){
  const m=eTxt.match(/\(가로\) \+ \(세로\) = (\d+) ÷ 2 = (\d+)\(cm\)이고, (\d+)\s*:\s*(\d+)(?:으로|로) 나누면 (가로|세로)는 (\d+) × (\d+)\/(\d+) = (\d+)\(cm\)/);
  if(!m)return null;
  const P=+m[1],half=+m[2],a=+m[3],b=+m[4],which=m[5],half2=+m[6],share=+m[7],s=+m[8],ans=+m[9];
  if(P/2!==half||half!==half2||a+b!==s||(half*share)%s!==0||(half*share)/s!==ans)return null;
  steps=[stp('둘레의 반이 가로와 세로의 합이에요.',P+' ÷ 2 = □',half),stp('비의 합을 구해요.',a+' + '+b+' = □',s),stp(which+'의 비만큼 곱해요.',half+' × '+share+' = □',half*share),stp('비의 합으로 나눠요.',(half*share)+' ÷ '+s+' = □',ans)];final=ans;
}
else if(sk==='26w'){
  const m=eTxt.match(/비의 차 (\d+)[−-](\d+) = (\d+)[이가] (\d+)개이므로 비 1이 (\d+)개예요\. 전체는 비의 합 (\d+)이므로 (\d+) × (\d+) = (\d+)\(개\)/);
  if(!m)return null;
  const a=+m[1],b=+m[2],df=+m[3],D=+m[4],unit=+m[5],s=+m[6],s2=+m[7],unit2=+m[8],ans=+m[9];
  if(a-b!==df||D/df!==unit||a+b!==s||s2!==s||unit2!==unit||s*unit!==ans)return null;
  steps=[stp('비의 차를 구해요.',a+' − '+b+' = □',df),stp('차에 해당하는 개수로 나누면 비 1이 몇 개인지 나와요.',D+' ÷ '+df+' = □',unit),stp('비의 합을 구해요.',a+' + '+b+' = □',s),stp('비의 합에 비 1의 개수를 곱해요.',s+' × '+unit+' = □',ans)];final=ans;
}
else if(sk==='26x'){
  const m=txt.match(/축척이 1\s*:\s*([\d,]+)인 지도에서 (\d+) cm인 거리/);
  if(!m)return null;
  const N=+m[1].replace(/,/g,''),mtr=+m[2],N100=N/100,ans=mtr*N100;
  steps=[stp('지도에서 1 cm는 실제로 '+nf(N)+' cm예요. 100 cm를 1 m로 바꾸어 몇 m인지 구해요.',nf(N)+' ÷ 100 = □',N100),stp('지도에서의 거리에 곱해요.',mtr+' × '+N100+' = □',ans)];final=ans;
}
else if(sk==='26y'){
  const m=txt.match(/톱니가 (\d+)개인 가 톱니바퀴와 톱니가 (\d+)개인 나 톱니바퀴가 맞물려 돌아가요\. 가 톱니바퀴가 (\d+)바퀴 도는 동안/);
  if(!m)return null;
  const a=+m[1],b=+m[2],x=+m[3],total=a*x,y=total/b;
  if(!Number.isInteger(y))return null;
  steps=[stp('맞물린 톱니의 수는 같아요. 가 톱니바퀴가 돌린 톱니 수를 구해요.',a+' × '+x+' = □',total),stp('나 톱니바퀴의 톱니 수로 나눠요.',total+' ÷ '+b+' = □',y)];final=y;
}
else if(sk==='26z'){
  const m=txt.match(/(\d+)배로 늘리면 원의 (넓이|둘레\(원주\))/);
  if(!m)return null;
  const k=+m[1],kind=m[2];
  if(kind==='넓이'){steps=[stp('원의 넓이는 반지름 × 반지름 × 3.14예요. 반지름이 '+k+'배면 넓이는 '+k+' × '+k+'배가 돼요.',k+' × '+k+' = □',k*k)];final=k*k;}
  else{steps=[stp('원주는 지름 × 3.14예요. 지름이 '+k+'배가 되면 원주는 몇 배가 될까요?','원주는 □배',k)];final=k;}
}
else if(sk==='26aa'){
  const m=eTxt.match(/원주는 (\d+) × 3\.14 = ([\d.]+)\(cm\)이므로 (\d+)바퀴는 ([\d.]+) × (\d+) = ([\d.]+)\(cm\)/);
  if(!m)return null;
  const d=+m[1],C1=m[2],t=+m[3],C1b=m[4],t2=+m[5],C2=m[6];
  if(C1!==C1b||t!==t2)return null;
  steps=[
    stp('한 바퀴 구르면 원주만큼 가요. 원주를 먼저 구해요.',d+' × 3.14 = □',C1),
    stp('이제 바퀴 수만큼 곱해요.',C1+' × '+t+' = □',C2)
  ];final=decFinalAny(C2);
}
else if(sk==='26ab'){
  const m=txt.match(/한 변이 (\d+) cm인 정사각형/);
  if(!m)return null;
  const a=+m[1];
  if(a%2!==0)return null;
  const r=a/2,r2=r*r;
  steps=[
    stp('가장 큰 원의 지름은 정사각형의 한 변과 같아요. 반지름을 구해요.',a+' ÷ 2 = □',r),
    stp('반지름끼리 곱해요.',r+' × '+r+' = □',r2),
    stp('원의 넓이 = 반지름 × 반지름 × 3.14예요.',r2+' × 3.14 = □',String(q.a))
  ];final=decFinalAny(String(q.a));pic=true;
}
else if(sk==='26ac'){
  if(txt.includes('반원의 둘레')){
    const m=txt.match(/반지름이 (\d+) cm인 반원의 둘레/);
    if(!m)return null;
    const r=+m[1],d=2*r,curve=fmtN(r*3.14,2);
    steps=[
      stp('반원의 둘레는 곡선 부분과 지름을 더한 거예요. 지름을 먼저 구해요.',r+' × 2 = □',d),
      stp('곡선 부분(원주의 반)은 '+curve+' cm예요. 지름을 더해요.',curve+' + '+d+' = □',String(q.a))
    ];final=decFinalAny(String(q.a));
  }else if(txt.includes('반원의 넓이')){
    const m=txt.match(/반지름이 (\d+) cm인 반원의 넓이/);
    if(!m)return null;
    const r=+m[1];
    steps=[
      stp('반원의 넓이는 원의 넓이의 반이에요. 반지름끼리 먼저 곱해요.',r+' × '+r+' = □',r*r),
      stp('원의 넓이('+(r*r)+' × 3.14)의 반을 구해요.',(r*r)+' × 3.14 ÷ 2 = □',String(q.a))
    ];final=decFinalAny(String(q.a));
  }else return null;
}
else if(sk==='26ad'){
  const m=txt.match(/반지름이 (\d+) cm인 큰 원 안에 반지름이 (\d+) cm인 작은 원/);
  if(!m)return null;
  const R=+m[1],r=+m[2];
  steps=[
    stp('큰 원의 넓이를 구하려면 반지름끼리 곱해요.',R+' × '+R+' = □',R*R),
    stp('작은 원도 반지름끼리 곱해요.',r+' × '+r+' = □',r*r),
    stp('큰 원의 넓이에서 작은 원의 넓이를 빼요.','('+(R*R)+' − '+(r*r)+') × 3.14 = □',String(q.a))
  ];final=decFinalAny(String(q.a));pic=true;
}
else if(sk==='26ae'){
  const m=txt.match(/넓이는 (\d+) cm², 원 밖에 꼭 맞게 그린 정사각형의 넓이는 (\d+) cm²/);
  if(!m)return null;
  const inn=+m[1],out=+m[2];
  if((inn+out)%2!==0)return null;
  steps=[stp('안쪽과 바깥쪽 정사각형의 넓이를 더해요.',inn+' + '+out+' = □',inn+out),stp('평균을 구해요. 2로 나눠요.',(inn+out)+' ÷ 2 = □',(inn+out)/2)];final=(inn+out)/2;
}
else if(sk==='26af'){
  const m=txt.match(/원주가 ([\d.]+) cm인 원의 반지름/);
  if(!m)return null;
  const C=m[1],d=Math.round(parseFloat(C)*100/314);
  if(Math.abs(d*3.14-parseFloat(C))>0.011)return null;
  const r=d/2;
  steps=[stp('지름 = 원주 ÷ 3.14예요.',C+' ÷ 3.14 = □',d),stp('반지름은 지름의 반이에요.',d+' ÷ 2 = □',r)];final=r;
}
else if(sk==='26ag'){
  const m=txt.match(/넓이가 ([\d.]+) cm²인 원의 지름/);
  if(!m)return null;
  const A=m[1],r2=Math.round(parseFloat(A)*100/314);
  if(Math.abs(r2*3.14-parseFloat(A))>0.011)return null;
  const r=Math.round(Math.sqrt(r2));
  if(r*r!==r2)return null;
  steps=[stp('원의 넓이를 3.14로 나누면 (반지름) × (반지름)이 나와요.',A+' ÷ 3.14 = □',r2),stp('같은 수를 두 번 곱해서 '+r2+'가 되게 해요. 그 수가 반지름이에요.','반지름은 □',r),stp('지름은 반지름의 2배예요.',r+' × 2 = □',2*r)];final=2*r;
}
else if(sk==='26ah'){
  const m=txt.match(/밑면의 반지름이 (\d+) cm, 높이가 (\d+) cm인 원기둥의 전개도에서 옆면\(직사각형\)의 넓이/);
  if(!m)return null;
  const r=+m[1],h=+m[2],d=2*r,C=fmtN(d*3.14,2);
  steps=[
    stp('옆면의 가로는 밑면의 둘레와 같아요. 지름을 먼저 구해요.',r+' × 2 = □',d),
    stp('옆면의 가로(밑면의 둘레)를 구해요.',d+' × 3.14 = □',C),
    stp('가로에 세로(높이)를 곱해요.',C+' × '+h+' = □',String(q.a))
  ];final=decFinalAny(String(q.a));
}
else if(sk==='26ai'){
  const m=txt.match(/가로 (\d+) cm, 세로 (\d+) cm인 직사각형을 세로 변을 기준으로 한 바퀴 돌려 원기둥을 만들었어요\. 이 원기둥의 (높이|밑면의 반지름)[는은] 몇 cm/);
  if(!m)return null;
  const W=+m[1],H=+m[2],which=m[3];
  if(which==='높이'){steps=[stp('돌리는 기준인 세로 변이 원기둥의 높이가 돼요.','원기둥의 높이는 □',H)];final=H;}
  else{steps=[stp('가로 변이 밑면의 반지름이 돼요.','밑면의 반지름은 □',W)];final=W;}
}
else if(sk==='26al'){
  const m=txt.match(/옆면의 가로가 ([\d.]+) cm예요/);
  if(!m)return null;
  const C=m[1],d=Math.round(parseFloat(C)*100/314);
  if(Math.abs(d*3.14-parseFloat(C))>0.011)return null;
  const r=d/2;
  steps=[stp('옆면의 가로는 밑면의 원주와 같아요. 지름을 먼저 구해요.',C+' ÷ 3.14 = □',d),stp('반지름은 지름의 반이에요.',d+' ÷ 2 = □',r)];final=r;
}
    else return null;
    if(!steps||!steps.length)return null;
    for(const s of steps){if(!String(s.eq).includes('□'))return null;if(s.choice){if(!s.choice.includes(s.ans))return null;}else{if(!/^\d+(?:\.\d+)?$/.test(s.ans)||String(s.ans).length>9)return null;}}
    const ansDec=String(q.a).replace(/,/g,'').match(/^-?\d+\.\d+(?=\s*[a-zA-Z가-힣%°()]*$)/);const ansCmp=ansDec?parseFloat(ansDec[0]):ansN;
    if(final===null||(final!==ansN&&Math.abs(Number(final)-ansCmp)>1e-6))return null;
    return {steps,vert,model,pic,final};
  }catch(e){return null;}
}
