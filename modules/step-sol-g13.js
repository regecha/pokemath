// ---- 1학년 단계 풀이 A유형(숫자 빈칸형) — town15-test ----
// 적용: 1g, 1n, 2a, 2i, 13e, 13f, 13g, 17e, 18c, 18d, 18h, 2c, 18f
//       + 혼합형 17c, 17i, 18a 중 숫자 답 변형(A 쪽)만. C 변형(단어 답)은 null.
// 연결: stepSol 맨 앞에 `var r=stepSolG1A(q); if(r) return r;` 1줄.
// 해당 스킬이면 {steps, vert, model, pic, final} 반환, 아니면 null.
// 규칙 (기존 stepSol과 동일): 모든 단계 답은 코드에서 직접 계산,
//   final===ansN 아니면 null, 단계 답은 숫자 문자열 4자리까지,
//   각 단계 식에는 □가 정확히 하나. 배틀 fast 모드·오답 재출현 큐는 건드리지 않음.
// 의존: 전역 wbKind, J, hasJong, stripTags (index.html에 이미 있음).
// 답이 숫자 1개가 아닌 스킬의 final 설계:
//   2c·18f(시+분): 정각이면 final=시, 30분이면 final=시*100+30 ("9시 30분"→930, ansN과 동일).
//   17e(두 수): final=첫째수*10+둘째수 ("7과 2"→72, ansN과 동일).
//   두 스킬 모두 시/첫째수 단계와 분/둘째수 단계를 각각 빈칸으로 채우게 함.
function stepSolG1A(q){
  try{
    if(!q||wbKind(q)!=='math')return null;
    const sk=q.sk;if(!sk)return null;
    const ansS=String(q.a).replace(/,/g,'').replace(/[^\d-]/g,'');const ansN=ansS===''?NaN:+ansS;if(!isFinite(ansN))return null;
    const txt=stripTags(String(q.q||''));
    const eTxt=stripTags(String(q.e||''));
    const stp=(text,eq,ans)=>({text,eq,ans:String(ans)});
    const NT=['','열','스물','서른','마흔','쉰','예순','일흔','여든','아흔'],NO=['','하나','둘','셋','넷','다섯','여섯','일곱','여덟','아홉'];
    // 두 수 크기 비교 공용: 1자리면 1단계, 2자리면 자리 비교 단계 + 답 쓰기 단계.
    // pre: 단계 문장 앞에 붙일 말(2a는 묶음 그림에서 두 수를 알려줌).
    const cmpPair=(a,b,big,pre)=>{
      const dir=big?'큰':'작은',ans=big?Math.max(a,b):Math.min(a,b);
      if(ans!==ansN)return null;
      const subj=J(a,'와과')+' '+b+' 중 더 '+dir+' 수는';
      if(a<10&&b<10){
        return [stp((pre||'')+'수를 순서대로 셀 때 뒤에 나오는 수가 더 커요.',subj+' □',ans)];
      }
      const t1=Math.floor(a/10),t2=Math.floor(b/10),o1=a%10,o2=b%10;
      if(t1!==t2){
        const w=big?Math.max(t1,t2):Math.min(t1,t2);
        return [stp((pre||'')+'10개씩 묶음의 수부터 비교해요. 묶음의 수 '+J(t1,'와과')+' '+t2+' 중 더 '+dir+' 쪽이 더 '+dir+' 수예요.',J(t1,'와과')+' '+t2+' 중 더 '+dir+' 수는 □',w),
                stp('이제 답을 써 봐요.',subj+' □',ans)];
      }
      const w=big?Math.max(o1,o2):Math.min(o1,o2);
      return [stp((pre||'')+'10개씩 묶음의 수가 둘 다 '+t1+(hasJong(String(t1))?'이에요':'예요')+'. 묶음의 수가 같으면 낱개의 수를 비교해요.',J(o1,'와과')+' '+o2+' 중 더 '+dir+' 수는 □',w),
              stp('이제 답을 써 봐요.',subj+' □',ans)];
    };
    let steps=null,model=false,pic=false,final=null;
    if(sk==='1g'||sk==='1n'){
      const m=txt.match(/(\d+)[와과] (\d+) 중 더 (큰|작은) 수/);if(!m)return null;
      const r=cmpPair(+m[1],+m[2],m[3]==='큰','');if(!r)return null;
      steps=r;model=true;final=ansN;
    }
    else if(sk==='2a'){
      // 문제문에 숫자가 없음. 비교 쌍은 선택지 ch(2개)에서 가져옴.
      if(txt.indexOf('더 큰 수는 어느 것일까요?')<0)return null;
      const chs=(q.ch||[]).map(Number);
      if(chs.length!==2||chs.some(v=>!Number.isInteger(v)||v<10||v>99)||chs[0]===chs[1])return null;
      const r=cmpPair(chs[0],chs[1],true,'묶음 그림의 두 수는 '+chs[0]+'와 '+chs[1]+(hasJong(String(chs[1]))?'이에요. ':'예요. '));if(!r)return null;
      steps=r;model=true;final=ansN;
    }
    else if(sk==='2i'){
      const m=txt.match(/다음 중 (짝|홀)수는\?/);if(!m)return null;
      const odd=m[1]==='홀',o=ansN%10;
      if(odd===(o%2===0))return null;
      const chs=(q.ch||[]).map(Number);
      if(chs.length!==4||chs.some(v=>!Number.isInteger(v)))return null;
      if(chs.filter(v=>(v%2===1)===odd).length!==1)return null;
      if(!chs.includes(ansN))return null;
      steps=[stp((odd?'홀수는 낱개의 수가 1, 3, 5, 7, 9 중 하나예요.':'짝수는 낱개의 수가 0, 2, 4, 6, 8 중 하나예요.')+' 보기에서 낱개의 수가 '+(odd?'홀수인':'짝수인')+' 수를 찾아봐요.','찾은 수의 낱개는 □개',o),
             stp('이제 답을 써 봐요.','다음 중 '+(odd?'홀수는':'짝수는')+' □',ansN)];
      final=ansN;
    }
    else if(sk==='13e'){
      const m=txt.match(/^(세모|네모|동그라미)[은는] 모두 몇 개일까요\?/);if(!m)return null;
      const nm=m[1];
      const em=eTxt.match(/(\d+)개예요/);if(!em||+em[1]!==ansN)return null;
      steps=[stp('그림에서 '+J(nm,'을를')+' 하나씩 짚어 세어 봐요.',J(nm,'은는')+' 모두 □개',ansN)];
      pic=true;final=ansN;
    }
    else if(sk==='13f'){
      const isV=txt.indexOf('뾰족한 부분')>=0,isL=txt.indexOf('곧은 선')>=0;
      if(!isV&&!isL)return null;
      const nm=(eTxt.match(/(세모|네모|동그라미)/)||[])[1];if(!nm)return null;
      if(nm==='동그라미'){if(ansN!==0)return null;}
      else{const em=eTxt.match(/(\d+)개예요/);if(!em||+em[1]!==ansN)return null;}
      const what=isV?'뾰족한 부분':'곧은 선',unit=isV?'군데':'개';
      steps=[stp(nm+'의 '+what+'을 하나씩 세어 봐요.',nm+'의 '+what+'은 □'+unit,ansN)];
      pic=true;final=ansN;
    }
    else if(sk==='13g'){
      if(txt.indexOf('짧은바늘')>=0){
        const m=eTxt.match(/(\d+)시일 때 짧은바늘은 (\d+)[을를] 가리키고, 긴바늘은 (\d+)[을를] 가리켜요/);if(!m)return null;
        const h=+m[1],s=+m[2],lg=+m[3];
        if(h!==ansN||s!==h||lg!==12)return null;
        steps=[stp('시계 중심에서 긴바늘의 끝을 따라가 보세요. 끝에 있는 숫자를 읽어요.','긴바늘이 가리키는 숫자는 □',12),
               stp('짧은바늘이 가리키는 숫자가 지금 몇 시인지 알려줘요.','짧은바늘이 가리키는 숫자는 □',h)];
        pic=true;final=h;
      }else if(txt.indexOf('긴바늘')>=0){
        if(ansN!==6)return null;
        steps=[stp('시계 중심에서 더 긴 바늘을 찾아요. 그 끝이 어느 숫자를 가리키나요?','긴바늘이 가리키는 숫자는 □',6)];
        pic=true;final=6;
      }else return null;
    }
    else if(sk==='17e'){
      const m=txt.match(/(\d+)[을를] 두 수로 가르려고 해요/);if(!m)return null;
      const t=+m[1];
      const em=eTxt.match(/(\d+)[과와] (\d+)[을를] 모으면 (\d+)/);if(!em)return null;
      const a=+em[1],b=+em[2],t2=+em[3];
      if(t2!==t||a+b!==t||a<1||a>9||b<1||b>9)return null;
      if(a*10+b!==ansN)return null;
      steps=[stp(t+'를 두 수로 가르려면 두 수를 모으면 '+t+'가 돼야 해요. 첫째 수를 써 봐요.','첫째 수는 □',a),
             stp('첫째 수 '+a+'에 몇을 더하면 '+J(t,'이가')+' 될까요?',a+' + □ = '+t,b)];
      model=true;final=a*10+b;
    }
    else if(sk==='18c'){
      const m=txt.match(/세 수 ([\d, ]+) 중 가장 (큰|작은) 수/);if(!m)return null;
      const arr=m[1].split(',').map(s=>+s.trim());
      if(arr.length!==3||arr.some(v=>!Number.isInteger(v)||v<10||v>99))return null;
      const big=m[2]==='큰',dir=big?'큰':'작은',ans=big?Math.max(...arr):Math.min(...arr);
      if(ans!==ansN)return null;
      const subj='세 수 '+arr.join(', ')+' 중 가장 '+dir+' 수는';
      const tens=arr.map(v=>Math.floor(v/10));
      const wT=big?Math.max(...tens):Math.min(...tens);
      const cand=arr.filter(v=>Math.floor(v/10)===wT);
      const s1=stp('10개씩 묶음의 수부터 비교해요. 묶음의 수는 '+tens.join(', ')+(hasJong(String(tens[tens.length-1]))?'이에요':'예요')+'.',tens.join(', ')+' 중 가장 '+dir+' 수는 □',wT);
      if(cand.length===1){
        steps=[s1,stp('10개씩 묶음이 '+wT+'개인 수가 답이에요. 이제 답을 써 봐요.',subj+' □',ans)];
      }else{
        const o1=cand[0]%10,o2=cand[1]%10,wO=big?Math.max(o1,o2):Math.min(o1,o2);
        steps=[s1,
          stp('묶음의 수가 같은 두 수는 낱개의 수를 비교해요.',J(o1,'와과')+' '+o2+' 중 더 '+dir+' 수는 □',wO),
          stp('이제 답을 써 봐요.',subj+' □',ans)];
      }
      final=ans;
    }
    else if(sk==='18d'){
      const m=txt.match(/숫자 카드 (\d+)[와과] (\d+)[을를] 한 번씩 써서 만들 수 있는 가장 (큰|작은) 두 자리 수/);if(!m)return null;
      const a=+m[1],b=+m[2],big=m[3]==='큰',hi=Math.max(a,b),lo=Math.min(a,b);
      const td=big?hi:lo,od=big?lo:hi,ans=td*10+od;
      if(ans!==ansN)return null;
      steps=[stp((big?'10개씩 묶음의 수가 커야 해요. 큰 수를 앞에 놓아요.':'10개씩 묶음의 수가 작아야 해요. 작은 수를 앞에 놓아요.'),'앞에 놓을 수는 □',td),
             stp('남은 수를 뒤에 놓아요.','뒤에 놓을 수는 □',od)];
      final=ans;
    }
    else if(sk==='18h'){
      const m=eTxt.match(/더해서 10이 되는 (\d+)[과와] (\d+)[을를] 먼저 더하면 10이에요\. 10 \+ (\d+) = (\d+)/);if(!m)return null;
      const x=+m[1],y=+m[2],z=+m[3],s=+m[4];
      if(x+y!==10||10+z!==s||s!==ansN)return null;
      steps=[stp(J(x,'와과')+' '+J(y,'을를')+' 먼저 더해 보세요. 두 수를 모으면 얼마일까요?',x+' + '+y+' = □',10),
             stp('10에 남은 수를 더해요.','10 + '+z+' = □',s)];
      model=true;final=s;
    }
    else if(sk==='2c'){
      let h=-1,min=-1,m=eTxt.match(/짧은바늘은 (\d+)[와과] (\d+) 사이에 있으니 (\d+)시 30분/);
      if(m){h=+m[1];if(+m[2]!==h%12+1||+m[3]!==h)return null;min=30;}
      else{m=eTxt.match(/짧은바늘이 (\d+)[을를] 가리키니 (\d+)시/);if(!m)return null;h=+m[1];if(+m[2]!==h)return null;min=0;}
      if(h<1||h>12)return null;
      const f=min===0?h:h*100+30;
      if(f!==ansN)return null;
      steps=[stp(min===30?('짧은바늘이 '+J(h,'와과')+' '+(h%12+1)+' 사이에 있어요. 지나온 숫자가 지금 몇 시인지 알려줘요.'):'짧은바늘이 가리키는 숫자가 지금 몇 시인지 알려줘요.','지금은 □시',h)];
      if(min===30)steps.push(stp('긴바늘이 6을 가리키면 몇 분일까요?','분은 □분',30));
      pic=true;final=f;
    }
    else if(sk==='18f'){
      let h=-1,min=-1,m=txt.match(/긴바늘이 6을, 짧은바늘이 (\d+)[와과] (\d+) 사이를 가리켜요/);
      if(m){h=+m[1];if(+m[2]!==h%12+1)return null;min=30;}
      else{m=txt.match(/긴바늘이 12를, 짧은바늘이 (\d+)[을를] 가리켜요/);if(!m)return null;h=+m[1];min=0;}
      if(h<1||h>12)return null;
      const f=min===0?h:h*100+30;
      if(f!==ansN)return null;
      steps=[stp(min===30?('긴바늘이 6이면 30분이에요. 짧은바늘은 '+J(h,'와과')+' '+(h%12+1)+' 사이에 있어요. 지나온 숫자가 지금 몇 시인지 알려줘요.'):'긴바늘이 12이면 정각이에요. 짧은바늘이 가리키는 숫자가 지금 몇 시인지 알려줘요.','지금은 □시',h)];
      if(min===30)steps.push(stp('긴바늘이 6을 가리키면 몇 분일까요?','분은 □분',30));
      model=true;final=f;
    }
    else if(sk==='17c'){
      // A 변형만: "공 모양인 물건은 모두 몇 개일까요?" C 변형("가장 많은 모양은?")은 null.
      const m=txt.match(/^(\S+ 모양)인 물건은 모두 몇 개일까요\?/);if(!m)return null;
      const k=m[1];
      const em=eTxt.match(/세어 보면 (\d+)개예요/);if(!em||+em[1]!==ansN)return null;
      steps=[stp(k+'인 물건만 하나씩 짚으며 세어 봐요.',J(k,'은는')+' 모두 □개',ansN)];
      pic=true;final=ansN;
    }
    else if(sk==='17i'||sk==='18a'){
      // A 변형만: "다음 수를 숫자로 쓰면? <b>스물다섯</b>" C 변형(우리말·한자어 읽기)은 단어 답이라 null.
      if(txt.indexOf('다음 수를 숫자로 쓰면?')<0)return null;
      const bm=String(q.q||'').match(/<b[^>]*>([^<]*)<\/b>/);if(!bm)return null;
      const w=bm[1].trim();
      let t=-1,o=-1;
      outer: for(let ti=1;ti<=9;ti++)for(let oi=0;oi<=9;oi++){if(NT[ti]+NO[oi]===w){t=ti;o=oi;break outer;}}
      if(t<0)return null;
      const n=t*10+o;
      if(n!==ansN)return null;
      if(sk==='17i'&&(n<11||n>49))return null;
      if(sk==='18a'&&(n<51||n>99))return null;
      const tw=NT[t],ow=NO[o],tv=t*10;
      if(o===0){
        steps=[stp(tw+'은 10이 '+t+'개예요. 숫자로 쓰면 얼마일까요?',tw+'은 □',tv)];
      }else{
        steps=[stp(tw+'은 10이 '+t+'개예요. 숫자로 쓰면 얼마일까요?',tw+'은 □',tv),
               stp(J(ow,'은는')+' 낱개 '+o+'개예요. '+tv+'에 '+J(o,'을를')+' 더해요.',tv+' + '+o+' = □',n)];
      }
      model=true;final=n;
    }
    else return null;
    if(!steps||!steps.length)return null;
    for(const s of steps){if(String(s.eq).split('□').length-1!==1||!/^\d+$/.test(s.ans)||String(s.ans).length>9)return null;}
    if(final===null||final!==ansN)return null;
    return {steps,vert:null,model,pic,final};
  }catch(e){return null;}
}

// ---- 1학년 단계 풀이 B유형 (식 고르기형: 17d·17h·18j) ----
// 기준: town15-test index.html (blob SHA 65627f55). 업로드 없음 — 테스트본 전용.
// 설계 ("틀린 계산 찾기" 방식): 답이 식 자체라 식을 통째로 고르게 하지 않고,
// 해당 식을 직접 계산해보는 단계를 두고 마지막 단계를 "계산 결과 비교"로 마무리.
//  - 17d 이야기에 알맞은 식 고르기: 이야기 계산(1단계) → 정답 식 계산(2단계, 이야기 답과 같은지 비교)
//  - 17h 틀린 계산 찾기: 틀린 식 직접 계산(1단계) → 식의 결과와 바른 값 중 고르기(2단계, 비교)
//  - 18j 계산 결과가 같은 식: 기준 식 계산(1단계) → 정답 식 계산(2단계, 기준 결과와 같은지 비교)
// 규칙 (기존 stepSol과 동일): 모든 단계 답은 코드에서 직접 계산, 단계 답은 숫자만·최대 4자리,
// 각 단계 식(eq)에는 □가 정확히 하나. 계산 검증 가드 실패 시 null 반환.
// 사용법 (병합 시): stepSol 맨 앞에 `var r=stepSolG1B(q); if(r) return r;` 1줄 추가.
// 전역 의존: stripTags, hasJong (index.html 전역 함수).
function stepSolG1B(q){
  try{
    if(!q||!q.sk||(q.sk!=='17d'&&q.sk!=='17h'&&q.sk!=='18j'))return null;
    if(q.iq||q.ko||q.en)return null;
    const stp=(text,eq,ans)=>({text:text,eq:eq,ans:String(ans)});
    const txt=stripTags(String(q.q||''));
    const calc=(a,op,b)=>op==='+'?a+b:a-b;
    // 식 문자열 파싱: "a + b = r" 또는 "a + b" → {a,op,b,w(적힌 결과, 없으면 null)}
    const parseEq=s=>{const m=String(s).match(/(\d+)\s*([+−])\s*(\d+)(?:\s*=\s*(\d+))?/);if(!m)return null;return{a:+m[1],op:m[2],b:+m[3],w:m[4]===undefined?null:+m[4]};};
    const sk=q.sk;

    // ---------- 17d: 이야기에 알맞은 식 고르기 ----------
    if(sk==='17d'){
      const ans=parseEq(q.a);if(!ans||ans.w===null)return null;
      let a,b,op;
      let m=txt.match(/(\d+)개와 .*? (\d+)개가 있어요\. 모두 몇 개인지 알아보는 식은\?/);
      if(m){a=+m[1];b=+m[2];op='+';}
      else{
        m=txt.match(/(\d+)개 있어요\. (\d+)개를 친구에게 주면 몇 개가 남는지 알아보는 식은\?/);
        if(!m)return null;a=+m[1];b=+m[2];op='−';
      }
      // 가드: 정답 식의 연산·피연산자가 이야기와 일치하고, 적힌 결과가 바른 계산과 일치해야 함
      if(ans.op!==op||ans.a!==a||ans.b!==b)return null;
      const v=calc(a,op,b);if(v!==ans.w)return null;
      if(v<0||v>9999)return null;
      const steps=[
        stp(op==='+'?'두 물건을 모두 합해 봐요.':'친구에게 준 뒤에 남은 수를 구해 봐요.',
            op==='+'?a+'개와 '+b+'개를 모두 합하면 □개':a+'개에서 '+b+'개를 주면 □개가 남아요',v),
        stp('알맞은 식 '+a+' '+op+' '+b+'를 직접 계산해 봐요. 이야기에서 구한 답과 같으면 알맞은 식이에요.',
            a+' '+op+' '+b+' = □',v)
      ];
      return {steps:steps,final:v,model:!!q.m};
    }

    // ---------- 17h: 틀린 계산 찾기 ----------
    if(sk==='17h'){
      const ans=parseEq(q.a);if(!ans||ans.w===null)return null;
      const v=calc(ans.a,ans.op,ans.b);
      if(v===ans.w)return null; // 정답 식이 실제로 틀린 식이 아니면 null
      // 가드: 보기가 4개이고, 틀린 식이 정답 하나뿐이어야 함 (애매한 문제 방지)
      const chs=q.ch||[];if(chs.length<4)return null;
      let wrong=0;
      for(let i=0;i<chs.length;i++){
        const p=parseEq(chs[i]);if(!p||p.w===null)return null;
        if(calc(p.a,p.op,p.b)!==p.w)wrong++;
      }
      if(wrong!==1)return null;
      const steps=[
        stp('틀린 식 '+ans.a+' '+ans.op+' '+ans.b+' = '+J(ans.w,'을를')+' 직접 계산해 봐요.',
            ans.a+' '+ans.op+' '+ans.b+' = □',v),
        stp('식에는 '+ans.w+(hasJong(String(ans.w))?'이라고':'라고')+' 적혀 있는데, 바르게 계산하면 '+v+(hasJong(String(v))?'이에요.':'예요.')+' 다르니까 이 식이 틀렸어요!',
            J(ans.w,'와과')+' '+v+' 중 바른 값은 □',v)
      ];
      return {steps:steps,final:v};
    }

    // ---------- 18j: 계산 결과가 같은 식 ----------
    if(sk==='18j'){
      const m=txt.match(/(\d+) \+ (\d+)[와과] 계산 결과가 같은 식은\?/);
      if(!m)return null;
      const a=+m[1],b=+m[2],s1=a+b;
      const ans=parseEq(q.a);if(!ans||ans.op!=='+')return null;
      const s2=ans.a+ans.b;
      if(s1!==s2)return null; // 정답 식의 결과가 기준 식과 다르면 null
      // 가드: 보기 중 기준 결과와 같은 식이 정답 하나뿐이어야 함
      const chs=q.ch||[];if(chs.length<4)return null;
      let match=0;
      for(let i=0;i<chs.length;i++){
        const p=parseEq(chs[i]);if(!p||p.op!=='+')return null;
        if(p.a+p.b===s1)match++;
      }
      if(match!==1)return null;
      const steps=[
        stp('먼저 '+a+' + '+b+'를 계산해 봐요.',a+' + '+b+' = □',s1),
        stp(ans.a+' + '+ans.b+'도 계산해 봐요. 결과가 '+a+' + '+b+'와 같으면 알맞은 식이에요.',
            ans.a+' + '+ans.b+' = □',s2)
      ];
      return {steps:steps,final:s1};
    }
    return null;
  }catch(e){return null;}
}

// ---- 몬스터디 1학년 단계 풀이 — C유형 (보기 고르기·순서형) ----
// 담당: 1o, 1p, 2r, 13a, 13b, 13c, 13d, 17a, 17f, 18k
//      + 혼합형 17c, 17i, 18a 중 숫자 답이 아닌 변형(C 쪽)만.
//      (17c/17i/18a의 숫자 답 변형은 A 담당 — 이 함수는 그 변형에 null을 반환한다.)
//
// 병합 방법: stepSol() 맨 앞(비숫자 답을 null 처리하는 가드보다 앞)에 디스패치
//   var r=stepSolG1C(q); if(r) return r;
// 를 넣는다. 이 함수는 가드를 우회하므로 자체 검증을 끝까지 한다.
//
// 단계 형식 (showStepSol 확장 필요 — 별도 패치 노트 참조):
//   숫자 단계: {text, eq, ans} — eq에 □ 하나, ans는 숫자 문자열(최대 4자리). 기존 키패드 그대로.
//   선택 단계: {text, eq, ans, choice:[...]} — eq에 □ 하나, ans는 choice 중 하나와 정확히 일치.
//     showStepSol은 선택 단계에서 키패드 대신 choice 버튼을 보여주고, 맞으면 다음 단계로 간다.
// 반환: {steps, model?, pic?, final} — final은 String(q.a) (단어·기호·이모지라 숫자가 아님).
//   stepSol 말단의 숫자 전용 검증(단계 답 숫자만·final===ansN)은 C 결과에는 적용하지 않는다.
//   대신 아래 finish()가 검증한다: 단계 수 1~4개, 모든 eq에 □ 정확히 하나,
//   숫자 단계 답은 숫자·4자리 이하, 선택 단계 choice는 서로 다른 2~4개·ans 포함,
//   모든 숫자 중간값은 코드에서 직접 계산해 답과 대조, final===String(q.a).
// 의존: stripTags, J, hasJong, wbKind (index.html 최상위 스코프에 이미 있음).
//   TENS/ONES/SINO/nat/sino는 1학년 문제 풀 블록 안에 있어 최상위에서 안 보이므로 여기서 따로 정의한다.
// 규칙: 키패드 4자리 제한은 숫자 단계에만 적용(선택 단계는 버튼이라 해당 없음).
//   배틀 fast 모드·오답 재출현 큐는 건드리지 않는다(호출부는 기존 stepSol 호출 그대로).
// 1단계짜리 스킬(13a/13b/13c): 쪼갤 과정이 없어 힌트 문장 + 보기 고르기 1단계로만 만든다.
//   억지로 중간 단계를 지어내지 않는다.
function stepSolG1C(q){
  try{
    if(!q||wbKind(q)!=='math')return null;
    const sk=q.sk;if(!sk)return null;
    const txt=stripTags(String(q.q||''));
    const eTxt=stripTags(String(q.e||''));
    const ansS=String(q.a);
    const ch=(q.ch||[]).map(String);
    const TENS=['','열','스물','서른','마흔','쉰','예순','일흔','여든','아흔'];
    const ONES=['','하나','둘','셋','넷','다섯','여섯','일곱','여덟','아홉'];
    const SINO=['','일','이','삼','사','오','육','칠','팔','구'];
    const nat=n=>TENS[Math.floor(n/10)]+ONES[n%10];
    const sino=n=>(n>=20?SINO[Math.floor(n/10)]:'')+'십'+SINO[n%10];
    const uniq=a=>[...new Set(a.map(String))];
    const num=(text,eq,ans)=>({text,eq,ans:String(ans)});
    const pick=(text,eq,ans,choice)=>({text,eq,ans:String(ans),choice:choice.map(String)});
    const okChoice=c=>{const u=uniq(c);return u.length>=2&&u.length<=4&&u.includes(ansS);};
    const finish=(steps,flags)=>{
      if(!steps||steps.length<1||steps.length>4)return null;
      for(const s of steps){
        if(!s||typeof s.text!=='string'||!s.text)return null;
        if(!s.eq||(String(s.eq).split('□').length-1)!==1)return null;
        if(s.choice){
          const u=uniq(s.choice);
          if(u.length<2||u.length>4||!u.includes(String(s.ans)))return null;
        }else{
          if(!/^\d+$/.test(String(s.ans))||String(s.ans).length>9)return null;
        }
      }
      return Object.assign({steps,final:ansS},flags||{});
    };

    // 1o — 많고 적음 비교하기: 두 수 비교(숫자) → 더 많은/적은 것 고르기
    if(sk==='1o'){
      const m=txt.match(/^(.+?)[은는] (\d+)(개|장), (.+?)[은는] (\d+)(개|장) 있어요\. 더 (많은|적은) 것은\?$/);
      if(!m)return null;
      const A=m[1],a=+m[2],B=m[4],b=+m[5],more=m[7]==='많은';
      const win=more?Math.max(a,b):Math.min(a,b);
      const winObj=more?(a>b?A:B):(a<b?A:B);
      if(winObj!==ansS||!okChoice(ch))return null;
      return finish([
        num('먼저 두 수를 비교해요.',J(a,'와과')+' '+b+' 중 더 '+(more?'큰':'작은')+' 수는 □',win),
        pick('수가 더 '+(more?'큰':'작은')+' 쪽이 더 '+(more?'많아요.':'적어요.')+' 고른 것을 눌러 봐요.','더 '+(more?'많은':'적은')+' 것은 □',ansS,ch)
      ],{model:true});
    }
    // 1p — 길이 비교하기(칸 수): 칸 수 비교(숫자) → 더 긴/짧은 띠 고르기
    if(sk==='1p'){
      const m=txt.match(/^띠 가는 (\d+)칸, 띠 나는 (\d+)칸이에요\. 더 (긴|짧은) 띠는\?$/);
      if(!m)return null;
      const a=+m[1],b=+m[2],long=m[3]==='긴';
      const win=long?Math.max(a,b):Math.min(a,b);
      const winSym=long?(a>b?'가':'나'):(a<b?'가':'나');
      if(winSym!==ansS||!okChoice(ch))return null;
      return finish([
        num('먼저 두 띠의 칸 수를 비교해요.',a+'칸과 '+b+'칸 중 더 '+(long?'많은':'적은')+' 칸 수는 □',win),
        pick('칸이 더 '+(long?'많은':'적은')+' 쪽이 더 '+(long?'길어요.':'짧아요.')+' 고른 것을 눌러 봐요.','더 '+(long?'긴':'짧은')+' 띠는 □',ansS,ch)
      ],{model:true});
    }
    // 2r — 규칙 찾기(모양 반복): 한 묶음 개수(숫자) → 다음 모양 고르기
    if(sk==='2r'){
      const em=eTxt.match(/^(\S+(?: \S+)*) 순서가 되풀이돼요\. 다음은 (\S+)\.$/);
      if(!em||em[2]!==ansS)return null;
      const unit=em[1].split(' ');
      if(unit.length<2||unit.length>3)return null;
      const qm=String(q.q||'').match(/<b[^>]*>([^<]*)<\/b>/);
      if(!qm)return null;
      const seq=qm[1].trim().split(/\s+/).filter(s=>s&&s!=='□');
      if(!seq.length)return null;
      for(let i=0;i<seq.length;i++)if(seq[i]!==unit[i%unit.length])return null;
      if(unit[seq.length%unit.length]!==ansS||!okChoice(ch))return null;
      return finish([
        num('처음부터 같은 모양이 되풀이돼요. 한 묶음은 몇 개인지 세어 봐요.','되풀이되는 한 묶음은 □개',unit.length),
        pick(unit.join(' ')+' 순서가 되풀이돼요. □ 자리에 넣을 모양을 골라 봐요.','다음에 올 모양은 □',ansS,ch)
      ],{});
    }
    // 13a — 모양 이름 알아보기: 특징 힌트 + 이름 고르기 (1단계; 쪼갤 과정 없음)
    if(sk==='13a'){
      if(txt!=='이 모양의 이름은 무엇일까요?')return null;
      const em=eTxt.match(/^(.+? 모양)이에요\. (.+)$/);
      if(!em||em[1]!==ansS||!okChoice(ch))return null;
      return finish([
        pick(em[2]+' 이 모양의 이름을 골라 봐요.','이 모양의 이름은 □',ansS,ch)
      ],{pic:true});
    }
    // 13b — 같은 모양의 물건 찾기: 특징 힌트 + 모양 이름 고르기 (1단계)
    if(sk==='13b'){
      const qm=txt.match(/^(.+?)[와과] 같은 모양은 어느 것일까요\?$/);
      if(!qm)return null;
      const em=eTxt.match(/^(.+?)[은는] (.+? 모양)이에요\. (.+)$/);
      if(!em||em[1]!==qm[1]||em[2]!==ansS||!okChoice(ch))return null;
      return finish([
        pick(em[3]+' '+J(qm[1],'와과')+' 같은 모양을 골라 봐요.',J(qm[1],'와과')+' 같은 모양은 □',ansS,ch)
      ],{pic:true});
    }
    // 13c — 굴러가는/쌓는 모양: 특징 힌트 + 기호(가/나/다) 고르기 (1단계)
    //   가·나·다 중 어느 모양이 무엇인지는 그림에만 있어 코드가 알 수 없다.
    //   그래서 "다른 모양을 먼저 고르는" 중간 단계는 만들 수 없다.
    if(sk==='13c'){
      const QQ=['어느 쪽으로 굴려도 잘 굴러가는 모양은?','평평한 부분만 있어서 높이 쌓기 좋은 모양은?','평평한 부분과 둥근 부분이 모두 있는 모양은?'];
      if(QQ.indexOf(txt.replace(/ 면/g,' 부분'))<0||!eTxt)return null; // 예전 오답 노트의 '평평한 면'도 읽어요
      if(!/^[가나다]$/.test(ansS)||!okChoice(ch))return null;
      return finish([
        pick(eTxt+' 그림에서 그 모양을 찾아 골라 봐요.',txt.replace(/\?$/,'')+' □',ansS,ch)
      ],{pic:true});
    }
    // 13d — 모양 알아보기(세모·네모·동그라미): 뾰족한 곳 세기(숫자) → 모양 고르기
    if(sk==='13d'){
      if(txt!=='이 모양은 무엇일까요?')return null;
      const NM={'세모':3,'네모':4,'동그라미':0};
      if(!(ansS in NM))return null;
      let n;
      const m1=eTxt.match(/뾰족한 곳이 (\d+)개이고 곧은 선이 (\d+)개예요/);
      if(m1){n=+m1[1];if(+m1[2]!==n)return null;}
      else if(eTxt.indexOf('뾰족한 곳이 없고')===0){n=0;}
      else return null;
      if(NM[ansS]!==n||!okChoice(ch))return null;
      return finish([
        num('그림을 보며 뾰족한 곳을 하나씩 세어 봐요.','뾰족한 곳은 □개',n),
        pick(n===0?'뾰족한 곳이 없고 둥글게 이어져 있어요. 이 모양을 골라 봐요.':'뾰족한 곳이 '+n+'개이고 곧은 선도 '+n+'개예요. 이 모양을 골라 봐요.','이 모양은 □',ansS,ch)
      ],{pic:true});
    }
    // 17a — 몇째인지 알아보기: 몇 번째인지 확인(숫자) → 그 자리 동물 고르기
    if(sk==='17a'){
      const ORD=['첫째','둘째','셋째','넷째','다섯째','여섯째','일곱째','여덟째','아홉째'];
      const m=txt.match(/^(앞|뒤)에서 (\S+) 동물은 어느 것일까요\?$/);
      if(!m)return null;
      const k=ORD.indexOf(m[2]);
      if(k<0||!okChoice(ch))return null;
      return finish([
        num(m[1]+'에서부터 하나, 둘, 셋… 하고 세어요. 찾을 동물은 몇 번째예요?','찾을 동물은 □번째',k+1),
        pick(m[1]+'에서부터 세어 '+(k+1)+'번째 자리에 있는 동물을 골라 봐요.',m[1]+'에서 '+(k+1)+'번째 동물은 □',ansS,ch)
      ],{pic:true});
    }
    // 17f — 식의 값 비교하기: 식 계산(숫자) → 비교하는 말 고르기
    if(sk==='17f'){
      const m=txt.match(/^(\d+) ([+−]) (\d+)의 값과 (\d+)[을를] 비교하면\?$/);
      if(!m)return null;
      const a=+m[1],op=m[2],b=+m[3],c=+m[4];
      const v=op==='+'?a+b:a-b;
      const A1='앞의 값이 더 커요',A2='앞의 값이 더 작아요',A3='두 값이 같아요';
      const want=v>c?A1:v<c?A2:A3;
      if(want!==ansS||!okChoice(ch)||ch.length!==3)return null;
      const em=eTxt.match(/^(\d+) [+−] (\d+) = (\d+)\./);
      if(em&&+em[3]!==v)return null;
      return finish([
        num('먼저 식의 값을 구해요.',a+' '+op+' '+b+' = □',v),
        pick(v+'와 '+c+'를 비교해 봐요. 앞의 값이 더 크면 "앞의 값이 더 커요", 더 작으면 "앞의 값이 더 작아요", 같으면 "두 값이 같아요".','두 값을 비교하면 □',ansS,ch)
      ],{});
    }
    // 18k — 규칙에서 되풀이되는 부분: 한 묶음 개수(숫자) → 한 묶음 고르기
    if(sk==='18k'){
      if(txt!=='처음부터 되풀이되는 규칙의 한 묶음은?')return null;
      const em=eTxt.match(/^(\S+) (\S+) (\S+) 순서가 처음부터 되풀이되고 있어요\.$/);
      if(!em)return null;
      const unit=[em[1],em[2],em[3]];
      if(unit.join('')!==ansS||!okChoice(ch))return null;
      return finish([
        num('처음 세 개를 한 묶음으로 묶어 봐요. 한 묶음은 몇 개인지 세어 봐요.','한 묶음은 □개',3),
        pick(unit.join(' ')+' 순서가 처음부터 되풀이돼요. 이 한 묶음을 골라 봐요.','되풀이되는 한 묶음은 □',ansS,ch)
      ],{pic:true});
    }
    // 17c C변형 — 가장 많은 모양: 가장 많은 개수(숫자) → 모양 고르기
    //   숫자 답 변형("공 모양인 물건은 모두 몇 개일까요?")은 A 담당 → null.
    if(sk==='17c'){
      if(txt!=='가장 많은 모양은 어느 것일까요?')return null;
      const em=eTxt.match(/^모양별로 세어 보면 (.+?)예요\. 가장 많은 것은 (.+?)이에요\.$/);
      if(!em||em[2]!==ansS)return null;
      const pairs=[...em[1].matchAll(/(\S+ 모양) (\d+)개/g)];
      if(pairs.length!==3)return null;
      const counts=pairs.map(p=>({name:p[1],n:+p[2]}));
      const mx=Math.max(...counts.map(c=>c.n));
      if(counts.filter(c=>c.n===mx).length!==1)return null; // 최다 동점 → 애매해서 null
      const win=counts.find(c=>c.n===mx);
      if(!win||win.name!==ansS||!okChoice(ch))return null;
      return finish([
        num('모양별로 하나씩 세어 봐요. 가장 많은 모양은 몇 개인지 찾아봐요.','가장 많은 모양은 □개',mx),
        pick(em[1]+'예요. 가장 많은 모양을 골라 봐요.','가장 많은 모양은 □',ansS,ch)
      ],{pic:true});
    }
    // 17i C변형 — 수를 우리말로 읽기: 묶음·낱개 세기(숫자) → 우리말 읽기 고르기
    //   숫자 답 변형("다음 수를 숫자로 쓰면?")은 A 담당 → null.
    if(sk==='17i'){
      if(txt.indexOf('우리말로 바르게 읽은 것은?')<0)return null;
      const m=txt.match(/^(\d+)[을를] 우리말로 바르게 읽은 것은\?$/);
      if(!m)return null;
      const n=+m[1],t=Math.floor(n/10),o=n%10;
      if(nat(n)!==ansS||!okChoice(ch))return null;
      const steps=[num('10개씩 묶음이 몇 개인지 세어 봐요.','10개씩 묶음은 □개',t)];
      if(o>0)steps.push(num('낱개는 몇 개인지 세어 봐요.','낱개는 □개',o));
      steps.push(pick(o>0
        ?('10개씩 묶음 '+t+'개는 "'+TENS[t]+'", 낱개 '+o+'개는 "'+ONES[o]+'"'+(hasJong(ONES[o])?'이에요':'예요')+'. 합쳐서 읽은 것을 골라 봐요.')
        :('10개씩 묶음 '+t+'개는 "'+TENS[t]+'"이에요. 낱개가 없어서 이것만 읽으면 돼요. 골라 봐요.'),
        '우리말로 읽으면 □',ansS,ch));
      return finish(steps,{model:true});
    }
    // 18a C변형 — 한자어로 읽기: 고유어→숫자(숫자) → 한자어 읽기 고르기
    //   숫자 답 변형("다음 수를 숫자로 쓰면?")은 A 담당 → null.
    if(sk==='18a'){
      if(txt.indexOf('같은 수를 한자어로 읽은 것은?')<0&&txt.indexOf('같은 수는 어느 것일까요?')<0)return null;
      const em=eTxt.match(/^(.+?) = (\d+) = (.+?)\./);
      if(!em)return null;
      const word=em[1],n=+em[2];
      if(sino(n)!==ansS||em[3]!==ansS)return null;
      if(txt.indexOf('“'+nat(n)+'”')<0)return null;
      const t=Math.floor(n/10),o=n%10;
      const tensWord=t>=2?SINO[t]+'십':'십';
      if(!okChoice(ch))return null;
      const steps=[num(o>0
        ?('"'+TENS[t]+'"은 '+(t*10)+', "'+ONES[o]+'"'+(o===1?'는':'은')+' '+o+(hasJong(String(o))?'이에요':'예요')+'. 숫자로 쓰면 얼마일까요?')
        :('"'+TENS[t]+'"은 '+(t*10)+'이에요. 숫자로 쓰면 얼마일까요?'),
        '"'+word+'"'+(hasJong(word)?'은':'는')+' 숫자로 □',n)];
      steps.push(pick(o>0
        ?('10개씩 묶음 '+t+'개는 "'+tensWord+'", 낱개 '+o+'개는 "'+SINO[o]+'"'+(hasJong(SINO[o])?'이라고도':'라고도')+' 읽어요. 합쳐서 읽은 것을 골라 봐요.')
        :('10개씩 묶음 '+t+'개는 "'+tensWord+'"이라고도 읽어요. 낱개가 없어서 더 붙일 말이 없어요. 골라 봐요.'),
        '같은 수는 □',ansS,ch));
      return finish(steps,{model:true});
    }
    if(sk==='17k'){
      const m=txt.match(/^(.+?)[와과] (.+?) 중 더 (.+?) 것은\?$/);
      if(m){
        const ch0=(q.ch||[]).map(String);
        if(ch0.length>=2&&ch0.includes(String(q.a))){
          return {steps:[{text:`${J(m[1],'와과')} ${m[2]}의 크기를 떠올려 비교해 봐요.`,eq:`더 ${m[3]} 것은 □`,ans:String(q.a),choice:ch0}],final:String(q.a)};
        }
      }
    }
    return null;
  }catch(e){return null;}
}

