// ---- 몬스터디 4학년 단계 풀이 — stepSolG4A (A형 숫자 답 19개 스킬) ----
// 담당(19개: 항상-null 15개 + 혼합 4개의 null 변형):
//   항상-null: 7w, 7y, 8v, 8w, 14g, 14j, 14u, 14w, 27b, 27g, 27o, 28a, 28h, 28p, 28r
//   혼합 null 변형만: 7e·7s(십의 자리 부분곱 5자리), 27i(답 5자리), 27v(1111×1111 패턴)
// 연결: stepSol 맨 앞에 `var r=stepSolG4A(q); if(r) return r;` 1줄 추가 (숫자 전용 가드보다 앞).
// 단계 형식 (G3와 동일):
//   숫자 단계: {text, eq, ans} — eq에 □ 하나, ans는 숫자 문자열(최대 4자리).
//   선택 단계: {text, eq, ans, choice:[...]} — eq에 □ 하나, ans는 choice 중 하나와 정확히 일치.
// 반환: {steps, final, pic?, model?, vert?} — final은 숫자 답(ansN).
// 의존: stripTags, J, hasJong, wbKind, nf (index.html 최상위 스코프에 이미 있음).
// 규칙:
//   - 해당 없으면 null 반환 (다른 스킬·적용 변형 가로채기 금지).
//   - 단계 문장의 조사는 전부 J()로 처리. 하드코딩 조사 금지. J(x,p)는 x+조사 통째 반환 — 이중 삽입 금지.
//   - 5자리 부분곱(7e·7s)은 숫자 단계 없이 힌트 문장으로만 (다음 단계의 text에 접음).
//   - 7e·7s는 자리 숫자 쪼개기 포함 총 7단계까지 허용 (기존 7e 자리 숫자 폴백 전례).
//   - pic 필수 스킬은 {pic:true, model:!!q.m} (q.pic/q.m 표시).
function stepSolG4A(q){
  try{
    if(!q||wbKind(q)!=='math')return null;
    const sk=q.sk;if(!sk)return null;
    const G4A={'7w':1,'7y':1,'8v':1,'8w':1,'14g':1,'14j':1,'14u':1,'14w':1,'27b':1,'27g':1,'27o':1,'28a':1,'28h':1,'28p':1,'28r':1,'7e':1,'7s':1,'27i':1,'27v':1};
    if(!G4A[sk])return null;
    const txt=stripTags(String(q.q||''));
    const eTxt=stripTags(String(q.e||''));
    const ansS=String(q.a);
    const ansN=+ansS.replace(/,/g,'').replace(/[^\d-]/g,'');
    if(!isFinite(ansN))return null;
    const ch=(q.ch||[]).map(String);
    const MINUS='\u2212';
    const uniq=a=>[...new Set(a.map(String))];
    const num=(text,eq,ans)=>({text,eq,ans:String(ans)});
    const pick=(text,eq,ans,choice)=>({text,eq,ans:String(ans),choice:choice.map(String)});
    const okChoice=c=>{const u=uniq(c);return u.length>=2&&u.length<=4&&u.includes(ansS);};
    const finishA=(steps,flags)=>{
      // 2026-12-07: 27g 감사 수정(§1-2)으로 자리 숫자 5개+S4까지 최대 8단계가 되어 상한을 7→8로 올림.
      if(!steps||steps.length<1||steps.length>8)return null;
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
      return Object.assign({steps,final:ansN},flags||{});
    };
    const PLACE_NAMES=['억','천만','백만','십만','만','천','백','십','일'];
    const PLACE_UNITS=[1e8,1e7,1e6,1e5,1e4,1e3,1e2,1e1,1];
    // 자리 숫자 단계: n의 각 자리 숫자를 높은 자리부터 하나씩 (stepSol digSteps와 동일)
    const digSteps=(n,intro)=>{
      const clean=intro.replace(/\s*답의 자리 숫자를 하나씩 써 봐요\.?/,'').trim()||intro;
      return [num(clean,'답은 □',n)];
    };
    const placeDigit=(n,place)=>{
      const u={'일':1,'십':10,'백':100,'천':1000,'만':10000}[place];
      if(!u)return null;
      return Math.floor(n/u)%10;
    };
    // 숫자 뒤 '이에요/예요' (받침 규칙: hasJong 기준)
    const ieyo=n=>hasJong(String(n))?'이에요':'예요';

    // 7w — 막대그래프 읽기(값): 그래프에서 값 읽기 1단계
    if(sk==='7w'){
      const em=eTxt.match(/→ (\d+)명/);
      if(!em)return null;
      const v=+em[1];
      if(v!==ansN)return null;
      const nm=txt.match(/(\S+)[을를] 좋아하는 학생은 몇 명일까요/);
      const name=nm?nm[1]:null;
      const text=name
        ? J(name,'을를')+' 좋아하는 학생은 몇 명일까요? 막대 위쪽 끝이 가리키는 눈금을 읽어요.'
        : '막대 위쪽 끝이 가리키는 눈금을 읽어요.';
      return finishA([num(text,'□명',v)],{pic:true,model:!!q.m});
    }
    // 7y — 막대그래프 계산(차·합): 두 막대 값 읽기 → 차/합
    if(sk==='7y'){
      const em=eTxt.match(/(\S+) (\d+)명, (\S+) (\d+)명\. .*?→ (\d+) ([+\u2212]) (\d+) = (\d+)\(명\)/);
      if(!em)return null;
      const n1=em[1],v1=+em[2],n2=em[3],v2=+em[4],x=+em[5],op=em[6],y=+em[7],ans=+em[8];
      if(x!==v1||y!==v2)return null;
      if(op==='+'?x+y!==ans:x-y!==ans)return null;
      if(ans!==ansN)return null;
      const plus=op==='+';
      return finishA([
        num(J(n1,'을를')+' 좋아하는 학생은 몇 명일까요? 막대 끝이 가리키는 눈금을 읽어요.',J(n1,'은는')+' □명',v1),
        num(J(n2,'을를')+' 좋아하는 학생은 몇 명일까요? 막대 끝이 가리키는 눈금을 읽어요.',J(n2,'은는')+' □명',v2),
        num(plus?'‘모두’는 합을 구하는 덧셈이에요.':'‘몇 명 더 많은지’는 차를 구하는 뺄셈이에요.',v1+' '+(plus?'+':MINUS)+' '+v2+' = □',ans)
      ],{pic:true,model:!!q.m});
    }
    // 8v — 꺾은선그래프 읽기(값): 점의 높이 읽기 1단계
    if(sk==='8v'){
      const em=eTxt.match(/→ (\d+) (℃|kg)/);
      if(!em)return null;
      const v=+em[1],unit=em[2];
      if(v!==ansN)return null;
      const lm=txt.match(/(\S+)의 (기온|몸무게)[은는] 몇/);
      const lab=lm?lm[1]:null,kind=lm?lm[2]:null;
      const text=lab&&kind
        ? lab+'에 찍힌 점의 높이를 눈금에서 읽어요. '+lab+'의 '+J(kind,'은는')+' 몇 '+unit+'일까요?'
        : '찍힌 점의 높이를 눈금에서 읽어요.';
      return finishA([num(text,'□'+unit,v)],{pic:true,model:!!q.m});
    }
    // 8w — 꺾은선그래프 해석(변화량): 두 점 값 읽기 → 차
    if(sk==='8w'){
      const em=eTxt.match(/(\S+)은 (\d+), (\S+)은 (\d+)\. 변화한 양은 두 값의 차예요\. → (\d+) \u2212 (\d+) = (\d+) (℃|kg)/);
      if(!em)return null;
      const l1=em[1],v1=+em[2],l2=em[3],v2=+em[4],hi=+em[5],lo=+em[6],ans=+em[7],unit=em[8];
      if(Math.max(v1,v2)!==hi||Math.min(v1,v2)!==lo)return null;
      if(hi-lo!==ans||ans!==ansN)return null;
      return finishA([
        num(l1+'의 값은 얼마일까요? 점의 높이를 눈금에서 읽어요.',J(l1,'은는')+' □'+unit,v1),
        num(l2+'의 값은 얼마일까요? 점의 높이를 눈금에서 읽어요.',J(l2,'은는')+' □'+unit,v2),
        num('변화한 양은 두 값의 차예요.',hi+' '+MINUS+' '+lo+' = □',ans)
      ],{pic:true,model:!!q.m});
    }
    // 14g — 각도기로 각도 읽기: 눈금 읽기 1단계 (pic 필수)
    if(sk==='14g'){
      const em=eTxt.match(/검은 변이 (왼쪽|오른쪽)에 있어서 (안쪽|바깥쪽) 눈금의 0°에서부터 읽어요\. 빨간 변이 가리키는 눈금은 (\d+)°예요/);
      if(!em)return null;
      const side=em[1],scale=em[2],phi=+em[3];
      if(phi!==ansN)return null;
      return finishA([
        num('검은 변이 '+side+'에 있으니 '+scale+' 눈금의 0°부터 읽어요. 빨간 변이 가리키는 눈금은 몇 도일까요?','□°',phi)
      ],{pic:true,model:!!q.m});
    }
    // 14j — 시계 바늘이 이루는 각: 몇 시 → 몇 칸 → ×30
    if(sk==='14j'){
      const em=eTxt.match(/(\d+)시이면 12에서 (\d+)까지 (\d+)칸 떨어져 있어서 (\d+) × 30 = (\d+)°예요/);
      if(!em)return null;
      const h=+em[1],h2=+em[2],k=+em[3],k2=+em[4],ans=+em[5];
      if(h!==h2||k!==k2||k*30!==ans||ans!==ansN)return null;
      return finishA([
        num('시계가 몇 시를 가리킬까요? 짧은바늘을 봐요.','□시',h),
        num('12에서 '+h+'까지 몇 칸 떨어져 있을까요?','□칸',k),
        num('숫자 한 칸은 30°예요.',k+' × 30 = □',ans)
      ],{pic:true,model:!!q.m});
    }
    // 14u — 한 꼭짓점에서 그은 대각선: 몇 각형 → n−3
    if(sk==='14u'){
      const em=eTxt.match(/(\S+)각형에서 한 꼭짓점에서 그을 수 있는 대각선은 (\d+) \u2212 3 = (\d+)\(개\)예요/);
      if(!em)return null;
      const kn={'오':5,'육':6,'칠':7,'팔':8}[em[1]];
      const n=+em[2],ans=+em[3];
      if(kn!==n||n<5||n>8||n-3!==ans||ans!==ansN)return null;
      return finishA([
        num('빨간 점이 있는 도형은 몇 각형일까요?','□각형',n),
        num('한 꼭짓점에서 그을 수 있는 대각선은 자기 자신과 이웃한 두 꼭짓점을 뺀 개수예요.',n+' '+MINUS+' 3 = □',ans)
      ],{pic:true,model:!!q.m});
    }
    // 14w — 밀기: 몇 칸 움직였을까: 같은 부분이 몇 칸 옮겨졌는지 세기 1단계
    if(sk==='14w'){
      const em=eTxt.match(/같은 부분\(예: 왼쪽 끝\)이 (\d+)칸 옮겨졌으니까 (왼쪽|오른쪽)으로 (\d+)칸 밀었어요/);
      if(!em)return null;
      const k1=+em[1],k2=+em[3];
      if(k1!==k2||k1!==ansN)return null;
      return finishA([
        num('가 도형의 같은 부분이 나 도형에서 몇 칸 옮겨졌는지 세어 봐요. 몇 칸 밀었을까요?','□칸',k1)
      ],{pic:true,model:!!q.m});
    }
    // 27b — □ 안에 들어갈 수 있는 숫자(큰 수): 비교 자리 숫자 → 조건에 맞는 숫자
    //   q의 부등호는 HTML 엔티티(&lt;/&gt;)로 남아 있다 (stripTags는 태그만 지움).
    if(sk==='27b'){
      const qm=txt.match(/가장 (큰|작은) 숫자는\?(\d*)□(\d*) (&lt;|&gt;|<|>) (\d+)/);
      if(!qm)return null;
      const ltWord=qm[1],pre=qm[2],post=qm[3],rel=(qm[4]==='<'||qm[4]==='&lt;')?'<':'>',B=qm[5];
      const p=pre.length;
      if(pre.length+1+post.length!==6||B.length!==6)return null;
      const Bd=+B[p];
      const lt=rel==='<';
      if((ltWord==='큰')!==lt)return null;
      const ans=lt?Bd-1:Bd+1;
      if(ans!==ansN||ans<0||ans>9)return null;
      const em=eTxt.match(/□가 있는 (\S+)의 자리만 비교해요\. (\d+)의 \1의 자리 숫자는 (\d+)이니까 □는 (\d+)보다 (작아야|커야) 해요\. 가장 (큰|작은) 숫자는 (\d+)\./);
      if(!em)return null;
      const place=em[1];
      if(em[2]!==B||+em[3]!==Bd||+em[4]!==Bd)return null;
      if((em[5]==='작아야')!==lt)return null;
      if(em[6]!==ltWord||+em[7]!==ans)return null;
      const PL6=['일','십','백','천','만','십만'];
      if(place!==PL6[5-p])return null;
      return finishA([
        num('나머지 자리의 숫자가 같으니 □가 있는 '+place+'의 자리만 비교해요.',B+'의 '+place+'의 자리 숫자는 □',Bd),
        num('□는 '+Bd+'보다 '+(lt?'작아야':'커야')+' 해요. 가장 '+ltWord+' 숫자는?','가장 '+ltWord+' 수는 □',ans)
      ]);
    }
    // 27g — 세로셈 빈칸 채우기((세 자리)×(두 자리)): 부분곱 2개 → 빈칸 자리 숫자
    //   십의 자리 부분곱이 5자리면 그 단계는 숫자 단계 없이 힌트 문장으로만.
    //   e의 '이에요/예요'는 fix()가 숫자 받침에 맞춰 바꾼다 (13,792예요 / 7,200이에요).
    if(sk==='27g'){
      const em=eTxt.match(/(\d+) × (\d+) = ([\d,]+)(?:이에요|예요)\. (\d+) × (\d+) = ([\d,]+), (\d+) × (\d+) = ([\d,]+)이니까 더하면 ([\d,]+)\. 빈칸은 (\S+)의 자리 숫자 (\d+)/);
      if(!em)return null;
      const a=+em[1],b=+em[2],r1=+em[3].replace(/,/g,''),a2=+em[4],o=+em[5],p1=+em[6].replace(/,/g,''),a3=+em[7],t=+em[8],p2=+em[9].replace(/,/g,''),r2=+em[10].replace(/,/g,''),place=em[11],digit=+em[12];
      if(a!==a2||a!==a3)return null;
      if(o!==b%10||t!==Math.floor(b/10)*10)return null;
      if(p1!==a*o||p2!==a*t)return null;
      const r=a*b;
      if(r!==r1||r!==r2)return null;
      if(placeDigit(r,place)!==digit||digit!==ansN)return null;
      const td=Math.floor(b/10);
      const steps=[num('먼저 '+J(a,'와과')+' 일의 자리 '+J(o,'을를')+' 곱해요.',a+' × '+o+' = □',p1)];
      if(p2<=9999){
        steps.push(num('다음은 십의 자리 '+J(t,'와과')+' 곱해요. 0을 잊지 마세요!',a+' × '+t+' = □',p2));
        digSteps(r,'두 곱을 더하면 답이 돼요. 답의 자리 숫자를 하나씩 써 봐요.').forEach(s=>steps.push(s));
      }else{
        steps.push(num('다음은 십의 자리 수와 곱해요.',a+' × '+td+' = □',a*td));
        digSteps(r,'0을 하나 붙이면 십의 자리 곱이 돼요. 두 곱을 더하면 답이 돼요. 답의 자리 숫자를 하나씩 써 봐요.').forEach(s=>steps.push(s));
      }
      steps.push(num('빈칸은 '+place+'의 자리 숫자예요.','빈칸은 □',digit));
      return finishA(steps,{pic:true,model:!!q.m});
    }
    // 27o — 막대그래프 눈금 한 칸의 크기: 5칸 위 숫자 → ÷5
    if(sk==='27o'){
      const em=eTxt.match(/0에서 5칸 위가 ([\d,]+)이니까 한 칸은 ([\d,]+) ÷ 5 = (\d+)명이에요/);
      if(!em)return null;
      const top=+em[1].replace(/,/g,''),top2=+em[2].replace(/,/g,''),pc=+em[3];
      if(top!==top2||top!==pc*5||pc!==ansN)return null;
      return finishA([
        num('0에서 5칸 위의 숫자는 몇일까요? 그래프의 눈금을 봐요.','0에서 5칸 위는 □명',top),
        num('눈금의 숫자 차이를 칸 수로 나눠요.',top+' ÷ 5 = □명',pc)
      ],{pic:true,model:!!q.m});
    }
    // 28a — 분수 계산 빈칸 채우기: 분자 방정식 1단계
    if(sk==='28a'){
      const em=eTxt.match(/(\d+) ([+\u2212]) □ = (\d+)이니까 □ = (\d+)/);
      if(!em)return null;
      const x=+em[1],op=em[2],y=+em[3],bb=+em[4];
      if(op==='+'?x+bb!==y:x-bb!==y)return null;
      if(bb!==ansN)return null;
      return finishA([
        num('분모가 같으면 분자끼리 '+(op==='+'?'더해요':'빼요')+'. □에 알맞은 수를 넣어 봐요.',x+' '+op+' □ = '+y,bb)
      ]);
    }
    // 28h — 소수 세로셈 빈칸 채우기: 답의 자리 숫자 하나씩 → 빈칸 숫자 확인
    //   빈칸 자리 이름은 pic(vert 표)의 □ 셀에서 찾고, 실패하면 자리 이름 없이 진행.
    //   e의 '이에요/예요'는 fix()가 숫자 받침에 맞춰 바꾼다 (0.09예요 / 2.31이에요).
    if(sk==='28h'){
      const em=eTxt.match(/([\d.]+) ([+\u2212]) ([\d.]+) = ([\d.]+)(?:이에요|예요)\. 빈칸의 숫자는 (\d+)/);
      if(!em)return null;
      const A=em[1],op=em[2],B=em[3],rs=em[4],blank=+em[5];
      const dec100=s=>{const mm=String(s).split('.');return(+mm[0]||0)*100+ +((mm[1]||'').padEnd(2,'0').slice(0,2));};
      const a100=dec100(A),b100=dec100(B),r100=dec100(rs);
      if(op==='+'?a100+b100!==r100:a100-b100!==r100)return null;
      if(blank!==ansN)return null;
      const tens=Math.floor(r100/1000),ones=Math.floor(r100/100)%10,tt=Math.floor(r100/10)%10,hh=r100%10;
      const digs=[];
      if(tens!==0)digs.push(['답의 십의 자리 숫자는 □',tens]);
      digs.push(['답의 일의 자리 숫자는 □',ones]);
      if(r100%100!==0){digs.push(['소수 첫째 자리 숫자는 □',tt]);if(hh!==0)digs.push(['소수 둘째 자리 숫자는 □',hh]);}
      let placeFull=null;
      try{
        const pic=String(q.pic||'');
        const rows=pic.split('<tr>');
        const last=rows[rows.length-1]||'';
        const cells=last.split('</td>');
        let bi=-1;
        for(let i=0;i<cells.length;i++){if(cells[i].indexOf('□')>=0){bi=i-1;break;}}
        const n=Math.max(A.length,B.length,rs.length);
        if(bi>=0){
          const idx=bi-(n-rs.length);
          if(idx>=0&&idx<rs.length&&rs[idx]!=='.'&&+rs[idx]===blank){
            const dot=rs.indexOf('.');
            if(idx<dot)placeFull=(dot-idx===1)?'일의 자리':(dot-idx===2)?'십의 자리':null;
            else placeFull=(idx-dot===1)?'소수 첫째 자리':(idx-dot===2)?'소수 둘째 자리':null;
          }
        }
      }catch(e){placeFull=null;}
      const steps=digs.map((dd,i)=>num(i===0?'소수점의 자리를 맞추어 같은 자리끼리 계산해요. 답의 자리 숫자를 하나씩 써 봐요.':'다음 자리 숫자를 써 봐요.',dd[0],dd[1]));
      steps.push(num(placeFull
        ? '빈칸은 '+placeFull+' 숫자예요. 빈칸에 들어갈 수는?'
        : '빈칸의 숫자는 위에서 구한 답의 자리 숫자 중 하나예요. 빈칸에 들어갈 수는?','빈칸은 □',blank));
      return finishA(steps,{pic:true,model:!!q.m});
    }
    // 28p — 꺾은선그래프 눈금 한 칸의 크기: 5칸 위 숫자 → ÷5
    if(sk==='28p'){
      const em=eTxt.match(/0에서 5칸 위가 ([\d,]+)이니까 한 칸은 ([\d,]+) ÷ 5 = (\d+) ?(℃|cm|kg)(?:이에요|예요)/);
      if(!em)return null;
      const top=+em[1].replace(/,/g,''),top2=+em[2].replace(/,/g,''),pc=+em[3],unit=' '+em[4];
      if(top!==top2||top!==pc*5||pc!==ansN)return null;
      return finishA([
        num('0에서 5칸 위의 숫자는 몇일까요? 그래프의 눈금을 봐요.','0에서 5칸 위는 □'+unit,top),
        num('눈금의 숫자 차이를 칸 수로 나눠요.',top+' ÷ 5 = □'+unit,pc)
      ],{pic:true,model:!!q.m});
    }
    // 28r — 꺾은선그래프에서 빠진 점 어림하기: 앞 점·뒤 점 → 가운데 값
    if(sk==='28r'){
      const em=eTxt.match(/앞 점은 (\d+)(℃|cm|kg), 뒤 점은 (\d+)(℃|cm|kg)이니까 가운데 값은 \((\d+) \+ (\d+)\) ÷ 2 = (\d+)(℃|cm|kg)예요/);
      if(!em)return null;
      const v1=+em[1],u1=em[2],v2=+em[3],u2=em[4],s1=+em[5],s2=+em[6],ans=+em[7],u3=em[8];
      if(u1!==u2||u1!==u3)return null;
      if(v1!==s1||v2!==s2)return null;
      if((v1+v2)%2!==0||(v1+v2)/2!==ans||ans!==ansN)return null;
      return finishA([
        num('빠진 점 바로 앞 점의 값은 얼마일까요? 그래프에서 읽어요.','앞 점은 □'+u1,v1),
        num('빠진 점 바로 뒤 점의 값은 얼마일까요? 그래프에서 읽어요.','뒤 점은 □'+u1,v2),
        num('빠진 점은 앞뒤 점을 이은 선 위에 있어요. 가운데 값을 구해요.','('+v1+' + '+v2+') ÷ 2 = □',ans)
      ],{pic:true,model:!!q.m});
    }
    // 7e·7s — (세 자리)×(두 자리) / 이야기로 곱셈: null 변형만 (십의 자리 부분곱 5자리)
    //   적용 변형(o===0 또는 부분곱 ≤4자리)은 기존 mul2x2x가 처리하므로 null 반환.
    //   5자리 부분곱은 숫자 단계 없이 힌트 문장으로만 (자리 숫자 단계의 text에 접음).
    //   총 단계: 부분곱 1개 + 자리 숫자 5개 = 6단계 (상한 7단계 이내).
    if(sk==='7e'||sk==='7s'){
      const m=sk==='7e'
        ? txt.match(/(\d+) × (\d+) = \?/)
        : txt.match(/한 (?:상자|봉지|바구니)에 (\d+)개씩 (\d+)(?:상자|봉지|바구니)가 있어요/);
      if(!m)return null;
      const a=+m[1],b=+m[2];
      const o=b%10,t=Math.floor(b/10)*10,p1=a*o,p2=a*t,p=a*b;
      if(o===0||p2<=9999)return null;
      if(p!==ansN||p1>9999)return null;
      const td=Math.floor(b/10);
      const intro='0을 하나 붙이면 십의 자리 곱이 돼요. 두 곱을 더하면 답이 돼요. 답의 자리 숫자를 하나씩 써 봐요.';
      const steps=[num('먼저 '+J(a,'와과')+' 일의 자리 '+J(o,'을를')+' 곱해요.',a+' × '+o+' = □',p1),
        num('다음은 십의 자리 수와 곱해요.',a+' × '+td+' = □',a*td)]
        .concat(digSteps(p,intro));
      return finishA(steps,{vert:{kind:'mul',a,b,op:'×',parts:[p1,p2],final:p}});
    }
    // 27i — 곱셈 어림하기: 답 5자리 변형만 (마지막 단계를 선택 단계로 전환)
    //   4자리 이하 변형은 기존 stepSol이 처리하므로 null 반환.
    if(sk==='27i'){
      const m=eTxt.match(/(\d+) ≈ ([\d,]+), (\d+) ≈ (\d+)이니까 ([\d,]+) × (\d+) = ([\d,]+)/);
      if(!m)return null;
      const a=+m[1],ra=+m[2].replace(/,/g,''),b=+m[3],rb=+m[4],ra2=+m[5].replace(/,/g,''),rb2=+m[6],ans=+m[7].replace(/,/g,'');
      if(ra!==ra2||rb!==rb2||ra*rb!==ans)return null;
      if(ans<10000)return null;
      if(ans!==ansN||!okChoice(ch))return null;
      return finishA([
        num(J(a,'을를')+' 백 단위로 어림하면 얼마일까요?','백 단위로 어림하면 □',ra),
        num(J(b,'을를')+' 십 단위로 어림하면 얼마일까요?','십 단위로 어림하면 □',rb),
        pick('어림한 수끼리 곱해요. '+nf(ra)+' × '+J(rb,'은는')+' 약 얼마일까요?',nf(ra)+' × '+J(rb,'은는')+' 약 □',ansS,ch)
      ]);
    }
    // 27v — 계산식의 배열에서 규칙 찾기: 1111×1111 패턴만 (힌트 + 선택 1단계)
    //   나머지 패턴은 기존 stepSol이 처리하므로 null 반환.
    if(sk==='27v'){
      if(txt.indexOf('1111 × 1111')<0)return null;
      if(ansN!==1234321||!okChoice(ch))return null;
      return finishA([
        pick('1이 하나씩 늘면 1, 2, 3, 4를 올라갔다 내려와요. 1111 × 1111은 얼마일까요?','1111 × 1111 = □',ansS,ch)
      ]);
    }
    return null;
  }catch(e){return null;}
}


// ---- 몬스터디 4학년 단계 풀이 — stepSolG4B (B형: 식 고르기·틀린 계산, 27h·28c·28d·28i) ----
// 연결: stepSol 맨 앞에 `var r=stepSolG4B(q); if(r) return r;` 1줄 추가
//   (숫자 전용 가드보다 앞, stepSolG3 디스패치보다 앞).
// 단계 형식 (G1C/G2C/G3와 동일):
//   숫자 단계: {text, eq, ans} — eq에 □ 하나, ans는 숫자 문자열(최대 4자리). 기존 키패드 그대로.
//   선택 단계: {text, eq, ans, choice:[...]} — eq에 □ 하나, ans는 choice 중 하나와 정확히 일치.
// 반환: {steps, final} — 27h는 바른 값(숫자: 몫 또는 곱), 28c는 바른 분수 문자열("5/6"),
//   28d는 q.a(골라야 할 식), 28i는 바른 소수 문자열("2.24").
//   final은 런타임에서 showStepSol이 쓰지 않지만(steps/model/pic/vert만 사용),
//   G3 관례대로 바른 값을 넣어둔다.
// 의존: stripTags, J, hasJong, wbKind (최상위 스코프에 이미 있음).
// 규칙:
//   - 키패드 4자리 제한은 숫자 단계에만 적용(선택 단계는 버튼이라 해당 없음).
//   - 단계 수 1~4개. 27h 곱셈 바른 값이 5자리면 부분곱 단계 + 선택 단계로 푼다.
//   - 단계 문장의 조사는 전부 J()로 처리. 하드코딩 조사 금지.
//     J(x,p)는 x+조사 통째 반환 — 이중 삽입 금지 ("1818을" 같은 버그 주의).
//     이에요/예요·이니까/니까는 J()에 없는 쌍이라 아래 ieyo()/nikka()로 처리한다
//     (분수는 분자, 소수는 마지막 자리 숫자로 받침 판단 — J()와 같은 기준).
//   - 해당 없으면 null 반환 (다른 스킬 가로채기 금지).
//   - 배틀 fast 모드·오답 재출현 큐는 건드리지 않는다(호출부는 기존 stepSol 호출 그대로).
// 설계 근거: 3학년 21b 확정 설계(틀린 식 하나를 직접 계산하고 계산 결과와 식의 결과가
//   다르다는 걸 비교) + 22h(나눗셈 틀림 유형별 분기) + 22j(힌트+식 고르기 1단계) 재사용.
//   28d는 §5-⑥ 얇은 단계(힌트+선택 1단계) — 숫자 선행 단계는 어느 보기를 계산할지 새어
//   나가고(27n 전례) 분모가 보기마다 달라 고정된 숫자 단계도 만들 수 없어 억지로 지어내지 않는다.
function stepSolG4B(q){
  try{
    if(!q||wbKind(q)!=='math')return null;
    const sk=q.sk;if(!sk)return null;
    const G4B={'27h':1,'28c':1,'28d':1,'28i':1};
    if(!G4B[sk])return null;
    const txt=stripTags(String(q.q||''));
    const ansS=String(q.a);
    const ch=(q.ch||[]).map(String);
    const MINUS='−',TIMES='×',DIV='÷';
    const nf=n=>Number(n).toLocaleString('ko-KR');
    const uniq=a=>[...new Set(a.map(String))];
    const num=(text,eq,ans)=>({text,eq,ans:String(ans)});
    const pick=(text,eq,ans,choice)=>({text,eq,ans:String(ans),choice:choice.map(String)});
    const okChoice=c=>{const u=uniq(c);return u.length>=2&&u.length<=4&&u.includes(ansS);};
    // 받침 판단용 마지막 읽는 숫자: 분수는 분자, 그 외는 문자열 끝의 숫자.
    const readLast=x=>{const t=String(x);const fm=t.match(/(\d+)\/\d+$/);if(fm)return fm[1].slice(-1);const m=t.match(/(\d)(?!.*\d)/);return m?m[1]:t.slice(-1);};
    const ieyo=x=>hasJong(readLast(x))?'이에요':'예요';
    const raseo=x=>hasJong(readLast(x))?'이라서':'라서';
    const rago=x=>hasJong(readLast(x))?'이라고':'라고';
    const finish=(steps,final,flags)=>{
      if(!steps||steps.length<1||steps.length>4)return null;
      if(!(typeof final==='number'&&isFinite(final))&&!(typeof final==='string'&&final))return null;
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
      return Object.assign({steps,final},flags||{});
    };
    // "a × b = w" (쉼표 포함 가능)
    const parseMul=s=>{const m=String(s).replace(/,/g,'').match(/^(\d+)\s*×\s*(\d+)\s*=\s*(\d+)$/);return m?{a:+m[1],b:+m[2],w:+m[3]}:null;};
    // "N ÷ k = q … r" (r 없으면 null)
    const parseDiv=s=>{const m=String(s).match(/^(\d+)\s*÷\s*(\d+)\s*=\s*(\d+)(?:\s*…\s*(\d+))?$/);if(!m)return null;return{N:+m[1],k:+m[2],q:+m[3],r:m[4]===undefined?null:+m[4]};};
    // "a/d + b/d = n/dd" / "a/d − b/d = n/dd" (피연산자 분모 d·d2, 적힌 값 n/dd)
    const parseFracEq=s=>{const m=String(s).match(/^(\d+)\/(\d+)\s*([+\u2212])\s*(\d+)\/(\d+)\s*=\s*(\d+)\/(\d+)$/);if(!m)return null;return{a:+m[1],d:+m[2],op:m[3],b:+m[4],d2:+m[5],n:+m[6],dd:+m[7]};};
    // 소수 문자열 → 0.01 단위 정수 ("4.96"→496, "2.3"→230)
    const dec100=str=>{const m=String(str).split('.');const w=+m[0]||0;const f=(m[1]||'').padEnd(2,'0').slice(0,2);return w*100+ +f;};
    // "A + B = W" / "A − B = W" (소수 둘째 자리까지)
    const parseDecEq=s=>{const m=String(s).match(/^(\d+\.\d{1,2})\s*([+\u2212])\s*(\d+\.\d{1,2})\s*=\s*(\d+\.\d{1,2})$/);if(!m)return null;return{A:m[1],op:m[2],B:m[3],W:m[4],a100:dec100(m[1]),b100:dec100(m[3]),w100:dec100(m[4])};};
    // 0.01 단위 정수의 자리 숫자들 (8e·8f의 decDigits와 동일; 답이 10 미만이라 십의 자리는 없음)
    const decDigits=v=>{
      const ones=Math.floor(v/100)%10,t=Math.floor(v/10)%10,h=v%10;
      const ds=[['답의 일의 자리 숫자는 □',ones]];
      if(v%100!==0){ds.push(['소수 첫째 자리 숫자는 □',t]);if(h!==0)ds.push(['소수 둘째 자리 숫자는 □',h]);}
      return ds;
    };

    // 27h — 틀린 곱셈·나눗셈 찾기: 22h(나눗셈) + 21n(곱셈) 패턴
    if(sk==='27h'){
      if(txt!=='계산이 틀린 식은 어느 것일까요?')return null;
      if(ch.length!==4||!okChoice(ch))return null;
      const ansMul=parseMul(ansS),ansDiv=parseDiv(ansS);
      if(!!ansMul===!!ansDiv)return null;
      if(ansMul){
        const ps=ch.map(parseMul);
        if(ps.some(p=>!p))return null;
        let wrong=0,wi=-1;
        for(let i=0;i<4;i++){if(ps[i].a*ps[i].b!==ps[i].w){wrong++;wi=i;}}
        if(wrong!==1||ch[wi]!==ansS)return null;
        const a=ansMul.a,b=ansMul.b,w=ansMul.w,v=a*b;
        if(v===w)return null;
        if(v<=9999){
          // 21b 패턴 그대로 (바른 값 4자리 이하)
          return finish([
            num('틀린 식 '+a+' '+TIMES+' '+b+' = '+J(nf(w),'을를')+' 직접 계산해 봐요.',a+' '+TIMES+' '+b+' = □',v),
            num('식에는 '+nf(w)+rago(nf(w))+' 적혀 있는데, 바르게 계산하면 '+nf(v)+ieyo(String(v))+'. 다르니까 이 식이 틀렸어요!',J(nf(w),'와과')+' '+nf(v)+' 중 바른 값은 □',v)
          ],v);
        }
        // 바른 값 5자리: 부분곱 단계 + 선택 단계 (키패드 4자리 제한 회피)
        const b1=b%10,bT=Math.floor(b/10);
        const p1=a*b1,p2=a*bT;
        if(p1>9999||p2>9999)return null;
        const pool=uniq([v,w,v+100,v-100,v+1000,v-1000,v+10,v-10].filter(x=>x>0&&x!==v)).slice(0,3);
        if(pool.length<3)return null;
        const chVals=[nf(v),...pool.map(nf)].sort((x,y)=>+x.replace(/,/g,'')-+y.replace(/,/g,''));
        const steps=[];
        if(b1!==0){
          steps.push(num('일의 자리 수 '+J(b1,'와과')+' 곱해 봐요.',a+' '+TIMES+' '+b1+' = □',p1));
        }
        steps.push(num('십의 자리 숫자 '+J(bT,'와과')+' 곱해 봐요. 십의 자리라서 0이 하나 더 붙어요.',a+' '+TIMES+' '+bT+' = □',p2));
        steps.push(pick(
          b1!==0
            ?('부분곱 '+J(nf(p1),'와과')+' 십의 자리 부분곱 '+J(nf(p2*10),'을를')+' 더하면 얼마일까요?')
            :('십의 자리 숫자 '+J(bT,'와과')+' 곱했어요. 십의 자리라서 0을 하나 붙이면 돼요. '+a+' '+TIMES+' '+J(b,'은는')+' 얼마일까요?'),
          a+' '+TIMES+' '+b+' = □',nf(v),chVals));
        return finish(steps,v);
      }
      // 나눗셈 (22h 패턴 그대로)
      const ps=ch.map(parseDiv);
      if(ps.some(p=>!p))return null;
      let wrong=0,wi=-1;
      for(let i=0;i<4;i++){const p=ps[i],r=p.r===null?0:p.r;if(!(p.k*p.q+r===p.N&&r<p.k)){wrong++;wi=i;}}
      if(wrong!==1||ch[wi]!==ansS)return null;
      const N=ansDiv.N,k=ansDiv.k,qw=ansDiv.q,rw=ansDiv.r===null?0:ansDiv.r;
      if(rw>=k){
        // (가) 나머지형: 나머지 ≥ 나누는 수. 바른 몫 qw+1, 바른 나머지 rw-k.
        const qq=qw+1,r=rw-k;
        if(r<0||r>=k||k*qq+r!==N)return null;
        return finish([
          num('나머지가 나누는 수보다 크거나 같으면 틀린 나눗셈이에요. 바른 몫을 구해 봐요.',N+' '+DIV+' '+k+'의 몫은 □',qq),
          num('나머지 '+J(rw,'이가')+' 나누는 수 '+k+'보다 크거나 같아서 틀렸어요. 바른 몫을 써 봐요.','바른 몫은 □',qq)
        ],qq);
      }
      // (나) 몫형: 검산이 안 맞음. 바른 몫 qw-1.
      const qq=qw-1,chk=k*qw;
      if(qq<1||k*qq+rw!==N||chk===N)return null;
      return finish([
        num('곱셈으로 검산해 봐요.',k+' '+TIMES+' '+qw+' = □',chk),
        num(k+' '+TIMES+' '+qw+' = '+chk+raseo(String(chk))+' '+J(N,'와과')+' 맞지 않아요. 바른 몫을 써 봐요.','바른 몫은 □',qq)
      ],qq);
    }
    // 28c — 틀린 분수 계산 찾기: 21b 패턴의 분수 버전
    if(sk==='28c'){
      if(txt!=='계산이 틀린 식은 어느 것일까요?')return null;
      if(ch.length!==4||!okChoice(ch))return null;
      const pa=parseFracEq(ansS);
      if(!pa||pa.d!==pa.d2)return null;
      const ps=ch.map(parseFracEq);
      if(ps.some(p=>!p||p.d!==p.d2))return null;
      const val=p=>p.op==='+'?p.a+p.b:p.a-p.b;
      let wrong=0,wi=-1;
      for(let i=0;i<4;i++){
        const p=ps[i],s=val(p);
        if(s*p.dd!==p.n*p.d){wrong++;wi=i;}
      }
      if(wrong!==1||ch[wi]!==ansS)return null;
      const s=val(pa);
      if(s<1||s*pa.dd===pa.n*pa.d)return null;
      const vStr=s+'/'+pa.d,wStr=pa.n+'/'+pa.dd;
      return finish([
        num('틀린 식 '+pa.a+'/'+pa.d+' '+pa.op+' '+pa.b+'/'+pa.d+' = '+J(wStr,'을를')+' 직접 계산해 봐요.',pa.a+'/'+pa.d+' '+pa.op+' '+pa.b+'/'+pa.d+' = □/'+pa.d,s),
        num('식에는 '+wStr+rago(wStr)+' 적혀 있는데, 바르게 계산하면 '+vStr+ieyo(vStr)+'. 다르니까 이 식이 틀렸어요!',J(wStr,'와과')+' '+vStr+' 중 바른 값은 □/'+pa.d,s)
      ],vStr);
    }
    // 28d — 합이 1보다 큰 식 찾기: 힌트+식 고르기 1단계 (3학년 22j 전례)
    if(sk==='28d'){
      if(txt!=='계산 결과가 1보다 큰 식은 어느 것일까요?')return null;
      if(ch.length!==4||!okChoice(ch))return null;
      const ps=ch.map(c=>{const m=String(c).match(/^(\d+)\/(\d+)\s*\+\s*(\d+)\/(\d+)$/);return m?{a:+m[1],d:+m[2],b:+m[3],d2:+m[4]}:null;});
      if(ps.some(p=>!p||p.d!==p.d2))return null;
      let big=0,bi=-1;
      for(let i=0;i<4;i++){if(ps[i].a+ps[i].b>ps[i].d){big++;bi=i;}}
      if(big!==1||ch[bi]!==ansS)return null;
      return finish([
        pick('분모가 같은 분수의 덧셈은 분자끼리 더해요. 분자끼리 더한 값이 분모보다 크면 1보다 커요. 합이 1보다 큰 식을 골라 봐요.','계산 결과가 1보다 큰 식은 □',ansS,ch)
      ],ansS);
    }
    // 28i — 틀린 소수 계산 찾기: 21b 패턴의 소수 버전 (8e·8f의 0.01 단위 계산 + 자리 숫자 단계)
    if(sk==='28i'){
      if(txt!=='계산이 틀린 식은 어느 것일까요?')return null;
      if(ch.length!==4||!okChoice(ch))return null;
      const pa=parseDecEq(ansS);
      if(!pa)return null;
      const ps=ch.map(parseDecEq);
      if(ps.some(p=>!p))return null;
      let wrong=0,wi=-1;
      for(let i=0;i<4;i++){
        const p=ps[i],v=p.op==='+'?p.a100+p.b100:p.a100-p.b100;
        if(v!==p.w100){wrong++;wi=i;}
      }
      if(wrong!==1||ch[wi]!==ansS)return null;
      const v100=pa.op==='+'?pa.a100+pa.b100:pa.a100-pa.b100;
      if(v100<=0||v100===pa.w100||v100>=1000)return null;
      const vStr=(v100/100).toFixed(2),wStr=pa.W;
      const steps=[
        num('틀린 식 '+pa.A+' '+pa.op+' '+pa.B+' = '+J(wStr,'을를')+' 직접 계산해 봐요. 소수점끼리 맞추어 같은 자리끼리 '+(pa.op==='+'?'더해요.':'빼요.'),pa.a100+' '+pa.op+' '+pa.b100+' = □',v100)
      ];
      const digs=decDigits(v100);
      digs.forEach(([eq,d],i)=>{
        const last=i===digs.length-1;
        let t;
        if(last)t=(digs.length===1?'이제 답의 자리 숫자를 써 봐요. ':'마지막 자리 숫자를 써 봐요. ')+'바르게 계산한 값과 식에 적힌 값이 다르니까 이 식이 틀렸어요!';
        else t=i===0?'이제 답의 자리 숫자를 하나씩 써 봐요.':'다음 자리 숫자를 써 봐요.';
        steps.push(num(t,eq,d));
      });
      return finish(steps,vStr);
    }
    return null;
  }catch(e){return null;}
}


// ---- 4학년 단계 풀이 C1조 (C형 전반 15개: 7g·7h·7k·7v·7x·8d·8m·8q·8ab·8x·8y·8z·14h·14i·14l) ----
// 기준: town18-test-C1 index.html (blob SHA b54bdde8, town-mode.js 미변경). 업로드 없음 — 테스트본 전용.
// 설계: 1학년 C유형(stepSolG1C)의 {choice:[...]} 선택 단계 형식 재사용. 숫자 선행 단계가
//   가능한 스킬(7h·7v·7x·8d·8m·8x·8z)은 숫자 단계 1~3개 + 선택 단계, 정의·상식 확인형
//   (7g·7k·8ab·8q·8y·14h·14l)은 힌트+선택 1단계, 14i는 각도 어림 2개 + 선택 단계.
//   pic 필수 스킬(7x·8x·14h·14i·14l)은 {pic:true}로 q.pic을 함께 보여준다.
//   7x는 barSVG를 직접 파싱(막대 높이→값)하고, 파싱 실패 시 G3 14e 전례대로 힌트+선택으로
//   폴백한다. 8x는 e의 최대 변화량을 숫자 단계 답으로 쓰고, lineSVG 파싱이 되면 대조한다.
// 규칙 (G1C·G3과 동일): 단계 1~4개, 각 단계 eq에 □ 정확히 하나, 숫자 단계 답은 숫자만·최대 4자리,
//   선택 단계는 choice 2~4개·ans 포함, final===String(q.a). 단계 문장의 조사는 전부 J()로 처리하고
//   (° 뒤 조사는 hasJong 기반 로컬 헬퍼 degJ/ieyo 사용 — J()는 '°' 뒤를 못 읽는다), J(x,p)는
//   x+조사 통째 반환이므로 이중 삽입 금지. 해당 없으면 null 반환 (다른 스킬 가로채기 금지).
// 연결: stepSol 맨 앞에 `var r=stepSolG4C1(q); if(r) return r;` 1줄 추가 (G3 디스패치보다 앞).
// 의존: 전역 wbKind, J, hasJong, stripTags, nf (index.html에 이미 있음).
//   koNum은 4학년 확장 블록 안 const라 전역에서 못 쓰므로 7g에서 동일 규칙을 로컬 복제한다.
function stepSolG4C1(q){
  try{
    if(!q||wbKind(q)!=='math')return null;
    const sk=q.sk;if(!sk)return null;
    const G4C1={'7g':1,'7h':1,'7k':1,'7v':1,'7x':1,'8d':1,'8m':1,'8q':1,'8ab':1,'8x':1,'8y':1,'8z':1,'14h':1,'14i':1,'14l':1};
    if(!G4C1[sk])return null;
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
    // 숫자 뒤 '이에요/예요' (hasJong 기준) — '90°예요' 같은 오류 방지
    const ieyo=x=>hasJong(String(x))?'이에요':'예요';
    // '°'가 붙은 숫자 뒤 조사 — J()는 '°' 뒤를 못 읽으므로 hasJong으로 직접 붙인다
    const degJ=(d,p)=>{const j=hasJong(String(d));return d+'°'+(p==='은는'?j?'은':'는':p==='을를'?j?'을':'를':p==='와과'?j?'과':'와':p==='이가'?j?'이':'가':'');};
    // barSVG 파싱: 축 눈금(라벨)→mx·tick·ph, 막대 높이→값, 카테고리 라벨→이름 순서. 실패 시 null.
    const parseBarSVG=picS=>{
      const s=String(picS||'');
      if(s.indexOf('<svg')<0)return null;
      const ax=[...s.matchAll(/<text x="[\d.]+" y="([\d.]+)" font-size="11"[^>]*>(\d+)<\/text>/g)].map(m=>({y:+m[1],v:+m[2]}));
      if(ax.length<2)return null;
      const mx=Math.max(...ax.map(a=>a.v));
      const y0=ax.find(a=>a.v===0),ymx=ax.find(a=>a.v===mx);
      if(!y0||!ymx)return null;
      const ph=y0.y-ymx.y;if(!(ph>0))return null;
      if(Math.abs(ymx.y-14)>0.6)return null; // 최상단 눈금이 plot 상단에 없으면 라벨 누락(many) → 실패
      const sv=[...new Set(ax.map(a=>a.v))].sort((a,b)=>a-b);
      const gaps=[];for(let i=1;i<sv.length;i++)gaps.push(sv[i]-sv[i-1]);
      const tick=Math.min(...gaps);if(!(tick>0))return null;
      const rects=[...s.matchAll(/<rect x="[\d.]+" y="([\d.]+)" width="[\d.]+" height="([\d.]+)"/g)].map(m=>({y:+m[1],h:+m[2]}));
      if(rects.length<2)return null;
      const bot=rects[0].y+rects[0].h;
      if(Math.abs(bot-(y0.y-4))>0.6)return null;
      for(const r of rects){if(Math.abs((r.y+r.h)-bot)>0.6)return null;}
      const vals=rects.map(r=>{const v=r.h*mx/ph;const rv=Math.round(v);return Math.abs(v-rv)<0.02?rv:null;});
      if(vals.some(v=>v===null))return null;
      if(vals.some(v=>v<0||v%tick!==0))return null;
      const names=[...s.matchAll(/<text[^>]*font-size="12"[^>]*font-weight="700"[^>]*>([^<]+)<\/text>/g)].map(m=>m[1]);
      if(names.length!==vals.length)return null;
      return {vals,names,tick,mx};
    };
    // lineSVG 파싱: 축 눈금→mx·tick·ph, polyline 점 높이→값, x축 라벨→구간 이름. 실패 시 null.
    const parseLineSVG=picS=>{
      const s=String(picS||'');
      if(s.indexOf('<svg')<0)return null;
      const ax=[...s.matchAll(/<text x="[\d.]+" y="([\d.]+)" font-size="11"[^>]*>(\d+)<\/text>/g)].map(m=>({y:+m[1],v:+m[2]}));
      if(ax.length<2)return null;
      const mx=Math.max(...ax.map(a=>a.v));
      const y0=ax.find(a=>a.v===0),ymx=ax.find(a=>a.v===mx);
      if(!y0||!ymx)return null;
      const ph=y0.y-ymx.y;if(!(ph>0))return null;
      if(Math.abs(ymx.y-14)>0.6)return null;
      const sv=[...new Set(ax.map(a=>a.v))].sort((a,b)=>a-b);
      const gaps=[];for(let i=1;i<sv.length;i++)gaps.push(sv[i]-sv[i-1]);
      const tick=Math.min(...gaps);if(!(tick>0))return null;
      const pm=s.match(/<polyline points="([^"]+)"/);
      if(!pm)return null;
      const pts=pm[1].trim().split(/\s+/).map(p=>p.split(',').map(Number));
      if(pts.length<2||pts.some(p=>p.length!==2||!isFinite(p[0])||!isFinite(p[1])))return null;
      const yBase=y0.y-4; // T+ph (=142)
      const vals=pts.map(p=>{const v=(yBase-p[1])*mx/ph;const rv=Math.round(v);return Math.abs(v-rv)<0.02?rv:null;});
      if(vals.some(v=>v===null))return null;
      if(vals.some(v=>v<0||v%tick!==0))return null;
      const labs=[...s.matchAll(/<text[^>]*font-size="12"[^>]*font-weight="700"[^>]*>([^<]+)<\/text>/g)].map(m=>m[1]);
      if(labs.length!==vals.length)return null;
      return {vals,labs,tick,mx};
    };
    const PLACE_NAMES=['억','천만','백만','십만','만','천','백','십','일'];

    // 7g — 큰 수 읽기: 힌트(네 자리씩 끊어 읽기) + 읽기 고르기 (1단계)
    //   주의: index.html의 koNum은 4학년 확장 블록 안 const라 이 함수에서 못 쓴다 — 동일 규칙을 로컬 복제한다.
    if(sk==='7g'){
      if(txt.indexOf('다음 수를 바르게 읽은 것은?')!==0)return null;
      const nm=txt.match(/(\d[\d,]*)/);
      if(!nm)return null;
      const n=+nm[1].replace(/,/g,'');
      if(!isFinite(n)||n<1e4||String(n).length>9)return null;
      const KD=['','일','이','삼','사','오','육','칠','팔','구'];
      const g4r=x=>{let s='';for(const pair of [['천',1000],['백',100],['십',10]]){const d=Math.floor(x/pair[1])%10;if(d)s+=(d===1?'':KD[d])+pair[0];}const o=x%10;if(o)s+=KD[o];return s;};
      const koNumR=m=>{const eok=Math.floor(m/1e8),man=Math.floor(m%1e8/1e4),il=m%1e4;let s='';if(eok)s+=g4r(eok)+'억';if(man)s+=g4r(man)+'만';if(il)s+=g4r(il);return s;};
      if(koNumR(n)!==ansS.replace(/ /g,'')||!okChoice(ch)||ch.length!==4)return null;
      const em=eTxt.match(/^뒤에서부터 네 자리씩 끊어요\. (.+?) 순서로 읽어요 → (.+)$/);
      if(!em||em[2]!==ansS)return null;
      const hint='뒤에서부터 네 자리씩 끊어요. '+em[1]+' 순서로 읽어요.';
      return finish([
        pick(hint+' 바르게 읽은 것을 골라 봐요.','다음 수를 바르게 읽은 것은 □',ansS,ch)
      ],{});
    }
    // 7h — 큰 수의 크기 비교: 처음으로 달라지는 자리 숫자(숫자) → 더 큰/작은 수 고르기
    if(sk==='7h'){
      const m=txt.match(/^더 (큰|작은) 수는\?$/);
      if(!m||ch.length!==2)return null;
      const big=m[1]==='큰';
      const AB=ch.map(c=>+String(c).replace(/,/g,''));
      if(AB.some(v=>!isFinite(v)))return null;
      const sa=String(AB[0]),sb=String(AB[1]);
      if(sa.length!==sb.length||sa.length<6||sa.length>9||AB[0]===AB[1])return null;
      const win=big?Math.max(AB[0],AB[1]):Math.min(AB[0],AB[1]);
      if(nf(win)!==ansS)return null;
      const em=eTxt.match(/^자릿수가 같으면 높은 자리부터 차례로 비교해요 → (.+)$/);
      if(!em||em[1]!==nf(win))return null;
      let di=-1;for(let i=0;i<sa.length;i++){if(sa[i]!==sb[i]){di=i;break;}}
      if(di<0)return null;
      const places=PLACE_NAMES.slice(PLACE_NAMES.length-sa.length);
      const place=places[di];
      const winDig=+String(win)[di];
      return finish([
        num('두 수의 자릿수는 같아요. 높은 자리부터 비교하면 '+place+'의 자리에서 처음으로 숫자가 달라져요. 더 '+(big?'큰':'작은')+' 숫자는 얼마일까요?',place+'의 자리에서 더 '+(big?'큰':'작은')+' 숫자는 □',winDig),
        pick('처음으로 달라지는 '+place+'의 자리 숫자가 더 '+(big?'큰':'작은')+' 쪽이 더 '+(big?'큰':'작은')+' 수예요. 골라 봐요.','더 '+(big?'큰':'작은')+' 수는 □',ansS,ch)
      ],{});
    }
    // 7k — 예각·직각·둔각: 90°와 비교하는 힌트 + 이름 고르기 (1단계)
    if(sk==='7k'){
      const m=txt.match(/^(\d+)°인 각은 어떤 각일까요\?$/);
      if(!m)return null;
      const d=+m[1];
      const want=d<90?'예각':d===90?'직각':'둔각';
      if(want!==ansS||!okChoice(ch)||ch.length!==3)return null;
      if(eTxt.indexOf(' → '+ansS)<0)return null;
      return finish([
        pick('90°과 비교해 봐요. 90°보다 작으면 예각, 90°이면 직각, 90°보다 크면 둔각이에요. 골라 봐요.',d+'°인 각은 □',ansS,ch)
      ],{});
    }
    // 7v — 각으로 삼각형 분류하기: 가장 큰 각(숫자) → 이름 고르기
    if(sk==='7v'){
      const m=txt.match(/^세 각이 (\d+)°, (\d+)°, (\d+)°인 삼각형은\?$/);
      if(!m)return null;
      const angs=[+m[1],+m[2],+m[3]];
      if(angs[0]+angs[1]+angs[2]!==180)return null;
      const mx=Math.max(...angs);
      const want=mx<90?'예각삼각형':mx===90?'직각삼각형':'둔각삼각형';
      if(want!==ansS||!okChoice(ch)||ch.length!==3)return null;
      if(eTxt.indexOf('가장 큰 각이 '+mx+'°')!==0)return null;
      return finish([
        num('세 각 중에서 가장 큰 각은 몇 도일까요?','가장 큰 각은 □°',mx),
        pick('가장 큰 각이 '+mx+'°예요. 한 각이 90°이면 직각삼각형, 90°보다 크면 둔각삼각형, 모두 90°보다 작으면 예각삼각형이에요. 이 삼각형을 골라 봐요.','이 삼각형은 □',ansS,ch)
      ],{});
    }
    // 7x — 막대그래프 해석(가장 많은·적은): 가장 ○○ 항목의 값(숫자, SVG 파싱) → 항목 고르기
    //   SVG 파싱 실패 시 힌트+선택 1단계로 폴백 (G3 14e 전례).
    if(sk==='7x'){
      const m=txt.match(/^(.+?) 학생 수를 나타낸 막대그래프예요\. 학생 수가 가장 (많은|적은) 것은\?$/);
      if(!m)return null;
      const most=m[2]==='많은';
      if(!okChoice(ch)||ch.length!==4)return null;
      const em=eTxt.match(/^막대가 가장 (긴|짧은) 것을 찾아요 → (.+)$/);
      if(!em||em[2]!==ansS||(most?em[1]!=='긴':em[1]!=='짧은'))return null;
      const eqPick='학생 수가 가장 '+(most?'많은':'적은')+' 것은 □';
      const parsed=parseBarSVG(q.pic);
      let extVal=null;
      if(parsed){
        const vals=parsed.vals,names=parsed.names;
        const ext=most?Math.max(...vals):Math.min(...vals);
        const idxs=vals.map((v,i)=>v===ext?i:-1).filter(i=>i>=0);
        if(ch.every(c=>names.includes(c))&&idxs.length===1&&names[idxs[0]]===ansS)extVal=vals[idxs[0]];
      }
      if(extVal!==null){
        return finish([
          num('막대 높이를 눈금과 비교해 봐요. 학생 수가 가장 '+(most?'많은':'적은')+' 것은 몇 명일까요?','가장 '+(most?'많은':'적은')+' 것은 □명',extVal),
          pick('학생 수가 '+extVal+'명인 것을 찾아 골라 봐요.',eqPick,ansS,ch)
        ],{pic:true});
      }
      return finish([
        pick('막대가 가장 '+(most?'긴':'짧은')+' 것을 찾아 골라 봐요.',eqPick,ansS,ch)
      ],{pic:true});
    }
    // 8d — 소수 두 자리의 크기 비교: 소수 첫째 자리 숫자 2개(숫자) → (같으면 둘째 자리) → 소수 고르기
    if(sk==='8d'){
      const m=txt.match(/^더 (큰|작은) 소수는\?$/);
      if(!m||ch.length!==2)return null;
      const big=m[1]==='큰';
      const dec=c=>{const mm=String(c).match(/^(\d+)\.(\d+)$/);return mm?{w:+mm[1],ds:mm[2].split('').map(Number)}:null;};
      const d0=dec(ch[0]),d1=dec(ch[1]);
      if(!d0||!d1||d0.w!==d1.w)return null;
      const d1of=d=>d.ds[0],d2of=d=>d.ds.length>1?d.ds[1]:0;
      const v0=parseFloat(ch[0]),v1=parseFloat(ch[1]);
      const winV=big?Math.max(v0,v1):Math.min(v0,v1);
      if(Math.abs(winV-parseFloat(ansS))>1e-9)return null;
      if(eTxt.indexOf(' → '+ansS)<0)return null;
      const steps=[
        num('소수점 아래 첫째 자리부터 비교해요. 첫 번째 소수의 소수 첫째 자리 숫자는 얼마일까요?','첫 번째 소수 '+ch[0]+'의 소수 첫째 자리 숫자는 □',d1of(d0)),
        num('두 번째 소수의 소수 첫째 자리 숫자는 얼마일까요?','두 번째 소수 '+ch[1]+'의 소수 첫째 자리 숫자는 □',d1of(d1))
      ];
      if(d1of(d0)!==d1of(d1)){
        steps.push(pick('소수 첫째 자리 숫자가 더 '+(big?'큰':'작은')+' 쪽이 더 '+(big?'큰':'작은')+' 소수예요. 골라 봐요.','더 '+(big?'큰':'작은')+' 소수는 □',ansS,ch));
        return finish(steps,{});
      }
      // 첫째 자리가 같으면 둘째 자리 비교 (둘째 자리가 있는 쪽이 ca, 없는 쪽은 0)
      const ca=d0.ds.length>1?{c:ch[0],d:d0}:d1.ds.length>1?{c:ch[1],d:d1}:null;
      if(!ca)return null;
      const cb=ca.c===ch[0]?{c:ch[1],d:d1}:{c:ch[0],d:d0};
      const d2a=d2of(ca.d),d2b=d2of(cb.d);
      steps.push(num('소수 첫째 자리 숫자가 같아요. 소수 둘째 자리 숫자를 비교해요. '+ca.c+'의 소수 둘째 자리 숫자는 얼마일까요?',ca.c+'의 소수 둘째 자리 숫자는 □',d2a));
      const tail=cb.d.ds.length>1
        ?('둘째 자리 숫자는 '+J(ca.c,'이가')+' '+d2a+', '+J(cb.c,'이가')+' '+d2b+ieyo(d2b)+'.')
        :('둘째 자리 숫자는 '+J(ca.c,'이가')+' '+d2a+ieyo(d2a)+', '+J(cb.c,'이가')+' 둘째 자리 숫자가 없어서 0이에요.');
      steps.push(pick('소수 첫째 자리 숫자가 같아서 둘째 자리를 비교했어요. '+tail+' 둘째 자리 숫자가 더 '+(big?'큰':'작은')+' 쪽이 더 '+(big?'큰':'작은')+' 소수예요. 골라 봐요.','더 '+(big?'큰':'작은')+' 소수는 □',ansS,ch));
      return finish(steps,{});
    }
    // 8m — 소수 세 자리 수의 크기 비교: 처음으로 달라지는 자리 숫자 2개(숫자) → 소수 고르기
    if(sk==='8m'){
      const m=txt.match(/^(\d+\.\d{3})[와과] (\d+\.\d{3}) 중 더 (큰|작은) 수는\?$/);
      if(!m||ch.length!==2)return null;
      const v0=m[1],v1=m[2],big=m[3]==='큰';
      if(!ch.includes(v0)||!ch.includes(v1))return null;
      const f0=parseFloat(v0),f1=parseFloat(v1);
      if(f0===f1)return null;
      const winV=big?Math.max(f0,f1):Math.min(f0,f1);
      if(Math.abs(winV-parseFloat(ansS))>1e-9)return null;
      if(eTxt.indexOf(' → '+ansS)<0)return null;
      const ds0=v0.split('.')[1].split('').map(Number),ds1=v1.split('.')[1].split('').map(Number);
      let p=-1;for(let i=0;i<3;i++){if(ds0[i]!==ds1[i]){p=i;break;}}
      if(p<0)return null;
      const POS=['첫째','둘째','셋째'];
      const lead=p===0?'소수점 아래 첫째 자리부터 차례로 비교해요.':p===1?'소수 첫째 자리 숫자가 같아요. 둘째 자리 숫자를 비교해요.':'소수 첫째 자리와 둘째 자리 숫자가 같아요. 셋째 자리 숫자를 비교해요.';
      return finish([
        num(lead,v0+'의 소수 '+POS[p]+' 자리 숫자는 □',ds0[p]),
        num(v1+'의 소수 '+POS[p]+' 자리 숫자는 얼마일까요?',v1+'의 소수 '+POS[p]+' 자리 숫자는 □',ds1[p]),
        pick('소수 '+POS[p]+' 자리 숫자가 더 '+(big?'큰':'작은')+' 쪽이 더 '+(big?'큰':'작은')+' 수예요. 골라 봐요.','더 '+(big?'큰':'작은')+' 수는 □',ansS,ch)
      ],{});
    }
    // 8q — 사각형의 이름 알아보기: 정의 힌트(정답 이름 제거) + 이름 고르기 (1단계)
    if(sk==='8q'){
      const NAMES=['정사각형','직사각형','마름모','사다리꼴'];
      if(!NAMES.includes(ansS)||!okChoice(ch)||ch.length!==4)return null;
      if(!/사각형은\?$/.test(txt))return null;
      // e는 '…사각형이 정사각형이에요.' 형태 — 이름만 지우면 '사각형이 이에요.'가 되므로
      // '이 정사각형이에요' 통째를 '이에요'로 바꿔 '사각형이에요.'로 만든다.
      // 주어는 받침 있는 '사각형'이므로 '예요'형도 '이에요'로 바꾼다 ('사각형예요' 방지).
      let hint=eTxt.replace('이 '+ansS+'이에요','이에요').replace('이 '+ansS+'예요','이에요');
      if(hint===eTxt||hint.indexOf(ansS)>=0||!hint)return null;
      return finish([
        pick(hint+' 이 사각형의 이름을 골라 봐요.',txt.replace(/\?$/,'')+' □',ansS,ch)
      ],{});
    }
    // 8ab — 사각형 사이의 관계: 이유 힌트(결론을 물음으로 바꿈) + 예/아니요 고르기 (1단계)
    if(sk==='8ab'){
      const m=txt.match(/^(.+?)[은는] (.+?)[이]?라고 할 수 있나요\?$/);
      if(!m)return null;
      const X=m[1],Y=m[2];
      const TABLE={'정사각형-직사각형':'예','정사각형-마름모':'예','평행사변형-사다리꼴':'예','직사각형-마름모':'아니요','사다리꼴-평행사변형':'아니요','마름모-직사각형':'아니요','직사각형-평행사변형':'예'};
      if(!(X+'-'+Y in TABLE)||TABLE[X+'-'+Y]!==ansS)return null;
      if(ch.length!==2||!ch.includes('예')||!ch.includes('아니요'))return null; // makeQ가 ch 순서를 섞는다
      let hint=eTxt.replace('라고 할 수 있어요.','라고 할 수 있을까요?').replace('라고 할 수 없어요.','라고 할 수 있을까요?');
      if(hint===eTxt)hint=eTxt.replace(/이에요\.$/,'이라고 할 수 있을까요?');
      if(hint===eTxt||hint.indexOf('할 수 있어요')>=0||hint.indexOf('할 수 없어요')>=0||!hint)return null;
      return finish([
        pick(hint+' 예와 아니요 중에서 골라 봐요.',txt.replace('있나요?','있을까요?')+' □',ansS,ch)
      ],{});
    }
    // 8x — 꺾은선그래프 해석(가장 많이 변한 때): 가장 많이 변한 구간의 변화량(숫자, e) → 구간 고르기
    //   lineSVG 파싱이 되면 e의 최대 변화량·정답 구간과 대조하고, 어긋나면 null.
    if(sk==='8x'){
      const m=txt.match(/^(.+?)의 변화를 나타낸 꺾은선그래프예요\. (.+?)[이가] 가장 많이 변한 때는 언제일까요\?$/);
      if(!m)return null;
      const kind=m[1],kind2=m[2];
      if(kind!==kind2)return null;
      const unit=kind==='기온'?'℃':kind==='몸무게'?'kg':null;
      if(!unit||!okChoice(ch)||ch.length!==4)return null;
      const em=eTxt.match(/^선이 가장 가파른 구간을 찾아요 → (.+) \((\d+) (℃|kg) 변화\)$/);
      if(!em||em[1]!==ansS||em[3]!==unit)return null;
      const maxDiff=+em[2];
      if(!(maxDiff>0))return null;
      const parsed=parseLineSVG(q.pic);
      if(parsed){
        const vals=parsed.vals,labs=parsed.labs;
        const diffs=vals.slice(1).map((v,i)=>Math.abs(v-vals[i]));
        const mxd=Math.max(...diffs);
        const k=diffs.indexOf(mxd);
        if(mxd!==maxDiff)return null;
        if(diffs.filter(d=>d===mxd).length!==1)return null;
        if(labs[k]+'~'+labs[k+1]!==ansS)return null;
        if(!ch.every(c=>{const mm=String(c).match(/^(.+)~(.+)$/);return mm&&labs.includes(mm[1])&&labs.includes(mm[2]);}))return null;
      }
      return finish([
        num('이웃한 두 점의 높이를 비교해 봐요. 가장 많이 변한 구간은 몇 '+unit+' 변했을까요?','가장 많이 변한 구간은 □ '+unit+' 변했어요',maxDiff),
        pick('가장 많이 변한 구간은 '+maxDiff+' '+unit+' 변한 구간이에요. 그래프에서 찾아 골라 봐요.','가장 많이 변한 때는 □',ansS,ch)
      ],{pic:true});
    }
    // 8y — 평면도형 밀기·뒤집기: 규칙 힌트 + 고르기 (1단계, 패턴 4가지)
    if(sk==='8y'){
      let hint=null,eq=null;
      let m0=txt.match(/^도형을 (오른쪽|왼쪽|위쪽|아래쪽)으로 뒤집으면 서로 바뀌는 것은\?$/);
      if(m0){
        const dir=m0[1],lr=dir==='오른쪽'||dir==='왼쪽';
        const want=lr?'왼쪽과 오른쪽':'위쪽과 아래쪽';
        if(want!==ansS||eTxt.indexOf('서로 바뀌어요')<0)return null;
        hint='뒤집으면 뒤집는 방향의 양쪽이 서로 바뀌어요. '+dir+'으로 뒤집으면 어느 쪽이 서로 바뀔까요?';
        eq='도형을 '+dir+'으로 뒤집으면 서로 바뀌는 것은 □';
      }else{
        let m1=txt.match(/^도형을 (오른쪽|왼쪽|위쪽|아래쪽)으로 밀면 도형의 모양은 어떻게 될까요\?$/);
        if(m1){
          const dir=m1[1];
          if(ansS!=='모양과 크기는 그대로예요'||eTxt.indexOf('도형을 밀어도')!==0)return null;
          hint='도형을 밀면 위치만 바뀌어요. 모양과 크기는 어떻게 될까요?';
          eq='도형을 '+dir+'으로 밀면 □';
        }else if(txt==='도형을 뒤집으면 달라지는 것은?'){
          if(ansS!=='방향'||eTxt.indexOf('뒤집으면 모양과 크기는 그대로이지만 방향이 달라져요')!==0)return null;
          hint='뒤집으면 모양과 크기는 그대로예요. 달라지는 것은 무엇일까요?';
          eq='도형을 뒤집으면 달라지는 것은 □';
        }else{
          let m2=txt.match(/^도형을 (밀어도|돌려도) 변하지 않는 것은\?$/);
          if(!m2)return null;
          const act=m2[1];
          if(ansS!=='모양과 크기')return null;
          if(act==='밀어도'&&eTxt!=='밀어도 모양과 크기는 그대로예요.')return null;
          if(act==='돌려도'&&eTxt!=='돌려도 모양과 크기는 그대로예요.')return null;
          hint=act==='밀어도'?'도형을 밀면 위치가 바뀌어요. 변하지 않는 것은 무엇일까요?':'도형을 돌리면 방향이 바뀌어요. 변하지 않는 것은 무엇일까요?';
          eq='도형을 '+act+' 변하지 않는 것은 □';
        }
      }
      if(!hint||!eq||!okChoice(ch))return null;
      return finish([
        pick(hint,eq,ansS,ch)
      ],{});
    }
    // 8z — 평면도형 돌리기(방향): 90°씩 몇 번 옮길지(숫자) → 방향 고르기
    if(sk==='8z'){
      const m=txt.match(/^도형을 (시계 방향|시계 반대 방향)으로 (\d+)° 돌렸어요\. 처음에 (위쪽|오른쪽|아래쪽|왼쪽)에 있던 부분은 어느 쪽으로 갈까요\?$/);
      if(!m)return null;
      const cw=m[1]==='시계 방향',deg=+m[2],from=m[3];
      if([90,180,270].indexOf(deg)<0)return null;
      const step=deg/90;
      const ORD=['위','오른','아래','왼'];
      const NM={위:'위쪽',오른:'오른쪽',아래:'아래쪽',왼:'왼쪽'};
      const fromS=from.replace('쪽','');
      const i=ORD.indexOf(fromS);
      if(i<0)return null;
      const j=(i+(cw?step:-step)+8)%4;
      const want=NM[ORD[j]];
      if(want!==ansS||!okChoice(ch)||ch.length!==4)return null;
      const em=eTxt.match(/(\d+)번 옮기면 (위쪽|오른쪽|아래쪽|왼쪽)\./);
      if(!em||+em[1]!==step||em[2]!==ansS)return null;
      if(eTxt.indexOf((cw?'시계 방향':'시계 반대 방향')+'으로 90°씩 돌리면')!==0)return null;
      const seq=cw?'위쪽 → 오른쪽 → 아래쪽 → 왼쪽':'위쪽 → 왼쪽 → 아래쪽 → 오른쪽';
      return finish([
        num('90°씩 돌리면 한 번에 한 칸씩 옮겨 가요. '+degJ(deg,'은는')+' 90°씩 몇 번 옮기는 것일까요?',degJ(deg,'은는')+' 90°씩 □번',step),
        pick((cw?'시계 방향':'시계 반대 방향')+'으로 90°씩 돌리면 '+seq+' 순서로 옮겨 가요. '+from+'에서 시작해 '+step+'번 옮기면 어느 쪽으로 갈까요?','처음에 '+from+'에 있던 부분은 □',ansS,ch)
      ],{});
    }
    // 14h — 예각·직각·둔각 알아보기(그림): 90°와 비교하는 힌트 + 이름 고르기 (1단계, pic 필수)
    if(sk==='14h'){
      if(txt!=='빨간 호로 나타낸 각은 예각, 직각, 둔각 중 어느 것일까요?')return null;
      const E={'예각':'직각(90°)보다 작은 각이니까 예각이에요.','직각':'직각 표시(ㄴ 모양)가 있는 각이니까 직각이에요.','둔각':'직각(90°)보다 크고 180°보다 작은 각이니까 둔각이에요.'};
      if(!(ansS in E)||eTxt!==E[ansS])return null;
      if(!okChoice(ch)||ch.length!==3)return null;
      return finish([
        pick('빨간 호로 나타낸 각을 직각(90°)과 비교해 봐요. 90°보다 작으면 예각, 90°이면 직각, 90°보다 크면 둔각이에요. 골라 봐요.','빨간 호로 나타낸 각은 □',ansS,ch)
      ],{pic:true});
    }
    // 14i — 각의 크기 비교(그림): 가·나 각 어림(숫자 2개, e의 근삿값) → 더 큰/작은 각 고르기 (pic 필수)
    if(sk==='14i'){
      const m=txt.match(/^더 (큰|작은) 각은 어느 것일까요\? \(변의 길이와 관계없이 벌어진 정도를 비교해요\.\)$/);
      if(!m)return null;
      const big=m[1]==='큰';
      const em=eTxt.match(/^변의 길이가 아니라 두 변이 벌어진 정도를 비교해요\. 가는 (\d+)°, 나는 (\d+)°쯤이니까 (가는|나는) 더 (커요|작아요)\.$/);
      if(!em)return null;
      const a1=+em[1],a2=+em[2],winLab=em[3]==='가는'?'가':'나',word=em[4];
      if(a1===a2)return null;
      if((word==='커요')!==big)return null;
      const want=big?(a1>a2?'가':'나'):(a1<a2?'가':'나');
      if(want!==ansS||winLab!==ansS)return null;
      if(ch.length!==2||!ch.includes('가')||!ch.includes('나'))return null; // makeQ가 ch 순서를 섞는다
      return finish([
        num('두 각의 벌어진 정도를 어림해 봐요. 가 각은 약 몇 도일까요?','가 각은 약 □°',a1),
        num('나 각은 약 몇 도일까요?','나 각은 약 □°',a2),
        pick('벌어진 정도가 더 '+(big?'큰':'작은')+' 쪽이 더 '+(big?'커요.':'작아요.')+' 골라 봐요.','더 '+(big?'큰':'작은')+' 각은 □',ansS,ch)
      ],{pic:true});
    }
    // 14l — 변의 길이로 삼각형 분류하기(그림): 변 길이 비교 힌트 + 이름 고르기 (1단계, pic 필수)
    //   SVG의 'N cm' 라벨 3개를 파싱해 분류하고 정답·해설과 대조한다.
    if(sk==='14l'){
      if(txt!=='변의 길이가 그림과 같은 삼각형의 이름으로 알맞은 것은?')return null;
      const E={'이등변삼각형':'두 변의 길이가 같으니까 이등변삼각형이에요. (세 변이 모두 같지는 않아요.)','정삼각형':'세 변의 길이가 모두 같으니까 정삼각형이에요.','세 변의 길이가 모두 다른 삼각형':'길이가 같은 변이 없어서 세 변의 길이가 모두 다른 삼각형이에요.'};
      if(!(ansS in E)||eTxt!==E[ansS])return null;
      if(!okChoice(ch)||ch.length!==3)return null;
      const sides=[...String(q.pic||'').matchAll(/>(\d+) cm</g)].map(m=>+m[1]);
      if(sides.length!==3)return null;
      const cls=sides[0]===sides[1]&&sides[1]===sides[2]?'정삼각형':(sides[0]===sides[1]||sides[1]===sides[2]||sides[0]===sides[2])?'이등변삼각형':'세 변의 길이가 모두 다른 삼각형';
      if(cls!==ansS)return null;
      return finish([
        pick('그림의 세 변 길이를 비교해 봐요. 길이가 같은 변이 두 개면 이등변삼각형, 세 개가 모두 같으면 정삼각형, 모두 다르면 세 변의 길이가 모두 다른 삼각형이에요. 골라 봐요.','변의 길이가 그림과 같은 삼각형은 □',ansS,ch)
      ],{pic:true});
    }
    return null;
  }catch(e){return null;}
}

// 디스패치 (stepSol 맨 앞, G3 디스패치보다 앞에 1줄 추가):
//   var r=stepSolG4C1(q); if(r) return r;


// ============================================================================
// 몬스터디 4학년 단계 풀이 — C형 후반 (C2) 15개 스킬
//   대상 스킬: 14m 14o 14p 14q 14s 14t 14v 27m 27n 27r 28f 28k 28o 28q 28s
//   출처: ~/workspace/monsterdi-town18-test/work/null-g4-survey.md (§3 C형 표, §5)
//   기준: index.html SHA b54bdde8 (town18-test-C2 작업본, 포트 8056)
//
// 적용 방법 (업로드 아님 — 작업본 index.html에만 반영):
//   1) 이 함수 전체를 `function stepSol(q){` 바로 앞에 삽입한다.
//   2) stepSol() 맨 앞(try 블록 첫 줄, stepSolG3 호출보다 앞)에 디스패치 1줄 추가:
//        var r=stepSolG4C2(q); if(r) return r;
//   함수 선언은 호이스팅되지만, 디스패치 위치가 stepSolG3보다 앞이어야
//   숫자 전용 가드(최종 답이 숫자가 아니면 null)에 걸리지 않는다.
//   이 함수는 C2 15개 스킬에만 반응하고, 그 외에는 반드시 null을 반환한다
//   (다른 유형(A/B/혼합 A+C)·C1 목록 가로채기 금지).
//
// 규칙:
//   - 단계 문장의 조사는 전부 J()로 처리 (하드코딩 조사 금지).
//     J(x,p)는 x+조사 통째를 반환하므로 이중 삽입 금지.
//   - 숫자 단계 답은 4자리 이하(키패드 제한). 선택 단계는 버튼이라 제한 없음.
//   - 단계 수 1~4개. 각 단계의 eq에는 □가 정확히 1개.
//   - pic 필수 스킬은 {pic:true}를 반환해 단계 팝업에 q.pic을 함께 보여준다.
// ============================================================================
function stepSolG4C2(q){
  try{
    if(!q||wbKind(q)!=='math')return null;
    const sk=q.sk;if(!sk)return null;
    const C2={'14m':1,'14o':1,'14p':1,'14q':1,'14s':1,'14t':1,'14v':1,'27m':1,'27n':1,'27r':1,'28f':1,'28k':1,'28o':1,'28q':1,'28s':1};
    if(!C2[sk])return null;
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
    // 설명 고르기형(27m·28f·28o) 공통: 알맞은 것 / 알맞지 않은 것 변형 판별
    const wrongQ=/알맞지 않은/.test(txt);

    // 14m — 각의 크기로 삼각형 분류하기(그림)
    //   그림(SVG)의 각도 라벨 3개를 파싱해 가장 큰 각을 찾는다 (7v 전례).
    //   파싱이 실패하면 힌트+선택 1단계로 폴백 (G3 14e 전례).
    if(sk==='14m'){
      if(!okChoice(ch))return null;
      const pickStep=()=>finish([
        pick('세 각을 봐요. 한 각이 90°이면 직각, 90°보다 크면 둔각, 모두 90°보다 작으면 예각삼각형이에요.','각의 크기에 따라 분류하면 □',ansS,ch)
      ],{pic:true});
      const angs=[...String(q.pic||'').matchAll(/(\d+)°/g)].map(m=>+m[1]);
      if(angs.length!==3||angs.reduce((a,b)=>a+b,0)!==180)return pickStep();
      const mx=Math.max(...angs);
      const nm=mx===90?'직각삼각형':mx>90?'둔각삼각형':'예각삼각형';
      if(nm!==ansS)return null;
      return finish([
        num('그림의 세 각 중 가장 큰 각을 찾아요.','가장 큰 각은 □°',mx),
        pick('가장 큰 각이 90°와 같으면 직각, 90°보다 크면 둔각, 모두 90°보다 작으면 예각삼각형이에요.','각의 크기에 따라 분류하면 □',ansS,ch)
      ],{pic:true});
    }

    // 14o — 수직과 평행 알아보기(그림): 정의 확인형, 힌트+선택 1단계
    if(sk==='14o'){
      if(!okChoice(ch))return null;
      const HINT={
        '서로 수직이에요':'두 직선이 만나서 이루는 각이 직각인지 봐요. 만나는 각이 직각이면 서로 수직이에요.',
        '서로 평행해요':'두 직선을 아무리 늘여도 만나지 않는지 봐요. 만나지 않으면 서로 평행해요.',
        '수직도 평행도 아니에요':'만나는 각이 직각인지, 아무리 늘여도 만나지 않는지 봐요. 둘 다 아니면 수직도 평행도 아니에요.'
      };
      if(!HINT[ansS])return null;
      return finish([
        pick(HINT[ansS],'두 직선의 관계로 알맞은 것은 □',ansS,ch)
      ],{pic:true});
    }

    // 14p — 사각형의 이름 알아보기(그림): 표시 확인형, 힌트+선택 1단계
    if(sk==='14p'){
      if(!okChoice(ch))return null;
      return finish([
        pick('그림의 표시를 봐요. 같은 표시가 있는 변은 길이가 같고, 화살표 표시가 있는 변은 서로 평행해요.','이 사각형의 이름은 □',ansS,ch)
      ],{pic:true});
    }

    // 14q — 평행선 사이의 거리(그림): 정의 확인형, 힌트+선택 1단계
    if(sk==='14q'){
      if(!okChoice(ch))return null;
      return finish([
        pick('평행선 사이의 거리는 한 평행선에서 다른 평행선에 수직으로 그은 선분의 길이예요. 수직으로 그어진 선분을 찾아요.','두 평행선 사이의 거리를 나타내는 선분은 □',ansS,ch)
      ],{pic:true});
    }

    // 14s — 다각형 찾기(그림): 정의 확인형, 힌트+선택 1단계
    if(sk==='14s'){
      if(!okChoice(ch))return null;
      const askPoly=/다각형인 것은/.test(txt);
      if(!askPoly&&!/다각형이 아닌 것은/.test(txt))return null;
      return finish([
        pick(askPoly
          ?'다각형은 선분으로만 완전히 둘러싸인 도형이에요. 세 도형 중 선분으로만 둘러싸인 것을 찾아요.'
          :'다각형은 선분으로만 완전히 둘러싸인 도형이에요. 끊어져 있거나 굽은 선이 있는 도형을 찾아요.',
          askPoly?'다각형인 것은 □':'다각형이 아닌 것은 □',ansS,ch)
      ],{pic:true});
    }

    // 14t — 정다각형의 이름(그림): 변 개수(숫자) → 이름 고르기
    //   변 개수는 e에서 읽는다 ('변이 4개인 정다각형이니까 정사각형이에요.').
    if(sk==='14t'){
      if(!okChoice(ch))return null;
      const pickStep=()=>finish([
        pick('변의 길이가 모두 같고 각의 크기도 모두 같은 다각형이에요. 그림의 변을 세어 이름을 골라 봐요.','이름은 □',ansS,ch)
      ],{pic:true});
      const m=eTxt.match(/변이 (\d+)개/);
      if(!m)return pickStep();
      const n=+m[1];
      const NM={3:'삼',4:'사',5:'오',6:'육',7:'칠',8:'팔'};
      if(!NM[n])return pickStep();
      const nm='정'+NM[n]+'각형';
      if(nm!==ansS)return null;
      return finish([
        num('그림의 정다각형의 변을 세어 봐요.','이 정다각형의 변은 □개',n),
        pick('변이 '+n+'개인 정다각형의 이름이에요.','이름은 □',ansS,ch)
      ],{pic:true});
    }

    // 14v — 움직인 방법 알아보기(그림): 비교 확인형, 힌트+선택 1단계
    if(sk==='14v'){
      if(!okChoice(ch))return null;
      return finish([
        pick('가 도형과 나 도형을 비교해 봐요. 위쪽과 아래쪽이 바뀌었는지, 왼쪽과 오른쪽이 바뀌었는지, 거꾸로 되었는지 살펴요.','가 도형을 움직인 방법은 □',ansS,ch)
      ],{pic:true});
    }

    // 27m — 삼각형에 대한 설명 알맞은 것 고르기: 힌트+선택 1단계
    if(sk==='27m'){
      if(!okChoice(ch))return null;
      return finish([
        pick('삼각형의 세 각의 크기의 합은 180°예요. 각 설명이 맞는지 하나씩 확인해 봐요.',
          wrongQ?'삼각형에 대한 설명으로 알맞지 않은 것은 □':'삼각형에 대한 설명으로 알맞은 것은 □',ansS,ch)
      ],{});
    }

    // 27n — 삼각형의 세 각이 될 수 있는 것: 힌트+선택 1단계
    //   4개 보기 중 합이 180°인 것이 1개인지 직접 확인한다.
    //   (3개 각 합을 단계로 만들면 어느 보기를 계산할지 새어 나가므로 만들지 않는다.)
    if(sk==='27n'){
      if(!okChoice(ch))return null;
      const sums=ch.map(c=>{
        const m=c.match(/^(\d+)°,\s*(\d+)°,\s*(\d+)°$/);
        return m?(+m[1])+(+m[2])+(+m[3]):null;
      });
      if(sums.some(s=>s===null))return null;
      const okIdx=sums.map((s,i)=>s===180?i:-1).filter(i=>i>=0);
      if(okIdx.length!==1||ch[okIdx[0]]!==ansS)return null;
      return finish([
        pick('삼각형의 세 각의 크기의 합은 180°예요. 세 각을 더하면 180°가 되는 보기를 찾아요.','삼각형의 세 각의 크기가 될 수 있는 것은 □',ansS,ch)
      ],{});
    }

    // 27r — 막대그래프를 보고 알맞은 설명 찾기: 값 힌트+선택 1단계
    //   e에 항목별 값이 있다 ('피구 60명, 농구 30명, ...'). 값을 힌트로 주되
    //   가장 많은·적은 것, 차, 조사한 학생 수 중 무엇인지는 학생이 판단한다.
    if(sk==='27r'){
      if(!okChoice(ch))return null;
      const m=eTxt.match(/([가-힣]+ \d+명(?:, [가-힣]+ \d+명){3})/);
      const hint=m
        ?'막대 높이를 읽어 봐요. '+m[1]+'.'
        :'막대 높이를 읽어 각 항목의 학생 수를 확인해 봐요.';
      return finish([
        pick(hint,'그래프를 보고 알맞게 말한 것은 □',ansS,ch)
      ],{pic:true});
    }

    // 28f — 사각형에 대한 설명 알맞은 것 고르기: 힌트+선택 1단계
    if(sk==='28f'){
      if(!okChoice(ch))return null;
      return finish([
        pick('마주 보는 변과 각, 이웃한 각의 성질을 하나씩 확인해 봐요.',
          wrongQ?'사각형에 대한 설명으로 알맞지 않은 것은 □':'사각형에 대한 설명으로 알맞은 것은 □',ansS,ch)
      ],{});
    }

    // 28k — 소수 세 수의 크기 순서: 극값의 소수 첫째 자리(숫자) → 순서 고르기
    //   3학년 22p 전례. 소수점 입력이 안 되는 키패드라 첫째 자리 숫자만 묻는다.
    if(sk==='28k'){
      const m=txt.match(/^소수를 (작은|큰) 것부터 차례로 쓴 것은\?(.+)$/);
      if(!m)return null;
      const desc=m[1]==='큰';
      const vs=(m[2].match(/\d+\.\d+/g)||[]);
      if(vs.length!==3)return null;
      const nums=vs.map(Number);
      if(new Set(nums).size!==3)return null;
      const sorted=[...nums].sort((a,b)=>desc?b-a:a-b);
      const fmt=v=>String(v);
      const ansStr=sorted.map(fmt).join(', ');
      if(ansStr!==ansS||!okChoice(ch))return null;
      const extreme=fmt(sorted[0]);
      const firstDig=extreme.split('.')[1][0];
      return finish([
        num('자연수 부분이 같으면 소수 첫째 자리부터 비교해요. 가장 '+(desc?'큰':'작은')+' 소수를 찾아 봐요.',
          '가장 '+(desc?'큰':'작은')+' 소수의 소수 첫째 자리 숫자는 □',firstDig),
        pick('소수 첫째 자리, 그다음 둘째 자리 순서로 비교해 차례로 써 봐요.',
          '소수를 '+(desc?'큰':'작은')+' 것부터 차례로 쓴 것은 □',ansS,ch)
      ],{});
    }

    // 28o — 다각형에 대한 설명 알맞은 것 고르기: 힌트+선택 1단계
    if(sk==='28o'){
      if(!okChoice(ch))return null;
      return finish([
        pick('다각형은 선분으로만 둘러싸인 도형이고, 정다각형은 변의 길이와 각의 크기가 모두 같아요. 대각선은 이웃하지 않는 두 꼭짓점을 이은 선분이에요. 이 뜻과 '+(wrongQ?'맞지 않는':'맞는')+' 설명을 골라 봐요.',
          wrongQ?'다각형에 대한 설명으로 알맞지 않은 것은 □':'다각형에 대한 설명으로 알맞은 것은 □',ansS,ch)
      ],{});
    }

    // 28q — 값이 변하지 않은 때 찾기: 힌트+선택 1단계
    //   주제는 문제문에서 읽는다 ('식물의 키가', '기온이', '몸무게가').
    //   eq의 조사는 J()로 처리한다.
    if(sk==='28q'){
      if(!okChoice(ch))return null;
      const m=txt.match(/그래프예요\. (.+?)[이가] 변하지 않은 때는/);
      if(!m)return null;
      const topic=m[1];
      return finish([
        pick('선이 수평인 곳을 찾아요. 선이 수평이면 값이 변하지 않은 때예요.',
          J(topic,'이가')+' 변하지 않은 때는 □',ansS,ch)
      ],{pic:true});
    }

    // 28s — 꺾은선그래프를 보고 알맞은 설명 찾기: 값 힌트+선택 1단계
    //   e에 점별 값이 있다 ('1주 3cm, 2주 4cm, ...'). 값을 힌트로 주되
    //   가장 높은·낮은 때, 차 중 무엇인지는 학생이 판단한다.
    if(sk==='28s'){
      if(!okChoice(ch))return null;
      const m=eTxt.match(/([0-9가-힣]+ \d+ ?(?:cm|kg|℃)(?:, [0-9가-힣]+ \d+ ?(?:cm|kg|℃)){4})/);
      const hint=m
        ?'점의 높이를 읽어 볼까요? '+m[1]+'.'
        :'점의 높이를 눈금으로 읽어 각 때의 값을 확인해 봐요.';
      return finish([
        pick(hint,'그래프를 보고 알맞게 말한 것은 □',ansS,ch)
      ],{pic:true});
    }

    return null;
  }catch(e){return null;}
}


// ---- 몬스터디 4학년 단계 풀이 — stepSolG4AC (혼합 A+C 8개) ----
// 담당(혼합 A+C 8개 스킬의 null 변형만):
//   항상-null 5개: 8s, 27c, 27f, 27j, 27q
//   혼합 3개의 null 변형: 8r(마주 보는 각), 14n(밑각 묻기), 14r(각 ㄷ + 변 ㄴㄷ/ㄹㄷ)
//   — 적용 변형(이웃한 각·꼭짓각 묻기·각 ㄴ 등)은 건드리지 않고 null을 반환해 기존 stepSol이 처리하게 한다.
// 연결: stepSol 맨 앞에 `var r=stepSolG4AC(q); if(r) return r;` 1줄 추가 (숫자 전용 가드보다 앞).
//   G1C/G2C/G3와 같은 위치·같은 방식.
// 단계 형식 (G1C/G3와 동일):
//   숫자 단계: {text, eq, ans} — eq에 □ 하나, ans는 숫자 문자열(최대 4자리). 기존 키패드 그대로.
//   선택 단계: {text, eq, ans, choice:[...]} — eq에 □ 하나, ans는 choice 중 하나와 정확히 일치.
// 반환: {steps, model?, pic?, final} — final=String(q.a).
//   stepSol 말단의 숫자 전용 검증은 G4AC 결과에 적용하지 않는다. 대신 아래 finishC가 검증한다.
// 의존: stripTags, J, wbKind, nf (최상위 스코프에 이미 있음).
// 규칙:
//   - 키패드 4자리 제한은 숫자 단계에만 적용(선택 단계는 버튼이라 해당 없음).
//     27c 변형②의 답 10,000(5자리)은 마지막 단계를 선택 단계로 전환해서 받는다.
//   - 단계 문장의 조사는 전부 J()로 처리. 하드코딩 조사 금지.
//     J(x,p)는 x+조사 통째 반환 — 이중 삽입 금지.
//   - pic 필수 스킬(14n, 14r, 27q)은 {pic:true}로 q.pic을 함께 보여준다. 8s·8r은 그림이 없다.
//   - 얇은 스킬(힌트+선택 1단계: 8r·14n·14r null 변형)은 억지로 숫자 단계를 지어내지 않는다.
//   - 단계 수 상한 4개 (27q 3단계까지 허용).
function stepSolG4AC(q){
  try{
    if(!q||wbKind(q)!=='math')return null;
    const sk=q.sk;if(!sk)return null;
    const G4AC={'8s':1,'27c':1,'27f':1,'27j':1,'27q':1,'8r':1,'14n':1,'14r':1};
    if(!G4AC[sk])return null;
    const txt=stripTags(String(q.q||''));
    const eTxt=stripTags(String(q.e||''));
    const ansS=String(q.a);
    const ch=(q.ch||[]).map(String);
    const KN={3:'삼',4:'사',5:'오',6:'육',7:'칠',8:'팔',9:'구'};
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

    // 8s — 다각형의 이름과 변의 수
    if(sk==='8s'){
      // 변형① 이름 묻기: '변이 5개인 다각형의 이름은?' (C)
      let m=txt.match(/^변이 (\d+)개인 다각형의 이름은\?$/);
      if(m){
        const n=+m[1],name=KN[n]+'각형';
        if(ansS!==name||!okChoice(ch))return null;
        return finishC([
          pick('변의 개수를 읽어서 \'각형\' 앞에 붙여 봐요.','변이 '+n+'개인 다각형의 이름은 □',ansS,ch)
        ]);
      }
      // 변형② 꼭짓점 개수 묻기: '오각형의 꼭짓점은 몇 개일까요?' (A)
      m=txt.match(/^(.+)각형의 꼭짓점은 몇 개일까요\?$/);
      if(!m)return null;
      const am=ansS.match(/^(\d+)개$/);
      if(!am)return null;
      const n=+am[1];
      if(m[1]+'각형'!==KN[n]+'각형'||!okChoice(ch))return null;
      return finishC([
        num('이름을 보고 변이 몇 개인지 알아봐요.',KN[n]+'각형의 변은 □개',n),
        num('다각형은 변과 꼭짓점의 개수가 같아요.','꼭짓점도 □개',n)
      ]);
    }

    // 27c — 만·억 단위의 관계
    if(sk==='27c'){
      const U=['1만','10만','100만','1000만','1억'];
      // 변형① '#만이 10개이면?' (C) — 단위 단어 고르기
      let m=txt.match(/^(.+?)이 10개이면 얼마일까요\?$/);
      if(m){
        const unit=m[1],idx=U.indexOf(unit);
        if(idx<0||idx+1>=U.length||ansS!==U[idx+1]||!okChoice(ch))return null;
        return finishC([
          pick('같은 단위 10개를 모으면 한 단계 큰 단위가 돼요.',J(unit,'이가')+' 10개이면 □',ansS,ch)
        ]);
      }
      // 변형② '1억은 #이 몇 개인 수일까요?' (A) — 답 10,000(5자리) 포함
      //   1억의 0은 8개, base의 0은 z개 → base가 10^(8-z)개 모이면 1억.
      //   숫자 단계는 0 개수 세기(1자리)로 받고, 마지막 5자리 답은 선택 단계로 전환한다.
      m=txt.match(/^1억은 ([\d,]+)이 몇 개인 수일까요\?$/);
      if(!m)return null;
      const base=+m[1].replace(/,/g,'');
      if(![1e4,1e5,1e6,1e7].includes(base))return null;
      const n=1e8/base,zeros=String(base).length-1,k=8-zeros;
      if(!Number.isInteger(n)||n!==Math.pow(10,k))return null;
      if(ansS!==nf(n)||!okChoice(ch))return null;
      return finishC([
        num('1억은 100,000,000이에요.',J(base,'은는')+' 0이 □개',zeros),
        num('1억의 0은 8개예요.','8 − '+zeros+' = □',k),
        pick('0이 '+k+'개 더 필요해요. '+J(nf(base),'이가')+' 몇 개 모이면 1억이 될까요?','1억은 '+J(nf(base),'이가')+' □개',ansS,ch)
      ]);
    }

    // 27f — 두 각의 합은 예각·직각·둔각?
    if(sk==='27f'){
      const m=txt.match(/^(\d+)°와 (\d+)°를 이어 붙여 하나의 각을 만들었어요\. 만들어진 각은 어떤 각일까요\?$/);
      if(!m)return null;
      const a=+m[1],b=+m[2],s=a+b;
      if(s>=180)return null;
      const kind=s<90?'예각':s===90?'직각':'둔각';
      if(ansS!==kind||!okChoice(ch))return null;
      const hint=s<90?s+'°는 90°보다 작아요.':s===90?'두 각을 더하면 딱 90°예요.':s+'°는 90°보다 크고 180°보다 작아요.';
      return finishC([
        num('두 각을 이어 붙이면 크기를 더해요.',a+'° + '+b+'° = □',s),
        pick(hint+' 어떤 각일까요?','만들어진 각은 □',ansS,ch)
      ]);
    }

    // 27j — 몫이 몇 자리 수일까?(두 자리로 나누기)
    if(sk==='27j'){
      const m=txt.match(/^(\d+) ÷ (\d+)의 몫은 몇 자리 수일까요\?$/);
      if(!m)return null;
      const N=+m[1],d=+m[2],d10=d*10,quo=Math.floor(N/d);
      if(String(quo).length>2)return null;
      const kind=String(quo).length===1?'한 자리 수':'두 자리 수';
      if(ansS!==kind||!okChoice(ch))return null;
      if((N>=d10)!==(kind==='두 자리 수'))return null;
      const hint=N<d10?J(N,'이가')+' '+d10+'보다 작으니까 몫은 10보다 작아요.':J(N,'이가')+' '+d10+'보다 크거나 같으니까 몫은 10보다 크거나 같아요.';
      return finishC([
        num('나누는 수에 10을 곱해 봐요.',d+' × 10 = □',d10),
        pick(hint+' 몫은 몇 자리 수일까요?',N+' ÷ '+d+'의 몫은 □',ansS,ch)
      ]);
    }

    // 27q — 막대그래프에서 몇 배인 항목 찾기 (pic 필수, e에 가장 적은 항목 값 있음)
    if(sk==='27q'){
      const mq=txt.match(/의 (\d)배인 학생이 좋아하는 것은\?$/);
      const multQ=mq?+mq[1]:null;
      const me=eTxt.match(/가장 적은 (.+?)(?:은|는) (\d+)명이에요\. (\d+) × (\d+) = (\d+)\(명\)이니까 (.+)\./);
      if(me){
        const small=me[1],v1=+me[2],v1b=+me[3],mult=+me[4],v2=+me[5],ansName=me[6];
        if(multQ!==null&&multQ!==mult)return null;
        if(v1!==v1b||v2!==v1*mult||ansName!==ansS||!okChoice(ch))return null;
        return finishC([
          num('그래프에서 가장 적은 항목을 찾아 봐요.','가장 적은 '+J(small,'은는')+' □명',v1),
          num(v1+'명의 '+mult+'배를 구해 봐요.',v1+' × '+mult+' = □',v2),
          pick(v2+'명인 항목을 그래프에서 찾아 봐요.',mult+'배인 학생이 좋아하는 것은 □',ansS,ch)
        ],{pic:true});
      }
      // e 파싱 실패 시 G3 14e 전례대로 힌트+선택으로 폴백 (그림은 보여준다)
      if(multQ===null||!okChoice(ch))return null;
      return finishC([
        pick('가장 적은 항목의 '+multQ+'배인 항목을 그래프에서 찾아 봐요.',multQ+'배인 학생이 좋아하는 것은 □',ansS,ch)
      ],{pic:true});
    }

    // 8r — 평행사변형·마름모의 각과 둘레: null 변형 '마주 보는 각'만.
    //   이웃한 각·둘레 변형은 기존 stepSol이 처리하므로 null을 반환한다.
    if(sk==='8r'){
      const m=txt.match(/^평행사변형에서 한 각이 (\d+)°일 때 마주 보는 각은 몇 도일까요\?$/);
      if(!m)return null;
      const a=+m[1];
      if(ansS!==a+'°'||!okChoice(ch))return null;
      const em=eTxt.match(/마주 보는 각의 크기는 같아요 → (\d+)°/);
      if(!em||+em[1]!==a)return null;
      return finishC([
        pick('평행사변형에서 마주 보는 각의 크기는 같아요.','마주 보는 각은 □',ansS,ch)
      ]);
    }

    // 14n — 이등변삼각형의 각(그림): null 변형 '밑각 묻기'만.
    //   꼭짓각 묻기 변형은 e가 달라서 매치되지 않고 기존 stepSol이 처리한다. pic 필수.
    if(sk==='14n'){
      if(!txt.match(/^길이가 같은 두 변에 같은 표시를 했어요\. \? 안에 알맞은 각도는 몇 도일까요\?$/))return null;
      const m=eTxt.match(/두 밑각의 크기가 같으니까 \?는 (\d+)°예요/);
      if(!m)return null;
      const b=+m[1];
      if(ansS!==b+'°'||!okChoice(ch))return null;
      return finishC([
        pick('이등변삼각형은 두 밑각의 크기가 같아요.','? 안에 알맞은 각도는 □',ansS,ch)
      ],{pic:true});
    }

    // 14r — 평행사변형의 각과 변(그림): null 변형 '각 ㄷ' + '변 ㄴㄷ/ㄹㄷ'만.
    //   각 ㄴ(이웃한 각) 변형은 기존 stepSol이 처리하므로 null을 반환한다. pic 필수.
    if(sk==='14r'){
      // 각 ㄷ(마주 보는 각)
      let m=txt.match(/^평행사변형 ㄱㄴㄷㄹ에서 각 ㄱ이 (\d+)°일 때, 각 ㄷ은 몇 도일까요\?$/);
      if(m){
        const a=+m[1];
        if(ansS!==a+'°'||!okChoice(ch))return null;
        const em=eTxt.match(/마주 보는 두 각의 크기는 같아요\. 각 ㄷ = (\d+)°/);
        if(!em||+em[1]!==a)return null;
        return finishC([
          pick('평행사변형에서 마주 보는 두 각의 크기는 같아요.','각 ㄷ은 □',ansS,ch)
        ],{pic:true});
      }
      // 변 ㄴㄷ/ㄹㄷ(마주 보는 변)
      m=txt.match(/^평행사변형 ㄱㄴㄷㄹ에서 변 (ㄴㄷ|ㄹㄷ)의 길이는 몇 cm일까요\?$/);
      if(!m)return null;
      const which=m[1];
      const em=eTxt.match(/마주 보는 변의 길이는 같아요\. 변 (?:ㄹㄷ은 변 ㄱㄴ|ㄴㄷ은 변 ㄱㄹ)과 같으니까 (\d+) cm예요/);
      if(!em)return null;
      const v=+em[1];
      if(ansS!==v+' cm'||!okChoice(ch))return null;
      return finishC([
        pick('평행사변형에서 마주 보는 변의 길이는 같아요.','변 '+which+'의 길이는 □',ansS,ch)
      ],{pic:true});
    }

    return null;
  }catch(e){return null;}
}


// ---- 몬스터디 5학년 단계 풀이 — stepSolG5A1 (A1조: 혼합 계산·범위·어림·약수·배수, es: 23개) ----
// 담당(23개, 전부 es: 숫자형 — id는 `es:6수01-<주제>-<번호>` 형태, 조사 보고서 §3 A-2~A-4 기준):
//   01 혼합 계산 6개: es:6수01-01-01, 01-02, 01-03, 01-04, 01-05, 01-06
//   02 수의 범위 3개: es:6수01-02-01, 02-02, 02-05
//   03 올림·버림·반올림 5개: es:6수01-03-01, 03-02, 03-03, 03-04, 03-05
//   04 약수·최대공약수 4개: es:6수01-04-01, 04-03, 04-04, 04-05
//   05 배수·최소공배수 5개: es:6수01-05-01, 05-02, 05-03, 05-04, 05-05
// 연결 (메인 테스트본이 아닌, 병합 담당자가 적용할 위치 — 이 파일만 납품):
//   1) 이 함수 전체를 `function stepSol(q){` 바로 앞에 삽입.
//   2) stepSol() 맨 앞(try 블록 첫 줄, stepSolG4A 디스패치보다 앞)에
//      `var r=stepSolG5A1(q); if(r) return r;` 1줄 추가.
//      (분수·대분수·문장 답이 많아 본문 숫자 가드보다 앞에 와야 함 — 조사 §5-②)
// 단계 형식 (G3/G4A와 동일):
//   숫자 단계: {text, eq, ans} — eq에 □ 하나, ans는 숫자 문자열(최대 4자리).
//   선택 단계: {text, eq, ans, choice:[...]} — eq에 □ 하나, ans는 choice 중 하나와 정확히 일치.
// 반환: {steps, final} — final은 숫자 답(ansN).
// 의존: stripTags, J, hasJong, wbKind (index.html 최상위 스코프에 이미 있음).
// 규칙:
//   - 해당 없으면 null 반환 (다른 스킬·다른 변형 가로채기 금지).
//   - 단계 수 상한 4개 (이 파일의 설계는 최대 3단계).
//   - 단계 문장의 조사는 전부 J()로 처리. 하드코딩 조사 금지. J(x,p)는 x+조사 통째 반환 — 이중 삽입 금지.
//   - 계산 검증 가드: 단계에서 계산한 값이 q.a와 안 맞으면 null (아래 각 스킬의 if(...!==ansN)return null).
//   - 03-05는 답이 항상 5자리라 마지막 단계를 선택 단계로 전환 (22w 방식).
//     03-01·03-03도 답이 10,000이 되는 경우(n=9989 등)만 같은 방식으로 선택 단계로 전환.
//   - 04-01·05-03은 얇은 스킬이라 힌트+답 1단계 (억지로 숫자 단계를 지어내지 않음).
function stepSolG5A1(q){
  try{
    if(!q||wbKind(q)!=='math')return null;
    const sk=q.sk;if(!sk)return null;
    const G5A1={
      'es:6수01-01-01':1,'es:6수01-01-02':1,'es:6수01-01-03':1,'es:6수01-01-04':1,'es:6수01-01-05':1,'es:6수01-01-06':1,
      'es:6수01-02-01':1,'es:6수01-02-02':1,'es:6수01-02-05':1,
      'es:6수01-03-01':1,'es:6수01-03-02':1,'es:6수01-03-03':1,'es:6수01-03-04':1,'es:6수01-03-05':1,
      'es:6수01-04-01':1,'es:6수01-04-03':1,'es:6수01-04-04':1,'es:6수01-04-05':1,
      'es:6수01-05-01':1,'es:6수01-05-02':1,'es:6수01-05-03':1,'es:6수01-05-04':1,'es:6수01-05-05':1
    };
    if(!G5A1[sk])return null;
    const txt=stripTags(String(q.q||''));
    const ansS=String(q.a);
    const ansN=+ansS.replace(/,/g,'').replace(/[^\d-]/g,'');
    if(!isFinite(ansN))return null;
    const ch=(q.ch||[]).map(String);
    const MINUS='\u2212';
    const uniq=a=>[...new Set(a.map(String))];
    const num=(text,eq,ans)=>({text,eq,ans:String(ans)});
    const pick=(text,eq,ans,choice)=>({text,eq,ans:String(ans),choice:choice.map(String)});
    const okChoice=c=>{const u=uniq(c);return u.length>=2&&u.length<=4&&u.includes(ansS);};
    const finishA=(steps)=>{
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
      return {steps,final:ansN};
    };
    const gcd=(a,b)=>{a=Math.abs(a);b=Math.abs(b);while(b){const t=a%b;a=b;b=t;}return a;};
    const lcm=(a,b)=>a/gcd(a,b)*b;
    const numDiv=n=>{let c=0;for(let k=1;k<=n;k++)if(n%k===0)c++;return c;};
    const sumDiv=n=>{let c=0;for(let k=1;k<=n;k++)if(n%k===0)c+=k;return c;};
    const dig=(n,place)=>Math.floor(n/place)%10;
    // 5자리 답(03-01·03-03의 10,000)용 마지막 단계: 숫자 단계 대신 선택 단계
    const roundLast=(text,eq)=>{
      if(ansN>9999){
        if(!okChoice(ch))return null;
        return pick(text+' 답을 골라 봐요.',eq,ansS,ch);
      }
      return num(text,eq,ansN);
    };

    // ---------- 01 혼합 계산 ----------
    // 01-01: a − b + c = ? (앞에서부터 차례로)
    if(sk==='es:6수01-01-01'){
      const m=txt.match(/^(\d+) [\u2212-] (\d+) \+ (\d+) = \?$/);
      if(!m)return null;
      const a=+m[1],b=+m[2],c=+m[3];
      const v1=a-b;
      if(v1+c!==ansN)return null;
      return finishA([
        num('덧셈과 뺄셈이 섞인 식은 앞에서부터 차례로 계산해요. 먼저 뺄셈부터 해요.',a+' '+MINUS+' '+b+' = □',v1),
        num('이제 구한 수에 더해요.',v1+' + '+c+' = □',ansN)
      ]);
    }
    // 01-02: X ÷ b × c = ? (앞에서부터 차례로)
    if(sk==='es:6수01-01-02'){
      const m=txt.match(/^(\d+) ÷ (\d+) × (\d+) = \?$/);
      if(!m)return null;
      const x=+m[1],b=+m[2],c=+m[3];
      if(x%b!==0)return null;
      const v1=x/b;
      if(v1*c!==ansN)return null;
      return finishA([
        num('곱셈과 나눗셈이 섞인 식은 앞에서부터 차례로 계산해요. 먼저 나눗셈부터 해요.',x+' ÷ '+b+' = □',v1),
        num('이제 구한 수에 곱해요.',v1+' × '+c+' = □',ansN)
      ]);
    }
    // 01-03: a + b × c = ? (곱셈 먼저)
    if(sk==='es:6수01-01-03'){
      const m=txt.match(/^(\d+) \+ (\d+) × (\d+) = \?$/);
      if(!m)return null;
      const a=+m[1],b=+m[2],c=+m[3];
      const v1=b*c;
      if(a+v1!==ansN)return null;
      return finishA([
        num('덧셈과 곱셈이 섞인 식은 곱셈을 먼저 계산해요.',b+' × '+c+' = □',v1),
        num('이제 더해요.',a+' + '+v1+' = □',ansN)
      ]);
    }
    // 01-04: a − (q*c) ÷ c = ? (나눗셈 먼저)
    if(sk==='es:6수01-01-04'){
      const m=txt.match(/^(\d+) [\u2212-] (\d+) ÷ (\d+) = \?$/);
      if(!m)return null;
      const a=+m[1],qc=+m[2],c=+m[3];
      if(qc%c!==0)return null;
      const q0=qc/c;
      if(a-q0!==ansN)return null;
      return finishA([
        num('뺄셈과 나눗셈이 섞인 식은 나눗셈을 먼저 계산해요.',qc+' ÷ '+c+' = □',q0),
        num('이제 빼요.',a+' '+MINUS+' '+q0+' = □',ansN)
      ]);
    }
    // 01-05: a × (b + c) = ? (괄호 먼저)
    if(sk==='es:6수01-01-05'){
      const m=txt.match(/^(\d+) × \((\d+) \+ (\d+)\) = \?$/);
      if(!m)return null;
      const a=+m[1],b=+m[2],c=+m[3];
      const v1=b+c;
      if(a*v1!==ansN)return null;
      return finishA([
        num('괄호가 있는 식은 괄호 안을 먼저 계산해요.',b+' + '+c+' = □',v1),
        num('이제 곱해요.',a+' × '+v1+' = □',ansN)
      ]);
    }
    // 01-06: a + b × (c − d) = ? (괄호 → 곱셈 → 덧셈, 3단계)
    if(sk==='es:6수01-01-06'){
      const m=txt.match(/^(\d+) \+ (\d+) × \((\d+) [\u2212-] (\d+)\) = \?$/);
      if(!m)return null;
      const a=+m[1],b=+m[2],c=+m[3],d=+m[4];
      const v1=c-d,v2=b*v1;
      if(a+v2!==ansN)return null;
      return finishA([
        num('괄호 안을 먼저 계산해요.',c+' '+MINUS+' '+d+' = □',v1),
        num('이제 곱셈을 계산해요.',b+' × '+v1+' = □',v2),
        num('마지막으로 더해요.',a+' + '+v2+' = □',ansN)
      ]);
    }

    // ---------- 02 수의 범위 ----------
    // 02-01: A 이상 B 이하인 자연수는 모두 몇 개인가요? (양 끝 포함 → +1)
    if(sk==='es:6수01-02-01'){
      const m=txt.match(/^(\d+) 이상 (\d+) 이하인 자연수는 모두 몇 개인가요\?$/);
      if(!m)return null;
      const lo=+m[1],hi=+m[2];
      const k=hi-lo;
      if(k<1||k+1!==ansN)return null;
      return finishA([
        num('이상과 이하는 양 끝의 수도 포함해요. 먼저 양 끝 수의 차를 구해요.',hi+' '+MINUS+' '+lo+' = □',k),
        num('양 끝을 포함하니까 '+J(1,'을를')+' 더해요.',k+' + 1 = □',ansN)
      ]);
    }
    // 02-02: A 초과 B 미만인 자연수는 모두 몇 개인가요? (양 끝 제외 → −1)
    if(sk==='es:6수01-02-02'){
      const m=txt.match(/^(\d+) 초과 (\d+) 미만인 자연수는 모두 몇 개인가요\?$/);
      if(!m)return null;
      const lo=+m[1],hi=+m[2];
      const k=hi-lo;
      if(k<2||k-1!==ansN)return null;
      return finishA([
        num('초과와 미만은 양 끝의 수를 포함하지 않아요. 먼저 양 끝 수의 차를 구해요.',hi+' '+MINUS+' '+lo+' = □',k),
        num('양 끝을 포함하지 않으니까 '+J(1,'을를')+' 빼요.',k+' '+MINUS+' 1 = □',ansN)
      ]);
    }
    // 02-05: A 이상 B 미만인 자연수 중 가장 작은 수와 가장 큰 수의 합
    if(sk==='es:6수01-02-05'){
      const m=txt.match(/^(\d+) 이상 (\d+) 미만인 자연수 중에서 가장 작은 수와 가장 큰 수의 합은\?$/);
      if(!m)return null;
      const lo=+m[1],hi=+m[2];
      const mn=lo,mx=hi-1;
      if(mn+mx!==ansN)return null;
      return finishA([
        num(J(lo,'은는')+' 포함하고, '+J(hi,'은는')+' 포함하지 않아요. 가장 작은 수부터 찾아요.','가장 작은 수는 □',mn),
        num('가장 큰 수는 '+hi+'보다 1 작은 수예요.','가장 큰 수는 □',mx),
        num('이제 두 수를 더해요.',mn+' + '+mx+' = □',ansN)
      ]);
    }

    // ---------- 03 올림·버림·반올림 ----------
    // 03-01: N을 올림하여 백의 자리까지 나타내세요. (백의 자리 숫자 → 올림한 수)
    if(sk==='es:6수01-03-01'){
      const m=txt.match(/^(\d+)[을를] 올림하여 백의 자리까지 나타내세요\.$/);
      if(!m)return null;
      const n=+m[1];
      if(n<1000||n>9999)return null;
      const below=n%100;
      if(below<=0)return null;
      const ans=Math.floor(n/100)*100+100;
      if(ans!==ansN)return null;
      const s1=num('올림은 백의 자리 아래에 0이 아닌 수가 있으면 백의 자리를 1 올려요.',n+'의 백의 자리 숫자는 □',dig(n,100));
      const last=roundLast('백의 자리 아래에 0이 아닌 수가 있으니 백의 자리를 1 올리고 아래는 모두 0으로 만들어요.','올림한 수는 □');
      if(!last)return null;
      return finishA([s1,last]);
    }
    // 03-02: N을 버림하여 백의 자리까지 나타내세요. (백의 자리 숫자 → 버림한 수)
    if(sk==='es:6수01-03-02'){
      const m=txt.match(/^(\d+)[을를] 버림하여 백의 자리까지 나타내세요\.$/);
      if(!m)return null;
      const n=+m[1];
      if(n<1000||n>9999)return null;
      const ans=Math.floor(n/100)*100;
      if(ans!==ansN)return null;
      return finishA([
        num('버림은 백의 자리 아래를 모두 0으로 만들어요.',n+'의 백의 자리 숫자는 □',dig(n,100)),
        num('백의 자리 아래는 모두 0으로 만들어요.','버림한 수는 □',ansN)
      ]);
    }
    // 03-03: N을 반올림하여 백의 자리까지 나타내세요. (십의 자리 숫자 → 반올림한 수)
    if(sk==='es:6수01-03-03'){
      const m=txt.match(/^(\d+)[을를] 반올림하여 백의 자리까지 나타내세요\.$/);
      if(!m)return null;
      const n=+m[1];
      if(n<1000||n>9999)return null;
      const td=dig(n,10);
      const up=td>=5;
      const ans=Math.floor(n/100)*100+(up?100:0);
      if(ans!==ansN)return null;
      const s1=num('반올림은 바로 아래 자리(십의 자리) 숫자를 봐요. 5 이상이면 올리고, 4 이하면 버려요.',n+'의 십의 자리 숫자는 □',td);
      const t2=up?'십의 자리 숫자가 5 이상이니까 백의 자리를 1 올리고 아래는 모두 0으로 만들어요.':'십의 자리 숫자가 4 이하니까 아래는 모두 0으로 만들어요.';
      const last=roundLast(t2,'반올림한 수는 □');
      if(!last)return null;
      return finishA([s1,last]);
    }
    // 03-04: 상황에 맞는 어림 — 보트(올림) / 사탕(버림) 2변형
    if(sk==='es:6수01-03-04'){
      let m=txt.match(/^학생 (\d+)명이 한 번에 (\d+)명씩 탈 수 있는 보트를 모두 타려고 합니다\. 보트는 적어도 몇 번 다녀야 하나요\?$/);
      let up=true;
      if(!m){m=txt.match(/^사탕 (\d+)개를 한 봉지에 (\d+)개씩 담아 팔려고 합니다\. 팔 수 있는 봉지는 최대 몇 봉지인가요\?$/);up=false;}
      if(!m)return null;
      const n=+m[1],c=+m[2];
      if(c<=0||n<=0)return null;
      const q0=Math.floor(n/c),r0=n%c;
      if(r0===0)return null;
      if(up){
        if(q0+1!==ansN)return null;
        return finishA([
          num(c+'명씩 타면 보트가 몇 번 가득 찰까요?',n+' ÷ '+c+'의 몫은 □',q0),
          num('몫을 구했으면 나머지도 확인해요.',n+' ÷ '+c+'의 나머지는 □',r0),
          num('남은 사람도 타야 하니까 한 번 더 다녀야 해요.',q0+' + 1 = □',ansN)
        ]);
      }
      if(q0!==ansN)return null;
      return finishA([
        num(c+'개씩 담으면 몇 봉지가 가득 찰까요?',n+' ÷ '+c+'의 몫은 □',q0),
        num('몫을 구했으면 나머지도 확인해요.',n+' ÷ '+c+'의 나머지는 □',r0),
        num('나머지로는 한 봉지를 못 채우니 버려요.','□봉지',ansN)
      ]);
    }
    // 03-05: N을 반올림하여 천의 자리까지 나타내세요. (답 항상 5자리 → 선택 단계 전환, 22w 방식)
    if(sk==='es:6수01-03-05'){
      const m=txt.match(/^(\d+)[을를] 반올림하여 천의 자리까지 나타내세요\.$/);
      if(!m)return null;
      const n=+m[1];
      if(n<10000||n>99999)return null;
      const hd=dig(n,100);
      const up=hd>=5;
      const ans=Math.floor(n/1000)*1000+(up?1000:0);
      if(ans!==ansN)return null;
      if(!okChoice(ch))return null;
      const t2=up?'백의 자리 숫자가 5 이상이니까 천의 자리를 1 올리고 아래는 모두 0으로 만들어요.':'백의 자리 숫자가 4 이하니까 아래는 모두 0으로 만들어요.';
      return finishA([
        num('천의 자리까지 나타내려면 바로 아래인 백의 자리 숫자를 봐요. 5 이상이면 올리고, 4 이하면 버려요.',n+'의 백의 자리 숫자는 □',hd),
        pick(t2+' 답을 골라 봐요.','천의 자리까지 반올림한 수는 □',ansS,ch)
      ]);
    }

    // ---------- 04 약수·최대공약수 ----------
    // 04-01: N의 약수는 모두 몇 개인가요? (얇음 — 힌트+개수 1단계)
    if(sk==='es:6수01-04-01'){
      const m=txt.match(/^(\d+)의 약수는 모두 몇 개인가요\?$/);
      if(!m)return null;
      const n=+m[1];
      const cnt=numDiv(n);
      if(cnt!==ansN)return null;
      return finishA([
        num('1부터 차례로 나누어떨어지는 수를 찾아요. '+J(1,'와과')+' '+n+'도 약수예요.',n+'의 약수는 모두 □개',cnt)
      ]);
    }
    // 04-03: A와 B의 최대공약수 (A ÷ (A/g) = g → B ÷ (B/g) = g, 두 단계 답 모두 g)
    if(sk==='es:6수01-04-03'){
      const m=txt.match(/^(\d+)[와과] (\d+)의 최대공약수를 구하세요\.$/);
      if(!m)return null;
      const a=+m[1],b=+m[2];
      const g=gcd(a,b);
      if(g!==ansN)return null;
      const x=a/g,y=b/g;
      return finishA([
        num('두 수를 모두 나누어떨어지게 하는 가장 큰 수를 찾아요. 첫 번째 수부터 봐요.',a+' = '+x+' × □',g),
        num('두 번째 수에도 같은 수가 들어 있어요.',b+' = '+y+' × □',g)
      ]);
    }
    // 04-04: 최대공약수가 g인 두 수의 공약수 개수 (= g의 약수 개수, 1단계)
    if(sk==='es:6수01-04-04'){
      const m=txt.match(/^어떤 두 수의 최대공약수가 (\d+)입니다\. 두 수의 공약수는 모두 몇 개인가요\?$/);
      if(!m)return null;
      const g=+m[1];
      const cnt=numDiv(g);
      if(cnt!==ansN)return null;
      return finishA([
        num('공약수는 최대공약수의 약수예요.',g+'의 약수는 모두 □개',cnt)
      ]);
    }
    // 04-05: A와 B의 공약수를 모두 더하면? (최대공약수 → 그 약수의 합)
    if(sk==='es:6수01-04-05'){
      const m=txt.match(/^(\d+)[와과] (\d+)의 공약수를 모두 더하면 얼마인가요\?$/);
      if(!m)return null;
      const a=+m[1],b=+m[2];
      const g=gcd(a,b);
      const s=sumDiv(g);
      if(s!==ansN)return null;
      return finishA([
        num('공약수는 최대공약수의 약수예요. 먼저 최대공약수를 구해요.',J(a,'와과')+' '+b+'의 최대공약수는 □',g),
        num('최대공약수의 약수를 모두 더해요.',g+'의 약수의 합은 □',s)
      ]);
    }

    // ---------- 05 배수·최소공배수 ----------
    // 05-01: n의 배수 중 k번째 수 (= n × k, 1단계)
    if(sk==='es:6수01-05-01'){
      const m=txt.match(/^(\d+)의 배수를 가장 작은 수부터 차례로 쓸 때, (\d+)번째 수는\?$/);
      if(!m)return null;
      const n=+m[1],k=+m[2];
      if(n*k!==ansN)return null;
      return finishA([
        num(n+'의 배수는 '+n+'씩 커져요. '+k+'번째 수는 '+n+'에 '+J(k,'을를')+' 곱해요.',n+' × '+k+' = □',ansN)
      ]);
    }
    // 05-02: a와 b의 공배수 중 100보다 작은 수의 개수 (최소공배수 → 개수)
    if(sk==='es:6수01-05-02'){
      const m=txt.match(/^(\d+)[와과] (\d+)의 공배수 중에서 100보다 작은 수는 모두 몇 개인가요\?$/);
      if(!m)return null;
      const a=+m[1],b=+m[2];
      const L=lcm(a,b);
      const cnt=Math.floor(99/L);
      if(cnt!==ansN)return null;
      return finishA([
        num('공배수는 최소공배수의 배수예요. 먼저 최소공배수를 구해요.',J(a,'와과')+' '+b+'의 최소공배수는 □',L),
        num('100보다 작은 최소공배수의 배수를 세어요.',L+'의 배수 중 100보다 작은 것은 □개',cnt)
      ]);
    }
    // 05-03: a와 b의 최소공배수 (얇음 — 힌트+답 1단계)
    if(sk==='es:6수01-05-03'){
      const m=txt.match(/^(\d+)[와과] (\d+)의 최소공배수를 구하세요\.$/);
      if(!m)return null;
      const a=+m[1],b=+m[2];
      const L=lcm(a,b);
      if(L!==ansN)return null;
      return finishA([
        num('두 수의 배수를 각각 쓰다 보면 처음 같아지는 수가 있어요.',J(a,'와과')+' '+b+'의 최소공배수는 □',L)
      ]);
    }
    // 05-04: 최소공배수가 l인 두 수의 공배수 중 k번째 수 (= l × k, 1단계)
    if(sk==='es:6수01-05-04'){
      const m=txt.match(/^어떤 두 수의 최소공배수가 (\d+)입니다\. 두 수의 공배수를 작은 수부터 쓸 때 (\d+)번째 수는\?$/);
      if(!m)return null;
      const l=+m[1],k=+m[2];
      if(l*k!==ansN)return null;
      return finishA([
        num('공배수는 최소공배수의 배수예요. '+k+'번째 수는 최소공배수에 '+J(k,'을를')+' 곱해요.',l+' × '+k+' = □',ansN)
      ]);
    }
    // 05-05: a와 b의 공배수 중 가장 작은 세 자리 수 (최소공배수 → 100 이상 첫 배수)
    if(sk==='es:6수01-05-05'){
      const m=txt.match(/^(\d+)[와과] (\d+)의 공배수 중에서 가장 작은 세 자리 수는\?$/);
      if(!m)return null;
      const a=+m[1],b=+m[2];
      const L=lcm(a,b);
      const first=Math.ceil(100/L)*L;
      if(first!==ansN)return null;
      return finishA([
        num('공배수는 최소공배수의 배수예요. 먼저 최소공배수를 구해요.',J(a,'와과')+' '+b+'의 최소공배수는 □',L),
        num('최소공배수의 배수를 차례로 쓰다가 처음 나오는 세 자리 수를 찾아요.','처음 나오는 세 자리 수는 □',first)
      ]);
    }
    return null;
  }catch(e){return null;}
}

// ---- 몬스터디 5학년 단계 풀이 — stepSolG5A2 (A2조) ----
// 담당(17개):
//   es: 06-01~06-06 (약분·통분), 08-01~08-08 (분모가 다른 분수의 덧셈·뺄셈)
//   혼합 C변형: 10e 원의 대칭축, 10h 면 이름 묻기, 24g 용어·설명 묻기
//     (10e·10h·24g의 숫자 변형은 기존 stepSol 본분기가 이미 적용 — 건드리지 않음)
// 연결: stepSol 맨 앞에 `var r=stepSolG5A2(q); if(r) return r;` 1줄 추가 (G4A 디스패치보다 앞, 숫자 전용 가드보다 앞).
//   함수 정의는 `function stepSol(q){` 바로 앞에 삽입.
// 단계 형식 (G3/G4와 동일):
//   숫자 단계: {text, eq, ans} — eq에 □ 하나, ans는 숫자 문자열(최대 4자리).
//   선택 단계: {text, eq, ans, choice:[...]} — eq에 □ 하나, ans는 choice 중 하나와 정확히 일치.
// 반환: {steps, final} — 숫자 답은 final=숫자, 분수·대분수·말 답은 final=q.a 문자열 (G4B 28c 전례).
// 의존: stripTags, J, hasJong, wbKind (index.html 최상위 스코프에 이미 있음).
// 규칙:
//   - 해당 없으면 null 반환 (다른 스킬·적용 변형 가로채기 금지).
//   - 단계 문장의 조사는 전부 J()로 처리. 하드코딩 조사 금지. J(x,p)는 x+조사 통째 반환 — 이중 삽입 금지.
//     J()는 분수("3/15"→분자 기준)·대분수("1 8/21"→분자 기준)·숫자·한글을 모두 처리하므로 분수 뒤 조사에도 J()를 쓴다.
//     '이라고' 케이스는 josa()에 없어서 '라고/이라고' 뒤에 □를 두지 않는다.
//   - 분수 답은 숫자 키패드로 직접 받을 수 없어서, 분자만 □로 묻거나(28c 전례: eq "□/분모")
//     마지막을 선택 단계({choice: q.ch})로 마무리한다. 대분수 답도 마지막 선택 단계로.
//   - 단계 수 1~4개. 06-05는 숫자 3단계 + 선택 1단계 = 4개.
//   - q.q 파싱 + 독립 재계산 + q.a 대조 + (해설 e가 파싱되면) e 대조. 하나라도 어긋나면 null.
//     e 대조는 파싱이 안 되면 건너뛰고(무해), 파싱됐는데 값이 다르면 null(진짜 불일치).
//   - 06-05·06-06의 공통분모는 최소공배수(lcm) — 템플릿 답이 lcm 기준.
//     08-01~08-08의 공통분모는 두 분모의 곱(b*d) — 템플릿 답·해설이 b*d 기준 ("분모를 {b*d}로 통분해요").
//   - 08-07은 변형 분기: 결과가 1보다 작으면(W=0) 진분수 답, 크면 대분수 답.
function stepSolG5A2(q){
  try{
    if(!q||wbKind(q)!=='math')return null;
    const sk=q.sk;if(!sk)return null;
    const G5A2={'es:6수01-06-01':1,'es:6수01-06-02':1,'es:6수01-06-03':1,'es:6수01-06-04':1,'es:6수01-06-05':1,'es:6수01-06-06':1,'es:6수01-08-01':1,'es:6수01-08-02':1,'es:6수01-08-03':1,'es:6수01-08-04':1,'es:6수01-08-05':1,'es:6수01-08-06':1,'es:6수01-08-07':1,'es:6수01-08-08':1,'10e':1,'10h':1,'24g':1};
    if(!G5A2[sk])return null;
    const txt=stripTags(String(q.q||''));
    const eTxt=stripTags(String(q.e||''));
    const ansS=String(q.a);
    const ch=(q.ch||[]).map(String);
    const MINUS='\u2212';
    const uniq=a=>[...new Set(a.map(String))];
    const num=(text,eq,ans)=>({text,eq,ans:String(ans)});
    const pick=(text,eq,ans,choice)=>({text,eq,ans:String(ans),choice:choice.map(String)});
    const okChoice=c=>{const u=uniq(c);return u.length>=2&&u.length<=4&&u.includes(ansS);};
    const gcd=(a,b)=>{a=Math.abs(a);b=Math.abs(b);while(b){const t=a%b;a=b;b=t;}return a||1;};
    const lcm=(a,b)=>a/gcd(a,b)*b;
    const red=(n,d)=>{const g=gcd(n,d);return[n/g,d/g];};
    const finish=(steps,final,flags)=>{
      if(!steps||steps.length<1||steps.length>4)return null;
      if(!(typeof final==='number'&&isFinite(final))&&!(typeof final==='string'&&final))return null;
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
      return Object.assign({steps,final},flags||{});
    };
    // ---- 혼합 C변형 3개 ----
    // 10e — 원의 대칭축 (C 변형만; 숫자 변형은 기존 본분기). 답 "셀 수 없이 많아요"
    if(sk==='10e'){
      if(!txt.includes('원의 대칭축'))return null;
      if(ansS!=='셀 수 없이 많아요'||!okChoice(ch))return null;
      return finish([
        pick('원의 중심을 지나도록 한 번 접어 봐요. 접는 방향을 조금 바꾸면 어떻게 될까요?','원의 대칭축은 □',ansS,ch)
      ],ansS);
    }
    // 10h — 면 이름 묻기 (C 변형만; 개수 묻기는 기존 본분기)
    if(sk==='10h'){
      const fm=txt.match(/직육면체에서 (.+)과 평행한 면은\?/);
      if(!fm)return null;
      const f=fm[1];
      if(ansS===f||!okChoice(ch))return null;
      const em=eTxt.match(/(.+)의 마주 보는 면이 (.+)이에요/);
      if(em&&(em[1]!==f||em[2]!==ansS))return null;
      return finish([
        pick('해당 면과 모서리를 맞댄 면부터 빼 보세요. 건너편에는 어떤 면이 남나요?',J(f,'와과')+' 평행한 면은 □',ansS,ch)
      ],ansS);
    }
    // 24g — 용어·설명 묻기 (C 변형만; 숫자 변형은 기존 본분기)
    if(sk==='24g'){
      if(txt.includes('어떻게 나누나요')){
        if(ansS!=='똑같이 둘로 나누어요'||!okChoice(ch))return null;
        return finish([
          pick('점을 중심으로 반 바퀴 돌릴 때, 두 대응점에서 중심까지의 거리를 비교해 보세요.','대칭의 중심은 대응점을 이은 선분을 □',ansS,ch)
        ],ansS);
      }
      if(txt.includes('무엇이라고 할까요')){
        if(ansS!=='대응점'||!okChoice(ch))return null;
        return finish([
          pick('접기 전에 마주 보던 두 점이 접으면 짝을 이루어요. 짝이 된 점을 부르는 말을 골라 봐요.','서로 겹치는 점은 □',ansS,ch)
        ],ansS);
      }
      return null;
    }
    // ---- es: 06 약분·통분 ----
    // 06-01 — 크기가 같은 분수(곱하기): a/b = □/(b*k)
    if(sk==='es:6수01-06-01'){
      const m=txt.match(/(\d+)\/(\d+) = □\/(\d+)/);
      if(!m)return null;
      const a=+m[1],b=+m[2],D=+m[3];
      if(!(a<b)||D%b!==0)return null;
      const k=D/b,ans=a*k;
      if(ans!==+ansS)return null;
      const em=eTxt.match(/분모가 (\d+)에서 (\d+)(?:으로|로) (\d+)배가 되었으니 분자도 (\d+)배 해요\. (\d+)×(\d+) = (\d+)/);
      if(em&&( +em[1]!==b||+em[2]!==D||+em[3]!==k||+em[5]!==a||+em[6]!==k||+em[7]!==ans))return null;
      return finish([
        num('분모가 '+b+'에서 '+J(D,'이로')+' 몇 배가 되었는지 먼저 구해요.',D+' ÷ '+b+' = □',k),
        num('분모가 '+k+'배가 되었으니 분자도 '+k+'배 해요.',a+' × '+k+' = □',ans)
      ],ans);
    }
    // 06-02 — 크기가 같은 분수(나누기): (a*k)/(b*k) = □/b
    if(sk==='es:6수01-06-02'){
      const m=txt.match(/(\d+)\/(\d+) = □\/(\d+)/);
      if(!m)return null;
      const n=+m[1],d=+m[2],t=+m[3];
      if(d%t!==0)return null;
      const k=d/t;
      if(n%k!==0)return null;
      const ans=n/k;
      if(ans!==+ansS)return null;
      const em=eTxt.match(/분모가 (\d+)에서 (\d+)[이가] 되었으니 (\d+)(?:으로|로) 나눈 거예요\. 분자도 (\d+)(?:으로|로) 나누어요\. (\d+)÷(\d+) = (\d+)/);
      if(em&&( +em[1]!==d||+em[2]!==t||+em[3]!==k||+em[5]!==n||+em[6]!==k||+em[7]!==ans))return null;
      return finish([
        num('분모가 '+d+'에서 '+J(t,'이가')+' 되었으니 몇으로 나눈 건지 구해요.',d+' ÷ '+t+' = □',k),
        num('분자도 '+J(k,'이로')+' 나누어요.',n+' ÷ '+k+' = □',ans)
      ],ans);
    }
    // 06-03·06-04 — 약분 / 기약분수: n/d → na/db (g=gcd)
    if(sk==='es:6수01-06-03'||sk==='es:6수01-06-04'){
      const m=txt.match(/(\d+)\/(\d+)/);
      if(!m)return null;
      const n=+m[1],d=+m[2];
      const g=gcd(n,d);
      if(g<2)return null;
      const na=n/g,db=d/g;
      if(ansS!==na+'/'+db)return null;
      if(sk==='es:6수01-06-03'){
        const em=eTxt.match(/둘 다 (\d+)(?:으로|로) 나누어요\. (\d+)÷(\d+)=(\d+), (\d+)÷(\d+)=(\d+) → (\d+)\/(\d+)/);
        if(em&&( +em[1]!==g||+em[2]!==n||+em[3]!==g||+em[4]!==na||+em[5]!==d||+em[6]!==g||+em[7]!==db||+em[8]!==na||+em[9]!==db))return null;
      }else{
        const em=eTxt.match(/둘의 공약수 (\d+)(?:으로|로) 나누어요\. (\d+)÷(\d+)=(\d+), (\d+)÷(\d+)=(\d+) → (\d+)\/(\d+)/);
        if(em&&( +em[1]!==g||+em[2]!==n||+em[3]!==g||+em[4]!==na||+em[5]!==d||+em[6]!==g||+em[7]!==db||+em[8]!==na||+em[9]!==db))return null;
      }
      return finish([
        num('약분은 분모와 분자를 같은 수로 나누는 거예요. 분자부터 '+J(g,'이로')+' 나누어요.',n+' ÷ '+g+' = □',na),
        num('이번에는 분모를 나누어요.',d+' ÷ '+g+' = □',db)
      ],ansS);
    }
    // 06-05 — 두 분수 통분하기: 공통분모는 최소공배수(lcm). 답이 분수 2개라 마지막은 선택 단계
    if(sk==='es:6수01-06-05'){
      const m=txt.match(/(\d+)\/(\d+)\s*[과와]\s*(\d+)\/(\d+)/);
      if(!m)return null;
      const a=+m[1],b=+m[2],c=+m[3],d=+m[4];
      if(b===d)return null;
      const L=lcm(b,d),A=a*L/b,C=c*L/d;
      if(!Number.isInteger(A)||!Number.isInteger(C))return null;
      if(ansS!==A+'/'+L+', '+C+'/'+L)return null;
      if(!okChoice(ch))return null;
      const em=eTxt.match(/최소공배수는 (\d+)\. 이 수를 공통분모로 해요\. (\d+)\/(\d+) = (\d+)\/(\d+), (\d+)\/(\d+) = (\d+)\/(\d+)/);
      if(em&&( +em[1]!==L||+em[2]!==a||+em[3]!==b||+em[4]!==A||+em[5]!==L||+em[6]!==c||+em[7]!==d||+em[8]!==C||+em[9]!==L))return null;
      return finish([
        num('두 분모의 가장 작은 공통분모를 구해요.',J(b,'와과')+' '+d+'의 최소공배수는 □',L),
        num('첫 번째 분수를 통분해요. 분모가 '+J(L,'이가')+' 되면 분자는 얼마일까요?',a+'/'+b+' = □/'+L,A),
        num('두 번째 분수도 통분해요.',c+'/'+d+' = □/'+L,C),
        pick('두 분수를 통분하면 어떻게 될까요?','통분하면 □',ansS,ch)
      ],ansS);
    }
    // 06-06 — [총괄] 약분과 통분: 기약분수 분모 → 최소공배수
    if(sk==='es:6수01-06-06'){
      const m=txt.match(/(\d+)\/(\d+).*?(\d+)\/(\d+)/);
      if(!m)return null;
      const n=+m[1],d0=+m[2],c=+m[3],d=+m[4];
      const g=gcd(n,d0);
      if(g<2)return null;
      const rb=d0/g;
      const L=lcm(rb,d);
      if(L!==+ansS)return null;
      const em=eTxt.match(/먼저 (\d+)\/(\d+)[을를] (\d+)(?:으로|로) 나누어 기약분수로 만들면 (\d+)\/(\d+)예요\. 분모 (\d+)[와과] (\d+)의 최소공배수가 가장 작은 공통분모예요 → (\d+)/);
      if(em&&( +em[1]!==n||+em[2]!==d0||+em[3]!==g||+em[4]!==n/g||+em[5]!==rb||+em[6]!==rb||+em[7]!==d||+em[8]!==L))return null;
      return finish([
        num('먼저 '+J(n+'/'+d0,'을를')+' 기약분수로 고쳐요. 분모는 얼마가 될까요?',J(n+'/'+d0,'을를')+' 기약분수로 고치면 분모는 □',rb),
        num('분모 '+J(rb,'와과')+' '+d+'의 최소공배수가 가장 작은 공통분모예요.',J(rb,'와과')+' '+d+'의 최소공배수는 □',L)
      ],L);
    }
    // ---- es: 08 분모가 다른 분수의 덧셈·뺄셈 (공통분모는 두 분모의 곱 b*d) ----
    // 08-01 — (진분수)+(진분수), 합 < 1
    if(sk==='es:6수01-08-01'){
      const m=txt.match(/(\d+)\/(\d+) [+\uFF0B] (\d+)\/(\d+) = \?/);
      if(!m)return null;
      const a=+m[1],b=+m[2],c=+m[3],d=+m[4];
      const D=b*d,S=a*d+c*b;
      const rn=red(S,D);
      if(ansS!==rn[0]+'/'+rn[1])return null;
      if(!okChoice(ch))return null;
      const em=eTxt.match(/분모를 (\d+)(?:으로|로) 통분해요\. (\d+)\/(\d+) \+ (\d+)\/(\d+) = (\d+)\/(\d+) → 기약분수로 나타내면 (\d+)\/(\d+)/);
      if(em&&( +em[1]!==D||+em[2]!==a*d||+em[3]!==D||+em[4]!==c*b||+em[5]!==D||+em[6]!==S||+em[7]!==D||+em[8]!==rn[0]||+em[9]!==rn[1]))return null;
      return finish([
        num('분모가 다른 분수는 통분한 뒤에 더해요. 두 분모를 곱해서 공통분모를 만들어요.',b+' × '+d+' = □',D),
        num('통분한 분자를 더해요.',(a*d)+'/'+D+' + '+(c*b)+'/'+D+' = □/'+D,S),
        pick('기약분수로 나타내면 어떻게 될까요?','기약분수로 나타내면 □',ansS,ch)
      ],ansS);
    }
    // 08-02 — (진분수)+(진분수), 합 > 1 (대분수로)
    if(sk==='es:6수01-08-02'){
      const m=txt.match(/(\d+)\/(\d+) [+\uFF0B] (\d+)\/(\d+) = \?/);
      if(!m)return null;
      const a=+m[1],b=+m[2],c=+m[3],d=+m[4];
      const D=b*d,S=a*d+c*b;
      if(!(S>D&&S<2*D))return null;
      const rn=red(S,D);
      const W=Math.floor(rn[0]/rn[1]),fn=rn[0]%rn[1];
      if(W!==1||fn===0)return null;
      if(ansS!==W+' '+fn+'/'+rn[1])return null;
      if(!okChoice(ch))return null;
      const em=eTxt.match(/분모를 (\d+)(?:으로|로) 통분해요\. (\d+)\/(\d+) \+ (\d+)\/(\d+) = (\d+)\/(\d+) → 분자가 더 커서 대분수로 바꾸면 (\d+) (\d+)\/(\d+)/);
      if(em&&( +em[1]!==D||+em[2]!==a*d||+em[3]!==D||+em[4]!==c*b||+em[5]!==D||+em[6]!==S||+em[7]!==D||+em[8]!==W||+em[9]!==fn||+em[10]!==rn[1]))return null;
      return finish([
        num('분모가 다른 분수는 통분한 뒤에 더해요. 두 분모를 곱해서 공통분모를 만들어요.',b+' × '+d+' = □',D),
        num('통분한 분자를 더해요.',(a*d)+'/'+D+' + '+(c*b)+'/'+D+' = □/'+D,S),
        pick(J(S+'/'+D,'은는')+' 1보다 크니까 대분수로 바꿔요. 대분수로 나타내면 어떻게 될까요?','대분수로 나타내면 □',ansS,ch)
      ],ansS);
    }
    // 08-03 — (대분수)+(대분수), 진분수 합 < 1
    if(sk==='es:6수01-08-03'){
      const m=txt.match(/(\d+) (\d+)\/(\d+) [+\uFF0B] (\d+) (\d+)\/(\d+) = \?/);
      if(!m)return null;
      const A=+m[1],a=+m[2],b=+m[3],B=+m[4],c=+m[5],d=+m[6];
      const W0=A+B,D=b*d,S=a*d+c*b;
      if(!(S<D))return null;
      const rn=red(S,D);
      if(ansS!==W0+' '+rn[0]+'/'+rn[1])return null;
      if(!okChoice(ch))return null;
      const em=eTxt.match(/자연수끼리 (\d+)\+(\d+)=(\d+), 분수끼리는 통분해서 (\d+)\/(\d+)\+(\d+)\/(\d+)=(\d+)\/(\d+) → (\d+) (\d+)\/(\d+)/);
      if(em&&( +em[1]!==A||+em[2]!==B||+em[3]!==W0||+em[4]!==a*d||+em[5]!==D||+em[6]!==c*b||+em[7]!==D||+em[8]!==S||+em[9]!==D||+em[10]!==W0||+em[11]!==rn[0]||+em[12]!==rn[1]))return null;
      return finish([
        num('자연수 부분끼리 먼저 더해요.',A+' + '+B+' = □',W0),
        num('분수 부분은 통분해요. 두 분모를 곱해서 공통분모를 만들어요.',b+' × '+d+' = □',D),
        num('통분한 분자를 더해요.',(a*d)+'/'+D+' + '+(c*b)+'/'+D+' = □/'+D,S),
        pick('분수 부분을 기약분수로 고쳐서 대분수로 나타내면 어떻게 될까요?','대분수로 나타내면 □',ansS,ch)
      ],ansS);
    }
    // 08-04 — (대분수)+(대분수), 진분수 합 > 1
    if(sk==='es:6수01-08-04'){
      const m=txt.match(/(\d+) (\d+)\/(\d+) [+\uFF0B] (\d+) (\d+)\/(\d+) = \?/);
      if(!m)return null;
      const A=+m[1],a=+m[2],b=+m[3],B=+m[4],c=+m[5],d=+m[6];
      const W0=A+B,D=b*d,S=a*d+c*b;
      if(!(S>D&&S<2*D))return null;
      const rn=red(S,D);
      const W=W0+1,fn=rn[0]-rn[1];
      if(fn<=0||fn>=rn[1])return null;
      if(ansS!==W+' '+fn+'/'+rn[1])return null;
      if(!okChoice(ch))return null;
      const em=eTxt.match(/자연수끼리 (\d+)\+(\d+)=(\d+), 분수끼리는 (\d+)\/(\d+)(?:으로|로) 1보다 커요\. 자연수 1을 올려서 → (\d+) (\d+)\/(\d+)/);
      if(em&&( +em[1]!==A||+em[2]!==B||+em[3]!==W0||+em[4]!==S||+em[5]!==D||+em[6]!==W||+em[7]!==fn||+em[8]!==rn[1]))return null;
      return finish([
        num('자연수 부분끼리 먼저 더해요.',A+' + '+B+' = □',W0),
        num('분수 부분은 통분해요. 두 분모를 곱해서 공통분모를 만들어요.',b+' × '+d+' = □',D),
        num('통분한 분자를 더해요. '+J(S,'은는')+' '+D+'보다 크니까 분수 부분이 1보다 커요.',(a*d)+'/'+D+' + '+(c*b)+'/'+D+' = □/'+D,S),
        pick('분수 부분이 1보다 커서 자연수 1을 올려요. 대분수로 나타내면 어떻게 될까요?','대분수로 나타내면 □',ansS,ch)
      ],ansS);
    }
    // 08-05 — (진분수)−(진분수)
    if(sk==='es:6수01-08-05'){
      const m=txt.match(/(\d+)\/(\d+) [\u2212-] (\d+)\/(\d+) = \?/);
      if(!m)return null;
      const a=+m[1],b=+m[2],c=+m[3],d=+m[4];
      const D=b*d,S=a*d-c*b;
      if(!(S>0))return null;
      const rn=red(S,D);
      if(ansS!==rn[0]+'/'+rn[1])return null;
      if(!okChoice(ch))return null;
      const em=eTxt.match(/분모를 (\d+)(?:으로|로) 통분해요\. (\d+)\/(\d+) \u2212 (\d+)\/(\d+) = (\d+)\/(\d+) → (\d+)\/(\d+)/);
      if(em&&( +em[1]!==D||+em[2]!==a*d||+em[3]!==D||+em[4]!==c*b||+em[5]!==D||+em[6]!==S||+em[7]!==D||+em[8]!==rn[0]||+em[9]!==rn[1]))return null;
      return finish([
        num('분모가 다른 분수는 통분한 뒤에 빼요. 두 분모를 곱해서 공통분모를 만들어요.',b+' × '+d+' = □',D),
        num('통분한 분자를 빼요.',(a*d)+'/'+D+' '+MINUS+' '+(c*b)+'/'+D+' = □/'+D,S),
        pick('기약분수로 나타내면 어떻게 될까요?','기약분수로 나타내면 □',ansS,ch)
      ],ansS);
    }
    // 08-06 — (대분수)−(대분수), 받아내림 없음
    if(sk==='es:6수01-08-06'){
      const m=txt.match(/(\d+) (\d+)\/(\d+) [\u2212-] (\d+) (\d+)\/(\d+) = \?/);
      if(!m)return null;
      const A=+m[1],a=+m[2],b=+m[3],B=+m[4],c=+m[5],d=+m[6];
      const W=A-B,D=b*d,S=a*d-c*b;
      if(!(W>=1&&S>0&&S<D))return null;
      const rn=red(S,D);
      if(ansS!==W+' '+rn[0]+'/'+rn[1])return null;
      if(!okChoice(ch))return null;
      const em=eTxt.match(/자연수끼리 (\d+)\u2212(\d+)=(\d+), 분수끼리는 통분해서 (\d+)\/(\d+)\u2212(\d+)\/(\d+)=(\d+)\/(\d+) → (\d+) (\d+)\/(\d+)/);
      if(em&&( +em[1]!==A||+em[2]!==B||+em[3]!==W||+em[4]!==a*d||+em[5]!==D||+em[6]!==c*b||+em[7]!==D||+em[8]!==S||+em[9]!==D||+em[10]!==W||+em[11]!==rn[0]||+em[12]!==rn[1]))return null;
      return finish([
        num('자연수 부분끼리 먼저 빼요.',A+' '+MINUS+' '+B+' = □',W),
        num('분수 부분은 통분해요. 두 분모를 곱해서 공통분모를 만들어요.',b+' × '+d+' = □',D),
        num('통분한 분자를 빼요.',(a*d)+'/'+D+' '+MINUS+' '+(c*b)+'/'+D+' = □/'+D,S),
        pick('분수 부분을 기약분수로 고쳐서 대분수로 나타내면 어떻게 될까요?','대분수로 나타내면 □',ansS,ch)
      ],ansS);
    }
    // 08-07 — (대분수)−(대분수), 받아내림 있음. 결과가 1보다 작으면 진분수 답(W=0), 크면 대분수 답
    if(sk==='es:6수01-08-07'){
      const m=txt.match(/(\d+) (\d+)\/(\d+) [\u2212-] (\d+) (\d+)\/(\d+) = \?/);
      if(!m)return null;
      const A=+m[1],a=+m[2],b=+m[3],B=+m[4],c=+m[5],d=+m[6];
      const D=b*d,borrowed=a*d+D,Sp=borrowed-c*b;
      const W=A-1-B;
      if(!(W>=0&&Sp>0))return null;
      const rn=red(Sp,D);
      const exp=W===0?rn[0]+'/'+rn[1]:W+' '+rn[0]+'/'+rn[1];
      if(ansS!==exp)return null;
      if(!okChoice(ch))return null;
      const em1=eTxt.match(/통분하면 (\d+)\/(\d+)[와과] (\d+)\/(\d+)예요/);
      if(em1&&( +em1[1]!==a*d||+em1[2]!==D||+em1[3]!==c*b||+em1[4]!==D))return null;
      const em2=eTxt.match(/(\d+) (\d+)\/(\d+) = (\d+) (\d+)\/(\d+) →/);
      if(em2&&( +em2[1]!==A||+em2[2]!==a||+em2[3]!==b||+em2[4]!==A-1||+em2[5]!==borrowed||+em2[6]!==D))return null;
      return finish([
        num('분수 부분을 통분해요. 두 분모를 곱해서 공통분모를 만들어요.',b+' × '+d+' = □',D),
        num(J(a+'/'+b,'은는')+' '+c+'/'+d+'보다 작아서 자연수 1을 빌려 와요. 빌려 온 분수 부분의 분자를 구해요.',(a*d)+' + '+D+' = □',borrowed),
        num('빌려 온 분수에서 빼요.',borrowed+'/'+D+' '+MINUS+' '+(c*b)+'/'+D+' = □/'+D,Sp),
        pick(W===0?'자연수 부분이 0이 되니까 진분수로 나타내요. 어떻게 될까요?':'이제 자연수 부분과 분수 부분을 합쳐서 대분수로 나타내면 어떻게 될까요?',W===0?'진분수로 나타내면 □':'대분수로 나타내면 □',ansS,ch)
      ],ansS);
    }
    // 08-08 — [총괄] (대분수)+(진분수), 합 > 1
    if(sk==='es:6수01-08-08'){
      const m=txt.match(/(\d+) (\d+)\/(\d+) [+\uFF0B] (\d+)\/(\d+) = \?/);
      if(!m)return null;
      const A=+m[1],a=+m[2],b=+m[3],c=+m[4],d=+m[5];
      const D=b*d,S=a*d+c*b;
      if(!(S>D&&S<2*D))return null;
      const rn=red(S,D);
      const W=A+1,fn=rn[0]-rn[1];
      if(fn<=0||fn>=rn[1])return null;
      if(ansS!==W+' '+fn+'/'+rn[1])return null;
      if(!okChoice(ch))return null;
      const em=eTxt.match(/(\d+)\/(\d+)\+(\d+)\/(\d+)=(\d+)\/(\d+)[이가] 1보다 크니 자연수로 올려요 → (\d+) (\d+)\/(\d+)/);
      if(em&&( +em[1]!==a*d||+em[2]!==D||+em[3]!==c*b||+em[4]!==D||+em[5]!==S||+em[6]!==D||+em[7]!==W||+em[8]!==fn||+em[9]!==rn[1]))return null;
      return finish([
        num('분수끼리 통분해서 더해요. 두 분모를 곱해서 공통분모를 만들어요.',b+' × '+d+' = □',D),
        num('통분한 분자를 더해요.',(a*d)+'/'+D+' + '+(c*b)+'/'+D+' = □/'+D,S),
        pick(J(S+'/'+D,'은는')+' 1보다 크니까 자연수 1을 올려요. 대분수로 나타내면 어떻게 될까요?','대분수로 나타내면 □',ansS,ch)
      ],ansS);
    }
    return null;
  }catch(e){return null;}
}

// ---- 몬스터디 5학년 단계 풀이 — stepSolG5A3 (A3조: 분수 곱셈·분수와 소수·소수 곱셈 18개 스킬) ----
// 담당(18개, 전부 es: 숫자형):
//   09-01, 09-02, 09-03, 09-04, 09-05, 09-07, 09-08, 09-09 (분수 곱셈 — 09-06 제외, BC조)
//   12-01, 12-02, 12-03, 12-05 (분수와 소수 — 12-04는 C형이라 BC조)
//   13-01, 13-02, 13-03, 13-04, 13-05, 13-06 (소수 곱셈)
// 연결 (메인 테스트본에는 적용하지 말 것 — 이 파일만 납품):
//   1) 이 함수 전체를 `function stepSol(q){` 바로 앞에 삽입한다.
//      (베이스 index.html git blob 2de47046… 기준 11324행 바로 앞.)
//   2) stepSol() 맨 앞(try 블록 첫 줄, stepSolG4A 디스패치보다 앞)에 디스패치 1줄 추가:
//      `var r=stepSolG5A3(q); if(r) return r;`
//      (베이스 기준 11326행 `var r=stepSolG4A(q); if(r) return r;` 바로 앞.)
// 단계 형식 (G3/G4와 동일):
//   숫자 단계: {text, eq, ans} — eq에 □ 하나, ans는 숫자 문자열(최대 4자리).
//   선택 단계: {text, eq, ans, choice:[...]} — eq에 □ 하나, ans는 choice 중 하나와 정확히 일치.
// 반환: {steps, final} — final은 답의 packed 숫자 인코딩 (분수: concatNum 관례,
//   대분수 "W n/d" → +(W+n+d 이어붙이기), 진분수 "n/d" → +(n+d 이어붙이기),
//   소수: 소수점을 뗀 숫자 — 기존 fracRedSteps/decFinalAny와 같은 관례).
// 의존: stripTags, J, hasJong, wbKind (index.html 최상위 스코프에 이미 있음).
//   concatNum/decFinalAny/fracRedSteps는 stepSol() 내부라 여기서 못 쓰므로 로컬로 재정의.
// 규칙:
//   - 해당 없으면 null 반환 (다른 스킬·다른 변형 가로채기 금지). 모든 분기에서 파싱한
//     값으로 답을 독립 재계산해 q.a와 대조하고, 안 맞으면 null.
//   - 단계 수 상한 4개 유지. 09-07은 가분수 분자 2개를 1·2단계로 나누고, 분모 곱은
//     4단계(선택) eq에 미리 보여줘서 4단계 안에 들임. eq는 □ 1개만 렌더링됨
//     (showStepSol eqHtml이 □를 split해 앞뒤 2조각만 쓰므로, 한 eq에 □ 2개 금지).
//   - 소수 답(13-xx, 12-01, 12-03): 정수 곱 □ → 소수점 아래 자리 수 □ → 선택 단계
//     (24h 패턴 재사용). 단, 13-04는 정수 곱이 5자리가 될 수 있어(968×34=32912)
//     곱 단계를 빼고 자리 수 □ → 선택 2단계로 함. 13-06은 정수 곱이 최대 9801이라
//     3단계를 쓰되, 만일 5자리가 나오면 자리 수 □ → 선택 2단계로 폴백.
//   - 대분수 답(09-02·09-03·09-04·09-07·09-09): 본문 숫자 가드("1 3/5"→"135")에
//     기대지 않고 스킬별로 명시 분기. 약분·대분수 변환은 마지막 선택 단계가 맡음.
//   - 단계 문장의 조사는 전부 J()로 처리. 하드코딩 조사 금지. J(x,p)는 x+조사 통째
//     반환 — 이중 삽입 금지. 분수 뒤 조사는 J()가 분자 기준으로 처리함(4915행).
function stepSolG5A3(q){
  try{
    if(!q||wbKind(q)!=='math')return null;
    const sk=q.sk;if(!sk||!(q.es||/^es:/.test(String(sk))))return null; // 오답 노트에는 q.es가 남지 않으므로 유형 이름으로도 알아본다
    const code=String(sk).replace(/^es:6수01-/,'');
    const A3={'09-01':1,'09-02':1,'09-03':1,'09-04':1,'09-05':1,'09-07':1,'09-08':1,'09-09':1,
      '12-01':1,'12-02':1,'12-03':1,'12-05':1,
      '13-01':1,'13-02':1,'13-03':1,'13-04':1,'13-05':1,'13-06':1};
    if(!A3[code])return null;
    const txt=stripTags(String(q.q||''));
    const ansS=String(q.a);
    const ch=(q.ch||[]).map(String);
    const uniq=a=>[...new Set(a.map(String))];
    const num=(text,eq,ans)=>({text,eq,ans:String(ans)});
    const pick=(text,eq,ans,choice)=>({text,eq,ans:String(ans),choice:choice.map(String)});
    const ieyo=n=>hasJong(String(n))?'이에요':'예요';
    // 로컬 gcd (전역 gcd는 stepSol 밖 5010행 함수 선언이지만, 블록 스코프 const gcd
    // 선언(5281·5338행)과 섞이지 않게 로컬로 둠).
    const gcd2=(a,b)=>{a=Math.abs(a);b=Math.abs(b);while(b){const t=a%b;a=b;b=t;}return a;};
    const fracVal=s=>{
      let m=String(s).match(/^(\d+) (\d+)\/(\d+)$/);
      if(m)return +m[1]+(+m[2])/(+m[3]);
      m=String(s).match(/^(\d+)\/(\d+)$/);
      if(m)return (+m[1])/(+m[2]);
      return NaN;
    };
    // n/d를 약분한 뒤 대분수/진분수 문자열로 (W가 0이면 진분수, 나머지가 0이면 자연수).
    const toMixed=(n,d)=>{
      const g=gcd2(n,d);n/=g;d/=g;
      const W=Math.floor(n/d),r=n%d;
      if(r===0)return String(W);
      if(W===0)return r+'/'+d;
      return W+' '+r+'/'+d;
    };
    // 답 문자열의 packed 인코딩 (기존 concatNum 관례).
    const finalFrac=s=>{
      if(/^\d+$/.test(String(s)))return +s;
      let m=String(s).match(/^(\d+) (\d+)\/(\d+)$/);
      if(m)return +(m[1]+m[2]+m[3]);
      m=String(s).match(/^(\d+)\/(\d+)$/);
      if(m)return +(m[1]+m[2]);
      return NaN;
    };
    const decFinal=s=>{
      const m=String(s).replace(/,/g,'').match(/^(\d+)(?:\.(\d+))?$/);
      if(!m)return NaN;
      return +(m[1]+(m[2]||''));
    };
    // 정수 곱 P에 소수점 아래 pl자리를 찍은 소수 문자열.
    const decStr=(P,pl)=>{
      let s=String(P);
      if(pl===0)return s;
      while(s.length<=pl)s='0'+s;
      return s.slice(0,s.length-pl)+'.'+s.slice(s.length-pl);
    };
    const finish=(steps,final)=>{
      if(!steps||steps.length<1||steps.length>4)return null;
      if(!isFinite(final))return null;
      for(const s of steps){
        if(!s||typeof s.text!=='string'||!s.text)return null;
        if(!s.eq||(String(s.eq).split('□').length-1)!==1)return null;
        if(s.choice){
          const u=uniq(s.choice);
          if(u.length<2||u.length>4||!u.includes(String(s.ans)))return null;
          for(const c of u){if(!ch.includes(c))return null;}
        }else{
          if(!/^\d+$/.test(String(s.ans))||String(s.ans).length>9)return null;
        }
      }
      return {steps,final};
    };
    // 분수 답 선택 단계 (약분·대분수 변환 마무리 공용).
    const fracPick=(P,Q,verb)=>pick(
      '이제 '+J(P+'/'+Q,'을를')+' '+verb+' 바꿔요.',
      J(P+'/'+Q,'을를')+' '+verb+' 바꾼 것은 □',
      ansS,ch);
    // 소수 답 선택 단계 (소수점 위치 마무리 공용).
    const decPick=(pl)=>pick(
      '소수점 아래 자리 수만큼 소수점을 찍어요. 보기에서 골라 봐요.',
      '소수점 아래 '+pl+'자리인 수는 □',
      ansS,ch);
    const placesStep=(s1,s2)=>num('소수점 아래 자리 수를 더해요.',s1+' + '+s2+' = □자리',s1+s2);

    // ---------- 09 분수의 곱셈 ----------
    // 09-01 / 09-05 — (단위분수)×(단위분수): 분모 곱 → 분자 곱.
    //   09-01은 띠 색칠 이야기라 칸 나누기 문장, 09-05는 bare 식이라 분모끼리 문장.
    if(code==='09-01'||code==='09-05'){
      const fs=[...txt.matchAll(/(\d+)\/(\d+)/g)].map(m=>[+m[1],+m[2]]);
      if(fs.length<2)return null;
      const d1=fs[0][1],d2=fs[1][1];
      if(fs[0][0]!==1||fs[1][0]!==1)return null;
      const D=d1*d2;
      if(Math.abs(fracVal(ansS)-1/D)>1e-9)return null;
      if(toMixed(1,D)!==ansS)return null;
      const t1=code==='09-01'
        ?'먼저 전체를 '+d1+'칸으로 나누고, 색칠한 한 칸을 다시 '+d2+'칸으로 나눠요.'
        :'분모끼리 곱해요.';
      return finish([
        num(t1,d1+' × '+d2+' = □',D),
        num('분자끼리 곱해요.','1 × 1 = □',1)
      ],finalFrac(ansS));
    }
    // 09-02 — (진분수)×(자연수): 분자 곱 → 선택(기약분수 또는 대분수).
    if(code==='09-02'){
      const m=txt.match(/(\d+)\/(\d+) × (\d+) = \?/);
      if(!m)return null;
      const n=+m[1],d=+m[2],k=+m[3],P=n*k;
      if(toMixed(P,d)!==ansS)return null;
      return finish([
        num('분자에 자연수를 곱해요. 분모는 그대로예요.',n+' × '+k+' = □',P),
        fracPick(P,d,'기약분수 또는 대분수로')
      ],finalFrac(ansS));
    }
    // 09-03 — (대분수)×(자연수): 가분수 분자 → 분자 곱 → 선택(대분수).
    if(code==='09-03'){
      const m=txt.match(/(\d+) (\d+)\/(\d+) × (\d+) = \?/);
      if(!m)return null;
      const W=+m[1],n=+m[2],d=+m[3],k=+m[4];
      const imp=W*d+n,P=imp*k;
      if(toMixed(P,d)!==ansS)return null;
      return finish([
        num('대분수를 가분수로 바꿔요.',W+' × '+d+' + '+n+' = □',imp),
        num(J(k,'을를')+' 분자에 곱해요.',imp+' × '+k+' = □',P),
        fracPick(P,d,'대분수로')
      ],finalFrac(ansS));
    }
    // 09-04 — (자연수)×(진분수): 분자 곱 → 선택(기약분수 또는 대분수).
    if(code==='09-04'){
      const m=txt.match(/(\d+) × (\d+)\/(\d+) = \?/);
      if(!m)return null;
      const k=+m[1],n=+m[2],d=+m[3],P=k*n;
      if(toMixed(P,d)!==ansS)return null;
      return finish([
        num('분자에 자연수를 곱해요. 분모는 그대로예요.',k+' × '+n+' = □',P),
        fracPick(P,d,'기약분수 또는 대분수로')
      ],finalFrac(ansS));
    }
    // 09-07 — (대분수)×(대분수): 가분수 분자 2개 → 분자 곱 → 선택(분모 곱은 선택 eq에 표시).
    if(code==='09-07'){
      const m=txt.match(/(\d+) (\d+)\/(\d+) × (\d+) (\d+)\/(\d+) = \?/);
      if(!m)return null;
      const W1=+m[1],n1=+m[2],d1=+m[3],W2=+m[4],n2=+m[5],d2=+m[6];
      const imp1=W1*d1+n1,imp2=W2*d2+n2,P=imp1*imp2,Q=d1*d2;
      if(toMixed(P,Q)!==ansS)return null;
      return finish([
        num('첫째 대분수를 가분수로 바꿔요.',W1+' × '+d1+' + '+n1+' = □',imp1),
        num('둘째 대분수를 가분수로 바꿔요.',W2+' × '+d2+' + '+n2+' = □',imp2),
        num('분자끼리 곱해요.',imp1+' × '+imp2+' = □',P),
        pick('분모끼리는 '+d1+' × '+d2+' = '+Q+ieyo(Q)+'. 이제 약분하고 대분수로 바꿔요.',
          J(P+'/'+Q,'을를')+' 약분하고 대분수로 바꾼 것은 □',ansS,ch)
      ],finalFrac(ansS));
    }
    // 09-08 — 약분을 이용한 계산: 분자 곱 → 분모 곱 → 선택(기약분수).
    if(code==='09-08'){
      const m=txt.match(/(\d+)\/(\d+) × (\d+)\/(\d+) = \?/);
      if(!m)return null;
      const n1=+m[1],d1=+m[2],n2=+m[3],d2=+m[4];
      const P=n1*n2,Q=d1*d2;
      if(toMixed(P,Q)!==ansS)return null;
      return finish([
        num('분자끼리 곱해요.',n1+' × '+n2+' = □',P),
        num('분모끼리 곱해요.',d1+' × '+d2+' = □',Q),
        fracPick(P,Q,'기약분수로')
      ],finalFrac(ansS));
    }
    // 09-09 — [총괄] (대분수)×(진분수): 가분수 분자 → 분자 곱 → 분모 곱 → 선택.
    if(code==='09-09'){
      const m=txt.match(/(\d+) (\d+)\/(\d+) × (\d+)\/(\d+) = \?/);
      if(!m)return null;
      const W=+m[1],n=+m[2],d=+m[3],n2=+m[4],d2=+m[5];
      const imp=W*d+n,P=imp*n2,Q=d*d2;
      if(toMixed(P,Q)!==ansS)return null;
      return finish([
        num('대분수를 가분수로 바꿔요.',W+' × '+d+' + '+n+' = □',imp),
        num('분자끼리 곱해요.',imp+' × '+n2+' = □',P),
        num('분모끼리 곱해요.',d+' × '+d2+' = □',Q),
        fracPick(P,Q,'기약분수 또는 대분수로')
      ],finalFrac(ansS));
    }

    // ---------- 12 분수와 소수 ----------
    // 12-01 — 분모가 10·100인 분수를 소수로: 소수 자리 수 → 선택.
    if(code==='12-01'){
      const m=txt.match(/(\d+)\/(\d+)[을를] 소수로 나타내세요/);
      if(!m)return null;
      const n=+m[1],d=+m[2];
      const pl=d===10?1:d===100?2:null;
      if(pl===null)return null;
      if(Math.abs(+ansS-n/d)>1e-9)return null;
      return finish([
        num('분모가 10이면 소수 한 자리, 100이면 소수 두 자리예요.',J(n+'/'+d,'은는')+' 소수점 아래 □자리',pl),
        pick('소수점 아래 자리 수만큼 소수점을 찍어요.',J(n+'/'+d,'을를')+' 소수로 나타낸 것은 □',ansS,ch)
      ],decFinal(ansS));
    }
    // 12-02 / 12-05 — 소수를 분수로: 분모 → 분자 → 선택(기약분수).
    if(code==='12-02'||code==='12-05'){
      const m=txt.match(/(\d+\.\d+)(을|를) (분수로|기약분수로)/);
      if(!m)return null;
      const dec=m[1],digs=dec.split('.')[1];
      if(!digs||digs.length<1||digs.length>2)return null;
      const pl=digs.length,denom=Math.pow(10,pl),numer=+digs;
      if(toMixed(numer,denom)!==ansS)return null;
      return finish([
        num('소수 한 자리 수는 분모가 10인 분수, 소수 두 자리 수는 분모가 100인 분수로 바꿔요. '+J(dec,'은는')+' 어느 쪽일까요?','분모는 □',denom),
        num('소수점 아래 숫자가 분자예요.',dec+' = □/'+denom,numer),
        gcd2(numer,denom)>1?fracPick(numer,denom,'기약분수로'):pick(J(numer+'/'+denom,'은는')+' 더 약분할 수 없어요. 이대로 기약분수예요.',J(dec,'을를')+' 기약분수로 나타낸 것은 □',ansS,ch)
      ],finalFrac(ansS));
    }
    // 12-03 — 분모가 10·100이 아닌 분수를 소수로: 100 만드는 수 → 분자 → 선택.
    if(code==='12-03'){
      const m=txt.match(/(\d+)\/(\d+)[을를] 소수로 나타내세요/);
      if(!m)return null;
      const n=+m[1],d=+m[2];
      if(100%d!==0)return null;
      const k=100/d,N2=n*k;
      if(Math.abs(+ansS-n/d)>1e-9)return null;
      return finish([
        num('분모를 100으로 만들어요.',d+' × □ = 100',k),
        num('분자에도 똑같이 곱해요.',n+' × '+k+' = □',N2),
        pick('이제 소수로 나타내요.',J(N2+'/100','을를')+' 소수로 나타낸 것은 □',ansS,ch)
      ],decFinal(ansS));
    }

    // ---------- 13 소수의 곱셈 ----------
    // 소수 곱셈 공용 파서: `A × B = ?` (A·B는 자연수 또는 소수, 순서 무관 —
    // 13-03은 `3 × 2.1`처럼 자연수가 앞에 오는 변형이 있음). int는 소수점을
    // 뗀 정수, s는 소수점 아래 자리 수.
    const decPair=()=>{
      const m=txt.match(/(\d+(?:\.\d+)?) × (\d+(?:\.\d+)?) = \?/);
      if(!m)return null;
      const pa=m[1].split('.'),pb=m[2].split('.');
      const intA=+pa.join(''),sA=pa[1]?pa[1].length:0;
      const intB=+pb.join(''),sB=pb[1]?pb[1].length:0;
      return {intA,sA,intB,sB,P:intA*intB,s:sA+sB};
    };
    // 13-01 — (소수)×(자연수): 정수 곱 → 자리 수 → 선택.
    if(code==='13-01'){
      const d=decPair();
      if(!d)return null;
      if(!((d.sA>0&&d.sB===0)||(d.sA===0&&d.sB>0)))return null;
      const {intA,intB,P,s}=d;
      if(Math.abs(+decStr(P,s)-(+ansS))>1e-9)return null;
      return finish([
        num('소수점을 무시하고 자연수처럼 곱해요.',intA+' × '+intB+' = □',P),
        num('소수점 아래 자리 수를 더해요. 자연수는 0자리예요.',d.sA+' + '+d.sB+' = □자리',s),
        pick('곱한 수 '+P+'에서 소수점을 찍어요.','소수점 아래 '+s+'자리인 수는 □',ansS,ch)
      ],decFinal(ansS));
    }
    // 13-02 — (자연수)×(소수): 정수 곱 → 자리 수 → 선택.
    if(code==='13-02'){
      const d=decPair();
      if(!d)return null;
      if(!((d.sA>0&&d.sB===0)||(d.sA===0&&d.sB>0)))return null;
      const {intA,intB,P,s}=d;
      if(Math.abs(+decStr(P,s)-(+ansS))>1e-9)return null;
      return finish([
        num('소수점을 무시하고 자연수처럼 곱해요.',intA+' × '+intB+' = □',P),
        num('소수점 아래 자리 수를 더해요. 자연수는 0자리예요.',d.sA+' + '+d.sB+' = □자리',s),
        pick('곱한 수 '+P+'에서 소수점을 찍어요.','소수점 아래 '+s+'자리인 수는 □',ansS,ch)
      ],decFinal(ansS));
    }
    // 13-03 — (소수 한 자리)×(소수 한 자리·자연수): 정수 곱 → 자리 수 합 → 선택.
    if(code==='13-03'){
      const d=decPair();
      if(!d)return null;
      // 양쪽이 모두 자연수인 변형(예: 8 × 6 — 템플릿이 소수 자릿수 0인 값을 낼 때)도
      // 허용한다. 자리 수 합은 0 + 0 = 0자리로, 소수점 아래 0자리인 수(정수)를 고른다.
      const {intA,intB,P,s}=d;
      if(Math.abs(+decStr(P,s)-(+ansS))>1e-9)return null;
      return finish([
        num('소수점을 없애고 자연수처럼 곱해요.',intA+' × '+intB+' = □',P),
        placesStep(d.sA,d.sB),
        pick('곱한 수 '+P+'에서 소수점을 찍어요.','소수점 아래 '+s+'자리인 수는 □',ansS,ch)
      ],decFinal(ansS));
    }
    // 13-04 — (소수 두 자리)×(소수): 정수 곱이 5자리가 될 수 있어 곱 단계를 빼고
    //   자리 수 합 → 선택 2단계로 함 (소수점 위치 정하기가 이 스킬의 요점).
    if(code==='13-04'){
      const d=decPair();
      if(!d)return null;
      if(d.sA===0||d.sB===0)return null;
      const {P,s}=d;
      if(Math.abs(+decStr(P,s)-(+ansS))>1e-9)return null;
      return finish([placesStep(d.sA,d.sB),decPick(s)],decFinal(ansS));
    }
    // 13-05 — 곱의 소수점 위치 규칙: 정수 곱은 문제에 주어짐 → 자리 수 합 → 선택.
    if(code==='13-05'){
      const m=txt.match(/(\d+)\.(\d+) × (\d+)\.(\d+) ?의 값은\?/);
      if(!m)return null;
      const s1=m[2].length,s2=m[4].length,s=s1+s2;
      const g=txt.match(/(\d+) × (\d+) = (\d+) ?입니다/);
      if(!g)return null;
      const P=+g[3];
      if(+g[1]*(+g[2])!==P)return null;
      if(Math.abs(+decStr(P,s)-(+ansS))>1e-9)return null;
      return finish([
        placesStep(s1,s2),
        pick('자연수끼리의 곱은 문제에 나와 있어요. 소수점만 찍으면 돼요.','소수점 아래 '+s+'자리인 수는 □',ansS,ch)
      ],decFinal(ansS));
    }
    // 13-06 — [총괄] 소수의 곱셈: 정수 곱 → 자리 수 합 → 선택.
    //   정수 곱이 5자리면(보기 밖 변형) 자리 수 합 → 선택 2단계로 폴백.
    if(code==='13-06'){
      const m=txt.match(/(\d+)\.(\d+) × (\d+)\.(\d+) = \?/);
      if(!m)return null;
      const intA=+(m[1]+m[2]),s1=m[2].length,intB=+(m[3]+m[4]),s2=m[4].length;
      const P=intA*intB,s=s1+s2;
      if(Math.abs(+decStr(P,s)-(+ansS))>1e-9)return null;
      if(P>9999)return finish([placesStep(s1,s2),decPick(s)],decFinal(ansS));
      return finish([
        num('소수점을 무시하고 자연수처럼 곱해요.',intA+' × '+intB+' = □',P),
        placesStep(s1,s2),
        pick('곱한 수 '+P+'에서 소수점을 찍어요.','소수점 아래 '+s+'자리인 수는 □',ansS,ch)
      ],decFinal(ansS));
    }
    return null;
  }catch(e){return null;}
}

// ---- 몬스터디 5학년 단계 풀이 — stepSolG5BC (BC조 23개: A형 3 + B형 1 + C형 16 + 혼합 A+C 3) ----
// 기준: town19-test-BC index.html (git blob SHA 2de47046…, town-mode.js 미변경). 업로드 금지 — 함수 파일 납품 + 검증까지만.
// 담당 스킬 (23개):
//   A형 sk() 3개: 15f(모눈 도형 넓이 — SVG 파싱, 실패 시 힌트+선택 폴백), 24a(범위 안의 수), 24d(반올림 거꾸로 찾기)
//   B형 1개: 23c(틀린 혼합 계산 찾기 — 3학년 21b 패턴의 혼합 계산 버전)
//   C형 sk() 8개: 10d, 10k, 15j, 15k, 15o, 15r, 24e, 24n
//   C형 es: 8개: 02-03, 02-04, 04-02, 07-01, 07-02, 07-03, 07-04, 12-04
//   혼합 A+C 3개: 23n, 24m, es:09-06 (계산 변형 A + "클까요, 작을까요?" 변형 C)
// 단계 형식 (G1C/G2C/G3/G4와 동일):
//   숫자 단계: {text, eq, ans} — eq에 □ 하나, ans는 숫자 문자열(최대 4자리). 기존 키패드 그대로.
//   선택 단계: {text, eq, ans, choice:[...]} — eq에 □ 하나, ans는 choice 중 하나와 정확히 일치.
// 반환: {steps, final, pic?} — final은 q.a와 같은 값(23c·15f는 바른 숫자 값).
//   pic 필수 스킬(15f·15j·15k·15o·15r)은 {pic:true}로 q.pic을 함께 보여준다.
// 연결: 함수 정의 전체를 `function stepSol(q){` 바로 앞에 삽입하고,
//   stepSol() 맨 앞(G4A 디스패치보다 앞, 숫자 전용 가드보다 앞)에 1줄 추가:
//     var r=stepSolG5BC(q); if(r) return r;
//   ※ 이 파일만 납품한다. 메인 테스트본(~/workspace/monsterdi-town19-test/)에는 적용하지 않는다.
// 의존: 전역 wbKind, J, hasJong, stripTags, nf.
// 규칙:
//   - 단계 수 1~4개. 얇은 단계(힌트+선택 1단계)는 억지로 숫자 단계를 지어내지 않는다.
//   - 숫자 단계 답은 숫자만·최대 4자리. 키패드 4자리 제한.
//   - 단계 문장의 조사는 전부 J()로 처리. 하드코딩 조사 금지.
//     J(x,p)는 x+조사 통째 반환 — 이중 삽입 금지.
//     이에요/예요·이라고/라고는 J()에 없는 쌍이라 아래 ieyo()/rago()로 처리한다
//     (분수는 분자, 그 외는 문자열 끝의 숫자로 받침 판단 — J()와 같은 기준).
//   - 해당 없으면 null 반환 (다른 스킬 가로채기 금지).
//   - 배틀 fast 모드·기존 해설 흐름 건드리지 않는다.
// 설계 근거: 조사 보고서 ~/workspace/monsterdi-town19-test/work/null-g5-survey.md (§3·§5).
//   15f는 G3 14e 전례(SVG 파싱, 실패 시 힌트+선택 폴백), 23c는 3학년 21b 패턴,
//   10k·15r·24n의 숫자 선행 단계는 "해당하는 경우의 수" 세기, 24d는 "5 이상이면 올림" + 선택 결합,
//   09-06 계산 변형은 분자 □ → 분모 □ → □/분모 3단계(G4B 28c 패턴).
function stepSolG5BC(q){
  try{
    if(!q||wbKind(q)!=='math')return null;
    const sk=q.sk;if(!sk)return null;
    const G5BC={'15f':1,'24a':1,'24d':1,'23c':1,'10d':1,'10k':1,'15j':1,'15k':1,'15o':1,'15r':1,'24e':1,'24n':1,'23n':1,'24m':1};
    const G5BCES={'02-03':1,'02-04':1,'04-02':1,'07-01':1,'07-02':1,'07-03':1,'07-04':1,'12-04':1,'09-06':1};
    let esCode=null;
    if(sk.indexOf('es:')===0){
      const em=sk.match(/^es:6수01-(\d\d-\d\d)$/);
      if(!em)return null;
      esCode=em[1];
      if(!G5BCES[esCode])return null;
    }else if(!G5BC[sk])return null;
    const txt=stripTags(String(q.q||''));
    const eTxt=stripTags(String(q.e||''));
    const ansS=String(q.a);
    const ch=(q.ch||[]).map(String);
    const uniq=a=>[...new Set(a.map(String))];
    const num=(text,eq,ans)=>({text,eq,ans:String(ans)});
    const pick=(text,eq,ans,choice)=>({text,eq,ans:String(ans),choice:choice.map(String)});
    const okChoice=c=>{const u=uniq(c);return u.length>=2&&u.length<=5&&u.includes(ansS);};
    const finish=(steps,final,flags)=>{
      if(!steps||steps.length<1||steps.length>4)return null;
      if(!(typeof final==='number'&&isFinite(final))&&!(typeof final==='string'&&final))return null;
      for(const s of steps){
        if(!s||typeof s.text!=='string'||!s.text)return null;
        if(!s.eq||(String(s.eq).split('□').length-1)!==1)return null;
        if(s.choice){
          const u=uniq(s.choice);
          if(u.length<2||u.length>5||!u.includes(String(s.ans)))return null;
        }else{
          if(!/^\d+$/.test(String(s.ans))||String(s.ans).length>9)return null;
        }
      }
      return Object.assign({steps,final},flags||{});
    };
    // 받침 판단용 마지막 읽는 숫자: 분수는 분자("b분의 a"로 읽혀 a가 끝), 그 외는 문자열 끝의 숫자.
    const readLast=x=>{const t=String(x);const fm=t.match(/(\d+)\/\d+$/);if(fm)return fm[1].slice(-1);const m=t.match(/(\d)(?!.*\d)/);return m?m[1]:t.slice(-1);};
    const ieyo=x=>hasJong(readLast(x))?'이에요':'예요';
    const rago=x=>hasJong(readLast(x))?'이라고':'라고';
    const gcd=(a,b)=>{a=Math.abs(a);b=Math.abs(b);while(b){const t=a%b;a=b;b=t;}return a;};
    const lcm=(a,b)=>a/gcd(a,b)*b;
    // 가능성을 말로 나타내기 (10k 단어 집합)
    const word10k=(f,t)=>{
      if(f===0)return '불가능하다';
      if(f===t)return '확실하다';
      if(2*f===t)return '반반이다';
      return f*2<t?'일어날 가능성이 낮다':'일어날 가능성이 높다';
    };
    // 회전판 가능성 말 (15r 단어 집합)
    const word15r=(f,t)=>{
      if(f===0)return '불가능하다';
      if(f===t)return '확실하다';
      if(2*f===t)return '반반이다';
      return f*2<t?'일어나지 않을 것 같다':'일어날 것 같다';
    };

    // 15f — 모눈종이 위 도형의 넓이 (직사각형/평행사변형/삼각형, pic 필수)
    if(sk==='15f'){
      const sm=txt.match(/^모눈 한 칸의 넓이가 1 cm²일 때, 색칠한 (직사각형|평행사변형|삼각형)의 넓이는 몇 cm²일까요\?$/);
      if(!sm)return null;
      const shape=sm[1],tri=shape==='삼각형';
      const areaN=+ansS.replace(/,/g,'');
      if(!isFinite(areaN)||areaN<=0)return null;
      // SVG 파싱: 격자선에서 원점·칸 크기, 색칠 다각형에서 밑변·높이. 실패 시 null(아래 폴백).
      const parseGrid=picS=>{
        const s=String(picS||'');
        if(s.indexOf('<svg')<0)return null;
        const pm=s.match(/<polygon[^>]*points="([^"]+)"[^>]*fill="rgba\(255,200,90/);
        if(!pm)return null;
        const pts=pm[1].trim().split(/\s+/).map(p=>p.split(',').map(Number));
        if(pts.length<3||pts.some(p=>p.length!==2||!isFinite(p[0])||!isFinite(p[1])))return null;
        const vxs=[...new Set([...s.matchAll(/<line x1="([\d.]+)" y1="[\d.]+" x2="\1" y2="[\d.]+"/g)].map(m=>+m[1]))].sort((a,b)=>a-b);
        const hys=[...new Set([...s.matchAll(/<line x1="[\d.]+" y1="([\d.]+)" x2="[\d.]+" y2="\1"/g)].map(m=>+m[1]))].sort((a,b)=>a-b);
        if(vxs.length<2||hys.length<2)return null;
        const cellX=Math.min(...vxs.slice(1).map((v,i)=>v-vxs[i]));
        const cellY=Math.min(...hys.slice(1).map((v,i)=>v-hys[i]));
        if(!(cellX>0)||cellX!==cellY)return null;
        const cell=cellX,x0=vxs[0],y0=hys[0];
        const cp=pts.map(p=>[(p[0]-x0)/cell,(p[1]-y0)/cell]);
        for(const c of cp){if(Math.abs(c[0]-Math.round(c[0]))>0.02||Math.abs(c[1]-Math.round(c[1]))>0.02)return null;}
        const ix=cp.map(p=>Math.round(p[0])),iy=cp.map(p=>Math.round(p[1]));
        const h=Math.max(...iy)-Math.min(...iy);
        let base=0;
        for(let i=0;i<ix.length;i++){const j=(i+1)%ix.length;if(iy[i]===iy[j])base=Math.max(base,Math.abs(ix[j]-ix[i]));}
        if(!(h>0)||!(base>0))return null;
        return {base,h};
      };
      const g=parseGrid(q.pic);
      if(g){
        const area=tri?g.base*g.h/2:g.base*g.h;
        if(area!==areaN||(tri&&(g.base*g.h)%2!==0))return null;
        if(String(g.base).length>4||String(g.h).length>4||String(area).length>4)return null;
        if(tri){
          return finish([
            num('그림에서 밑변을 세어 봐요.','밑변은 □칸',g.base),
            num('높이를 세어 봐요.','높이는 □칸',g.h),
            num('삼각형의 넓이는 밑변 × 높이 ÷ 2예요.',g.base+' × '+g.h+' ÷ 2 = □',area)
          ],area,{pic:true});
        }
        return finish([
          num('그림에서 밑변을 세어 봐요.','밑변은 □칸',g.base),
          num('높이를 세어 봐요.','높이는 □칸',g.h),
          num('밑변과 높이를 곱하면 넓이가 돼요.',g.base+' × '+g.h+' = □',area)
        ],area,{pic:true});
      }
      // 폴백 (G3 14e 전례): 파싱 실패 시 힌트+선택 1단계
      if(!okChoice(ch))return null;
      const hint=tri?'밑변과 높이를 세어 (밑변 × 높이 ÷ 2)로 구해요. 그림을 잘 보고 넓이를 골라 봐요.':'밑변과 높이(칸 수)를 세어 곱해요. 그림을 잘 보고 넓이를 골라 봐요.';
      return finish([pick(hint,'색칠한 '+shape+'의 넓이는 □ cm²',ansS,ch)],ansS,{pic:true});
    }

    // 24a — 이상·이하·초과·미만 범위 안의 수 (얇음: 힌트+선택 1단계)
    if(sk==='24a'){
      const m=txt.match(/^(\d+) (이상|초과) (\d+) (이하|미만)인 수는\?$/);
      if(!m||!okChoice(ch))return null;
      const lo=+m[1],loW=m[2],hi=+m[3],hiW=m[4];
      const start=loW==='이상'?lo:lo+1,end=hiW==='이하'?hi:hi-1;
      if(!(start<=end))return null;
      const aN=+ansS;
      if(aN<start||aN>end)return null;
      const inRange=ch.filter(c=>{const v=+c;return v>=start&&v<=end;});
      if(inRange.length!==1||inRange[0]!==ansS)return null;
      const hint=J(lo,'은는')+' '+(loW==='이상'?'포함하고':'포함하지 않고')+', '+J(hi,'은는')+' '+(hiW==='이하'?'포함해요':'포함하지 않아요')+'. 그래서 '+start+'부터 '+end+'까지의 수 중에서 골라 봐요.';
      return finish([pick(hint,txt.replace(/\?$/,' □'),ansS,ch)],ansS);
    }

    // 24d — 반올림하여 나타낸 수 거꾸로 찾기 (숫자 단계 + 선택 결합)
    if(sk==='24d'){
      const m=txt.match(/^반올림하여 (십|백)의 자리까지 나타내면 ([\d,]+)이 되는 수는\?$/);
      if(!m||!okChoice(ch))return null;
      const place=m[1],T=m[2],Tn=+T.replace(/,/g,'');
      const unit=place==='십'?10:100;
      const rnd=n=>Math.floor((n+unit/2)/unit)*unit;
      if(rnd(Tn)!==Tn)return null;
      const aN=+ansS.replace(/,/g,'');
      if(rnd(aN)!==Tn)return null;
      const good=ch.filter(c=>rnd(+c.replace(/,/g,''))===Tn);
      if(good.length!==1||good[0]!==ansS)return null;
      return finish([
        num('반올림할 때 바로 아래 자리 숫자를 보고 올릴지 버릴지 정해요. 올리려면 바로 아래 자리 숫자가 몇 이상이어야 할까요?','바로 아래 자리 숫자가 □ 이상이면 올려요.',5),
        pick('보기의 수들을 '+place+'의 자리까지 반올림해 봐요. '+J(T,'이가')+' 되는 수를 골라 봐요.','반올림하여 '+place+'의 자리까지 나타내면 '+J(T,'이가')+' 되는 수는 □',ansS,ch)
      ],ansS);
    }

    // 23c — 틀린 혼합 계산 찾기 (21b 패턴의 혼합 계산 버전)
    if(sk==='23c'){
      if(txt!=='계산이 틀린 식을 찾아보세요.')return null;
      if(ch.length!==4||!okChoice(ch))return null;
      // 혼합 계산식 평가기: + − × ÷ 와 괄호, 정수만. 나눗셈은 나누어떨어질 때만.
      const evalMixed=s=>{
        const src=String(s).replace(/,/g,'').replace(/\s+/g,'');
        let i=0;
        const peek=()=>src[i];
        const pNum=()=>{const mm=/^\d+/.exec(src.slice(i));if(!mm)return null;i+=mm[0].length;return +mm[0];};
        const factor=()=>{
          if(peek()==='('){i++;const v=expr();if(v===null||peek()!==')')return null;i++;return v;}
          return pNum();
        };
        const term=()=>{
          let v=factor();if(v===null)return null;
          while(peek()==='×'||peek()==='÷'){
            const op=src[i++];const r=factor();if(r===null)return null;
            if(op==='×')v=v*r;
            else{if(r===0||v%r!==0)return null;v=v/r;}
          }
          return v;
        };
        const expr=()=>{
          let v=term();if(v===null)return null;
          while(peek()==='+'||peek()==='−'||peek()==='-'){
            const op=src[i++];const r=term();if(r===null)return null;
            v=op==='+'?v+r:v-r;
          }
          return v;
        };
        const v=expr();
        if(v===null||i!==src.length||!Number.isInteger(v))return null;
        return v;
      };
      const parseEqS=s=>{const mm=String(s).match(/^(.*)=\s*(-?[\d,]+)$/);if(!mm)return null;return{lhs:mm[1].trim(),w:+mm[2].replace(/,/g,'')};};
      const ps=ch.map(c=>{const p=parseEqS(c);if(!p)return null;const v=evalMixed(p.lhs);if(v===null)return null;return{lhs:p.lhs,w:p.w,v};});
      if(ps.some(p=>!p))return null;
      let wrong=0,wi=-1;
      for(let i=0;i<4;i++){if(ps[i].v!==ps[i].w){wrong++;wi=i;}}
      if(wrong!==1||ch[wi]!==ansS)return null;
      const steps=[];
      for(let i=0;i<2;i++){
        if(ps[i].v<0||ps[i].v>9999)return null;
        steps.push(num('보기 '+(i+1)+'의 = 왼쪽을 계산해요. 맞는지 틀린지는 나중에 정해요.',ps[i].lhs+' = □',ps[i].v));
      }
      steps.push(pick('각 식의 왼쪽을 계산해 오른쪽과 비교해요. 두 값이 서로 다른 식은 어느 것인가요?','계산이 틀린 식은 □',ansS,ch));
      return finish(steps,ansS);
    }

    // 10d — 선대칭도형과 점대칭도형 구분 (힌트+선택 1단계)
    if(sk==='10d'){
      if(!okChoice(ch))return null;
      let hint=null;
      if(txt==='선대칭도형도 되고 점대칭도형도 되는 것은?')hint='접어서 겹치면 선대칭도형, 180° 돌려서 겹치면 점대칭도형이에요. 두 가지 모두 되는 도형을 골라 봐요.';
      else if(txt==='선대칭도형이지만 점대칭도형이 아닌 것은?')hint='접어서 겹치면 선대칭도형이에요. 180° 돌려서는 겹치지 않는 도형을 골라 봐요.';
      else if(txt==='점대칭도형이지만 선대칭도형이 아닌 것은?')hint='180° 돌려서 겹치면 점대칭도형이에요. 접어서는 겹치지 않는 도형을 골라 봐요.';
      else return null;
      return finish([pick(hint,txt.replace(/\?$/,' □'),ansS,ch)],ansS);
    }

    // 10k — 가능성을 말로 나타내기 (해당하는 경우의 수 □ → 말 고르기)
    if(sk==='10k'){
      let F=null,T=null,m;
      if((m=txt.match(/^(\S+) 공 (\d+)개, (\S+) 공 (\d+)개가 들어 있는 주머니에서 (\S+) 공을 꺼낼 가능성을 말로 나타내면\?$/))){
        const c1=m[1],n1=+m[2],c2=m[3],n2=+m[4],tg=m[5];
        if(tg!==c1&&tg!==c2)return null;
        F=tg===c1?n1:n2;T=n1+n2;
      }else if(/^동전을 한 번 던질 때 (앞면|뒷면)이 나올 가능성을 말로 나타내면\?$/.test(txt)){F=1;T=2;}
      else if(txt==='동전을 던졌을 때 앞면과 뒷면 중 하나가 나올 가능성을 말로 나타내면?'){F=2;T=2;}
      else if((m=txt.match(/^(\d+)부터 (\d+)까지 적힌 카드에서 한 장을 뽑을 때 (\d+)이 나올 가능성을 말로 나타내면\?$/))){
        const lo=+m[1],hi=+m[2],tg=+m[3];
        T=hi-lo+1;F=(tg>=lo&&tg<=hi)?1:0;
      }else if((m=txt.match(/^(\d+)부터 (\d+)까지 적힌 카드에서 한 장을 뽑을 때 (\d+) 이하가 나올 가능성을 말로 나타내면\?$/))){
        const lo=+m[1],hi=+m[2],tg=+m[3];
        T=hi-lo+1;F=Math.max(0,Math.min(tg,hi)-lo+1);
      }else if((m=txt.match(/^주사위를 한 번 굴릴 때 눈의 수가 (\d+)이 나올 가능성을 말로 나타내면\?$/))){
        const n=+m[1];F=(n>=1&&n<=6)?1:0;T=6;
      }else if((m=txt.match(/^주사위를 한 번 굴릴 때 눈의 수가 (\d+) 이하로 나올 가능성을 말로 나타내면\?$/))){
        const n=+m[1];F=Math.min(n,6);T=6;
      }else if(/^주사위를 한 번 굴릴 때 (짝수|홀수)가 나올 가능성을 말로 나타내면\?$/.test(txt)){F=3;T=6;}
      else if((m=txt.match(/^(\S+) 공만 들어 있는 주머니에서 (\S+) 공을 꺼낼 가능성을 말로 나타내면\?$/))){
        F=m[1]===m[2]?1:0;T=1;
      }
      const eqQ=txt.replace(/\?$/,' □');
      if(!okChoice(ch))return null;
      if(F===null){
        // 폴백: 파싱 안 되는 변형은 힌트+선택 1단계
        return finish([pick('가능성은 불가능하다 → 일어날 가능성이 낮다 → 반반이다 → 일어날 가능성이 높다 → 확실하다 순서로 커져요. 해당하는 경우가 전체의 얼마나 되는지 생각하고 골라 봐요.',eqQ,ansS,ch)],ansS);
      }
      if(!(T>0)||F<0||F>T)return null;
      if(word10k(F,T)!==ansS)return null;
      return finish([
        num('해당하는 경우가 몇 가지인지 세어 봐요.','해당하는 경우는 모두 □가지',F),
        pick('전체 '+T+'가지 중 해당하는 경우가 '+F+'가지예요. 절반이면 \'반반이다\', 절반보다 많으면 \'일어날 가능성이 높다\', 적으면 \'일어날 가능성이 낮다\'예요. 0가지면 \'불가능하다\', 전부면 \'확실하다\'예요.',eqQ,ansS,ch)
      ],ansS);
    }

    // 15j·15k — 선대칭/점대칭도형 고르기(그림) (힌트+선택 1단계, pic 필수)
    if(sk==='15j'||sk==='15k'){
      if(!okChoice(ch)||!q.pic)return null;
      const isLine=sk==='15j';
      const neg=txt.indexOf('아닌 것')>=0;
      const want=isLine?(neg?'선대칭도형이 아닌 것은 어느 것일까요?':'선대칭도형인 것은 어느 것일까요?'):(neg?'점대칭도형이 아닌 것은 어느 것일까요?':'점대칭도형인 것은 어느 것일까요?');
      if(txt!==want)return null;
      let hint;
      if(isLine)hint=neg?'한 직선으로 접었을 때 완전히 겹치면 선대칭도형이에요. 접어도 겹치지 않는 도형을 그림에서 골라 봐요.':'한 직선으로 접었을 때 완전히 겹치면 선대칭도형이에요. 그림을 잘 보고 골라 봐요.';
      else hint=neg?'한 점을 중심으로 180° 돌렸을 때 처음 도형과 완전히 겹치면 점대칭도형이에요. 돌려도 겹치지 않는 도형을 그림에서 골라 봐요.':'한 점을 중심으로 180° 돌렸을 때 처음 도형과 완전히 겹치면 점대칭도형이에요. 그림을 잘 보고 골라 봐요.';
      return finish([pick(hint,txt.replace(/ 어느 것일까요\?$/,' □'),ansS,ch)],ansS,{pic:true});
    }

    // 15o — 정육면체의 전개도 고르기(그림) (힌트+선택 1단계, pic 필수)
    if(sk==='15o'){
      if(!okChoice(ch)||!q.pic)return null;
      const neg=txt.indexOf('되지 않는')>=0;
      const want=neg?'접었을 때 정육면체가 되지 않는 전개도는 어느 것일까요?':'접었을 때 정육면체가 되는 전개도는 어느 것일까요?';
      if(txt!==want)return null;
      const hint=neg?'접었을 때 여섯 면이 서로 겹치지 않고 빈 곳이 없어야 정육면체가 돼요. 겹치는 면이 생기거나 빈 곳이 생기는 전개도를 그림에서 골라 봐요.':'접었을 때 여섯 면이 서로 겹치지 않고 빈 곳이 없어야 정육면체가 돼요. 그림을 잘 보고 골라 봐요.';
      return finish([pick(hint,txt.replace(/ 어느 것일까요\?$/,' □'),ansS,ch)],ansS,{pic:true});
    }

    // 15r — 회전판 가능성을 말로(그림) (파란 칸 수 □ → 말 고르기, pic 필수)
    if(sk==='15r'){
      if(txt!=='회전판을 돌릴 때 화살이 파란색에 멈출 가능성을 알맞은 말로 나타내세요. (모든 칸의 크기가 같아요.)')return null;
      if(!okChoice(ch)||!q.pic)return null;
      const s=String(q.pic);
      const blue=(s.match(/<path[^>]*fill="#42a5f5"/g)||[]).length;
      const cream=(s.match(/<path[^>]*fill="#fff4d6"/g)||[]).length;
      const N=blue+cream,B=blue;
      if(!(N>=2)||B<0||B>N)return null;
      const em=eTxt.match(/전체 (\d+)칸 중 (\d+)칸/);
      if(em&&( +em[1]!==N||+em[2]!==B))return null;
      if(eTxt.indexOf('파란색 칸이 없으니까')>=0&&B!==0)return null;
      if(eTxt.indexOf('모두 파란색이니까')>=0&&B!==N)return null;
      if(word15r(B,N)!==ansS)return null;
      return finish([
        num('파란색 칸을 세어 봐요.','파란색 칸은 모두 □칸',B),
        pick('전체 '+N+'칸 중 파란색이 '+B+'칸이에요. 절반보다 많으면 \'일어날 것 같다\', 절반이면 \'반반이다\', 절반보다 적으면 \'일어나지 않을 것 같다\'예요. 없으면 \'불가능하다\', 모두 파란색이면 \'확실하다\'예요.','회전판을 돌릴 때 화살이 파란색에 멈출 가능성은 □',ansS,ch)
      ],ansS,{pic:true});
    }

    // 24e — 곱하는 수에 따라 달라지는 곱의 크기 (힌트+선택 1단계)
    if(sk==='24e'){
      const m=txt.match(/^(.+?) × (.+?)의 계산 결과는 (.+?)[와과] 비교해 어떻게 될까요\?$/);
      if(!m||!okChoice(ch))return null;
      const base=m[1],mult=m[2],cmp=m[3];
      if(base!==cmp)return null;
      const parseVal=v=>{const fm=String(v).match(/^(\d+)\/(\d+)$/);if(fm)return{n:+fm[1],d:+fm[2]};if(/^\d+$/.test(String(v)))return{n:+v,d:1};return null;};
      const mv=parseVal(mult);
      if(!mv||mv.d===0)return null;
      const word=mv.n<mv.d?'작아져요':mv.n===mv.d?'같아요':'커져요';
      if(word!==ansS)return null;
      return finish([pick('1보다 작은 수를 곱하면 작아지고, 1을 곱하면 같고, 1보다 큰 수를 곱하면 커져요. 곱하는 수 '+J(mult,'은는')+' 1보다 큰지 작은지 생각해 봐요.',base+' × '+mult+'의 계산 결과는 '+J(base,'와과')+' 비교해 □',ansS,ch)],ansS);
    }

    // 24n — 사건의 가능성을 수로 나타내기 (해당하는 경우의 수 □ → 사건 고르기)
    if(sk==='24n'){
      const tm=txt.match(/^다음 중 일어날 가능성을 수로 나타내면 (.+)인 것은\?$/);
      if(!tm||!okChoice(ch))return null;
      const target=tm[1];
      const ev=ansS;
      let F=null,T=null,m;
      if((m=ev.match(/^주사위를 굴리면 눈이 (\d+)이 나온다$/))){const n=+m[1];F=(n>=1&&n<=6)?1:0;T=6;}
      else if((m=ev.match(/^주사위를 굴리면 눈이 (\d+) 이하가 나온다$/))){const n=+m[1];F=Math.max(0,Math.min(n,6));T=6;}
      else if((m=ev.match(/^주사위를 굴리면 눈이 (\d+) 또는 (\d+)가 나온다$/))){const a=+m[1],b=+m[2];if(a===b)return null;F=[a,b].filter(x=>x>=1&&x<=6).length;T=6;}
      else if((m=ev.match(/^주사위를 굴리면 눈이 (\d+)의 배수가 나온다$/))){const n=+m[1];if(n<1)return null;F=Math.floor(6/n);T=6;}
      else if((m=ev.match(/^1부터 (\d+)까지 적힌 카드 중 한 장을 뽑으면 (\d+)가 나온다$/))){const N=+m[1],tg=+m[2];F=(tg>=1&&tg<=N)?1:0;T=N;}
      else if((m=ev.match(/^1부터 (\d+)까지 적힌 카드 중 한 장을 뽑으면 홀수가 나온다$/))){const N=+m[1];F=Math.ceil(N/2);T=N;}
      else if((m=ev.match(/^1부터 (\d+)까지 적힌 카드 중 한 장을 뽑으면 짝수가 나온다$/))){const N=+m[1];F=Math.floor(N/2);T=N;}
      else if((m=ev.match(/^(\S+) 공만 들어 있는 주머니에서 (\S+) 공을 꺼낸다$/))){F=m[1]===m[2]?1:0;T=1;}
      else if(/^동전을 던지면 (숫자|그림) 면이 나온다$/.test(ev)){F=1;T=2;}
      const eqQ='다음 중 일어날 가능성을 수로 나타내면 '+target+'인 것은 □';
      if(F===null){
        // 폴백: 파싱 안 되는 사건은 힌트+선택 1단계
        return finish([pick('하나도 없으면 0, 꼭 절반이면 1/2, 모두 해당하면 1이에요. 보기마다 따져 봐요.',eqQ,ansS,ch)],ansS);
      }
      let okT=false;
      if(target==='1')okT=F===T;
      else if(target==='0')okT=F===0;
      else{const fm=target.match(/^(\d+)\/(\d+)$/);if(fm)okT=F*(+fm[2])===T*(+fm[1]);}
      if(!okT)return null;
      return finish([
        num('해당하는 경우가 몇 가지인지 세어 봐요.','해당하는 경우는 모두 □가지',F),
        pick('전체 '+T+'가지 중 해당하는 경우가 '+F+'가지예요. 가능성을 수로 나타내면 '+J(target,'이가')+' 되는 사건을 골라 봐요.',eqQ,ansS,ch)
      ],ansS);
    }

    // 23n — 둘레가 같은 직사각형의 넓이 비교 (가의 넓이 □ → 나의 넓이 □ → 고르기)
    if(sk==='23n'){
      const m=txt.match(/^둘레가 (\d+) cm로 같은 직사각형 가\(가로 (\d+) cm, 세로 (\d+) cm\)와 나\(가로 (\d+) cm, 세로 (\d+) cm\) 중 넓이가 더 (넓은|좁은) 것은\?$/);
      if(!m||!okChoice(ch))return null;
      const P=+m[1],gw=+m[2],gh=+m[3],nw=+m[4],nh=+m[5],dir=m[6];
      if(2*(gw+gh)!==P||2*(nw+nh)!==P)return null;
      const A1=gw*gh,A2=nw*nh;
      if(A1===A2)return null;
      const win=dir==='넓은'?(A1>A2?'가':'나'):(A1<A2?'가':'나');
      if(win!==ansS)return null;
      return finish([
        num('가의 넓이를 먼저 구해요.','가의 넓이는 □ cm²',A1),
        num('나의 넓이를 구해요.','나의 넓이는 □ cm²',A2),
        pick('둘레가 같아도 넓이는 달라요. 넓이가 더 '+dir+' 직사각형을 골라 봐요.','넓이가 더 '+dir+' 것은 □',ansS,ch)
      ],ansS);
    }

    // 24m — 두 모둠의 평균 비교 (가 평균 □ → 나 평균 □ → 고르기)
    if(sk==='24m'){
      const m=txt.match(/^가 모둠 (\d+)명의 점수 합은 (\d+)점, 나 모둠 (\d+)명의 점수 합은 (\d+)점이에요\. 평균 점수가 더 높은 모둠은\?$/);
      if(!m||!okChoice(ch))return null;
      const n1=+m[1],s1=+m[2],n2=+m[3],s2=+m[4];
      if(s1%n1!==0||s2%n2!==0)return null;
      const a1=s1/n1,a2=s2/n2;
      if(a1===a2)return null;
      const win=a1>a2?'가 모둠':'나 모둠';
      if(win!==ansS)return null;
      return finish([
        num('평균은 점수 합을 인원 수로 나눈 값이에요. 가 모둠의 평균을 구해 봐요.','가 모둠의 평균은 □점',a1),
        num('나 모둠의 평균을 구해 봐요.','나 모둠의 평균은 □점',a2),
        pick('합이 아니라 평균을 비교해요. 평균 점수가 더 높은 모둠을 골라 봐요.','평균 점수가 더 높은 모둠은 □',ansS,ch)
      ],ansS);
    }

    // ---- es: 스킬 ----
    // es:02-03 — 수직선에 수의 범위 나타내기 (힌트+선택 1단계)
    if(esCode==='02-03'){
      const m=txt.match(/^수직선에 (\d+)[은는] ([●○])\((?:색칠한 점|빈 점)\), (\d+)[은는] ([●○])\((?:색칠한 점|빈 점)\)으로 나타내고 그 사이를 이었습니다\. 나타낸 수의 범위는\?$/);
      if(!m||!okChoice(ch))return null;
      const L=+m[1],dL=m[2],R=+m[3],dR=m[4];
      if(!(L<R))return null;
      const exp=L+' '+(dL==='●'?'이상':'초과')+' '+R+' '+(dR==='●'?'이하':'미만');
      if(exp!==ansS)return null;
      return finish([pick('●(색칠한 점)은 그 수를 포함해서 이상·이하, ○(빈 점)은 포함하지 않아서 초과·미만이에요. 왼쪽 점은 작은 수, 오른쪽 점은 큰 수예요. 두 점에 각각 적용해 봐요.','나타낸 수의 범위는 □',ansS,ch)],ansS);
    }

    // es:02-04 — 실생활에서 수의 범위 활용 (힌트+선택 1단계)
    if(esCode==='02-04'){
      if(!okChoice(ch))return null;
      let m=txt.match(/^정원이 (\d+)명인 승강기가 있습니다\. 한 번에 탈 수 있는 사람 수의 범위는\?$/);
      if(m){
        const N=+m[1];
        if(ansS!==N+'명 이하')return null;
        return finish([pick('정원이 '+N+'명이면 '+N+'명까지 탈 수 있어요. '+J(N+'명','은는')+' 탈 수 있는 사람 수에 포함될까요? 포함되면 \'이하\', 포함되지 않으면 \'미만\'이에요.','한 번에 탈 수 있는 사람 수의 범위는 □',ansS,ch)],ansS);
      }
      m=txt.match(/^키가 (\d+) cm 이상인 사람만 탈 수 있는 놀이 기구가 있습니다\. 탈 수 있는 키의 범위는\?$/);
      if(!m)return null;
      const H=+m[1];
      if(ansS!==H+' cm 이상')return null;
      return finish([pick('키가 '+H+' cm 이상인 사람만 탈 수 있어요. '+H+' cm인 사람도 탈 수 있을까요? 탈 수 있으면 \'이상\', 탈 수 없으면 \'초과\'예요.','탈 수 있는 키의 범위는 □',ansS,ch)],ansS);
    }

    // es:04-02 — 공약수 구하기 (A ÷ ans □ → 고르기)
    if(esCode==='04-02'){
      const m=txt.match(/^다음 중 (\d+)[와과] (\d+)의 공약수인 것은\?$/);
      if(!m||!okChoice(ch))return null;
      const A=+m[1],B=+m[2],aN=+ansS;
      if(!(aN>1)||A%aN!==0||B%aN!==0)return null;
      const good=ch.filter(c=>{const v=+c;return v>0&&A%v===0&&B%v===0;});
      if(good.length!==1||good[0]!==ansS)return null;
      return finish([
        num('두 수를 모두 나누어떨어지게 하는 수가 공약수예요. '+J(A,'을를')+' '+J(aN,'이로')+' 나누어 봐요.',A+' ÷ '+aN+' = □',A/aN),
        pick('이제 '+J(B,'을를')+' '+J(aN,'이로')+' 나누어떨어지는지 확인해 봐요. 두 수 모두 나누어떨어지게 하는 수를 골라 봐요.',J(A,'와과')+' '+B+'의 공약수는 □',ansS,ch)
      ],ansS);
    }

    // es:07-01·07-04 — 분모가 다른 두 진분수의 크기 비교 (통분한 분자 □ → 고르기)
    if(esCode==='07-01'||esCode==='07-04'){
      const dir=esCode==='07-01'?'큰':'작은';
      const m=txt.match(/^(\d+)\/(\d+)[와과] (\d+)\/(\d+) 중 더 (큰|작은) 수는(?: 무엇인가요)?\?$/);
      if(!m||!okChoice(ch))return null;
      if(m[5]!==dir)return null;
      const a1=+m[1],d1=+m[2],a2=+m[3],d2=+m[4];
      const f1=a1+'/'+d1,f2=a2+'/'+d2;
      const D=lcm(d1,d2),n1=a1*(D/d1),n2=a2*(D/d2);
      if(n1===n2)return null;
      const win=dir==='큰'?(n1>n2?f1:f2):(n1<n2?f1:f2);
      if(win!==ansS)return null;
      return finish([
        num('분모를 '+J(D,'이로')+' 통분해 분자를 비교해요.',f1+' = □/'+D,n1),
        pick(J(f2,'은는')+' 분모 '+J(D,'이로')+' 통분하면 분자가 '+n2+ieyo(n2)+'. 통분한 분자가 더 '+dir+' 쪽을 골라 봐요.',J(f1,'와과')+' '+f2+' 중 더 '+dir+' 수는 □',ansS,ch)
      ],ansS);
    }

    // es:07-02 — 대분수가 포함된 크기 비교 (자연수 부분 □ → 고르기)
    if(esCode==='07-02'){
      const m=txt.match(/^(\d+) (\d+)\/(\d+)[와과] (\d+) (\d+)\/(\d+) 중 더 큰 수는\?$/);
      if(!m||!okChoice(ch))return null;
      const w1=+m[1],a1=+m[2],d1=+m[3],w2=+m[4],a2=+m[5],d2=+m[6];
      const m1=w1+' '+a1+'/'+d1,m2=w2+' '+a2+'/'+d2;
      if(w1===w2)return null; // 자연수 부분이 같으면 분수 부분 비교가 필요 — 이 변형은 미대응(null)
      const win=w1>w2?m1:m2;
      if(win!==ansS)return null;
      return finish([
        num('대분수는 자연수 부분부터 비교해요.','두 대분수의 자연수 부분 중 더 큰 수는 □',Math.max(w1,w2)),
        pick('자연수 부분이 더 큰 쪽이 더 커요. 골라 봐요.',J(m1,'와과')+' '+m2+' 중 더 큰 수는 □',ansS,ch)
      ],ansS);
    }

    // es:07-03 — 세 분수의 크기 비교 (가장 작은 분모 □ → 고르기)
    if(esCode==='07-03'){
      const m=txt.match(/^(\d+)\/(\d+), (\d+)\/(\d+), (\d+)\/(\d+) 중 가장 큰 수는\?$/);
      if(!m||!okChoice(ch))return null;
      const a1=+m[1],d1=+m[2],a2=+m[3],d2=+m[4],a3=+m[5],d3=+m[6];
      if(!(a1===a2&&a2===a3))return null;
      const fs=[a1+'/'+d1,a2+'/'+d2,a3+'/'+d3],ds=[d1,d2,d3];
      if(new Set(ds).size!==3)return null;
      const minD=Math.min(...ds);
      const win=fs[ds.indexOf(minD)];
      if(win!==ansS)return null;
      return finish([
        num('분자가 같으면 분모가 작을수록 커요.','분모가 가장 작은 분수의 분모는 □',minD),
        pick('분자가 같으면 분모가 작을수록 커요. 분모가 가장 작은 분수를 골라 봐요.',fs.join(', ')+' 중 가장 큰 수는 □',ansS,ch)
      ],ansS);
    }

    // es:12-04 — 분수와 소수의 크기 비교 (분수 → 소수 첫째 자리 □ → 고르기)
    if(esCode==='12-04'){
      const m=txt.match(/^(\d+)\/(\d+)[와과] (0\.\d+) 중 더 큰 수는\?$/);
      if(!m||!okChoice(ch))return null;
      const a=+m[1],b=+m[2],dec=m[3];
      if(b!==10)return null; // 분모 10만 대응 (60씨드 전수 확인)
      const dec100=Math.round(+dec*100),frac100=a*10;
      if(frac100===dec100)return null;
      const f=a+'/'+b;
      const win=frac100>dec100?f:dec;
      if(win!==ansS)return null;
      const two='0.'+a+'0';
      return finish([
        num('분수를 소수로 바꾸어 비교해요.',f+' = 0.□',a),
        pick(J(f,'은는')+' 0.'+a+ieyo('0.'+a)+'. 소수 두 자리로 맞추면 '+two+'이에요. '+J(two,'와과')+' '+dec+' 중 더 큰 수를 골라 봐요.',J(f,'와과')+' '+dec+' 중 더 큰 수는 □',ansS,ch)
      ],ansS);
    }

    // es:09-06 — (진분수)×(진분수): 계산 변형 A + "클까요, 작을까요?" 변형 C
    if(esCode==='09-06'){
      // 변형① 계산: 분자 □ → 분모 □ → □/분모 (G4B 28c 패턴)
      let m=txt.match(/^(\d+)\/(\d+) × (\d+)\/(\d+) = \?$/);
      if(m){
        const a1=+m[1],d1=+m[2],a2=+m[3],d2=+m[4];
        const n=a1*a2,D=d1*d2;
        if(ansS!==n+'/'+D)return null; // 약분된 답이 나오면 미대응(null)
        if(String(n).length>4||String(D).length>4)return null;
        return finish([
          num('분자끼리 곱해요.',a1+' × '+a2+' = □',n),
          num('분모끼리 곱해요.',d1+' × '+d2+' = □',D),
          num('분자는 '+n+(hasJong(String(n))?'이고':'고')+' 분모는 '+D+ieyo(D)+'. 답을 써 봐요.','□/'+D,n)
        ],ansS);
      }
      // 변형② 비교: 힌트+선택 1단계
      m=txt.match(/^(\d+) × (\d+)\/(\d+) ?의 값은 (\d+)보다 클까요, 작을까요\?$/);
      if(!m||!okChoice(ch))return null;
      const N=+m[1],a=+m[2],b=+m[3],N2=+m[4];
      if(N!==N2||a===b)return null;
      const word=a<b?'작다':'크다';
      if(ansS!==N+'보다 '+word)return null;
      const fr=a+'/'+b;
      return finish([pick('1보다 작은 분수를 곱하면 원래 수보다 작아지고, 1보다 큰 분수를 곱하면 커져요. '+J(fr,'은는')+' 1보다 큰지 작은지 생각해 봐요.',N+' × '+fr+'의 값은 □',ansS,ch)],ansS);
    }

    return null;
  }catch(e){return null;}
}

// 6학년 A1팀: 분수의 나눗셈 es: (10 몫을 분수로 4개 + 11 분수의 나눗셈 9개)
//   설계 근거: ~/workspace/monsterdi-town20-test/work/null-g6-survey.md §3 A-1.
//   대분수 답(10-03·10-04·11-05·11-07·11-08·11-10)은 자연수 부분 □ → 분자 □ → 분모 □
//   3단계로 받고, 본문 숫자 가드("5 1/3"→"513")에 기대지 않고 스킬별로 명시 분기한다.
//   11-08은 가분수 변환·분자 곱·분모 곱 3단계에 약분+대분수 변환까지 숫자 단계로 하면
//   4단계 상한을 넘겨서, 마지막 단계만 선택 단계({choice: q.ch})로 받는다.
//   연결: 이 함수 전체를 `function stepSol(q){` 바로 앞에 삽입하고,
//   stepSol() 맨 앞(G5A1 디스패치보다 앞, 숫자 전용 가드보다 앞)에
//   `var r=stepSolG6A1(q); if(r) return r;` 1줄 추가.
function stepSolG6A1(q){
  try{
    if(!q||wbKind(q)!=='math')return null;
    const sk=q.sk;if(!sk)return null;
    const G6A1={
      'es:6수01-10-01':1,'es:6수01-10-02':1,'es:6수01-10-03':1,'es:6수01-10-04':1,
      'es:6수01-11-01':1,'es:6수01-11-02':1,'es:6수01-11-03':1,'es:6수01-11-04':1,
      'es:6수01-11-05':1,'es:6수01-11-06':1,'es:6수01-11-07':1,'es:6수01-11-08':1,
      'es:6수01-11-10':1
    };
    if(!G6A1[sk])return null;
    const txt=stripTags(String(q.q||''));
    const ansS=String(q.a);
    const ansN=+ansS.replace(/,/g,'').replace(/[^\d-]/g,'');
    const ch=(q.ch||[]).map(String);
    const uniq=a=>[...new Set(a.map(String))];
    const num=(text,eq,ans)=>({text,eq,ans:String(ans)});
    const pick=(text,eq,ans,choice)=>({text,eq,ans:String(ans),choice:choice.map(String)});
    const okChoice=c=>{const u=uniq(c);return u.length>=2&&u.length<=4&&u.includes(ansS);};
    const finishA=(steps)=>{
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
      return {steps,final:ansN};
    };
    const gcd=(a,b)=>{a=Math.abs(a);b=Math.abs(b);while(b){const t=a%b;a=b;b=t;}return a;};
    const red=(n,d)=>{const g=gcd(n,d);return{n:n/g,d:d/g,g};};
    const parseAns=a=>{let m;if((m=String(a).match(/^(\d+) (\d+)\/(\d+)$/)))return{kind:'mixed',w:+m[1],n:+m[2],d:+m[3]};if((m=String(a).match(/^(\d+)\/(\d+)$/)))return{kind:'frac',n:+m[1],d:+m[2]};if(/^\d+$/.test(String(a)))return{kind:'int',v:+a};return{kind:'other'};};
    const pa=parseAns(ansS);
    // n/d를 기약분수로 줄인 뒤 답과 비교 — 대분수 답이면 몫·나머지도 함께 대조
    const matchFrac=(n,d)=>{
      if(d<=0||n<0)return null;
      const r=red(n,d);
      if(r.n<r.d)return (pa.kind==='frac'&&pa.n===r.n&&pa.d===r.d)?{form:'frac',n:r.n,d:r.d}:null;
      const W=Math.floor(r.n/r.d),R=r.n%r.d;
      if(R===0)return (pa.kind==='int'&&pa.v===W)?{form:'int',v:W}:null;
      return (pa.kind==='mixed'&&pa.w===W&&pa.n===R&&pa.d===r.d)?{form:'mixed',w:W,n:R,d:r.d}:null;
    };
    // 대분수 변환을 하지 않는 스킬용(10-01·10-02·11-02·11-04·11-06): 가분수 답도 분수 그대로 대조
    const matchFracRaw=(n,d)=>{
      if(d<=0||n<0)return null;
      const r=red(n,d);
      if(pa.kind==='frac')return (r.n===pa.n&&r.d===pa.d)?{form:'frac',n:r.n,d:r.d}:null;
      if(pa.kind==='int')return (r.n%r.d===0&&r.n/r.d===pa.v)?{form:'int',v:pa.v}:null;
      return null;
    };
    // 약분 2단계 (g>1일 때만; 나눌 수를 eq에 직접 보여줘요)
    const red2=(n,d)=>{const r=red(n,d);if(r.g<=1)return[];return[
      num('약분해요. 먼저 분자를 나눠요.',n+' ÷ '+r.g+' = □',r.n),
      num('이제 분모를 나눠요.',d+' ÷ '+r.g+' = □',r.d)];};
    // 가분수 n2/d2를 대분수로: 몫 □ → 나머지 □
    const mixed2=(n2,d2)=>{const W=Math.floor(n2/d2),R=n2%d2;return[
      num('가분수를 대분수로 바꿔요. 먼저 몫을 구해요.','몫은 □',W),
      num('이제 나머지를 구해요.','나머지는 □',R)];};
    // 대분수 답의 분수 부분: 나머지 r / 나누는 수 b → 분자 □ → 분모 □
    const mixedFrac2=(r,b)=>{const g=gcd(r,b);if(g<=1)return[
      num('분수는 나머지가 분자예요.','분자는 □',r),
      num('분모는 나누는 수예요.','분모는 □',b)];
      return[
      num('분수는 나머지가 분자예요. 약분해요.',r+' ÷ '+g+' = □',r/g),
      num('분모도 약분해요.',b+' ÷ '+g+' = □',b/g)];};
    // 나누는 분수 a/b를 뒤집으면 b/a — 단계 문장용 (J()는 숫자+조사 통째를 반환하므로 분수를 따로 적지 말 것)
    const flipTxt=(a,b)=>'나누는 분수 '+J(a+'/'+b,'을를')+' 뒤집으면 '+J(b+'/'+a,'이가')+' 돼요.';

    // ---------- 10 몫을 분수로 ----------
    // 10-01: a÷b (a<b) → 기약분수 a/b
    if(sk==='es:6수01-10-01'){
      const m=txt.match(/^(\d+) ÷ (\d+) ?의 몫을 분수로/);
      if(!m)return null;
      const a=+m[1],b=+m[2];
      if(a>=b||!matchFracRaw(a,b))return null;
      return finishA([
        num('나누어지는 수가 분자가 돼요. 분자를 써 봐요.','분자는 □',a),
        num('나누는 수가 분모가 돼요. 분모를 써 봐요.',a+'/□',b),
        ...red2(a,b)
      ]);
    }
    // 10-02: a÷b (a>b) → 가분수(기약분수)
    if(sk==='es:6수01-10-02'){
      const m=txt.match(/^(\d+) ÷ (\d+) ?의 몫을 가분수로/);
      if(!m)return null;
      const a=+m[1],b=+m[2];
      if(a<=b||!matchFracRaw(a,b))return null;
      return finishA([
        num('나누어지는 수가 분자가 돼요. 분자를 써 봐요.','분자는 □',a),
        num('나누는 수가 분모가 돼요. 분자가 분모보다 크면 가분수예요.',a+'/□',b),
        ...red2(a,b)
      ]);
    }
    // 10-03: a÷b → 대분수
    if(sk==='es:6수01-10-03'){
      const m=txt.match(/^(\d+) ÷ (\d+) ?의 몫을 대분수로/);
      if(!m)return null;
      const a=+m[1],b=+m[2];
      if(a<=b)return null;
      const W=Math.floor(a/b),r=a%b;
      if(r===0)return null;
      const f=matchFrac(a,b);
      if(!f||f.form!=='mixed'||f.w!==W)return null;
      return finishA([
        num('대분수로 바꾸려면 먼저 나눗셈의 몫을 구해요.','몫은 □',W),
        num('이제 나머지를 구해요.','나머지는 □',r),
        ...mixedFrac2(r,b)
      ]);
    }
    // 10-04: 음료 A L를 B명이 나누면 한 명 몇 L?
    if(sk==='es:6수01-10-04'){
      const m=txt.match(/음료 (\d+) L를 (\d+)명이/);
      if(!m)return null;
      const A=+m[1],B=+m[2];
      if(A<B){
        if(!matchFracRaw(A,B))return null;
        return finishA([
          num('나누어지는 수가 분자가 돼요. 분자를 써 봐요.','분자는 □',A),
          num('나누는 수가 분모가 돼요. 분모를 써 봐요.',A+'/□',B),
          ...red2(A,B)
        ]);
      }
      const W=Math.floor(A/B),r=A%B;
      if(r===0){
        if(pa.kind!=='int'||pa.v!==W)return null;
        return finishA([
          num('음료 '+A+' L를 '+B+'명이 똑같이 나누면 한 명이 몇 L씩 마실까요?',A+' ÷ '+B+' = □',W)
        ]);
      }
      const f=matchFrac(A,B);
      if(!f||f.form!=='mixed'||f.w!==W)return null;
      return finishA([
        num('먼저 나눗셈의 몫을 구해요.','몫은 □',W),
        num('이제 나머지를 구해요.','나머지는 □',r),
        ...mixedFrac2(r,B)
      ]);
    }

    // ---------- 11 분수의 나눗셈 ----------
    // 11-01: N 안에 1/d이 몇 번 → N×d
    if(sk==='es:6수01-11-01'){
      const m=txt.match(/^(\d+) 안에 1\/(\d+)이 몇 번/);
      if(!m)return null;
      const N=+m[1],d=+m[2];
      if(pa.kind!=='int'||pa.v!==N*d)return null;
      return finishA([
        num('나누는 분수 '+J('1/'+d,'을를')+' 뒤집어 곱해요. 뒤집은 수는?','뒤집은 수는 □',d),
        num(J(N,'와과')+' '+J(d,'을를')+' 곱해요.',N+' × '+d+' = □',N*d)
      ]);
    }
    // 11-02: (a/b)÷n → a/(b×n), 기약분수
    if(sk==='es:6수01-11-02'){
      const m=txt.match(/^(\d+)\/(\d+) ÷ (\d+) = \?/);
      if(!m)return null;
      const a=+m[1],b=+m[2],n=+m[3];
      const den=b*n;
      if(!matchFracRaw(a,den))return null;
      return finishA([
        num('(분수)÷(자연수)는 분모에 자연수를 곱해요.',b+' × '+n+' = □',den),
        num('분자는 그대로예요.','□/'+den,a),
        ...red2(a,den)
      ]);
    }
    // 11-03: (W n/d)÷m → N/(d×m), 기약분수 또는 대분수
    if(sk==='es:6수01-11-03'){
      const m=txt.match(/^(\d+) (\d+)\/(\d+) ÷ (\d+) = \?/);
      if(!m)return null;
      const W=+m[1],n=+m[2],d=+m[3],mm=+m[4];
      const N=W*d+n,dm=d*mm;
      const f=matchFrac(N,dm);
      if(!f)return null;
      const steps=[
        num('대분수를 가분수로 바꿔요.',W+' × '+d+' + '+n+' = □',N),
        num('분모에 '+J(mm,'을를')+' 곱해요.',d+' × '+mm+' = □',dm)
      ];
      if(f.form==='int')steps.push(num('딱 나누어떨어져요.',N+' ÷ '+dm+' = □',f.v));
      else if(f.form==='mixed'){
        const r=red(N,dm);
        if(r.g>1)steps.push(...red2(N,dm));
        else steps.push(...mixed2(N,dm));
      }else if(red(N,dm).g>1)steps.push(...red2(N,dm));
      return finishA(steps);
    }
    // 11-04: (a/b) 안에 1/d이 몇 번 → (a×d)/b
    if(sk==='es:6수01-11-04'){
      const m=txt.match(/^(\d+)\/(\d+) 안에 1\/(\d+)이 몇 번/);
      if(!m)return null;
      const a=+m[1],b=+m[2],d=+m[3];
      const num2=a*d;
      if(!matchFracRaw(num2,b))return null;
      const steps=[
        num(J('1/'+d,'이가')+' 몇 번 들어가는지는 '+J(d,'을를')+' 곱하면 돼요.',a+' × '+d+' = □',num2),
        num('분모는 그대로예요.',num2+'/□',b)
      ];
      if(num2%b===0)steps.push(num('딱 나누어떨어져요.',num2+' ÷ '+b+' = □',num2/b));
      else if(red(num2,b).g>1)steps.push(...red2(num2,b));
      return finishA(steps);
    }
    // 11-05: 분모가 같은 (a/d)÷(b/d) → a/b
    if(sk==='es:6수01-11-05'){
      const m=txt.match(/^(\d+)\/(\d+) ÷ (\d+)\/(\d+) = \?/);
      if(!m)return null;
      const a=+m[1],d=+m[2],b=+m[3],d2=+m[4];
      if(d!==d2)return null;
      const f=matchFrac(a,b);
      if(!f)return null;
      if(f.form==='int'){
        return finishA([
          num('분모가 같으면 분자끼리 나눠요. 분자는?','□/'+b,a),
          num('이제 분자끼리 나눠요.',a+' ÷ '+b+' = □',f.v)
        ]);
      }
      const steps=[
        num('분모가 같으면 분자끼리 나눠요. 분자는?','□/'+b,a),
        num('분모는 그대로예요.',a+'/□',b)
      ];
      const r=red(a,b);
      if(f.form==='mixed'){
        if(r.g>1)steps.push(...red2(a,b));
        else steps.push(...mixed2(a,b));
      }else if(r.g>1)steps.push(...red2(a,b));
      return finishA(steps);
    }
    // 11-06: (a/b)÷(c/d) → (a×d)/(b×c), 기약분수(가분수 그대로)
    if(sk==='es:6수01-11-06'){
      const m=txt.match(/^(\d+)\/(\d+) ÷ (\d+)\/(\d+) = \?/);
      if(!m)return null;
      const a=+m[1],b=+m[2],c=+m[3],d=+m[4];
      const num2=a*d,den=b*c;
      if(!matchFracRaw(num2,den))return null;
      const steps=[
        num(flipTxt(c,d)+' 분자끼리 곱해요.',a+' × '+d+' = □',num2),
        num('분모끼리 곱해요.',b+' × '+c+' = □',den)
      ];
      const r=red(num2,den);
      if(r.n%r.d===0)steps.push(num('딱 나누어떨어져요.',num2+' ÷ '+den+' = □',r.n/r.d));
      else if(r.g>1)steps.push(...red2(num2,den));
      return finishA(steps);
    }
    // 11-07: N÷(a/b) → (N×b)/a, 기약분수 또는 대분수
    if(sk==='es:6수01-11-07'){
      const m=txt.match(/^(\d+) ÷ (\d+)\/(\d+) = \?/);
      if(!m)return null;
      const N=+m[1],a=+m[2],b=+m[3];
      const num2=N*b,den=a;
      const f=matchFrac(num2,den);
      if(!f)return null;
      const steps=[
        num(flipTxt(a,b)+' 분자끼리 곱해요.',N+' × '+b+' = □',num2),
        num('분모는 나누는 분수의 분자예요.',num2+'/□',a)
      ];
      const r=red(num2,den);
      if(f.form==='int')steps.push(num('딱 나누어떨어져요.',num2+' ÷ '+den+' = □',f.v));
      else if(f.form==='mixed'){
        if(r.g>1)steps.push(...red2(num2,den));
        else steps.push(...mixed2(num2,den));
      }else if(r.g>1)steps.push(...red2(num2,den));
      return finishA(steps);
    }
    // 11-08: (W n/d)÷(a/b) → 가분수 변환·역수·곱 3단계 + 마지막 선택 단계
    if(sk==='es:6수01-11-08'){
      const m=txt.match(/^(\d+) (\d+)\/(\d+) ÷ (\d+)\/(\d+) = \?/);
      if(!m)return null;
      const W=+m[1],n=+m[2],d=+m[3],a=+m[4],b=+m[5];
      const N=W*d+n,num2=N*b,den=d*a;
      const f=matchFrac(num2,den);
      if(!f||!okChoice(ch))return null;
      return finishA([
        num('대분수를 가분수로 바꿔요.',W+' × '+d+' + '+n+' = □',N),
        num(flipTxt(a,b)+' 분자끼리 곱해요.',N+' × '+b+' = □',num2),
        num('분모끼리 곱해요.',d+' × '+a+' = □',den),
        pick(f.form==='int'?'이제 약분한 답을 골라 봐요.':'이제 약분하고 대분수로 바꾼 답을 골라 봐요.','□',ansS,ch)
      ]);
    }
    // 11-10: (a/b)÷(c/d) → (a×d)/(b×c), 기약분수 또는 대분수
    if(sk==='es:6수01-11-10'){
      const m=txt.match(/^(\d+)\/(\d+) ÷ (\d+)\/(\d+) = \?/);
      if(!m)return null;
      const a=+m[1],b=+m[2],c=+m[3],d=+m[4];
      const num2=a*d,den=b*c;
      const f=matchFrac(num2,den);
      if(!f)return null;
      const r=red(num2,den);
      if(f.form==='int'){
        return finishA([
          num(flipTxt(c,d)+' 분자끼리 곱해요.',a+' × '+d+' = □',num2),
          num('분모끼리 곱해요.',b+' × '+c+' = □',den),
          num('딱 나누어떨어져요.',num2+' ÷ '+den+' = □',f.v)
        ]);
      }
      if(f.form==='frac'){
        return finishA([
          num(flipTxt(c,d)+' 분자끼리 곱해요.',a+' × '+d+' = □',num2),
          num('분모끼리 곱해요.',b+' × '+c+' = □',den),
          ...red2(num2,den)
        ]);
      }
      if(r.g>1){
        return finishA([
          num('나누는 분수 '+J(c+'/'+d,'을를')+' 뒤집어 곱하면 '+J(num2+'/'+den,'이가')+' 돼요. 약분한 분자는?','약분한 분자는 □',r.n),
          num('약분한 분모는?','약분한 분모는 □',r.d),
          num('가분수를 대분수로 바꿔요. 먼저 몫을 구해요.','몫은 □',f.w),
          num('이제 나머지를 구해요.','나머지는 □',f.n)
        ]);
      }
      return finishA([
        num(flipTxt(c,d)+' 분자끼리 곱해요.',a+' × '+d+' = □',num2),
        num('분모끼리 곱해요.',b+' × '+c+' = □',den),
        num('가분수를 대분수로 바꿔요. 먼저 몫을 구해요.','몫은 □',f.w),
        num('이제 나머지를 구해요.','나머지는 □',f.n)
      ]);
    }

    return null;
  }catch(e){return null;}
}

// ---- 몬스터디 6학년 단계 풀이 — stepSolG6A2 (A2조: 소수의 나눗셈 es: 13개 + 16d) ----
// 담당(14개 — 조사 보고서 null-g6-survey.md §3 A-2·A-3 기준):
//   es:6수01-14-01, 14-02, 14-04 (몫을 소수로 — 분모 10·100 맞추기)
//   es:6수01-14-03, 15-07 (몫을 반올림 — 둘째 자리까지 몫 → 둘째 자리 숫자 → 판단 → 선택)
//   es:6수01-15-01, 15-09 (소수)÷(자연수) — 정수 나눗셈 → 자리 수 → 선택
//   es:6수01-15-02 (몫이 1보다 작은 경우 — 정수 나눗셈 → 일의 자리 0 → 선택)
//   es:6수01-15-03 (0을 내려 계산 — 몫 체인 → 선택)
//   es:6수01-15-04, 15-06 (소수÷소수·자연수÷소수, 정수 답 — 10배 → 10배 → 나눗셈)
//   es:6수01-15-05 (자릿수가 다른 소수÷소수 — 10배 → 정수 나눗셈 → 선택)
//   es:6수01-15-08 (나누어 주고 남는 양 — 도막 수 → 남는 끈 소수점 위치 선택 → 선택)
//   16d (쌓기나무 개수 — 층별 힌트+선택 1단계, pic 필수; 층별 개수는 q/e에 없어 숫자 단계 불가)
// 연결:
//   1) 이 함수 전체를 `function stepSol(q){` 바로 앞에 삽입.
//   2) stepSol() 맨 앞(try 블록 첫 줄, stepSolG5A1 디스패치보다 앞)에
//      `var r=stepSolG6A2(q); if(r) return r;` 1줄 추가.
// 단계 형식 (G5A1/G5A3과 동일):
//   숫자 단계: {text, eq, ans} — eq에 □ 하나, ans는 숫자 문자열(최대 4자리).
//   선택 단계: {text, eq, ans, choice:[...]} — eq에 □ 하나, ans는 choice 중 하나와 정확히 일치.
// 반환: {steps, final, pic?} — final은 소수 답의 소수점을 뗀 숫자(decFinal 관례),
//   정수 답은 그 수, 15-08은 "도막 수 + 나머지 숫자" 이어붙이기(예: 4도막, 0.2 m → 402), 16d는 개수.
// 의존: stripTags, J, hasJong, wbKind (index.html 최상위 스코프에 이미 있음).
// 규칙:
//   - 해당 없으면 null 반환. 모든 분기에서 파싱한 값으로 답을 독립 재계산해 q.a와 대조하고, 안 맞으면 null.
//   - 단계 수 상한 4개 유지. 한 eq에 □ 2개 금지.
//   - 소수 답은 숫자 키패드로 받지 않고 소수점 위치 선택 단계로 해소 (24h 패턴).
//   - 단계 문장의 조사는 전부 J()로 처리. J() 유효 키는 이가/은는/을를/아야/와과/이로만.
//     '으로/로'는 hasJong 삼항으로 직접 처리. J(x,p)는 x+조사 통째 반환 — 이중 삽입 금지.
//   - 만든 선택지(14-03 1단계, 15-08 2단계, 반올림 판단)는 q.ch에 없어도 됨 —
//     finish는 ans 포함·2~4개만 검사 (G5A1 finishA와 동일). 정답 위치 고정을 피하려고 회전(rot) 적용.
function stepSolG6A2(q){
  try{
    if(!q||wbKind(q)!=='math')return null;
    const sk=q.sk;if(!sk)return null;
    const A2={
      'es:6수01-14-01':1,'es:6수01-14-02':1,'es:6수01-14-03':1,'es:6수01-14-04':1,
      'es:6수01-15-01':1,'es:6수01-15-02':1,'es:6수01-15-03':1,'es:6수01-15-04':1,
      'es:6수01-15-05':1,'es:6수01-15-06':1,'es:6수01-15-07':1,'es:6수01-15-08':1,
      'es:6수01-15-09':1,'16d':1
    };
    if(!A2[sk])return null;
    const code=sk==='16d'?'16d':String(sk).replace(/^es:6수01-/,'');
    const txt=stripTags(String(q.q||''));
    const eTxt=stripTags(String(q.e||''));
    const ansS=String(q.a);
    const ch=(q.ch||[]).map(String);
    const uniq=a=>[...new Set(a.map(String))];
    const num=(text,eq,ans)=>({text,eq,ans:String(ans)});
    const pick=(text,eq,ans,choice)=>({text,eq,ans:String(ans),choice:choice.map(String)});
    const ieyo=n=>hasJong(String(n))?'이에요':'예요';
    const gcd2=(a,b)=>{a=Math.abs(a);b=Math.abs(b);while(b){const t=a%b;a=b;b=t;}return a;};
    // 정수 P에 소수점 아래 pl자리를 찍은 소수 문자열 (G5A3 decStr과 동일).
    const decStr=(P,pl)=>{let s=String(P);if(pl===0)return s;while(s.length<=pl)s='0'+s;return s.slice(0,s.length-pl)+'.'+s.slice(s.length-pl);};
    const decFinal=s=>{const m=String(s).replace(/,/g,'').match(/^(\d+)(?:\.(\d+))?$/);if(!m)return NaN;return +(m[1]+(m[2]||''));};
    const decPlaces=s=>{const m=String(s).match(/\.(\d+)$/);return m?m[1].length:0;};
    // 소수 답 선택 단계 (소수점 위치 마무리 공용 — G5A3 decPick과 동일).
    const decPick=pl=>pick('소수점 아래 자리 수만큼 소수점을 찍어요. 보기에서 골라 봐요.','소수점 아래 '+pl+'자리인 수는 □',ansS,ch);
    const rot=(arr,k)=>{const a=arr.slice();if(!a.length)return a;k=((k%a.length)+a.length)%a.length;return a.slice(k).concat(a.slice(0,k));};
    const finish=(steps,final,pic)=>{
      if(!steps||steps.length<1||steps.length>4)return null;
      if(!isFinite(final))return null;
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
      const r={steps,final};if(pic)r.pic=true;return r;
    };

    // ---------- 14-01·14-02·14-04 몫을 소수로 ----------
    // e: `42÷5 = 42/5. 분모를 10으로 맞추면 84/10 → 8.4` — 분모가 약분되는 경우
    // (예: 22÷4 → 11/2 → 55/10)도 e의 N/M으로 검증. 분모를 M으로 만드는 수 → 분자 → 선택.
    if(code==='14-01'||code==='14-02'||code==='14-04'){
      const m=txt.match(/^(\d+) ÷ (\d+)/);
      if(!m)return null;
      const a=+m[1],b=+m[2];
      const em=eTxt.match(/분모를 (\d+)으로 맞추면 (\d+)\/(\d+)/);
      if(!em)return null;
      const M=+em[1],N=+em[2];
      if(+em[3]!==M)return null;
      if(!(M===10||M===100||M===1000))return null;
      const pl=Math.round(Math.log10(M));
      if(Math.pow(10,pl)!==M)return null;
      const g=gcd2(a,b),d0=b/g,a0=a/g,k=M/d0;
      if(!Number.isInteger(k)||a0*k!==N)return null;
      if(decStr(N,pl)!==ansS)return null;
      const eulo=hasJong(String(M))?'으로':'로';
      const steps=[];
      if(g>1){
        steps.push(num('먼저 기약분수로 만들어요. 분자와 분모를 똑같이 나눠요.',J(a+' ÷ '+b,'을를')+' 약분하면 분모는 □',d0));
        steps.push(num('분모를 '+M+eulo+' 만들어요.',d0+' × □ = '+M,k));
        steps.push(num('분자에도 똑같이 곱해요.',a0+' × '+k+' = □',N));
      }else{
        steps.push(num('분모를 '+M+eulo+' 만들어요.',b+' × □ = '+M,k));
        steps.push(num('분자에도 똑같이 곱해요.',a+' × '+k+' = □',N));
      }
      steps.push(decPick(pl));
      return finish(steps,decFinal(ansS));
    }

    // ---------- 14-03·15-07 몫을 반올림하여 나타내기 ----------
    // e: `몫을 소수 둘째 자리까지 구하면 17.33예요.` — 둘째 자리까지의 몫(버림값)을
    // e에서 직접 확인. 1단계는 만든 선택지(±0.01 + 너무 일찍 반올림한 값)로 고르기.
    if(code==='14-03'||code==='15-07'){
      const m=txt.match(/^(\d+(?:\.\d+)?) ÷ (\d+) ?의 몫을 반올림하여/);
      if(!m)return null;
      const Xstr=m[1],X=+m[1],n=+m[2],Q=X/n;
      const em=eTxt.match(/몫을 소수 둘째 자리까지 구하면 ([\d.]+)(?:이에요|예요|입니다)/);
      if(!em)return null;
      const C2str=em[1];
      const C2num=Math.floor(Q*100+1e-9)/100;
      if(C2num.toFixed(2)!==C2str)return null;
      if(C2num-0.01<0)return null;
      const d2=Math.floor(Q*100+1e-9)%10;
      const R1=Math.round(Q*10+1e-9)/10;
      if(Math.abs(R1-parseFloat(ansS))>1e-9)return null;
      const R1str=Number.isInteger(R1)?String(R1):R1.toFixed(1);
      const cands=[(C2num-0.01).toFixed(2),C2str,(C2num+0.01).toFixed(2),R1str];
      const seen=new Set(),ch1=[];
      for(const c of cands){const v=parseFloat(c);if(seen.has(v))continue;seen.add(v);ch1.push(c);}
      if(ch1.length<3)return null;
      const up=d2>=5;
      return finish([
        pick('몫을 소수 둘째 자리까지 구해 봐요.',Xstr+' ÷ '+n+'의 몫을 소수 둘째 자리까지 구하면 □',C2str,rot(ch1,Math.floor(Q*100+1e-9)%4)),
        num('둘째 자리 숫자를 확인해요.','둘째 자리 숫자는 □',d2),
        pick('둘째 자리 숫자가 '+d2+ieyo(d2)+'. '+(up?'5 이상이면 첫째 자리 숫자를 1 올려요.':'4 이하면 첫째 자리 숫자는 그대로 둬요.'),'첫째 자리 숫자는 □',up?'1 올려요':'그대로예요',rot(['1 올려요','그대로예요'],d2%2)),
        pick('반올림한 몫을 보기에서 골라 봐요.',Xstr+' ÷ '+n+'의 몫을 반올림하면 □',ansS,ch)
      ],decFinal(ansS));
    }

    // ---------- 15-01·15-02·15-09 (소수)÷(자연수) ----------
    // 정수 나눗셈: 나누어지는 수에 답의 소수 자리 수만큼 10을 곱한 수(D10x)를 나누는 수로
    // 나눈 몫 q1이 정확히 떨어져야 하고, q1에 소수점을 찍으면 답이 돼야 한다.
    // 나누어지는 수의 소수 자리 수보다 답의 자리 수가 하나 더 많으면(예: 48÷5 → 480÷5,
    // 21.2÷8 → 2120÷8) 0을 하나 더 내린 경우라서 문장을 따로 쓴다.
    if(code==='15-01'||code==='15-02'||code==='15-09'){
      const m=txt.match(/^(\d+(?:\.\d+)?) ÷ (\d+) = \?$/);
      if(!m)return null;
      const Dstr=m[1],D=+m[1],n=+m[2];
      const pD=decPlaces(Dstr),pA=decPlaces(ansS);
      if(pA<1)return null;
      const D10x=Math.round(D*Math.pow(10,pA));
      if(Math.abs(D*Math.pow(10,pA)-D10x)>1e-6)return null;
      if(D10x%n!==0)return null;
      const q1=D10x/n;
      if(decStr(q1,pA)!==ansS)return null;
      const D10=Math.round(D*Math.pow(10,pD));
      const extra0=D10x!==D10;
      const zeros=extra0?Math.round(Math.log10(D10x/D10)):0;
      if(extra0&&(zeros<1||zeros>2||Math.pow(10,zeros)*D10!==D10x))return null;
      const t1=extra0
        ?(pD===0?'나누어지는 수 '+J(Dstr,'은는')+' '+Dstr+'.'+(zeros===2?'00':'0')+'과 같아요. 소수점을 빼고 자연수처럼 나눠요.'
          :(zeros===2?'소수점을 빼고 0을 두 개 더 내려 자연수처럼 나눠요.':'소수점을 빼고 0을 하나 더 내려 자연수처럼 나눠요.'))
        :'소수점을 빼고 자연수처럼 나눠요.';
      if(code==='15-02'){
        if(!/^0\./.test(ansS))return null;
        return finish([
          num(t1,D10x+' ÷ '+n+' = □',q1),
          num('몫이 1보다 작아요. 일의 자리에는 어떤 숫자를 쓸까요?','몫의 일의 자리 숫자는 □',0),
          pick('소수점 아래 자리 수만큼 소수점을 찍어요. 보기에서 골라 봐요.',Dstr+' ÷ '+n+' = □',ansS,ch)
        ],decFinal(ansS));
      }
      const t2=extra0
        ?(pD===0?'나누어지는 수 '+J(Dstr,'은는')+' '+Dstr+'.'+(zeros===2?'00':'0')+'과 같아요. 소수점 아래 자리 수는 몇 자리일까요?'
          :(zeros===2?'0을 두 개 더 내려 계산했어요. 몫의 소수점 아래 자리 수는 몇 자리일까요?':'0을 하나 더 내려 계산했어요. 몫의 소수점 아래 자리 수는 몇 자리일까요?'))
        :'나누어지는 수 '+Dstr+'의 소수점 아래 자리 수는 몇 자리일까요?';
      return finish([
        num(t1,D10x+' ÷ '+n+' = □',q1),
        num(t2,'소수점 아래 □자리',pA),
        decPick(pA)
      ],decFinal(ansS));
    }

    // ---------- 15-03 소수점 아래 0을 내려 계산하기 ----------
    // 몫 체인: 나누어지는 수의 자리 수(k0)부터 답의 자리 수(pA)까지 한 자리씩 몫을 구하고,
    // 마지막 자리에서 나누어떨어져야 한다. 체인이 3단계를 넘으면(단계 수 상한) null.
    if(code==='15-03'){
      const m=txt.match(/^(\d+(?:\.\d+)?) ÷ (\d+) = \?$/);
      if(!m)return null;
      const Dstr=m[1],D=+m[1],n=+m[2];
      const pD=decPlaces(Dstr),pA=decPlaces(ansS);
      if(pA<1)return null;
      const k0=pD>=1?pD:0;
      if(pA-k0<1||pA-k0>2)return null;
      const Q=[];
      for(let k=k0;k<=pA;k++){
        const v=D*Math.pow(10,k);
        const iv=Math.round(v);
        if(Math.abs(v-iv)>1e-6)return null;
        if(k===pA){
          if(iv%n!==0)return null;
          Q.push(iv/n);
        }else{
          Q.push(Math.floor(iv/n+1e-9));
        }
      }
      const qF=Q[Q.length-1];
      if(decStr(qF,pA)!==ansS)return null;
      for(let i=1;i<Q.length;i++){if(Math.floor(Q[i]/10)!==Q[i-1])return null;}
      const steps=[];
      for(let k=k0;k<pA;k++){
        const Dk=Math.round(D*Math.pow(10,k));
        steps.push(num(k===k0?'나누어떨어지지 않으면 몫만 먼저 구해요.':'0을 내려 계속 나눠요. 몫만 구해요.',Dk+' ÷ '+n+'의 몫은 □',Q[k-k0]));
      }
      const DF=Math.round(D*Math.pow(10,pA));
      steps.push(num('0을 내려 계속 나눠요. 이제 나누어떨어져요.',DF+' ÷ '+n+' = □',qF));
      steps.push(decPick(pA));
      return finish(steps,decFinal(ansS));
    }

    // ---------- 15-04·15-06 나누는 수를 자연수로 (정수 답) ----------
    if(code==='15-04'||code==='15-06'){
      const m=txt.match(/^(\d+(?:\.\d+)?) ÷ (\d+(?:\.\d+)?) = \?$/);
      if(!m)return null;
      const Astr=m[1],Bstr=m[2],A=+m[1],B=+m[2];
      if(!/^\d+$/.test(ansS))return null;
      const ansN=+ansS;
      const pB=decPlaces(Bstr);
      if(pB<1)return null;
      const mult=Math.pow(10,pB);
      const Aint=Math.round(A*mult),Bint=Math.round(B*mult);
      if(Math.abs(A*mult-Aint)>1e-6||Math.abs(B*mult-Bint)>1e-6)return null;
      if(Bint===0||Aint%Bint!==0||Aint/Bint!==ansN)return null;
      return finish([
        num('나누는 수를 자연수로 만들려고 '+mult+'배 해요.',Bstr+' × '+mult+' = □',Bint),
        num('나누어지는 수도 똑같이 '+mult+'배 해요.',Astr+' × '+mult+' = □',Aint),
        num('이제 자연수 나눗셈을 해요.',Aint+' ÷ '+Bint+' = □',ansN)
      ],ansN);
    }

    // ---------- 15-05 자릿수가 다른 (소수)÷(소수) ----------
    // 나누는 수를 자연수로 만든 뒤, 답의 자리 수에 맞춘 정수 나눗셈 U÷Bint로 몫의 숫자를 구한다.
    // U는 나누어지는 수의 숫자 그대로이거나(예: 171÷19) 0을 하나 더 내린 수(예: 660÷44)이다.
    if(code==='15-05'){
      const m=txt.match(/^(\d+(?:\.\d+)?) ÷ (\d+(?:\.\d+)?) = \?$/);
      if(!m)return null;
      const Astr=m[1],Bstr=m[2],A=+m[1],B=+m[2];
      const pA=decPlaces(Astr),pB=decPlaces(Bstr),p=decPlaces(ansS);
      if(pB<1||p<1)return null;
      const mult=Math.pow(10,pB);
      const Bint=Math.round(B*mult);
      if(Math.abs(B*mult-Bint)>1e-6||Bint===0)return null;
      const Qd=Math.round(parseFloat(ansS)*Math.pow(10,p));
      if(Math.abs(parseFloat(ansS)*Math.pow(10,p)-Qd)>1e-6)return null;
      if(decStr(Qd,p)!==ansS)return null;
      const U=Qd*Bint;
      const Aint=Math.round(A*Math.pow(10,pA));
      if(Math.abs(A*Math.pow(10,pA)-Aint)>1e-6)return null;
      const A10=Math.round(A*mult);
      let t2;
      if(U===Aint){t2='나누어지는 수도 '+mult+'배 했어요. 소수점을 빼고 나눠요.';}
      else if(U===Aint*10&&Aint%Bint!==0){t2='나누어지는 수도 '+mult+'배 하면 '+Aint+'예요. 나누어떨어지지 않으니 0을 내려 나눠요.';}
      else if(U===A10){t2='나누어지는 수도 '+mult+'배 했어요. 소수점을 빼고 나눠요.';}
      else if(U===A10*10&&A10%Bint!==0){t2='나누어지는 수도 '+mult+'배 하면 '+A10+'예요. 나누어떨어지지 않으니 0을 내려 나눠요.';}
      else return null;
      return finish([
        num('나누는 수를 자연수로 만들려고 '+mult+'배 해요.',Bstr+' × '+mult+' = □',Bint),
        num(t2,U+' ÷ '+Bint+' = □',Qd),
        decPick(p)
      ],decFinal(ansS));
    }

    // ---------- 15-08 나누어 주고 남는 양 구하기 ----------
    // 답이 "4도막, 0.2 m" 2개라서: 도막 수(몫) → 남는 끈(소수점 위치 선택) → 전체 답 선택.
    if(code==='15-08'){
      const m=txt.match(/^끈 (\d+(?:\.\d+)?) m를 (\d+) m씩 자르면/);
      if(!m)return null;
      const Lstr=m[1],L=+m[1],C=+m[2];
      const am=ansS.match(/^(\d+)도막, ([\d.]+) m$/);
      if(!am)return null;
      const n=+am[1],remStr=am[2];
      if(!/^\d+\.\d$/.test(remStr))return null;
      const L10=Math.round(L*10);
      if(Math.abs(L*10-L10)>1e-6)return null;
      if(Math.floor(L10/(C*10))!==n)return null;
      const used=C*n,rem10=L10-used*10;
      if(rem10<=0||rem10>=C*10)return null;
      const remCalc=rem10<10?'0.'+rem10:Math.floor(rem10/10)+'.'+(rem10%10);
      if(remCalc!==remStr)return null;
      const digs=remStr.replace('.','');
      const remCh=rot([remStr,String(+digs),'0.'+digs],n%3);
      if(uniq(remCh).length!==3)return null;
      return finish([
        num(C+' m씩 자르면 몇 도막 나올까요? 나누어떨어지지 않으면 몫만 봐요.',Lstr+' ÷ '+C+'의 몫은 □도막',n),
        pick('남는 끈을 구해요. 전체 '+Lstr+' m에서 쓴 끈 '+used+' m를 빼요.','남는 끈은 □ m',remStr,remCh),
        pick('몇 도막이고, 남는 끈은 몇 m인지 골라 봐요.','답은 □',ansS,ch)
      ],+(String(n)+digs));
    }

    // ---------- 16d 쌓기나무 그림의 개수 세기 ----------
    // 층별 개수가 q/e 어디에도 없어 숫자 단계로 쪼갤 수 없다. e의 힌트(층별로 세어요)와
    // 그림(pic)을 함께 보여주고 선택 1단계로 한다. SVG 파싱은 큐브별 그룹이 없어 fragile해서 안 함.
    if(code==='16d'){
      if(!q.pic)return null;
      if(!/^\d+$/.test(ansS))return null;
      const tot=+ansS;
      if(!ch.includes(ansS))return null;
      return finish([
        pick('그림을 층별로 세어 봐요. 아래층부터 차곡차곡 세면 빠뜨리지 않아요.','쌓기나무는 모두 □개',ansS,ch)
      ],tot,true);
    }
    return null;
  }catch(e){return null;}
}

// ---- 몬스터디 6학년 단계 풀이 — stepSolG6B (B팀: 식 고르기·틀린 계산 5개) ----
//   담당: es:6수01-11-09, 25e, 25q, 26e, 26o
//   연결: 함수 정의 전체를 `function stepSol(q){` 바로 앞에 삽입하고,
//     stepSol() 맨 앞(G5A1 디스패치보다 앞, 숫자 전용 가드보다 앞)에
//     `var r=stepSolG6B(q); if(r) return r;` 1줄 추가.
//   설계 메모:
//   - 틀린 계산 찾기(25e·25q·26o)는 3학년 21b 확정 설계: 틀린 식 하나를 직접
//     계산하고, 계산 결과와 식에 적힌 결과가 다르다는 걸 비교하는 단계로 만든다.
//     21b의 "X와 Y 중 바른 값은 □" 숫자 단계는 분수·소수 값에는 못 쓰므로,
//     비교는 마지막 선택 단계의 문장(식에는 w라고 적혀 있는데, 바르게 계산하면
//     v예요. 다르니까 이 식이 틀렸어요!)이 맡고, 선택은 {choice: q.ch}로 한다.
//   - 키패드는 숫자만 칠 수 있어서 분수·소수 답은 숫자 단계로 못 묻는다.
//     분수는 분자만 □로 묻는다 ("7/8을 뒤집으면 □/7", "2/6 = □/3").
//     소수점 위치는 소수 선택지 3개([1자리 옮김, 바른 값, 3자리 옮김] 회전)로 묻는다.
//   - 조사: 단계 문장의 조사는 전부 J()로 처리하고 하드코딩 금지.
//     J() 유효 키는 이가/은는/을를/아야/와과/이로만. '이라고/라고', '이에요/예요'는
//     J()가 안 붙이므로 readLast+hasJong 삼항(rago/ieyo)으로 직접 처리한다.
function stepSolG6B(q){
  try{
    if(!q||wbKind(q)!=='math')return null;
    const sk=q.sk;if(!sk)return null;
    const G6B={'25e':1,'25q':1,'26e':1,'26o':1};
    let esCode=null;
    if(sk.indexOf('es:')===0){
      const em=sk.match(/^es:6수01-(\d\d-\d\d)$/);
      if(!em)return null;
      esCode=em[1];
      if(esCode!=='11-09')return null;
    }else if(!G6B[sk])return null;
    const txt=stripTags(String(q.q||''));
    const eTxt=stripTags(String(q.e||''));
    const ansS=String(q.a);
    const ch=(q.ch||[]).map(String);
    const uniq=a=>[...new Set(a.map(String))];
    const num=(text,eq,ans)=>({text,eq,ans:String(ans)});
    const pick=(text,eq,ans,choice)=>({text,eq,ans:String(ans),choice:choice.map(String)});
    const okChoice=c=>{const u=uniq(c);return u.length>=2&&u.length<=4&&u.includes(ansS);};
    const finish=(steps,final,flags)=>{
      if(!steps||steps.length<1||steps.length>4)return null;
      if(!(typeof final==='number'&&isFinite(final))&&!(typeof final==='string'&&final))return null;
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
      return Object.assign({steps,final},flags||{});
    };
    const gcd=(a,b)=>{a=Math.abs(a);b=Math.abs(b);while(b){const t=a%b;a=b;b=t;}return a;};
    const red=(n,d)=>{const g=gcd(n,d);return{n:n/g,d:d/g};};
    const fracStr=(n,d)=>{const r=red(n,d);return r.d===1?String(r.n):r.n+'/'+r.d;};
    // 분수·소수 값의 마지막 읽는 숫자: 분수는 분자("b분의 a"로 읽혀 a가 끝), 그 외는 문자열 끝의 숫자.
    const readLast=x=>{const t=String(x);const fm=t.match(/(\d+)\/\d+$/);if(fm)return fm[1].slice(-1);const m=t.match(/(\d)(?!.*\d)/);return m?m[1]:t.slice(-1);};
    const ieyo=x=>hasJong(readLast(x))?'이에요':'예요';
    const rago=x=>hasJong(readLast(x))?'이라고':'라고';
    // 분수 값 파싱: "3" | "2/5" | "5 1/4" → {n,d}
    const parseFracVal=s=>{
      let m=String(s).match(/^(\d+)$/);if(m)return{n:+m[1],d:1};
      m=String(s).match(/^(\d+)\/(\d+)$/);if(m)return{n:+m[1],d:+m[2]};
      m=String(s).match(/^(\d+) (\d+)\/(\d+)$/);if(m)return{n:+m[1]*+m[3]+ +m[2],d:+m[3]};
      return null;
    };
    const sameFrac=(p,q2)=>p&&q2&&p.n*q2.d===q2.n*p.d;
    // 정수 x를 10^k로 나눈 소수 문자열(끝의 0 제거) — 전역 D는 스킬 블록 스코프라 여기서 못 쓰므로 로컬로 둔다.
    const decS=(x,k)=>{let t=String(Math.abs(x));if(k>0){t=t.padStart(k+1,'0');t=t.slice(0,t.length-k)+'.'+t.slice(t.length-k);t=t.replace(/0+$/,'').replace(/\.$/,'');}return t;};
    // 소수 문자열 → 스케일 정수 {v,k}: "28.68"→{2868,2}, "3"→{3,0}
    const parseDec=s=>{
      const m=String(s).match(/^(\d+)(?:\.(\d+))?$/);if(!m)return null;
      return{v:+(m[1]+(m[2]||'')),k:(m[2]||'').length};
    };
    // 소수점 위치 선택지 회전: 바른 값의 위치를 씨드마다 바꾼다.
    const rot=(arr,r)=>{const o=r%arr.length;return arr.slice(o).concat(arr.slice(0,o));};

    // 11-09 — 역수를 이용한 계산 (es:): 나누는 분수 뒤집기 → 바르게 바꾼 식 고르기
    if(esCode==='11-09'){
      const m=txt.match(/^(\d+)\/(\d+) ÷ (\d+)\/(\d+) ?[을를] 곱셈식으로 바르게 바꾼 것은\?$/);
      if(!m||!okChoice(ch))return null;
      const a=+m[1],b=+m[2],c=+m[3],d=+m[4];
      if(!(a<b&&c<d))return null;
      const right=a+'/'+b+' × '+d+'/'+c;
      if(ansS!==right)return null;
      if(ch.filter(x=>x===right).length!==1)return null;
      const flip=d+'/'+c;
      return finish([
        num('나누는 분수 '+J(c+'/'+d,'을를')+' 뒤집어 봐요. 분자와 분모의 자리를 바꿔요.',J(c+'/'+d,'을를')+' 뒤집으면 □/'+c,d),
        pick('나누는 분수를 뒤집어 곱해요. 뒤집은 분수를 곱한 식을 골라 봐요.',a+'/'+b+' ÷ '+J(c+'/'+d,'을를')+' 곱셈식으로 바르게 바꾼 것은 □',ansS,ch)
      ],ansS);
    }

    // 25e — 틀린 분수의 나눗셈 찾기: 분모 □ → 약분 분자 □ → 틀린 식 고르기
    if(sk==='25e'){
      if(txt!=='계산이 틀린 식을 찾아보세요.')return null;
      if(ch.length!==4||!okChoice(ch))return null;
      const parse=s=>{
        const m=String(s).match(/^(\d+)\/(\d+) ÷ (\d+) = (.+)$/);
        if(!m)return null;
        const a=+m[1],b=+m[2],n=+m[3],w=parseFracVal(m[4]);
        if(!w||!(a<b)||n<2)return null;
        return{a,b,n,w,wStr:m[4],corr:red(a,b*n)};
      };
      const ps=ch.map(parse);
      if(ps.some(p=>!p))return null;
      let wrong=0,wi=-1;
      for(let i=0;i<4;i++){if(!sameFrac(ps[i].w,ps[i].corr)){wrong++;wi=i;}}
      if(wrong!==1||ch[wi]!==ansS)return null;
      const p=ps[wi],corrS=fracStr(p.a,p.b*p.n),dn=p.b*p.n,rn=p.corr;
      return finish([
        num('틀린 식을 직접 계산해 봐요. (분수)÷(자연수)는 분모에 자연수를 곱해요.',p.a+'/'+p.b+' ÷ '+p.n+' = '+p.a+'/□',dn),
        num('기약분수로 나타내 봐요.',p.a+'/'+dn+' = □/'+rn.d,rn.n),
        pick('식에는 '+p.wStr+rago(p.wStr)+' 적혀 있는데, 바르게 계산하면 '+corrS+ieyo(corrS)+'. 다르니까 이 식이 틀렸어요! 틀린 식을 골라 봐요.','계산이 틀린 식은 □',ansS,ch)
      ],ansS);
    }

    // 25q — 틀린 소수의 나눗셈 찾기: 소수점 무시 나눗셈 □ → 소수점 위치 선택 → 틀린 식 고르기
    if(sk==='25q'){
      if(txt!=='계산이 틀린 식을 찾아보세요.')return null;
      if(ch.length!==4||!okChoice(ch))return null;
      const parse=s=>{
        const m=String(s).match(/^([\d.]+) ÷ (\d+) = ([\d.]+)$/);
        if(!m)return null;
        const N=parseDec(m[1]),d=+m[2],w=parseDec(m[3]);
        if(!N||!w||N.k>2||d<2||d>9)return null;
        const Nint=N.v*Math.pow(10,2-N.k);
        if(Nint%d!==0)return null;
        const M=Nint/d;
        return{Nint,d,M,wStr:m[3],corrS:decS(M,2)};
      };
      const ps=ch.map(parse);
      if(ps.some(p=>!p))return null;
      let wrong=0,wi=-1;
      for(let i=0;i<4;i++){if(ps[i].wStr!==ps[i].corrS){wrong++;wi=i;}}
      if(wrong!==1||ch[wi]!==ansS)return null;
      const p=ps[wi];
      const chDec=rot([decS(p.M,1),decS(p.M,2),decS(p.M,3)],p.M%3);
      return finish([
        num('소수점을 잠깐 빼고 자연수처럼 나눠 봐요.',p.Nint+' ÷ '+p.d+' = □',p.M),
        pick('몫의 소수점은 나누어지는 수의 소수점 위치에 맞춰 찍어요. 소수점을 어디에 찍을까요?',decS(p.Nint,2)+' ÷ '+p.d+' = □',p.corrS,chDec),
        pick('식에는 '+p.wStr+rago(p.wStr)+' 적혀 있는데, 바르게 계산하면 '+p.corrS+ieyo(p.corrS)+'. 다르니까 이 식이 틀렸어요! 틀린 식을 골라 봐요.','계산이 틀린 식은 □',ansS,ch)
      ],ansS);
    }

    // 26e — 나눗셈을 곱셈으로 바꾼 식 중 틀린 것 찾기: 나누는 분수 뒤집기 → 틀린 식 고르기
    if(sk==='26e'){
      if(txt!=='나눗셈을 곱셈으로 바르게 바꾸지 못한 식을 찾아보세요.')return null;
      if(ch.length!==4||!okChoice(ch))return null;
      const parse=s=>{
        const m=String(s).match(/^(\d+)\/(\d+) ÷ (\d+)\/(\d+) = (\d+)\/(\d+) × (\d+)\/(\d+)$/);
        if(!m)return null;
        const x0=+m[1],x1=+m[2],y0=+m[3],y1=+m[4],r0=+m[5],r1=+m[6],r2=+m[7],r3=+m[8];
        if(!(x0<x1&&y0<y1))return null;
        const ok=(r0===x0&&r1===x1&&r2===y1&&r3===y0);
        return{x0,x1,y0,y1,ok};
      };
      const ps=ch.map(parse);
      if(ps.some(p=>!p))return null;
      let wrong=0,wi=-1;
      for(let i=0;i<4;i++){if(!ps[i].ok){wrong++;wi=i;}}
      if(wrong!==1||ch[wi]!==ansS)return null;
      const p=ps[wi],flip=p.y1+'/'+p.y0;
      return finish([
        num('나누는 분수 '+J(p.y0+'/'+p.y1,'을를')+' 뒤집어 봐요. 분자와 분모의 자리를 바꿔요.',J(p.y0+'/'+p.y1,'을를')+' 뒤집으면 □/'+p.y0,p.y1),
        pick('나눗셈은 나누는 분수를 뒤집어 곱해요. 바른 식은 '+p.x0+'/'+p.x1+' ÷ '+p.y0+'/'+p.y1+' = '+p.x0+'/'+p.x1+' × '+flip+ieyo(flip)+'. 이와 다른 식을 골라 봐요.','나눗셈을 곱셈으로 바르게 바꾸지 못한 식은 □',ansS,ch)
      ],ansS);
    }

    // 26o — 틀린 소수의 나눗셈 찾기(소수점 옮기기): 10배 한 나눗셈 □ → 몫(소수점 위치) □ → 틀린 식 고르기
    if(sk==='26o'){
      if(txt!=='계산이 틀린 식을 찾아보세요.')return null;
      if(ch.length!==4||!okChoice(ch))return null;
      const parse=s=>{
        const m=String(s).match(/^([\d.]+) ÷ ([\d.]+) = ([\d.]+)$/);
        if(!m)return null;
        const A=parseDec(m[1]),B=parseDec(m[2]),w=parseDec(m[3]);
        if(!A||!B||!w||A.k>2||B.k!==1)return null;
        const Aint=A.v*Math.pow(10,2-A.k);
        if(Aint%B.v!==0)return null;
        const Q=Aint/B.v;
        return{Aint,B:B.v,Q,wStr:m[3],corrS:decS(Q,1)};
      };
      const ps=ch.map(parse);
      if(ps.some(p=>!p))return null;
      let wrong=0,wi=-1;
      for(let i=0;i<4;i++){if(ps[i].wStr!==ps[i].corrS){wrong++;wi=i;}}
      if(wrong!==1||ch[wi]!==ansS)return null;
      const p=ps[wi];
      const chDec=rot([decS(p.Q,0),decS(p.Q,1),decS(p.Q,2)],p.Q%3);
      return finish([
        num('두 수에 10을 곱하면 '+decS(p.Aint,1)+' ÷ '+J(p.B,'이가')+' 돼요. 소수점을 빼고 자연수처럼 나눠 봐요.',p.Aint+' ÷ '+p.B+' = □',p.Q),
        pick('몫의 소수점은 나누어지는 수의 소수점 위치에 맞춰 찍어요. 소수점을 어디에 찍을까요?',decS(p.Aint,2)+' ÷ '+decS(p.B,1)+' = □',p.corrS,chDec),
        pick('식에는 '+p.wStr+rago(p.wStr)+' 적혀 있는데, 바르게 계산하면 '+p.corrS+ieyo(p.corrS)+'. 다르니까 이 식이 틀렸어요! 틀린 식을 골라 봐요.','계산이 틀린 식은 □',ansS,ch)
      ],ansS);
    }

    return null;
  }catch(e){return null;}
}

// ---- 몬스터디 6학년 단계 풀이 — stepSolG6C (C팀: 보기·순서 고르기 + 혼합 C 변형) ----
// 기준: town20-test-C index.html (git blob SHA cfe87b60…, town-mode.js 미변경). 업로드 금지 — 함수 적용 + 검증까지만.
// 담당 스킬 (21개):
//   C형 sk() 17개: 11c, 11n, 12l, 15s, 15u, 16g, 16h, 16j, 25k, 25n, 25z, 25ac, 25ak, 26a, 26aj, 26am, 26l
//   혼합 C 변형 4개: 11d (용어·모양·관계 묻기), 11l (가장 많은 과목 고르기), 11m (가장 적은 과목 고르기),
//                 26ai (직각삼각형 돌려 만든 입체도형 고르기) — 숫자 변형은 기존 본문 분기가 맡으므로 null 변형에만 단계를 붙인다.
// 단계 형식 (G5BC와 동일):
//   숫자 단계: {text, eq, ans} — eq에 □ 하나, ans는 숫자 문자열(최대 4자리).
//   선택 단계: {text, eq, ans, choice:[...]} — eq에 □ 하나, ans는 choice 중 하나와 정확히 일치.
// 반환: {steps, final, pic?} — final은 q.a와 같은 값.
//   pic 필수 스킬(15s, 15u, 16g, 16h, 16j, 25ac + 11l·11m null 변형)은 {pic:true}로 q.pic을 함께 보여준다.
// 연결: 함수 정의 전체를 `function stepSol(q){` 바로 앞에 삽입하고,
//   stepSol() 맨 앞(G5A1 디스패치보다 앞, 숫자 전용 가드보다 앞)에 1줄 추가:
//     var r=stepSolG6C(q); if(r) return r;
// 의존: 전역 wbKind, J, hasJong, stripTags, nf.
// 규칙:
//   - 단계 수 1~4개. 얇은 단계(힌트+선택 1단계)는 억지로 숫자 단계를 지어내지 않는다.
//     단, e에 숫자 근거가 있는 스킬(11c·25k·25n·25z·25ak·26a·26am)은 숫자 선행 단계(1~2개)를 붙인다.
//   - 숫자 단계 답은 숫자만·최대 4자리. 키패드 4자리 제한 (25z 할인 금액이 5자리면 숫자 단계 생략).
//   - 단계 문장의 조사는 전부 J()로 처리. 하드코딩 조사 금지.
//     J(x,p)는 x+조사 통째 반환 — 이중 삽입 금지.
//     J() 유효 키는 이가/은는/을를/아야/와과/이로만 — '으로로'는 없음.
//     '에'는 붙임말이 없는 불변 조사라 그대로 쓴다.
//   - 해당 없으면 null 반환 (다른 스킬·다른 변형 가로채기 금지).
//   - 배틀 fast 모드·기존 해설 흐름 건드리지 않는다.
// 설계 근거: 조사 보고서 ~/workspace/monsterdi-town20-test/work/null-g6-survey.md (§2, §3 C형 표, §3 혼합 표).
//   15u의 빨간 면·16j의 가/나/다 라벨·25ac의 그래프 비율은 그림에서만 알 수 있으므로,
//   그림은 {pic:true}로 함께 보여주고 단계는 힌트+선택으로 간다 (G3 14e 전례의 폴백 방식).
function stepSolG6C(q){
  try{
    if(!q||wbKind(q)!=='math')return null;
    const sk=q.sk;if(!sk)return null;
    const G6C={'11c':1,'11n':1,'12l':1,'15s':1,'15u':1,'16g':1,'16h':1,'16j':1,'25k':1,'25n':1,'25z':1,'25ac':1,'25ak':1,'26a':1,'26aj':1,'26am':1,'26l':1,'11d':1,'11l':1,'11m':1,'26ai':1};
    if(!G6C[sk])return null;
    const txt=stripTags(String(q.q||''));
    const eTxt=stripTags(String(q.e||''));
    const ansS=String(q.a);
    const ch=(q.ch||[]).map(String);
    const uniq=a=>[...new Set(a.map(String))];
    const num=(text,eq,ans)=>({text,eq,ans:String(ans)});
    const pick=(text,eq,ans,choice)=>({text,eq,ans:String(ans),choice:choice.map(String)});
    const okChoice=c=>{const u=uniq(c);return u.length>=2&&u.length<=4&&u.includes(ansS);};
    const finish=(steps,final,flags)=>{
      if(!steps||steps.length<1||steps.length>4)return null;
      if(!(typeof final==='number'&&isFinite(final))&&!(typeof final==='string'&&final))return null;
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
      return Object.assign({steps,final},flags||{});
    };
    // 한글 숫자 → 아라비아 숫자 (삼→3 … 구→9)
    const KNUM={'삼':3,'사':4,'오':5,'육':6,'칠':7,'팔':8,'구':9};
    // 틀린 설명 찾기 3종 공용: 선택 마무리 eq
    const wrongPick=(hint)=>finish([pick(hint,'틀린 설명은 □',ansS,ch)],ansS);

    // 11c — 입체도형의 이름 알아보기 (밑면 각 수 □ → 이름 고르기)
    if(sk==='11c'){
      const m=txt.match(/^밑면이 (삼|사|오|육|칠|팔)각형/);
      if(!m||!okChoice(ch))return null;
      const kw=m[1],n=KNUM[kw],prism=txt.indexOf('서로 평행한 면이 2개')>=0;
      if(ansS!==kw+'각'+(prism?'기둥':'뿔'))return null;
      const hint=prism?'밑면이 2개이고 옆면이 직사각형이면 각기둥이에요. 밑면이 몇 각형인지 떠올려 이름을 골라 봐요.':'밑면이 1개이고 옆면이 삼각형이면 각뿔이에요. 밑면이 몇 각형인지 떠올려 이름을 골라 봐요.';
      return finish([
        num('밑면의 모양을 봐요. 밑면은 몇 각형일까요?','밑면은 □각형',n),
        pick(hint,txt.replace(/\?$/,' □'),ansS,ch)
      ],ansS);
    }

    // 11n — 알맞은 그래프 고르기 (힌트+선택 1단계)
    if(sk==='11n'){
      if(!okChoice(ch))return null;
      const H={'꺾은선그래프':'시간에 따라 변하는 모습을 선으로 이은 그래프예요. 어떤 그래프가 알맞을까요?','막대그래프':'항목별 크기를 막대의 길이로 비교하는 그래프예요. 어떤 그래프가 알맞을까요?','띠그래프':'전체 100%를 띠로 나누어 각 부분의 비율을 보여 주는 그래프예요. 어떤 그래프가 알맞을까요?','원그래프':'전체 100%를 원으로 나누어 각 부분의 비율을 보여 주는 그래프예요. 어떤 그래프가 알맞을까요?'};
      const hint=H[ansS];
      if(!hint)return null;
      return finish([pick(hint,txt.replace(/\?$/,' □'),ansS,ch)],ansS);
    }

    // 12l — 원기둥 · 원뿔 · 구 알아보기 (힌트+선택 1단계)
    if(sk==='12l'){
      if(!okChoice(ch))return null;
      const H={'원기둥':'평평한 밑면이 2개이고 옆이 굽은 면인 입체도형이에요. 어느 것일까요?','원뿔':'밑면이 원 1개이고 위가 뾰족한 입체도형이에요. 어느 것일까요?','구':'어느 방향에서 보아도 둥근 공 모양인 입체도형이에요. 어느 것일까요?'};
      const hint=H[ansS];
      if(!hint)return null;
      return finish([pick(hint,txt.replace(/\?$/,' □'),ansS,ch)],ansS);
    }

    // 15s — 각기둥 · 각뿔의 이름(그림) (힌트+선택 1단계, pic 필수)
    if(sk==='15s'){
      if(!okChoice(ch)||!q.pic)return null;
      if(txt!=='이 입체도형의 이름은 무엇일까요?')return null;
      return finish([pick('그림에서 밑면이 몇 개인지, 옆면이 어떤 모양인지 살펴봐요. 밑면이 2개면 각기둥, 1개면 각뿔이에요.','이 입체도형의 이름은 □',ansS,ch)],ansS,{pic:true});
    }

    // 15u — 밑면과 옆면 찾기(그림) (힌트+선택 1단계, pic 필수)
    if(sk==='15u'){
      if(!okChoice(ch)||!q.pic)return null;
      if(txt!=='빨간색으로 색칠한 면의 이름은 무엇일까요?')return null;
      if(ansS!=='밑면'&&ansS!=='옆면')return null;
      return finish([pick('빨간 면이 어디에 있는지 그림에서 봐요. 밑면은 도형의 아래나 위에 있는 다각형 면, 옆면은 둘레를 둘러싼 면이에요.','빨간색으로 색칠한 면은 □',ansS,ch)],ansS,{pic:true});
    }

    // 16g — 원기둥 · 원뿔 · 구 이름(그림) (힌트+선택 1단계, pic 필수)
    if(sk==='16g'){
      if(!okChoice(ch)||!q.pic)return null;
      if(txt!=='이 입체도형의 이름은 무엇일까요?')return null;
      const H={'원기둥':'평평한 밑면이 2개이고 옆이 굽은 면인 입체도형이에요. 그림을 보고 골라 봐요.','원뿔':'밑면이 원 1개이고 위가 뾰족한 입체도형이에요. 그림을 보고 골라 봐요.','구':'어느 방향에서 보아도 둥근 공 모양인 입체도형이에요. 그림을 보고 골라 봐요.'};
      const hint=H[ansS];
      if(!hint)return null;
      return finish([pick(hint,'이 입체도형의 이름은 □',ansS,ch)],ansS,{pic:true});
    }

    // 16h — 돌려서 만든 입체도형(그림) (힌트+선택 1단계, pic 필수)
    if(sk==='16h'){
      if(!okChoice(ch)||!q.pic)return null;
      if(!/^파란 점선(?:\(회전축\)을 중심|을 기준)으로 평면도형을 한 바퀴 돌리면 어떤 입체도형이 될까요\?$/.test(txt))return null; // (회전축)은 예전 글
      const H={'원기둥':'네모(직사각형)를 한 변을 기준으로 돌리면 옆이 둥글게 말리는 모양이 돼요. 그림의 노란 도형을 돌리면 무엇이 될까요?','원뿔':'직각삼각형을 직각을 낀 변을 기준으로 돌리면 한쪽이 뾰족해지는 모양이 돼요. 그림의 노란 도형을 돌리면 무엇이 될까요?','구':'반원을 지름을 기준으로 돌리면 어느 방향에서 보아도 둥근 모양이 돼요. 그림의 노란 도형을 돌리면 무엇이 될까요?'};
      const hint=H[ansS];
      if(!hint)return null;
      return finish([pick(hint,'돌려서 만든 입체도형은 □',ansS,ch)],ansS,{pic:true});
    }

    // 16j — 원뿔의 높이 · 모선 · 밑면의 반지름(그림) (힌트+선택 1단계, pic 필수)
    //   힌트는 e의 정의 그대로 쓴다 (가/나/다 라벨은 그림에만 있어 답이 직접 드러나지 않는다).
    if(sk==='16j'){
      if(!okChoice(ch)||!q.pic)return null;
      const m=txt.match(/^원뿔에서 (.+?)에 해당하는 것은 가, 나, 다 중 어느 것일까요\?$/);
      if(!m)return null;
      const part=m[1];
      if(part!=='모선'&&part!=='높이'&&part!=='밑면의 반지름')return null;
      if(ansS!=='가'&&ansS!=='나'&&ansS!=='다')return null;
      if(!eTxt)return null;
      return finish([pick(eTxt,part+'에 해당하는 것은 □',ansS,ch)],ansS,{pic:true});
    }

    // 25k — 각기둥·각뿔의 틀린 설명 찾기 (틀린 설명 속 수 □ → 고르기, 수 없는 변형은 힌트+선택)
    if(sk==='25k'){
      if(txt!=='각기둥과 각뿔에 대한 설명으로 틀린 것을 찾아보세요.'||!okChoice(ch))return null;
      let m;
      if((m=ansS.match(/^(.+)각기둥의 모서리는 (\d+)개예요\.$/))){
        const n=KNUM[m[1]];
        if(!n||+m[2]!==2*n)return null;
        return finish([
          num('각기둥의 모서리 수는 밑면의 변의 수의 3배예요.',m[1]+'각기둥의 모서리는 □개',3*n),
          pick('모서리 수를 바르게 계산했어요. 계산과 맞지 않는 설명을 골라 봐요.','틀린 설명은 □',ansS,ch)
        ],ansS);
      }
      if(ansS==='각뿔의 옆면은 모두 직사각형이에요.'){
        return wrongPick('각뿔의 옆면은 모두 삼각형이에요. 옆면 모양이 바르지 않은 설명을 골라 봐요.');
      }
      if(ansS==='각기둥의 밑면은 1개예요.'){
        return finish([
          num('각기둥의 밑면은 서로 평행하고 합동인 면이에요. 몇 개일까요?','각기둥의 밑면은 □개',2),
          pick('밑면 수를 바르게 세었어요. 수와 맞지 않는 설명을 골라 봐요.','틀린 설명은 □',ansS,ch)
        ],ansS);
      }
      if((m=ansS.match(/^(.+)각뿔의 꼭짓점은 (\d+)개예요\.$/))){
        const n=KNUM[m[1]];
        if(!n||+m[2]!==n)return null;
        return finish([
          num('각뿔의 꼭짓점은 밑면의 꼭짓점 수 + 1개예요.',m[1]+'각뿔의 꼭짓점은 □개',n+1),
          pick('꼭짓점 수를 바르게 계산했어요. 계산과 맞지 않는 설명을 골라 봐요.','틀린 설명은 □',ansS,ch)
        ],ansS);
      }
      if((m=ansS.match(/^(.+)각기둥의 면은 (\d+)개예요\.$/))){
        const n=KNUM[m[1]];
        if(!n||+m[2]!==n)return null;
        return finish([
          num('각기둥의 면의 수는 옆면의 수에 밑면 2개를 더해요.',m[1]+'각기둥의 면은 □개',n+2),
          pick('면의 수를 바르게 계산했어요. 계산과 맞지 않는 설명을 골라 봐요.','틀린 설명은 □',ansS,ch)
        ],ansS);
      }
      return null;
    }

    // 25n — 몫이 1보다 큰지 작은지 어림하기 (×10 두 수 □□ → 고르기)
    if(sk==='25n'){
      const m=txt.match(/^(\d+)\.(\d) ÷ (\d+)의 몫은 1보다 클까요, 작을까요\?\s*$/);
      if(!m||!okChoice(ch))return null;
      const d1=+m[1],d2=+m[2],n=+m[3],a=d1*10+d2,tenN=10*n,big=a>tenN;
      if(ansS!==(big?'1보다 커요':'1보다 작아요'))return null;
      return finish([
        num('나누어지는 수의 소수점을 오른쪽으로 한 자리 옮겨요(10을 곱해요).',d1+'.'+d2+' × 10 = □',a),
        num('나누는 수에도 똑같이 10을 곱해요.',n+' × 10 = □',tenN),
        pick(J(a,'와과')+' '+J(tenN,'을를')+' 견주어 봐요. 나누어지는 수가 더 크면 몫은 1보다 크고, 더 작으면 1보다 작아요.','몫은 □',ansS,ch)
      ],ansS);
    }

    // 25z — 비율과 백분율의 뜻 바르게 이해하기 (바른 설명 속 계산 □ → 고르기)
    if(sk==='25z'){
      if(txt!=='다음 중 바르게 설명한 것은?'||!okChoice(ch))return null;
      const pickZ=()=>finish([pick('백분율은 기준량을 100으로 볼 때의 비율이에요. 계산이 맞는 설명을 골라 봐요.','바르게 설명한 것은 □',ansS,ch)],ansS);
      let m;
      if((m=ansS.match(/^합격률이 (\d+)%인 시험에 (\d+)명이 지원하면 (\d+)명이 합격해요\.$/))){
        const p=+m[1],T=+m[2],x=+m[3];
        if(x!==T*p/100)return null;
        return finish([
          num('합격자는 지원자 수에 합격률을 곱해 구해요.',T+' × '+p+'/100 = □',x),
          pick('백분율은 기준량을 100으로 볼 때의 비율이에요. 계산이 맞는 설명을 골라 봐요.','바르게 설명한 것은 □',ansS,ch)
        ],ansS);
      }
      if((m=ansS.match(/^정가 ([\d,]+)원의 (\d+)%를 할인하면 ([\d,]+)원이 깎여요\.$/))){
        const P=+m[1].replace(/,/g,''),p=+m[2],y=+m[3].replace(/,/g,'');
        if(y!==P*p/100)return null;
        if(String(y).length>4)return pickZ(); // 5자리 답(예: 10,500원)은 키패드 제한 때문에 숫자 단계 생략
        return finish([
          num('깎이는 금액은 정가에 할인율을 곱해 구해요.',nf(P)+' × '+p+'/100 = □',y),
          pick('백분율은 기준량을 100으로 볼 때의 비율이에요. 계산이 맞는 설명을 골라 봐요.','바르게 설명한 것은 □',ansS,ch)
        ],ansS);
      }
      if((m=ansS.match(/^비율이 ([\d.]+)이면 기준량이 100일 때 비교하는 양은 (\d+)(?:이에요|예요)\.$/))){
        const r=m[1],M=+m[2];
        if(Math.round(parseFloat(r)*100)!==M)return null;
        return finish([
          num('기준량이 100이면 비교하는 양은 비율에 100을 곱한 값이에요.',r+' × 100 = □',M),
          pick('백분율은 기준량을 100으로 볼 때의 비율이에요. 계산이 맞는 설명을 골라 봐요.','바르게 설명한 것은 □',ansS,ch)
        ],ansS);
      }
      return pickZ();
    }

    // 25ac — 그래프를 보고 알 수 있는 내용 고르기 (힌트+선택 1단계, pic 필수)
    if(sk==='25ac'){
      if(!okChoice(ch)||!q.pic)return null;
      if(txt!=='그래프를 보고 알 수 있는 내용으로 알맞은 것은?')return null;
      return finish([pick('그래프에서 각 항목이 차지하는 부분의 크기를 비교해 봐요. 비율이 클수록 차지하는 부분이 커요.','그래프를 보고 알 수 있는 내용으로 알맞은 것은 □',ansS,ch)],ansS,{pic:true});
    }

    // 25ak — 직육면체·정육면체의 틀린 설명 찾기 (틀린 설명 속 수 □ → 고르기, 수 없는 변형은 힌트+선택)
    if(sk==='25ak'){
      if(txt!=='직육면체와 정육면체에 대한 설명으로 틀린 것을 찾아보세요.'||!okChoice(ch))return null;
      if(ansS==='직육면체의 모든 면은 정사각형이에요.'){
        return wrongPick('직육면체의 면은 직사각형이에요. 모든 면이 정사각형인 것은 정육면체예요.');
      }
      if(ansS==='정육면체의 겉넓이는 한 면의 넓이의 4배예요.'){
        return finish([
          num('정육면체의 면은 모두 합동이에요. 면이 몇 개인지 세어 봐요.','정육면체의 면은 □개',6),
          pick('정육면체는 면이 6개이고 모두 합동이라서 겉넓이는 한 면의 넓이의 6배예요.','틀린 설명은 □',ansS,ch)
        ],ansS);
      }
      if(ansS==='1 m³는 1000 cm³예요.'){
        return finish([
          num('1 m를 cm로 바꿔 봐요.','1 m = □ cm',100),
          pick('1 m³ = 100 cm × 100 cm × 100 cm = 1,000,000 cm³예요.','틀린 설명은 □',ansS,ch)
        ],ansS);
      }
      if(ansS==='직육면체의 모서리는 8개예요.'){
        return finish([
          num('직육면체의 모서리를 세어 봐요.','직육면체의 모서리는 □개',12),
          pick('직육면체의 모서리는 12개예요.','틀린 설명은 □',ansS,ch)
        ],ansS);
      }
      if(ansS==='부피의 단위 cm³는 넓이를 나타내는 단위예요.'){
        return wrongPick('cm³는 부피의 단위예요. 넓이의 단위는 cm²예요.');
      }
      return null;
    }

    // 26a — (분수)÷(분수)의 몫이 1보다 큰지 어림하기 (통분한 분자 □□ → 고르기)
    if(sk==='26a'){
      const m=txt.match(/^(\d+)\/(\d+) ÷ (\d+)\/(\d+)의 몫은 1보다 클까요, 작을까요\?\s*$/);
      if(!m||!okChoice(ch))return null;
      const x0=+m[1],x1=+m[2],y0=+m[3],y1=+m[4],X=x0*y1,Y=y0*x1,Dd=x1*y1,big=X>Y;
      if(X===Y)return null;
      if(ansS!==(big?'1보다 커요':'1보다 작아요'))return null;
      return finish([
        num('두 분수를 통분해요. 나누어지는 수의 분자를 구해요.',x0+' × '+y1+' = □',X),
        num('나누는 수의 분자를 구해요.',y0+' × '+x1+' = □',Y),
        pick('통분한 '+J(X+'/'+Dd,'와과')+' '+J(Y+'/'+Dd,'을를')+' 견주어 봐요. 나누어지는 수가 더 크면 몫은 1보다 크고, 더 작으면 1보다 작아요.','몫은 □',ansS,ch)
      ],ansS);
    }

    // 26aj — 입체도형을 자른 단면의 모양 (힌트+선택 1단계)
    if(sk==='26aj'){
      if(!okChoice(ch))return null;
      let hint=null;
      if(txt.indexOf('꼭짓점을 지나')>=0)hint='꼭짓점을 지나 밑면에 수직으로 자르면 뾰족한 세모 모양이 나와요. 어떤 모양일까요?';
      else if(txt.indexOf('평행하게')>=0)hint='밑면과 평행하게 자르면 밑면과 같은 모양의 단면이 나와요. 어떤 모양일까요?';
      else if(txt.indexOf('수직으로')>=0)hint='밑면에 수직으로(세로로) 자르면 세로로 긴 네모 모양이 나와요. 어떤 모양일까요?';
      else if(txt.indexOf('구')===0)hint='구는 어느 방향으로 잘라도 같은 모양이에요. 어떤 모양일까요?';
      if(!hint)return null;
      return finish([pick(hint,txt.replace(/\?$/,' □'),ansS,ch)],ansS);
    }

    // 26am — 원기둥·원뿔·구의 틀린 설명 찾기 (틀린 설명 속 수 □ → 고르기, 수 없는 변형은 힌트+선택)
    if(sk==='26am'){
      if(txt!=='원기둥, 원뿔, 구에 대한 설명으로 틀린 것을 찾아보세요.'||!okChoice(ch))return null;
      if(ansS==='원기둥의 옆면은 원 모양이에요.'||ansS==='원기둥의 옆면은 평면이 아닌 두 개의 원이에요.'){ // 뒤쪽은 예전 글
        return wrongPick('원기둥의 옆면은 굽은 면이고, 원 모양인 것은 두 밑면이에요.');
      }
      if(ansS==='원뿔은 밑면이 2개예요.'){
        return finish([
          num('원뿔의 밑면은 원 모양의 평평한 면이에요. 몇 개일까요?','원뿔의 밑면은 □개',1),
          pick('원뿔의 밑면은 1개예요.','틀린 설명은 □',ansS,ch)
        ],ansS);
      }
      if(ansS==='구는 꼭짓점이 1개 있어요.'){
        return finish([
          num('구는 둥근 공 모양이에요. 꼭짓점이 있는지 세어 봐요.','구의 꼭짓점은 □개',0),
          pick('구에는 꼭짓점이 없어요.','틀린 설명은 □',ansS,ch)
        ],ansS);
      }
      if(ansS==='원기둥의 전개도에서 옆면은 원 모양이에요.'){
        return wrongPick('원기둥의 전개도에서 옆면은 직사각형이에요.');
      }
      if(ansS==='구는 어느 방향에서 보아도 모양이 서로 달라요.'){
        return wrongPick('구는 어느 방향에서 보아도 원 모양이에요.');
      }
      return null;
    }

    // 26l — 나누는 수에 따라 달라지는 몫의 크기 (힌트+선택 1단계)
    if(sk==='26l'){
      const m=txt.match(/^(\d+) ÷ ([\d.]+)의 몫은 (\d+)보다 클까요, 작을까요\?\s*$/);
      if(!m||!okChoice(ch))return null;
      const N=+m[1],dStr=m[2],N2=+m[3],d=parseFloat(dStr),less=d<1;
      if(N!==N2||!isFinite(d)||d===1)return null;
      if(ansS!==(less?'커요':'작아요'))return null;
      return finish([pick('1보다 작은 수로 나누면 몫이 커지고, 1보다 큰 수로 나누면 몫이 작아져요. 나누는 수 '+J(dStr,'은는')+' 1보다 '+(less?'작아요':'커요')+'.',N+' ÷ '+dStr+'의 몫은 '+N+'보다 □',ansS,ch)],ansS);
    }

    // 11d — 각기둥 · 각뿔의 성질: 용어·모양·관계 묻기 변형만 (개수 묻기 변형은 기존 본문 분기가 맡는다)
    if(sk==='11d'){
      if(!okChoice(ch))return null;
      const MAP={
        '각기둥의 옆면은 모두 어떤 모양일까요?':['각기둥의 옆면은 모두 네 각이 직각인 네모 모양이에요. 어떤 모양일까요?','각기둥의 옆면은 모두 □','직사각형'],
        '각뿔의 옆면은 모두 어떤 모양일까요?':['각뿔의 옆면은 모두 세모 모양이에요. 어떤 모양일까요?','각뿔의 옆면은 모두 □','삼각형'],
        '각기둥에서 두 밑면은 서로 어떤 관계일까요?':['각기둥의 두 밑면은 크기와 모양이 똑같고, 서로 마주 보며 나란히 있어요. 어떤 관계일까요?','각기둥의 두 밑면은 서로 □','평행하고 합동이에요'],
        '각뿔에서 옆면이 모두 만나는 점을 무엇이라고 할까요?':['옆면이 모두 만나는 뾰족한 점은 도형의 꼭짓점이에요. 무엇이라고 할까요?','각뿔에서 옆면이 모두 만나는 점은 □','각뿔의 꼭짓점'],
        '각기둥에서 두 밑면 사이의 거리를 무엇이라고 할까요?':['서로 평행한 두 면 사이의 거리를 재는 말이에요. 무엇이라고 할까요?','각기둥의 두 밑면 사이의 거리는 □','높이'],
        '각기둥에서 옆면과 밑면이 만나는 선분을 무엇이라고 할까요?':['면과 면이 만나는 선분이에요. 도형의 뼈대를 이루는 선분을 뭐라고 할까요?','면과 면이 만나는 선분은 □','모서리'],
        '각뿔에서 꼭짓점에서 밑면에 수직으로 내린 선분의 길이를 무엇이라고 할까요?':['꼭짓점에서 밑면에 수직으로 내린 선분의 길이를 재는 말이에요. 무엇이라고 할까요?','꼭짓점에서 밑면에 수직으로 내린 선분의 길이는 □','높이']
      };
      const row=MAP[txt];
      if(!row||row[2]!==ansS)return null;
      return finish([pick(row[0],row[1],ansS,ch)],ansS);
    }

    // 11l — 띠그래프 해석: 가장 많은 과목 고르기 변형만 (%·명수 변형은 기존 본문 분기가 맡는다)
    if(sk==='11l'){
      if(txt.indexOf('가장 많은 학생이 좋아하는 과목은?')<0)return null;
      if(!okChoice(ch)||!q.pic)return null;
      return finish([pick('띠에서 가장 길게 차지하는 칸이 가장 많은 과목이에요. 그림을 잘 보고 골라 봐요.','가장 많은 학생이 좋아하는 과목은 □',ansS,ch)],ansS,{pic:true});
    }

    // 11m — 원그래프 해석: 가장 적은 과목 고르기 변형만 (%·명수 변형은 기존 본문 분기가 맡는다)
    if(sk==='11m'){
      if(txt.indexOf('가장 적은 학생이 좋아하는 과목은?')<0)return null;
      if(!okChoice(ch)||!q.pic)return null;
      return finish([pick('원에서 가장 작은 조각이 가장 적은 과목이에요. 그림을 잘 보고 골라 봐요.','가장 적은 학생이 좋아하는 과목은 □',ansS,ch)],ansS,{pic:true});
    }

    // 26ai — 평면도형을 돌려서 만든 입체도형: 직각삼각형 변형만 (직사각형 숫자 변형은 기존 본문 분기가 맡는다)
    if(sk==='26ai'){
      if(txt!=='직각삼각형의 한 직각변을 기준으로 한 바퀴 돌려 만든 입체도형은?')return null;
      if(ansS!=='원뿔'||!okChoice(ch))return null;
      return finish([pick('직각삼각형을 직각을 낀 한 변을 기준으로 돌리면 한쪽이 뾰족해지는 모양이 돼요. 어떤 입체도형일까요?','직각삼각형의 한 직각변을 기준으로 한 바퀴 돌려 만든 입체도형은 □',ansS,ch)],ansS);
    }

    return null;
  }catch(e){return null;}
}

// ---- 몬스터디 6학년 단계 풀이 — stepSolG6AC (혼합 A+C 7개) ----
// 담당(혼합 A+C 7개 스킬, 전부 sk()):
//   25h 면·모서리·꼭짓점 수로 입체도형 찾기 (공식 □ → n □ → 고르기, 3단계)
//   25l 두 입체도형의 면·모서리·꼭짓점 수 비교 (첫 도형 수 □ → 둘째 도형 수 □ → 고르기, 3단계)
//   25t 비율로 성공률 비교하기 (통분 분자 □□ → 고르기, 3단계)
//   25u 속력 비교하기 (가 속력 □ → 나 속력 □ → 고르기, 3단계)
//   25v 인구 밀도 비교하기 (가 밀도 □ → 나 밀도 □ → 고르기, 3단계)
//   25af 두 직육면체의 부피 비교 (가 부피 □ → 나 부피 □ → 고르기, 3단계)
//   26ak 반지름과 지름으로 구의 크기 비교 (가 지름 □ → 고르기, 2단계)
// 연결: stepSol 맨 앞에 `var r=stepSolG6AC(q); if(r) return r;` 1줄 추가 (G5A1 디스패치보다 앞, 숫자 전용 가드보다 앞).
//   함수 정의 전체를 `function stepSol(q){` 바로 앞에 삽입한다.
// 단계 형식 (G4AC와 동일):
//   숫자 단계: {text, eq, ans} — eq에 □ 하나, ans는 숫자 문자열(최대 4자리).
//   선택 단계: {text, eq, ans, choice:[...]} — eq에 □ 하나, ans는 choice 중 하나와 정확히 일치.
// 반환: {steps, final} — final=String(q.a).
// 규칙:
//   - 단계 수 상한 4개. 숫자 답은 전부 4자리 이하 (25t 통분 분자 최대 132, 25af 부피 최대 729).
//   - 단계 문장의 조사는 전부 J()로 처리. 하드코딩 조사 금지. J() 유효 키는 이가/은는/을를/아야/와과/이로만.
//     J(x,p)는 x+조사 통째를 반환하므로 이중 삽입 금지.
//   - 모든 숫자 단계는 q와 e를 양쪽에서 파싱해 대조한 뒤에만 반환한다 (파싱 실패·불일치 시 null).
//   - 기존 적용 스킬은 건드리지 않는다 (이 7개 id 외에는 전부 null).
function stepSolG6AC(q){
  try{
    if(!q||wbKind(q)!=='math')return null;
    const sk=q.sk;if(!sk)return null;
    const G6AC={'25h':1,'25l':1,'25t':1,'25u':1,'25v':1,'25af':1,'26ak':1};
    if(!G6AC[sk])return null;
    const txt=stripTags(String(q.q||''));
    const eTxt=stripTags(String(q.e||''));
    const ansS=String(q.a);
    const ch=(q.ch||[]).map(String);
    const KN={3:'삼',4:'사',5:'오',6:'육',7:'칠',8:'팔',9:'구'};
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
    // 각기둥/각뿔의 면·모서리·꼭짓점 수 (25h·25l 공용)
    const cnt=(n,prism,k)=>prism?{면:n+2,모서리:3*n,꼭짓점:2*n}[k]:{면:n+1,모서리:2*n,꼭짓점:n+1}[k];
    const formula=(prism,k)=>prism?{면:'+ 2',모서리:'× 3',꼭짓점:'× 2'}[k]:{면:'+ 1',모서리:'× 2',꼭짓점:'+ 1'}[k];

    // 25h — 면·모서리·꼭짓점 수로 입체도형 찾기
    if(sk==='25h'){
      const m=txt.match(/^(면|모서리|꼭짓점)[이가] (\d+)개인 (각기둥|각뿔)의 이름은\?$/);
      if(!m)return null;
      const k=m[1],c=+m[2],sp=m[3],prism=sp==='각기둥';
      let n=0;for(let i=3;i<=9;i++)if(cnt(i,prism,k)===c)n=i;
      if(!n||ansS!==KN[n]+sp||!okChoice(ch))return null;
      const f=formula(prism,k);
      return finishC([
        pick(sp+'의 '+k+' 수는 밑면의 변의 수로 구할 수 있어요. 어떻게 계산할까요?','(밑면의 변의 수) □',f,['+ 1','+ 2','× 2','× 3']),
        num('밑면의 변의 수를 구해요.','□ '+f+' = '+c,n),
        pick('밑면의 변이 '+n+'개인 '+sp+'의 이름은?',sp+'의 이름은 □',ansS,ch)
      ]);
    }

    // 25l — 두 입체도형의 면·모서리·꼭짓점 수 비교
    if(sk==='25l'){
      const m=txt.match(/^(.+?)과 (.+?) 중 (면|모서리|꼭짓점)[이가] 더 (많은|적은) 도형은\?$/);
      if(!m)return null;
      const A=m[1],B=m[2],k=m[3],more=m[4];
      const em=eTxt.match(/^(.+?)의 (면|모서리|꼭짓점) 수는 (\d+)개, (.+?)의 (면|모서리|꼭짓점) 수는 (\d+)개예요\./);
      if(!em||em[1]!==A||em[2]!==k||em[4]!==B||em[5]!==k)return null;
      const c1=+em[3],c2=+em[6];
      if(c1===c2)return null;
      const want=more==='많은'?(c1>c2?A:B):(c1<c2?A:B);
      if(ansS!==want||!okChoice(ch))return null;
      // 이름에서 n·각기둥/각뿔을 읽어 e의 수와 한 번 더 대조한다.
      const parseNm=nm=>{const mm=nm.match(/^(삼|사|오|육|칠|팔|구)각(기둥|뿔)$/);if(!mm)return null;const nn={'삼':3,'사':4,'오':5,'육':6,'칠':7,'팔':8,'구':9}[mm[1]];return{n:nn,prism:mm[2]==='기둥'};};
      const pA=parseNm(A),pB=parseNm(B);
      if(!pA||!pB)return null;
      if(cnt(pA.n,pA.prism,k)!==c1||cnt(pB.n,pB.prism,k)!==c2)return null;
      return finishC([
        num(A+'의 '+k+' 수를 구해 봐요.',A+'의 '+J(k,'은는')+' □개',c1),
        num(B+'의 '+k+' 수를 구해 봐요.',B+'의 '+J(k,'은는')+' □개',c2),
        pick(J(A,'은는')+' '+c1+'개, '+J(B,'은는')+' '+c2+'개예요. '+J(k,'이가')+' 더 '+more+' 도형은?','더 '+more+' 도형은 □',ansS,ch)
      ]);
    }

    // 25t — 비율로 성공률 비교하기
    if(sk==='25t'){
      const m=txt.match(/^(.+?)(?:은|는) (\d+)번 중 (\d+)번, (.+?)(?:은|는) (\d+)번 중 (\d+)번 성공했어요\. 성공률이 더 높은 사람은\?$/);
      if(!m)return null;
      const A=m[1],n1=+m[2],k1=+m[3],B=m[4],n2=+m[5],k2=+m[6];
      const em=eTxt.match(/^성공률은 \d+\/\d+(?:과|와) \d+\/\d+(?:이에요|예요)\. 통분하면 (\d+)\/(\d+)(?:과|와) (\d+)\/(\d+)이므로 (.+?)의 성공률이 더 높아요\./);
      if(!em)return null;
      const m1=+em[1],D=+em[2],m2=+em[3],D2=+em[4],ansName=em[5];
      if(D!==n1*n2||D2!==n1*n2)return null;
      if(m1!==k1*n2||m2!==k2*n1||m1===m2)return null;
      if(ansName!==ansS||ansS!==(m1>m2?A:B))return null;
      if(!okChoice(ch)||ch.length!==2||!ch.includes(A)||!ch.includes(B))return null;
      return finishC([
        num('두 분수를 분모 '+J(D,'이로')+' 통분해 봐요.',k1+'/'+n1+' = □/'+D,m1),
        num(B+'의 성공률도 통분해 봐요.',k2+'/'+n2+' = □/'+D,m2),
        pick('통분한 분자가 더 큰 사람의 성공률이 더 높아요.','성공률이 더 높은 사람은 □',ansS,ch)
      ]);
    }

    // 25u — 속력 비교하기
    if(sk==='25u'){
      const em=eTxt.match(/^속력 = 거리 ÷ 시간이에요\. 가: (\d+) ÷ (\d+) = (\d+), 나: (\d+) ÷ (\d+) = (\d+)\(km\/시\)\./);
      if(!em)return null;
      const d1=+em[1],t1=+em[2],v1=+em[3],d2=+em[4],t2=+em[5],v2=+em[6];
      const qm=txt.match(/^가 자동차는 (\d+) km를 (\d+)시간 동안, 나 자동차는 (\d+) km를 (\d+)시간 동안 일정한 빠르기로 달렸어요\. 더 빠른 자동차는\?$/);
      if(!qm||+qm[1]!==d1||+qm[2]!==t1||+qm[3]!==d2||+qm[4]!==t2)return null;
      if(v1!==d1/t1||v2!==d2/t2||v1===v2)return null;
      if(ansS!==(v1>v2?'가 자동차':'나 자동차'))return null;
      if(!okChoice(ch))return null;
      return finishC([
        num('속력은 거리 ÷ 시간이에요. 가 자동차의 속력을 구해 봐요.',d1+' ÷ '+t1+' = □',v1),
        num('나 자동차의 속력도 구해 봐요.',d2+' ÷ '+t2+' = □',v2),
        pick('두 속력을 비교해 봐요. 더 빠른 자동차는?','더 빠른 자동차는 □',ansS,ch)
      ]);
    }

    // 25v — 인구 밀도 비교하기 (25u와 같은 뼈대)
    if(sk==='25v'){
      const qm=txt.match(/^가 마을은 넓이가 (\d+) km²이고 ([\d,]+)명이 살아요\. 나 마을은 넓이가 (\d+) km²이고 ([\d,]+)명이 살아요\. 인구 밀도가 더 높은 마을은\?$/);
      if(!qm)return null;
      const a1=+qm[1],p1=+qm[2].replace(/,/g,''),a2=+qm[3],p2=+qm[4].replace(/,/g,'');
      const em=eTxt.match(/^인구 밀도 = 인구 ÷ 넓이예요\. 가: ([\d,]+) ÷ (\d+) = (\d+), 나: ([\d,]+) ÷ (\d+) = (\d+)\(명\/km²\)\./);
      if(!em||+em[1].replace(/,/g,'')!==p1||+em[2]!==a1||+em[4].replace(/,/g,'')!==p2||+em[5]!==a2)return null;
      const e1=+em[3],e2=+em[6];
      if(e1!==p1/a1||e2!==p2/a2||e1===e2)return null;
      if(ansS!==(e1>e2?'가 마을':'나 마을'))return null;
      if(!okChoice(ch))return null;
      return finishC([
        num('인구 밀도는 인구 ÷ 넓이예요. 가 마을의 인구 밀도를 구해 봐요.',nf(p1)+' ÷ '+a1+' = □',e1),
        num('나 마을의 인구 밀도도 구해 봐요.',nf(p2)+' ÷ '+a2+' = □',e2),
        pick('두 인구 밀도를 비교해 봐요. 인구 밀도가 더 높은 마을은?','인구 밀도가 더 높은 마을은 □',ansS,ch)
      ]);
    }

    // 25af — 두 직육면체의 부피 비교
    if(sk==='25af'){
      const qm=txt.match(/^가 상자는 가로 (\d+) cm, 세로 (\d+) cm, 높이 (\d+) cm이고, 나 상자는 가로 (\d+) cm, 세로 (\d+) cm, 높이 (\d+) cm예요\. 부피가 더 큰 상자는\?$/);
      if(!qm)return null;
      const A=[+qm[1],+qm[2],+qm[3]],B=[+qm[4],+qm[5],+qm[6]];
      const va=A[0]*A[1]*A[2],vb=B[0]*B[1]*B[2];
      if(va===vb)return null;
      const em=eTxt.match(/^가: (\d+) × (\d+) × (\d+) = (\d+)\(cm³\), 나: (\d+) × (\d+) × (\d+) = (\d+)\(cm³\)예요\./);
      if(!em||+em[1]!==A[0]||+em[2]!==A[1]||+em[3]!==A[2]||+em[4]!==va||+em[5]!==B[0]||+em[6]!==B[1]||+em[7]!==B[2]||+em[8]!==vb)return null;
      if(ansS!==(va>vb?'가 상자':'나 상자'))return null;
      if(!okChoice(ch))return null;
      return finishC([
        num('직육면체의 부피는 (가로) × (세로) × (높이)예요. 가 상자의 부피를 구해 봐요.',A.join(' × ')+' = □',va),
        num('나 상자의 부피도 구해 봐요.',B.join(' × ')+' = □',vb),
        pick('두 부피를 비교해 봐요. 부피가 더 큰 상자는?','부피가 더 큰 상자는 □',ansS,ch)
      ]);
    }

    // 26ak — 반지름과 지름으로 구의 크기 비교
    if(sk==='26ak'){
      const qm=txt.match(/^가 구의 반지름은 (\d+) cm이고, 나 구의 지름은 (\d+) cm예요\. 더 큰 구는\?$/);
      if(!qm)return null;
      const r=+qm[1],d=+qm[2];
      const em=eTxt.match(/^가 구의 지름은 (\d+) × 2 = (\d+)\(cm\), 나 구의 지름은 (\d+) cm예요\. 지름이 더 큰 구가 더 커요\./);
      if(!em||+em[1]!==r||+em[2]!==2*r||+em[3]!==d)return null;
      if(2*r===d)return null;
      if(ansS!==(2*r>d?'가 구':'나 구'))return null;
      if(!okChoice(ch))return null;
      return finishC([
        num('구의 크기는 지름으로 비교해요. 가 구의 지름을 구해 봐요.',r+' × 2 = □',2*r),
        pick('가 구의 지름은 '+2*r+' cm, 나 구의 지름은 '+d+' cm예요. 더 큰 구는?','더 큰 구는 □',ansS,ch)
      ]);
    }

    return null;
  }catch(e){return null;}
}

// ---- 몬스터디 4학년 단계 풀이 — stepSolG4D (새 스킬 4x01~4x25, 4y201~4y224, 49개) ----
// 연결: 이 함수 전체를 `function stepSol(q){` 바로 앞에 삽입하고,
//   stepSol() 맨 앞 디스패치에 `var r=stepSolG4D(q); if(r) return r;` 1줄을 추가한다.
// 단계 형식 (G3D/G4A와 동일):
//   숫자 단계: {text, eq, ans} — eq에 □ 하나, ans는 숫자 문자열(최대 4자리).
//   선택 단계: {text, eq, ans, choice:[...]} — eq에 □ 하나, ans는 choice 중 하나와 정확히 일치.
// 반환: {steps, final, pic?, model?, vert?} — 숫자 답은 final=ansN, 문자열 답은 final=ansS.
// 의존: stripTags, J, hasJong, wbKind, nf (index.html 최상위 스코프에 이미 있음).
// 규칙:
//   - 해당 없으면 null 반환 (다른 스킬·다른 변형 가로채기 금지).
//   - 단계 문장의 조사는 전부 J()로 처리. 하드코딩 조사 금지. J(x,p)는 x+조사 통째 반환 — 이중 삽입 금지.
//   - JOSAFIX 함정: q.q는 makeQ에서 JOSAFIX를 거친 표시 문장이다. 정규식·문구 비교는
//     숫자 뒤 조사를 [을를]/[와과]/[은는] 클래스로 쓸 것. 하드코딩 조사로 매칭하지 말 것.
//   - 단계 수 상한 8개 (자리 숫자 단계(digSteps) 포함 시 — G4A와 동일).
//   - 분수·소수·식 답은 finishS/finishC로 문자열 final을 반환한다. 숫자 단계 답은 4자리 이하.
function stepSolG4D(q){
  try{
    if(!q||wbKind(q)!=='math')return null;
    const sk=q.sk;if(!sk||(sk.slice(0,2)!=='4x'&&sk.slice(0,2)!=='4y'))return null;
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
      if(!steps||steps.length<1||steps.length>8)return false;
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
    const finishS=(steps,expected,flags)=>{
      if(!checkSteps(steps))return null;
      if(ansS!==expected)return null;
      return Object.assign({steps,final:ansS},flags||{});
    };
    const PLACE_NAMES=['억','천만','백만','십만','만','천','백','십','일'];
    const PLACE_UNITS=[1e8,1e7,1e6,1e5,1e4,1e3,1e2,1e1,1];
    const digSteps=(n,intro)=>{
      const clean=intro.replace(/\s*답의 자리 숫자를 하나씩 써 봐요\.?/,'').trim()||intro;
      return [num(clean,'답은 □',n)];
    };
    const parseFracAns=s=>{const m=String(s).match(/^(?:(\d+) )?(\d+)\/(\d+)$/);return m?{w:m[1]?+m[1]:0,n:+m[2],d:+m[3]}:null;};

    // ---------- 4x01 조 읽기 ----------
    if(sk==='4x01'){
      const m=txt.match(/([\d,]+)(?:을\(를\)|[을를]) 읽으면/);if(!m)return null;
      const N=+m[1].replace(/,/g,'');
      const J1=Math.floor(N/1e12),rem=N-J1*1e12;
      if(J1<1||J1>999||rem<=0)return null;
      let unit,E;
      if(rem%1e11===0){unit='천억';E=rem/1e11;}
      else if(rem%1e10===0){unit='백억';E=rem/1e10;}
      else if(rem%1e8===0){unit='억';E=rem/1e8;}
      else return null;
      if(E<1||E>9)return null;
      return finishC([
        num('조 앞에 오는 수는?', '□조', J1),
        num('조 뒤에 오는 수는?', '□'+unit, E)
      ]);
    }
    // ---------- 4x02 조 단위로 나타내기 ----------
    if(sk==='4x02'){
      const m=txt.match(/(\d+)조는 1(억|만)이 몇 개일까요\?/);if(!m)return null;
      const J1=+m[1],unit=m[2],base=unit==='억'?10000:100000000,ans=J1*base;
      if(+ansS.replace(/,/g,'')!==ans)return null;
      if(J1===1){
        return finishC([pick('1조는 1'+unit+'이 몇 개일까요?','1조는 1'+unit+'이 □개',ansS,ch)]);
      }
      return finishC([
        pick('1조는 1'+unit+'이 몇 개일까요?','1조는 1'+unit+'이 □개',nf(base),[nf(base),nf(base/10),nf(base*10),nf(base/100)]),
        pick(J1+'조는 1'+unit+'이 몇 개일까요?',J1+'조는 1'+unit+'이 □개',ansS,ch)
      ]);
    }
    // ---------- 4x03 뛰어 세기 빈칸 채우기 ----------
    if(sk==='4x03'){
      const m=txt.match(/([\d,]+(?:억|조)?)씩 (?:거꾸로 )?뛰어 세어요\. (.+?)에서 □ 안에 들어갈 수는\?/);if(!m)return null;
      const P=x=>parseInt(x.replace(/,/g,''),10)*(/조$/.test(x)?1e12:/억$/.test(x)?1e8:1),big=/[억조]$/.test(m[1]);
      const F=v=>!big?nf(v):v%1e12===0?v/1e12+'조':v%1e8===0?v/1e8+'억':v/1e4+'만';
      const step=P(m[1]);
      const parts=m[2].split(', ');
      if(parts.length!==4)return null;
      const bi=parts.indexOf('□');if(bi<0)return null;
      const nums=parts.map(p=>p==='□'?null:P(p));
      if(nums.some(v=>v!==null&&!isFinite(v)))return null;
      let dir=1;
      for(let i=0;i<3;i++){if(nums[i]!==null&&nums[i+1]!==null){dir=nums[i+1]>nums[i]?1:-1;break;}}
      let blank;
      if(bi>0)blank=nums[bi-1]+dir*step;
      else blank=nums[bi+1]-dir*step;
      if(blank!==P(ansS))return null;
      return finishC([
        pick('얼마씩 뛰어 세고 있나요?','□씩 뛰어 세어요',F(step),[F(step),F(step*10),F(step/10),F(step*2)]),
        pick('□ 안에 들어갈 수는?','빈칸에 들어갈 수는 □',ansS,ch)
      ]);
    }
    // ---------- 4x26 만의 자리 숫자가 나타내는 값 ----------
    if(sk==='4x26'){
      const m=txt.match(/([\d,]+)에서 만의 자리 숫자가 나타내는 값은\?/);if(!m)return null;
      const n=+m[1].replace(/,/g,'');
      if(n<10000||n>99999)return null;
      const d=Math.floor(n/10000);
      if(d*10000!==ansN)return null;
      return finishC([
        num('만의 자리 숫자는 몇일까요?','만의 자리 숫자는 □',d),
        pick('그 숫자가 나타내는 값은?','만의 자리 숫자가 나타내는 값은 □',ansS,ch)
      ]);
    }
    // ---------- 4x27 다섯 자리 수 읽기 ----------
    if(sk==='4x27'){
      if(txt.indexOf('다음 수를 바르게 읽은 것은?')!==0)return null;
      const nm=txt.match(/(\d[\d,]*)/);
      if(!nm)return null;
      const n=+nm[1].replace(/,/g,'');
      if(!isFinite(n)||n<10000||n>99999)return null;
      const KD=['','일','이','삼','사','오','육','칠','팔','구'];
      const g4r=x=>{let s='';for(const pair of [['천',1000],['백',100],['십',10]]){const d=Math.floor(x/pair[1])%10;if(d)s+=(d===1?'':KD[d])+pair[0];}const o=x%10;if(o)s+=KD[o];return s;};
      const koNumR=m=>{const eok=Math.floor(m/1e8),man=Math.floor(m%1e8/1e4),il=m%1e4;let s='';if(eok)s+=g4r(eok)+'억';if(man)s+=g4r(man)+'만';if(il)s+=g4r(il);return s;};
      if(koNumR(n)!==ansS.replace(/ /g,'')||!okChoice(ch))return null;
      return finishC([
        pick('뒤에서부터 네 자리씩 끊어 읽어요. 만 · 일의 순서로 읽어요. 바르게 읽은 것을 골라 봐요.','다음 수를 바르게 읽은 것은 □',ansS,ch)
      ]);
    }
    // ---------- 4x28 억 읽기(십억·백억·천억) ----------
    if(sk==='4x28'){
      if(txt.indexOf('다음 수를 바르게 읽은 것은?')!==0)return null;
      const nm=txt.match(/(\d[\d,]*)/);
      if(!nm)return null;
      const n=+nm[1].replace(/,/g,'');
      if(!isFinite(n)||n<1e9||n>=1e12)return null;
      const KD=['','일','이','삼','사','오','육','칠','팔','구'];
      const g4r=x=>{let s='';for(const pair of [['천',1000],['백',100],['십',10]]){const d=Math.floor(x/pair[1])%10;if(d)s+=(d===1?'':KD[d])+pair[0];}const o=x%10;if(o)s+=KD[o];return s;};
      const koNumR=m=>{const eok=Math.floor(m/1e8),man=Math.floor(m%1e8/1e4),il=m%1e4;let s='';if(eok)s+=g4r(eok)+'억';if(man)s+=g4r(man)+'만';if(il)s+=g4r(il);return s;};
      if(koNumR(n)!==ansS.replace(/ /g,'')||!okChoice(ch))return null;
      return finishC([
        pick('뒤에서부터 네 자리씩 끊어 읽어요. 억 · 만 · 일의 순서로 읽어요. 바르게 읽은 것을 골라 봐요.','다음 수를 바르게 읽은 것은 □',ansS,ch)
      ]);
    }
    // ---------- 4x04 각의 크기 비교(각도 수로) ----------
    if(sk==='4x04'){
      const m=txt.match(/가 각은 (\d+)°, 나 각은 (\d+)°예요\. (더 큰|더 작은) 각은 어느 것일까요\?/);if(!m)return null;
      const d1=+m[1],d2=+m[2],big=m[3]==='더 큰';
      const ans=big?(d1>d2?'가':'나'):(d1<d2?'가':'나');
      if(ansS!==ans)return null;
      const win=big?Math.max(d1,d2):Math.min(d1,d2);
      return finishC([
        num('두 각의 크기를 비교해요.','더 '+(big?'큰':'작은')+' 각은 □°',win),
        pick('더 '+(big?'큰':'작은')+' 각은 어느 것일까요?','더 '+(big?'큰':'작은')+' 각은 □',ansS,ch)
      ]);
    }
    // ---------- 4x05 각도 어림하기(기준 각과 비교) ----------
    if(sk==='4x05'){
      const m=txt.match(/직각보다 (크고 평각보다 작은|작은) 각은 몇 도쯤 될까요\?/);if(!m)return null;
      const deg=parseInt(ansS,10);
      if(!isFinite(deg))return null;
      if(m[1]==='크고 평각보다 작은'){
        if(deg<=90||deg>=180)return null;
        return finishC([
          num('직각은 몇 도일까요?','직각은 □°',90),
          num('평각은 몇 도일까요?','평각은 □°',180),
          pick('90°보다 크고 180°보다 작은 각은?','90°보다 크고 180°보다 작은 각은 □',ansS,ch)
        ]);
      }
      if(deg>=90)return null;
      return finishC([
        num('직각은 몇 도일까요?','직각은 □°',90),
        pick('90°보다 작은 각은?','90°보다 작은 각은 □',ansS,ch)
      ]);
    }
    // ---------- 4x06 각도 어림하기(그림) ----------
    if(sk==='4x06'){
      const m=ansS.match(/^(\d+)°쯤$/);if(!m)return null;
      const deg=+m[1];
      if(deg<5||deg>180||deg===90)return null;
      return finishC([
        pick('이 각은 직각보다 클까요, 작을까요?','이 각은 직각보다 □',deg<90?'작아요':'커요',['작아요','커요']),
        pick('몇 도쯤 될까요?','몇 도쯤 될까요? □',ansS,ch)
      ],{pic:true});
    }
    // ---------- 4x07 사각형의 나머지 한 각(그림) ----------
    if(sk==='4x07'){
      const m=txt.match(/세 각은 (\d+)°, (\d+)°, (\d+)°예요/);if(!m)return null;
      const a=+m[1],b=+m[2],c=+m[3],sum=a+b+c,x=360-sum;
      if(x!==ansN)return null;
      return finishA([
        num('사각형 네 각의 합은 몇 도일까요?','네 각의 합은 □°',360),
        num('알고 있는 세 각의 합은?',a+' + '+b+' + '+c+' = □',sum),
        num('360°에서 세 각의 합을 빼요.','360 − '+sum+' = □',x)
      ],x,{pic:true});
    }
    // ---------- 4x08 이야기로 (세 자리)×(몇십) ----------
    if(sk==='4x08'){
      const m=txt.match(/한 상자에 \S+ (\d+)개씩 들어 있어요\. (\d+)상자에는/);if(!m)return null;
      const a=+m[1],b=+m[2],t=b/10,ans=a*b;
      if(b%10!==0||ans!==ansN)return null;
      const steps=[num('몇십은 10씩 묶은 수예요. '+a+' × '+t+'을 먼저 계산해요.',a+' × '+t+' = □',a*t)]
        .concat(digSteps(ans,'0을 하나 붙이면 답이 돼요. 답의 자리 숫자를 하나씩 써 봐요.'));
      return finishA(steps,ans);
    }
    // ---------- 4x09 이야기로 (몇십)으로 나누기 ----------
    if(sk==='4x09'){
      const m=txt.match(/(\d+)개를 (\d+)명에게 똑같이 나누어/);if(!m)return null;
      const n=+m[1],b=+m[2],qq=n/b;
      if(n%10!==0||b%10!==0||!Number.isInteger(qq)||qq!==ansN)return null;
      return finishA([
        num('몇십으로 나누려면 끝의 0을 하나씩 떼고 나누면 돼요.',(n/10)+' ÷ '+(b/10)+' = □',qq)
      ],qq);
    }
    // ---------- 4x10 나눗셈 어림하기 ----------
    if(sk==='4x10'){
      const mq=txt.match(/(\d+) ÷ (\d+)의 몫을 어림하면/);if(!mq)return null;
      const n=+mq[1],d=+mq[2];
      const me=eTxt.match(/(\d+)쯤이에요\. (\d+) ÷ (\d+) = (\d+)/);if(!me)return null;
      const mm=+me[1],m2=+me[2],d2=+me[3],qe=+me[4];
      if(mm!==m2||d!==d2||m2%d!==0||m2/d!==qe||qe!==ansN)return null;
      return finishA([
        num('나누는 수 '+d+'로 나누어떨어지는 가까운 수를 찾아요.',n+'과 가까운 '+d+'의 배수는 □',m2),
        num(m2+' ÷ '+d+'를 계산해요.',m2+' ÷ '+d+' = □',qe)
      ],qe);
    }
    // ---------- 4x11 정삼각형의 한 변 구하기(둘레) ----------
    if(sk==='4x11'){
      let m=txt.match(/(?:둘레가|세 변의 길이의 합이) (\d+) ?cm(?:(?:이에|예)요|인 정삼각형이 있어요)\. 한 변/);
      if(m){
        const P=+m[1];
        if(P%3!==0||P/3!==ansN)return null;
        return finishA([num('정삼각형은 세 변의 길이가 모두 같아요.',P+' ÷ 3 = □',P/3)],P/3);
      }
      m=txt.match(/한 변이 (\d+) ?cm인 정삼각형의 (?:둘레|세 변의 길이의 합)은?는?/);
      if(!m)return null;
      const s=+m[1];
      if(3*s!==ansN)return null;
      return finishA([num('정삼각형은 세 변의 길이가 모두 같아요.',s+' × 3 = □',3*s)],3*s);
    }
    // ---------- 4x12 두 가지 기준으로 삼각형 분류하기(표) ----------
    if(sk==='4x12'){
      const m=txt.match(/세 변의 길이가 (.+?)고, (.+?)요\. 이 삼각형은/);if(!m)return null;
      const sideMap={'모두 다르':'부등변삼각형','두 변만 같':'이등변삼각형','모두 같':'정삼각형'};
      const angMap={'세 각이 모두 90°보다 작아':'예각삼각형','한 각이 90°예':'직각삼각형','한 각이 90°보다 커':'둔각삼각형'};
      const side=sideMap[m[1]],ang=angMap[m[2]];
      if(!side||!ang)return null;
      if(ansS!==side+', '+ang)return null;
      return finishC([
        pick('변의 길이로 보면 어떤 삼각형일까요?','변의 길이로는 □',side,['부등변삼각형','이등변삼각형','정삼각형']),
        pick('각의 크기로 보면 어떤 삼각형일까요?','각의 크기로는 □',ang,['예각삼각형','직각삼각형','둔각삼각형']),
        pick('두 가지 기준으로 분류하면?','두 가지 기준으로는 □',ansS,ch)
      ]);
    }
    // ---------- 4x13 막대그래프 읽기(눈금) ----------
    if(sk==='4x13'){
      const m=txt.match(/눈금 한 칸은 (\d+)명이에요\. \S+[을를] 좋아하는 학생의 막대가 눈금 (\d+)칸까지 올라가 있어요/);if(!m)return null;
      const pc=+m[1],k=+m[2];
      if(pc*k!==ansN)return null;
      return finishA([num('눈금 한 칸이 '+pc+'명이니까 칸 수만큼 곱해요.',pc+' × '+k+' = □',pc*k)],pc*k);
    }
    // ---------- 4x14 자료를 조사하여 막대그래프로 나타내기 ----------
    if(sk==='4x14'){
      const m=txt.match(/사과 (\d+)명, 귤 (\d+)명, 딸기 (\d+)명, 포도 (\d+)명/);if(!m)return null;
      const items=['사과','귤','딸기','포도'],cs=[+m[1],+m[2],+m[3],+m[4]];
      const mx=Math.max(...cs),ans=items[cs.indexOf(mx)];
      if(new Set(cs).size<4||ansS!==ans)return null;
      return finishC([
        num('가장 많은 학생이 좋아하는 과일은 몇 명일까요?','가장 많은 과일은 □명',mx),
        pick('가장 긴 막대는 어느 과일일까요?','가장 긴 막대는 □',ansS,ch)
      ]);
    }
    // ---------- 4x15 막대그래프 그리기(자료 값 구하기) ----------
    if(sk==='4x15'){
      const m=txt.match(/눈금 한 칸이 (\d+)명인 막대그래프를 그리려고 해요\. (\S+) 막대는 눈금 몇 칸까지/);if(!m)return null;
      const pc=+m[1],target=m[2];
      const cm=txt.match(new RegExp(target+' (\\d+)명'));if(!cm)return null;
      const v=+cm[1],k=v/pc;
      if(!Number.isInteger(k)||k!==ansN)return null;
      return finishA([num(target+'은(는) '+v+'명이에요. '+pc+'명씩 몇 칸일까요?',v+' ÷ '+pc+' = □',k)],k);
    }
    // ---------- 4x16 막대그래프를 보고 생활 문제 해결하기 ----------
    if(sk==='4x16'){
      const m=txt.match(/월요일 (\d+)명, 화요일 (\d+)명, 수요일 (\d+)명, 목요일 (\d+)명/);if(!m)return null;
      const vs=[+m[1],+m[2],+m[3],+m[4]],mx=Math.max(...vs),mn=Math.min(...vs);
      if(mx-mn!==ansN)return null;
      return finishA([
        num('가장 많은 날은 몇 명일까요?','가장 많은 날은 □명',mx),
        num('가장 적은 날은 몇 명일까요?','가장 적은 날은 □명',mn),
        num('두 날의 차이를 구해요.',mx+' − '+mn+' = □',mx-mn)
      ],mx-mn);
    }
    // ---------- 4x17 막대그래프 비교하기 ----------
    if(sk==='4x17'){
      const m=txt.match(/1반에서 \S+[을를] 좋아하는 학생은 (\d+)명, 2반에서는 (\d+)명/);if(!m)return null;
      const a=+m[1],b=+m[2],more=b>a?'2반':'1반',diff=Math.abs(a-b);
      if(a===b||diff!==ansN)return null;
      return finishC([
        pick('더 많은 반은 어느 반일까요?','더 많은 반은 □',more,['1반','2반']),
        num('두 반의 차이를 구해요.',Math.max(a,b)+' − '+Math.min(a,b)+' = □',diff)
      ]);
    }
    // ---------- 4x18 수의 배열 규칙을 식으로 나타내기 ----------
    if(sk==='4x18'){
      const m=txt.match(/수의 배열: (\d+), (\d+), (\d+), (\d+)(?:, (\d+))?, … □번째 수/);if(!m)return null;
      const t=[+m[1],+m[2],+m[3],+m[4]],d=t[1]-t[0];
      if(t[2]-t[1]!==d||t[3]-t[2]!==d)return null;
      if(m[5]!==undefined&&+m[5]-t[3]!==d)return null;
      if(ansS!=='□ × '+d)return null;
      return finishC([
        num('수가 얼마씩 커지고 있나요?',t[1]+' − '+t[0]+' = □',d),
        pick('□번째 수는 어떤 식으로 나타낼 수 있을까요?','나타낸 식은 □',ansS,ch)
      ]);
    }
    // ---------- 4x19 식으로 나타낸 규칙으로 값 구하기 ----------
    if(sk==='4x19'){
      const m=txt.match(/규칙은 □ ([×+]) (\d+)(?:이에|예)요\. (\d+)번째 수/);if(!m)return null;
      const op=m[1],a=+m[2],n=+m[3],ans=op==='×'?n*a:n+a;
      if(ans!==ansN)return null;
      return finishA([num('□에 '+n+'을 넣어요.',op==='×'?n+' × '+a+' = □':n+' + '+a+' = □',ans)],ans);
    }
    // ---------- 4x20 도형 배열 규칙을 식으로 나타내기 ----------
    if(sk==='4x20'){
      const m=txt.match(/1개 만들면 (\d+)개, 2개 만들면 (\d+)개(?:, 3개 만들면 (\d+)개)?/);if(!m)return null;
      const c1=+m[1],c2=+m[2],c3=m[3]?+m[3]:null,d=c2-c1;
      if(c3!==null&&c3-c2!==d)return null;
      if(ansS!=='□ × '+d+' + 1')return null;
      return finishC([
        num('하나씩 늘 때마다 몇 개씩 더 필요할까요?',c2+' − '+c1+' = □',d),
        pick('□개를 만들려면 성냥개비가 몇 개 필요할까요?','성냥개비는 □개',ansS,ch)
      ]);
    }
    // ---------- 4x21 식으로 나타낸 도형 배열 규칙으로 개수 구하기 ----------
    if(sk==='4x21'){
      const m=txt.match(/규칙은 □ × (\d+) \+ 1개예요\. 정사각형 (\d+)개/);if(!m)return null;
      const d=+m[1],n=+m[2];
      if(n*d+1!==ansN)return null;
      return finishA([
        num('□에 '+n+'을 넣어요. 먼저 곱해요.',n+' × '+d+' = □',n*d),
        num('1을 더해요.',(n*d)+' + 1 = □',n*d+1)
      ],n*d+1);
    }
    // ---------- 4x22 덧셈식·뺄셈식 배열에서 규칙 찾기 ----------
    if(sk==='4x22'){
      let m=txt.match(/^((?:\d+ \+ )*\d+)[은는] 얼마일까요\?/);
      if(m){
        const terms=m[1].split(' + ').map(Number),k=terms.length;
        if(k<3)return null;
        for(let i=0;i<k;i++)if(terms[i]!==2*i+1)return null;
        if(k*k!==ansN)return null;
        return finishA([
          num('홀수가 몇 개일까요?','홀수는 □개',k),
          num('홀수 '+k+'개를 더하면 '+k+'의 제곱이 돼요.',k+' × '+k+' = □',k*k)
        ],k*k);
      }
      m=txt.match(/(\d+) − (\d+) = (\d+), \1 − (\d+) = (\d+), \1 − (\d+) = (\d+), … 다음 \1 − (\d+)[은는] 얼마일까요\?/);
      if(!m)return null;
      const S=+m[1],d1=+m[2],r1=+m[3],d2=+m[4],r2=+m[5],d3=+m[6],r3=+m[7],d4=+m[8];
      const d=d2-d1;
      if(d3-d2!==d||r1!==S-d1||r2!==S-d2||r3!==S-d3)return null;
      if(S-d4!==ansN)return null;
      return finishA([
        num('빼는 수가 얼마씩 커지고 있나요?',d2+' − '+d1+' = □',d),
        num('다음 식을 계산해요.',S+' − '+d4+' = □',S-d4)
      ],S-d4);
    }
    // ---------- 4x23 곱셈식·나눗셈식 배열에서 규칙 찾기 ----------
    if(sk==='4x23'){
      if(txt.indexOf('11111 × 11111')>=0){
        if(ansS!=='123,454,321')return null;
        return finishC([pick('1이 하나씩 늘면 1, 2, 3, 4, 5를 올라갔다 내려와요. 11111 × 11111은 얼마일까요?','11111 × 11111 = □',ansS,ch)]);
      }
      if(txt.indexOf('2222 × 2222')>=0){
        if(ansS!=='4,937,284')return null;
        return finishC([pick('2가 하나씩 늘면 자리 수가 늘어나요. 2222 × 2222는 얼마일까요?','2222 × 2222 = □',ansS,ch)]);
      }
      if(txt.indexOf('1111 × 1111')>=0){
        if(ansS!=='1,234,321')return null;
        return finishC([pick('1이 하나씩 늘면 1, 2, 3, 4를 올라갔다 내려와요. 1111 × 1111은 얼마일까요?','1111 × 1111 = □',ansS,ch)]);
      }
      const m=txt.match(/([\d,]+) ÷ 10 = ([\d,]+), \1 ÷ 100 = ([\d,]+), … \1 ÷ 1000은/);if(!m)return null;
      const N=+m[1].replace(/,/g,''),r1=+m[2].replace(/,/g,''),r2=+m[3].replace(/,/g,'');
      if(r1!==N/10||r2!==N/100||r2/10!==ansN)return null;
      return finishA([
        num('나누는 수가 10배가 되면 몫은 10분의 1이 돼요.',r1+' ÷ 10 = □',r2),
        num('한 번 더 10으로 나눠요.',r2+' ÷ 10 = □',r2/10)
      ],r2/10);
    }
    // ---------- 4x24 크기가 같은 두 양의 관계를 식으로 나타내기 ----------
    if(sk==='4x24'){
      const m=txt.match(/(\S+) 1\S+의 무게와 (\S+) (\d+)\S+의 무게가 같아요/);if(!m)return null;
      const A=m[1],B=m[2],k=+m[3];
      if(ansS!=='□ = △ × '+k)return null;
      return finishC([
        num(J(A,'은는')+' 1개와 '+J(B,'은는')+' 몇 개가 같을까요?',B+' □개',k),
        pick('두 양의 관계를 식으로 나타내면?','두 양의 관계는 □',ansS,ch)
      ]);
    }
    // ---------- 4x25 식으로 나타낸 두 양의 관계로 값 구하기 ----------
    if(sk==='4x25'){
      const m=txt.match(/(\S+) 1개의 무게와 (\S+) (\d+)개의 무게가 같아요\. (\S+) 1개의 무게가 (\d+) ?g이면 (\S+) 1개의 무게는 몇 g일까요\?/);if(!m)return null;
      const itemA=m[1],itemB=m[2],k=+m[3],itemX=m[4],w=+m[5],itemY=m[6];
      if(itemX===itemB&&itemY===itemA){
        if(w*k!==ansN)return null;
        return finishA([num(J(itemB,'은는')+' '+k+'개와 같아요.',w+' × '+k+' = □',w*k)],w*k);
      }
      if(itemX===itemA&&itemY===itemB){
        if(w/k!==ansN||w%k!==0)return null;
        return finishA([num(J(itemA,'은는')+' 1개는 '+J(itemB,'은는')+' '+k+'개와 같아요.',w+' ÷ '+k+' = □',w/k)],w/k);
      }
      return null;
    }
    // ---------- 4y201 분수 부분끼리 뺄 수 있는 대분수의 뺄셈(순수) ----------
    if(sk==='4y201'){
      const m=txt.match(/(\d+) (\d+)\/(\d+) − (\d+) (\d+)\/(\d+) = \?/);if(!m)return null;
      const w1=+m[1],a=+m[2],d=+m[3],w2=+m[4],b=+m[5],d2=+m[6];
      if(d!==d2||a<=b)return null;
      const pa=parseFracAns(ansS);if(!pa||pa.d!==d||pa.n!==a-b)return null;
      const W=w1-w2;
      if(pa.w!==W)return null;
      const expected=W?W+' '+(a-b)+'/'+d:(a-b)+'/'+d;
      return finishS([
        num('자연수끼리 빼요.',w1+' − '+w2+' = □',W),
        num('분수끼리 빼요. 분모는 그대로예요.',a+' − '+b+' = □',a-b)
      ],expected);
    }
    // ---------- 4y202 이야기로 자연수와 분수의 뺄셈 ----------
    if(sk==='4y202'){
      const m=txt.match(/피자 (\d+)판이 있어요\. (\d+)\/(\d+)판을 먹었어요/);if(!m)return null;
      const W=+m[1],n=+m[2],d=+m[3];
      const expected=(W-1)+' '+(d-n)+'/'+d;
      return finishS([
        num('자연수에서 1판을 빌려오면 자연수는 몇 판이 남을까요?',W+' − 1 = □',W-1),
        num('빌려온 1판은 '+d+'/'+d+(hasJong(String(d))?'이에요':'예요')+'. 분수 부분을 빼요.',d+' − '+n+' = □',d-n)
      ],expected);
    }
    // ---------- 4y203 분수 부분끼리 뺄 수 없는 대분수의 뺄셈(순수) ----------
    if(sk==='4y203'){
      const m=txt.match(/(\d+) (\d+)\/(\d+) − (\d+) (\d+)\/(\d+) = \?/);if(!m)return null;
      const w1=+m[1],a=+m[2],d=+m[3],w2=+m[4],b=+m[5],d2=+m[6];
      if(d!==d2||a>=b||w1<=w2)return null;
      const pa=parseFracAns(ansS);if(!pa||pa.d!==d)return null;
      const W=w1-1-w2,fr=d+a-b;
      if(pa.n!==fr||pa.w!==W)return null;
      const expected=W?W+' '+fr+'/'+d:fr+'/'+d;
      const steps=[
        num('자연수에서 1을 빌려오면 1은 분수로 얼마일까요?','1 = □/'+d,d),
        num('분수 부분: 빌려온 '+d+'에 '+a+'를 더하고 '+b+'를 빼요.',(d+a)+' − '+b+' = □',fr)
      ];
      if(W>0)steps.push(num('자연수 부분: '+w1+'에서 1을 빌려주고 '+w2+'를 빼요.',w1+' − 1 − '+w2+' = □',W));
      return finishS(steps,expected);
    }
    // ---------- 4y204 수선 긋기(그림) ----------
    if(sk==='4y204'){
      if(!/^[가나다] 직선$/.test(ansS))return null;
      return finishC([pick('수선은 주어진 직선과 직각으로 만나요. 직각으로 만나는 직선은 어느 것일까요?','수선은 □',ansS,ch)],{pic:true});
    }
    // ---------- 4y205 평행선 찾기(그림) ----------
    if(sk==='4y205'){
      if(!/^[가나다] 직선과 [가나다] 직선$/.test(ansS))return null;
      return finishC([pick('평행한 직선은 아무리 늘여도 만나지 않아요. 서로 평행한 직선은 어느 것일까요?','평행한 직선은 □',ansS,ch)],{pic:true});
    }
    // ---------- 4y206 평행선 사이의 거리 재기 ----------
    if(sk==='4y206'){
      const m=txt.match(/수선의 길이는 눈금 (\d+)칸, 비스듬한 선의 길이는 눈금 (\d+)칸이에요\. 눈금 한 칸은 (\d+) ?cm/);if(!m)return null;
      const k=+m[1],k2=+m[2],pc=+m[3];
      if(k2<=k||pc*k!==ansN)return null;
      return finishA([num('평행선 사이의 거리는 수선의 길이예요. 비스듬한 선은 보지 않아요.',pc+' × '+k+' = □',pc*k)],pc*k);
    }
    // ---------- 4y207 사다리꼴 알아보기 ----------
    if(sk==='4y207'){
      if(ansS!=='사다리꼴')return null;
      return finishC([
        pick('평행한 변이 몇 쌍일까요?','평행한 변은 □','한 쌍',['한 쌍','두 쌍']),
        pick('평행한 변이 한 쌍만 있는 사각형은?','평행한 변이 한 쌍만 있는 사각형은 □',ansS,ch)
      ]);
    }
    // ---------- 4y208 사다리꼴의 변과 각 ----------
    if(sk==='4y208'){
      let m=txt.match(/평행한 두 변 중 길이가 (\d+) ?cm인 변과 (\d+) ?cm인 변이 있어요/);
      if(m){
        const a=+m[1],b=+m[2];
        if(a-b!==ansN)return null;
        return finishA([num('평행한 두 변의 길이의 차이를 구해요.',a+' − '+b+' = □',a-b)],a-b);
      }
      m=txt.match(/네 각 중 두 각이 (\d+)°와 (\d+)°예요\. 나머지 두 각의 합/);
      if(!m)return null;
      const a=+m[1],b=+m[2];
      if(360-a-b!==ansN)return null;
      return finishA([
        num('알고 있는 두 각의 합은?',a+' + '+b+' = □',a+b),
        num('사각형 네 각의 합은 360°예요.','360 − '+(a+b)+' = □',360-a-b)
      ],360-a-b);
    }
    // ---------- 4y209 소수 두 자리 수 나타내기(그림) ----------
    if(sk==='4y209'){
      const m=txt.match(/0\.01짜리 모눈 (\d+)칸/);if(!m)return null;
      const n=+m[1],expected=(n/100).toFixed(2);
      if(ansS!==expected)return null;
      return finishC([
        num('0.01이 몇 개일까요?','0.01이 □개',n),
        pick('색칠한 부분을 소수로 나타내면?','색칠한 부분은 □',ansS,ch)
      ],{pic:true});
    }
    // ---------- 4y210 소수 세 자리 수 나타내기(그림) ----------
    if(sk==='4y210'){
      const m=txt.match(/0\.001이 (\d+)개[이]?면/);if(!m)return null;
      const n=+m[1],expected=(n/1000).toFixed(3);
      if(ansS!==expected)return null;
      return finishC([
        num('0.001이 몇 개일까요?','0.001이 □개',n),
        pick('0.001이 '+n+'개면 얼마일까요?','0.001이 '+n+'개면 □',ansS,ch)
      ]);
    }
    // ---------- 4y211 소수 한 자리 수의 덧셈(순수) ----------
    if(sk==='4y211'||sk==='4y212'){
      const m=sk==='4y211'
        ? txt.match(/(\d+(?:\.\d)?) \+ (\d+(?:\.\d)?) = \?/)
        : txt.match(/(\d+(?:\.\d)?) ?km를 걷고, \S+ (\d+(?:\.\d)?) ?km를 걸었어요/);
      if(!m)return null;
      const a10=Math.round(parseFloat(m[1])*10),b10=Math.round(parseFloat(m[2])*10),s10=a10+b10;
      if(Math.abs(parseFloat(ansS)-s10/10)>1e-9)return null;
      return finishC([
        num('소수점을 떼고 생각해요.',a10+' + '+b10+' = □',s10),
        pick('소수 첫째 자리로 다시 나타내면?',s10+' ÷ 10 = □',ansS,ch)
      ]);
    }
    // ---------- 4y213 소수 한 자리 수의 뺄셈(순수) ----------
    if(sk==='4y213'||sk==='4y214'){
      const m=sk==='4y213'
        ? txt.match(/(\d+(?:\.\d)?) − (\d+(?:\.\d)?) = \?/)
        : txt.match(/리본 (\d+(?:\.\d)?) ?m가 있었어요\. (\d+(?:\.\d)?) ?m를 썼어요/);
      if(!m)return null;
      const a10=Math.round(parseFloat(m[1])*10),b10=Math.round(parseFloat(m[2])*10),d10=a10-b10;
      if(Math.abs(parseFloat(ansS)-d10/10)>1e-9)return null;
      return finishC([
        num('소수점을 떼고 생각해요.',a10+' − '+b10+' = □',d10),
        pick('소수 첫째 자리로 다시 나타내면?',d10+' ÷ 10 = □',ansS,ch)
      ]);
    }
    // ---------- 4y225 소수 사이의 관계(0.1·0.01 개수) ----------
    if(sk==='4y225'){
      let m=txt.match(/0\.1이 몇 개 모이면 ([\d.]+)[이가] 될까요\?/);
      if(m){const x=parseFloat(m[1]),v=Math.round(x*10);
        if(Math.abs(x*10-v)>1e-9||v!==ansN)return null;
        return finishA([num('0.1이 10개면 1이에요.','0.1이 □개 모이면 '+m[1],v)],v);}
      m=txt.match(/0\.1이 (\d+)개면 얼마일까요\?/);
      if(m){const n=+m[1],exp=String(Math.round(n/10*10)/10);
        if(ansS!==exp)return null;
        return finishC([pick('0.1이 10개면 1이에요.','0.1이 '+n+'개면 □',ansS,ch)]);}
      m=txt.match(/(\d+)[은는] 0\.(01|1)이 몇 개일까요\?/);
      if(!m)return null;
      const k=+m[1],mult=m[2]==='01'?100:10,ans=k*mult;
      if(ans!==ansN)return null;
      const unit=m[2]==='01'?'0.01':'0.1';
      return finishA([
        num(mult===100?'0.01이 10개면 0.1이고, 0.1이 10개면 1이에요. 1은 0.01이 몇 개일까요?':'0.1을 몇 번 더하면 1이 될까요?','1은 '+unit+'이 □개',mult),
        ...(k>1?[num(J(k,'은는')+' '+unit+'이 몇 개일까요?',k+' × '+mult+' = □',ans)]:[])
      ],ans);
    }
    // ---------- 4y215 다각형으로 모양 만들기 ----------
    if(sk==='4y215'){
      const m=txt.match(/(\S+) 2개를 붙/);if(!m)return null;
      const map={'정삼각형':'마름모','직각삼각형':'직사각형','정사각형':'직사각형','이등변삼각형':'마름모'};
      const exp=map[m[1]];
      if(!exp||ansS!==exp)return null;
      return finishC([pick(m[1]+' 2개를 붙이면 어떤 모양이 될까요?',m[1]+' 2개를 붙이면 □',ansS,ch)]);
    }
    // ---------- 4y216 모양 속 다각형 찾기 ----------
    if(sk==='4y216'){
      if(!/정사각형은 모두 몇 개일까요\?/.test(txt))return null;
      const m=txt.match(/(\d+)개/);if(!m)return null;
      const n=+m[1];
      if(n+1!==ansN)return null;
      return finishA([
        num('작은 정사각형은 몇 개일까요?','작은 정사각형은 □개',n),
        num('큰 정사각형까지 세면 모두 몇 개일까요?',n+' + 1 = □',n+1)
      ],n+1);
    }
    // ---------- 4y217 다각형으로 모양 채우기 ----------
    if(sk==='4y217'){
      const m=txt.match(/가로에 (\d+)개, 세로에 (\d+)개가 들어가요/);if(!m)return null;
      const w=+m[1],h=+m[2];
      if(w*h!==ansN)return null;
      return finishA([num('가로 '+w+'개, 세로 '+h+'개니까 곱해요.',w+' × '+h+' = □',w*h)],w*h);
    }
    // ---------- 4y218 채운 모양의 다각형 개수 ----------
    if(sk==='4y218'){
      const m=txt.match(/정사각형 (\d+)개로 채웠어요\. 가로에 (\d+)개가 들어가면 세로에는 몇 개/);if(!m)return null;
      const tot=+m[1],w=+m[2],h=tot/w;
      if(!Number.isInteger(h)||h!==ansN)return null;
      return finishA([num('가로 '+w+'개씩 몇 줄일까요?',tot+' ÷ '+w+' = □',h)],h);
    }
    // ---------- 4y219 꺾은선그래프 읽기(눈금) ----------
    if(sk==='4y219'){
      const m=txt.match(/눈금 한 칸은 (\d+)℃예요\. (\S+)의 점이 눈금 (\d+)칸까지/);if(!m)return null;
      const pc=+m[1],k=+m[3];
      if(pc*k!==ansN)return null;
      return finishA([num('눈금 한 칸이 '+pc+'℃니까 칸 수만큼 곱해요.',pc+' × '+k+' = □',pc*k)],pc*k);
    }
    // ---------- 4y220 꺾은선그래프 그리기(점 찍기) ----------
    if(sk==='4y220'){
      const m=txt.match(/(\S+)의 기온은 (\d+)℃예요\. 눈금 한 칸이 (\d+)℃인 꺾은선그래프에 \S+의 점을 찍으려면 눈금 몇 칸까지/);if(!m)return null;
      const v=+m[2],pc=+m[3],k=v/pc;
      if(!Number.isInteger(k)||k!==ansN)return null;
      return finishA([num('기온 '+v+'℃를 '+pc+'℃씩 몇 칸일까요?',v+' ÷ '+pc+' = □',k)],k);
    }
    // ---------- 4y221 자료를 조사하여 꺾은선그래프로 나타내기 ----------
    if(sk==='4y221'){
      const m=txt.match(/1학년 때 (\d+) cm, 2학년 때 (\d+) cm, 3학년 때 (\d+) cm, 4학년 때 (\d+) cm(?:이에|예)요/);if(!m)return null;
      const vs=[+m[1],+m[2],+m[3],+m[4]],d=vs[1]-vs[0];
      if(vs[2]-vs[1]!==d||vs[3]-vs[2]!==d||d!==ansN)return null;
      return finishA([
        num('2학년 때 키에서 1학년 때 키를 빼요.',vs[1]+' − '+vs[0]+' = □',d),
        num('3학년 때도 같은지 확인해요.',vs[2]+' − '+vs[1]+' = □',d)
      ],d);
    }
    // ---------- 4y222 꺾은선그래프 그리기(표→그래프) ----------
    if(sk==='4y222'){
      const m=txt.match(/표: (\S+) (\d+)℃, (\S+) (\d+)℃, (\S+) (\d+)℃, (\S+) (\d+)℃예요\. 꺾은선그래프에 점을 찍으려고 해요\. (\S+)의 점은 눈금 한 칸이 (\d+)℃일 때 몇 칸까지/);if(!m)return null;
      const pairs=[[m[1],+m[2]],[m[3],+m[4]],[m[5],+m[6]],[m[7],+m[8]]],mt=m[9],pc=+m[10];
      const hit=pairs.find(p=>p[0]===mt);if(!hit)return null;
      const k=hit[1]/pc;
      if(!Number.isInteger(k)||k!==ansN)return null;
      return finishA([num(mt+'의 기온은 '+hit[1]+'℃예요. '+pc+'℃씩 몇 칸일까요?',hit[1]+' ÷ '+pc+' = □',k)],k);
    }
    // ---------- 4y223 꺾은선그래프를 보고 생활 문제 해결하기 ----------
    if(sk==='4y223'){
      const m=txt.match(/기온이 (\d+)℃, (\d+)℃, (\d+)℃, (\d+)℃, (\d+)℃, (\d+)℃였어요\. 기온이 가장 많이 오른 때는/);if(!m)return null;
      const vs=[+m[1],+m[2],+m[3],+m[4],+m[5],+m[6]];
      const ds=vs.slice(1).map((v,i)=>v-vs[i]);
      const mx=Math.max(...ds),mi=ds.indexOf(mx);
      if(ds.filter(x=>x===mx).length!==1)return null;
      const labs=['1월→2월','2월→3월','3월→4월','4월→5월','5월→6월'];
      if(ansS!==labs[mi])return null;
      return finishC([
        pick('기온이 가장 많이 오른 때는 언제일까요?','가장 많이 오른 때는 □',ansS,ch),
        num('그때 몇 ℃ 올랐을까요?',vs[mi+1]+' − '+vs[mi]+' = □',mx)
      ]);
    }
    // ---------- 4y224 꺾은선그래프 비교하기 ----------
    if(sk==='4y224'){
      const m=txt.match(/3학년 (\d+) cm\. 지호의 키: 1학년 \d+ cm, 2학년 \d+ cm, 3학년 (\d+) cm\. 3학년 때 두 사람의 키 차이는/);if(!m)return null;
      const a3=+m[1],b3=+m[2],diff=Math.abs(a3-b3);
      if(diff!==ansN)return null;
      return finishA([num('3학년 때 두 사람의 키를 비교해요.',Math.max(a3,b3)+' − '+Math.min(a3,b3)+' = □',diff)],diff);
    }
    return null;
  }catch(e){return null;}
}

// ---- 몬스터디 5학년 단계 풀이 — stepSolG5D (새 스킬 5x01~5x13, 5y201~5y219, 32개) ----
// 연결: 이 함수 전체를 `function stepSol(q){` 바로 앞에 삽입하고,
//   stepSol() 맨 앞 디스패치에 `var r=stepSolG5D(q); if(r) return r;` 1줄을 추가한다 (stepSolG4D 디스패치 바로 뒤).
// 단계 형식 (G4D와 동일):
//   숫자 단계: {text, eq, ans} — eq에 □ 하나, ans는 숫자 문자열(최대 4자리).
//   선택 단계: {text, eq, ans, choice:[...]} — eq에 □ 하나, ans는 choice 중 하나와 정확히 일치.
// 반환: {steps, final, pic?, model?, vert?} — 숫자 답은 final=ansN, 문자열 답은 final=ansS.
// 의존: stripTags, J, hasJong, wbKind (index.html 최상위 스코프에 이미 있음).
// 규칙:
//   - 해당 없으면 null 반환 (다른 스킬·다른 변형 가로채기 금지).
//   - 단계 문장의 조사는 전부 J()로 처리. 하드코딩 조사 금지. J(x,p)는 x+조사 통째 반환 — 이중 삽입 금지.
//   - JOSAFIX 함정: q.q는 makeQ에서 JOSAFIX를 거친 표시 문장이다. 정규식·문구 비교는
//     숫자 뒤 조사를 [을를]/[와과]/[은는] 클래스로 쓸 것. 하드코딩 조사로 매칭하지 말 것.
//   - 단계 수 상한 8개. 숫자 단계 답은 4자리 이하.
//   - 분수·소수·문자 답은 finishC로 문자열 final을 반환한다. 소수·분수 계산은 정수 단위 개수로 검증한다.
function stepSolG5D(q){
  try{
    if(!q||wbKind(q)!=='math')return null;
    const sk=q.sk;if(!sk||(sk.slice(0,2)!=='5x'&&sk.slice(0,2)!=='5y'))return null;
    const txt=stripTags(String(q.q||''));
    const eTxt=stripTags(String(q.e||''));
    const ansS=String(q.a);
    const ansN0=ansS.replace(/,/g,'').replace(/[^\d-]/g,'');
    const ansN=ansN0===''?NaN:+ansN0;
    const ch=(q.ch||[]).map(String);
    const uniq=a=>[...new Set(a.map(String))];
    const NM=s=>+String(s).replace(/,/g,'');
    const num=(text,eq,ans)=>({text,eq,ans:String(ans)});
    const pick=(text,eq,ans,choice)=>({text,eq,ans:String(ans),choice:choice.map(String)});
    const okChoice=c=>{const u=uniq(c);return u.length>=2&&u.length<=4&&u.includes(ansS);};
    const checkSteps=steps=>{
      if(!steps||steps.length<1||steps.length>8)return false;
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
    const gcd5=(a,b)=>b?gcd5(b,a%b):a;
    const frm5=(n,d)=>{const g=gcd5(n,d);n/=g;d/=g;if(d===1)return String(n);const w=Math.floor(n/d),r=n%d;return w?`${w} ${r}/${d}`:`${n}/${d}`;};
    const dec5=(x,k)=>{let s=String(Math.abs(x));if(k>0){s=s.padStart(k+1,'0');s=s.slice(0,s.length-k)+'.'+s.slice(s.length-k);s=s.replace(/0+$/,'').replace(/\.$/,'');}return (x<0?'-':'')+s;};

    // ---------- 5x01 이야기로 덧셈·뺄셈이 섞인 식 ----------
    if(sk==='5x01'){
      const m=txt.match(/(\d+)개 있었어요\. (\d+)개를 넣고 (\d+)개를 꺼냈어요/);if(!m)return null;
      const a=NM(m[1]),b=NM(m[2]),c=NM(m[3]);
      if(a+b-c!==ansN)return null;
      return finishA([
        num('먼저 넣은 뒤의 개수를 구해요.',a+' + '+b+' = □',a+b),
        num('꺼낸 개수를 빼요.',(a+b)+' − '+c+' = □',a+b-c)
      ],ansN);
    }
    // ---------- 5x02 이야기로 곱셈·나눗셈이 섞인 식 ----------
    if(sk==='5x02'){
      const m=txt.match(/사탕이 (\d+)개씩 들어 있어요\. (\d+)상자를 사서 (\d+)명의 친구에게/);if(!m)return null;
      const k=NM(m[1]),n=NM(m[2]),m2=NM(m[3]),tot=k*n;
      if(tot%m2!==0||tot/m2!==ansN)return null;
      return finishA([
        num('사탕이 모두 몇 개인지 구해요.',k+' × '+n+' = □',tot),
        num('친구들에게 똑같이 나누어요.',tot+' ÷ '+m2+' = □',tot/m2)
      ],ansN);
    }
    // ---------- 5x03 이야기로 덧셈·뺄셈·곱셈이 섞인 식 ----------
    if(sk==='5x03'){
      const m=txt.match(/연필 한 자루가 (\d+)원, 지우개 한 개가 (\d+)원이에요\. 연필 (\d+)자루와 지우개 한 개를 사면/);if(!m)return null;
      const p=NM(m[1]),e=NM(m[2]),n=NM(m[3]);
      if(p*n+e!==ansN)return null;
      return finishA([
        num('곱셈을 먼저 계산해요. 연필 값은?',p+' × '+n+' = □',p*n),
        num('지우개 값을 더해요.',(p*n)+' + '+e+' = □',p*n+e)
      ],ansN);
    }
    // ---------- 5x04 이야기로 덧셈·뺄셈·나눗셈이 섞인 식 ----------
    if(sk==='5x04'){
      const m=txt.match(/저금통에 (\d+)원이 있었어요\. (\d+)원을 쓰고 남은 돈을 (\d+)명이 똑같이 나누면/);if(!m)return null;
      const a=NM(m[1]),b=NM(m[2]),c=NM(m[3]);
      if((a-b)%c!==0||(a-b)/c!==ansN)return null;
      return finishA([
        num('남은 돈을 먼저 구해요.',a+' − '+b+' = □',a-b),
        num('남은 돈을 똑같이 나누어요.',(a-b)+' ÷ '+c+' = □',(a-b)/c)
      ],ansN);
    }
    // ---------- 5x05 이야기로 배수 찾기 ----------
    if(sk==='5x05'){
      const m=txt.match(/사탕을 (\d+)개씩 한 봉지에 담아요\. (\d+)개보다 많고 (\d+)개보다 적은 사탕을/);if(!m)return null;
      const k=NM(m[1]),lo=NM(m[2]),hi=NM(m[3]);
      if(ansN<=lo||ansN>=hi||ansN%k!==0)return null;
      const m0=ansN/k;
      if(m0<2)return null;
      const prev=m0-1,prevVal=k*prev;
      return finishA([
        num(lo+'보다 작은 '+k+'의 배수 중 가장 큰 수를 먼저 구해요.',k+' × '+prev+' = □',prevVal),
        num(prevVal+' 다음 '+k+'의 배수가 '+lo+'보다 크고 '+hi+'보다 작아요.',k+' × '+m0+' = □',ansN)
      ],ansN);
    }
    // ---------- 5x06 생활 속 대응 관계를 식으로 나타내기(풍력 발전기) ----------
    if(sk==='5x06'){
      const m=eTxt.match(/○ = □ × (\d+)/);if(!m)return null;
      const b=+m[1];
      if(ansS!=='○ = □ × '+b)return null;
      return finishC([
        num('풍력 발전기 1대에는 날개가 몇 개 달려 있을까요?','1대에 날개는 □개',b),
        pick('발전기 수와 날개 수의 대응 관계를 식으로 나타내면?','□',ansS,ch)
      ]);
    }
    // ---------- 5x07 생활 속 대응 관계에서 값 구하기(풍력 발전기) ----------
    if(sk==='5x07'){
      const m=txt.match(/날개가 (\d+)개씩 달려 있어요\. 풍력 발전기가 (\d+)대이면/);if(!m)return null;
      const b=NM(m[1]),n=NM(m[2]);
      if(b*n!==ansN)return null;
      return finishA([
        num('1대에 날개는 몇 개일까요?','1대에 날개는 □개',b),
        num('발전기 대수만큼 곱해요.',b+' × '+n+' = □',b*n)
      ],ansN);
    }
    // ---------- 5x08 크기가 같은 분수 알아보기(그림) ----------
    if(sk==='5x08'){
      const m=eTxt.match(/색칠한 부분은 (\d+)\/(\d+)(?:이에요|예요)\. 약분하면 (\d+)\/(\d+)/);if(!m)return null;
      const n=+m[1],d=+m[2],p=+m[3],qq=+m[4];
      if(ansS!==p+'/'+qq)return null;
      return finishC([
        pick('색칠한 부분은 전체의 몇 분의 몇일까요?','색칠한 부분은 □',n+'/'+d,uniq([n+'/'+d,(n+1)+'/'+d,n+'/'+(d+1),Math.max(1,n-1)+'/'+d])),
        pick('약분해서 크기가 같은 분수를 찾아요.','□',p+'/'+qq,ch)
      ]);
    }
    // ---------- 5x09 정다각형의 둘레 구하기 ----------
    if(sk==='5x09'){
      const m=txt.match(/한 변이 (\d+) cm인 정(오각형|육각형)의 둘레는/);if(!m)return null;
      const a=NM(m[1]),shape=m[2],k=shape==='오각형'?5:6;
      if(a*k!==ansN)return null;
      return finishA([
        num('정'+shape+'의 변은 모두 몇 개일까요?','변은 □개',k),
        num('한 변의 길이에 변의 개수를 곱해요.',a+' × '+k+' = □',a*k)
      ],ansN);
    }
    // ---------- 5x10 1 cm² 알아보기(단위 약속) ----------
    if(sk==='5x10'){
      const m=eTxt.match(/가로에 1 ?cm² 정사각형이 (\d+)개, 세로에 (\d+)개/);if(!m)return null;
      const w=+m[1],h=+m[2];
      if(w*h!==ansN)return null;
      return finishA([
        num('가로에 1 cm² 정사각형이 몇 개일까요?','가로에는 □개',w),
        num('세로에 1 cm² 정사각형이 몇 개일까요?','세로에는 □개',h),
        num('가로 × 세로로 넓이를 구해요.',w+' × '+h+' = □',w*h)
      ],ansN);
    }
    // ---------- 5x11 넓이의 단위 바꾸기(m²·km²) ----------
    if(sk==='5x11'){
      let m=txt.match(/(\d+) km² = □ m²/);
      if(m){const k=NM(m[1]),ans=k*1000000;
        if(ans!==ansN)return null;
        return finishC([
          pick('1 km²는 몇 m²일까요?','□','1000000 m²',['10000 m²','100000 m²','1000000 m²','10000000 m²']),
          pick(k+' km²는 몇 m²일까요?','□',nf(ans)+' m²',[nf(ans)+' m²',nf(ans*10)+' m²',nf(Math.floor(ans/10))+' m²',nf(ans+1000000)+' m²'])
        ]);}
      m=txt.match(/([\d,]+) m² = □ km²/);
      if(m){const N=NM(m[1]),k=N/1000000;
        if(N%1000000!==0||k!==ansN)return null;
        return finishA([
          pick('1000000 m²는 몇 km²일까요?','□','1 km²',['1 km²','10 km²','100 km²','1000 km²']),
          num('1,000,000 m²는 1 km²예요. 나누어 봐요.',nf(N)+' ÷ 1000000 = □',k)
        ],ansN);}
      m=txt.match(/넓이는 (\d+) m²예요\. 몇 cm²/);
      if(m){const k=NM(m[1]),ans=k*10000;
        if(ans!==ansN)return null;
        return finishC([
          pick('1 m²는 몇 cm²일까요?','□','10000 cm²',['100 cm²','1000 cm²','10000 cm²','100000 cm²']),
          pick(k+' m²는 몇 cm²일까요?','□',nf(ans)+' cm²',[nf(ans)+' cm²',nf(ans*10)+' cm²',nf(ans+10000)+' cm²',nf(ans-10000)+' cm²'])
        ]);}
      m=txt.match(/넓이가 ([\d,]+) cm²가 되었어요\. 몇 m²/);
      if(m){const N=NM(m[1]),k=N/10000;
        if(N%10000!==0||k!==ansN)return null;
        return finishA([
          pick('10000 cm²는 몇 m²일까요?','□','1 m²',['1 m²','10 m²','100 m²','1000 m²']),
          num('10,000 cm²는 1 m²예요. 나누어 봐요.',nf(N)+' ÷ 10000 = □',k)
        ],ansN);}
      return null;
    }
    // ---------- 5x12 이야기로 마름모의 넓이 구하기 ----------
    if(sk==='5x12'){
      const m=txt.match(/두 대각선이 (\d+) cm와 (\d+) cm/);if(!m)return null;
      const d1=NM(m[1]),d2=NM(m[2]);
      if(d1*d2%2!==0||d1*d2/2!==ansN)return null;
      return finishA([
        num('두 대각선의 길이를 먼저 곱해요.',d1+' × '+d2+' = □',d1*d2),
        num('2로 나누어요.',(d1*d2)+' ÷ 2 = □',d1*d2/2)
      ],ansN);
    }
    // ---------- 5x13 이야기로 사다리꼴의 넓이 구하기 ----------
    if(sk==='5x13'){
      const m=txt.match(/윗변은 (\d+) m, 아랫변은 (\d+) m, 높이는 (\d+) m/);if(!m)return null;
      const t=NM(m[1]),b=NM(m[2]),h=NM(m[3]);
      if((t+b)*h%2!==0||(t+b)*h/2!==ansN)return null;
      return finishA([
        num('윗변과 아랫변을 먼저 더해요.','('+t+' + '+b+') = □',t+b),
        num('높이를 곱해요.',(t+b)+' × '+h+' = □',(t+b)*h),
        num('2로 나누어요.',((t+b)*h)+' ÷ 2 = □',(t+b)*h/2)
      ],ansN);
    }

    // ---------- 5x14 대응 관계에서 값 구하기(덧셈·뺄셈) ----------
    if(sk==='5x14'){
      const m2=eTxt.match(/(\d+) \+ (\d+) = (\d+)\(살\)/);
      if(m2){const x=+m2[1],b=+m2[2],r=+m2[3];
        if(x+b!==r||r!==ansN)return null;
        return finishA([num('언니는 동생보다 항상 '+b+'살 많아요.',x+' + '+b+' = □',r)],ansN);}
      const m3=eTxt.match(/(\d+) − (\d+) = (\d+)\(살\)/);if(!m3)return null;
      const x=+m3[1],b=+m3[2],r=+m3[3];
      if(x-b!==r||r!==ansN)return null;
      return finishA([num('동생은 오빠보다 항상 '+b+'살 적어요.',x+' − '+b+' = □',r)],ansN);
    }
    // ---------- 5x15 입력과 출력 기계 그림(덧셈·뺄셈) ----------
    if(sk==='5x15'){
      const m=eTxt.match(/(\d+) ([+−]) (\d+) = (\d+)/);if(!m)return null;
      const x3=+m[1],op=m[2],k=+m[3],ans=+m[4];
      const opWord=op==='+'?'를 더하면':'를 빼면';
      if((op==='+'?x3+k:x3-k)!==ans||ans!==ansN)return null;
      return finishA([
        num('입력과 출력을 비교해 봐요. 얼마를 더하거나 빼면 출력이 될까요?',(op==='+'?'입력에':'입력에서')+' □'+opWord+' 출력이 돼요',k),
        num('입력 '+x3+'에 규칙을 적용해요.',x3+' '+op+' '+k+' = □',ans)
      ],ansN);
    }
    // ---------- 5x16 크기가 같은 분수 알아보기(원 그림) ----------
    if(sk==='5x16'){
      const m=eTxt.match(/색칠한 부분은 (\d+)\/(\d+)(?:이에요|예요)\. 약분하면 (\d+)\/(\d+)/);if(!m)return null;
      const n=+m[1],d=+m[2],p=+m[3],qq=+m[4];
      if(ansS!==p+'/'+qq)return null;
      return finishC([
        pick('색칠한 부분은 전체의 몇 분의 몇일까요?','색칠한 부분은 □',n+'/'+d,uniq([n+'/'+d,(n+1)+'/'+d,n+'/'+(d+1),Math.max(1,n-1)+'/'+d])),
        pick('약분해서 크기가 같은 분수를 찾아요.','□',p+'/'+qq,ch)
      ]);
    }

    // ---------- 5y201 상황에 맞는 어림 방법 고르기(이야기) ----------
    if(sk==='5y201'){
      let m=txt.match(/사탕 (\d+)개를 한 상자에 (\d+)개씩 담아요/);
      if(m){
        const n=NM(m[1]),k=NM(m[2]),rem=n%k;
        if(ansS!=='올림')return null;
        return finishC([
          num('사탕을 상자에 담고 남는 사탕은 몇 개일까요?',n+' ÷ '+k+'의 나머지는 □',rem),
          pick('남는 사탕도 담으려면 상자가 하나 더 필요해요. 알맞은 어림 방법은?','□','올림',['올림','버림','반올림'])
        ]);
      }
      m=txt.match(/리본 (\d+) m를 (\d+) m씩 잘라요/);
      if(m){
        const n=NM(m[1]),k=NM(m[2]),rem=n%k;
        if(ansS!=='버림')return null;
        return finishC([
          num('리본을 자르고 남는 부분은 몇 m일까요?',n+' ÷ '+k+'의 나머지는 □',rem),
          pick('남는 부분으로는 리본을 만들 수 없어요. 알맞은 어림 방법은?','□','버림',['올림','버림','반올림'])
        ]);
      }
      m=txt.match(/참가하는 학생이 (\d+)명이에요/);
      if(m){
        const n=NM(m[1]),rd=Math.round(n/10)*10;
        if(ansS!=='반올림')return null;
        return finishC([
          num('학생 수를 십의 자리까지 어림하면?',J(n,'을를')+' 십의 자리까지 어림하면 □',rd),
          pick('가장 가까운 수로 어림하는 방법은?','□','반올림',['올림','버림','반올림'])
        ]);
      }
      return null;
    }
    // ---------- 5y202 이야기로 (진분수)×(자연수) ----------
    if(sk==='5y202'){
      const m=txt.match(/주스 (\d+)\/(\d+) L가 든 병이 (\d+)병/);if(!m)return null;
      const a=+m[1],b=+m[2],n=+m[3];
      if(ansS!==frm5(a*n,b))return null;
      return finishC([
        num('분자끼리 곱해요. 분모는 그대로예요.',a+' × '+n+' = □',a*n),
        pick('분모는 그대로, 분자를 계산했어요. 답은?','□',ansS,ch)
      ]);
    }
    // ---------- 5y203 이야기로 (대분수)×(자연수) ----------
    if(sk==='5y203'){
      const m=txt.match(/리본 (\d+) (\d+)\/(\d+) m를 (\d+)개/);if(!m)return null;
      const w=+m[1],a=+m[2],b=+m[3],n=+m[4],imp=w*b+a;
      if(ansS!==frm5(imp*n,b))return null;
      return finishC([
        pick('대분수를 가분수로 바꾸면?','□',imp+'/'+b,uniq([imp+'/'+b,(imp+1)+'/'+b,imp+'/'+(b+1),w+'/'+b])),
        num('분자끼리 곱해요.',imp+' × '+n+' = □',imp*n),
        pick('답은?','□',ansS,ch)
      ]);
    }
    // ---------- 5y204 (자연수)×(대분수) 순수 ----------
    if(sk==='5y204'){
      const m=txt.match(/(\d+) × (\d+) (\d+)\/(\d+) = \?/);if(!m)return null;
      const n=+m[1],w=+m[2],a=+m[3],b=+m[4],imp=w*b+a;
      if(ansS!==frm5(n*imp,b))return null;
      return finishC([
        pick('방법1: 대분수를 자연수와 진분수의 합으로 나타내면?','□',w+' + '+a+'/'+b,uniq([w+' + '+a+'/'+b,w+' + '+(a+1)+'/'+b,(w+1)+' + '+a+'/'+b,w+' − '+a+'/'+b])),
        num('자연수 부분끼리 먼저 곱해요.',n+' × '+w+' = □',n*w),
        pick('방법2: 대분수를 가분수로 바꾸면?','□',imp+'/'+b,uniq([imp+'/'+b,(imp+1)+'/'+b,imp+'/'+(b+1),w+'/'+b])),
        num('분자끼리 곱해요.',n+' × '+imp+' = □',n*imp),
        pick('답은?','□',ansS,ch)
      ]);
    }
    // ---------- 5y205 이야기로 (자연수)×(대분수) ----------
    if(sk==='5y205'){
      const m=txt.match(/쌀 (\d+) (\d+)\/(\d+) kg을 한 명에게 나누어 주어요\. (\d+)명/);if(!m)return null;
      const w=+m[1],a=+m[2],b=+m[3],n=+m[4],imp=w*b+a;
      if(ansS!==frm5(imp*n,b))return null;
      return finishC([
        pick('방법1: 대분수를 자연수와 진분수의 합으로 나타내면?','□',w+' + '+a+'/'+b,uniq([w+' + '+a+'/'+b,w+' + '+(a+1)+'/'+b,(w+1)+' + '+a+'/'+b,w+' − '+a+'/'+b])),
        num('자연수 부분끼리 먼저 곱해요.',n+' × '+w+' = □',n*w),
        pick('방법2: 대분수를 가분수로 바꾸면?','□',imp+'/'+b,uniq([imp+'/'+b,(imp+1)+'/'+b,imp+'/'+(b+1),w+'/'+b])),
        num('분자끼리 곱해요.',imp+' × '+n+' = □',imp*n),
        pick('답은?','□',ansS,ch)
      ]);
    }
    // ---------- 5y206 이야기로 (소수 한 자리)×(자연수) ----------
    if(sk==='5y206'){
      const m=txt.match(/한 병이 ([\d.]+) L예요\. (\d+)병/);if(!m)return null;
      const D=m[1],n=+m[2],a10=Math.round(parseFloat(D)*10);
      if(ansS!==dec5(a10*n,1))return null;
      return finishC([
        num(J(D,'은는')+' 0.1이 몇 개일까요?',J(D,'은는')+' 0.1이 □개',a10),
        num('0.1의 개수를 곱해요.',a10+' × '+n+' = □',a10*n),
        pick('0.1이 '+a10*n+'개이면 수는?','□ L',ansS,ch)
      ]);
    }
    // ---------- 5y207 (소수 두 자리)×(자연수) 순수 ----------
    if(sk==='5y207'){
      const m=txt.match(/([\d.]+) × (\d+) = \?/);if(!m)return null;
      const D=m[1],n=+m[2],a100=Math.round(parseFloat(D)*100);
      if(ansS!==dec5(a100*n,2))return null;
      return finishC([
        num(J(D,'은는')+' 0.01이 몇 개일까요?',J(D,'은는')+' 0.01이 □개',a100),
        num('0.01의 개수를 곱해요.',a100+' × '+n+' = □',a100*n),
        pick('0.01이 '+a100*n+'개이면 수는?','□',ansS,ch)
      ]);
    }
    // ---------- 5y208 이야기로 (소수 두 자리)×(자연수) ----------
    if(sk==='5y208'){
      const m=txt.match(/한 (?:자루가|도막이) ([\d.]+) m예요\. (\d+)(?:자루|도막)/);if(!m)return null;
      const D=m[1],n=+m[2],a100=Math.round(parseFloat(D)*100);
      if(ansS!==dec5(a100*n,2))return null;
      return finishC([
        num(J(D,'은는')+' 0.01이 몇 개일까요?',J(D,'은는')+' 0.01이 □개',a100),
        num('0.01의 개수를 곱해요.',a100+' × '+n+' = □',a100*n),
        pick('0.01이 '+a100*n+'개이면 수는?','□ m',ansS,ch)
      ]);
    }
    // ---------- 5y209 (자연수)×(소수 한 자리) 순수 ----------
    if(sk==='5y209'){
      const m=txt.match(/(\d+) × ([\d.]+) = \?/);if(!m)return null;
      const n=+m[1],D=m[2],a10=Math.round(parseFloat(D)*10);
      if(ansS!==dec5(n*a10,1))return null;
      return finishC([
        num(J(D,'은는')+' 0.1이 몇 개일까요?',J(D,'은는')+' 0.1이 □개',a10),
        num('0.1의 개수를 곱해요.',n+' × '+a10+' = □',n*a10),
        pick('0.1이 '+n*a10+'개이면 수는?','□',ansS,ch)
      ]);
    }
    // ---------- 5y210 이야기로 (자연수)×(소수 두 자리) ----------
    if(sk==='5y210'){
      const m=txt.match(/한 명이 ([\d.]+) L의 물을 마셔요\. (\d+)명/);if(!m)return null;
      const D=m[1],n=+m[2],a100=Math.round(parseFloat(D)*100);
      if(ansS!==dec5(a100*n,2))return null;
      return finishC([
        num(J(D,'은는')+' 0.01이 몇 개일까요?',J(D,'은는')+' 0.01이 □개',a100),
        num('0.01의 개수를 곱해요.',a100+' × '+n+' = □',a100*n),
        pick('0.01이 '+a100*n+'개이면 수는?','□ L',ansS,ch)
      ]);
    }
    // ---------- 5y211 이야기로 (소수 한 자리)×(소수 한 자리) ----------
    if(sk==='5y211'){
      const m=txt.match(/가로 ([\d.]+) m, 세로 ([\d.]+) m/);if(!m)return null;
      const D1=m[1],D2=m[2],a10=Math.round(parseFloat(D1)*10),b10=Math.round(parseFloat(D2)*10);
      if(ansS!==dec5(a10*b10,2))return null;
      return finishC([
        num(J(D1,'은는')+' 0.1이 몇 개일까요?',J(D1,'은는')+' 0.1이 □개',a10),
        num('0.1의 개수를 곱해요.',a10+' × '+b10+' = □',a10*b10),
        pick('0.01이 '+a10*b10+'개이면 넓이는?','□ m²',ansS,ch)
      ]);
    }
    // ---------- 5y212 이야기로 (소수 두 자리)×(소수) ----------
    if(sk==='5y212'){
      const m=txt.match(/가로 ([\d.]+) m, 세로 ([\d.]+) m/);if(!m)return null;
      const D1=m[1],D2=m[2],a100=Math.round(parseFloat(D1)*100),b10=Math.round(parseFloat(D2)*10);
      if(ansS!==dec5(a100*b10,3))return null;
      return finishC([
        num(J(D1,'은는')+' 0.01이 몇 개일까요?',J(D1,'은는')+' 0.01이 □개',a100),
        num('0.001이 모두 몇 개인지 곱셈으로 구해요.',a100+' × '+b10+' = □',a100*b10),
        pick('0.001이 '+a100*b10+'개이면 넓이는?','□ m²',ansS,ch)
      ]);
    }
    // ---------- 5y213 직육면체·정육면체 알아보기(그림) ----------
    if(sk==='5y213'){
      const m=txt.match(/길이가 (\d+) cm, (\d+) cm, (\d+) cm인 입체도형/);if(!m)return null;
      const a=+m[1],b=+m[2],c=+m[3],cube=(a===b&&b===c),exp=cube?'정육면체':'직육면체';
      if(ansS!==exp)return null;
      return finishC([
        pick('면은 모두 몇 개일까요?','면은 □개','6',['4','5','6','8']),
        pick(cube?'세 모서리의 길이가 모두 같아요. 이 도형은?':'세 모서리의 길이가 달라요. 이 도형은?','□',ansS,ch)
      ]);
    }
    // ---------- 5y214 직육면체의 겨냥도 읽기(그림) ----------
    if(sk==='5y214'){
      if(txt.includes('보이지 않는')){
        if(ansN!==3)return null;
        return finishA([
          num('직육면체의 모서리는 모두 몇 개일까요?','모서리는 모두 □개',12),
          num('보이는 모서리 9개를 빼요.','12 − 9 = □',3)
        ],ansN);
      }
      if(txt.includes('보이는 모서리')){
        if(ansN!==9)return null;
        return finishA([
          num('직육면체의 모서리는 모두 몇 개일까요?','모서리는 모두 □개',12),
          num('보이지 않는 모서리 3개를 빼요.','12 − 3 = □',9)
        ],ansN);
      }
      if(txt.includes('보이는 면')){
        if(ansN!==3)return null;
        return finishA([
          num('직육면체의 면은 모두 몇 개일까요?','면은 □개',6),
          num('보이지 않는 면 3개를 빼요.','6 − 3 = □',3)
        ],ansN);
      }
      if(txt.includes('보이는 꼭짓점')){
        if(ansN!==7)return null;
        return finishA([
          num('직육면체의 꼭짓점은 모두 몇 개일까요?','꼭짓점은 모두 □개',8),
          num('가려진 꼭짓점 1개를 빼요.','8 − 1 = □',7)
        ],ansN);
      }
      return null;
    }
    // ---------- 5y215 직육면체의 전개도 고르기(그림) ----------
    if(sk==='5y215'){
      if(!['가','나','다'].includes(ansS))return null;
      return finishC([
        pick('직육면체의 면은 모두 몇 개일까요?','면은 □개','6',['4','5','6','8']),
        pick('직육면체의 전개도가 될 수 있는 것은?','□',ansS,['가','나','다'])
      ]);
    }
    // ---------- 5y216 직육면체 전개도에서 마주 보는 면 찾기 ----------
    if(sk==='5y216'){
      const m=txt.match(/전개도에서 (.)와 마주 보는 면은\?/);if(!m)return null;
      const X=m[1];
      if(!['가','나','다','라','마','바'].includes(ansS)||ansS===X)return null;
      return finishC([
        num('이 전개도의 면은 모두 몇 개일까요?','면은 □개',6),
        pick(X+'와 마주 보는 면은?','□',ansS,ch)
      ]);
    }
    // ---------- 5y217 이야기로 평균 구하기 ----------
    if(sk==='5y217'){
      const nums=[...txt.matchAll(/(\d+)점/g)].map(x=>+x[1]);if(nums.length!==3)return null;
      const [v1,v2,v3]=nums,sum=v1+v2+v3;
      if(sum%3!==0||sum/3!==ansN)return null;
      return finishA([
        num('세 사람의 점수를 모두 더하면?',v1+' + '+v2+' + '+v3+' = □',sum),
        num('사람 수 3으로 나누어요.',sum+' ÷ 3 = □',sum/3)
      ],ansN);
    }
    // ---------- 5y218 가능성을 말로 비교하기 ----------
    if(sk==='5y218'){
      const m=txt.match(/빨간 공 (\d+)개, 파란 공 (\d+)개/);if(!m)return null;
      const r=+m[1],b=+m[2],exp=r>b?'빨간 공':r<b?'파란 공':'똑같아요';
      if(ansS!==exp)return null;
      return finishC([
        num('빨간 공은 몇 개일까요?','빨간 공은 □개',r),
        pick(r===b?'개수가 같으면 가능성은 똑같아요. 더 큰 것은?':'개수가 많은 색 공이 나올 가능성이 더 커요. 더 큰 것은?','□',ansS,ch)
      ]);
    }
    // ---------- 5y219 가능성을 수로 비교하기 ----------
    if(sk==='5y219'){
      const m=txt.match(/빨간 공 (\d+)개, 파란 공 (\d+)개/);if(!m)return null;
      const r=+m[1],b=+m[2],tot=r+b;
      if(ansS!==frm5(r,tot))return null;
      return finishC([
        num('공은 모두 몇 개일까요?',r+' + '+b+' = □',tot),
        pick('빨간 공이 나올 가능성은?','□',ansS,ch)
      ]);
    }
    // ---------- 5y220 가능성을 말로 비교하기(회전판) ----------
    if(sk==='5y220'){
      const m=eTxt.match(/빨간색 칸이 (\d+)칸, 파란색 칸이 (\d+)칸/);if(!m)return null;
      const r=+m[1],b=+m[2],exp=r>b?'빨간색':r<b?'파란색':'똑같아요';
      if(ansS!==exp)return null;
      return finishC([
        num('빨간색 칸은 모두 몇 칸일까요?','빨간색 칸은 □칸',r),
        pick(r===b?'두 색의 칸 수가 같으면 가능성은 똑같아요. 더 큰 것은?':'칸이 많은 색에 멈출 가능성이 더 커요. 더 큰 것은?','□',ansS,ch)
      ]);
    }
    // ---------- 5y221 정육면체 전개도에서 겹치는 면 찾기(그림) ----------
    if(sk==='5y221'){
      if(ansS!=='마와 바')return null;
      return finishC([
        pick('정육면체의 면은 모두 몇 개일까요?','면은 □개','6',['4','5','6','8']),
        pick('접으면 겹치는 두 면은?','□',ansS,ch)
      ]);
    }
    return null;
  }catch(e){ return null; }
}

// ---- 몬스터디 6학년 단계 풀이 — stepSolG6D (새 스킬 6x01~6x12, 6y201~6y211, 23개) ----
// 연결: 이 함수 전체를 `function stepSol(q){` 바로 앞에 삽입하고,
//   stepSol() 맨 앞 디스패치에 `var r=stepSolG6D(q); if(r) return r;` 1줄을 추가한다 (stepSolG5D 디스패치 바로 뒤).
// 단계 형식 (G5D와 동일):
//   숫자 단계: {text, eq, ans} — eq에 □ 하나, ans는 숫자 문자열(최대 4자리).
//   선택 단계: {text, eq, ans, choice:[...]} — eq에 □ 하나, ans는 choice 중 하나와 정확히 일치.
// 반환: {steps, final, pic?, model?, vert?} — 숫자 답은 final=ansN, 문자열 답은 final=ansS.
// 의존: stripTags, J, hasJong, wbKind (index.html 최상위 스코프에 이미 있음).
// 규칙:
//   - 해당 없으면 null 반환 (다른 스킬·다른 변형 가로채기 금지).
//   - 단계 문장의 조사는 전부 J()로 처리. 하드코딩 조사 금지. J(x,p)는 x+조사 통째 반환 — 이중 삽입 금지.
//   - JOSAFIX 함정: q.q는 makeQ에서 JOSAFIX를 거친 표시 문장이다. 정규식·문구 비교는
//     숫자 뒤 조사를 [을를]/[와과]/[은는] 클래스로 쓸 것. 하드코딩 조사로 매칭하지 말 것.
//   - 단계 수 상한 8개. 숫자 단계 답은 4자리 이하.
//   - 분수·소수·문자 답은 finishC로 문자열 final을 반환한다. 소수·분수 계산은 정수 단위 개수로 검증한다.
function stepSolG6D(q){
  try{
    if(!q||wbKind(q)!=='math')return null;
    const sk=q.sk;if(!sk||(sk.slice(0,2)!=='6x'&&sk.slice(0,2)!=='6y'))return null;
    const txt=stripTags(String(q.q||''));
    const eTxt=stripTags(String(q.e||''));
    const ansS=String(q.a);
    const ansN0=ansS.replace(/,/g,'').replace(/[^\d-]/g,'');
    const ansN=ansN0===''?NaN:+ansN0;
    const ch=(q.ch||[]).map(String);
    const uniq=a=>[...new Set(a.map(String))];
    const NM=s=>+String(s).replace(/,/g,'');
    const num=(text,eq,ans)=>({text,eq,ans:String(ans)});
    const pick=(text,eq,ans,choice)=>({text,eq,ans:String(ans),choice:choice.map(String)});
    const okChoice=c=>{const u=uniq(c);return u.length>=2&&u.length<=4&&u.includes(ansS);};
    const checkSteps=steps=>{
      if(!steps||steps.length<1||steps.length>8)return false;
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
    const gcd6=(a,b)=>b?gcd6(b,a%b):a;
    const frm6=(n,d)=>{const g=gcd6(n,d);n/=g;d/=g;if(d===1)return String(n);const w=Math.floor(n/d),r=n%d;return w?`${w} ${r}/${d}`:`${n}/${d}`;};
    const dec6=(x,k)=>{let s=String(Math.abs(x));if(k>0){s=s.padStart(k+1,'0');s=s.slice(0,s.length-k)+'.'+s.slice(s.length-k);s=s.replace(/0+$/,'').replace(/\.$/,'');}return (x<0?'-':'')+s;};
    const KN6d={삼:3,오:5,사:4};
    const KN6r={3:'사',4:'오'};
    const decDiv=(D1,D2)=>{const a100=Math.round(parseFloat(D1)*100),b=Math.round(parseFloat(D2)*100);if(!a100||!b||a100%b!==0)return null;return{a100,b,q:a100/b};};
    const fracPool=['1/2','1/4','1/5','1/10','2/5','3/5','3/10','3/4','4/5','9/10'];

    // ---------- 6x01 각기둥의 전개도 고르기 ----------
    if(sk==='6x01'){
      const m=txt.match(/([삼오])각기둥의 전개도/);if(!m)return null;
      const n=KN6d[m[1]];
      const full='직사각형 '+n+'개와 '+m[1]+'각형 2개';
      return finishC([
        pick('각기둥의 전개도에는 어떤 도형이 들어갈까요?','□',full,uniq([full,'직사각형 '+n+'개와 '+m[1]+'각형 1개','직사각형 '+(n+1)+'개와 '+m[1]+'각형 2개','직사각형 '+n+'개와 사각형 2개'])),
        pick('전개도로 알맞은 것은?','□',ansS,ch)
      ]);
    }
    // ---------- 6x02 각기둥의 전개도를 접어 알아보기 ----------
    if(sk==='6x02'){
      if(!txt.includes('전개도를 접으면'))return null;
      const m=ansS.match(/([삼사오])각기둥/);if(!m)return null;
      const n=KN6d[m[1]];
      return finishC([
        pick('옆면이 될 직사각형은 몇 개일까요?','□',n+'개',uniq([n+'개',(n+1)+'개',Math.max(1,n-1)+'개'])),
        pick('전개도에 밑면인 다각형은 몇 개일까요?','□','2개',['1개','2개','3개']),
        pick('접으면 어떤 각기둥이 될까요?','□',ansS,ch)
      ]);
    }
    // ---------- 6x03 두 수 비교하기 ----------
    if(sk==='6x03'){
      const m=txt.match(/(.+?) (\d+)(?:개|명|자루)[와과] (.+?) (\d+)[개명][이가] 있어요/);if(!m)return null;
      const A=m[1],a=+m[2],B=m[3],b=+m[4];
      const more=a>b?A:B;
      if(ansS!==more)return null;
      return finishC([
        num('두 수의 차를 구해요.',Math.max(a,b)+' − '+Math.min(a,b)+' = □',Math.abs(a-b)),
        pick('어느 쪽이 더 많을까요?','더 많은 쪽은 □',ansS,ch)
      ]);
    }
    // ---------- 6x04 띠그래프로 나타내기 ----------
    if(sk==='6x04'){
      const m=txt.match(/길이가 (\d+) cm인 띠그래프에 (\d+)%/);if(!m)return null;
      const L=+m[1],p=+m[2],frac=frm6(p,100),ans=L*p/100;
      if(ans!==ansN)return null;
      const pool=fracPool.filter(f=>f!==frac);
      return finishA([
        pick(p+'%는 전체의 몇 분의 몇일까요?','□',frac,uniq([frac,...pool.slice(0,3)])),
        num('전체의 길이에 분수를 곱해요.',L+' × '+frac+' = □',ans)
      ],ansN);
    }
    // ---------- 6x05 원그래프로 나타내기 ----------
    if(sk==='6x05'){
      const m=txt.match(/원그래프에 (\d+)%/);if(!m)return null;
      const p=+m[1],frac=frm6(p,100),ang=p*36/10;
      if(ang!==ansN)return null;
      const pool=fracPool.filter(f=>f!==frac);
      return finishA([
        pick(p+'%는 전체의 몇 분의 몇일까요?','□',frac,uniq([frac,...pool.slice(0,3)])),
        num('360도에 분수를 곱해요.','360 × '+frac+' = □',ang)
      ],ansN);
    }
    // ---------- 6x06 띠그래프로 나타내기(이야기) ----------
    if(sk==='6x06'){
      const mN=txt.match(/(\d+)명을 조사했더니/), mK=txt.match(/학생이 (\d+)명이었어요/);
      if(!mN||!mK)return null;
      const N=+mN[1],k=+mK[1],pct=k*100/N;
      if(!Number.isInteger(pct))return null;
      const len=20*pct/100;
      if(len!==ansN)return null;
      return finishA([
        num('좋아하는 학생은 전체의 몇 %일까요?',k+' ÷ '+N+' × 100 = □',pct),
        num('띠그래프의 길이에 백분율을 곱해요.','20 × '+pct+' ÷ 100 = □',len)
      ],ansN);
    }
    // ---------- 6x07 원그래프로 나타내기(이야기) ----------
    if(sk==='6x07'){
      const mN=txt.match(/(\d+)명을 조사했더니/), mK=txt.match(/학생이 (\d+)명이었어요/);
      if(!mN||!mK)return null;
      const N=+mN[1],k=+mK[1],pct=k*100/N;
      if(!Number.isInteger(pct))return null;
      const ang=pct*36/10;
      if(ang!==ansN)return null;
      return finishA([
        num('좋아하는 학생은 전체의 몇 %일까요?',k+' ÷ '+N+' × 100 = □',pct),
        num('원 한 바퀴는 360도예요.','360 × '+pct+' ÷ 100 = □',ang)
      ],ansN);
    }
    // ---------- 6x08 상자의 부피 비교하기 ----------
    if(sk==='6x08'){
      const m=txt.match(/가 상자는 가로 (\d+) cm, 세로 (\d+) cm, 높이 (\d+) cm인 직육면체이고, 나 상자는 가로 (\d+) cm, 세로 (\d+) cm, 높이 (\d+) cm인 직육면체/);if(!m)return null;
      const a=+m[1],b=+m[2],c=+m[3],d=+m[4],e=+m[5],f=+m[6],V1=a*b*c,V2=d*e*f;
      if(V1===V2)return null;
      return finishC([
        num('가 상자에 들어가는 쌓기나무는?',a+' × '+b+' × '+c+' = □',V1),
        num('나 상자에 들어가는 쌓기나무는?',d+' × '+e+' × '+f+' = □',V2),
        pick('쌓기나무가 더 많이 들어가는 상자는?','□',ansS,ch)
      ]);
    }
    // ---------- 6x09 (분수)÷(자연수)를 곱셈식으로 바꾸기 ----------
    if(sk==='6x09'){
      const m=txt.match(/(\d+)\/(\d+) ÷ (\d+)(?:을\(를\)|[을를]) 곱셈식으로 바꾸면/);if(!m)return null;
      const a=+m[1],b=+m[2],n=+m[3];
      if(ansS!==a+'/'+b+' × 1/'+n)return null;
      return finishC([
        pick('÷ '+J(n,'은는')+' 어떤 수를 곱하는 것과 같을까요?','□','1/'+n,uniq(['1/'+n,String(n),'1/'+(n+1),'1/'+(n-1)])),
        pick('곱셈식으로 바꾸면?','□',ansS,ch)
      ]);
    }
    // ---------- 6x10 이야기로 (대분수)÷(자연수) ----------
    if(sk==='6x10'){
      const m=txt.match(/리본 (\d+) (\d+)\/(\d+) m[를을] (\d+)명이 똑같이/);if(!m)return null;
      const W=+m[1],a=+m[2],b=+m[3],n=+m[4],imp=W*b+a;
      if(ansS!==frm6(imp,b*n))return null;
      return finishC([
        pick('대분수를 가분수로 바꾸면?','□',imp+'/'+b,uniq([imp+'/'+b,(imp+1)+'/'+b,imp+'/'+(b+1),W+'/'+b])),
        pick('÷ '+J(n,'은는')+' 어떤 수를 곱하는 것과 같을까요?','□','1/'+n,uniq(['1/'+n,String(n),'1/'+(n+1),'1/'+(n-1)])),
        pick('가분수에 그 수를 곱하면?','□',ansS,ch)
      ]);
    }
    // ---------- 6x11 이야기로 소수점 아래 0을 내려 계산하기 ----------
    if(sk==='6x11'){
      const m=txt.match(/([\d.]+) ([Lm])[를을] (\d+)개로 똑같이 나누었어요/);if(!m)return null;
      const D=m[1],u=m[2],n=+m[3],d=Math.round(parseFloat(D)*10);
      const r=d%n,q10=Math.floor(d/n),q01=(r*10)/n;
      if(r===0||!Number.isInteger(q01))return null;
      if(ansS!==dec6(q10*10+q01,2))return null;
      return finishC([
        num(J(D,'은는')+' 0.1이 몇 개일까요?',J(D,'은는')+' 0.1이 □개',d),
        num('0.1의 개수를 나누어요. 몫은?',d+' ÷ '+n+'의 몫은 □',q10),
        num('남은 0.1을 0.01로 바꾸어 내려요.',(r*10)+' ÷ '+n+' = □',q01),
        pick('0.1이 '+q10+'개, 0.01이 '+q01+'개이면 수는?','□ '+u,ansS,ch)
      ]);
    }
    // ---------- 6x12 어림셈으로 몫의 소수점 위치 확인하기 ----------
    if(sk==='6x12'){
      const m=txt.match(/([\d.]+) ÷ (\d+)의 몫/);if(!m)return null;
      const D=m[1],n=+m[2],d=Math.round(parseFloat(D)*10);
      const q=d/n;
      if(!Number.isInteger(q))return null;
      if(ansS!==dec6(q,1))return null;
      const roundD=Math.round(d/10),k=roundD/n;
      if(!Number.isInteger(k))return null;
      return finishC([
        num('나누어지는 수를 일의 자리까지 반올림해요.',J(D,'을를')+' 반올림하면 □',roundD),
        num('어림한 수로 나누어요.',roundD+' ÷ '+n+' = □',k),
        pick('어림한 몫 '+k+'에 가장 가까운 것은?','□',ansS,ch)
      ]);
    }
    // ---------- 6y201 (소수 두 자리)÷(소수 두 자리) 순수 ----------
    if(sk==='6y201'){
      const m=txt.match(/([\d.]+) ÷ ([\d.]+) = \?/);if(!m)return null;
      const dd=decDiv(m[1],m[2]);if(!dd)return null;
      if(dd.q!==ansN)return null;
      return finishA([
        num('소수 두 자리 수를 자연수로 바꾸려면 100을 곱해요. 나누는 수는?',m[2]+' × 100 = □',dd.b),
        num('나누어지는 수도 100을 곱해요.',m[1]+' × 100 = □',dd.a100),
        num('자연수의 나눗셈으로 계산해요.',dd.a100+' ÷ '+dd.b+' = □',dd.q)
      ],ansN);
    }
    // ---------- 6y210 이야기로 (소수 두 자리)÷(소수 두 자리) ----------
    if(sk==='6y210'){
      const m=txt.match(/([\d.]+) m[를을] ([\d.]+) m씩 잘라요/);if(!m)return null;
      const dd=decDiv(m[1],m[2]);if(!dd)return null;
      if(dd.q!==ansN)return null;
      return finishA([
        num('소수 두 자리 수를 자연수로 바꾸려면 100을 곱해요. 나누는 수는?',m[2]+' × 100 = □',dd.b),
        num('나누어지는 수도 100을 곱해요.',m[1]+' × 100 = □',dd.a100),
        num('자연수의 나눗셈으로 계산해요.',dd.a100+' ÷ '+dd.b+' = □',dd.q)
      ],ansN);
    }
    // ---------- 6y211 이야기로 분모가 같은 (분수)÷(분수)(나누어떨어지지 않는 경우) ----------
    if(sk==='6y211'){
      const m=txt.match(/(\d+)\/(\d+) [Lm][를을] (\d+)\/(\d+) [Lm]씩 덜어/);if(!m)return null;
      const a=+m[1],b=+m[2],c=+m[3],d=+m[4];
      if(b!==d||a===c||a%c===0)return null;
      if(ansS!==frm6(a,c)+'번')return null;
      return finishC([
        pick('분모가 같은 분수끼리 나눌 때는 무엇을 나누면 될까요?','□','분자끼리',['분자끼리','분모끼리','분자와 분모']),
        pick(a+' ÷ '+c+'를 분수로 나타내면?','□',frm6(a,c),uniq([frm6(a,c),frm6(c,a),frm6(a+1,c),frm6(a,c+1)])),
        pick('모두 몇 번 덜어 낼 수 있을까요?','□',ansS,ch)
      ]);
    }
    // ---------- 6y202 어느 방향에서 보았는지(그림) ----------
    if(sk==='6y202'){
      let clue,ans;
      if(/각 자리에 쌓은/.test(txt)){clue='각 칸에 쌓은 수가 쓰여 있어요';ans='위에서';}
      else if(/가로로 늘어선/.test(txt)){clue='가로로 늘어선 기둥의 높이가 보여요';ans='앞에서';}
      else if(/깊이 방향으로/.test(txt)){clue='깊이 방향으로 늘어선 기둥의 높이가 보여요';ans='옆에서';}
      else return null;
      if(ansS!==ans)return null;
      return finishC([
        pick('그림의 특징은?','□',clue,['각 칸에 쌓은 수가 쓰여 있어요','가로로 늘어선 기둥의 높이가 보여요','깊이 방향으로 늘어선 기둥의 높이가 보여요']),
        pick('그 특징은 어느 방향에서 본 것일까요?','□',ansS,ch)
      ]);
    }
    // ---------- 6y203 어느 방향에서 보았는지(모양 맞추기) ----------
    if(sk==='6y203'){
      const m=txt.match(/첫째 줄 ([\d, ]+?) \/ 둘째 줄 ([\d, ]+?)예요/);if(!m)return null;
      const r1=m[1].split(',').map(Number),r2=m[2].split(',').map(Number);
      if(r1.length!==3||r2.length!==3)return null;
      const mx=[0,1,2].map(j=>Math.max(r1[j],r2[j]));
      if(ansS!==mx.join(', '))return null;
      return finishC([
        num('첫째 열에서 가장 높은 기둥은?','첫째 열 □개',mx[0]),
        num('둘째 열에서 가장 높은 기둥은?','둘째 열 □개',mx[1]),
        num('셋째 열에서 가장 높은 기둥은?','셋째 열 □개',mx[2]),
        pick('앞에서 본 모양의 높이를 순서대로 쓰면?','□',ansS,ch)
      ]);
    }
    // ---------- 6y204 이야기로 (대분수)÷(분수) ----------
    if(sk==='6y204'){
      const m=txt.match(/주스 (\d+) (\d+)\/(\d+) L가 있어요\. (\d+)\/(\d+) L씩/);if(!m)return null;
      const W=+m[1],a=+m[2],b=+m[3],c=+m[4],d=+m[5],imp=W*b+a;
      if((imp*d)%(b*c)!==0||imp*d/(b*c)!==ansN)return null;
      return finishC([
        pick('대분수를 가분수로 바꾸면?','□',imp+'/'+b,uniq([imp+'/'+b,(imp+1)+'/'+b,imp+'/'+(b+1),W+'/'+b])),
        pick('나누는 분수의 분자와 분모를 바꾸면?','□',d+'/'+c,uniq([d+'/'+c,c+'/'+d,(d+1)+'/'+c,d+'/'+(c+1)])),
        pick('가분수에 바꾼 분수를 곱하면?','□',ansS,ch)
      ]);
    }
    // ---------- 6y205 비의 성질을 이용해 비율이 같은 비 만들기(나누기) ----------
    if(sk==='6y205'){
      const m=txt.match(/(\d+) : (\d+)[와과] 비율이 같은 비는/);if(!m)return null;
      const A=+m[1],B=+m[2],k=gcd6(A,B),a=A/k,b=B/k;
      if(ansS!==a+' : '+b)return null;
      return finishC([
        num('앞과 뒤의 최대공약수를 구해요.',A+'와 '+B+'의 최대공약수는 □',k),
        num('앞의 수를 나누어요.',A+' ÷ '+k+' = □',a),
        num('뒤의 수를 나누어요.',B+' ÷ '+k+' = □',b),
        pick('앞의 수와 뒤의 수를 차례로 쓴 비를 골라 봐요.','비율이 같은 비는 □',ansS,ch)
      ]);
    }
    // ---------- 6y206 이야기로 간단한 자연수의 비 ----------
    if(sk==='6y206'){
      const ns=[...txt.matchAll(/(\d+)(?:개|명|자루)/g)].map(x=>+x[1]);
      if(ns.length<2)return null;
      const A=ns[0],B=ns[1],g=gcd6(A,B),a=A/g,b=B/g;
      if(ansS!==a+' : '+b)return null;
      return finishC([
        num('두 수의 최대공약수를 구해요.',A+'와 '+B+'의 최대공약수는 □',g),
        num('앞의 수를 나누어요.',A+' ÷ '+g+' = □',a),
        num('뒤의 수를 나누어요.',B+' ÷ '+g+' = □',b),
        pick('가장 간단한 자연수의 비는?','□',ansS,ch)
      ]);
    }
    // ---------- 6y207 비례식 알아보기(형태 고르기) ----------
    if(sk==='6y207'){
      const eqs=ch.map(c=>{const mm=c.match(/(\d+) : (\d+) = (\d+) : (\d+)/);return mm?mm.slice(1).map(Number):null;}).filter(Boolean);
      if(eqs.length<4)return null;
      const ok=eqs.find(e=>e[0]*e[3]===e[1]*e[2]);
      if(!ok)return null;
      if(ansS!==ok[0]+' : '+ok[1]+' = '+ok[2]+' : '+ok[3])return null;
      return finishC([
        pick('비례식은 어떤 모양일까요?','□','□ : □ = □ : □',['□ : □ = □ : □','□ : □ + □ = □','□ + □ = □ : □','□ : □ : □ = □']),
        pick('앞의 비와 비율이 같은 비는?','□',ok[2]+' : '+ok[3],uniq([ok[2]+' : '+ok[3],(ok[2]+1)+' : '+ok[3],ok[2]+' : '+(ok[3]+1),ok[3]+' : '+ok[2]])),
        pick('비례식으로 알맞은 것은?','□',ansS,ch)
      ]);
    }
    // ---------- 6y208 원주와 지름으로 원주율 구하기 ----------
    if(sk==='6y208'){
      const m=txt.match(/원주가 ([\d.]+) cm, 지름이 (\d+) cm인 원의 원주율/);if(!m)return null;
      const C=m[1],d=+m[2],C100=Math.round(parseFloat(C)*100);
      if(C100/d!==314)return null;
      if(ansS!=='3.14')return null;
      return finishC([
        pick('원주율을 구하려면 어떻게 할까요?','□','원주 ÷ 지름',['원주 ÷ 지름','지름 ÷ 원주','원주 × 지름','원주 + 지름']),
        num('원주에 100을 곱해요.',C+' × 100 = □',C100),
        num('100을 곱한 원주를 지름으로 나누어요.',C100+' ÷ '+d+' = □',314),
        pick('0.01이 314개이면 원주율은?','□',ansS,ch)
      ]);
    }
    // ---------- 6y209 원의 넓이 어림하기 ----------
    if(sk==='6y209'){
      const m2=txt.match(/반지름이 (\d+) cm인 원이 있어요\. 한 변이/);
      if(m2){
        const r=+m2[1],sq1=r*r,sq2=4*r*r,ans=Math.round(314*r*r/100);
        if(ans!==ansN)return null;
        return finishA([
          num('작은 정사각형의 넓이는?',r+' × '+r+' = □',sq1),
          num('큰 정사각형의 넓이는?',(2*r)+' × '+(2*r)+' = □',sq2),
          num('원주율 3.14로 어림해요.',r+' × '+r+' × 3.14 = □',ans)
        ],ansN);
      }
      const m=txt.match(/온전히 들어가는 정사각형이 (\d+)개, 반쯤 들어가는 것이 (\d+)개였어요/);if(!m)return null;
      const a=+m[1],b=+m[2],ans=a+b/2;
      if(ans!==ansN)return null;
      return finishA([
        num('반쯤 들어가는 정사각형은 반 개로 세요.',b+' ÷ 2 = □',b/2),
        num('온전한 것과 합해요.',a+' + '+(b/2)+' = □',ans)
      ],ansN);
    }
  }catch(e){return null;}
  return null;
}