// 질문에서 단계 풀이를 뽑아요. 없으면 null(→ 기존 해설 흐름 그대로).
// ---- 2학년 단계 풀이 A조 (숫자형 복합: 4d·4k·4l·13p·20g·3m□m□cm 변형·13t 숫자 변형) ----
// 기준: town16-test index.html (복사본 town16-test-A). 업로드 없음 — 테스트본 전용.
// 설계 (1학년 2c·17e 선례 재사용): 답이 숫자 2개(시+분, m+cm)라 final은 답 숫자를 이어붙인 값
//   ("7시 5분"→75, "8 m 85 cm"→885, "1 m 30 cm"→130 — q.a에서 숫자만 뽑은 ansN과 동일).
//   각 단계 답은 코드에서 직접 계산하고 해설(e)·문제문과 대조, 틀리면 null.
// 규칙 (기존 stepSol과 동일): 단계 답은 숫자만·최대 4자리, 각 단계 식(eq)에 □ 정확히 하나,
//   final===ansN 아니면 null. 배틀 fast 모드·오답 재출현 큐는 건드리지 않음.
// 연결: stepSol 맨 앞에 `var r=stepSolG2A(q); if(r) return r;` 1줄 추가.
// 의존: 전역 wbKind, J, stripTags (index.html에 이미 있음).
function stepSolG2A(q){
  try{
    if(!q||wbKind(q)!=='math')return null;
    const sk=q.sk;if(!sk)return null;
    const ansS=String(q.a).replace(/,/g,'').replace(/[^\d-]/g,'');const ansN=ansS===''?NaN:+ansS;if(!isFinite(ansN))return null;
    const txt=stripTags(String(q.q||''));
    const eTxt=stripTags(String(q.e||''));
    const stp=(text,eq,ans)=>({text,eq,ans:String(ans)});
    const concatN=(a,b)=>+(String(a)+String(b)); // 답 숫자 이어붙이기 ("7"+"5"→75)
    let steps=null,model=false,pic=false,final=null;
    if(sk==='4d'){
      const am=String(q.a).match(/^(\d+)시 (\d+)분$/);if(!am)return null;
      const h=+am[1],m=+am[2];
      const em=eTxt.match(/긴바늘이 가리키는 숫자 × 5 = 분 → (\d+)×5=(\d+)분/);if(!em)return null;
      if(+em[2]!==m||+em[1]*5!==m||m%5!==0||m<5||m>55||h<1||h>12)return null;
      if(eTxt.indexOf(`${h}시 ${m}분`)<0)return null;
      steps=[stp('긴바늘이 가리키는 숫자에 5를 곱하면 분이 돼요.',em[1]+' × 5 = □',m),
             stp('짧은바늘이 지난 숫자가 지금 몇 시인지 알려줘요.','지금은 □시',h)];
      pic=true;final=concatN(h,m);
    }
    else if(sk==='4k'){
      const qm=txt.match(/^(\d+) m (\d+) cm ([+−]) (\d+) m (\d+) cm = \?$/);if(!qm)return null;
      const am=+qm[1],ac=+qm[2],sym=qm[3],bm=+qm[4],bc=+qm[5];
      const em=eTxt.match(/(\d+)([+−])(\d+)=(\d+)\(m\), (\d+)([+−])(\d+)=(\d+)\(cm\)/);if(!em)return null;
      if(+em[1]!==am||em[2]!==sym||+em[3]!==bm||+em[5]!==ac||em[6]!==sym||+em[7]!==bc)return null;
      const M=+em[4],C=+em[8];
      if(sym==='+'){if(am+bm!==M||ac+bc!==C||ac+bc>=100)return null;}
      else{if(am-bm!==M||ac-bc!==C||bc>ac||bm>=am)return null;}
      if(M<1||C<0||C>99)return null;
      steps=[stp('m는 m끼리 '+(sym==='+'?'더해요.':'빼요.'),am+' '+sym+' '+bm+' = □',M),
             stp('cm는 cm끼리 '+(sym==='+'?'더해요.':'빼요.'),ac+' '+sym+' '+bc+' = □',C)];
      final=C===0?M:concatN(M,C);
    }
    else if(sk==='4l'){
      const qm=txt.match(/^(\d+)시(?: (\d+)분)?에 시작해서 (\d+)시(?: (\d+)분)?에 끝났어요\. 걸린 시간은 몇 시간 몇 분일까요\?$/);if(!qm)return null;
      const h1=+qm[1],m1=qm[2]?+qm[2]:0,h2=+qm[3],m2=qm[4]?+qm[4]:0;
      const am=String(q.a).match(/^(\d+)시간(?: (\d+)분)?$/);if(!am)return null;
      const dhA=+am[1],dmA=am[2]?+am[2]:0;
      if(h2<=h1||m2<m1)return null;
      const dh=h2-h1,dm=m2-m1;
      if(dh!==dhA||dm!==dmA)return null;
      if(m1%10!==0||m2%10!==0||dh<1||dh>3||eTxt.indexOf(String(q.a))<0)return null;
      steps=[stp('끝난 시각에서 시작한 시각을 빼요. 먼저 시간끼리 빼요.',h2+' − '+h1+' = □',dh),
             stp('이번에는 분끼리 빼요.',m2+' − '+m1+' = □',dm)];
      final=dm===0?dh:concatN(dh,dm);
    }
    else if(sk==='13p'){
      const em=eTxt.match(/가까운 큰 눈금\((\d+)\)에서 작은 눈금 (\d+)칸을 더 가면 (.+?)예요/);if(!em)return null;
      const big=+em[1],sc=+em[2],ansTxt=em[3];
      if(ansTxt!==String(q.a))return null;
      const v=big+sc*10;
      if(v<20||v>190||v%10!==0||v%50===0||sc<1||sc>4)return null;
      const fm=t=>t<100?`${t} cm`:`1 m ${t-100} cm`;
      if(fm(v)!==String(q.a))return null;
      steps=[stp('줄자에서 화살표보다 왼쪽에 있는 가까운 큰 눈금을 찾아봐요.','가까운 큰 눈금은 □ cm',big),
             stp('큰 눈금에서 작은 눈금 몇 칸을 더 가면 화살표에 닿을까요?','작은 눈금은 □칸',sc),
             stp('작은 눈금 1칸은 10 cm예요.',sc+' × 10 = □',sc*10)];
      if(v<100)steps.push(stp('큰 눈금에 작은 눈금을 더해요.',big+' + '+(sc*10)+' = □',v));
      else steps.push(stp('100 cm는 1 m예요. '+v+' cm는 1 m와 몇 cm일까요?','1 m □ cm',v-100));
      pic=true;final=v;
    }
    else if(sk==='20g'){
      const em=eTxt.match(/(.+?) = (\d+) cm, (.+?) = (\d+) cm이니까 cm로 바꾸어 빼요\. (\d+) − (\d+) = (\d+)\(cm\)/);if(!em)return null;
      const mcA=em[1],A=+em[2],mcB=em[3],B=+em[4];
      if(+em[5]!==A||+em[6]!==B)return null;
      const d=+em[7];
      if(A-B!==d||d<=0)return null;
      const mc=cm=>{const mm=Math.floor(cm/100),cc=cm%100;return mm?(cc?`${mm} m ${cc} cm`:`${mm} m`):`${cc} cm`;};
      if(mc(A)!==mcA||mc(B)!==mcB||mc(d)!==String(q.a))return null;
      const qm=txt.match(/^끈 가는 (.+?), 끈 나는 (.+?)예요\. 가는 나보다 얼마나 더 길까요\?$/);if(!qm)return null;
      if(qm[1]!==mcA||qm[2]!==mcB)return null;
      steps=[stp('끈 가는 '+mcA+'를 cm로 바꾸면 몇 cm일까요?',mcA+' = □ cm',A),
             stp('끈 나는 '+mcB+'를 cm로 바꾸면 몇 cm일까요?',mcB+' = □ cm',B),
             stp('cm로 바꾼 두 길이를 빼요.',A+' − '+B+' = □',d)];
      if(d>=100){
        if(d%100===0)steps.push(stp('100 cm는 1 m예요. '+d+' cm는 몇 m일까요?',d+' cm는 □ m',Math.floor(d/100)));
        else steps.push(stp('100 cm는 1 m예요. '+d+' cm는 몇 m 몇 cm일까요?',Math.floor(d/100)+' m □ cm',d%100));
      }
      final=d<100?d:(d%100===0?Math.floor(d/100):concatN(Math.floor(d/100),d%100));
    }
    else if(sk==='3m'){
      // "□ cm" 변형은 기존 main stepSol이 처리하므로 여기서는 "□ m □ cm" 변형만.
      const qm=txt.match(/^(\d+) cm = □ m □ cm$/);if(!qm)return null;
      const n=+qm[1];
      const em=eTxt.match(/100 cm = 1 m이니까 (\d+) cm = (\d+) m (\d+) cm/);if(!em)return null;
      if(+em[1]!==n)return null;
      const m=+em[2],cm=+em[3];
      if(m*100+cm!==n||m<1||m>9||cm<1||cm>99)return null;
      steps=[stp('1 m는 100 cm예요. 100 cm를 몇 번 모으면 '+(m*100)+' cm가 될까요?','100 × □ = '+(m*100),m),
             stp('남은 cm를 구해요.',n+' − '+(m*100)+' = □',cm)];
      final=concatN(m,cm);
    }
    else if(sk==='13t'){
      // 숫자 변형만 ("몇 명 더 많을까요?"): 두 수는 해설(e)에 있음. 단어 변형(가장 많은/적은)은 null 유지.
      const qm=txt.match(/(\S+)[은는] (\S+)보다 몇 명 더 많을까요\?$/);if(!qm)return null;
      const hi=qm[1],lo=qm[2];
      const em=eTxt.match(/(\S+) (\d+)명, (\S+) (\d+)명이니까 (\d+) − (\d+) = (\d+)\(명\) 더 많아요/);if(!em)return null;
      if(em[1]!==hi||em[3]!==lo)return null;
      const v1=+em[2],v2=+em[4];
      if(+em[5]!==v1||+em[6]!==v2)return null;
      const d=+em[7];
      if(v1-v2!==d||d!==ansN||d<=0||v1<2||v1>9||v2<2||v2>9)return null;
      steps=[stp('그래프에서 '+hi+' 위의 ○를 세어 봐요.',J(hi,'은는')+' □명',v1),
             stp('그래프에서 '+lo+' 위의 ○를 세어 봐요.',J(lo,'은는')+' □명',v2),
             stp('몇 명 더 많은지 빼요.',v1+' − '+v2+' = □',d)];
      pic=true;final=d;
    }
    else return null;
    if(!steps||!steps.length)return null;
    for(const s of steps){if(String(s.eq).split('□').length-1!==1||!/^\d+$/.test(s.ans)||String(s.ans).length>9)return null;}
    if(final===null||final!==ansN)return null;
    return {steps,vert:null,model,pic,final};
  }catch(e){return null;}
}


// ---- 몬스터디 2학년 단계 풀이 — B조 (식 고르기형) ----
// 담당: 3o, 19f, 19h, 20d, 20e
// 1학년 B유형(17d·17h·18j) 패턴 재사용:
//   3o = 17d형(식의 뜻 → 계산 → 고르기), 19h·20d = 17h형(틀린 식 직접 계산 → 결과 비교),
//   19f·20e = 18j형(두 식 각각 계산 → 더 큰/작은 쪽 고르기).
//   17h형의 2단계는 숫자 답("바른 값은 □")이었으나, 여기서는 답이 식 자체라
//   비교 문장을 text에 넣고 선택 단계("틀린 식은 □")로 끝낸다. 계산·비교 내용은 동일.
// 병합: stepSol() 맨 앞 G1B 디스패치 뒤에 `var r=stepSolG2B(q); if(r) return r;` 1줄 추가.
//   G1A/G1B/G1C와 담당 스킬이 겹치지 않는다.
// 반환: {steps, model?, final} — final은 String(q.a). finish()가 검증한다:
//   단계 수 1~4개, 모든 eq에 □ 정확히 하나, 숫자 단계 답은 숫자·4자리 이하,
//   선택 단계 choice는 서로 다른 2~4개·ans 포함, 모든 숫자 중간값은 코드에서 직접 계산해 대조.
// 의존: stripTags, J, hasJong, wbKind (최상위 스코프).
function stepSolG2B(q){
  try{
    if(!q||wbKind(q)!=='math')return null;
    const sk=q.sk;
    if(sk!=='3o'&&sk!=='19f'&&sk!=='19h'&&sk!=='20d'&&sk!=='20e')return null;
    if(q.iq||q.ko||q.en)return null;
    const txt=stripTags(String(q.q||''));
    const ansS=String(q.a);
    const ch=(q.ch||[]).map(String);
    const uniq=a=>[...new Set(a.map(String))];
    const num=(text,eq,ans)=>({text,eq,ans:String(ans)});
    const pick=(text,eq,ans,choice)=>({text,eq,ans:String(ans),choice:choice.map(String)});
    const okChoice=c=>{const u=uniq(c);return u.length>=2&&u.length<=4&&u.includes(ansS);};
    const finish=(steps,flags)=>{
      if(!steps||steps.length<1||steps.length>4)return null;
      for(const s of steps){
        if(!s||typeof s.text!=='string'||!s.text)return null;
        if(!s.eq||(String(s.eq).split('□').length-1)!==1)return null;
        if(s.choice){
          const u=uniq(s.choice);
          if(u.length<2||u.length>4||!u.includes(String(s.ans)))return null;
        }else{
          if(!/^\d+$/.test(String(s.ans))||String(s.ans).length>9)return null;
        }
      }
      return Object.assign({steps,final:ansS},flags||{});
    };
    // "a + b = r" / "a − b = r" / "a × b = r" / "a + b" / "a × b" 파싱
    const parseEq=s=>{const m=String(s).match(/(\d+)\s*([+−×])\s*(\d+)(?:\s*=\s*(\d+))?/);if(!m)return null;return{a:+m[1],op:m[2],b:+m[3],w:m[4]===undefined?null:+m[4]};};
    const calc=(a,op,b)=>op==='+'?a+b:op==='−'?a-b:a*b;

    // ---------- 3o: 곱셈식으로 나타내기 (17d형) ----------
    if(sk==='3o'){
      const m=txt.match(/^(\d+)씩 (\d+)묶음을 곱셈식으로 나타낸 것은\?$/);
      if(!m)return null;
      const each=+m[1],g=+m[2],p=each*g;
      const ans=parseEq(ansS);
      if(!ans||ans.op!=='×'||ans.a!==each||ans.b!==g||ans.w!==p)return null;
      if(!okChoice(ch)||uniq(ch).length!==ch.length)return null;
      // 가드: 정답 식 외의 보기는 모두 틀린 식이어야 함(값이 다르거나 연산·피연산자가 다름)
      for(const c of ch){
        if(c===ansS)continue;
        const pc=parseEq(c);if(!pc)return null;
        if(pc.op==='×'&&pc.a===each&&pc.b===g&&pc.w===p)return null;
      }
      const add=Array(g).fill(each).join(' + ');
      return finish([
        num(each+'씩 '+g+'묶음은 '+J(each,'을를')+' '+g+'번 더한 것과 같아요.',add+' = □',p),
        num('곱셈식 '+each+' × '+g+'를 직접 계산해 봐요.',each+' × '+g+' = □',p),
        pick('곱셈식으로 나타낸 것을 골라 봐요.','곱셈식은 □',ansS,ch)
      ],{model:!!q.m});
    }

    // ---------- 19f: 계산 결과 비교하기 (18j형, 덧셈) ----------
    if(sk==='19f'){
      const m=txt.match(/^(\d+) \+ (\d+)[와과] (\d+) \+ (\d+) 중 계산 결과가 더 (큰|작은) 식은\?$/);
      if(!m)return null;
      const a1=+m[1],b1=+m[2],a2=+m[3],b2=+m[4],big=m[5]==='큰';
      const s1=a1+b1,s2=a2+b2;
      if(s1===s2)return null;
      const e1=a1+' + '+b1,e2=a2+' + '+b2;
      const win=(s1>s2)===big?e1:e2;
      if(ansS!==win)return null;
      if(!okChoice(ch)||ch.length!==2||!ch.includes(e1)||!ch.includes(e2))return null;
      return finish([
        num('먼저 '+a1+' + '+J(b1,'을를')+' 계산해 봐요.',a1+' + '+b1+' = □',s1),
        num(a2+' + '+b2+'도 계산해 봐요. 두 결과를 비교하면 더 '+(big?'큰':'작은')+' 쪽을 알 수 있어요.',a2+' + '+b2+' = □',s2),
        pick('계산 결과가 더 '+(big?'큰':'작은')+' 식을 골라 봐요.','더 '+(big?'큰':'작은')+' 식은 □',ansS,ch)
      ],{});
    }

    // ---------- 19h: 틀린 계산 찾기(두 자리) (17h형) ----------
    // ---------- 20d: 틀린 곱셈구구 찾기 (17h형, 곱셈) ----------
    if(sk==='19h'||sk==='20d'){
      const ans=parseEq(ansS);if(!ans||ans.w===null)return null;
      if(sk==='19h'&&(ans.op!=='+'&&ans.op!=='−'))return null;
      if(sk==='20d'&&ans.op!=='×')return null;
      const v=calc(ans.a,ans.op,ans.b);
      if(v===ans.w)return null; // 정답 식이 실제로 틀린 식이 아니면 null
      // 가드: 보기가 4개이고, 틀린 식이 정답 하나뿐이어야 함 (애매한 문제 방지)
      if(ch.length!==4||!okChoice(ch))return null;
      let wrong=0;
      for(const c of ch){
        const p=parseEq(c);if(!p||p.w===null)return null;
        if(calc(p.a,p.op,p.b)!==p.w)wrong++;
      }
      if(wrong!==1)return null;
      return finish([
        num(ans.a+' '+ans.op+' '+ans.b+' = '+J(ans.w,'을를')+' 맞는지 직접 계산해 봐요.',ans.a+' '+ans.op+' '+ans.b+' = □',v),
        pick('식에는 '+ans.w+(hasJong(String(ans.w))?'이라고':'라고')+' 적혀 있는데, 바르게 계산하면 '+v+(hasJong(String(v))?'이에요.':'예요.')+' 다르니까 이 식이 틀렸어요! 틀린 식을 골라 봐요.','틀린 식은 □',ansS,ch)
      ],{});
    }

    // ---------- 20e: 곱의 크기 비교 (18j형, 곱셈) ----------
    if(sk==='20e'){
      const m=txt.match(/^(\d+) × (\d+)[와과] (\d+) × (\d+) 중 계산 결과가 더 (큰|작은) 식은\?$/);
      if(!m)return null;
      const a1=+m[1],b1=+m[2],a2=+m[3],b2=+m[4],big=m[5]==='큰';
      const s1=a1*b1,s2=a2*b2;
      if(s1===s2)return null;
      const e1=a1+' × '+b1,e2=a2+' × '+b2;
      const win=(s1>s2)===big?e1:e2;
      if(ansS!==win)return null;
      if(!okChoice(ch)||ch.length!==2||!ch.includes(e1)||!ch.includes(e2))return null;
      return finish([
        num('먼저 '+a1+' × '+J(b1,'을를')+' 계산해 봐요.',a1+' × '+b1+' = □',s1),
        num(a2+' × '+b2+'도 계산해 봐요. 두 결과를 비교하면 더 '+(big?'큰':'작은')+' 쪽을 알 수 있어요.',a2+' × '+b2+' = □',s2),
        pick('계산 결과가 더 '+(big?'큰':'작은')+' 식을 골라 봐요.','더 '+(big?'큰':'작은')+' 식은 □',ansS,ch)
      ],{});
    }
    return null;
  }catch(e){return null;}
}


// 2학년 단계 풀이 — C조(보기·순서형) stepSolG2C
// 병합 방법: stepSol() 맨 앞(비숫자 답을 null 처리하는 가드보다 앞)에 디스패치
//   var r=stepSolG2C(q); if(r) return r;
// 를 넣는다. 이 함수는 가드를 우회하므로 자체 검증을 끝까지 한다.
//
// 단계 형식 (G1C와 동일):
//   숫자 단계: {text, eq, ans} — eq에 □ 하나, ans는 숫자 문자열(최대 4자리). 기존 키패드 그대로.
//   선택 단계: {text, eq, ans, choice:[...]} — eq에 □ 하나, ans는 choice 중 하나와 정확히 일치.
// 반환: {steps, model?, pic?, final} — final은 String(q.a).
//   stepSol 말단의 숫자 전용 검증은 C 결과에 적용하지 않는다. 대신 아래 finish()가 검증한다.
// 의존: stripTags, J, hasJong, wbKind (최상위 스코프). 20h는 생성기 EV표(있을 때만)와 대조한다.
// 규칙: 키패드 4자리 제한은 숫자 단계에만 적용. 배틀 fast 모드·오답 재출현 큐는 건드리지 않는다.
// 얇은 스킬(3n·19k·20h·19d 단어 변형)은 1단계 힌트+고르기로만 만든다. 억지로 단계를 늘리지 않는다.
function stepSolG2C(q){
  try{
    if(!q||wbKind(q)!=='math')return null;
    const sk=q.sk;if(!sk)return null;
    const txt=stripTags(String(q.q||''));
    const eTxt=stripTags(String(q.e||''));
    const ansS=String(q.a);
    const ch=(q.ch||[]).map(String);
    const uniq=a=>[...new Set(a.map(String))];
    const num=(text,eq,ans)=>({text,eq,ans:String(ans)});
    const pick=(text,eq,ans,choice)=>({text,eq,ans:String(ans),choice:choice.map(String)});
    const okChoice=c=>{const u=uniq(c);return u.length>=2&&u.length<=4&&u.includes(ansS);};
    const finish=(steps,flags)=>{
      if(!steps||steps.length<1||steps.length>4)return null;
      for(const s of steps){
        if(!s||typeof s.text!=='string'||!s.text)return null;
        if(!s.eq||(String(s.eq).split('□').length-1)!==1)return null;
        if(s.choice){
          const u=uniq(s.choice);
          if(u.length<2||u.length>4||!u.includes(String(s.ans)))return null;
        }else{
          if(!/^\d+$/.test(String(s.ans))||String(s.ans).length>9)return null;
        }
      }
      return Object.assign({steps,final:ansS},flags||{});
    };

    // 3n — 알맞은 길이 단위 고르기: 1단계 힌트 + 단위 고르기 (쪼갤 과정 없음)
    if(sk==='3n'){
      const m=txt.match(/^(.+? 약 \d+) □예요\. □ 안에 알맞은 단위는\?$/);
      if(!m)return null;
      const em=eTxt.match(/^(.+?) (m|cm)로 나타내는 것이 알맞아요\. 작은 길이는 cm, 큰 길이는 m로 나타내요\.$/);
      if(!em||em[1]!==m[1]||em[2]!==ansS)return null;
      if(!okChoice(ch)||ch.length!==2)return null;
      return finish([
        pick('작은 길이는 cm, 큰 길이는 m로 나타내요. 이 길이는 어느 단위로 나타내는 것이 알맞을지 골라 봐요.',m[1]+' □',ansS,ch)
      ],{});
    }
    // 13h — 도형 이름: 변 세기(숫자) → 이름 고르기
    if(sk==='13h'){
      if(txt!=='이 도형의 이름은 무엇일까요?')return null;
      const NM={'삼각형':3,'사각형':4,'오각형':5,'육각형':6};
      const em=eTxt.match(/^변\(곧은 선\)을 하나씩 짚으며 세어 봐요\. 변이 (\d+)개예요\. 변이 \d+개인 도형을 (.+?)이라고 해요\. → (.+)$/);
      if(!em||em[2]!==ansS||em[3]!==ansS)return null;
      const n=+em[1];
      if(NM[ansS]!==n||n<3||n>6)return null;
      if(!okChoice(ch))return null;
      return finish([
        num('그림을 보며 변(곧은 선)을 하나씩 세어 봐요.','변은 □개',n),
        pick('변이 '+n+'개인 도형의 이름을 골라 봐요.','이 도형의 이름은 □',ansS,ch)
      ],{pic:true});
    }
    // 19i — 길이 비교하기: m·cm를 cm로 바꾸기(숫자) → 더 긴/짧은 쪽 고르기
    if(sk==='19i'){
      const m=txt.match(/^(\d+) m (\d+) cm, (\d+) cm 중 더 (긴|짧은) 길이는\?$/);
      if(!m)return null;
      const M=+m[1],C=+m[2],oth=+m[3],long=m[4]==='긴';
      const tot=M*100+C;
      const A=M+' m '+C+' cm',B=oth+' cm';
      const em=eTxt.match(/^(\d+) m (\d+) cm = (\d+) cm예요\. cm로 바꾸어 비교하면 (\d+)[와과] (\d+)이?니까 (.+)\.$/);
      if(!em||+em[1]!==M||+em[2]!==C||+em[3]!==tot||+em[4]!==tot||+em[5]!==oth||em[6]!==ansS)return null;
      if(tot===oth)return null;
      const win=long?(tot>oth?A:B):(tot<oth?A:B);
      if(win!==ansS||!okChoice(ch))return null;
      return finish([
        num('길이를 cm만으로 바꾸어 봐요.',A+' = □ cm',tot),
        pick('cm로 바꾼 두 수를 비교해 봐요. 더 '+(long?'긴':'짧은')+' 쪽을 골라 봐요.','더 '+(long?'긴':'짧은')+' 길이는 □',ansS,ch)
      ],{});
    }
    // 19k — 알맞은 분류 기준 고르기: 1단계 힌트 + 기준 고르기 (사실상 지식 확인형)
    //   검증: 보기 4개 중 주관적인 말(예쁜·좋은·맛있는·귀여운·멋진)이 없는 것이 정답 하나뿐이어야 한다.
    if(sk==='19k'){
      if(!['다음을 분류하려고 해요. 알맞은 분류 기준은?','보는 사람이 달라도 이 그림을 같은 결과로 나누려면 어떤 기준이 알맞을까요?'].includes(txt))return null;
      if(!okChoice(ch)||ch.length!==4)return null;
      const SUBJ=['예쁜','좋은','맛있는','귀여운','멋진'];
      const obj=ch.filter(c=>!SUBJ.some(w=>c.indexOf(w)>=0));
      if(obj.length!==1||obj[0]!==ansS)return null;
      if(!/기준이 될 수 없어요|나눈 결과도 달라질 수 있어요/.test(eTxt))return null;
      return finish([
        pick('누구나 그림을 보고 확인할 수 있는 특징을 찾아요. 그런 특징으로 나누면 누가 해도 같은 결과가 나와요.','알맞은 분류 기준은 □',ansS,ch)
      ],{pic:true});
    }
    // 20h — 오전과 오후 구분하기: 1단계 힌트 + 오전/오후 고르기
    //   시(7시·9시)만으로는 오전·오후를 정할 수 없다(활동 맥락이 결정). 그래서 숫자 단계 없음.
    //   검증: 해설 끝의 "→ 오전/오후" + 생성기 EV표(활동·시각 → 오전/오후)와 대조.
    if(sk==='20h'){
      const m=txt.match(/^(.+?)이 (\d+시)라면 오전일까요, 오후일까요\?$/);
      if(!m)return null;
      if(ansS!=='오전'&&ansS!=='오후')return null;
      if(!okChoice(ch)||ch.length!==2)return null;
      const em=eTxt.match(/→ (오전|오후)$/);
      if(!em||em[1]!==ansS)return null;
      if(typeof EV!=='undefined'){
        const row=EV.find(x=>x[0]===m[1]&&x[1]===m[2]);
        if(!row||row[2]!==ansS)return null;
      }
      return finish([
        pick('한밤중 12시부터 낮 12시가 되기 전까지가 오전이고, 낮 12시부터 다음 한밤중 12시가 되기 전까지가 오후예요. 이 일은 하루 중 언제 하는 일인지 생각해 골라 봐요.',m[1]+'이 '+m[2]+'라면 □',ansS,ch)
      ],{});
    }
    // 20j — 며칠 뒤는 무슨 요일?: 7로 나눈 나머지(숫자) → 요일 고르기
    if(sk==='20j'){
      const DAYS=['월요일','화요일','수요일','목요일','금요일','토요일','일요일'];
      const m=txt.match(/^오늘이 (.)요일이에요\. (\d+)일 ([후전])[는은] 무슨 요일일까요\?$/);
      if(!m)return null;
      const today=m[1]+'요일',k=+m[2],aft=m[3]==='후';
      const ti=DAYS.indexOf(today);
      if(ti<0||k<2||k>13)return null;
      const r=k%7;
      const j=((aft?ti+k:ti-k)%7+7)%7;
      if(DAYS[j]!==ansS)return null;
      const em=eTxt.match(/^1주일은 7일이라 7일마다 같은 요일이 돌아와요\. \d+일 ([후전])[는은] (.+) (.)요일\.$/);
      if(!em||em[1]!==m[3]||em[3]+'요일'!==ansS)return null;
      if(k>7){if(em[2]!=='7일 + '+(k-7)+'일 '+(aft?'후':'전')+'이니')return null;}
      else{if(em[2]!=='하루씩 세어 보면')return null;}
      if(!okChoice(ch))return null;
      const dir=aft?'후':'전';
      const steps=[num('7일마다 같은 요일이 돌아오니까, 7로 나눈 나머지만 세면 돼요.',J(k+'일 '+dir,'을를')+' 7로 나누면 나머지는 □일',r)];
      steps.push(pick(r===0
        ?(J('7일 '+dir,'은는')+' 오늘과 같은 요일이 돌아와요. 골라 봐요.')
        :('오늘 '+today+'에서 '+J(r+'일 '+dir,'이로')+' 세어 봐요. 골라 봐요.'),
        '오늘 '+today+'에서 '+J(k+'일 '+dir,'은는')+' □',ansS,ch));
      return finish(steps,{});
    }
    // 19d 단어 변형 — "변이 n개, 꼭짓점이 n개인 도형은?": 1단계 힌트 + 이름 고르기
    //   숫자 변형("○○형의 꼭짓점은 모두 몇 개일까요?")은 기존 stepSol이 이미 처리하므로 여기는 null.
    if(sk==='19d'){
      const m=txt.match(/^변이 (\d+)개, 꼭짓점이 (\d+)개인 도형은\?$/);
      if(!m||+m[1]!==+m[2])return null;
      const n=+m[1];
      const NM={3:'삼각형',4:'사각형',5:'오각형',6:'육각형'};
      if(!(n in NM)||NM[n]!==ansS)return null;
      const em=eTxt.match(/^변이 (\d+)개인 도형은 (.+?)(이에요|예요)\. 변과 꼭짓점의 수는 항상 같아요\.$/);
      if(!em||+em[1]!==n||em[2]!==ansS)return null;
      if(!okChoice(ch))return null;
      return finish([
        pick('변과 꼭짓점의 수는 항상 같아요. 변이 '+n+'개인 도형을 골라 봐요.','변이 '+n+'개, 꼭짓점이 '+n+'개인 도형은 □',ansS,ch)
      ],{});
    }
    // 20k 단어 변형 — "가장 많은/적은 학생이 좋아하는 과일은?":
    //   가장 큰/작은 학생 수(숫자, 표+해설 대조) → 과일 고르기
    //   숫자 변형("몇 명 더 많을까요?","모두 몇 명일까요?")은 기존 stepSol이 이미 처리하므로 여기는 null.
    if(sk==='20k'){
      const m=txt.match(/^가장 (많은|적은) 학생이 좋아하는 과일은\?$/);
      if(!m)return null;
      const most=m[1]==='많은';
      const em=eTxt.match(/^표의 학생 수를 모두 비교해요\. 수가 가장 (큰|작은) (\d+)명인 (\S+?)(이에요|예요)\.$/);
      if(!em||(most?em[1]!=='큰':em[1]!=='작은')||em[3]!==ansS)return null;
      const v=+em[2];
      const picS=String(q.pic||'');
      const row1=(picS.match(/<tr>(.*?)<\/tr>/)||[])[1]||'';
      const names=[...row1.matchAll(/<th>([^<]+)<\/th>/g)].map(x=>x[1]).slice(1);
      const counts=[...picS.matchAll(/<td>(\d+)<\/td>/g)].map(x=>+x[1]);
      if(names.length!==4||counts.length!==4)return null;
      if(new Set(names).size!==4||new Set(counts).size!==4)return null;
      if(!okChoice(ch)||new Set(ch).size!==4)return null;
      if(!names.every(x=>ch.includes(x)))return null;
      const wv=most?Math.max(...counts):Math.min(...counts);
      if(wv!==v)return null;
      if(names[counts.indexOf(wv)]!==ansS)return null;
      return finish([
        num('표에서 학생 수를 하나씩 살펴봐요. 가장 '+(most?'많은':'적은')+' 학생 수는 몇 명일까요?','가장 '+(most?'많은':'적은')+' 학생 수는 □명',v),
        pick('표에서 학생이 가장 '+(most?'많은':'적은')+' 과일을 골라 봐요.','가장 '+(most?'많은':'적은')+' 학생이 좋아하는 과일은 □',ansS,ch)
      ],{pic:true});
    }
    // 20m — 규칙에 따라 n번째 모양: 한 묶음 개수(숫자) → 묶음 안 위치(숫자) → 모양 고르기
    if(sk==='20m'){
      const m=txt.match(/^규칙에 따라 늘어놓았을 때 (\d+)번째에 올 모양은\?$/);
      if(!m)return null;
      const n=+m[1];
      const em=eTxt.match(/^(\S+(?: \S+)*) 순서가 되풀이돼요\. (\d+)개씩 묶어 (\d+)번째를 찾으면 (\S+)\.$/);
      if(!em)return null;
      const unit=em[1].split(' '),len=+em[2];
      if(unit.length!==len||len<2||len>4)return null;
      if(+em[3]!==n||em[4]!==ansS)return null;
      if(unit[(n-1)%len]!==ansS)return null;
      if(!okChoice(ch))return null;
      const pos=(n-1)%len+1;
      return finish([
        num('처음부터 같은 모양이 되풀이돼요. 한 묶음은 몇 개인지 세어 봐요.','되풀이되는 한 묶음은 □개',len),
        num(len+'개씩 묶으면 '+n+'번째는 한 묶음에서 몇 번째 자리일까요?',n+'번째는 한 묶음에서 □번째',pos),
        pick(unit.join(' ')+' 순서가 되풀이돼요. '+n+'번째에 올 모양을 골라 봐요.',n+'번째에 올 모양은 □',ansS,ch)
      ],{pic:true});
    }
    // 13t 단어 변형 — "가장 많은/적은 학생이 좋아하는 ○○은?":
    //   ○ 개수 세기(숫자, SVG에서 직접 세어 대조) → 항목 고르기
    //   SVG 파싱이 실패하면 1단계 힌트+고르기로 떨어진다(그래도 해설의 항목명과 대조 검증).
    //   숫자 변형("몇 명 더 많을까요?")은 A조 담당이므로 여기는 null.
    if(sk==='13t'){
      const m=txt.match(/^좋아하는 (\S+)을 ○로 나타낸 그래프예요\. 가장 (많은|적은) 학생이 좋아하는 (\S+)은 무엇일까요\?$/);
      if(!m||m[1]!==m[3])return null;
      const most=m[2]==='많은';
      const em=eTxt.match(/^○의 개수를 비교해요\. ○가 가장 (많은|적은) 것은 (\S+?)(이에요|예요)\.$/);
      if(!em||em[1]!==m[2]||em[2]!==ansS)return null;
      if(!okChoice(ch))return null;
      const picS=String(q.pic||'');
      const circ=[...picS.matchAll(/<circle cx="(\d+)"[^>]*>/g)].map(x=>+x[1]);
      const labs=[...picS.matchAll(/<text[^>]*>([^<]+)<\/text>/g)].map(x=>x[1]);
      let winCount=null;
      if(circ.length>=8&&labs.length===4){
        const xs=[...new Set(circ)].sort((a,b)=>a-b);
        if(xs.length===4){
          const counts=xs.map(x=>circ.filter(c=>c===x).length);
          if(counts.every(c=>c>=2&&c<=9)&&new Set(labs).size===4&&new Set(ch).size===4&&labs.every(x=>ch.includes(x))){
            const wv=most?Math.max(...counts):Math.min(...counts);
            if(counts.filter(c=>c===wv).length===1&&labs[counts.indexOf(wv)]===ansS)winCount=wv;
          }
        }
      }
      if(winCount!==null){
        return finish([
          num('그래프에서 ○를 하나씩 세어 봐요. ○가 가장 '+(most?'많은':'적은')+' 것은 몇 개인지 찾아봐요.','가장 '+(most?'많은':'적은')+' 것은 ○ □개',winCount),
          pick('○가 가장 '+(most?'많은':'적은')+' 것은 '+winCount+'개예요. 그래프에서 그 항목을 골라 봐요.','가장 '+(most?'많은':'적은')+' 학생이 좋아하는 '+m[1]+'은 □',ansS,ch)
        ],{pic:true});
      }
      return finish([
        pick('○의 개수를 비교해요. 그래프에서 ○가 가장 '+(most?'많은':'적은')+' 것을 찾아 골라 봐요.','가장 '+(most?'많은':'적은')+' 학생이 좋아하는 '+m[1]+'은 □',ansS,ch)
      ],{pic:true});
    }
    return null;
  }catch(e){return null;}
}


// ---- 몬스터디 3학년 단계 풀이 — stepSolG3 (null 스킬 39개 + 22w 5자리 변형) ----
// 담당(39개 스킬 + 22w 5자리 변형):
//   B형(틀린 계산 찾기): 21b, 21n, 22h — 숫자 단계만, final은 바른 값(숫자). G1B 17h 패턴.
//   B형(식 비교·찾기): 21j, 21m, 22j
//   C형(보기 고르기): 5h, 6m, 13v, 13w, 13y, 14a, 14e, 21o, 22k, 22m, 22v
//   혼합 A+C: 5g, 6e, 6f, 13u, 13z, 21e, 21f, 21s, 22g, 22o, 22p, 22q, 22u, 22z
//     + 혼합 변형: 5r, 21t, 21u, 21x, 22b, 22e, 22r
//   혼합 A+B: 21k (뺄셈식 변형만)
//   22w: 최종 비교값이 10000 이상인 변형만 (마지막 단계를 선택 단계로 전환)
// 연결: stepSol 맨 앞에 `var r=stepSolG3(q); if(r) return r;` 1줄 추가 (숫자 전용 가드보다 앞).
//   G1C/G2C와 같은 위치·같은 방식.
// 단계 형식 (G1C/G2C와 동일):
//   숫자 단계: {text, eq, ans} — eq에 □ 하나, ans는 숫자 문자열(최대 4자리). 기존 키패드 그대로.
//   선택 단계: {text, eq, ans, choice:[...]} — eq에 □ 하나, ans는 choice 중 하나와 정확히 일치.
// 반환: {steps, model?, pic?, final} — C/혼합형은 final=String(q.a), B형은 final=바른 값(숫자).
//   stepSol 말단의 숫자 전용 검증은 G3 결과에 적용하지 않는다. 대신 아래 finishC/finishB가 검증한다.
// 의존: stripTags, J, hasJong, wbKind (최상위 스코프에 이미 있음).
// 규칙: 키패드 4자리 제한은 숫자 단계에만 적용(선택 단계는 버튼이라 해당 없음).
//   배틀 fast 모드·오답 재출현 큐는 건드리지 않는다(호출부는 기존 stepSol 호출 그대로).
//   이미 적용된 변형(혼합 스킬의 숫자 답 변형, 22w의 4자리 이하 변형)에는 null을 반환해 기존 stepSol이 처리하게 한다.
//   얇은 스킬(힌트+선택 1단계)은 억지로 숫자 단계를 지어내지 않는다. (1학년 13a·2학년 20h 전례)
function stepSolG3(q){
  try{
    if(!q||wbKind(q)!=='math')return null;
    const sk=q.sk;if(!sk)return null;
    const G3={'5g':1,'5h':1,'5r':1,'6e':1,'6f':1,'6m':1,'13u':1,'13v':1,'13w':1,'13y':1,'13z':1,'14a':1,'14e':1,'21b':1,'21e':1,'21f':1,'21j':1,'21k':1,'21m':1,'21n':1,'21o':1,'21s':1,'21t':1,'21u':1,'21x':1,'22b':1,'22e':1,'22g':1,'22h':1,'22j':1,'22k':1,'22m':1,'22o':1,'22p':1,'22q':1,'22r':1,'22u':1,'22v':1,'22w':1,'22z':1};
    if(!G3[sk])return null;
    const txt=stripTags(String(q.q||''));
    const eTxt=stripTags(String(q.e||''));
    const ansS=String(q.a);
    const ch=(q.ch||[]).map(String);
    const MINUS='−',TIMES='×',DIV='÷';
    const KR10=['','일','이','삼','사','오','육','칠','팔','구','십'];
    const RD=['영','일','이','삼','사','오','육','칠','팔','구'];
    const uniq=a=>[...new Set(a.map(String))];
    const num=(text,eq,ans)=>({text,eq,ans:String(ans)});
    const pick=(text,eq,ans,choice)=>({text,eq,ans:String(ans),choice:choice.map(String)});
    const okChoice=c=>{const u=uniq(c);return u.length>=2&&u.length<=4&&u.includes(ansS);};
    const finishC=(steps,flags)=>{
      if(!steps||steps.length<1||steps.length>4)return null;
      for(const s of steps){
        if(!s||typeof s.text!=='string'||!s.text)return null;
        if(!s.eq||(String(s.eq).split('□').length-1)!==1)return null;
        if(s.choice){
          const u=uniq(s.choice);
          if(u.length<2||u.length>4||!u.includes(String(s.ans)))return null;
        }else{
          if(!/^\d+$/.test(String(s.ans))||String(s.ans).length>9)return null;
        }
      }
      return Object.assign({steps,final:ansS},flags||{});
    };
    // B형 전용: 숫자 단계만, final은 바른 값(숫자). G1B 17h 패턴.
    const finishB=(steps,finalNum,flags)=>{
      if(!steps||steps.length<1||steps.length>4)return null;
      if(typeof finalNum!=='number'||!isFinite(finalNum))return null;
      for(const s of steps){
        if(!s||typeof s.text!=='string'||!s.text)return null;
        if(!s.eq||(String(s.eq).split('□').length-1)!==1)return null;
        if(s.choice)return null;
        if(!/^\d+$/.test(String(s.ans))||String(s.ans).length>9)return null;
      }
      return Object.assign({steps,final:finalNum},flags||{});
    };
    const parseFrac=s=>{const m=String(s).match(/^(\d+)\/(\d+)$/);return m?{n:+m[1],d:+m[2]}:null;};
    // "a + b = r" / "a − b = r" / "a × b = r" 파싱 (G2B parseEq와 동일)
    const parseEq=s=>{const m=String(s).match(/(\d+)\s*([+\u2212\u00D7])\s*(\d+)(?:\s*=\s*(\d+))?/);if(!m)return null;return{a:+m[1],op:m[2],b:+m[3],w:m[4]===undefined?null:+m[4]};};
    const calcEq=(a,op,b)=>op==='+'?a+b:op==='\u2212'?a-b:a*b;
    // 나눗셈식 "N ÷ k = q … r" (r 없으면 null) 파싱
    const parseDiv=s=>{const m=String(s).match(/(\d+)\s*\u00F7\s*(\d+)\s*=\s*(\d+)(?:\s*\u2026\s*(\d+))?/);if(!m)return null;return{N:+m[1],k:+m[2],q:+m[3],r:m[4]===undefined?null:+m[4]};};

    // 5g — 색칠한 부분을 분수로: 전체 칸 수(숫자) → 색칠한 칸 수(숫자) → 분수 고르기 (21s와 공유 패턴)
    if(sk==='5g'){
      const em=eTxt.match(/전체를 똑같이 (\d+)칸으로 나눈 것 중 (\d+)칸/);
      if(!em)return null;
      const d=+em[1],n=+em[2];
      if(n<1||n>=d||d<3||d>8)return null;
      if(ansS!==n+'/'+d||!okChoice(ch))return null;
      return finishC([
        num('전체를 똑같이 몇 칸으로 나눴을까요?','전체는 □칸',d),
        num('색칠한 칸은 몇 칸일까요?','색칠한 칸은 □칸',n),
        pick('분모는 전체 칸 수, 분자는 색칠한 칸 수예요. 색칠한 부분을 분수로 골라 봐요.','색칠한 부분은 전체의 □',ansS,ch)
      ],{pic:true,model:!!q.m});
    }
    // 21s — 그림을 보고 분수로 나타내기: 전체 칸 수 → 색칠한/안 한 칸 수 → 분수 고르기 (5g와 공유 패턴)
    if(sk==='21s'){
      const rest=txt.indexOf('색칠하지 않은 부분은')>=0;
      const em=eTxt.match(/전체가 똑같이 (\d+)칸으로 나뉘어 있고, (색칠한|색칠하지 않은) 칸은 (\d+)칸이에요/);
      if(!em)return null;
      if((em[2]==='색칠하지 않은')!==rest)return null;
      const d=+em[1],n=+em[3];
      if(n<1||n>=d)return null;
      if(ansS!==n+'/'+d||!okChoice(ch))return null;
      const word=rest?'색칠하지 않은':'색칠한';
      return finishC([
        num('전체를 똑같이 몇 칸으로 나눴을까요?','전체는 □칸',d),
        num(word+' 칸은 몇 칸일까요?',word+' 칸은 □칸',n),
        pick('분모는 전체 칸 수, 분자는 '+word+' 칸 수예요. 분수로 골라 봐요.',word+' 부분은 전체의 □',ansS,ch)
      ],{pic:true});
    }
    // 5h — 단위분수의 크기 비교: 힌트 + 분수 고르기 1단계 (숫자 과정이 없는 정의 확인형)
    if(sk==='5h'){
      const m=txt.match(/^더 (큰|작은) 분수는\?$/);
      if(!m)return null;
      const big=m[1]==='큰';
      if(ch.length!==2)return null;
      const ds=ch.map(c=>{const f=parseFrac(c);return f&&f.n===1?f.d:null;});
      if(ds[0]===null||ds[1]===null||ds[0]===ds[1])return null;
      const winD=big?Math.min(ds[0],ds[1]):Math.max(ds[0],ds[1]);
      if(ansS!=='1/'+winD)return null;
      return finishC([
        pick((big?'전체가 같을 때, 더 적게 나눌수록 한 조각이 커요.':'전체가 같을 때, 더 많이 나눌수록 한 조각이 작아요.')+' 더 '+m[1]+' 분수를 골라 봐요.','더 '+m[1]+' 분수는 □',ansS,ch)
      ],{model:!!q.m});
    }
    // 6f — 분모가 같은 분수 비교: 분자 비교(숫자) → 분수 고르기
    if(sk==='6f'){
      const m=txt.match(/^더 (큰|작은) 분수는\?$/);
      if(!m)return null;
      const big=m[1]==='큰';
      if(ch.length!==2)return null;
      const fs=ch.map(parseFrac);
      if(!fs[0]||!fs[1]||fs[0].d!==fs[1].d||fs[0].n===fs[1].n)return null;
      const winN=big?Math.max(fs[0].n,fs[1].n):Math.min(fs[0].n,fs[1].n);
      if(ansS!==winN+'/'+fs[0].d)return null;
      return finishC([
        num('분모가 같으면 분자가 큰 쪽이 커요. 두 분수의 분자를 비교해 봐요.','분자가 더 '+(big?'큰':'작은')+' 수는 □',winN),
        pick('분자가 더 '+(big?'큰':'작은')+' 쪽이 더 '+(big?'큰':'작은')+' 분수예요. 골라 봐요.','더 '+m[1]+' 분수는 □',ansS,ch)
      ],{model:!!q.m});
    }
    // 6m — 진분수·가분수·대분수 구분: 정의 힌트 + 분수 고르기 1단계
    if(sk==='6m'){
      const m=txt.match(/^다음 중 (진분수|가분수|대분수)는\?$/);
      if(!m)return null;
      const kind=m[1];
      const cls=c=>{
        const mm=String(c).match(/^(\d+) (\d+)\/(\d+)$/);
        if(mm)return '대분수';
        const f=parseFrac(c);
        if(!f)return null;
        return f.n<f.d?'진분수':'가분수';
      };
      const HINT={'진분수':'분자가 분모보다 작으면 진분수예요.','가분수':'분자가 분모와 같거나 크면 가분수예요.','대분수':'자연수와 진분수로 이루어진 분수가 대분수예요.'};
      if(!okChoice(ch))return null;
      const kinds=ch.map(cls);
      if(kinds.some(k=>k===null))return null;
      if(kinds.filter(k=>k===kind).length!==1)return null;
      if(cls(ansS)!==kind)return null;
      return finishC([
        pick(HINT[kind]+' '+kind+'를 골라 봐요.','다음 중 '+kind+'는 □',ansS,ch)
      ],{});
    }
    // 13u — 선분·반직선·직선 구분: 끝 개수(숫자) → 이름 고르기
    if(sk==='13u'){
      const ENDS={'선분':2,'반직선':1,'직선':0};
      if(!(ansS in ENDS))return null;
      if(!okChoice(ch)||ch.length!==3)return null;
      const names=Object.keys(ENDS);
      if(!names.every(n=>ch.includes(n)))return null;
      const e=ENDS[ansS];
      return finishC([
        num('선분은 끝이 2개, 반직선은 끝이 1개, 직선은 끝이 0개예요. 그림의 선은 끝이 몇 개일까요?','이 선의 끝은 □개',e),
        pick('끝이 '+e+'개인 선을 골라 봐요.','그림과 같은 도형의 이름은 □',ansS,ch)
      ],{pic:true});
    }
    // 13v — 반직선의 이름 읽기: 시작점 고르기 → 이름 고르기
    if(sk==='13v'){
      if(txt!=='그림의 반직선을 바르게 읽은 것은?')return null;
      const am=ansS.match(/^반직선 (.)(.)$/);
      if(!am)return null;
      const st=am[1],ps=am[2];
      if(st===ps)return null;
      const em=eTxt.match(/(?:점 )?(.)에서 시작해서 (?:점 )?(.)[을를] 지나는/);
      if(!em||em[1]!==st||em[2]!==ps)return null;
      if(!okChoice(ch)||ch.length!==4)return null;
      if(!ch.includes('반직선 '+ps+st))return null;
      return finishC([
        pick('반직선은 시작하는 점부터 읽어요. 시작하는 점은 어느 점일까요?','시작하는 점은 □',st,[st,ps]),
        pick('시작하는 점부터 읽어요. 반직선의 이름을 골라 봐요.','그림의 반직선을 바르게 읽은 것은 □',ansS,ch)
      ],{pic:true});
    }
    // 13w — 각의 꼭짓점과 이름
    if(sk==='13w'){
      if(txt==='이 각의 꼭짓점은 어느 점일까요?'){
        const em=eTxt.match(/꼭짓점은 (.)이에요/);
        if(!em||em[1]!==ansS)return null;
        if(!okChoice(ch)||ch.length!==3)return null;
        if(!ch.every(c=>/^.$/.test(c)))return null;
        return finishC([
          pick('두 변이 만나는 점이 꼭짓점이에요. 그림에서 두 변이 만나는 점을 찾아 골라 봐요.','이 각의 꼭짓점은 □',ansS,ch)
        ],{pic:true});
      }
      if(txt==='이 각을 바르게 읽은 것은?'){
        const am=ansS.match(/^각 (.)(.)(.)$/);
        if(!am)return null;
        const a=am[1],v=am[2],b=am[3];
        if(a===v||v===b||a===b)return null;
        const em=eTxt.match(/꼭짓점 (.)을 가운데에/);
        if(!em||em[1]!==v)return null;
        if(!okChoice(ch)||ch.length!==4)return null;
        const set=[a,v,b].sort().join('');
        for(const c of ch){
          const cm=c.match(/^각 (.)(.)(.)$/);
          if(!cm||[cm[1],cm[2],cm[3]].sort().join('')!==set)return null;
        }
        return finishC([
          pick('각을 읽을 때는 꼭짓점을 가운데에 놓고 읽어요. 꼭짓점은 어느 점일까요?','꼭짓점은 □',v,[a,v,b]),
          pick('꼭짓점을 가운데에 놓고 읽어요. 각의 이름을 골라 봐요.','이 각을 바르게 읽은 것은 □',ansS,ch)
        ],{pic:true});
      }
      return null;
    }
    // 13y — 직각삼각형·정사각형 찾기: 정의 힌트 + 라벨 고르기 1단계
    if(sk==='13y'){
      const m=txt.match(/^(정사각형|직각삼각형)은 어느 것일까요\?$/);
      if(!m)return null;
      const shape=m[1];
      const HINT={'정사각형':'네 각이 모두 직각이고 네 변의 길이가 모두 같아요.','직각삼각형':'한 각이 직각인 삼각형이에요.'};
      if(!/^[가나다]$/.test(ansS))return null;
      if(!okChoice(ch)||ch.length!==3)return null;
      if(!ch.every(c=>/^[가나다]$/.test(c)))return null;
      return finishC([
        pick(HINT[shape]+' 그림에서 찾아 골라 봐요.',shape+'은 □',ansS,ch)
      ],{pic:true});
    }
    // 13z — 직각삼각형·직사각형 이름: 변 개수(숫자) → 이름 고르기
    if(sk==='13z'){
      if(txt!=='빨간색 표시는 직각이에요. 이 도형의 이름은 무엇일까요?')return null;
      const SIDES={'직각삼각형':3,'직사각형':4,'정사각형':4};
      if(!(ansS in SIDES))return null;
      if(!okChoice(ch))return null;
      const n=SIDES[ansS];
      const HINT={'직각삼각형':'변이 3개이고 한 각이 직각인 도형이에요.','직사각형':'변이 4개이고 네 각이 모두 직각이에요. 이 그림에서는 가로와 세로의 길이가 달라요.','정사각형':'변이 4개이고 네 각이 모두 직각이에요. 네 변의 길이가 모두 같아요.'};
      return finishC([
        num('그림을 보며 변을 하나씩 세어 봐요.','이 도형은 변이 □개',n),
        pick(HINT[ansS]+' 이 도형의 이름을 골라 봐요.','이 도형의 이름은 □',ansS,ch)
      ],{pic:true});
    }
    // 14a — 원의 중심·반지름·지름: 정의 힌트 + 이름 고르기 1단계
    if(sk==='14a'){
      if(txt!=='그림에서 빨간색으로 나타낸 것의 이름은 무엇일까요?')return null;
      const HINT={'지름':'원의 중심을 지나서 원 위의 두 점을 이은 선분이에요.','반지름':'원의 중심에서 원 위의 한 점까지 이은 선분이에요.','원의 중심':'원의 한가운데에 있는 점이에요.'};
      if(!(ansS in HINT))return null;
      if(!okChoice(ch)||ch.length!==3)return null;
      return finishC([
        pick(HINT[ansS]+' 빨간색으로 나타낸 것을 골라 봐요.','빨간색으로 나타낸 것의 이름은 □',ansS,ch)
      ],{pic:true});
    }
    // 14e — 그림그래프 해석: 큰 그림 개수 세기(숫자, pic SVG에서 직접 세어 대조) → 학교/마을/과수원 고르기
    //   SVG 파싱이 실패하면 1단계 힌트+고르기로 떨어진다 (2학년 13t 전례와 동일).
    //   2026-12-06 보완: 1단계에서 큰 그림이 가장 많은(적은) 줄을 점선 네모로 그림 위에 표시하고
    //   그 줄의 큰 그림 개수까지 알려준다. 큰 그림 개수가 동점인 줄이 2개 이상이면 2단계 선택지는
    //   동점 줄만으로 좁혀서, 학생이 작은 그림을 비교해 답을 고르게 한다. 동점이 1개면 기존 동작(선택지 4개) 유지.
    if(sk==='14e'){
      const m=txt.match(/가장 (많은|적은)/);
      if(!m)return null;
      const most=m[1]==='많은';
      if(!okChoice(ch)||ch.length!==4)return null;
      const picS=String(q.pic||'');
      const rows={};
      for(const cm of picS.matchAll(/<circle cx="[\d.]+" cy="(\d+)" r="(10|5)"/g)){
        const y=+cm[1];
        if(y!==48&&y!==76&&y!==104&&y!==132)continue;
        rows[y]=rows[y]||{big:0,small:0};
        if(cm[2]==='10')rows[y].big++;else rows[y].small++;
      }
      const ys=[48,76,104,132];
      if(ys.every(y=>rows[y])){
        const vals=ys.map(y=>[rows[y].big,rows[y].small]);
        const cmp=(a,b)=>a[0]!==b[0]?a[0]-b[0]:a[1]-b[1];
        const wv=most?vals.reduce((a,b)=>cmp(a,b)>0?a:b):vals.reduce((a,b)=>cmp(a,b)<0?a:b);
        const winIdx=vals.findIndex(v=>v[0]===wv[0]&&v[1]===wv[1]);
        // makeQ가 ch를 섞으므로 행 인덱스로 ch를 직접 참조하면 안 된다. 행 이름은 ch에서 첫 글자(가/나/다/라)로 찾는다.
        const rowNames=['가','나','다','라'].map(p=>ch.find(c=>c[0]===p));
        if(winIdx>=0&&rowNames.every(Boolean)&&rowNames[winIdx]===ansS){
          const winBig=wv[0];
          const candIdx=vals.map((v,i)=>v[0]===winBig?i:-1).filter(i=>i>=0);
          // 점선 네모: 동점(후보) 행마다 그림 위에 표시. 행 y±15, x는 72부터 마지막 그림 끝+10까지.
          let picHi=picS;
          for(const ci of candIdx){
            const y=ys[ci],r=rows[y];
            const endCx=r.small>0?84+r.big*22+(r.small-1)*13:84+(r.big-1)*22;
            const endX=endCx+(r.small>0?5:10);
            picHi=picHi.replace('</svg>','<rect x="72" y="'+(y-15)+'" width="'+(endX+10-72)+'" height="30" rx="6" fill="none" stroke="#e8434f" stroke-width="2.5" stroke-dasharray="6 4"/></svg>');
          }
          const tied=candIdx.length;
          const s1txt='큰 그림부터 비교해요. '+(tied>=2?'가장 '+(most?'많은':'적은')+' 줄이 '+tied+'개 있어요. 점선 네모로 표시했어요.':'가장 '+(most?'많은':'적은')+' 줄을 점선 네모로 표시했어요.')+' 네모 안의 한 줄에서 큰 그림의 수를 세어 보세요.';
          const s1eq='가장 '+(most?'많은':'적은')+' 줄의 큰 그림은 □개';
          if(tied>=2){
            const candCh=candIdx.map(i=>rowNames[i]);
            return finishC([
              num(s1txt,s1eq,winBig),
              pick('점선 네모 안의 줄들을 봐요. 작은 그림을 비교해 봐요. 작은 그림이 더 '+(most?'많은':'적은')+' 곳은 어디일까요?','가장 '+(most?'많은':'적은')+' 곳은 □',ansS,candCh)
            ],{pic:picHi});
          }
          return finishC([
            num(s1txt,s1eq,winBig),
            pick('점선 네모 안의 줄을 찾아 골라 봐요.','가장 '+(most?'많은':'적은')+' 곳은 □',ansS,ch)
          ],{pic:picHi});
        }
      }
      return finishC([
        pick('큰 그림부터 비교해요. 큰 그림이 가장 '+(most?'많은':'적은')+' 곳을 찾아 골라 봐요.','가장 '+(most?'많은':'적은')+' 곳은 □',ansS,ch)
      ],{pic:true});
    }
    // 21b — 틀린 계산 찾기(세 자리): 17h 패턴 그대로 (+/−), 숫자 단계만, final은 바른 값
    if(sk==='21b'){
      const ans=parseEq(ansS);
      if(!ans||ans.w===null||(ans.op!=='+'&&ans.op!==MINUS))return null;
      const v=calcEq(ans.a,ans.op,ans.b);
      if(v===ans.w)return null;
      if(ch.length!==4||!okChoice(ch))return null;
      let wrong=0;
      for(const c of ch){
        const p=parseEq(c);
        if(!p||p.w===null)return null;
        if(calcEq(p.a,p.op,p.b)!==p.w)wrong++;
      }
      if(wrong!==1)return null;
      return finishB([
        num('틀린 식 '+ans.a+' '+ans.op+' '+ans.b+' = '+J(ans.w,'을를')+' 직접 계산해 봐요.',ans.a+' '+ans.op+' '+ans.b+' = □',v),
        num('식에는 '+ans.w+(hasJong(String(ans.w))?'이라고':'라고')+' 적혀 있는데, 바르게 계산하면 '+v+(hasJong(String(v))?'이에요.':'예요.')+' 다르니까 이 식이 틀렸어요!',J(ans.w,'와과')+' '+v+' 중 바른 값은 □',v)
      ],v);
    }
    // 21n — 틀린 곱셈 찾기(두 자리×한 자리): 17h 패턴의 곱셈 버전
    if(sk==='21n'){
      const ans=parseEq(ansS);
      if(!ans||ans.w===null||ans.op!==TIMES)return null;
      const v=calcEq(ans.a,ans.op,ans.b);
      if(v===ans.w)return null;
      if(ch.length!==4||!okChoice(ch))return null;
      let wrong=0;
      for(const c of ch){
        const p=parseEq(c);
        if(!p||p.w===null)return null;
        if(calcEq(p.a,p.op,p.b)!==p.w)wrong++;
      }
      if(wrong!==1)return null;
      return finishB([
        num('틀린 식 '+ans.a+' '+ans.op+' '+ans.b+' = '+J(ans.w,'을를')+' 직접 계산해 봐요.',ans.a+' '+ans.op+' '+ans.b+' = □',v),
        num('식에는 '+ans.w+(hasJong(String(ans.w))?'이라고':'라고')+' 적혀 있는데, 바르게 계산하면 '+v+(hasJong(String(v))?'이에요.':'예요.')+' 다르니까 이 식이 틀렸어요!',J(ans.w,'와과')+' '+v+' 중 바른 값은 □',v)
      ],v);
    }
    // 22h — 틀린 나눗셈 찾기: 17h 패턴의 나눗셈 버전 (틀림 유형별 2가지 분기)
    if(sk==='22h'){
      if(txt!=='계산이 틀린 식은 어느 것일까요?')return null;
      const ans=parseDiv(ansS);
      if(!ans)return null;
      if(ch.length!==4||!okChoice(ch))return null;
      let wrong=0,wi=-1;
      for(let i=0;i<ch.length;i++){
        const p=parseDiv(ch[i]);
        if(!p)return null;
        const r=p.r===null?0:p.r;
        if(!(p.k*p.q+r===p.N&&r<p.k)){wrong++;wi=i;}
      }
      if(wrong!==1||ch[wi]!==ansS)return null;
      const N=ans.N,k=ans.k,qw=ans.q,rw=ans.r===null?0:ans.r;
      if(rw>=k){
        // (가) 나머지형: 나머지 ≥ 나누는 수. 바른 몫 qw+1, 바른 나머지 rw-k.
        const qq=qw+1,r=rw-k;
        if(r<0||r>=k||k*qq+r!==N)return null;
        return finishB([
          num('나머지가 나누는 수보다 크거나 같으면 틀린 나눗셈이에요. 바른 몫을 구해 봐요.',N+' '+DIV+' '+k+'의 몫은 □',qq),
          num('나머지 '+J(rw,'이가')+' 나누는 수 '+k+'보다 크거나 같아서 틀렸어요. 바른 몫을 써 봐요.','바른 몫은 □',qq)
        ],qq);
      }
      // (나) 몫형: 검산이 안 맞음. 바른 몫 qw-1.
      const qq=qw-1,chk=k*qw;
      if(qq<1||k*qq+rw!==N||chk===N)return null;
      return finishB([
        num('곱셈으로 검산해 봐요.',k+' '+TIMES+' '+qw+' = □',chk),
        num(k+' '+TIMES+' '+qw+' = '+chk+(hasJong(String(chk))?'이라서':'라서')+' '+J(N,'와과')+' 맞지 않아요. 바른 몫을 써 봐요.','바른 몫은 □',qq)
      ],qq);
    }
    // 21j — 몫이 가장 큰(작은) 식 찾기: 나누는 수 비교(숫자) → 식 고르기
    if(sk==='21j'){
      const m=txt.match(/^계산 결과가 가장 (큰|작은) 식은 어느 것일까요\?$/);
      if(!m)return null;
      const big=m[1]==='큰';
      if(ch.length!==4)return null;
      const ps=ch.map(c=>{const mm=c.match(/^(\d+) \u00F7 (\d+)$/);return mm?{N:+mm[1],d:+mm[2]}:null;});
      if(ps.some(p=>!p))return null;
      const N=ps[0].N;
      if(!ps.every(p=>p.N===N))return null;
      const dvs=ps.map(p=>p.d);
      if(new Set(dvs).size!==4)return null;
      const winD=big?Math.min(...dvs):Math.max(...dvs);
      if(N%winD!==0)return null;
      if(ansS!==N+' '+DIV+' '+winD||!okChoice(ch))return null;
      return finishC([
        num('똑같은 '+J(N,'을를')+' 나눌 때 나누는 수가 '+(big?'작을수록 몫이 커져요. 나누는 수가 가장 작은 수를 찾아봐요.':'클수록 몫이 작아져요. 나누는 수가 가장 큰 수를 찾아봐요.'),'나누는 수가 가장 '+(big?'작은':'큰')+' 수는 □',winD),
        pick('몫이 가장 '+(big?'큰':'작은')+' 식을 골라 봐요.','계산 결과가 가장 '+m[1]+' 식은 □',ansS,ch)
      ],{});
    }
    // 21m — 곱이 가장 큰(작은) 식 찾기: 가장 큰/작은 곱(숫자) → 식 고르기
    if(sk==='21m'){
      const m=txt.match(/^계산 결과가 가장 (큰|작은) 식은 어느 것일까요\?$/);
      if(!m)return null;
      const big=m[1]==='큰';
      if(ch.length!==4)return null;
      const ps=ch.map(c=>{const mm=c.match(/^(\d+) \u00D7 (\d+)$/);return mm?{a:+mm[1],b:+mm[2],p:+mm[1]*+mm[2]}:null;});
      if(ps.some(p=>!p))return null;
      const vals=ps.map(p=>p.p);
      const win=big?Math.max(...vals):Math.min(...vals);
      if(vals.filter(v=>v===win).length!==1)return null;
      const wi=vals.indexOf(win);
      if(ch[wi]!==ansS||!okChoice(ch))return null;
      return finishC([
        num('각 식을 계산해 봐요. 가장 '+(big?'큰':'작은')+' 곱은 얼마일까요?','가장 '+(big?'큰':'작은')+' 곱은 □',win),
        pick('곱이 가장 '+(big?'큰':'작은')+' 식을 골라 봐요.','계산 결과가 가장 '+m[1]+' 식은 □',ansS,ch)
      ],{});
    }
    // 22j — 나누어떨어지는 식 찾기: 힌트 + 식 고르기 1단계
    if(sk==='22j'){
      if(txt!=='나누어떨어지는(나머지가 0인) 식은 어느 것일까요?')return null;
      if(ch.length!==4)return null;
      const ps=ch.map(c=>{const mm=c.match(/^(\d+) \u00F7 (\d+)$/);return mm?{N:+mm[1],k:+mm[2]}:null;});
      if(ps.some(p=>!p))return null;
      const okIdx=ps.map((p,i)=>p.N%p.k===0?i:-1).filter(i=>i>=0);
      if(okIdx.length!==1||ch[okIdx[0]]!==ansS)return null;
      if(!okChoice(ch))return null;
      return finishC([
        pick('나누어떨어지는 식은 나머지가 0인 식이에요. 각 식을 나눠서 나머지를 확인해 봐요.','나누어떨어지는 식은 □',ansS,ch)
      ],{});
    }
    // 21e — 두 바늘이 직각인 시계: 정답 시계의 시각(숫자) → 라벨 고르기
    if(sk==='21e'){
      const neg=txt.indexOf('직각을 이루지 않는 시계')>=0;
      if(txt!=='긴바늘과 짧은바늘이 직각을 이루는 시계는 어느 것일까요?'&&txt!=='긴바늘과 짧은바늘이 직각을 이루지 않는 시계는 어느 것일까요?')return null;
      const hours={};
      for(const hm of eTxt.matchAll(/([가나다])는 (\d+)시/g))hours[hm[1]]=+hm[2];
      const labs=['가','나','다'];
      if(!labs.every(l=>hours[l]!==undefined))return null;
      if(!/^[가나다]$/.test(ansS)||!okChoice(ch)||ch.length!==3)return null;
      const isRight=h=>h===3||h===9;
      const match=l=>neg?!isRight(hours[l]):isRight(hours[l]);
      const cands=labs.filter(match);
      if(cands.length!==1||cands[0]!==ansS)return null;
      const h=hours[ansS];
      return finishC([
        num(neg?'직각을 이루는 시계는 3시나 9시를 가리켜요. 직각이 아닌 시계는 몇 시를 가리킬까요?':'3시와 9시에만 두 바늘이 직각이 돼요. 직각을 이루는 시계는 몇 시를 가리킬까요?',neg?'직각이 아닌 시계는 □시':'직각을 이루는 시계는 □시',h),
        pick('시계 그림에서 '+h+'시를 가리키는 시계를 찾아 골라 봐요.',neg?'직각을 이루지 않는 시계는 □':'직각을 이루는 시계는 □',ansS,ch)
      ],{pic:true});
    }
    // 21f — 도형의 성질로 이름·설명 찾기
    if(sk==='21f'){
      const D={
        '정사각형':{d:'네 각이 모두 직각이고 네 변의 길이가 모두 같은 도형',t:['네 변의 길이가 모두 같아요','직각이 4개 있어요','변이 4개, 꼭짓점이 4개예요']},
        '직사각형':{d:'네 각이 모두 직각인 사각형',t:['네 각이 모두 직각이에요','변이 4개, 꼭짓점이 4개예요','마주 보는 변의 길이가 같아요']},
        '직각삼각형':{d:'변이 3개이고 한 각이 직각인 도형',t:['직각이 1개 있어요','변이 3개, 꼭짓점이 3개예요']}
      };
      const SIDES={'직각삼각형':3,'직사각형':4,'정사각형':4};
      const m1=txt.match(/^(.+?)에 대한 설명으로 알맞은 것은\?$/);
      if(m1){
        const nm=m1[1];
        if(!D[nm])return null;
        if(!D[nm].t.includes(ansS))return null;
        if(!okChoice(ch))return null;
        const hint=eTxt.split(' 그래서 ')[0];
        if(!hint||hint.indexOf(D[nm].d)<0)return null;
        return finishC([
          pick('이 도형을 그려 보세요. 보기의 설명이 언제나 맞는지 변과 각을 살펴봐요.',nm+'에 대한 설명으로 알맞은 것은 □',ansS,ch)
        ],{});
      }
      const m2=txt.match(/^다음 설명에 알맞은 도형은\?(.+)$/);
      if(m2){
        const desc=m2[1];
        if(!D[ansS]||D[ansS].d!==desc)return null;
        if(!okChoice(ch))return null;
        const n=desc.indexOf('변이 3개')>=0?3:4;
        if(SIDES[ansS]!==n)return null;
        return finishC([
          num('이 도형은 변이 몇 개일까요?','이 도형은 변이 □개',n),
          pick(desc+'이에요. 이 설명에 알맞은 도형을 골라 봐요.','다음 설명에 알맞은 도형은 □',ansS,ch)
        ],{});
      }
      return null;
    }
    // 21o — 알맞은 길이 단위 고르기: 힌트 + 단위 고르기 1단계 (2학년 3n 패턴)
    if(sk==='21o'){
      const m=txt.match(/^□ 안에 알맞은 단위는\?(.+) 약 (\d+) □$/);
      if(!m)return null;
      if(!['mm','cm','m','km'].includes(ansS))return null;
      if(!okChoice(ch)||ch.length!==4)return null;
      if(new Set(ch).size!==4||!['mm','cm','m','km'].every(u=>ch.includes(u)))return null;
      return finishC([
        pick('아주 짧은 길이는 mm, 손에 잡히는 작은 물건은 cm, 긴 길이는 m, 먼 거리는 km로 나타내요. 이 길이는 어느 단위인지 골라 봐요.',m[1]+' 약 '+m[2]+' □',ansS,ch)
      ],{});
    }
    // 22v — 알맞은 들이·무게 단위 고르기: 힌트 + 단위 고르기 1단계 (21o 패턴)
    if(sk==='22v'){
      const m=txt.match(/^□ 안에 알맞은 단위는\?(.+) 약 (\d+) □$/);
      if(!m)return null;
      if(!['mL','L','g','kg','t'].includes(ansS))return null;
      if(!okChoice(ch)||ch.length!==4)return null;
      if(new Set(ch).size!==4||!ch.every(u=>['mL','L','g','kg','t'].includes(u)))return null;
      return finishC([
        pick('적은 양의 들이는 mL, 많은 양의 들이는 L로 나타내요. 가벼운 무게는 g, 우리 주변 물건은 kg, 아주 무거운 것은 t으로 나타내요. (1 L = 1000 mL, 1 kg = 1000 g, 1 t = 1000 kg) 이 양은 어느 단위인지 골라 봐요.',m[1]+' 약 '+m[2]+' □',ansS,ch)
      ],{});
    }
    // 22k — 원의 성질 알맞은 설명 고르기: 핵심 사실 힌트 + 설명 고르기 1단계
    if(sk==='22k'){
      const TT=['한 원에는 중심이 1개 있어요','한 원에서 반지름의 길이는 모두 같아요','한 원에서 지름은 셀 수 없이 많이 그을 수 있어요','지름은 반지름의 2배예요','지름은 원 안에 그을 수 있는 가장 긴 선분이에요','지름은 원의 중심을 지나요','반지름은 지름의 반이에요','원의 중심과 원 위의 한 점을 이은 선분을 반지름이라고 해요'];
      const FF=['한 원에서 반지름은 2개뿐이에요','지름은 반지름의 반이에요','한 원에서 지름은 1개뿐이에요','반지름은 지름보다 길어요','원의 중심은 원 위에 있어요','지름은 원의 중심을 지나지 않아도 돼요','지름과 반지름의 길이는 같아요'];
      const wrong=txt==='원에 대한 설명으로 알맞지 않은 것은?';
      const right=txt==='원에 대한 설명으로 알맞은 것은?';
      if(!wrong&&!right)return null;
      if(!okChoice(ch)||ch.length!==4)return null;
      if(wrong){if(!FF.includes(ansS))return null;}
      else{if(!TT.includes(ansS))return null;}
      let hint;
      if(wrong){
        const em=eTxt.match(/^"[^"]+"는 알맞지 않아요\. (.+)$/);
        if(!em)return null;
        hint=em[1];
      }else{
        hint='한 원에서 반지름의 길이는 모두 같고, 지름은 반지름의 2배예요. 지름은 원의 중심을 지나고, 원 안에 그을 수 있는 가장 긴 선분이에요.';
      }
      return finishC([
        pick(hint+(wrong?' 이 사실들과 맞지 않는 설명을 골라 봐요.':' 이 사실들과 맞는 설명을 골라 봐요.'),'원에 대한 설명으로 알맞'+(wrong?'지 않은':'은')+' 것은 □',ansS,ch)
      ],{});
    }
    // 22m — 원 안에서 가장 긴 선분: 힌트 + 라벨 고르기 1단계
    if(sk==='22m'){
      if(txt!=='원 안에 세 선분 ㄱ, ㄴ, ㄷ을 그었어요. 가장 긴 선분은 어느 것일까요?')return null;
      if(!/^[ㄱㄴㄷ]$/.test(ansS))return null;
      if(!okChoice(ch)||ch.length!==3)return null;
      if(!ch.every(c=>/^[ㄱㄴㄷ]$/.test(c)))return null;
      return finishC([
        pick('원의 중심을 지나는 선분이 지름이고, 지름은 원 안에 그을 수 있는 가장 긴 선분이에요. 중심(검은 점)을 지나는 선분을 찾아봐요.','가장 긴 선분은 □',ansS,ch)
      ],{pic:true});
    }
    // 6e — 가분수와 대분수
    if(sk==='6e'){
      const m1=txt.match(/^(\d+)\/(\d+)[을를] 대분수로 나타내면\?$/);
      if(m1){
        const imp=+m1[1],d=+m1[2];
        const w=Math.floor(imp/d),n=imp%d;
        if(w<1||n<1||n>=d)return null;
        if(ansS!==w+' '+n+'/'+d||!okChoice(ch))return null;
        return finishC([
          num(J(d+'/'+d,'이가')+' 1이에요. '+imp+'/'+d+' 안에 1이 몇 번 들어갈까요?',J(imp,'을를')+' '+J(d,'이로')+' 나누면 몫은 □',w),
          num('남은 것은 얼마일까요?','나머지는 □',n),
          pick('몫이 자연수 부분, 나머지가 분자가 돼요. 대분수로 골라 봐요.','대분수로 나타내면 □',ansS,ch)
        ],{model:!!q.m});
      }
      const m2=txt.match(/^(\d+) (\d+)\/(\d+)[을를] 가분수로 나타내면\?$/);
      if(m2){
        const w=+m2[1],n=+m2[2],d=+m2[3];
        if(w<1||n<1||n>=d)return null;
        const wd=w*d,imp=wd+n;
        if(ansS!==imp+'/'+d||!okChoice(ch))return null;
        return finishC([
          num(J(w,'은는')+' '+J('1/'+d,'이가')+' 몇 개일까요?',w+' '+TIMES+' '+d+' = □',wd),
          num('분자를 더해요.',wd+' + '+n+' = □',imp),
          pick('가분수로 골라 봐요.','가분수로 나타내면 □',ansS,ch)
        ],{model:!!q.m});
      }
      return null;
    }
    // 22g — 몫이 몇 자리 수일까?: 백의 자리 숫자(숫자) → 자릿수 고르기
    if(sk==='22g'){
      const m=txt.match(/^(\d+) \u00F7 (\d+)의 몫은 몇 자리 수일까요\?$/);
      if(!m)return null;
      const N=+m[1],k=+m[2];
      const h=Math.floor(N/100);
      const qv=Math.floor(N/k);
      const dgs=String(qv).length;
      const labels=['한 자리 수','두 자리 수','세 자리 수'];
      if(dgs<1||dgs>3)return null;
      if(ansS!==labels[dgs-1])return null;
      if((h>=k)!==(dgs===3))return null;
      if(!okChoice(ch)||ch.length!==3)return null;
      return finishC([
        num(N+'의 백의 자리 숫자를 먼저 봐요.',N+'의 백의 자리 숫자는 □',h),
        pick(h>=k?('백의 자리 수 '+J(h,'이가')+' 나누는 수 '+k+'보다 크거나 같아서 백의 자리부터 몫이 생겨요. 몫은 몇 자리 수일까요?'):('백의 자리 수 '+J(h,'이가')+' 나누는 수 '+k+'보다 작아서 백의 자리에는 몫을 쓸 수 없어요. 백·십의 자리를 함께 나누니까 몫은 몇 자리 수일까요?'),'몫은 □',ansS,ch)
      ],{});
    }
    // 22o — 수직선에서 분수 읽기: 분모(칸 수) → 분자(칸 수) → 분수 고르기
    if(sk==='22o'){
      const mq=txt.match(/^수직선에서 ▼가 가리키는 수를 (가분수|대분수)로 나타내면\?$/);
      if(!mq)return null;
      const mixed=mq[1]==='대분수';
      const em=eTxt.match(/0과 1 사이가 (\d+)칸으로 나뉘어 있어서 한 칸은 1\/(\d+)이에요\. (?:0에서 (\d+)칸 간 곳|(\d+)에서 (\d+)칸 더 간 곳)이니까/);
      if(!em)return null;
      const d=+em[1];
      if(+em[2]!==d)return null;
      let step2;
      if(!mixed){
        if(em[3]===undefined)return null;
        const k=+em[3];
        if(k%d===0)return null;
        if(ansS!==k+'/'+d)return null;
        step2=num('0에서 몇 칸 간 곳일까요?','0에서 □칸 간 곳',k);
      }else{
        if(em[4]===undefined||em[5]===undefined)return null;
        const w=+em[4],rr=+em[5];
        if(ansS!==w+' '+rr+'/'+d)return null;
        step2=num(w+'에서 몇 칸 더 간 곳일까요?',w+'에서 □칸 더 간 곳',rr);
      }
      if(!okChoice(ch))return null;
      return finishC([
        num('0과 1 사이가 몇 칸으로 나뉘었을까요?','0과 1 사이는 □칸',d),
        step2,
        pick('한 칸이 1/'+d+'이에요. ▼가 가리키는 수를 골라 봐요.','▼가 가리키는 수는 □',ansS,ch)
      ],{pic:true});
    }
    // 22p — 분모가 같은 분수의 크기 순서: 가장 큰/작은 분자 → 나머지 극값 → 순서 고르기
    if(sk==='22p'){
      const m=txt.match(/^분수를 (큰|작은) 것부터 차례로 쓴 것은\?(.+)$/);
      if(!m)return null;
      const desc=m[1]==='큰';
      const fs=m[2].split(',').map(s=>parseFrac(s.trim()));
      if(fs.length!==3||fs.some(f=>!f))return null;
      const d=fs[0].d;
      if(!fs.every(f=>f.d===d))return null;
      const nums=fs.map(f=>f.n);
      if(new Set(nums).size!==3)return null;
      const sorted=[...nums].sort((a,b)=>desc?b-a:a-b);
      const ansStr=sorted.map(n=>n+'/'+d).join(', ');
      if(ansS!==ansStr||!okChoice(ch))return null;
      const first=sorted[0],second=sorted[2];
      return finishC([
        num('분모가 같으면 분자가 클수록 커요. 분자가 가장 '+(desc?'큰':'작은')+' 수는 얼마일까요?','분자가 가장 '+(desc?'큰':'작은')+' 수는 □',first),
        num('분자가 가장 '+(desc?'작은':'큰')+' 수는 얼마일까요?','분자가 가장 '+(desc?'작은':'큰')+' 수는 □',second),
        pick('분자를 비교해 순서대로 써 봐요. 차례로 쓴 것을 골라 봐요.','분수를 '+(desc?'큰':'작은')+' 것부터 차례로 쓴 것은 □',ansS,ch)
      ],{});
    }
    // 22q — 가분수와 대분수의 크기 비교: 대분수→가분수 2단계(숫자) → 더 큰/작은 수·비교 결과 고르기
    if(sk==='22q'){
      const M1=txt.match(/^(\d+) (\d+)\/(\d+)[와과] (\d+)\/(\d+) 중 더 (큰|작은) 수는\?$/);
      const M2=txt.match(/^(\d+) (\d+)\/(\d+)[와과] (\d+)\/(\d+)[을를] 비교해 보세요\. 알맞은 것은\?$/);
      if(!M1&&!M2)return null;
      const mm=M1||M2;
      const w=+mm[1],n=+mm[2],d=+mm[3],p=+mm[4],d2=+mm[5];
      if(d!==d2||n<1||n>=d)return null;
      const mv=w*d+n;
      const M=w+' '+n+'/'+d,I=p+'/'+d;
      const numSteps=[
        num('대분수를 가분수로 바꿔 봐요. 1은 '+d+'/'+d+(hasJong(String(d))?'이에요.':'예요.'),w+' '+TIMES+' '+d+' = □',w*d),
        num('분자를 더해요.',(w*d)+' + '+n+' = □',mv)
      ];
      if(M2){
        if(mv!==p)return null;
        if(ansS!=='두 수의 크기가 같아요')return null;
        if(ch.length!==3||!okChoice(ch))return null;
        const others=ch.filter(c=>c!==ansS);
        if(others.length!==2)return null;
        if(!others.some(c=>c.indexOf(M)===0&&/더 커요$/.test(c)))return null;
        if(!others.some(c=>c.indexOf(I)===0&&/더 커요$/.test(c)))return null;
        return finishC(numSteps.concat([
          pick('대분수를 가분수로 바꾸었어요. 두 수가 같은지 비교해 봐요.',J(M,'와과')+' '+I+' 중 알맞은 것은 □',ansS,ch)
        ]),{});
      }
      const big=M1[6]==='큰';
      if(mv===p)return null;
      const win=(mv>p)===big?M:I;
      if(ansS!==win||!okChoice(ch)||ch.length!==2)return null;
      if(!ch.includes(M)||!ch.includes(I))return null;
      return finishC(numSteps.concat([
        pick('대분수를 가분수로 바꾸었어요. 분모가 같으니까 분자를 비교해 봐요.',J(M,'와과')+' '+I+' 중 더 '+(big?'큰':'작은')+' 수는 □',ansS,ch)
      ]),{});
    }
    // 22u — 조건에 맞는 분수 찾기: 조건에 맞는 분자/분모(숫자) → 분수 고르기
    if(sk==='22u'){
      const m1=txt.match(/^분모가 (\d+)인 (가분수|진분수) 중에서 가장 (작은|큰) 분수는\?$/);
      const m2=txt.match(/^분자가 (\d+)인 진분수 중에서 가장 큰 분수는\?$/);
      if(!m1&&!m2)return null;
      let numAns,stepText,stepEq;
      if(m1){
        const d=+m1[1],kind=m1[2],ext=m1[3];
        if(kind==='가분수'&&ext==='작은'){numAns=d;stepText='가분수는 분자가 분모와 같거나 커요. 가장 작은 가분수의 분자는 얼마일까요?';stepEq='가장 작은 가분수의 분자는 □';if(ansS!==d+'/'+d)return null;}
        else if(kind==='진분수'&&ext==='큰'){numAns=d-1;stepText='진분수는 분자가 분모보다 작아요. 가장 큰 진분수의 분자는 얼마일까요?';stepEq='가장 큰 진분수의 분자는 □';if(ansS!==(d-1)+'/'+d)return null;}
        else return null;
      }else{
        const n=+m2[1];
        numAns=n+1;stepText='진분수는 분자가 분모보다 작아요. 분자가 '+n+'인 가장 큰 진분수의 분모는 얼마일까요?';stepEq='가장 큰 진분수의 분모는 □';
        if(ansS!==n+'/'+(n+1))return null;
      }
      if(!okChoice(ch))return null;
      return finishC([
        num(stepText,stepEq,numAns),
        pick('조건에 맞는 분수를 골라 봐요.','조건에 맞는 분수는 □',ansS,ch)
      ],{});
    }
    // 22z — 수를 그림그래프의 그림으로 나타내기: 큰 그림 개수 → 작은 그림 개수 → 문장 고르기
    if(sk==='22z'){
      const m=txt.match(/^어느 마을의 .+ ([\d,]+)(권|개|명)(?:이에요|예요)\. 그림그래프에 큰 그림\((\d+)(권|개|명)\)과 작은 그림\((\d+)(권|개|명)\)으로 나타내면\?$/);
      if(!m)return null;
      const N=+m[1].replace(/,/g,''),unit=m[2],bigU=+m[3],smallU=+m[5];
      if(m[4]!==unit||m[6]!==unit)return null;
      const big=Math.floor(N/bigU),rem=N%bigU,small=rem/smallU;
      if(rem%smallU!==0||small<0||small>9||big<1||big>9)return null;
      if(ansS!=='큰 그림 '+big+'개, 작은 그림 '+small+'개')return null;
      if(!okChoice(ch))return null;
      return finishC([
        num(bigU+unit+'짜리 큰 그림은 몇 개일까요?',bigU+unit+'짜리 큰 그림은 □개',big),
        num(smallU+unit+'짜리 작은 그림은 몇 개일까요?',smallU+unit+'짜리 작은 그림은 □개',small),
        pick('앞에서 센 큰 그림과 작은 그림의 개수를 바꾸어 쓰지 않았는지 확인해요.','그림으로 나타내면 □',ansS,ch)
      ],{pic:true});
    }
    // 5r — 소수→분수 변형만 (분수→소수 변형은 기존 stepSol이 처리하므로 null)
    if(sk==='5r'){
      const m=txt.match(/^0\.(\d)[을를] 분수로 나타내면\?$/);
      if(!m)return null;
      const d=+m[1];
      if(ansS!==d+'/10'||!okChoice(ch))return null;
      return finishC([
        num(J('0.'+d,'은는')+' 0.1이 몇 개예요?',J('0.'+d,'은는')+' 0.1이 □개',d),
        pick('소수 첫째 자리는 0.1이 몇 개인지 알려줘요. 분모는 10, 분자는 0.1의 개수예요. 분수로 골라 봐요.','0.'+J(d,'을를')+' 분수로 나타내면 □',ansS,ch)
      ],{});
    }
    // 21t — 읽기/쓰기 변형만 (분모·분자 묻기 변형은 기존 stepSol이 처리하므로 null)
    if(sk==='21t'){
      const m1=txt.match(/^(\d+)\/(\d+)[을를] 바르게 읽은 것은\?$/);
      if(m1){
        const n=+m1[1],d=+m1[2];
        const rd=KR10[d]+'분의 '+KR10[n];
        if(!KR10[d]||!KR10[n])return null;
        if(rd!==ansS||!okChoice(ch))return null;
        return finishC([
          num('분모를 먼저 읽어요. 분모는 얼마일까요?','분모는 □',d),
          num('그다음 분자를 읽어요. 분자는 얼마일까요?','분자는 □',n),
          pick('분모를 먼저 읽고 \'분의\', 그다음 분자를 읽어요. 바르게 읽은 것을 골라 봐요.','바르게 읽은 것은 □',ansS,ch)
        ],{});
      }
      const m2=txt.match(/^'(.+)분의 (.+)'[을를] 분수로 나타내면\?$/);
      if(m2){
        const dw=m2[1],nw=m2[2];
        const d=KR10.indexOf(dw),n=KR10.indexOf(nw);
        if(d<1||n<1||n>=d)return null;
        if(ansS!==n+'/'+d||!okChoice(ch))return null;
        return finishC([
          num('\''+dw+'분의 '+nw+'\'에서 아래(분모)는 얼마일까요?','분모는 □',d),
          num('위(분자)는 얼마일까요?','분자는 □',n),
          pick('아래는 분모, 위는 분자예요. 분수로 골라 봐요.','분수로 나타내면 □',ansS,ch)
        ],{});
      }
      return null;
    }
    // 21u — 읽기 변형만 (자리 숫자·0.1 개수 변형은 기존 stepSol이 처리하므로 null)
    if(sk==='21u'){
      const m=txt.match(/^(\d+)\.(\d+)[을를] 바르게 읽은 것은\?$/);
      if(!m)return null;
      const w=+m[1],f=+m[2];
      const rd=RD[w]+' 점 '+RD[f];
      if(!RD[w]||!RD[f])return null;
      if(rd!==ansS||!okChoice(ch))return null;
      return finishC([
        num('소수점 앞(일의 자리)은 얼마일까요?','소수점 앞은 □',w),
        num('소수점 뒤(소수 첫째 자리)는 얼마일까요?','소수점 뒤는 □',f),
        pick('소수는 소수점을 \'점\'이라고 읽고, 소수점 뒤의 숫자는 하나씩 읽어요. 바르게 읽은 것을 골라 봐요.','바르게 읽은 것은 □',ansS,ch)
      ],{});
    }
    // 21x — 분수 답 변형만 (소수 답 변형은 기존 stepSol이 처리하므로 null)
    if(sk==='21x'){
      const m=txt.match(/^가장 (큰|작은) 수는\?$/);
      if(!m)return null;
      const big=m[1]==='큰';
      const fm=ansS.match(/^(\d+)\/10$/);
      if(!fm)return null;
      const cnt=c=>{
        const a=String(c).match(/^(\d)\/10$/);
        if(a)return +a[1];
        const b=String(c).match(/^0\.(\d)$/);
        if(b)return +b[1];
        return null;
      };
      const counts=ch.map(cnt);
      if(counts.some(v=>v===null))return null;
      if(!okChoice(ch))return null;
      const n=+fm[1];
      const win=big?Math.max(...counts):Math.min(...counts);
      if(n!==win)return null;
      if(counts.filter(v=>v===win).length!==1)return null;
      return finishC([
        num(J(n+'/10','은는')+' 0.1이 몇 개예요?',J(n+'/10','은는')+' 0.1이 □개',n),
        pick('분수와 소수를 모두 \'0.1이 몇 개인지\'로 바꿔서 비교해요. 가장 '+(big?'큰':'작은')+' 수를 골라 봐요.','가장 '+(big?'큰':'작은')+' 수는 □',ansS,ch)
      ],{});
    }
    // 22b — 자릿수 변형만 (일의 자리 숫자 변형은 기존 stepSol이 처리하므로 null)
    if(sk==='22b'){
      const m=txt.match(/^(\d+) \u00D7 (\d+)의 곱은 몇 자리 수일까요\?$/);
      if(!m)return null;
      const a=+m[1],b=+m[2],p=a*b;
      const dgs=String(p).length;
      const labels=['두 자리 수','세 자리 수','네 자리 수','다섯 자리 수'];
      if(dgs<2||dgs>5)return null;
      if(ansS!==labels[dgs-2])return null;
      if(!okChoice(ch)||ch.length!==4)return null;
      return finishC([
        num(a+' '+TIMES+' '+J(b,'을를')+' 계산해 봐요.',a+' '+TIMES+' '+b+' = □',p),
        pick('곱을 구했어요. 몇 자리 수인지 골라 봐요.',a+' '+TIMES+' '+b+'의 곱은 □',ansS,ch)
      ],{});
    }
    // 22e — "될 수 없는 수" 변형만 ("될 수 있는 가장 큰 수" 변형은 기존 stepSol이 처리하므로 null)
    if(sk==='22e'){
      const m=txt.match(/^어떤 수를 (\d+)(?:으로|로) 나누었을 때 나머지가 될 수 없는 수는\?$/);
      if(!m)return null;
      const d=+m[1];
      const ansN=+ansS;
      if(!/^\d+$/.test(ansS)||ansN<d)return null;
      if(!okChoice(ch))return null;
      const vals=ch.map(c=>/^\d+$/.test(c)?+c:null);
      if(vals.some(v=>v===null))return null;
      if(vals.filter(v=>v>=d).length!==1)return null;
      return finishC([
        num('나머지는 나누는 수보다 작아야 해요. 나누는 수는 얼마일까요?','나누는 수는 □',d),
        pick(d+'보다 크거나 같은 수는 나머지가 될 수 없어요. 골라 봐요.',d+'보다 크거나 같은 수는 □',ansS,ch)
      ],{});
    }
    // 22r — "몇 개이면 얼마" 변형만 ("몇 개인 수일까요?" 변형은 기존 stepSol이 처리하므로 null)
    if(sk==='22r'){
      const m=txt.match(/^1\/(\d+)이 (\d+)개이면 얼마일까요\?$/);
      if(!m)return null;
      const d=+m[1],n=+m[2];
      if(ansS!==n+'/'+d||!okChoice(ch))return null;
      return finishC([
        num('1/'+d+'이 '+n+'개이면 분자는 얼마일까요?','1/'+d+'이 '+n+'개이면 분자는 □',n),
        pick('1/'+d+'이 '+n+'개이면 분자가 '+J(n,'이가')+' 돼요. 분수를 골라 봐요.','1/'+d+'이 '+n+'개이면 □',ansS,ch)
      ],{});
    }
    // 21k — 뺄셈식 변형만 ("몇 번 빼면 0이 될까요?" 변형은 기존 stepSol이 처리하므로 null)
    if(sk==='21k'){
      const m=txt.match(/^(\d+) \u00F7 (\d+)[을를] 뺄셈식으로 나타낸 것 중 0이 되도록 바르게 나타낸 것은\? \(빼는 횟수를 세어 보세요\)$/);
      if(!m)return null;
      const n=+m[1],k=+m[2];
      if(n%k!==0)return null;
      const q=n/k;
      const mk=c=>n+Array(c).fill(' '+MINUS+' '+k).join('')+' = 0';
      if(ansS!==mk(q)||!okChoice(ch))return null;
      const cntSub=c=>{
        const parts=String(c).split(' '+MINUS+' '+k);
        if(parts.length<2)return null;
        if(parts[0]!==String(n))return null;
        if(parts[parts.length-1]!==' = 0')return null;
        for(let i=1;i<parts.length-1;i++)if(parts[i]!=='')return null;
        return parts.length-1;
      };
      const counts=ch.map(cntSub);
      if(counts.some(v=>v===null))return null;
      if(counts.filter(v=>v===q).length!==1)return null;
      if(ch[counts.indexOf(q)]!==ansS)return null;
      return finishC([
        num(n+'에서 '+J(k,'을를')+' 몇 번 빼면 0이 될까요?',n+'에서 '+J(k,'을를')+' □번 빼면 0이 돼요',q),
        pick('빼는 수 '+J(k,'이가')+' '+q+'개인 식이 알맞아요. 뺄셈식을 골라 봐요.','0이 되도록 바르게 나타낸 식은 □',ansS,ch)
      ],{});
    }
    // 22w — 최종 비교값이 10000 이상인 변형만 (4자리 이하 변형은 기존 stepSol이 처리하므로 null)
    //   마지막 단계만 선택 단계로 전환한다 (1·2단계 숫자 단계는 그대로).
    if(sk==='22w'){
      const m=txt.match(/^(.+?)(?:와|과) (.+?) 중 (\S+) 더 (많은|적은|무거운|가벼운) 것은/);
      if(!m)return null;
      const A=m[1],B=m[2],want=m[4];
      const ma=A.match(/(\d+) (L|kg|t)(?: (\d+) (mL|g))?/);
      if(!ma)return null;
      const k=+ma[1],uB=ma[2],mm=ma[3]?+ma[3]:0,uS=ma[4]||'kg';
      const mb=B.match(/(\d+) (mL|g|kg)/);
      if(!mb)return null;
      const bv=+mb[1],av=k*1000+mm;
      const big=want==='많은'||want==='무거운';
      const winA=(av>bv)===big;
      const winner=winA?av:bv;
      if(winner<10000)return null;
      if(ansS!==(winA?A:B))return null;
      if(!okChoice(ch)||ch.length!==2)return null;
      return finishC([
        num('1 '+uB+(uB==='L'?'는':'은')+' 1000 '+uS+(uS==='mL'?'예요':'이에요')+'. '+k+' '+uB+(uB==='L'?'는':'은')+' 몇 '+uS+(uS==='mL'?'예요':'이에요')+'?',k+' '+TIMES+' 1000 = □',k*1000),
        num('남은 '+uS+'도 더해요.',(k*1000)+' + '+mm+' = □',av),
        pick('이제 단위가 같아요. '+av+' '+uS+(uS==='mL'?'와 ':'과 ')+bv+' '+uS+' 중 더 '+want+' 쪽을 골라 봐요.','더 '+want+' 것은 □',ansS,ch)
      ],{model:!!q.m});
    }
    return null;
  }catch(e){return null;}
}

// ============================================================================
// 몬스터디 1학년 단계 풀이 — D조 (새 스킬 1x01~1x28 전용)
// 베이스: 테스트본 ~/workspace/monsterdi-town22-test/index.html (라이브 ab00ac7)
// 업로드 금지 — 이 파일은 코드 조각. 병합 시 아래 "삽입 위치" 참조.
// ----------------------------------------------------------------------------
// 삽입 위치 1) 함수 정의: 이 파일 전체를 `function stepSol(q){` 바로 앞에 삽입.
// 삽입 위치 2) 디스패치: stepSol() 맨 앞, G1C 디스패치 바로 뒤에 1줄 추가:
//   var r=stepSolG1D(q); if(r) return r;
//   (G1D는 '1x' 스킬에만 반응하고 나머지는 null을 반환하므로 순서는 무관.)
// 규칙 (기존 stepSolG1A/B/C와 동일): 모든 단계 답은 코드에서 직접 계산,
//   단계 답은 숫자만·최대 4자리(선택 단계는 choice 버튼이라 해당 없음),
//   각 단계 식(eq)에 □ 정확히 하나. 배틀 fast 모드·오답 재출현 큐는 건드리지 않음.
//   숫자 답 스킬은 final=숫자(ansN), 보기 고르기 스킬은 final=String(q.a).
//   1x13/1x14는 정답이 식 문자열이라 final=계산값(숫자) — G1B(17d/17h/18j)와 같은 방식.
// 의존: 전역 wbKind, J, hasJong, stripTags (index.html에 이미 있음).
// ============================================================================
function stepSolG1D(q){
  try{
    if(!q||wbKind(q)!=='math')return null;
    const sk=q.sk;if(!sk||sk.slice(0,2)!=='1x')return null;
    const txt=stripTags(String(q.q||''));
    const eTxt=stripTags(String(q.e||''));
    const ansS=String(q.a);
    const ansN0=ansS.replace(/,/g,'').replace(/[^\d-]/g,'');
    const ansN=ansN0===''?NaN:+ansN0;
    const ch=(q.ch||[]).map(String);
    const uniq=a=>[...new Set(a.map(String))];
    const num=(text,eq,ans)=>({text,eq,ans:String(ans)});
    const pick=(text,eq,ans,choice)=>({text,eq,ans:String(ans),choice:choice.map(String)});
    const okChoice=c=>{const u=uniq(c);return u.length>=2&&u.length<=4&&u.includes(ansS);};
    const parseEq=s=>{const m=String(s).match(/(\d+)\s*([+−])\s*(\d+)(?:\s*=\s*(\d+))?/);if(!m)return null;return{a:+m[1],op:m[2],b:+m[3],w:m[4]===undefined?null:+m[4]};};
    const checkSteps=steps=>{
      if(!steps||steps.length<1||steps.length>4)return false;
      for(const s of steps){
        if(!s||typeof s.text!=='string'||!s.text)return false;
        if(!s.eq||(String(s.eq).split('□').length-1)!==1)return false;
        if(s.choice){const u=uniq(s.choice);if(u.length<2||u.length>4||!u.includes(String(s.ans)))return false;}
        else{if(!/^\d+$/.test(String(s.ans))||String(s.ans).length>9)return false;}
      }
      return true;
    };
    const finish=(steps,final,flags)=>{
      if(!checkSteps(steps))return null;
      if(final!==ansS&&final!==ansN)return null;
      return Object.assign({steps,final},flags||{});
    };
    // 두 수 크기 비교 공용 (G1A cmpPair와 동일 — 1x28 전용, 두 자리 수만 옴).
    const cmpPair=(a,b,big,pre)=>{
      const dir=big?'큰':'작은',ans=big?Math.max(a,b):Math.min(a,b);
      if(ans!==ansN)return null;
      const subj=J(a,'와과')+' '+b+' 중 더 '+dir+' 수는';
      const t1=Math.floor(a/10),t2=Math.floor(b/10),o1=a%10,o2=b%10;
      if(t1!==t2){
        const w=big?Math.max(t1,t2):Math.min(t1,t2);
        return [num((pre||'')+'10개씩 묶음의 수부터 비교해요. 묶음의 수 '+J(t1,'와과')+' '+t2+' 중 더 '+dir+' 쪽이 더 '+dir+' 수예요.',J(t1,'와과')+' '+t2+' 중 더 '+dir+' 수는 □',w),
                num('이제 답을 써 봐요.',subj+' □',ans)];
      }
      const w=big?Math.max(o1,o2):Math.min(o1,o2);
      return [num((pre||'')+'10개씩 묶음의 수가 둘 다 '+t1+(hasJong(String(t1))?'이에요':'예요')+'. 묶음의 수가 같으면 낱개의 수를 비교해요.',J(o1,'와과')+' '+o2+' 중 더 '+dir+' 수는 □',w),
              num('이제 답을 써 봐요.',subj+' □',ans)];
    };

    // 1x01 — 숫자 보고 개수 고르기: 숫자 읽기 → 같은 개수 고르기 (1단계)
    if(sk==='1x01'){
      const m=eTxt.match(/[와과] 같은 개수는 (\S+) (\d+)개예요/);if(!m)return null;
      const f=m[1],n=+m[2];
      if(!/^숫자 \d+[와과] 같은 개수는 어느 것일까요\?$/.test(txt))return null;
      if(ansS!==f.repeat(n)||!okChoice(ch))return null;
      return finish([pick('숫자 '+n+'을 읽어 봐요. '+f+'가 '+n+'개인 것을 골라 봐요.','숫자 '+J(n,'와과')+' 같은 개수는 □',ansS,ch)],ansS,{pic:true});
    }
    // 1x02 — 6~9개 사물 세기: 목표 사물만 세기 (1단계)
    if(sk==='1x02'){
      const m=txt.match(/^그림에서 (\S+)는 모두 몇 개일까요\?$/);if(!m)return null;
      const em=eTxt.match(/(\d+)개예요/);if(!em||+em[1]!==ansN)return null;
      return finish([num(m[1]+'만 하나씩 짚어 세어 봐요.',m[1]+'는 모두 □개',ansN)],ansN,{pic:true});
    }
    // 1x03 — 앞·뒤에서 몇째인지: 뒤에 남은 수 → 반대쪽 몇 번째 (2단계)
    if(sk==='1x03'){
      const m=txt.match(/^(앞|뒤)에서 (\d+)번째 동물은 (앞|뒤)에서 몇 번째일까요\?$/);if(!m)return null;
      const k=+m[2];
      const em=eTxt.match(/동물은 모두 (\d+)마리예요/);if(!em)return null;
      const n=+em[1];
      if(ansN!==n-k+1||n-k<1)return null;
      return finish([num('동물은 모두 '+n+'마리예요. '+m[1]+'에서 '+k+'번째 동물의 '+(m[1]==='앞'?'뒤':'앞')+'에 남은 동물을 세어 봐요.',n+' − '+k+' = □',n-k),
                     num('남은 동물 수에 자기 자신 1을 더하면 반대쪽에서 몇 번째인지 알 수 있어요.',(n-k)+' + 1 = □',n-k+1)],ansN,{pic:true});
    }
    // 1x04 — 수직선에서 1만큼 이동하기: 1칸 이동 = 1 크거나 작아지기 (1단계)
    if(sk==='1x04'){
      const m=txt.match(/^수직선에서 (\d+)에서 (오른쪽|왼쪽)으로 1칸 가면\?$/);if(!m)return null;
      const n=+m[1],rt=m[2]==='오른쪽';
      if(ansN!==(rt?n+1:n-1))return null;
      return finish([num(rt?'오른쪽으로 1칸 가면 1 커져요.':'왼쪽으로 1칸 가면 1 작아져요.',n+(rt?' + 1 = □':' − 1 = □'),ansN)],ansN,{model:true});
    }
    // 1x05 — 0의 뜻 찾기: 0개인 것 고르기 (1단계)
    if(sk==='1x05'){
      if(txt!=='그림을 보세요. 아무것도 없는 것은 어느 것일까요?')return null;
      const m=eTxt.match(/0개인 것은 (.+?)예요/);if(!m||m[1]!==ansS||!okChoice(ch))return null;
      return finish([pick('0은 아무것도 없다는 뜻이에요. 0개인 것을 골라 봐요.','아무것도 없는 것은 □',ansS,ch)],ansS,{pic:true});
    }
    // 1x06 — 0과 수의 크기 비교: 0이 가장 작은 수 (1단계)
    if(sk==='1x06'){
      const m=txt.match(/^0과 (\d+) 중 더 (큰|작은) 수는\?$/);if(!m)return null;
      const n=+m[1],big=m[2]==='큰';
      if(ansN!==(big?n:0))return null;
      return finish([num('0은 아무것도 없다는 뜻이에요. 1보다 1 작은 수가 0이에요.','0과 '+n+' 중 더 '+m[2]+' 수는 □',ansN)],ansN,{model:true});
    }
    // 1x07 — 점 그림으로 두 수 크기 비교: 왼쪽 점 세기 → 비교 (2단계)
    if(sk==='1x07'){
      const m=txt.match(/^(●+)와 (●+) 중 더 (큰|작은) 수/);if(!m)return null;
      const a=m[1].length,b=m[2].length,big=m[3]==='큰';
      const ans=big?Math.max(a,b):Math.min(a,b);
      if(ans!==ansN)return null;
      return finish([num('왼쪽 점을 하나씩 세어 봐요.','왼쪽 점은 □개',a),
                     num('오른쪽 점은 '+b+'개예요. 두 수를 비교해 봐요.',a+'와 '+b+' 중 더 '+m[3]+' 수는 □',ans)],ansN,{model:true});
    }
    // 1x08 — 물건 3개 중 모양 찾기: 특징 힌트 → 모양 이름 고르기 (1단계)
    if(sk==='1x08'){
      const m=txt.match(/^(.+? 모양)인 물건은 어느 것일까요\?$/);if(!m)return null;
      const kind=m[1];
      const em=eTxt.match(/^(.+?)[은는] (.+? 모양)이에요\. (.+)$/);if(!em||em[2]!==kind||em[1]!==ansS||!okChoice(ch))return null;
      return finish([pick(em[3]+' 이 특징을 가진 물건을 골라 보세요.',kind+'인 물건은 □',ansS,ch)],ansS,{pic:true});
    }
    // 1x09 — 모양 물건 이름 맞히기: 특징 힌트 → 모양 이름 고르기 (1단계)
    if(sk==='1x09'){
      if(txt!=='이 물건의 모양은 무엇일까요?')return null;
      const em=eTxt.match(/^(.+? 모양)이에요\. (.+)$/);if(!em||em[1]!==ansS||!okChoice(ch))return null;
      return finish([pick(em[2]+' 이 물건의 모양 이름을 골라 봐요.','이 물건의 모양은 □',ansS,ch)],ansS,{pic:true});
    }
    // 1x10 — 만들기에 필요한 모양: 특징 힌트 → 필요한 모양 고르기 (1단계)
    if(sk==='1x10'){
      const em=eTxt.match(/^(.+?)[은는] (.+? 모양)으로 만들 수 있어요\. (.+)$/);if(!em||em[2]!==ansS||!okChoice(ch))return null;
      const thing=em[1];
      if(txt.indexOf(thing)<0)return null;
      return finish([pick(em[3]+' '+J(thing,'을를')+' 만드는 데 필요한 모양을 골라 봐요.',J(thing,'을를')+' 만들려면 □',ansS,ch)],ansS,{});
    }
    // 1x11 — 쌓은 모양에서 빠진 모양 찾기: 특징 힌트 → 빠진 모양 고르기 (1단계)
    if(sk==='1x11'){
      if(txt!=='놀이터에 미끄럼틀을 만들어요. 왼쪽부터 쌓은 모양이에요. 가운데 빠진 모양은?')return null;
      const em=eTxt.match(/^빠진 모양은 (.+? 모양)이에요\. (.+)$/);if(!em||em[1]!==ansS||!okChoice(ch))return null;
      return finish([pick(em[2]+' 빠진 모양을 골라 봐요.','가운데 빠진 모양은 □',ansS,ch)],ansS,{pic:true});
    }
    // 1x12 — 숨은 모양 개수 세기: 목표 모양만 세기 (1단계)
    if(sk==='1x12'){
      const m=txt.match(/^(.+? 모양)인 물건은 모두 몇 개일까요\?$/);if(!m)return null;
      const em=eTxt.match(/(\d+)개예요/);if(!em||+em[1]!==ansN)return null;
      return finish([num(m[1]+'인 물건만 하나씩 짚어 세어 봐요.',m[1]+'인 물건은 모두 □개',ansN)],ansN,{pic:true});
    }
    // 1x13 — 덧셈 그림 보고 식 고르기: 합 세기 → 식 계산 (2단계, G1B 방식)
    if(sk==='1x13'){
      const ans=parseEq(q.a);if(!ans||ans.op!=='+'||ans.w===null)return null;
      const em=eTxt.match(/● (\d+)개와 ● (\d+)개를 합하니까/);if(!em)return null;
      const a=+em[1],b=+em[2];
      if(ans.a!==a||ans.b!==b||ans.w!==a+b)return null;
      const s=a+b;
      const steps=[num('점을 모두 합해 봐요.',a+'개와 '+b+'개를 합하면 □개',s),
                   num('알맞은 식을 직접 계산해 봐요.',a+' + '+b+' = □',s)];
      if(!checkSteps(steps))return null;
      return {steps,final:s,model:true};
    }
    // 1x14 — 뺄셈 그림 보고 식 고르기: 남은 수 세기 → 식 계산 (2단계, G1B 방식)
    if(sk==='1x14'){
      const ans=parseEq(q.a);if(!ans||ans.op!=='−'||ans.w===null)return null;
      const em=eTxt.match(/● (\d+)개에서 (\d+)개를 덜어 내면/);if(!em)return null;
      const a=+em[1],b=+em[2];
      if(ans.a!==a||ans.b!==b||ans.w!==a-b)return null;
      const d=a-b;
      const steps=[num('덜어 내고 남은 점을 세어 봐요.',a+'개에서 '+b+'개를 덜어 내면 □개가 남아요',d),
                   num('알맞은 식을 직접 계산해 봐요.',a+' − '+b+' = □',d)];
      if(!checkSteps(steps))return null;
      return {steps,final:d,model:true};
    }
    // 1x15 — 뺄셈 □ 구하기: 빼는 수/처음 수 구하기 (1단계)
    if(sk==='1x15'){
      let m=txt.match(/^(\d+) − □ = (\d+)에서 □는\?$/);
      if(m){const a=+m[1],d=+m[2],b=a-d;if(b<1||ansN!==b)return null;
        return finish([num('□는 빼는 수예요. 전체 수에서 남은 수를 빼면 구할 수 있어요.',a+' − '+d+' = □',b)],ansN,{model:true});}
      m=txt.match(/^□ − (\d+) = (\d+)에서 □는\?$/);
      if(!m)return null;
      const b=+m[1],d=+m[2],a=d+b;
      if(ansN!==a)return null;
      return finish([num('□는 처음 수예요. 남은 수에 뺀 수를 더하면 구할 수 있어요.',d+' + '+b+' = □',a)],ansN,{model:true});
    }
    // 1x16 — 0이 있는 덧셈·뺄셈 이야기: 0을 더하거나 빼면 그대로 (1단계)
    if(sk==='1x16'){
      if(txt.indexOf('0')<0)return null;
      let m=eTxt.match(/(\d+) \+ 0 = (\d+)/);
      if(m){const a=+m[1];if(+m[2]!==a||ansN!==a)return null;
        return finish([num('0을 더해도 수는 그대로예요.',a+' + 0 = □',a)],ansN,{});}
      m=eTxt.match(/0 \+ (\d+) = (\d+)/);
      if(m){const a=+m[1];if(+m[2]!==a||ansN!==a)return null;
        return finish([num('0에 어떤 수를 더하면 그 수 그대로예요.','0 + '+a+' = □',a)],ansN,{});}
      m=eTxt.match(/(\d+) − 0 = (\d+)/);
      if(!m)return null;
      const a=+m[1];if(+m[2]!==a||ansN!==a)return null;
      return finish([num('어떤 수에서 0을 빼면 그 수 그대로예요.',a+' − 0 = □',a)],ansN,{});
    }
    // 1x17 — 저울로 무게 비교하기: 아래로 내려간 쪽이 더 무거워요 (1단계)
    if(sk==='1x17'){
      const m=txt.match(/^(.+?)[와과] (.+?)[을를] 저울에 올렸더니 (.+?) 쪽이 아래로 내려갔어요\. 더 (무거운|가벼운) 것은\?$/);
      if(!m)return null;
      const A=m[1],B=m[2],down=m[3],dir=m[4];
      if(down!==A&&down!==B)return null;
      const ans=dir==='무거운'?down:(down===A?B:A);
      if(ans!==ansS||!okChoice(ch))return null;
      return finish([pick('저울에서 아래로 내려간 쪽이 더 무거워요. '+J(down,'은는')+' 아래로 내려갔어요. 골라 봐요.','더 '+dir+' 것은 □',ansS,ch)],ansS,{});
    }
    // 1x18 — 넓이 비교하기(칸 수): 칸 수 비교 → 더 넓은/좁은 종이 고르기 (2단계)
    if(sk==='1x18'){
      const m=txt.match(/^종이 가는 (\d+)칸, 종이 나는 (\d+)칸이에요\. 더 (넓은|좁은) 종이는\?$/);if(!m)return null;
      const a=+m[1],b=+m[2],dir=m[3];
      const win=dir==='넓은'?Math.max(a,b):Math.min(a,b);
      const winSym=(dir==='넓은'?(a>b):(a<b))?'가':'나';
      if(winSym!==ansS||!okChoice(ch))return null;
      return finish([num('먼저 두 종이의 칸 수를 비교해요.',a+'칸과 '+b+'칸 중 더 '+(dir==='넓은'?'많은':'적은')+' 칸 수는 □',win),
                     pick('칸이 더 '+(dir==='넓은'?'많은':'적은')+' 쪽이 더 '+dir+' 종이예요. 골라 봐요.','더 '+dir+' 종이는 □',ansS,ch)],ansS,{model:true});
    }
    // 1x19 — 들이 비교하기: 더 큰 그릇이 더 많이 담겨요 (1단계)
    if(sk==='1x19'){
      const m=txt.match(/^(.+?)[와과] (.+?) 중 더 (많이|적게) 담을 수 있는 것은\?$/);if(!m)return null;
      const A=m[1],B=m[2],dir=m[3];
      const em=eTxt.match(/^(.+?)[은는] (.+?)보다 커서 더 많이 담을 수 있어요/);if(!em||em[1]!==A||em[2]!==B)return null;
      const ans=dir==='많이'?A:B;
      if(ans!==ansS||!okChoice(ch))return null;
      return finish([pick(J(A,'은는')+' '+B+'보다 커서 더 많이 담을 수 있어요. 골라 봐요.','더 '+dir+' 담을 수 있는 것은 □',ansS,ch)],ansS,{});
    }
    // 1x20 — 들이 직접 비교하기(세 그릇): 가장 많이/적게 담기는 그릇 (1단계)
    if(sk==='1x20'){
      const m=txt.match(/^(.+?), (.+?), (.+?)[이가] 있어요\. 이 중 가장 (많이|적게) 담을 수 있는 것은\?$/);if(!m)return null;
      const dir=m[4];
      const em=eTxt.match(/^(.+?)[은는] (.+?)보다 크고, (.+?)[은는] (.+?)보다 커요\. 가장 (많이|적게) 담을 수 있는 것은 (.+?)(?:예요|이에요)\.$/);if(!em)return null;
      const big=em[1],mid=em[2],small=em[4];
      if(em[3]!==mid||em[5]!==dir||em[6]!==ansS)return null;
      const ans=dir==='많이'?big:small;
      if(ans!==ansS)return null;
      const names=[m[1],m[2],m[3]].sort();const want=[big,mid,small].sort();
      if(JSON.stringify(names)!==JSON.stringify(want))return null;
      if(!okChoice(ch))return null;
      return finish([pick(J(big,'이가')+' '+mid+'보다 크고, '+J(mid,'이가')+' '+small+'보다 커요. 골라 봐요.','가장 '+dir+' 담을 수 있는 것은 □',ansS,ch)],ansS,{});
    }
    // 1x21 — 10 알아보기: 10 세기 / 10 가르기 / 10 만들기 (1~2단계)
    if(sk==='1x21'){
      if(/모두 몇 개일까요\?$/.test(txt)){
        if(!/모두 10개예요/.test(eTxt)||ansN!==10)return null;
        return finish([num('10개씩 묶어 봐요.','10개씩 묶음은 □개',1),
                       num('모두 몇 개인지 세어 봐요.','모두 □개',10)],ansN,{pic:true});}
      let m=txt.match(/^10을 (\d+)[와과] □로 가르면 □는\?$/);
      if(m){const a=+m[1],b=10-a;if(ansN!==b)return null;
        return finish([num(a+'에 몇을 더하면 10이 될까요?',a+' + □ = 10',b)],ansN,{model:true});}
      m=txt.match(/^(\d+)개가 있어요\. 10개가 되려면 몇 개 더 필요할까요\?$/);
      if(!m)return null;
      const a=+m[1],b=10-a;if(ansN!==b)return null;
      return finish([num(a+'에 몇을 더하면 10이 될까요?',a+' + □ = 10',b)],ansN,{model:true});
    }
    // 1x22 — 십몇 수 모형 읽기: 묶음 10 → 낱개 더하기 → 답 (3단계)
    if(sk==='1x22'){
      if(txt!=='수 모형을 보고 얼마인지 알아봐요.')return null;
      const em=eTxt.match(/10 \+ (\d+) = (\d+)/);if(!em)return null;
      const o=+em[1],n=+em[2];
      if(ansN!==n||n!==10+o)return null;
      return finish([num('10개씩 묶음 1개는 10이에요.','10개씩 묶음 1개는 □',10),
                     num('낱개를 더해 봐요.','10 + □ = '+n,o),
                     num('이제 답을 써 봐요.','모두 □',n)],ansN,{model:true});
    }
    // 1x23 — 50까지의 수 가르기: 십의 자리 → 알맞은 가르기 고르기 (2단계)
    if(sk==='1x23'){
      const m=txt.match(/^(\d+)[을를] 몇십과 몇으로 가르면\?$/);if(!m)return null;
      const n=+m[1];
      const em=eTxt.match(/(\d+)과 (\d+)(?:으)?로 가를 수 있어요/);if(!em)return null;
      const t10=+em[1],o=+em[2];
      if(t10+o!==n||t10%10!==0)return null;
      const t=t10/10;
      if(ansS!==J(t10,'와과')+' '+o||!okChoice(ch))return null;
      return finish([num('10개씩 묶음이 몇 개인지 봐요.',n+'은 10개씩 □묶음과 낱개 '+o+'개',t),
                     pick('10개씩 '+t+'묶음은 '+t10+'이에요. 알맞은 가르기를 골라 봐요.',J(n,'을를')+' 가르면 □',ansS,ch)],ansS,{model:true});
    }
    // 1x24 — 10개씩 묶음 수 세기: 묶인 막대만 세기 (1단계)
    if(sk==='1x24'){
      if(txt!=='10개씩 묶음은 모두 몇 개일까요?')return null;
      const em=eTxt.match(/막대를 세어 보면 (\d+)개예요/);if(!em||+em[1]!==ansN)return null;
      return finish([num('10개씩 묶인 막대만 하나씩 세어 봐요. 낱개는 세지 않아요.','10개씩 묶음은 □개',ansN)],ansN,{model:true});
    }
    // 1x25 — 50까지 사물 개수 세기: 묶음 수 → 낱개 더하기 → 답 (3단계)
    if(sk==='1x25'){
      const em=eTxt.match(/(\d+) \+ (\d+) = (\d+)/);if(!em)return null;
      const t10=+em[1],o=+em[2],n=+em[3];
      if(t10%10!==0||ansN!==n)return null;
      return finish([num('10개씩 묶음을 세어 봐요.','10개씩 묶음은 □개',t10/10),
                     num('낱개를 더해 봐요.',t10+' + □ = '+n,o),
                     num('이제 답을 써 봐요.','모두 □개',n)],ansN,{model:true});
    }
    // 1x26 — 50까지 수 순서 빈칸 채우기: □ 앞의 수 + 1 (1단계)
    if(sk==='1x26'){
      const m=txt.match(/수는\?([\d, □]+)$/);if(!m)return null;
      const ent=m[1].split(',').map(s=>s.trim());
      const k=ent.indexOf('□');if(k<1)return null;
      const prev=+ent[k-1];
      if(!Number.isInteger(prev)||ansN!==prev+1)return null;
      return finish([num('앞뒤 수를 봐요. □ 앞의 수는 '+prev+'예요. 1씩 커지는 순서니까 다음 수를 써 봐요.',prev+' 다음 수는 □',ansN)],ansN,{model:true});
    }
    // 1x27 — 50까지 수 순서대로 나열하기: 오름차순인 보기 고르기 (1단계)
    if(sk==='1x27'){
      if(txt!=='작은 수부터 순서대로 나열한 것은?')return null;
      const em=eTxt.match(/나열하면 (.+?)예요/);if(!em||em[1]!==ansS||!okChoice(ch))return null;
      const nums=ansS.split(',').map(s=>+s.trim());
      if(nums.length!==3||nums.some(v=>!Number.isInteger(v)))return null;
      if(!(nums[0]<nums[1]&&nums[1]<nums[2]))return null;
      let asc=0;
      for(const c of ch){const vs=c.split(',').map(s=>+s.trim());if(vs.length===3&&vs[0]<vs[1]&&vs[1]<vs[2])asc++;}
      if(asc!==1)return null;
      return finish([pick('작은 수부터 커지는 순서로 나열된 것을 골라 봐요.','작은 수부터 순서대로 나열한 것은 □',ansS,ch)],ansS,{});
    }
    // 1x28 — 수 모형으로 두 수 크기 비교: 자리 비교 → 답 (G1A cmpPair 재사용, 2단계)
    if(sk==='1x28'){
      const m=txt.match(/^수 모형을 보고 더 (큰|작은) 수는 어느 것일까요\?$/);if(!m)return null;
      const big=m[1]==='큰';
      const chs=ch.map(Number);
      if(chs.length!==2||chs.some(v=>!Number.isInteger(v)||v<10||v>49)||chs[0]===chs[1])return null;
      if(!chs.includes(ansN))return null;
      const r=cmpPair(chs[0],chs[1],big,'수 모형의 두 수는 '+chs[0]+'와 '+chs[1]+(hasJong(String(chs[1]))?'이에요. ':'예요. '));
      if(!r)return null;
      return finish(r,ansN,{model:true});
    }
    return null;
  }catch(e){return null;}
}

// ---- 몬스터디 1학년 2학기 차시 선택 — 새 스킬 31개(1y201~1y231) 단계 풀이 stepSolG1S2 ----
// 담당: 1y201~1y231 전부 (A 숫자형 + C 보기 고르기형 혼합).
//   A형(숫자 답): 1y202, 1y205, 1y206, 1y208, 1y209, 1y212, 1y214, 1y221, 1y222,
//                 1y226, 1y227, 1y228, 1y229, 1y230, 1y231, 1y232, 1y233, 1y234, 1y235 (+ 1y201 숫자 변형)
//   C형(단어·식·모양 답, 숫자 선행 단계 포함): 1y201(한자어·우리말 변형), 1y203, 1y204, 1y207, 1y210, 1y211,
//                 1y213, 1y215, 1y216, 1y217, 1y218, 1y219, 1y220, 1y223, 1y224, 1y225
//   1y203은 숫자 답이지만 마지막 단계가 보기 고르기라 C형 finish를 씀 (답이 q.ch 안에 있음).
// 연결: 이 함수 전체를 `function stepSol(q){` 바로 앞에 삽입하고,
//   stepSol() 맨 앞 첫 줄에 `var r=stepSolG1S2(q); if(r) return r;` 1줄 추가
//   (숫자 전용 가드보다 앞. G1A/G1B/G1C와 담당 스킬이 겹치지 않음).
// 단계 형식 (G1A/G1C와 동일):
//   숫자 단계: {text, eq, ans} — eq에 □ 정확히 하나, ans는 숫자 문자열(최대 4자리).
//   선택 단계: {text, eq, ans, choice:[...]} — eq에 □ 하나, ans는 choice 중 하나와 정확히 일치.
// 반환: {steps, model?, pic?, final} — A형 final=ansN(숫자), C형 final=String(q.a).
//   stepSol 말단의 숫자 전용 검증은 이 결과에 적용하지 않음. 아래 finishA/finishC가 검증한다.
// 의존: stripTags, J, hasJong, wbKind (index.html 최상위 스코프에 이미 있음).
// 규칙: 모든 단계 답은 코드에서 직접 계산하고 q·e와 대조, 틀리면 null. 키패드 4자리 제한은 숫자 단계에만 적용.
//   배틀 fast 모드·오답 재출현 큐는 건드리지 않는다(호출부는 기존 stepSol 호출 그대로).
//   얇은 스킬은 억지로 단계를 늘리지 않는다 (1단계짜리: 1y205, 1y208-2단계, 1y209, 1y210, 1y211, 1y222).
function stepSolG1S2(q){
  try{
    if(!q||wbKind(q)!=='math')return null;
    const sk=q.sk;if(!sk||sk.slice(0,3)!=='1y2')return null;
    const txt=stripTags(String(q.q||''));
    const eTxt=stripTags(String(q.e||''));
    const ansS=String(q.a);
    const ansN0=ansS.replace(/,/g,'').replace(/[^\d-]/g,'');const ansN=ansN0===''?NaN:+ansN0;
    const ch=(q.ch||[]).map(String);
    const num=(text,eq,ans)=>({text,eq,ans:String(ans)});
    const pick=(text,eq,ans,choice)=>({text,eq,ans:String(ans),choice:choice.map(String)});
    const uniq=a=>[...new Set(a.map(String))];
    const okChoice=c=>{const u=uniq(c);return u.length>=2&&u.length<=4&&u.includes(ansS);};
    const finishA=(steps,final,flags)=>{
      if(!steps||steps.length<1||steps.length>4)return null;
      for(const s of steps){if(!s||typeof s.text!=='string'||!s.text)return null;
        if(!s.eq||(String(s.eq).split('□').length-1)!==1)return null;
        if(s.choice)return null;
        if(!/^\d+$/.test(String(s.ans))||String(s.ans).length>9)return null;}
      if(final===null||!isFinite(ansN)||final!==ansN)return null;
      return Object.assign({steps,final},flags||{});
    };
    const finishC=(steps,flags)=>{
      if(!steps||steps.length<1||steps.length>4)return null;
      for(const s of steps){if(!s||typeof s.text!=='string'||!s.text)return null;
        if(!s.eq||(String(s.eq).split('□').length-1)!==1)return null;
        if(s.choice){const u=uniq(s.choice);if(u.length<2||u.length>4||!u.includes(String(s.ans)))return null;}
        else{if(!/^\d+$/.test(String(s.ans))||String(s.ans).length>9)return null;}}
      return Object.assign({steps,final:ansS},flags||{});
    };
    const bSeq=()=>{const m=String(q.q||'').match(/<b[^>]*>([^<]*)<\/b>/);return m?m[1].trim().split(/\s*,\s*|\s+/).filter(s=>s):null;};

    // 1y201 — 60~90 읽기: 한자어/우리말 변형(C) / 숫자 변형(A)
    if(sk==='1y201'){
      let m=txt.match(/^(\d+)을 (?:한자어로 읽으면|바르게 읽은 것은)\?$/);
      if(m){const n=+m[1],t=n/10,H=['육십','칠십','팔십','구십'][t-6];
        if(!Number.isInteger(t)||t<6||t>9||H!==ansS||!okChoice(ch))return null;
        return finishC([pick(n+'은 10이 '+t+'개예요. 바르게 읽은 것을 골라 봐요.','바르게 읽으면 □',ansS,ch)],{});}
      m=txt.match(/^(\d+)을 우리말로 읽으면\?$/);
      if(m){const n=+m[1],t=n/10,K=['예순','일흔','여든','아흔'][t-6];
        if(!Number.isInteger(t)||t<6||t>9||K!==ansS||!okChoice(ch))return null;
        return finishC([pick(n+'은 10이 '+t+'개예요. 우리말로 읽은 것을 골라 봐요.','우리말로 읽으면 □',ansS,ch)],{});}
      m=txt.match(/^(육십|칠십|팔십|구십|예순|일흔|여든|아흔)[을를] 숫자로 쓰면\?$/);
      if(!m)return null;const W=m[1],t={'육십':6,'칠십':7,'팔십':8,'구십':9,'예순':6,'일흔':7,'여든':8,'아흔':9}[W],n=t*10;
      if(n!==ansN)return null;
      return finishA([num(W+'은 10이 '+t+'개예요. 숫자로 쓰면 얼마일까요?','숫자로 쓰면 □',n)],n,{});
    }
    // 1y202 — 60~90 순서 빈칸: 10씩 커지는 수 배열
    if(sk==='1y202'){
      const tok=bSeq();if(!tok||tok.length!==5)return null;
      const k=tok.indexOf('□');if(k<0)return null;
      const vs=tok.map(x=>x==='□'?null:+x);
      if(vs.some((v,i)=>i!==k&&(v===null||!Number.isInteger(v))))return null;
      let i0=-1;for(let i=0;i<4;i++){if(vs[i]!==null&&vs[i+1]!==null){i0=i;break;}}
      if(i0<0||vs[i0+1]-vs[i0]!==10)return null;
      for(let i=0;i<4;i++){if(vs[i]!==null&&vs[i+1]!==null&&vs[i+1]-vs[i]!==10)return null;}
      const a=k>0?vs[k-1]+10:vs[k+1]-10;
      if(a!==ansN)return null;
      const step2=k>0?num(vs[k-1]+'에 10을 더해요.',vs[k-1]+' + 10 = □',a)
                     :num(vs[k+1]+'에서 10을 빼요.',vs[k+1]+' − 10 = □',a);
      return finishA([num('얼마씩 커지는지 알아봐요.',vs[i0+1]+' − '+vs[i0]+' = □',10),step2],a,{});
    }
    // 1y203 — 행복 시장 그림 속 수 찾기 (그림에 적힌 수 읽기)
    if(sk==='1y203'){
      const m=txt.match(/^행복 시장 그림이에요\. (.+)[이가] 적혀 있어요\. (.+)\?$/);if(!m)return null;
      const facts=m[1].split(', ');if(facts.length!==3)return null;
      const fm=facts.map(f=>f.match(/^(.+?) (\d+)(.+)$/));if(fm.some(x=>!x))return null;
      const qpart=m[2];let tgt=null;
      for(const x of fm){if(qpart.indexOf(x[1])>=0){tgt=x;break;}}
      if(!tgt||+tgt[2]!==ansN)return null;
      return finishA([num('그림에서 '+tgt[1]+'에 적힌 수를 찾아봐요.',tgt[1]+'에 적힌 수는 □',+tgt[2])],+tgt[2],{});
    }
    // 1y204 — 행복 시장 이야기 속 수 크기 비교: 두 수 비교(숫자) → 더 큰 수가 적힌 것 고르기
    if(sk==='1y204'){
      const m=txt.match(/^행복 시장 이야기예요\. (.+?), (.+?)[이가] 있어요\. 더 큰 수가 적힌 것은\?$/);if(!m)return null;
      const p=s=>s.match(/^(.+?) (\d+)(.+)$/);const x1=p(m[1]),x2=p(m[2]);if(!x1||!x2)return null;
      const v1=+x1[2],v2=+x2[2],mx=Math.max(v1,v2),win=v1>v2?m[1]:m[2];
      if(win!==ansS||!okChoice(ch))return null;
      return finishC([num('먼저 두 수를 비교해요.',v1+'와 '+v2+' 중 더 큰 수는 □',mx),
        pick('수가 더 큰 쪽을 골라 봐요.','더 큰 수가 적힌 것은 □',ansS,ch)],{});
    }
    // 1y205 — 짝수·홀수 가르기: 수 4개 중 짝수(홀수) 개수 세기
    if(sk==='1y205'){
      const m=txt.match(/^([\d, ]+) 중 (짝|홀)수는 모두 몇 개일까요\?$/);if(!m)return null;
      const nums=m[1].split(',').map(s=>+s.trim());
      if(nums.length!==4||nums.some(v=>!Number.isInteger(v)||v<10||v>99))return null;
      const even=m[2]==='짝',n=nums.filter(v=>(v%2===0)===even).length;
      if(n!==ansN)return null;
      return finishA([num('낱개의 수가 '+(even?'0, 2, 4, 6, 8':'1, 3, 5, 7, 9')+'인 수를 찾아 세어 봐요.',(even?'짝':'홀')+'수는 모두 □개',n)],n,{});
    }
    // 1y206 — 세 수 연달아 빼기
    if(sk==='1y206'){
      const m=txt.match(/^(\d+) − (\d+) − (\d+) = \?$/);if(!m)return null;
      const a=+m[1],b=+m[2],c=+m[3],ans=a-b-c;
      if(ans!==ansN||ans<0)return null;
      return finishA([num(a+'에서 '+b+'를 먼저 빼요.',a+' − '+b+' = □',a-b),
        num('이어서 '+c+'를 더 빼요.',(a-b)+' − '+c+' = □',ans)],ans,{});
    }
    // 1y207 — 10이 되는 두 수 찾기: 카드 중 합이 10인 짝 고르기
    if(sk==='1y207'){
      const m=txt.match(/^수 카드 ([\d, ]+)[이가] 있어요\. 더해서 10이 되는 두 수는\?$/);if(!m)return null;
      const cards=m[1].split(',').map(s=>+s.trim());
      if(cards.length!==4||cards.some(v=>!Number.isInteger(v)||v<1||v>9))return null;
      let pair=null;for(let i=0;i<4;i++)for(let j=i+1;j<4;j++)if(cards[i]+cards[j]===10){const a0=Math.min(cards[i],cards[j]),b0=10-a0;if(J(a0,'와과')+' '+b0===ansS||a0+'와 '+b0===ansS){pair=[a0,b0];break;}if(J(b0,'와과')+' '+a0===ansS||b0+'와 '+a0===ansS){pair=[b0,a0];break;}}
      if(!pair)return null;const p=pair[0],pp=pair[1];
      if((J(p,'와과')+' '+pp!==ansS&&p+'와 '+pp!==ansS)||!okChoice(ch))return null;
      return finishC([num(p+'에 몇을 더하면 10이 될까요?',p+' + □ = 10',pp),
        pick('더해서 10이 되는 두 수를 골라 봐요.','더해서 10이 되는 두 수는 □',ansS,ch)],{});
    }
    // 1y208 — 10에서 빼기 계산
    if(sk==='1y208'){
      const m=txt.match(/^10 − (\d+) = \?$/);if(!m)return null;
      const a=+m[1],ans=10-a;
      if(ans!==ansN)return null;
      return finishA([num(a+'에 몇을 더하면 10이 될까요?',a+' + □ = 10',ans),
        num('10에서 '+a+'를 빼요.','10 − '+a+' = □',ans)],ans,{model:true});
    }
    // 1y209 — 그림 속 모양 개수 세기 (이모지 배열)
    if(sk==='1y209'){
      const m=txt.match(/중 (세모|네모|동그라미)는 모두 몇 개일까요\?$/);if(!m)return null;
      const nm=m[1],EM={'세모':'🔺','네모':'🟥','동그라미':'🔵'}[nm];
      const tok=bSeq();if(!tok)return null;
      const cnt=tok.filter(x=>x===EM).length;
      if(tok.some(x=>!['🔺','🟥','🔵'].includes(x)))return null;
      if(cnt!==ansN)return null;
      return finishA([num(EM+'를 하나씩 짚어 세어 봐요.',nm+'는 모두 □개',cnt)],cnt,{});
    }
    // 1y210 — 모양으로 만들기: 필요한 모양 고르기
    if(sk==='1y210'){
      const m=txt.match(/^그림과 같이 (.+?)[을를] 만들려고 해요\. 필요한 모양은\?$/);if(!m)return null;
      if(!okChoice(ch))return null;
      const hint=eTxt.replace(/이니까 .+$/,'');
      return finishC([pick(hint+'예요. 그림을 보고 필요한 모양을 골라 봐요.','필요한 모양은 □',ansS,ch)],{pic:true});
    }
    // 1y211 — 모양 조합: 빠진 모양 찾기
    if(sk==='1y211'){
      const m=txt.match(/^그림과 같이 (.+?)[을를] 만들고 있어요\. 점선으로 표시된 빈 곳에 더 필요한 모양은\?$/);if(!m)return null;
      if(!okChoice(ch))return null;
      return finishC([pick('그림의 점선 부분을 잘 살펴보고 빠진 모양을 골라 봐요.','더 필요한 모양은 □',ansS,ch)],{pic:true});
    }
    // 1y212 — 받아올림 덧셈: 10개씩 묶음, 낱개 수 묻기
    if(sk==='1y212'){
      const m=txt.match(/^(\d+) \+ (\d+)[을를] 계산해요\. 10개씩 묶으면 1묶음이 돼요\. 낱개는 몇 개일까요\?$/);if(!m)return null;
      const a=+m[1],b=+m[2],s=a+b,left=s-10;
      if(left!==ansN||left<1)return null;
      return finishA([num('먼저 모두 몇 개인지 더해 봐요.',a+' + '+b+' = □',s),
        num('10개씩 묶으면 1묶음이 돼요. 남은 낱개를 세어 봐요.','낱개는 □개',left)],left,{model:true});
    }
    // 1y213 — 여러 가지 덧셈: 더하는 수가 1씩 커지는 패턴 / 합이 같은 식 찾기
    if(sk==='1y213'){
      let m=txt.match(/^(\d+) \+ 1 = (\d+), \d+ \+ 2 = (\d+), \d+ \+ 3 = □$/);
      if(m){const a=+m[1],s1=+m[2],s2=+m[3];
        if(s1!==a+1||s2!==a+2||ansN!==a+3)return null;
        return finishA([num('더하는 수가 1씩 커져요.',a+' + 3 = □',a+3)],a+3,{});}
      m=txt.match(/^다음 식 중에서 합이 (\d+)인 식은\?$/);if(!m)return null;
      const s=+m[1],am=ansS.match(/^(\d+) \+ (\d+)$/);if(!am||+am[1]+ +am[2]!==s||!okChoice(ch))return null;
      return finishC([pick('각 식의 합을 계산해 봐요. 합이 '+s+'인 식을 골라 봐요.','합이 '+s+'인 식은 □',ansS,ch)],{});
    }
    // 1y214 — 받아내림 뺄셈: 10개 묶음에서 덜어내기
    if(sk==='1y214'){
      const m=txt.match(/^●이 (\d+)개 있어요\. (\d+)개를 덜어내요\. 10개 묶음에서 덜어내면 몇 개가 남을까요\?$/);if(!m)return null;
      const a=+m[1],b=+m[2],o=a%10,rest=b-o,d=a-b;
      if(rest<1||d!==ansN)return null;
      return finishA([num(a+'에서 '+o+'를 먼저 빼면 10이 돼요.',a+' − '+o+' = □',10),
        num('10에서 '+rest+'를 더 빼요.','10 − '+rest+' = □',d)],d,{model:true});
    }
    // 1y215 — 여러 가지 뺄셈: 빼는 수가 1씩 커지는 패턴
    if(sk==='1y215'){
      const m=txt.match(/^(\d+) − (\d+) = (\d+), \d+ − (\d+) = (\d+), \d+ − (\d+) = □$/);if(!m)return null;
      const a=+m[1],b1=+m[2],d1=+m[3],b2=+m[4],d2=+m[5],b3=+m[6];
      if(d1!==a-b1||d2!==a-b2||b2!==b1+1||b3!==b2+1||ansN!==a-b3)return null;
      return finishA([num('빼는 수가 1씩 커져요.',a+' − '+b3+' = □',a-b3)],a-b3,{});
    }
    // 1y216 — 계산 결과가 같은 뺄셈식 찾기
    if(sk==='1y216'){
      const m=txt.match(/^(\d+) − (\d+)[와과] 계산 결과가 같은 식은\?$/);if(!m)return null;
      const a=+m[1],b=+m[2],d=a-b;
      const am=ansS.match(/^(\d+) − (\d+)$/);if(!am||+am[1]-+am[2]!==d||!okChoice(ch))return null;
      return finishC([num(a+'에서 '+b+'를 빼요.',a+' − '+b+' = □',d),
        pick('계산 결과가 '+d+'인 식을 골라 봐요.','계산 결과가 같은 식은 □',ansS,ch)],{});
    }
    // 1y217 / 1y218 — 모양 규칙 이어 만들기 (ABAB / AAB)
    if(sk==='1y217'||sk==='1y218'){
      const tok=bSeq();if(!tok||tok.length!==6||tok[5]!=='□')return null;
      const seq=tok.slice(0,5),unitLen=sk==='1y217'?2:3,unit=seq.slice(0,unitLen);
      for(let i=0;i<5;i++)if(seq[i]!==unit[i%unitLen])return null;
      const ans=unit[5%unitLen];
      if(ans!==ansS||!okChoice(ch))return null;
      return finishC([num('처음부터 같은 모양이 되풀이돼요. 한 묶음은 몇 개인지 세어 봐요.','되풀이되는 한 묶음은 □개',unitLen),
        pick(unit.join(' ')+' 순서가 되풀이돼요. 다음에 올 모양을 골라 봐요.','다음에 올 모양은 □',ansS,ch)],{});
    }
    // 1y219 — 규칙에 따라 색칠하기: 색이 되풀이되는 순서
    if(sk==='1y219'){
      const tok=bSeq();if(!tok||tok.length!==6||tok[5]!=='□')return null;
      const seq=tok.slice(0,5),NM={'🔴':'빨강','🔵':'파랑','🟡':'노랑','🟢':'초록'};
      if(seq.some(x=>!NM[x]))return null;
      if(seq[0]!==seq[2]||seq[2]!==seq[4]||seq[1]!==seq[3]||seq[0]===seq[1])return null;
      const ans=seq[1];
      if(ans!==ansS||!okChoice(ch))return null;
      return finishC([num('처음부터 같은 색이 되풀이돼요. 한 묶음은 몇 개인지 세어 봐요.','되풀이되는 한 묶음은 □개',2),
        pick(NM[seq[0]]+', '+NM[seq[1]]+' 순서가 되풀이돼요. 다음에 올 색을 골라 봐요.','다음에 올 색은 □',ansS,ch)],{});
    }
    // 1y220 — 모양으로 무늬 꾸미기: 되풀이되는 순서에 맞는 무늬 고르기
    if(sk==='1y220'){
      const m=txt.match(/^규칙에 맞게 무늬를 꾸며요\. (.+?) (.+?) 순서가 되풀이돼요\./);if(!m)return null;
      const s1=m[1],s2=m[2],ok=s1+' '+s2+' '+s1+' '+s2;
      if(ok!==ansS||!okChoice(ch))return null;
      return finishC([pick(s1+' '+s2+' 순서가 되풀이돼요. 무늬를 골라 봐요.','무늬로 알맞은 것은 □',ansS,ch)],{});
    }
    // 1y221 — 줄어드는 수 배열 규칙 찾기: 중간 빈칸
    if(sk==='1y221'){
      const tok=bSeq();if(!tok||tok.length!==5)return null;
      const k=tok.indexOf('□');if(k<1||k>3)return null;
      const vs=tok.map(x=>x==='□'?null:+x);
      if(vs.some((v,i)=>i!==k&&(v===null||!Number.isInteger(v))))return null;
      const s=vs[0]-vs[1];if(s<=0)return null;
      for(let i=1;i<5;i++){if(i===k)continue;if(i>0&&i-1!==k&&vs[i]!==vs[i-1]-s)return null;}
      const a=vs[k-1]-s;if(a!==ansN)return null;
      if(k+1<5&&vs[k+1]!==a-s)return null;
      return finishA([num('얼마씩 작아지는지 알아봐요.',vs[0]+' − '+vs[1]+' = □',s),
        num(vs[k-1]+'에서 '+s+'를 빼요.',vs[k-1]+' − '+s+' = □',a)],a,{});
    }
    // 1y222 — 수 배열표 빈칸 채우기
    if(sk==='1y222'){
      const m=txt.match(/^수 배열표에서 (\d+)의 (아래|위|오른쪽|왼쪽)에 있는 수는\?$/);if(!m)return null;
      const n=+m[1],dir=m[2],d={아래:10,위:-10,오른쪽:1,왼쪽:-1}[dir],ans=n+d;
      if(ans!==ansN)return null;
      const word={아래:'10이 더 커요',위:'10이 더 작아요',오른쪽:'1이 더 커요',왼쪽:'1이 더 작아요'}[dir];
      return finishA([num('수 배열표에서 '+dir+'에 있는 수는 '+word+'.',n+(d>0?' + ':' − ')+Math.abs(d)+' = □',ans)],ans,{pic:true});
    }
    // 1y223 — 수 배열표 가로·세로 규칙
    if(sk==='1y223'){
      const m=txt.match(/^수 배열표에서 (?:(가로|세로)로 )?(오른쪽|왼쪽|아래|위)(?: 방향으로 한 칸)? 가면 수는 어떻게 될까요\?$/);if(!m)return null;
      const sub=m[2],dir=m[1]||(/왼쪽|오른쪽/.test(sub)?'가로':'세로');
      const ans=dir==='가로'?(sub==='오른쪽'?'1씩 커져요':'1씩 작아져요'):(sub==='아래'?'10씩 커져요':'10씩 작아져요');
      if(ans!==ansS||!okChoice(ch))return null;
      const next={오른쪽:23,왼쪽:21,위:12,아래:32}[sub];
      const ex=['22에서 '+sub+' 방향으로 가면 '+next+'. 두 수의 차를 구해요.',Math.max(22,next)+' − '+Math.min(22,next)+' = □',Math.abs(next-22)];
      return finishC([num(ex[0],ex[1],ex[2]),
        pick('수가 커졌나요, 작아졌나요?',sub+' 방향으로 가면 □',ansS,ch)],{pic:true});
    }
    // 1y224 — 규칙을 모양으로 나타내기: ● 개수 배열이 규칙과 맞는지 확인
    if(sk==='1y224'){
      const m=txt.match(/^'(\d+)씩 커져요'라는 규칙을 모양으로 나타낸 것은\?/);if(!m)return null;
      const s=+m[1],gs=ansS.split(' ');if(gs.length!==3)return null;
      const cs=gs.map(g=>{if(!/^●+$/.test(g))return -1;return [...g].length;});
      if(cs.some(v=>v<1)||cs[1]-cs[0]!==s||cs[2]-cs[1]!==s||!okChoice(ch))return null;
      return finishC([num('처음 개수에 늘어나는 수를 더해 두 번째 묶음의 개수를 구해요.',cs[0]+' + '+s+' = □',cs[1]),
        pick("'"+s+"씩 커져요'를 모양으로 나타낸 것을 골라 봐요.",'모양으로 나타내면 □',ansS,ch)],{});
    }
    // 1y225 — 규칙을 수로 나타내기
    if(sk==='1y225'){
      const m=txt.match(/^'(\d+)씩 커져요'라는 규칙을 수로 나타낸 것은\?$/);if(!m)return null;
      const s=+m[1],vs=ansS.split(', ').map(Number);
      if(vs.length!==4||vs.some(v=>!Number.isInteger(v)))return null;
      if(vs[1]-vs[0]!==s||vs[2]-vs[1]!==s||vs[3]-vs[2]!==s||!okChoice(ch))return null;
      return finishC([num('몇씩 커지는 수인지 알아봐요.',vs[1]+' − '+vs[0]+' = □',s),
        pick("'"+s+"씩 커져요'를 수로 나타낸 것을 골라 봐요.",'수로 나타내면 □',ansS,ch)],{});
    }
    // 1y226 — 받아올림 있는 (몇십몇)+(몇): 일의 자리 합 → 전체 합
    if(sk==='1y226'){
      const m=txt.match(/^(\d+) \+ (\d+) = \?$/);if(!m)return null;
      const n=+m[1],k=+m[2],o=n%10,s=n+k;
      if(o+k<10||s!==ansN)return null;
      return finishA([num('낱개끼리 더해요.',o+' + '+k+' = □',o+k),
        num('낱개 10개를 한 묶음으로 바꿔요.',n+' + '+k+' = □',s)],s,{model:true});
    }
    // 1y227 — 10을 만들어 더하기(두 자리 수): 가르기 → 10 만들기 → 더하기
    if(sk==='1y227'){
      const m=txt.match(/^(\d+) \+ (\d+) = \?$/);if(!m)return null;
      const n=+m[1],k=+m[2],o=n%10,need=10-o,rest=k-need,mid=Math.floor(n/10)*10+10,s=n+k;
      if(rest<1||s!==ansN)return null;
      return finishA([num(k+'를 '+need+'와 몇으로 가르면 10을 만들 수 있을까요?',k+' = '+need+' + □',rest),
        num(n+'에 '+need+'를 더해 다음 10개 묶음을 만들어요.',n+' + '+need+' = □',mid),
        num(mid+'에 '+rest+'를 더해요.',mid+' + '+rest+' = □',s)],s,{model:true});
    }
    // 1y228 — 받아내림 있는 (몇십몇)−(몇): 낱개 빼기 → 남은 수 빼기
    if(sk==='1y228'){
      const m=txt.match(/^(\d+) − (\d+) = \?$/);if(!m)return null;
      const n=+m[1],k=+m[2],o=n%10,t0=Math.floor(n/10)*10,d=n-k;
      if(k<=o||d!==ansN)return null;
      return finishA([num(n+'에서 '+o+'를 먼저 빼요.',n+' − '+o+' = □',t0),
        num('남은 '+(k-o)+'를 더 빼요.',t0+' − '+(k-o)+' = □',d)],d,{model:true});
    }
    // 1y229 — 10에서 빼기(두 자리 수): 남은 수 → 10에서 빼기 → 합치기
    if(sk==='1y229'){
      const m=txt.match(/^(\d+) − (\d+) = \?$/);if(!m)return null;
      const n=+m[1],k=+m[2],o=n%10,rest=k-o,mid2=10-rest,base=(Math.floor(n/10)-1)*10,d=n-k;
      if(rest<1||d!==ansN)return null;
      return finishA([num(k+'에서 '+o+'를 빼고 남은 수를 알아봐요.',k+' − '+o+' = □',rest),
        num('10에서 '+rest+'를 빼요.','10 − '+rest+' = □',mid2),
        num(base+'에 '+mid2+'를 더해요.',base+' + '+mid2+' = □',d)],d,{model:true});
    }
    // 1y230 — 덧셈·뺄셈 섞어 계산(받아올림·받아내림 없음): 부호·자릿수에 따라 단계
    if(sk==='1y230'){
      let m=txt.match(/^(\d+) \+ (\d+) = \?$/);
      if(m){const n=+m[1],k=+m[2];
        if(k<10){const o=n%10,s=n+k;if(o+k>=10||s!==ansN)return null;
          return finishA([num('낱개끼리 더해요.',o+' + '+k+' = □',o+k),
            num('10개씩 묶음의 수는 그대로예요. 답을 써 봐요.',n+' + '+k+' = □',s)],s,{});}
        const o1=n%10,o2=k%10,s=n+k;
        if(o1+o2>=10||s!==ansN)return null;
        return finishA([num('낱개끼리 더해요.',o1+' + '+o2+' = □',o1+o2),
          num('전체를 더해요.',n+' + '+k+' = □',s)],s,{});}
      m=txt.match(/^(\d+) − (\d+) = \?$/);if(!m)return null;
      const n=+m[1],k=+m[2];
      if(k<10){const o=n%10,d=n-k;if(k>o||d!==ansN)return null;
        return finishA([num('낱개끼리 빼요.',o+' − '+k+' = □',o-k),
          num('10개씩 묶음의 수는 그대로예요. 답을 써 봐요.',n+' − '+k+' = □',d)],d,{});}
      const o1=n%10,o2=k%10,d=n-k;
      if(o1<o2||d!==ansN)return null;
      return finishA([num('낱개끼리 빼요.',o1+' − '+o2+' = □',o1-o2),
        num('전체를 빼요.',n+' − '+k+' = □',d)],d,{});
    }
    // 1y231 — 이야기로 덧셈·뺄셈(받아올림·받아내림 없음): 문제문에서 두 수 파싱
    if(sk==='1y231'){
      let m=txt.match(/(\d+)(?:개|장)[와과] \S+ (\d+)(?:개|장)[이가] 있어요\. 모두 몇/);
      if(m){const n=+m[1],k=+m[2];
        if(k<10){const o=n%10,s=n+k;if(o+k>=10||s!==ansN)return null;
          return finishA([num('낱개끼리 더해요.',o+' + '+k+' = □',o+k),
            num('두 수를 더해 전체 수를 구해요.',n+' + '+k+' = □',s)],s,{});}
        const o1=n%10,o2=k%10,s=n+k;
        if(o1+o2>=10||s!==ansN)return null;
        return finishA([num('낱개끼리 더해요.',o1+' + '+o2+' = □',o1+o2),
          num('두 수를 더해 전체 수를 구해요.',n+' + '+k+' = □',s)],s,{});}
      m=txt.match(/(\d+)(?:개|장) 있어요\. (\d+)(?:개|장)[을를] 친구에게 주면/);if(!m)return null;
      const n=+m[1],k=+m[2];
      if(k<10){const o=n%10,d=n-k;if(k>o||d!==ansN)return null;
        return finishA([num('낱개끼리 빼요.',o+' − '+k+' = □',o-k),
          num('남은 수를 구해요.',n+' − '+k+' = □',d)],d,{});}
      const o1=n%10,o2=k%10,d=n-k;
      if(o1<o2||d!==ansN)return null;
      return finishA([num('낱개끼리 빼요.',o1+' − '+o2+' = □',o1-o2),
        num('남은 수를 구해요.',n+' − '+k+' = □',d)],d,{});
    }
    // 1y232 — 받아올림 없는 (몇십몇)+(몇): 일의 자리 합 → 전체 합
    if(sk==='1y232'){
      const m=txt.match(/^(\d+) \+ (\d+) = \?$/);if(!m)return null;
      const n=+m[1],k=+m[2],o=n%10,s=n+k;
      if(k>=10||o+k>=10||s!==ansN)return null;
      return finishA([num('낱개끼리 더해요.',o+' + '+k+' = □',o+k),
        num('10개씩 묶음의 수는 그대로예요. 답을 써 봐요.',n+' + '+k+' = □',s)],s,{model:true});
    }
    // 1y233 — 받아올림 없는 (몇십)+(몇십)·(몇십몇)+(몇십몇)
    if(sk==='1y233'){
      const m=txt.match(/^(\d+) \+ (\d+) = \?$/);if(!m)return null;
      const a=+m[1],b=+m[2],s=a+b;
      if(s!==ansN)return null;
      if(a%10===0&&b%10===0){const x=a/10,y=b/10;
        return finishA([num('10개씩 묶음끼리 더해요.',x+' + '+y+' = □',x+y),
          num('묶음을 수로 바꿔요.',(x+y)+'묶음은 □',s)],s,{});}
      const o1=a%10,o2=b%10;
      if(o1+o2>=10)return null;
      return finishA([num('낱개끼리 더해요.',o1+' + '+o2+' = □',o1+o2),
        num('전체를 더해요.',a+' + '+b+' = □',s)],s,{});
    }
    // 1y234 — 받아내림 없는 (몇십몇)−(몇): 일의 자리 차 → 전체 차
    if(sk==='1y234'){
      const m=txt.match(/^(\d+) − (\d+) = \?$/);if(!m)return null;
      const n=+m[1],k=+m[2],o=n%10,d=n-k;
      if(k>=10||k>o||d!==ansN)return null;
      return finishA([num('낱개끼리 빼요.',o+' − '+k+' = □',o-k),
        num('10개씩 묶음의 수는 그대로예요. 답을 써 봐요.',n+' − '+k+' = □',d)],d,{model:true});
    }
    // 1y235 — 받아내림 없는 (몇십)−(몇십)·(몇십몇)−(몇십몇)
    if(sk==='1y235'){
      const m=txt.match(/^(\d+) − (\d+) = \?$/);if(!m)return null;
      const a=+m[1],b=+m[2],d=a-b;
      if(d!==ansN)return null;
      if(a%10===0&&b%10===0){const x=a/10,y=b/10;
        return finishA([num('10개씩 묶음끼리 빼요.',x+' − '+y+' = □',x-y),
          num('묶음을 수로 바꿔요.',(x-y)+'묶음은 □',d)],d,{});}
      const o1=a%10,o2=b%10;
      if(o1<o2)return null;
      return finishA([num('낱개끼리 빼요.',o1+' − '+o2+' = □',o1-o2),
        num('전체를 빼요.',a+' − '+b+' = □',d)],d,{});
    }
    return null;
  }catch(e){return null;}
}

// ---- 몬스터디 2학년 1학기 차시 선택 — 새 스킬 44개(2x01~2x44) 단계 풀이 stepSolG2D ----
// 담당: 2x01~2x44 전부 (A 숫자형 + C 보기 고르기형 혼합).
//   A형(숫자 답): 2x01, 2x02, 2x04, 2x05, 2x08, 2x09, 2x10, 2x11, 2x13, 2x14, 2x16,
//                 2x17, 2x19, 2x20, 2x21, 2x24, 2x25, 2x30, 2x31, 2x34,
//                 2x41, 2x42, 2x43, 2x44
//   C형(단어·식·모양 답, 숫자 선행 단계 포함): 2x03, 2x06, 2x07, 2x12, 2x15, 2x18,
//                 2x22, 2x23, 2x26, 2x27, 2x28, 2x29, 2x32, 2x33, 2x35, 2x36
// 연결: 이 함수 전체를 `function stepSol(q){` 바로 앞에 삽입하고,
//   stepSol() 맨 앞 디스패치에 `var r=stepSolG2D(q); if(r) return r;` 1줄을 추가한다.
//   (G1S2 디스패치 바로 뒤가 권장. G2D는 '2x' 스킬에만 반응하고 나머지는 null.)
// 단계 형식 (G1D와 동일):
//   숫자 단계: {text, eq, ans} — eq에 □ 정확히 하나, ans는 숫자 문자열(최대 4자리).
//   선택 단계: {text, eq, ans, choice:[...]} — eq에 □ 하나, ans는 choice 중 하나와 정확히 일치.
// 반환: {steps, model?, pic?, final} — A형 final=ansN(숫자), C형 final=String(q.a).
//   stepSol 말단의 숫자 전용 검증은 이 결과에 적용하지 않음. 아래 finishA/finishC가 검증한다.
// 의존: stripTags, J, hasJong, wbKind (index.html 최상위 스코프에 이미 있음).
// 규칙: 모든 단계 답은 코드에서 직접 계산하고 q·e와 대조, 틀리면 null. 키패드 4자리 제한은 숫자 단계에만 적용.
//   JOSAFIX 함정: stepSol 분기의 조사 비교는 [와과]·[을를]·[이가] 문자 클래스 + J() 형태만 쓸 것.
//   얇은 스킬은 억지로 단계를 늘리지 않는다 (1단계짜리 다수).
function stepSolG2D(q){
  try{
    if(!q||wbKind(q)!=='math')return null;
    const sk=q.sk;if(!sk||sk.slice(0,2)!=='2x')return null;
    const txt=stripTags(String(q.q||''));
    const eTxt=stripTags(String(q.e||''));
    const ansS=String(q.a);
    const ansN0=ansS.replace(/,/g,'').replace(/[^\d-]/g,'');
    const ansN=ansN0===''?NaN:+ansN0;
    const ch=(q.ch||[]).map(String);
    const uniq=a=>[...new Set(a.map(String))];
    const num=(text,eq,ans)=>({text,eq,ans:String(ans)});
    const pick=(text,eq,ans,choice)=>({text,eq,ans:String(ans),choice:choice.map(String)});
    const okChoice=c=>{const u=uniq(c);return u.length>=2&&u.length<=4&&u.includes(ansS);};
    const checkSteps=steps=>{
      if(!steps||steps.length<1||steps.length>4)return false;
      for(const s of steps){
        if(!s||typeof s.text!=='string'||!s.text)return false;
        if(!s.eq||(String(s.eq).split('□').length-1)!==1)return false;
        if(s.choice){const u=uniq(s.choice);if(u.length<2||u.length>4||!u.includes(String(s.ans)))return false;}
        else{if(!/^\d+$/.test(String(s.ans))||String(s.ans).length>9)return false;}
      }
      return true;
    };
    const finishA=(steps,final,flags)=>{
      if(!checkSteps(steps))return null;
      if(final!==ansN)return null;
      return Object.assign({steps,final},flags||{});
    };
    const finishC=(steps,flags)=>{
      if(!checkSteps(steps))return null;
      if(!okChoice(ch))return null;
      return Object.assign({steps,final:ansS},flags||{});
    };
    // 수열(□ 1개) 공용 파서: "100, 200, □, 400, 500" 형태
    const parseSeq=()=>{
      const m=txt.match(/(\d+|□), (\d+|□), (\d+|□), (\d+|□), (\d+|□)/);
      if(!m)return null;
      const v=m.slice(1).map(x=>x==='□'?null:+x);
      const k=v.indexOf(null);
      if(k<0)return null;
      const known=v.map((x,i)=>[i,x]).filter(([,x])=>x!==null);
      if(known.length<2)return null;
      const d=(known[1][1]-known[0][1])/(known[1][0]-known[0][0]);
      if(!Number.isInteger(d)||d<=0)return null;
      const base=known[0][1]-known[0][0]*d;
      for(let i=0;i<5;i++){if(v[i]!==null&&v[i]!==base+i*d)return null;}
      return {v,k,d,ans:base+k*d,prev:base+(k-1)*d};
    };

    if(sk==='2x01'){
      const m=txt.match(/(\d+)[은는] 100이 몇 묶음일까요\?/);if(!m)return null;
      const n=+m[1];if(n%100!==0)return null;const h=n/100;
      if(h!==ansN)return null;
      return finishA([num('100이 1묶음이면 100이에요. 100이 몇 묶음인지 세어 봐요.','100 × □ = '+n,h)],h,{pic:true});
    }
    if(sk==='2x02'){
      const m=txt.match(/100씩 (\d+)묶음이면 모두 몇일까요\?/);if(!m)return null;
      const h=+m[1];
      if(h*100!==ansN)return null;
      return finishA([num('100을 '+h+'번 더해요.','100 × '+h+' = □',h*100)],h*100,{pic:true});
    }
    if(sk==='2x03'){
      const m=txt.match(/(\d+)[을를] 읽으면\?/);if(!m)return null;
      const n=+m[1];if(n%100!==0||n<200||n>900)return null;const h=n/100;
      const H=['이백','삼백','사백','오백','육백','칠백','팔백','구백'];
      if(ansS!==H[h-2])return null;
      return finishC([num('백의 자리 숫자가 몇인지 봐요.','백의 자리 숫자는 □',h),
                      pick(n+'은 어떻게 읽을까요?',n+'은 □',ansS,ch)]);
    }
    if(sk==='2x04'){
      const m=txt.match(/100이 (\d+)묶음이면 어떤 수일까요\?/);if(!m)return null;
      const h=+m[1];
      if(h*100!==ansN)return null;
      return finishA([num('100이 '+h+'묶음이면 얼마일까요?','100 × '+h+' = □',h*100)],h*100,{pic:true});
    }
    if(sk==='2x05'){
      const s=parseSeq();if(!s)return null;
      if(s.ans!==ansN)return null;
      return finishA([num(s.d+'씩 커지는 규칙이에요. 앞 수에 '+s.d+'을 더해요.',s.prev+' + '+s.d+' = □',s.ans)],s.ans,{model:true});
    }
    if(sk==='2x06'){
      if(txt!=='그림 중 ○ 모양인 것은 어느 것일까요?')return null;
      if(ansS!=='⭕')return null;
      return finishC([pick('둥글게 생긴 모양을 골라 봐요.','둥근 모양은 □',ansS,ch)]);
    }
    if(sk==='2x07'){
      if(txt!=='동그라미를 여러 개 그렸어요. 그린 모양들의 같은 점은 무엇일까요?')return null;
      if(ansS!=='모두 둥글어요')return null;
      return finishC([pick('그린 모양들을 잘 살펴봐요.','그린 모양들의 같은 점은 □',ansS,ch)]);
    }
    if(sk==='2x08'){
      if(txt!=='칠교판의 조각은 모두 몇 개일까요?')return null;
      if(ansN!==7)return null;
      return finishA([num('칠교판 조각을 세어 봐요. 삼각형이 5개, 사각형이 2개예요.','5 + 2 = □',7)],7,{pic:true});
    }
    if(sk==='2x09'){
      if(txt!=='칠교판에서 삼각형 조각은 모두 몇 개일까요?')return null;
      if(ansN!==5)return null;
      return finishA([num('칠교판의 삼각형 조각을 세어 봐요.','삼각형 조각은 □개',5)],5,{pic:true});
    }
    if(sk==='2x10'){
      const m=eTxt.match(/아래층은 (\d+)개, 위층은 (\d+)개예요/);if(!m)return null;
      const a=+m[1],b=+m[2];
      const ok='아래층 '+a+'개, 위층 '+b+'개예요.';
      if(ansS!==ok)return null;
      return finishC([pick('그림을 보고 아래층과 위층이 몇 개인지 세어 봐요.','쌓은 모양 설명은 □',ansS,ch)],{pic:true});
    }
    if(sk==='2x11'){
      const m=txt.match(/아래층에 (\d+)개, 위층에 (\d+)개를 쌓았어요/);if(!m)return null;
      const a=+m[1],b=+m[2];
      const ok='아래 '+a+'개 · 위 '+b+'개';
      if(ansS!==ok)return null;
      return finishC([pick('친구의 설명을 잘 들어봐요. 아래층은 몇 개, 위층은 몇 개라고 했을까요?','설명대로 쌓은 모양은 □',ansS,ch)]);
    }
    if(sk==='2x12'){
      if(txt!=='탑을 쌓으려면 아래에 놓으면 좋은 모양은 어느 것일까요?')return null;
      if(ansS!=='📦 상자')return null;
      return finishC([pick('아랫면이 바닥에 닿고, 그 위에 다음 물건을 올려놓을 윗면도 평평해야 해요.','아래에 놓을 모양은 □',ansS,ch)]);
    }
    if(sk==='2x13'){
      const m=txt.match(/아래층에 (\d+)개, 가운데층에 (\d+)개, 위층에 (\d+)개를 쌓았어요/);if(!m)return null;
      const a=+m[1],b=+m[2],c=+m[3];
      const ok='아래 '+a+'개 · 가운데 '+b+'개 · 위 '+c+'개';
      if(ansS!==ok)return null;
      return finishC([pick('친구의 설명을 잘 들어봐요. 아래층, 가운데층, 위층은 각각 몇 개라고 했을까요?','설명대로 쌓은 모양은 □',ansS,ch)]);
    }
    if(sk==='2x14'){
      const m=txt.match(/(\d+) \+ (\d+) = \?/);if(!m)return null;
      const a=+m[1],k=+m[2],o=a%10;
      if(o+k>=10||a+k!==ansN)return null;
      return finishA([num('일의 자리끼리 먼저 더해요.',''+o+' + '+k+' = □',o+k),
                      num('십의 자리는 그대로예요. 답을 써 봐요.',a+' + '+k+' = □',a+k)],a+k,{model:true});
    }
    if(sk==='2x15'){
      const m=eTxt.match(/모형은 (\d+)예요\. (\d+)개를 더해요/);if(!m)return null;
      const a=+m[1],k=+m[2],ok=a+' + '+k+' = '+(a+k);
      if(ansS!==ok)return null;
      return finishC([num('수 모형의 수는 몇인지 읽어 봐요.','모형의 수는 □',a),
                      pick(k+'개를 더하는 식을 골라 봐요.','알맞은 식은 □',ansS,ch)],{model:true});
    }
    if(sk==='2x16'){
      const m=txt.match(/(\d+) \+ (\d+)[을를] 계산할 때, (\d+)[을를] (\d+)[와과] □로 가르면 10을 만들 수 있어요/);if(!m)return null;
      const a=+m[1],b=+m[2];if(+m[3]!==b)return null;const need=+m[4];
      if((a%10)+need!==10||b-need!==ansN||b-need<=0)return null;
      return finishA([num('일의 자리 '+(a%10)+'에 몇을 더하면 10이 될까요?',''+b+' = '+need+' + □',b-need)],b-need);
    }
    if(sk==='2x17'){
      const m=txt.match(/(\d+) − (\d+) = \?/);if(!m)return null;
      const a=+m[1],k=+m[2],o=a%10;
      if(o-k<0||a-k!==ansN)return null;
      return finishA([num('일의 자리끼리 먼저 빼요.',''+o+' − '+k+' = □',o-k),
                      num('십의 자리는 그대로예요. 답을 써 봐요.',a+' − '+k+' = □',a-k)],a-k,{model:true});
    }
    if(sk==='2x18'){
      const m=eTxt.match(/모형은 (\d+)예요\. (\d+)개를 빼요/);if(!m)return null;
      const a=+m[1],k=+m[2],ok=a+' − '+k+' = '+(a-k);
      if(ansS!==ok)return null;
      return finishC([num('수 모형의 수는 몇인지 읽어 봐요.','모형의 수는 □',a),
                      pick(k+'개를 빼는 식을 골라 봐요.','알맞은 식은 □',ansS,ch)],{model:true});
    }
    if(sk==='2x19'){
      const m=txt.match(/10 − (\d+) = □에서 □는\?/);if(!m)return null;
      const b=+m[1];
      if(10-b!==ansN)return null;
      return finishA([num('10에서 빼는 방법이에요. 10에서 '+b+'를 빼요.','10 − '+b+' = □',10-b)],10-b);
    }
    if(sk==='2x20'){
      const m=txt.match(/(\d+) \+ (\d+) \+ (\d+) = \?/);if(!m)return null;
      const a=+m[1],b=+m[2],c=+m[3];
      if(a+b+c!==ansN)return null;
      return finishA([num('앞에서부터 차례로 더해요. 먼저 두 수를 더해요.',a+' + '+b+' = □',a+b),
                      num('거기에 세 번째 수를 더해요.',(a+b)+' + '+c+' = □',a+b+c)],a+b+c);
    }
    if(sk==='2x21'){
      const m=txt.match(/(\d+) − (\d+) = (\d+)입니다\. (\d+) \+ □ = (\d+)에서 □는\?/);if(!m)return null;
      const s=+m[1],a=+m[2],b=+m[3];
      if(+m[4]!==a||+m[5]!==s||a+b!==s||b!==ansN)return null;
      return finishA([num('뺄셈을 덧셈으로 바꾸면 어떻게 될까요?',''+a+' + □ = '+s,b)],b);
    }
    if(sk==='2x22'){
      if(!txt.includes('더 긴 막대는 어느 것일까요?'))return null;
      if(ansS!=='가 막대'&&ansS!=='나 막대')return null;
      return finishC([pick('왼쪽 끝을 맞추면 오른쪽으로 더 길게 나온 쪽이 긴 막대예요.','더 긴 막대는 □',ansS,ch)]);
    }
    if(sk==='2x23'){
      if(txt!=='길이가 약 1 cm인 것은 어느 것일까요?')return null;
      if(ansS!=='손톱 너비')return null;
      return finishC([pick('손톱의 너비는 약 1 cm예요. 길이가 약 1 cm인 것을 골라 봐요.','약 1 cm인 것은 □',ansS,ch)]);
    }
    if(sk==='2x24'){
      const m=txt.match(/1 cm씩 (\d+)칸이면 길이는 몇 cm일까요\?/);if(!m)return null;
      const k=+m[1];
      if(k!==ansN)return null;
      return finishA([num('1 cm가 몇 칸인지 세어 봐요.','1 cm가 '+k+'칸이면 □ cm',k)],k);
    }
    if(sk==='2x25'){
      const m=txt.match(/손가락 (\d+)마디 길이와 비슷한 막대는 약 몇 cm일까요\?/);if(!m)return null;
      const k=+m[1];
      if(2*k!==ansN)return null;
      return finishA([num('한 마디가 약 2 cm이니까 '+k+'마디를 더해요.','2 × '+k+' = □',2*k)],2*k);
    }
    if(sk==='2x26'){
      const m=txt.match(/(\S+) 옷은 어느 것일까요\?/);if(!m)return null;
      const ok=m[1]+' 티셔츠';
      if(ansS!==ok)return null;
      return finishC([pick(m[1]+' 옷을 골라 봐요.',''+m[1]+' 옷은 □',ansS,ch)]);
    }
    if(sk==='2x27'){
      if(txt!=='같은 종류끼리 묶인 것은 어느 것일까요?')return null;
      if(ansS!=='👕👚👗')return null;
      return finishC([pick('모두 같은 종류인지 확인해 봐요.','같은 종류끼리 묶인 것은 □',ansS,ch)]);
    }
    if(sk==='2x28'){
      if(txt!=='색깔별로 나누었을 때, 바르게 나눈 것은 어느 것일까요?')return null;
      if(ansS!=='🔴🔴 / 🔵🔵')return null;
      return finishC([pick('같은 색끼리 모였는지 확인해 봐요.','바르게 나눈 것은 □',ansS,ch)]);
    }
    if(sk==='2x29'){
      const m=txt.match(/빨간색 공은 (\d+)개, 파란색 공은 (\d+)개예요\. 바르게 말한 것은 어느 것일까요\?/);if(!m)return null;
      const r=+m[1],b=+m[2],ok='빨간색은 '+r+'개, 파란색은 '+b+'개예요.';
      if(ansS!==ok)return null;
      return finishC([pick('수를 세어 말한 것과 비교해 봐요.','바르게 말한 것은 □',ansS,ch)]);
    }
    if(sk==='2x30'){
      const m=txt.match(/표에서 빨간색은 (\d+)개, 파란색은 (\d+)개예요\. 빨간색과 파란색은 모두 몇 개일까요\?/);if(!m)return null;
      const r=+m[1],b=+m[2];
      if(r+b!==ansN)return null;
      return finishA([num('표에서 수를 찾아 더해요.',r+' + '+b+' = □',r+b)],r+b);
    }
    if(sk==='2x31'){
      const m=txt.match(/(\d+)씩 뛰어 세어 (\d+)번 세면 모두 몇 개일까요\?/);if(!m)return null;
      const s=+m[1],t=+m[2];
      if(s*t!==ansN)return null;
      return finishA([num(s+'씩 '+t+'번이면 곱셈으로 구해요.',s+' × '+t+' = □',s*t)],s*t);
    }
    if(sk==='2x32'){
      const m=eTxt.match(/한 묶음에 (\d+)개씩 3묶음 있어요/);if(!m)return null;
      const g=+m[1],ok=g+'씩 묶어 세기';
      if(ansS!==ok)return null;
      return finishC([pick('한 묶음에 몇 개씩 있는지 세어 봐요.','알맞은 세기 방법은 □',ansS,ch)],{pic:true});
    }
    if(sk==='2x33'){
      const m=eTxt.match(/(\d+)묶음, 한 묶음에 (\d+)개예요/);if(!m)return null;
      const g=+m[1],e=+m[2],ok=g+' × '+e;
      if(ansS!==ok)return null;
      return finishC([num('한 묶음에 몇 개가 있는지 세어 봐요.','한 묶음은 □개',e),
                      pick('몇 묶음인지 세어 곱셈식을 골라 봐요.','알맞은 곱셈식은 □',ansS,ch)],{pic:true});
    }
    if(sk==='2x34'){
      const m=txt.match(/빨간색 공은 (\d+)개, 파란색 공은 (\d+)개예요\. 파란색 공은 빨간색 공의 몇 배일까요\?/);if(!m)return null;
      const r=+m[1],b=+m[2];
      if(b%r!==0||b/r!==ansN)return null;
      return finishA([num(r+'의 몇 배가 '+b+'인지 생각해요.',r+' × □ = '+b,b/r)],b/r);
    }
    if(sk==='2x35'){
      let m=txt.match(/밤이 (\d+)개 열렸어요\. 도토리는 밤의 (\d+)배만큼 열렸어요/);
      if(m){const a=+m[1],k=+m[2];
        if(a*k!==ansN)return null;
        return finishA([num(a+'의 '+k+'배는 '+J(a,'을를')+' '+k+'번 더하면 구할 수 있어요.','도토리는 □개',a*k)],a*k);}
      m=txt.match(/파란 막대는 (\d+) cm예요\. 빨간 막대는 파란 막대의 (\d+)배예요/);
      if(!m)return null;
      const L=+m[1],k=+m[2];
      if(L*k!==ansN)return null;
      return finishA([num(L+'의 '+k+'배는 '+J(L,'을를')+' '+k+'번 더하면 구할 수 있어요.','빨간 막대는 □ cm',L*k)],L*k);
    }
    if(sk==='2x36'){
      const m=txt.match(/덧셈식 ([\d +]+)[을를] 곱셈식으로 바꾸면 어느 것일까요\?/);if(!m)return null;
      const parts=m[1].split(' + ').map(Number);
      if(parts.length<2||parts.some(v=>!Number.isInteger(v))||!parts.every(v=>v===parts[0]))return null;
      const a=parts[0],k=parts.length,ok=a+' × '+k;
      if(ansS!==ok)return null;
      return finishC([num(a+'가 몇 번 나왔는지 세어 봐요.',a+'가 □번 나왔어요',k),
                      pick('곱셈식으로 바꾼 것을 골라 봐요.','곱셈식은 □',ansS,ch)]);
    }
    if(sk==='2x37'){
      const m=txt.match(/(\d+) \+ (\d+)[을를] 계산할 때, (\d+)[을를] (\d+)[와과] □로 가르면 10을 만들 수 있어요/);if(!m)return null;
      const a=+m[1],b=+m[2];if(+m[3]!==b)return null;const need=+m[4];
      if((a%10)+need!==10||b-need!==ansN||b-need<=0)return null;
      return finishA([num('일의 자리 '+(a%10)+'에 몇을 더하면 10이 될까요?',''+b+' = '+need+' + □',b-need)],b-need);
    }
    if(sk==='2x38'){
      const m=txt.match(/10 − (\d+) = □에서 □는\?/);if(!m)return null;
      const b=+m[1];
      if(10-b!==ansN)return null;
      return finishA([num('10에서 빼는 방법이에요. 10에서 '+b+'를 빼요.','10 − '+b+' = □',10-b)],10-b);
    }
    if(sk==='2x39'){
      const m=txt.match(/(\d+) cm 눈금보다 조금 짧았어요/);if(!m)return null;
      const L=+m[1];
      if(L!==ansN)return null;
      return finishA([num('조금 짧으니까 약 몇 cm일까요?','약 □ cm',L)],L);
    }
    if(sk==='2x40'){
      if(txt!=='1 cm는 자에서 어느 길이일까요?')return null;
      if(ansS!=='0부터 1까지의 길이')return null;
      return finishC([pick('자에서 0 눈금부터 1 눈금까지의 길이를 찾아봐요.','1 cm는 □',ansS,ch)]);
    }
    if(sk==='2x41'){
      if(txt!=='그림 속 삼각형은 모두 몇 개일까요?')return null;
      const m=eTxt.match(/변이 3개인 도형을 찾아 세면 (\d+)개예요/);if(!m)return null;
      const tc=+m[1];
      if(tc!==ansN||tc<2||tc>4)return null;
      return finishA([num('삼각형은 변이 몇 개인 도형일까요?','삼각형의 변은 □개',3),
                      num('변이 3개인 도형을 하나씩 세어 봐요.','삼각형은 모두 □개',tc)],tc);
    }
    if(sk==='2x42'){
      const m=txt.match(/이 삼각형의 (변|꼭짓점)은 모두 몇 개일까요\?/);if(!m)return null;
      if(ansN!==3)return null;
      const w=m[1];
      return finishA([num('삼각형의 '+w+'을 하나씩 세어 봐요.','삼각형의 '+w+'은 □개',3)],3);
    }
    if(sk==='2x43'){
      if(txt!=='그림 속 사각형은 모두 몇 개일까요?')return null;
      const m=eTxt.match(/변이 4개인 도형을 찾아 세면 (\d+)개예요/);if(!m)return null;
      const tc=+m[1];
      if(tc!==ansN||tc<2||tc>4)return null;
      return finishA([num('사각형은 변이 몇 개인 도형일까요?','사각형의 변은 □개',4),
                      num('변이 4개인 도형을 하나씩 세어 봐요.','사각형은 모두 □개',tc)],tc);
    }
    if(sk==='2x44'){
      const m=txt.match(/이 사각형의 (변|꼭짓점)은 모두 몇 개일까요\?/);if(!m)return null;
      if(ansN!==4)return null;
      const w=m[1];
      return finishA([num('사각형의 '+w+'을 하나씩 세어 봐요.','사각형의 '+w+'은 □개',4)],4);
    }
    return null;
  }catch(e){return null;}
}

// ---- 몬스터디 2학년 2학기 차시 선택 — 새 스킬 37개(2y201~2y237) 단계 풀이 stepSolG2S2 ----
// 담당: 2y201~2y237 전부 (A 숫자형 + C 보기 고르기형 혼합).
//   A형(숫자 답): 2y201, 2y202, 2y204, 2y205, 2y206, 2y207, 2y208, 2y209, 2y210,
//                 2y216, 2y218, 2y226, 2y228, 2y233, 2y234, 2y235
//   C형(단어·식·모양·시각 답, 숫자 선행 단계 포함): 2y203, 2y211, 2y212, 2y213, 2y214,
//                 2y215, 2y217, 2y219, 2y220, 2y221, 2y222, 2y223, 2y224, 2y225,
//                 2y227, 2y229, 2y230, 2y231, 2y232, 2y236, 2y237
// 연결: 이 함수 전체를 `function stepSol(q){` 바로 앞에 삽입하고,
//   stepSol() 맨 앞 디스패치에 `var r=stepSolG2S2(q); if(r) return r;` 1줄을 추가한다.
//   (G2D 디스패치 바로 뒤가 권장. G2S2는 '2y' 스킬에만 반응하고 나머지는 null.)
// 단계 형식 (G1S2/G2D와 동일):
//   숫자 단계: {text, eq, ans} — eq에 □ 정확히 하나, ans는 숫자 문자열(최대 4자리).
//   선택 단계: {text, eq, ans, choice:[...]} — eq에 □ 하나, ans는 choice 중 하나와 정확히 일치.
// 반환: {steps, model?, pic?, final} — A형 final=ansN(숫자), C형 final=String(q.a).
//   stepSol 말단의 숫자 전용 검증은 이 결과에 적용하지 않음. 아래 finishA/finishC가 검증한다.
// 의존: stripTags, J, hasJong, wbKind, DAYS (index.html 최상위 스코프에 이미 있음).
// 규칙: 모든 단계 답은 코드에서 직접 계산하고 q·e와 대조, 틀리면 null. 키패드 4자리 제한은 숫자 단계에만 적용.
//   JOSAFIX 함정: stepSol 분기의 조사 비교는 [와과]·[을를]·[이가] 문자 클래스 + J() 형태만 쓸 것.
//   얇은 스킬은 억지로 단계를 늘리지 않는다 (1단계짜리 다수).
function stepSolG2S2(q){
  try{
    if(!q||wbKind(q)!=='math')return null;
    const sk=q.sk;if(!sk||sk.slice(0,2)!=='2y')return null;
    const txt=stripTags(String(q.q||''));
    const eTxt=stripTags(String(q.e||''));
    const ansS=String(q.a);
    const ansN0=ansS.replace(/,/g,'').replace(/[^\d-]/g,'');
    const ansN=ansN0===''?NaN:+ansN0;
    const ch=(q.ch||[]).map(String);
    const uniq=a=>[...new Set(a.map(String))];
    const num=(text,eq,ans)=>({text,eq,ans:String(ans)});
    const pick=(text,eq,ans,choice)=>({text,eq,ans:String(ans),choice:choice.map(String)});
    const okChoice=c=>{const u=uniq(c);return u.length>=2&&u.length<=4&&u.includes(ansS);};
    const checkSteps=steps=>{
      if(!steps||steps.length<1||steps.length>4)return false;
      for(const s of steps){
        if(!s||typeof s.text!=='string'||!s.text)return false;
        if(!s.eq||(String(s.eq).split('□').length-1)!==1)return false;
        if(s.choice){const u=uniq(s.choice);if(u.length<2||u.length>4||!u.includes(String(s.ans)))return false;}
        else{if(!/^\d+$/.test(String(s.ans))||String(s.ans).length>9)return false;}
      }
      return true;
    };
    const finishA=(steps,final,flags)=>{
      if(!checkSteps(steps))return null;
      if(final!==ansN)return null;
      return Object.assign({steps,final},flags||{});
    };
    const finishC=(steps,flags)=>{
      if(!checkSteps(steps))return null;
      if(!okChoice(ch))return null;
      return Object.assign({steps,final:ansS},flags||{});
    };
    // 수열(□ 1개) 공용 파서: "1000, 2000, □, 4000, 5000" 형태
    const parseSeq=()=>{
      const m=txt.match(/(\d+|□), (\d+|□), (\d+|□), (\d+|□), (\d+|□)/);
      if(!m)return null;
      const v=m.slice(1).map(x=>x==='□'?null:+x);
      const k=v.indexOf(null);
      if(k<0)return null;
      const known=v.map((x,i)=>[i,x]).filter(([,x])=>x!==null);
      if(known.length<2)return null;
      const d=(known[1][1]-known[0][1])/(known[1][0]-known[0][0]);
      if(!Number.isInteger(d)||d<=0)return null;
      const base=known[0][1]-known[0][0]*d;
      for(let i=0;i<5;i++){if(v[i]!==null&&v[i]!==base+i*d)return null;}
      return {v,k,d,ans:base+k*d,prev:base+(k-1)*d};
    };

    if(sk==='2y201'){
      const m=txt.match(/1000이 (\d+)묶음이면 모두 몇일까요\?/);if(!m)return null;
      const h=+m[1];
      if(h*1000!==ansN)return null;
      return finishA([num('1000을 '+h+'번 더해요.','1000 × '+h+' = □',h*1000)],h*1000,{pic:true});
    }
    if(sk==='2y202'){
      const m=txt.match(/(\d+)[은는] 1000이 몇 묶음일까요\?/);if(!m)return null;
      const n=+m[1];if(n%1000!==0)return null;const h=n/1000;
      if(h!==ansN)return null;
      return finishA([num('1000이 1묶음이면 1000이에요. 1000이 몇 묶음인지 세어 봐요.','1000 × □ = '+n,h)],h,{pic:true});
    }
    if(sk==='2y203'){
      const m=txt.match(/(\d+)[을를] 읽으면\?/);if(!m)return null;
      const n=+m[1];if(n%1000!==0||n<1000||n>9000)return null;const h=n/1000;
      const H=['일천','이천','삼천','사천','오천','육천','칠천','팔천','구천'];
      if(ansS!==H[h-1]&&!(h===1&&ansS==='천'))return null;
      return finishC([num('천의 자리 숫자가 몇인지 봐요.','천의 자리 숫자는 □',h),
                      pick(n+'은 어떻게 읽을까요?',n+'은 □',ansS,ch)]);
    }
    if(sk==='2y204'){
      const m=txt.match(/1000이 (\d+)묶음이면 어떤 수일까요\?/);if(!m)return null;
      const h=+m[1];
      if(h*1000!==ansN)return null;
      return finishA([num('1000이 '+h+'묶음이면 얼마일까요?','1000 × '+h+' = □',h*1000)],h*1000,{pic:true});
    }
    if(sk==='2y205'){
      const s=parseSeq();if(!s)return null;
      if(s.ans!==ansN)return null;
      return finishA([num('1000씩 커지는 규칙이에요. 앞 수에 1000을 더해요.',s.prev+' + 1000 = □',s.ans)],s.ans,{model:true});
    }
    if(sk==='2y206'){
      const m=txt.match(/한 줄에 7명씩 (\d+)줄이면 모두 몇 명일까요\?/);if(!m)return null;
      const k=+m[1];
      if(7*k!==ansN)return null;
      return finishA([num('7명씩 '+k+'줄이면 곱셈으로 구해요.','7 × '+k+' = □',7*k)],7*k,{model:true});
    }
    if(sk==='2y207'){
      const m=txt.match(/한 상자에 9개씩 (\d+)상자면 모두 몇 개일까요\?/);if(!m)return null;
      const k=+m[1];
      if(9*k!==ansN)return null;
      return finishA([num('9개씩 '+k+'상자면 곱셈으로 구해요.','9 × '+k+' = □',9*k)],9*k,{model:true});
    }
    if(sk==='2y208'){
      const m=txt.match(/빈 접시 (\d+)개에 과자가 하나도 없어요/);if(!m)return null;
      const k=+m[1];
      if(ansN!==0)return null;
      return finishA([num('아무것도 없는 접시가 '+k+'개예요. 과자는 모두 몇 개일까요?','0 × '+k+' = □',0)],0);
    }
    if(sk==='2y209'){
      const m=txt.match(/곱셈표에서 (\d+) × (\d+) = □에서 □는\?/);if(!m)return null;
      const t=+m[1],k=+m[2];
      if(t*k!==ansN)return null;
      return finishA([num(t+'의 단에서 '+k+'번째 수를 찾아요.',t+' × '+k+' = □',t*k)],t*k);
    }
    if(sk==='2y210'){
      const m=txt.match(/곱셈표에서 (\d+)의 단을 보면, 곱은 몇씩 커질까요\?/);if(!m)return null;
      const t=+m[1];
      if(t!==ansN)return null;
      return finishA([num('곱셈표에서 붙어 있는 두 곱의 차를 살펴봐요.','곱은 □씩 커져요',t)],t);
    }
    if(sk==='2y211'){
      if(txt!=='길이가 약 1 m인 것은 어느 것일까요?')return null;
      if(ansS!=='문 손잡이의 높이')return null;
      return finishC([pick('1 m 자를 바닥에 세운 모습을 떠올려요. 보기 중 그 높이에 가까운 것은 무엇일까요?','약 1 m인 것은 □',ansS,ch)]);
    }
    if(sk==='2y212'){
      const m=ansS.match(/^0 눈금에 맞추어 (\d+) cm$/);if(!m)return null;
      return finishC([pick('0 눈금에 맞추어 재야 바르게 잰 것이에요.','바르게 잰 것은 □',ansS,ch)]);
    }
    if(sk==='2y213'){
      const m=txt.match(/빨간 끈은 (\d+) m (\d+) cm, 파란 끈은 (\d+) m (\d+) cm예요/);if(!m)return null;
      const am=+m[1],ac=+m[2],bm=+m[3],bc=+m[4],M=am+bm,C=ac+bc;
      if(C>=100)return null;
      const ok=M+' m '+C+' cm';
      if(ansS!==ok)return null;
      return finishC([num('m끼리 먼저 더해요.',am+' + '+bm+' = □',M),
                      num('cm끼리 더해요.',ac+' + '+bc+' = □',C),
                      pick('모두 몇 m 몇 cm인지 골라 봐요.','모두 □',ansS,ch)]);
    }
    if(sk==='2y214'){
      const m=txt.match(/책상의 길이는 약 (?:(\d+) m )?(\d+) cm예요/);if(!m)return null;
      const M=m[1]?+m[1]:0,C=+m[2],ok=M?'약 '+M+' m '+C+' cm':'약 '+C+' cm';
      if(ansS!==ok)return null;
      return finishC([pick('어림한 길이는 실제 길이와 비슷해야 해요.','어림한 길이가 알맞은 것은 □',ansS,ch)]);
    }
    if(sk==='2y215'){
      if(!/어림한 길이가 약 2 m인 끈과 약 1 m 50 cm인 끈 중 더 긴 것은 어느 것일까요\?/.test(txt)&&!/어림한 길이가 약 1 m 50 cm인 끈과 약 2 m인 끈 중 더 긴 것은 어느 것일까요\?/.test(txt))return null;
      if(ansS!=='약 2 m인 끈')return null;
      return finishC([pick('2 m는 200 cm, 1 m 50 cm는 150 cm예요.','더 긴 것은 □',ansS,ch)]);
    }
    if(sk==='2y216'){
      const m=txt.match(/약 (\d+) m인 끈을 2개로 똑같이 자르면 한 조각은 약 몇 m일까요\?/);if(!m)return null;
      const L=+m[1];
      if(L%2!==0||L/2!==ansN)return null;
      return finishA([num(L+' m를 2로 나누면 얼마일까요?',L+' m를 2로 나누면 □ m',L/2)],L/2);
    }
    if(sk==='2y217'){
      const m=eTxt.match(/긴바늘이 (\d+)분을 가리켜요\. 짧은바늘이 (\d+)시를 지나고 있어요/);if(!m)return null;
      const mn=+m[1],h=+m[2],ok=h+'시 '+mn+'분';
      if(ansS!==ok)return null;
      return finishC([num('긴바늘이 가리키는 숫자를 읽어 분을 구해요.','분은 □분',mn),
                      pick('짧은바늘이 지난 숫자가 몇 시인지 알려줘요.','시각은 □',ansS,ch)],{pic:true});
    }
    if(sk==='2y218'){
      const m=txt.match(/시계에 (\d+)시 (\d+)분을 나타내려고 해요\. 긴바늘은 몇 분 눈금을 가리켜야 할까요\?/);if(!m)return null;
      const h=+m[1],mn=+m[2];
      if(mn!==ansN)return null;
      return finishA([num('분은 긴바늘이 가리키는 눈금이에요.','긴바늘이 가리킬 분은 □분',mn)],mn,{model:true});
    }
    if(sk==='2y219'){
      const m=txt.match(/시계가 (\d+)시 (\d+)분을 가리켜요\. '몇 시 몇 분 전'으로 읽으면 어느 것일까요\?/);if(!m)return null;
      const h=+m[1],mn=+m[2],back=60-mn,H=h+1,ok=H+'시 '+back+'분 전';
      if(ansS!==ok)return null;
      return finishC([num('60분에서 지금 분을 빼면 몇 분 전인지 알 수 있어요.','60 − '+mn+' = □',back),
                      pick('몇 시 몇 분 전으로 읽어 봐요.','몇 시 몇 분 전으로 읽으면 □',ansS,ch)],{pic:true});
    }
    if(sk==='2y220'){
      const m=txt.match(/'(\d+)시 (\d+)분 전'이에요\. 시계가 가리키는 시각은 몇 시 몇 분일까요\?/);if(!m)return null;
      const H=+m[1],back=+m[2],h=H-1,mn=60-back,ok=h+'시 '+mn+'분';
      if(h<1||ansS!==ok)return null;
      return finishC([num(H+'시보다 '+back+'분 전이에요. 60분에서 '+back+'분을 빼요.','60 − '+back+' = □',mn),
                      pick('몇 시 몇 분인지 골라 봐요.','시계가 가리키는 시각은 □',ansS,ch)],{pic:true});
    }
    if(sk==='2y221'){
      const m=txt.match(/지금 (\d+)시 (\d+)분이에요\. 1시간 (후|전)는 몇 시 몇 분일까요\?/);if(!m)return null;
      const h=+m[1],mn=+m[2],dir=m[3],H=dir==='후'?h+1:h-1,ok=H+'시 '+mn+'분';
      if(H<1||H>12||ansS!==ok)return null;
      return finishC([num('1시간은 몇 분일까요?','1시간은 □분',60),
                      pick('1시간 '+dir+'의 시각을 골라 봐요.','1시간 '+dir+'는 □',ansS,ch)]);
    }
    if(sk==='2y222'){
      const m=txt.match(/달력에서 (\d+)일은 (\S+요일)이에요\. (\d+)일은 무슨 요일일까요\?/);if(!m)return null;
      const d0=+m[1],w0=m[2],d1=+m[3];
      if(d1-d0!==7||ansS!==w0)return null;
      return finishC([num(d0+'일에서 '+d1+'일까지 며칠인지 세어 봐요.',d1+' − '+d0+' = □',7),
                      pick('7일 뒤는 같은 요일이에요.',''+d1+'일은 □',ansS,ch)]);
    }
    if(sk==='2y223'){
      const m=txt.match(/사과가 (\d+)개, 바나나가 (\d+)개 있어요\. 바르게 표로 나타낸 것은\?/);if(!m)return null;
      const a=+m[1],b=+m[2],ok='사과 '+a+'개, 바나나 '+b+'개';
      if(ansS!==ok)return null;
      return finishC([pick('수를 세어 표와 비교해 봐요.','바르게 나타낸 것은 □',ansS,ch)]);
    }
    if(sk==='2y224'){
      const m=txt.match(/강아지가 (\d+)마리, 고양이가 (\d+)마리 있어요\. 바르게 표로 나타낸 것은\?/);if(!m)return null;
      const a=+m[1],b=+m[2],ok='강아지 '+a+'마리, 고양이 '+b+'마리';
      if(ansS!==ok)return null;
      return finishC([pick('수를 세어 표와 비교해 봐요.','바르게 나타낸 것은 □',ansS,ch)]);
    }
    if(sk==='2y225'){
      const m=txt.match(/빨강 (\d+)명, 파랑 (\d+)명, 노랑 (\d+)명이었어요\. 조사 결과를 바르게 표로 나타낸 것은\?/);if(!m)return null;
      const r=+m[1],b=+m[2],y=+m[3],ok='빨강 '+r+'명, 파랑 '+b+'명, 노랑 '+y+'명';
      if(ansS!==ok)return null;
      return finishC([pick('조사한 수를 그대로 표에 나타내요.','바르게 나타낸 것은 □',ansS,ch)]);
    }
    if(sk==='2y226'){
      const m=txt.match(/모두 (\d+)명이에요\. 빨강은 (\d+)명, 파랑은 □명이면 파랑은 몇 명일까요\?/);if(!m)return null;
      const T=+m[1],r=+m[2];
      if(T-r!==ansN)return null;
      return finishA([num('모두에서 빨강을 빼면 파랑이 돼요.',T+' − '+r+' = □',T-r)],T-r);
    }
    if(sk==='2y227'){
      const m=txt.match(/사과 (\d+)개, 바나나 (\d+)개를 ○ 그래프로 나타낸 것은 어느 것일까요\?/);if(!m)return null;
      const a=+m[1],b=+m[2],ok='사과 '+'○'.repeat(a)+' 바나나 '+'○'.repeat(b);
      if(ansS!==ok)return null;
      return finishC([pick('○ 개수를 세어 비교해 봐요.','바르게 나타낸 것은 □',ansS,ch)]);
    }
    if(sk==='2y228'){
      const m=txt.match(/○ 그래프에서 사과는 ○가 (\d+)개, 바나나는 □개예요\. 바나나가 (\d+)개면 □에 알맞은 수는\?/);if(!m)return null;
      const a=+m[1],b=+m[2];
      if(b!==ansN)return null;
      return finishA([num('바나나의 ○를 세어 봐요.','바나나의 ○는 □개',b)],b);
    }
    if(sk==='2y229'){
      const m=txt.match(/표에서 사과는 (\d+)개, 바나나는 (\d+)개예요\. 같은 내용을 그래프로 나타낸 것은 어느 것일까요\?/);if(!m)return null;
      const a=+m[1],b=+m[2],ok='사과 '+'○'.repeat(a)+' 바나나 '+'○'.repeat(b);
      if(ansS!==ok)return null;
      return finishC([pick('표의 수를 ○ 개수로 바꾸어요.','바르게 나타낸 것은 □',ansS,ch)]);
    }
    if(sk==='2y230'){
      const m=txt.match(/○ 그래프에서 사과 (○+), 바나나 (○+)예요\. 같은 내용을 표로 나타낸 것은 어느 것일까요\?/);if(!m)return null;
      const a=m[1].length,b=m[2].length,ok='사과 '+a+'개, 바나나 '+b+'개';
      if(ansS!==ok)return null;
      return finishC([pick('○를 세어 표와 비교해 봐요.','바르게 나타낸 것은 □',ansS,ch)]);
    }
    if(sk==='2y231'){
      const m=txt.match(/^(.*?), 다음에 올 모양은\?$/);if(!m)return null;
      const items=m[1].split(', ');
      if(items.length<3)return null;
      let L=0;
      for(let l=1;l<=3;l++){if(items.every((x,i)=>x===items[i%l])){L=l;break;}}
      if(!L)return null;
      const nxt=items[items.length%L];
      if(ansS!==nxt)return null;
      return finishC([num('되풀이되는 묶음은 몇 개인지 세어 봐요.','한 묶음은 □개',L),
                      pick('묶음 순서를 따라 다음 모양을 골라 봐요.','다음 모양은 □',ansS,ch)]);
    }
    if(sk==='2y232'){
      if(!txt.includes('순서가 되풀이되도록 4칸 무늬를 만들면 어느 것일까요?'))return null;
      const s=[...ansS];
      if(s.length!==4)return null;
      let ok=false;
      for(let l=1;l<=3;l++){if(s.every((x,i)=>x===s[i%l]))ok=true;}
      if(!ok)return null;
      return finishC([pick('되풀이 순서를 확인해 봐요.','맞는 무늬는 □',ansS,ch)]);
    }
    if(sk==='2y233'){
      const m=txt.match(/개수가 (\d+)개, (\d+)개, (\d+)개, (\d+)개, □개로 늘어나요/);if(!m)return null;
      const v1=+m[1],v2=+m[2],v3=+m[3],v4=+m[4];
      const T=[1,3,6,10,15,21,28];
      const idx=T.indexOf(v1);if(idx<0||T[idx+1]!==v2||T[idx+2]!==v3||T[idx+3]!==v4)return null;
      const a=T[idx+4];if(a!==ansN)return null;
      const d1=v2-v1,d2=v3-v2,d3=v4-v3;
      return finishA([num('늘어나는 개수를 봐요. '+d1+'개, '+d2+'개, '+d3+'개씩 늘었어요. 다음에는 '+(d3+1)+'개가 더 늘어요.',v4+' + '+(d3+1)+' = □',a)],a);
    }
    if(sk==='2y234'){
      if(txt!=='쌓기나무를 1개, 3개, 6개, 10개로 쌓았어요. 늘어나는 개수는 어떻게 변할까요?')return null;
      if(ansS!=='늘어나는 개수가 1개씩 커져요')return null;
      return finishC([num('1개에서 3개가 되려면 몇 개가 늘어야 할까요?','3 − 1 = □',2),num('3개에서 6개가 되려면 몇 개가 늘어야 할까요?','6 − 3 = □',3),num('6개에서 10개가 되려면 몇 개가 늘어야 할까요?','10 − 6 = □',4),pick('늘어나는 개수는 2개, 3개, 4개예요. 어떻게 변하는지 골라 봐요.','□',ansS,ch)]);
    }
    if(sk==='2y235'){
      const m=txt.match(/덧셈표에서 (\d+)[와과] (\d+)[이가] 만나는 칸의 수/);if(!m)return null;
      const a=+m[1],b=+m[2];
      if(a+b!==ansN)return null;
      return finishA([num('가로와 세로가 만나는 곳을 찾아요.',a+' + '+b+' = □',a+b)],a+b);
    }
    if(sk==='2y236'){
      const m=txt.match(/달력에서 (\d+)일, (\d+)일, (\d+)일, □일이에요/);if(!m)return null;
      const v1=+m[1],v2=+m[2],v3=+m[3];
      if(v2-v1!==7||v3-v2!==7||v3+7!==ansN)return null;
      return finishA([num('달력에서 7일 뒤는 같은 요일이에요. 7일씩 커지는 규칙이에요.',v3+' + 7 = □',v3+7)],v3+7);
    }
    if(sk==='2y237'){
      const m=txt.match(/교실 바닥무늬가 (.+?)으로 되풀이돼요\. 다음 무늬는 무슨 색일까요\?/);if(!m)return null;
      const items=m[1].split(', ');
      if(items.length<3)return null;
      let L=0;
      for(let l=1;l<=3;l++){if(items.every((x,i)=>x===items[i%l])){L=l;break;}}
      if(!L)return null;
      const nxt=items[items.length%L];
      if(ansS!==nxt)return null;
      return finishC([num('되풀이되는 묶음은 몇 개인지 세어 봐요.','한 묶음은 □개',L),
                      pick('묶음 순서를 따라 다음 무늬를 골라 봐요.','다음 무늬는 □',ansS,ch)]);
    }
    if(sk==='2y238'){
      const m=txt.match(/(\d+)년은 모두 몇 개월일까요\?/);if(!m)return null;
      const k=+m[1];
      if(12*k!==ansN)return null;
      return finishA([num('1년은 12개월이에요.','12 × '+k+' = □',12*k)],12*k);
    }
    if(sk==='2y239'){
      const m=txt.match(/한 줄에 2명씩 (\d+)줄이면 모두 몇 명일까요\?/);if(!m)return null;
      const k=+m[1];
      if(2*k!==ansN)return null;
      return finishA([num('2명씩 '+k+'줄이면 곱셈으로 구해요.','2 × '+k+' = □',2*k)],2*k,{model:true});
    }
    if(sk==='2y240'){
      const m=txt.match(/한 상자에 5개씩 (\d+)상자면 모두 몇 개일까요\?/);if(!m)return null;
      const k=+m[1];
      if(5*k!==ansN)return null;
      return finishA([num('5개씩 '+k+'상자면 곱셈으로 구해요.','5 × '+k+' = □',5*k)],5*k,{model:true});
    }
    return null;
  }catch(e){return null;}
}

// ---- 몬스터디 3학년 1학기 차시 선택 — 새 스킬 22개(3x01~3x22) 단계 풀이 stepSolG3D ----
// 담당: 3x01~3x22 전부 (A 숫자형 + C 보기 고르기형 혼합).
//   A형(숫자 답): 3x01, 3x02, 3x03, 3x04, 3x06, 3x07, 3x08.
//   C형(보기 답): 3x05, 3x09, 3x10, 3x11, 3x12, 3x13, 3x14, 3x15, 3x16, 3x17, 3x18, 3x19.
//   A형은 finishA(steps, final=ansN), C형은 finishC(steps) — 2학년 stepSolG2D 전례.
//   JOSAFIX 함정: 정규식은 숫자/분수 뒤 조사를 [을를]/[와과]/[은는] 클래스로 쓸 것.
//   단계 문장이 최종 답을 그대로 말해주면 안 됨 (G2 감사 전례 — S1 숫자 노출 금지).
// 연결: 이 함수 전체를 `function stepSol(q){` 바로 앞에 삽입하고,
//   stepSol() 맨 앞 디스패치에 `var r=stepSolG3D(q); if(r) return r;` 1줄을 추가한다.
function stepSolG3D(q){
  try{
    if(!q||wbKind(q)!=='math')return null;
    const sk=q.sk;if(!sk||sk.slice(0,2)!=='3x')return null;
    const txt=stripTags(String(q.q||''));
    const eTxt=stripTags(String(q.e||''));
    const ansS=String(q.a);
    const ansN0=ansS.replace(/,/g,'').replace(/[^\d-]/g,'');
    const ansN=ansN0===''?NaN:+ansN0;
    const ch=(q.ch||[]).map(String);
    const KR=['','일','이','삼','사','오','육','칠','팔','구','십'];
    const uniq=a=>[...new Set(a.map(String))];
    const num=(text,eq,ans)=>({text,eq,ans:String(ans)});
    const pick=(text,eq,ans,choice)=>({text,eq,ans:String(ans),choice:choice.map(String)});
    const okChoice=c=>{const u=uniq(c);return u.length>=2&&u.length<=4&&u.includes(ansS);};
    const checkSteps=steps=>{
      if(!steps||steps.length<1||steps.length>4)return false;
      for(const s of steps){
        if(!s||typeof s.text!=='string'||!s.text)return false;
        if(!s.eq||(String(s.eq).split('□').length-1)!==1)return false;
        if(s.choice){const u=uniq(s.choice);if(u.length<2||u.length>4||!u.includes(String(s.ans)))return false;}
        else{if(!/^\d+$/.test(String(s.ans))||String(s.ans).length>9)return false;}
      }
      return true;
    };
    const finishA=(steps,final,flags)=>{
      if(!checkSteps(steps))return null;
      if(final!==ansN)return null;
      return Object.assign({steps,final},flags||{});
    };
    const finishC=(steps,flags)=>{
      if(!checkSteps(steps))return null;
      if(!okChoice(ch))return null;
      return Object.assign({steps,final:ansS},flags||{});
    };
    // 세 자리 덧셈 자리별 합 (받아올림 없음 검증 포함)
    const dig3add=(a,b)=>{
      const o1=a%10,o2=b%10,t1=Math.floor(a/10)%10,t2=Math.floor(b/10)%10,h1=Math.floor(a/100),h2=Math.floor(b/100);
      if(o1+o2>=10||t1+t2>=10||h1+h2>=10)return null;
      return {o1,o2,t1,t2,h1,h2,s1:o1+o2,s2:t1+t2,s3:h1+h2};
    };
    const dig3sub=(a,b)=>{
      const o1=a%10,o2=b%10,t1=Math.floor(a/10)%10,t2=Math.floor(b/10)%10,h1=Math.floor(a/100),h2=Math.floor(b/100);
      if(o1<o2||t1<t2||h1<h2)return null;
      return {o1,o2,t1,t2,h1,h2,s1:o1-o2,s2:t1-t2,s3:h1-h2};
    };

    if(sk==='3x01'){
      const m=txt.match(/(\d+) \+ (\d+) = \?/);if(!m)return null;
      const a=+m[1],b=+m[2],d=dig3add(a,b);if(!d)return null;
      return finishA([
        num('일의 자리부터 더해요.',d.o1+' + '+d.o2+' = □',d.s1),
        num('십의 자리끼리 더해요.',d.t1+' + '+d.t2+' = □',d.s2),
        num('백의 자리끼리 더해요.',d.h1+' + '+d.h2+' = □',d.s3)
      ],a+b);
    }
    if(sk==='3x02'){
      const m=txt.match(/(\d+)개 모았고, \S+ (\d+)개 모았어요/);if(!m)return null;
      const a=+m[1],b=+m[2],d=dig3add(a,b);if(!d)return null;
      return finishA([
        num('일의 자리부터 더해요.',d.o1+' + '+d.o2+' = □',d.s1),
        num('십의 자리끼리 더해요.',d.t1+' + '+d.t2+' = □',d.s2),
        num('백의 자리끼리 더해요.',d.h1+' + '+d.h2+' = □',d.s3)
      ],a+b);
    }
    if(sk==='3x03'){
      const m=txt.match(/(\d+) − (\d+) = \?/);if(!m)return null;
      const a=+m[1],b=+m[2],d=dig3sub(a,b);if(!d)return null;
      return finishA([
        num('일의 자리부터 빼요.',d.o1+' − '+d.o2+' = □',d.s1),
        num('십의 자리끼리 빼요.',d.t1+' − '+d.t2+' = □',d.s2),
        num('백의 자리끼리 빼요.',d.h1+' − '+d.h2+' = □',d.s3)
      ],a-b);
    }
    if(sk==='3x04'){
      const m=txt.match(/(\d+)개 가지고 있었어요\. (\d+)개를 친구에게/);if(!m)return null;
      const a=+m[1],b=+m[2],d=dig3sub(a,b);if(!d)return null;
      return finishA([
        num('일의 자리부터 빼요.',d.o1+' − '+d.o2+' = □',d.s1),
        num('십의 자리끼리 빼요.',d.t1+' − '+d.t2+' = □',d.s2),
        num('백의 자리끼리 빼요.',d.h1+' − '+d.h2+' = □',d.s3)
      ],a-b);
    }
    if(sk==='3x05'){
      const m=eTxt.match(/가 각은 (\d+)°, 나 각은 (\d+)°예요/);if(!m)return null;
      const d1=+m[1],d2=+m[2];
      if((d1>d2)!==(ansS==='가'))return null;
      if(!okChoice(ch)||ch.length!==2)return null;
      const big=Math.max(d1,d2);
      return finishC([
        num('각의 크기를 비교해요. 더 큰 각은 몇 도일까요?','더 큰 각은 □°',big),
        pick('더 크게 벌어진 각을 골라 봐요.','더 크게 벌어진 각은 □',ansS,ch)
      ],{pic:true});
    }
    if(sk==='3x06'){
      const m=txt.match(/(\d+) × (\d+) = \?/);if(!m)return null;
      const a=+m[1],b=+m[2],o=a%10,t=Math.floor(a/10)*10,p1=o*b,p2=t*b;
      if(o*b>=10||(a/10|0)*b>=10)return null;
      return finishA([
        num('낱개에 해당하는 수에 한 자리 수를 곱해요.',o+' × '+b+' = □',p1),
        num('몇십에 해당하는 수에 같은 한 자리 수를 곱해요.',t+' × '+b+' = □',p2),
        num('두 곱을 더해요.',p1+' + '+p2+' = □',p1+p2)
      ],a*b);
    }
    if(sk==='3x07'){
      const m=txt.match(/한 상자에 (\d+)개씩 들어 있는 \S+ (\d+)상자 있어요/);if(!m)return null;
      const a=+m[1],b=+m[2],o=a%10,t=Math.floor(a/10)*10,p1=o*b,p2=t*b;
      if(o*b>=10||(a/10|0)*b>=10)return null;
      return finishA([
        num('낱개에 해당하는 수에 한 자리 수를 곱해요.',o+' × '+b+' = □',p1),
        num('몇십에 해당하는 수에 같은 한 자리 수를 곱해요.',t+' × '+b+' = □',p2),
        num('두 곱을 더해요.',p1+' + '+p2+' = □',p1+p2)
      ],a*b);
    }
    if(sk==='3x08'){
      const m=txt.match(/한 상자에 (\d+)개씩 들어 있는 \S+ (\d+)상자 있어요/);if(!m)return null;
      const t=+m[1],b=+m[2];if(t%10!==0)return null;
      const k=t/10;
      return finishA([
        num(J(t,'은는')+' 10이 '+k+'개예요. '+J(k+' × '+b,'을를')+' 먼저 구해요.',k+' × '+b+' = □',k*b),
        num('뒤에 0을 붙이면 돼요.',(k*b)+' × 10 = □',k*b*10)
      ],t*b);
    }
    if(sk==='3x09'){
      const m=txt.match(/약 (\d+) cm예요\. \S+[은는] \S+보다 조금 더 (길어요|짧아요)/);if(!m)return null;
      const ref=+m[1],long=m[2]==='길어요';
      const am=ansS.match(/(\d+)/);if(!am)return null;const ans=+am[1];
      if(long?!(ans>ref&&ans-ref<=5):!(ans<ref&&ref-ans<=5))return null;
      return finishC([
        num('기준이 되는 길이는 몇 cm일까요?','기준 길이는 □ cm',ref),
        pick('기준보다 조금 더 '+(long?'길어요':'짧아요')+'. 약 몇 cm일까요?','약 □ cm',ansS,ch)
      ]);
    }
    if(sk==='3x10'){
      const m=txt.match(/약 (\d+) (km|m)예요\. .*?조금 더 (멀어요|가까워요)/);if(!m)return null;
      const ref=+m[1],unit=m[2],long=m[3]==='멀어요';
      const am=ansS.match(/(\d+)/);if(!am)return null;const ans=+am[1];
      const dl=long?ans-ref:ref-ans;
      if(unit==='km'?dl!==1:!(dl>=10&&dl<=40))return null;
      if(long?ans<=ref:ans>=ref)return null;
      return finishC([
        num('기준이 되는 거리는 몇 '+unit+'일까요?','기준 거리는 □ '+unit,ref),
        pick('기준보다 조금 더 '+(long?'멀어요':'가까워요')+'. 약 몇 '+unit+'일까요?','약 □ '+unit,ansS,ch)
      ]);
    }
    if(sk==='3x11'){
      const m=txt.match(/(\d+)초는 몇 분 몇 초일까요\?/);if(!m)return null;
      const s=+m[1],M=Math.floor(s/60),Rm=s%60;
      if(Rm===0)return null;
      if(ansS!==M+'분 '+Rm+'초')return null;
      return finishC([
        num('1분은 60초예요. 60초가 몇 번 들어갈까요?',s+' ÷ 60의 몫은 □',M),
        num('60초씩 '+M+'번이면 '+(M*60)+'초예요. 남은 초는 몇 초일까요?',s+' − '+(M*60)+' = □',Rm),
        pick('몇 분 몇 초일까요?','몇 분 몇 초일까요? □',ansS,ch)
      ]);
    }
    if(sk==='3x12'){
      const m=txt.match(/(\d+)시간 (\d+)분 동안.*?(\d+)분 더/);if(!m)return null;
      const H=+m[1],M0=+m[2],K=+m[3];
      if(M0+K<61||M0+K>115)return null;
      const H2=H+1,Rm=M0+K-60;
      if(ansS!==H2+'시간 '+Rm+'분')return null;
      return finishC([
        num('분을 먼저 더해요.',M0+' + '+K+' = □',M0+K),
        num('60분이 되면 1시간이 돼요. 60분을 빼면 남은 분은?',(M0+K)+' − 60 = □',Rm),
        pick('모두 몇 시간 몇 분일까요?','모두 □',ansS,ch)
      ]);
    }
    if(sk==='3x13'){
      const m=eTxt.match(/(\S) 그림은 똑같이 (\d+)칸으로 나누어져 있어요/);if(!m)return null;
      const letter=m[1],n=+m[2];
      if(ansS!==letter)return null;
      return finishC([
        num('그림은 몇 칸으로 나누어져 있을까요?','그림은 □칸으로 나누어져 있어요',n),
        pick('칸의 크기가 모두 같은 그림을 골라 봐요.','똑같이 나누어진 그림은 □',ansS,ch)
      ],{pic:true});
    }
    if(sk==='3x14'){
      const m=txt.match(/(\d+)명이 똑같이 나누어/);if(!m)return null;
      const n=+m[1];
      if(ansS!=='1/'+n)return null;
      return finishC([
        num('전체를 똑같이 몇 개로 나누었을까요?','똑같이 □개로 나누었어요',n),
        pick('한 명이 먹는 것은 전체의 얼마일까요?','전체의 □',ansS,ch)
      ]);
    }
    if(sk==='3x15'){
      const mc=txt.match(/(\d+)\/(\d+)[은는] 1\/(\d+)이 몇 개일까요\?/);
      if(mc){
        const n=+mc[1],d=+mc[2];
        if(+mc[3]!==d||ansN!==n)return null;
        return finishC([
          num('1/'+d+'이 몇 개 모이면 '+n+'/'+d+'일까요?','1/'+d+'이 □개 모이면 '+n+'/'+d,n),
          pick('1/'+d+'이 몇 개일까요?','1/'+d+'이 □개',ansS,ch)
        ]);
      }
      const mw=txt.match(/1\/(\d+)이 (\d+)개면 얼마일까요\?/);
      if(!mw)return null;
      const d=+mw[1],n=+mw[2];
      if(ansS!==n+'/'+d)return null;
      return finishC([
        num('1/'+d+'이 '+n+'개 모이면 분자는 몇일까요?','분자는 □',n),
        pick('1/'+d+'이 '+n+'개면 얼마일까요?','1/'+d+'이 '+n+'개면 □',ansS,ch)
      ]);
    }
    if(sk==='3x16'){
      const m=eTxt.match(/똑같이 (\d+)칸으로 나누고 1칸을 색칠/);if(!m)return null;
      const d=+m[1];
      if(ansS!=='1/'+d)return null;
      return finishC([
        num('전체를 똑같이 몇 칸으로 나누었을까요?','전체를 똑같이 □칸으로 나누었어요',d),
        pick('색칠한 1칸은 전체의 얼마일까요?','전체의 □',ansS,ch)
      ],{pic:true});
    }
    if(sk==='3x17'){
      const m=txt.match(/(\d+)\/(\d+)[와과] (\d+)\/(\d+) 중 더 큰 분수는\?/);if(!m)return null;
      const a=+m[1],d1=+m[2],b=+m[3],d2=+m[4];
      if(d1!==d2)return null;
      const big=Math.max(a,b);
      if(ansS!==big+'/'+d1)return null;
      return finishC([
        num('분모가 같으면 분자가 큰 분수가 더 커요. 분자 중 더 큰 수는?','더 큰 분자는 □',big),
        pick('더 큰 분수를 골라 봐요.','더 큰 분수는 □',ansS,ch)
      ],{pic:true});
    }
    if(sk==='3x18'){
      const m=txt.match(/(\d+)\/(\d+), (\d+)\/(\d+), (\d+)\/(\d+)[을를] 작은 것부터/);if(!m)return null;
      const fs=[[+m[1],+m[2]],[+m[3],+m[4]],[+m[5],+m[6]]];
      if(!(fs[0][1]===fs[1][1]&&fs[1][1]===fs[2][1]))return null;
      const d=fs[0][1],ns=fs.map(f=>f[0]).sort((x,y)=>x-y);
      const ans=ns.map(x=>x+'/'+d).join(', ');
      if(ansS!==ans)return null;
      return finishC([
        num('분모가 같으면 분자가 작은 분수가 더 작아요. 가장 작은 분자는?','가장 작은 분자는 □',ns[0]),
        pick('작은 것부터 차례로 나열해 봐요.','작은 것부터 □',ansS,ch)
      ]);
    }
    if(sk==='3x19'){
      const m=txt.match(/1\/(\d+), 1\/(\d+), 1\/(\d+)[을를] 작은 것부터/);if(!m)return null;
      const ds=[+m[1],+m[2],+m[3]].sort((x,y)=>y-x);
      const ans=ds.map(x=>'1/'+x).join(', ');
      if(ansS!==ans)return null;
      return finishC([
        num('단위분수는 분모가 클수록 작아요. 가장 큰 분모는?','가장 큰 분모는 □',ds[0]),
        pick('작은 것부터 차례로 나열해 봐요.','작은 것부터 □',ansS,ch)
      ]);
    }
    if(sk==='3x20'){
      if(txt==='각의 두 변이 만나는 점을 뭐라고 할까요?'){
        if(ansS!=='꼭짓점')return null;
        return finishC([
          pick('각을 그려 보고 두 변이 만나는 곳에 점을 찍어요. 그 점의 이름을 떠올려요.','각의 두 변이 만나는 점은 □',ansS,ch)
        ]);
      }
      const m1=txt.match(/^각 (.)(.)(.)의 꼭짓점은 어느 점일까요\?$/);
      if(m1){
        const a=m1[1],v=m1[2],b=m1[3];
        if(ansS!==v)return null;
        return finishC([
          pick('각을 읽을 때는 꼭짓점을 가운데에 놓고 읽어요.','각 '+a+v+b+'의 꼭짓점은 □',ansS,ch)
        ]);
      }
      const m2=txt.match(/^꼭짓점이 (.)이고 두 변이 (.)(.), (.)(.)인 각을 바르게 나타낸 것은\?$/);
      if(!m2)return null;
      const v=m2[1],a=m2[3],b=m2[5];
      if(m2[2]!==v||m2[4]!==v)return null;
      if(ansS!=='각 '+a+v+b)return null;
      return finishC([
        pick('각을 나타낼 때는 꼭짓점을 가운데에 써요.','꼭짓점이 '+v+'인 각은 □',ansS,ch)
      ]);
    }
    if(sk==='3x21'){
      const m0=txt.match(/^곱셈구구를 이용해 (\d+) ÷ (\d+)의 몫을 구하면 몇일까요\?$/);
      const m1=txt.match(/^(\d+) × □ = (\d+)에서 □는\?$/);
      let N,d;
      if(m0){N=+m0[1];d=+m0[2];}
      else if(m1){d=+m1[1];N=+m1[2];}
      else return null;
      if(d<2||d>9||N%d!==0)return null;
      const q0=N/d;
      if(q0<2||q0>9||ansN!==q0)return null;
      return finishA([
        num(d+'단 곱셈구구를 떠올려요. '+d+'에 몇을 곱하면 '+J(N,'이가')+' 될까요?',d+' × □ = '+N,q0),
        num('몫을 구해요.',N+' ÷ '+d+' = □',q0)
      ],q0);
    }
    if(sk==='3x22'){
      const ma=txt.match(/^(\S+) (\d+)개는 전체의 (\d+)\/(\d+)(?:이에요|예요)\. 전체 \S+[은는] 몇 개일까요\?$/);
      if(ma){
        const m=+ma[2],n=+ma[3],d=+ma[4];
        if(m%n!==0)return null;
        const k=m/n,W=d*k;
        if(ansN!==W)return null;
        return finishA([
          num('전체의 '+n+'/'+d+'이 '+m+'개예요. 1/'+d+'은 몇 개일까요?',m+' ÷ '+n+' = □',k),
          num('전체를 구해요.',d+' × '+k+' = □',W)
        ],W);
      }
      const mb=txt.match(/^전체를 똑같이 (\d+)칸으로 나눈 그림에서 (\d+)\/(\d+)만큼 색칠하면 몇 칸을 색칠할까요\?$/);
      if(!mb)return null;
      const d=+mb[1],n=+mb[2];
      if(+mb[3]!==d||ansS!==String(n))return null;
      return finishC([
        num('전체를 똑같이 몇 칸으로 나누었을까요?','전체를 똑같이 □칸으로 나누었어요',d),
        pick(n+'/'+d+'만큼 색칠하면 몇 칸일까요?','□칸을 색칠해요',ansS,ch)
      ]);
    }
    return null;
  }catch(e){return null;}
}
// ---- 몬스터디 3학년 2학기 차시 선택 — 새 스킬 28개(3y201~3y228) 단계 풀이 stepSolG3S2 ----
// 담당: 3y201~3y228 전부 (A 숫자형 + C 보기 고르기형 혼합).
//   A형(숫자 답): 3y201, 3y202, 3y203, 3y204, 3y205, 3y206, 3y207, 3y208, 3y209, 3y210, 3y211, 3y212,
//                 3y213, 3y215, 3y216, 3y222, 3y224, 3y225, 3y226, 3y227, 3y228.
//   C형(보기 답): 3y214, 3y217, 3y218, 3y219, 3y220, 3y221, 3y223.
//   A형은 finishA(steps, final=ansN), C형은 finishC(steps) — 2학년 stepSolG2S2 전례.
//   JOSAFIX 함정: 정규식은 숫자/분수 뒤 조사를 [을를]/[와과]/[은는] 클래스로 쓸 것.
//   단계 문장이 최종 답을 그대로 말해주면 안 됨 (G2 감사 전례 — S1 숫자 노출 금지).
// 연결: 이 함수 전체를 `function stepSol(q){` 바로 앞에 삽입하고,
//   stepSol() 맨 앞 디스패치에 `var r=stepSolG3S2(q); if(r) return r;` 1줄을 추가한다.
function stepSolG3S2(q){
  try{
    if(!q||wbKind(q)!=='math')return null;
    const sk=q.sk;if(!sk||sk.slice(0,3)!=='3y2')return null;
    const txt=stripTags(String(q.q||''));
    const eTxt=stripTags(String(q.e||''));
    const ansS=String(q.a);
    const ansN0=ansS.replace(/,/g,'').replace(/[^\d-]/g,'');
    const ansN=ansN0===''?NaN:+ansN0;
    const ch=(q.ch||[]).map(String);
    const PL=['일','십','백','천'];
    const uniq=a=>[...new Set(a.map(String))];
    const num=(text,eq,ans)=>({text,eq,ans:String(ans)});
    const pick=(text,eq,ans,choice)=>({text,eq,ans:String(ans),choice:choice.map(String)});
    const okChoice=c=>{const u=uniq(c);return u.length>=2&&u.length<=4&&u.includes(ansS);};
    const checkSteps=steps=>{
      if(!steps||steps.length<1||steps.length>4)return false;
      for(const s of steps){
        if(!s||typeof s.text!=='string'||!s.text)return false;
        if(!s.eq||(String(s.eq).split('□').length-1)!==1)return false;
        if(s.choice){const u=uniq(s.choice);if(u.length<2||u.length>4||!u.includes(String(s.ans)))return false;}
        else{if(!/^\d+$/.test(String(s.ans))||String(s.ans).length>9)return false;}
      }
      return true;
    };
    const finishA=(steps,final,flags)=>{
      if(!checkSteps(steps))return null;
      if(final!==ansN)return null;
      return Object.assign({steps,final},flags||{});
    };
    const finishC=(steps,flags)=>{
      if(!checkSteps(steps))return null;
      if(!okChoice(ch))return null;
      return Object.assign({steps,final:ansS},flags||{});
    };
    // (몇십몇)÷(몇) 내림 판정용: 십의 자리 t, 일의 자리 o, 나누는 수 b
    const divParts=(a,b)=>({t:Math.floor(a/10),o:a%10});

    if(sk==='3y201'){
      const m=txt.match(/(\d+) × (\d+) = \?/);if(!m)return null;
      const a=+m[1],b=+m[2],h=Math.floor(a/100),t=Math.floor(a/10)%10,o=a%10;
      if(h*b>=10||t*b>=10||o*b>=10)return null;
      const p1=o*b,p2=t*10*b,p3=h*100*b;
      return finishA([
        num('낱개에 해당하는 수에 한 자리 수를 곱해요.',o+' × '+b+' = □',p1),
        num('몇십에 해당하는 수에 같은 한 자리 수를 곱해요.',(t*10)+' × '+b+' = □',p2),
        num('몇백에 해당하는 수에 같은 한 자리 수를 곱해요.',(h*100)+' × '+b+' = □',p3),
        num('세 곱을 모두 더해요.',p1+' + '+p2+' + '+p3+' = □',p1+p2+p3)
      ],a*b);
    }
    if(sk==='3y202'){
      const m=eTxt.match(/(\d+) × (\d+) = (\d+)(?:이에요|예요)\. 빈칸은 (\S+)의 자리이고 (\d+)(?:이에요|예요)/);if(!m)return null;
      const a=+m[1],b=+m[2],p=+m[3],place=m[4],digit=+m[5];
      if(p!==a*b)return null;
      const rs=String(p),bi=rs.length-1-PL.indexOf(place);
      if(PL.indexOf(place)<0||+rs[bi]!==digit)return null;
      const h=Math.floor(a/100),t=Math.floor(a/10)%10,o=a%10;
      const p1=o*b,p2=t*10*b,p3=h*100*b;
      return finishA([
        num('낱개에 해당하는 수에 한 자리 수를 곱해요.',o+' × '+b+' = □',p1),
        num('몇십에 해당하는 수에 같은 한 자리 수를 곱해요.',(t*10)+' × '+b+' = □',p2),
        num('몇백에 해당하는 수에 같은 한 자리 수를 곱해요.',(h*100)+' × '+b+' = □',p3),
        num('빈칸은 '+place+'의 자리예요. '+p+'에서 '+place+'의 자리 숫자는?',p+'에서 '+place+'의 자리 숫자는 □',digit)
      ],digit);
    }
    if(sk==='3y203'){
      const m=txt.match(/(\d+) × (\d+) = \?/);if(!m)return null;
      const b=+m[1],t=+m[2];if(b>9||t%10!==0)return null;
      const k=t/10;
      return finishA([
        num(J(k+' × '+b,'을를')+' 먼저 구해요.',k+' × '+b+' = □',k*b),
        num('뒤에 0을 붙이면 돼요.',(k*b)+' × 10 = □',k*b*10)
      ],b*t);
    }
    if(sk==='3y204'){
      const m=txt.match(/(\d+) × (\d+) = \?/);if(!m)return null;
      const b=+m[1],a=+m[2];if(b>9||a<10||a>99)return null;
      const o=a%10,t=Math.floor(a/10)*10,p1=o*b,p2=t*b;
      return finishA([
        num('낱개에 해당하는 수에 한 자리 수를 곱해요.',o+' × '+b+' = □',p1),
        num('몇십에 해당하는 수에 같은 한 자리 수를 곱해요.',t+' × '+b+' = □',p2),
        num('두 곱을 더해요.',p1+' + '+p2+' = □',p1+p2)
      ],a*b);
    }
    if(sk==='3y205'){
      const m=txt.match(/한 봉지에 (\d+)개씩 들어 있는 \S+ (\d+)봉지 있어요/);if(!m)return null;
      const a=Math.max(+m[1],+m[2]),b=Math.min(+m[1],+m[2]);
      const o=a%10,t=Math.floor(a/10)*10,p1=o*b,p2=t*b;
      return finishA([
        num('낱개에 해당하는 수에 한 자리 수를 곱해요.',o+' × '+b+' = □',p1),
        num('몇십에 해당하는 수에 같은 한 자리 수를 곱해요.',t+' × '+b+' = □',p2),
        num('두 곱을 더해요.',p1+' + '+p2+' = □',p1+p2)
      ],a*b);
    }
    if(sk==='3y206'){
      const m=txt.match(/(\d+) × (\d+)의 곱을 어림하면/);if(!m)return null;
      const a=+m[1],b=+m[2];if(a%10===0)return null;
      const ar=Math.round(a/10)*10;
      if(ansN!==ar*b)return null;
      return finishA([
        num('곱할 수를 어림해요. '+J(a,'을를')+' 어림하면 몇십일까요?',J(a,'을를')+' 어림하면 □',ar),
        num('어림한 수끼리 곱해요.',ar+' × '+b+' = □',ar*b)
      ],ar*b);
    }
    if(sk==='3y207'){
      const m=txt.match(/(\d+) ÷ (\d+) = \?/);if(!m)return null;
      const a=+m[1],b=+m[2];if(a%10!==0)return null;
      const k=a/10;if(k%b!==0)return null;
      const q1=k/b,q0=q1*10;
      return finishA([
        num('10개씩 묶은 묶음 수를 나누는 수로 나누어요.',k+' ÷ '+b+' = □',q1),
        num('전체를 나눈 몫은 얼마일까요?',a+' ÷ '+b+' = □',q0)
      ],q0);
    }
    if(sk==='3y208'){
      const m=txt.match(/(\d+)개의 \S+ (\d+)명이 똑같이 나누어/);if(!m)return null;
      const a=+m[1],b=+m[2];if(a%10!==0)return null;
      const k=a/10;if(k%b!==0)return null;
      const q1=k/b,q0=q1*10;
      return finishA([
        num('10개씩 묶은 묶음 수를 나누는 수로 나누어요.',k+' ÷ '+b+' = □',q1),
        num('한 명이 받은 것은 몇 개일까요?',a+' ÷ '+b+' = □',q0)
      ],q0);
    }
    if(sk==='3y209'){
      const m=txt.match(/(\d+)개의 \S+ (\d+)명이 똑같이 나누어/);if(!m)return null;
      const a=+m[1],b=+m[2];if(a%10===0)return null;
      const {t,o}=divParts(a,b);if(t%b!==0||o%b!==0)return null;
      const q1=t/b,q2=o/b;
      return finishA([
        num('십의 자리부터 나누어요.',t+' ÷ '+b+' = □',q1),
        num('일의 자리도 나누어요.',o+' ÷ '+b+' = □',q2),
        num('몫을 합치면?',(q1*10)+' + '+q2+' = □',q1*10+q2)
      ],a/b);
    }
    if(sk==='3y210'){
      const m=txt.match(/(\d+) ÷ (\d+) = \?/);if(!m)return null;
      const a=+m[1],b=+m[2];if(a%10!==0)return null;
      const k=a/10;if(!((10*k)%b===0&&k%b!==0))return null;
      const q1=Math.floor(k/b),r1=k%b,q2=(r1*10)/b;
      return finishA([
        num('십의 자리 '+J(k,'을를')+' '+J(b,'이로')+' 나누면 나머지가 몇일까요?',k+' − '+b+' × '+q1+' = □',r1),
        num('나머지 '+r1+'에 0을 내려서 나누어요.',(r1*10)+' ÷ '+b+' = □',q2),
        num('몫을 합치면?',(q1*10)+' + '+q2+' = □',q1*10+q2)
      ],a/b);
    }
    if(sk==='3y211'){
      const m=txt.match(/(\d+)개의 \S+ (\d+)명이 똑같이 나누어/);if(!m)return null;
      const a=+m[1],b=+m[2];if(a%10!==0)return null;
      const k=a/10;if(!((10*k)%b===0&&k%b!==0))return null;
      const q1=Math.floor(k/b),r1=k%b,q2=(r1*10)/b;
      return finishA([
        num('십의 자리 '+J(k,'을를')+' '+J(b,'이로')+' 나누면 나머지가 몇일까요?',k+' − '+b+' × '+q1+' = □',r1),
        num('나머지 '+r1+'에 0을 내려서 나누어요.',(r1*10)+' ÷ '+b+' = □',q2),
        num('한 명이 먹는 것은 몇 개일까요?',(q1*10)+' + '+q2+' = □',q1*10+q2)
      ],a/b);
    }
    if(sk==='3y212'){
      const m=txt.match(/(\d+)개의 \S+ (\d+)명이 똑같이 나누어/);if(!m)return null;
      const a=+m[1],b=+m[2];if(a%10===0||a%b!==0)return null;
      const {t,o}=divParts(a,b);if(t%b===0)return null;
      const q1=Math.floor(t/b),r1=t%b,c2=r1*10+o,q2=c2/b;
      return finishA([
        num('십의 자리 '+J(t,'을를')+' '+J(b,'이로')+' 나누면 나머지가 몇일까요?',t+' − '+b+' × '+q1+' = □',r1),
        num('나머지 '+r1+'에 일의 자리 '+J(o,'을를')+' 내려서 몇을 나누면 될까요?',(r1*10)+' + '+o+' = □',c2),
        num(J(c2,'을를')+' '+J(b,'이로')+' 나누면?',c2+' ÷ '+b+' = □',q2),
        num('몫을 합치면?',(q1*10)+' + '+q2+' = □',q1*10+q2)
      ],a/b);
    }
    if(sk==='3y213'){
      const m=eTxt.match(/지름이 (\d+) cm이니까 반지름은 (\d+) ÷ 2 = (\d+) cm/);if(!m)return null;
      const d=+m[1],r=+m[3];
      if(ansN!==r)return null;
      return finishA([
        num('지름은 몇 cm일까요?','지름은 □ cm',d),
        num('반지름은 지름의 절반이에요.',d+' ÷ 2 = □',r)
      ],r,{pic:true});
    }
    if(sk==='3y214'){
      const m=eTxt.match(/(\S) 모양은 원 (\d+)개로만/);if(!m)return null;
      const letter=m[1],n=+m[2];
      if(ansS!==letter)return null;
      return finishC([
        num('원만으로 그린 모양은 원이 몇 개일까요?','원만으로 그린 모양의 원은 □개',n),
        pick('모두 원으로만 그린 모양을 골라 봐요.','모두 원으로만 그린 모양은 □',ansS,ch)
      ],{pic:true});
    }
    if(sk==='3y215'){
      const m=txt.match(/반지름이 (\d+) cm인 원을 (\d+)개 나란히/);if(!m)return null;
      const r=+m[1],n=+m[2];
      if(ansN!==2*r*n)return null;
      return finishA([
        num('원 하나의 지름은 몇 cm일까요?',r+' × 2 = □',2*r),
        num('원 '+n+'개를 붙이면?',(2*r)+' × '+n+' = □',2*r*n)
      ],2*r*n,{pic:true});
    }
    if(sk==='3y216'){
      const m=txt.match(/1시간의 (\d+)\/(\d+)[은는] 몇 분일까요\?/);if(!m)return null;
      const n=+m[1],d=+m[2];
      if((60*n)%d!==0||ansN!==60*n/d)return null;
      const per=60/d;
      return finishA([
        num('1시간은 몇 분일까요?','1시간은 □분',60),
        num('60분을 '+J(d,'이로')+' 나누면?','60 ÷ '+d+' = □',per),
        num(per+'에 '+J(n,'을를')+' 곱하면?',per+' × '+n+' = □',per*n)
      ],60*n/d);
    }
    if(sk==='3y217'){
      const m=eTxt.match(/가 그릇에는 (\d+) mL, 나 그릇에는 (\d+) mL/);if(!m)return null;
      const a=+m[1],b=+m[2];
      if(ansS!==(a>b?'가':'나'))return null;
      return finishC([
        pick('두 그릇의 모양과 크기를 비교해 봐요.','두 그릇의 모양과 크기는 □','같아요',['같아요','달라요']),
        pick('모양과 크기가 같으면 물의 높이가 높을수록 물이 많아요. 물의 높이를 비교해 봐요.','물이 더 많이 든 그릇은 □',ansS,ch)
      ],{pic:true});
    }
    if(sk==='3y218'){
      const m=eTxt.match(/1 L는 1000 mL예요\. 물이 (.+?)쯤 차 있으니 약 (\d+) mL/);if(!m)return null;
      const word=m[1],v=+m[2];
      const MAP={'절반':500,'4분의 1':250,'4분의 3':750};
      if(MAP[word]!==v||ansN!==v)return null;
      return finishC([
        num('1 L는 몇 mL일까요?','1 L는 □ mL',1000),
        pick('물이 얼마나 차 있는지 보고 골라 봐요.','약 □ mL',ansS,ch)
      ],{pic:true});
    }
    if(sk==='3y219'){
      const m=txt.match(/물통에 물이 (\d+) L (\d+) mL 들어 있어요\. (\d+) mL를 (더 부었어요|덜어냈어요)/);if(!m)return null;
      const L1=+m[1],m1=+m[2],m2=+m[3],plus=m[4]==='더 부었어요';
      const A=L1*1000+m1,total=plus?A+m2:A-m2;
      const fmt=v=>v>=1000?Math.floor(v/1000)+' L '+(v%1000)+' mL':v+' mL';
      if(ansS!==fmt(total))return null;
      return finishC([
        num(plus?'모두 몇 mL일까요?':'남은 물은 몇 mL일까요?',A+' '+(plus?'+':'−')+' '+m2+' = □',total),
        pick('L와 mL로 나타내 봐요.',plus?'모두 □':'남은 물은 □',ansS,ch)
      ]);
    }
    if(sk==='3y220'){
      const m=eTxt.match(/(왼쪽|오른쪽)(?: 쪽)?이 아래로 내려가/);if(!m)return null;
      if(ansS!==m[1])return null;
      return finishC([
        pick('저울에서 아래로 내려간 쪽이 더 무거워요. 아래로 내려간 쪽을 골라 봐요.','더 무거운 쪽은 □',ansS,ch)
      ],{pic:true});
    }
    if(sk==='3y221'){
      const m=txt.match(/약 (\d+) g이에요\. .*?보다 조금 더 (무거워요|가벼워요)/);if(!m)return null;
      const ref=+m[1],heavy=m[2]==='무거워요';
      const am=ansS.match(/(\d+)/);if(!am)return null;const ans=+am[1];
      const dl=heavy?ans-ref:ref-ans;
      if(!(dl>=10&&dl<=50))return null;
      return finishC([
        num('기준이 되는 무게는 몇 g일까요?','기준 무게는 □ g',ref),
        pick('기준보다 조금 더 '+(heavy?'무거워요':'가벼워요')+'. 약 몇 g일까요?','약 □ g',ansS,ch)
      ]);
    }
    if(sk==='3y222'){
      const m=eTxt.match(/바늘이 (\d+) g을 가리키고/);if(!m)return null;
      const v=+m[1];
      if(ansN!==v)return null;
      return finishC([
        num('저울의 눈금 한 칸은 몇 g일까요?','눈금 한 칸은 □ g',100),
        num('바늘은 몇 칸을 가리킬까요?','바늘은 □번째 눈금을 가리켜요',v/100)
      ],{pic:true});
    }
    if(sk==='3y223'){
      const m=txt.match(/상자에 사과가 (\d+) kg (\d+) g 들어 있어요\. (\d+) g을 (더 담았어요|덜어냈어요)/);if(!m)return null;
      const K1=+m[1],g1=+m[2],g2=+m[3],plus=m[4]==='더 담았어요';
      const A=K1*1000+g1,total=plus?A+g2:A-g2;
      const fmt=v=>v>=1000?Math.floor(v/1000)+' kg '+(v%1000)+' g':v+' g';
      if(ansS!==fmt(total))return null;
      return finishC([
        num(plus?'모두 몇 g일까요?':'남은 사과는 몇 g일까요?',A+' '+(plus?'+':'−')+' '+g2+' = □',total),
        pick('kg과 g으로 나타내 봐요.',plus?'모두 □':'남은 사과는 □',ansS,ch)
      ]);
    }
    if(sk==='3y224'){
      const m=txt.match(/(\S+) (\d+)개로 나타냈고, 모두 (\d+)명이에요/);if(!m)return null;
      const em=m[1],k=+m[2],tot=+m[3];
      if(tot%k!==0||ansN!==tot/k)return null;
      const v=tot/k;
      return finishA([
        num(em+' '+k+'개가 '+tot+'명이에요. '+em+' 1개는?',tot+' ÷ '+k+' = □',v),
        num('확인해 봐요. '+em+' 2개면 몇 명일까요?',v+' × 2 = □',v*2)
      ],v,{pic:true});
    }
    if(sk==='3y225'){
      const m=txt.match(/(\S+)를 좋아하는 사람은 (\d+)명이에요\. (\S+) 1개가 (\d+)명을 나타내면/);if(!m)return null;
      const tot=+m[2],em=m[3],per=+m[4];
      if(tot%per!==0||ansN!==tot/per)return null;
      const ans=tot/per;
      return finishA([
        num(em+' 1개가 '+per+'명이에요. '+tot+'명은 '+em+' 몇 개일까요?',tot+' ÷ '+per+' = □',ans),
        num('확인해 봐요. '+em+' '+ans+'개면 몇 명일까요?',per+' × '+ans+' = □',tot)
      ],ans,{pic:true});
    }
    if(sk==='3y226'){
      const m=txt.match(/(\S+)가 (\d+)개 그려져 있어요\. (\S+) 1개가 (\d+)명을 나타내면/);if(!m)return null;
      const em=m[1],k=+m[2],em2=m[3],per=+m[4];
      if(em!==em2||ansN!==k*per)return null;
      const tot=k*per;
      return finishA([
        num(em+' 1개가 '+per+'명이에요. '+em+' '+k+'개면?',per+' × '+k+' = □',tot),
        num('확인해 봐요. '+em+' 1개는?',tot+' ÷ '+k+' = □',per)
      ],tot,{pic:true});
    }
    if(sk==='3y227'){
      const m=txt.match(/(\d+) × (\d+) = \?/);if(!m)return null;
      const a=+m[1],b=+m[2];if(a<10||a>99||b%10!==0||b<20||b>90)return null;
      const k=b/10;
      return finishA([
        num(J(a+' × '+k,'을를')+' 먼저 구해요.',a+' × '+k+' = □',a*k),
        num('뒤에 0을 붙이면 돼요.',(a*k)+' × 10 = □',a*k*10)
      ],a*b);
    }
    if(sk==='3y228'){
      const mq=txt.match(/주스 (\d+) ?L 중에서 (\d+)\/(\d+)만큼/);if(!mq)return null;
      const N=+mq[1],n=+mq[2],d=+mq[3];
      const me=eTxt.match(/(\d+)의 1\/(\d+)은 (\d+)(?:이에요|예요)/);if(!me)return null;
      if(+me[1]!==N||+me[2]!==d)return null;
      const e=+me[3];
      const ml=eTxt.match(/남은 것은 (\d+) − (\d+) = (\d+) ?L/);if(!ml)return null;
      const used=+ml[2],left=+ml[3];
      if(e*n!==used||ansN!==left)return null;
      return finishA([
        num(N+'의 1/'+d+'은 몇 L일까요?',N+' ÷ '+d+' = □',e),
        num(n+'/'+d+'만큼은 몇 L일까요?',e+' × '+n+' = □',used),
        num('남은 주스는 몇 L일까요?',N+' − '+used+' = □',left)
      ],left);
    }
    return null;
  }catch(e){return null;}
}
