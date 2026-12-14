/* ===== 💡 영어 힌트: 정답은 가리고, 풀이에 필요한 단서(예문·품사·철자·문법 규칙·시제 신호·글 속 근거)를 알려 줘요 =====
   - 연습장의 '💡 힌트' 버튼이 영어 문제에서도 나와요 (수학과 같은 규칙: 공격 -1 / 방어 시 피해 +1)
   - 문제 유형(단어·문법·해석·독해)과 세부 방식(뜻→영어, 철자, 반대말, 어순, 빈칸 …)마다 다른 힌트를 만들어요 */
(function(){
 'use strict';
 const AMBIG=new Set('may can will bear left right light kind mean watch fine well close plant fall spring second like just still even order point rest race present match novel miss mind park play played playing plays cool wave jam mine saw lie bat ring state bank take takes took taken taking change changes changed'.split(' '));
 const STOP=new Set('the and are you his her she has have can not this that with for but they them their was were will what who when where how why does did its our your some any all too very just than then there here these those also from into about'.split(' '));
 const plain=s=>String(s==null?'':s).replace(/<br\s*\/?>/gi,'\n').replace(/<[^>]+>/g,'').replace(/&#39;|&apos;/g,"'").replace(/&quot;/g,'"').replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/&nbsp;/g,' ').replace(/&amp;/g,'&');
 const reEsc=s=>String(s).replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
 const words=s=>String(s).match(/[A-Za-z']+/g)||[];
 const B=s=>'<b>'+s+'</b>';
 const safe=(f,d)=>{try{return f();}catch(e){return d===undefined?null:d;}};

 // ---------- 단어 뜻 사전(모든 단계의 낱말장을 합쳐서) ----------
 const KM={};
 function kmap(l){
  if(KM[l])return KM[l];
  const m=new Map(),add=i=>{const ws=(typeof EN_WORDS!=='undefined'&&EN_WORDS[i])||[];ws.forEach(w=>{const k=String(w[0]).toLowerCase();if(!m.has(k))m.set(k,w[1]);});};
  if(l>=1)add(l-1);[1,0,2,3,4,5,6].forEach(add);
  return KM[l]=m;
 }
 function lookup(w,l){
  const m=kmap(l||1);w=String(w).toLowerCase();
  if(m.has(w))return m.get(w);
  const c=[w.replace(/ies$/,'y'),w.replace(/es$/,''),w.replace(/s$/,''),w.replace(/ed$/,''),w.replace(/ed$/,'e'),w.replace(/ing$/,''),w.replace(/ing$/,'e'),w.replace(/ly$/,''),w.replace(/er$/,''),w.replace(/est$/,'')];
  for(const x of c)if(x!==w&&x.length>=3&&m.has(x))return m.get(x);
  return null;
 }
  // 활용형(harder→hard 등)은 원형을 같이 보여 줘서 엉뚱한 뜻으로 오해하지 않게 해요
  function baseOf(w,l){
   const m=kmap(l||1);w=String(w).toLowerCase();if(m.has(w))return w;
   const c=[w.replace(/ies$/,'y'),w.replace(/es$/,''),w.replace(/s$/,''),w.replace(/ed$/,''),w.replace(/ed$/,'e'),w.replace(/ing$/,''),w.replace(/ing$/,'e'),w.replace(/ly$/,''),w.replace(/er$/,''),w.replace(/est$/,'')];
   for(const x of c)if(x!==w&&x.length>=3&&m.has(x))return x;
   return null;
  }
 function gloss(text,l,o){
  o=o||{};const skip=new Set((o.skip||[]).map(x=>String(x).toLowerCase())),seen=new Set(),out=[];
  words(text).forEach(w=>{const k=w.toLowerCase();if(k.length<3||STOP.has(k)||AMBIG.has(k)||skip.has(k)||seen.has(k))return;seen.add(k);const ko=lookup(k,l);if(ko){const bs=baseOf(k,l);out.push(bs&&bs!==k?B(w)+'(← '+bs+' '+ko+')':B(w)+'('+ko+')');}});
  return out.slice(0,o.max||6);
 }

 // ---------- 한국어 뜻 단서 ----------
 const CHO='ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ';
 const koCore=a=>String(a).replace(/\([^)]*\)/g,'').replace(/^~/,'').replace(/\s+/g,'');
 function koClue(a){const c=koCore(a);if(!c)return '';const code=c.charCodeAt(0)-0xAC00,ch=(code>=0&&code<11172)?CHO[Math.floor(code/588)]:c[0];return '첫 글자 초성 '+B(ch)+' · '+B(c.length+'글자');}
 function posName(a){const k=String(a).replace(/\([^)]*\)/g,'').trim();if(/다$/.test(k))return '동사(움직임)';if(/^~/.test(String(a).trim()))return '전치사·접속사처럼 앞뒤 말을 이어 주는 말';return '';}
 function meaningClue(ko){const pn=posName(ko);return '🧩 '+(pn?'뜻은 '+B(pn)+' 쪽이고, ':'우리말 뜻의 ')+koClue(ko);}
 // 한국어 문장 속에서 뜻(ans)이 나온 곳을 □로 가려요 (못 찾으면 null)
 function maskKo(k,ans){
  const core=String(ans).replace(/\([^)]*\)/g,'').replace(/^~/,'').trim();if(!core)return null;
  const cands=[core];if(/다$/.test(core)&&core.length>2)cands.push(core.slice(0,-1));if(core.length>=3)cands.push(core.slice(0,-1));
  for(const c of cands){
   if(c.length>=2&&k.indexOf(c)>=0)return k.split(c).join('□');
   if(c.length===1){const re=new RegExp('(^|[^가-힣])'+c+'(?=[은는이가을를도의에와과로만]|[^가-힣]|$)');if(re.test(k))return k.replace(re,'$1□');}
  }
  return null;
 }
 function blankWord(s,w){
  const re=new RegExp('\\b'+reEsc(w)+'(s|es|ed|d|ing|ly|er|est)?\\b','ig');let hit=false;
  const t=s.replace(re,()=>{hit=true;return '____';});return hit?t:null;
 }
 function boldWord(s,w){return s.replace(new RegExp('\\b'+reEsc(w)+'(s|es|ed|d|ing|ly|er|est)?\\b','ig'),m=>B(m));}
 const EXC=/^(family|supply|reply|july|early|only|ugly|lonely|friendly|lovely|lively|silly|belly|jelly|bully|rely|apply|assembly|vegetable|timetable|unless)$/;
 function morph(w){
  w=String(w).toLowerCase();if(w.length<6||EXC.test(w)||/ /.test(w))return null;
  const m=[[/(tion|sion)$/,'-tion/-sion으로 끝나는 말은 대부분 '+B('명사')+'예요.'],[/ment$/,'-ment로 끝나는 말은 대부분 '+B('명사')+'예요.'],[/ness$/,'-ness로 끝나면 '+B('명사')+'(상태·성질)예요.'],[/ful$/,'-ful은 “~이 가득한”이라는 뜻의 '+B('형용사')+'예요.'],[/less$/,'-less는 “~이 없는”이라는 뜻의 '+B('형용사')+'예요.'],[/ly$/,'-ly로 끝나면 대부분 '+B('부사')+'예요.'],[/(able|ible)$/,'-able/-ible은 “~할 수 있는”이라는 뜻의 '+B('형용사')+'예요.'],[/(ize|ise|ify)$/,'-ize/-ify로 끝나면 대개 '+B('동사')+'예요.'],[/ous$/,'-ous로 끝나면 대개 '+B('형용사')+'예요.'],[/(ity|ism|hood|ship)$/,'-ity/-ism/-hood/-ship으로 끝나면 '+B('명사')+'예요.']];
  for(const [re,t] of m)if(re.test(w))return t;return null;
 }

 // ---------- 영어 문장 속 문법 신호(시제·부정·의문·조동사·비교 …) ----------
 const IRR_PAST='went ate saw had got came took made bought gave found told said ran sat stood wrote met left kept felt thought brought taught caught sold lost won heard knew drew drove flew began broke chose spoke swam sang slept woke wore forgot'.split(' ');
 const PP_IRR='been done gone seen made had found heard read met lost won left kept told said taken given written eaten known begun come become built bought brought caught chosen driven fallen felt flown forgotten gotten grown held hidden hurt kept laid led learnt let meant paid put run sent set shown sung sat slept spoken spent stood swum taught thought thrown understood woken worn'.split(' ');
 const ADJED=/^(unexpected|tired|excited|interested|bored|scared|worried|crowded|limited|advanced|balanced|talented|skilled|experienced|educated|determined|detailed|related|united|beloved|wicked|naked|sacred|aged|married|concerned|pleased|surprised|shocked|confused|annoyed|disappointed|embarrassed|exhausted|frightened|satisfied|puzzled|amazed|relaxed|organized|prepared|improved|unfinished|unknown|unsolved|mixed|fried|baked|boiled|crowned|learned|wounded)$/;
 const PPRE=/\b(have|has|haven't|hasn't)\s+(?:(?:you|i|we|they|he|she|it)\s+)?(?:(?:not|never|already|just|ever|yet|always|also|still)\s+)?(?:been|done|gone|seen|made|had|found|heard|read|met|lost|won|left|kept|told|said|taken|given|written|eaten|known|begun|come|become|built|bought|brought|caught|chosen|driven|fallen|felt|flown|forgotten|grown|held|hurt|learnt|led|paid|put|run|sent|set|shown|sung|slept|spoken|spent|swum|taught|thought|thrown|understood|worn|\w{2,}ed)\b/i;
 function cuesEn(s){
  const raw=String(s),t=' '+raw.toLowerCase().replace(/[.,!?;:"]/g,' ')+' ',c=[],has=re=>re.test(t);
  const toks=t.trim().split(/\s+/);
  if(/\?\s*$/.test(raw.trim()))c.push('물음표(?)가 있어요 → '+B('의문문')+': “~니? ~할까?”로 해석해요.');
  if(has(/\b(not|never|no)\b/)||/n't\b/.test(raw.toLowerCase()))c.push(B('not·n\'t·never')+'가 있어요 → '+B('부정')+': “~하지 않는다/~이 아니다”.');
  const hasPP=toks.some(w=>PP_IRR.includes(w)||/ed$/.test(w)&&w.length>3&&!/^(need|feed|seed|speed|indeed|proceed|succeed|exceed|hundred)$/.test(w));
  if(PPRE.test(raw.replace(/’/g,"'")))c.push(B('have/has + 과거분사')+' → '+B('현재완료')+': “~한 적이 있다 / ~해 왔다 / 막 ~했다”.');
  else if(has(/\b(was|were|did|yesterday|ago)\b/)||has(/\blast (night|week|year|month|summer|weekend|monday|friday|sunday|saturday)\b/)||toks.some(w=>IRR_PAST.includes(w))||toks.some((w,i)=>/ed$/.test(w)&&w.length>3&&i>0&&!/^(need|feed|seed|speed|indeed|proceed|succeed|exceed|hundred|bleed|breed|weed)$/.test(w)&&!PP_IRR.includes(w)&&!ADJED.test(w)&&!/^(is|are|am|be|been|being|have|has|had|get|gets|got|was|were)$/.test(toks[i-1]||'')))c.push(B('과거')+' 신호(was/were·did·-ed·yesterday·ago)가 있어요 → “~했다”.');
  if(has(/\bwill\b/)||has(/\bgoing to\b/)||has(/\b(tomorrow|tonight|next (week|year|month|weekend))\b/))c.push(B('will / be going to')+'는 '+B('미래')+': “~할 것이다”.');
  if(!/^\s*(what|why|the (goal|point|key|problem|best|worst|main|only)|my (hobby|job|dream|favorite))\b/i.test(raw)&&!/\bgoing to\b/.test(t)&&has(/\b(am|is|are|was|were)\s+(not\s+)?(?!(?:interesting|exciting|amazing|boring|surprising|relaxing|tiring|charming|willing|something|anything|nothing|morning|evening|everything|during)\b)\w+ing\b/))c.push(B('be동사 + -ing')+'는 '+B('진행')+': “~하고 있다 / ~하는 중이다”.');
  if(has(/\bcan\b/)||has(/\bcould\b/))c.push(B('can/could')+' → “~할 수 있다”.');
  if(has(/\bshould\b/))c.push(B('should')+' → “~하는 것이 좋다”.');
  if(has(/\bmust\b|\bhave to\b|\bhas to\b/))c.push(B('must / have to')+' → “~해야 한다”.');
  if(has(/\bmay\b|\bmight\b/))c.push(B('may/might')+' → “~일지도 모른다 / ~해도 된다”.');
  if(has(/\bwould like to\b/))c.push(B('would like to')+' → “~하고 싶다”.');
  if(has(/\b(more|less) \w+ than\b|\b\w+er than\b/))c.push(B('비교급 + than')+' → “~보다 더 …한”.');
  if(has(/\bthe (\w+est|most \w+|least \w+)\b/))c.push(B('the + 최상급')+' → “가장 …한”.');
  if(has(/\bas \w+ as\b/))c.push(B('as … as')+' → “~만큼 …한”.');
  if(has(/\bso\b.+\bthat\b/))c.push(B('so … that')+' → “너무 …해서 ~하다”.');
  if(has(/\btoo\b.+\bto\b/))c.push(B('too … to')+' → “너무 …해서 ~할 수 없다”.');
  if(has(/\benough to\b/))c.push(B('enough to')+' → “~할 만큼 충분히 …한”.');
  if(has(/\bif\b.+\bhad (been|\w+ed|\w+en)\b|\bwould have\b/))c.push(B('if + had + 과거분사')+' → '+B('가정법 과거완료')+': “~했었다면 …했을 텐데”.');
  else if(has(/\bif\b.+\b(were|\w+ed)\b.+\bwould\b|\bif i were\b|\bwish\b/))c.push(B('if + 과거형 / wish')+' → '+B('가정법')+': 현재 사실과 반대로 “~라면 …할 텐데 / ~라면 좋을 텐데”.');
  else if(has(/\bif\b/))c.push(B('if')+' → “만약 ~라면”(조건).');
  if(has(/\b(is|are|was|were|been|being)\s+(\w+ed|made|built|written|known|taken|seen|done|given|found|held|kept|sold|told|born)\s+by\b/)||has(/\b(is|are|was|were)\s+(made|built|written|known|taken|seen|done|given|found|held|kept|sold|told|born)\b/))c.push(B('be동사 + 과거분사')+' → '+B('수동태')+': “~되다 / ~당하다”.');
  if(/,\s*(who|which|whose|whom)\b/i.test(raw)||has(/\b\w+\s+(who|which|whose|whom)\b/)&&!/\?\s*$/.test(raw.trim()))c.push(B('who/which/whose')+'는 '+B('관계대명사')+': 앞의 명사를 설명해 줘요.');
  if(has(/\balthough\b|\bthough\b/))c.push(B('although')+' → “비록 ~이지만”.');
  else if(has(/\bunless\b/))c.push(B('unless')+' → “~하지 않으면”.');
  else if(has(/\bbecause\b/))c.push(B('because')+' → “~때문에”(이유).');
  else if(has(/\bwhile\b/))c.push(B('while')+' → “~하는 동안”.');
  if(has(/\bthere (is|are|was|were)\b/))c.push(B('There is/are')+' → “~이 있다”.');
  return c;
 }
 function cuesKo(k){
  const c=[],s=String(k);
  if(/\?\s*$/.test(s))c.push('물음표 문장이에요 → 영어는 '+B('Do/Does/Is/Are/Can')+'이나 '+B('의문사(What·Where…)')+'로 시작해요.');
  if(/(않|못|아니|없|안 )/.test(s))c.push('“않다·아니다·없다”는 '+B('부정')+'이에요 → 보기에서 '+B('not·n\'t·no·never')+'를 찾아요.');
  if(/(었|았|였|했|갔|왔|봤|지난|어제|전에)/.test(s)&&!/(않았|못했)/.test(s)||/(않았|못했)/.test(s))c.push('“~했다”처럼 '+B('과거')+' 표현이에요 → '+B('was/were·did·-ed·불규칙 과거형')+'(went, ate …)을 찾아요.');
  if(/(것이다|겠|내일|다음 (주|달|해))/.test(s))c.push('“~할 것이다”는 '+B('미래')+'예요 → '+B('will / be going to')+'를 찾아요.');
  if(/(하고 있|하는 중|고 있)/.test(s))c.push('“~하고 있다”는 '+B('진행')+'이에요 → '+B('be동사 + -ing')+'를 찾아요.');
  if(/(적이 있|해 왔|해 본)/.test(s))c.push('“~한 적이 있다 / ~해 왔다”는 '+B('현재완료')+'예요 → '+B('have/has + 과거분사')+'.');
  if(/(수 있|수 없)/.test(s))c.push('“~할 수 있다/없다” → '+B('can / cannot')+'.');
  if(/(해야|한다\.?$)/.test(s)&&/해야/.test(s))c.push('“~해야 한다” → '+B('must / have to / should')+'.');
  if(/(보다 더|보다 )/.test(s))c.push('“~보다 더 …” → '+B('비교급 + than')+'.');
  if(/(가장|제일)/.test(s))c.push('“가장 …” → '+B('the + 최상급')+'.');
  if(/(에 의해|되었|된다|받았|당했)/.test(s))c.push('“~되다/~당하다”는 '+B('수동태')+'(be동사 + 과거분사)예요.');
  if(/(만약|라면)/.test(s))c.push('“만약 ~라면”은 '+B('if')+' 문장이에요.');
  return c;
 }

 // ---------- 보기·풀이에서 정답 낱말 가리기 ----------
 function keyToks(q){
  const a=words(q.a),sets=(q.ch||[]).filter(c=>c!==q.a).map(o=>new Set(words(o).map(x=>x.toLowerCase())));
  let k=a.filter(w=>sets.some(S=>!S.has(w.toLowerCase())));if(!k.length)k=a;
  return [...new Set(k)];
 }
 function maskTok(s,toks){
  let t=s;
  toks.forEach(w=>{if(!w)return;const re=new RegExp('(^|[^A-Za-z])'+reEsc(w)+"(?![A-Za-z'])",w.length===1?'g':'gi');t=t.replace(re,'$1□');});
  return t;
 }
 const leaks=(line,q)=>{const a=plain(q.a).trim().toLowerCase();if(!a||a.length<2)return false;return plain(line).toLowerCase().indexOf(a)>=0;};
 const TIP='👉 확실히 아닌 보기부터 지워 보세요. 남은 것 중에서 고르면 찍기보다 훨씬 정확해요!';

 // 예문이 없는 낱말은 해석·문법·독해 문장 전체에서 그 낱말이 들어간 문장을 찾아요
 let SENTS=null;
 function allSents(){
  if(SENTS)return SENTS;const o=[];
  try{EN_TRANS.forEach(T=>T.forEach(t=>o.push({s:t.s,k:t.k})));}catch(e){}
  try{EN_GRAMMAR.forEach(G=>G.forEach(g=>{if(g.k&&g.q&&g.q.indexOf('___')>=0&&!/[가-힣]/.test(g.q)&&g.a&&/^[A-Za-z' ]+$/.test(g.a))o.push({s:g.q.replace('___',g.a),k:g.k});}));}catch(e){}
  try{EN_READ.forEach(L=>L.forEach(R=>{const en=enSents(R.p),ko=String(R.k||'').replace(/\n/g,' ').split(/(?<=[.!?。])\s+/).map(x=>x.trim()).filter(Boolean);if(ko.length===en.length)en.forEach((s2,i2)=>o.push({s:s2,k:ko[i2]}));}));}catch(e){}
  return SENTS=o;
 }
 function exampleFor(w){
  let ex=safe(()=>enExample(w));if(ex&&ex.s)return ex;
  const ww=String(w).toLowerCase().trim();if(!/^[a-z ]+$/.test(ww))return null;
  const re=new RegExp('\\b'+reEsc(ww)+'(s|es|ed|d|ing|ly|er|est)?\\b','i');let best=null;
  allSents().forEach(t=>{if(t.s.length>=12&&t.s.length<=90&&re.test(t.s)&&(!best||t.s.length<best.s.length))best=t;});
  return best;
 }
 // 같은 뿌리(어근)를 가진 낱말: responsible ↔ responsibility(책임)
 function family(w,l){
  const lw=String(w).toLowerCase();if(lw.length<6||/ /.test(lw))return null;
  const stem=lw.slice(0,Math.max(5,lw.length-3)),m=kmap(l||1),out=[];
  m.forEach((ko,k)=>{if(k!==lw&&k.indexOf(stem)===0&&Math.abs(k.length-lw.length)<=5&&!/ /.test(k)&&out.length<2)out.push(B(k)+'('+ko+')');});
  return out.length?'🌱 같은 뿌리 낱말 '+out.join(' · ')+' → 뜻이 이어져요.':null;
 }

 // ---------- 단어 ----------
 function hVocab(q,r,d,l){
  const ws=(typeof EN_WORDS!=='undefined')&&EN_WORDS[l-1],it=ws&&ws[r.i];if(!it)return null;
  const w=it[0],ko=it[1],L=[],lens=w.replace(/[^A-Za-z]/g,'').length;
  const ex=exampleFor(w),fam=family(w,l);
  const pat=(f,e)=>w.split('').map((c,k)=>c===' '?'·':((k===0&&f)||(k===w.length-1&&e))?c:'_').join(' ');
  const mo=morph(w);
  if(d==='ke'){
   L.push('✏️ 첫 글자 '+B(w[0])+' · 모두 '+B(lens)+'글자 → '+B(pat(true,false)));
   if(ex){const bl=blankWord(ex.s,w);if(bl){L.push('📖 예문 '+bl);L.push('→ '+ex.k);}}
   {const g=gloss(q.ch.join(' '),l,{max:4});if(g.length)L.push('🔑 보기 단어의 뜻 '+g.join(' · '));}
   if(!ex&&fam)L.push(fam);
   if(mo)L.push('🧩 '+mo);
   if(L.length<2)L.push('👉 보기 중 첫 글자가 같은 낱말부터 살펴보고, 한국어 뜻을 영어로 소리 내어 떠올려 보세요.');
  }else if(d==='ek'){
   if(ex){
    L.push('📖 예문 '+boldWord(ex.s,w));
    const km=maskKo(ex.k,ko);
    if(km)L.push('→ '+km);
    else{const g=gloss(ex.s,l,{skip:[w],max:4});if(g.length)L.push('🔑 다른 단어 '+g.join(' · ')+' → 문장 전체의 뜻을 짐작해 보세요.');}
   }
   if(!ex&&fam)L.push(fam);
   L.push(meaningClue(ko));
   if(mo)L.push('🧩 '+mo);
  }else if(d==='sp'){
   const isV='aeiou'.indexOf(q.a)>=0;
   L.push('✏️ 빠진 글자는 '+(isV?B('모음')+'(a·e·i·o·u)':B('자음'))+'이에요. 단어는 모두 '+B(lens)+'글자예요.');
   if(ex){const bl=blankWord(ex.s,w);if(bl)L.push('📖 예문 '+bl);}
   L.push('👉 뜻이 “'+ko+'”인 영어 단어를 소리 내어 읽으면서 빠진 소리를 찾아봐요.');
  }else if(d==='ms'){
   L.push('✏️ 첫 글자 '+B(w[0])+' · 끝 글자 '+B(w[w.length-1])+' · 모두 '+B(lens)+'글자예요.');
   const vow=(w.match(/[aeiou]/gi)||[]).join(' · ');if(vow)L.push('🔤 모음 글자의 순서는 '+B(vow));
   if(ex){const bl=blankWord(ex.s,w);if(bl)L.push('📖 예문 '+bl);}
   L.push('👉 보기는 한두 글자만 달라요. 위 단서와 순서가 다른 보기부터 지워 봐요.');
  }else if(d==='an'){
   L.push('🔄 '+B(w)+'('+ko+')와 '+B('뜻이 정반대')+'인 낱말을 찾아요.');
   const g=gloss(q.ch.join(' '),l,{skip:[w],max:4});if(g.length)L.push('🔑 보기 기본 뜻 '+g.join(' · '));
   L.push('👉 먼저 반대 뜻을 한국어로 떠올린 뒤, 보기 뜻과 비교해요.');
  }else if(d==='od'){
   const g=gloss(q.ch.join(' '),l,{max:4});if(g.length)L.push('🔑 보기 기본 뜻 '+g.join(' · '));
   L.push('🧩 보기 중 세 개는 같은 종류(동물·음식·색깔·동작처럼)예요. 뜻을 보고 혼자 다른 하나를 찾아요.');
  }else return null;
  return L;
 }

 // ---------- 문법 ----------
 function hGram(q,r,d,l){
  const raw=plain(q.e).split('\n').map(x=>x.trim()).filter(Boolean);
  const choiceSet=new Set((q.ch||[]).map(c=>plain(c).trim()));
  const groups=[{m:'',lines:[]}];
  raw.forEach(x=>{
   if(/^[①②③④⑤]/.test(x)){groups.push({m:x[0],lines:[]});return;}
   if(/^(✅|❌|🔍|○|✗|✔|오답)/.test(x)||/틀린 문장이에요/.test(x))return;
   if(choiceSet.has(x))return;
   const y=x.replace(/^풀이\s+/,'💡 풀이: ');
   groups[groups.length-1].lines.push(y);
  });
  const multi=groups.length>1;
  let mk=d==='er'?[]:keyToks(q);
  if(d==='er'){const fx=(plain(q.e).match(/바르게 고치면 「([^」]+)」/)||[])[1];if(fx){const have=new Set(words(q.a).map(x=>x.toLowerCase()));words(fx).forEach(w=>{if(!have.has(w.toLowerCase()))mk.push(w);});}}
  const L=[];
  groups.forEach(g=>{
   if(!g.lines.length)return;
   let pick=g.lines;
   if(multi){const ru=g.lines.filter(x=>/^💡/.test(x));pick=ru.length?ru.slice(0,1):g.lines.slice(0,1);}
   else pick=g.lines.slice(0,3);
   pick.forEach(x=>{const m=maskTok(x,mk);if(!leaks(m,q))L.push((g.m?g.m+' ':'')+m);});
  });
  if(!L.length)return null;
  if(!multi){
   if(d==='er')L.push('👉 네 문장 중 세 개는 맞는 문장이에요. 하나씩 위 규칙에 맞는지 확인해요.');
   else if(d==='ok')L.push('👉 보기 문장을 위 규칙에 하나씩 대입해 보세요.');
   else if(d==='ek'&&String(q.q).indexOf('___')>=0)L.push('👉 빈칸에 보기를 하나씩 넣어 소리 내어 읽어 보세요.');
   else if(l===7&&(q.ch||[]).every(c=>/^[A-Za-z]$/.test(c))&&/[bdpq]/.test((q.ch||[]).join('')))L.push('👉 b·d·p·q는 막대와 동그라미의 위치가 달라요. 손가락으로 써 보며 비교해요.');
  }
  return L.slice(0,5);
 }

 // ---------- 문장 해석 ----------
 function hTrans(q,r,d,l){
  const t=(typeof EN_TRANS!=='undefined')&&EN_TRANS[l-1]&&EN_TRANS[l-1][r.i];if(!t)return null;
  const L=[];const note=t.n?plain(t.n):'';
  const keys=keyToks(q);
  const noteLine=()=>{if(!note)return;let n=maskTok(note,d==='bl'?keys:[]);if(n.length>110){const k=n.search(/[.。]\s/);if(k>10)n=n.slice(0,k+1);}if(!leaks(n,q))L.push('💡 '+n);};
  if(d==='ek'){
   cuesEn(t.s).slice(0,2).forEach(c=>L.push('🔎 '+c));
   const g=gloss(t.s,l,{max:5});if(g.length)L.push('🔑 기본 뜻 '+g.join(' · '));
   noteLine();
   if(!L.length)L.push('👉 주어(누가) → 동사(어떻게 했나) → 나머지(무엇을·어디서·언제) 순서로 끊어서 읽어 보세요.');
  }else if(d==='ke'){
   cuesKo(t.k).slice(0,2).forEach(c=>L.push('🔎 '+c));
   {const all=[],seen=new Set();q.ch.forEach(c=>words(c).forEach(w=>{const k=w.toLowerCase();if(k.length<3||STOP.has(k)||AMBIG.has(k)||seen.has(k))return;seen.add(k);const ko=lookup(k,l);if(ko)all.push({w,ko,sc:maskKo(t.k,ko)?1:0});}));
    all.sort((a,b)=>b.sc-a.sc);const g=all.slice(0,6).map(o=>B(o.w)+'('+o.ko+')');if(g.length)L.push('🔑 보기 속 단어의 기본 뜻 '+g.join(' · '));}
   noteLine();
   if(!L.length)L.push('👉 보기를 하나씩 우리말로 해석해 보고, 뜻이 같은 것을 고르세요.');
  }else if(d==='wo'){
   const first=words(q.a)[0];
   if(first)L.push('✏️ 첫 단어는 '+B(first)+' (문장의 첫 글자는 대문자로 써요)');
   L.push('🧩 영어 기본 어순 '+B('누가(주어) → 한다(동사) → 무엇을(목적어) → 어디서·언제')+(/\?\s*$/.test(String(q.a).trim())?'. 물음표 문장은 Do/Does/Is/Are/Can이나 의문사가 맨 앞이에요.':'.'));
   noteLine();
  }else if(d==='bl'){
   const pl=plain(q.q).split('\n').find(x=>/_{3,}/.test(x))||'',m=pl.match(/(?:([A-Za-z']+)\s+)?_{3,}(?:\s+([A-Za-z']+))?/);
   if(m)L.push('✏️ 빈칸 바로 앞 '+B(m[1]||'(문장 처음)')+' · 바로 뒤 '+B(m[2]||'(문장 끝)')+' → 앞뒤와 자연스럽게 이어지는 말이에요.');
   L.push('👉 아래 한국어 뜻에서 빈칸에 해당하는 부분을 찾아보세요.');
   const g=gloss(q.ch.join(' '),l,{max:4});if(g.length)L.push('🔑 보기 기본 뜻 '+g.join(' · '));
   cuesEn(t.s).slice(0,1).forEach(c=>L.push('🔎 '+c));
   noteLine();
  }else return null;
  return L.slice(0,5);
 }

 // ---------- 독해 ----------
 function qWordCue(qt){
  const s=plain(qt).trim().toLowerCase();
  if(/main idea|best title|mainly about|what is the passage about|what is this (story|text|passage) about|topic/.test(s))return B('글의 중심 생각')+'을 묻는 질문이에요. 글 전체를 한마디로 줄여 보세요(첫 문장·마지막 문장에 자주 나와요).';
  if(/^how many/.test(s))return B('How many')+' → '+B('수(몇 개·몇 명)')+'를 묻는 질문이에요. 숫자를 찾아요.';
  if(/^how much/.test(s))return B('How much')+' → '+B('양·가격')+'을 묻는 질문이에요.';
  if(/^how (long|often|old|far|tall)/.test(s))return B('How long/often/old')+' → '+B('기간·횟수·나이·거리')+'를 묻는 질문이에요.';
  if(/^how/.test(s))return B('How')+' → '+B('방법·상태')+'를 묻는 질문이에요.';
  if(/^why/.test(s))return B('Why')+' → '+B('이유')+'를 묻는 질문이에요. because나 “to + 동사”로 이유를 말해요.';
  if(/^who|^whom|^whose/.test(s))return B('Who')+' → '+B('사람')+'을 묻는 질문이에요. 이름·직업·관계를 찾아요.';
  if(/^when/.test(s))return B('When')+' → '+B('때')+'를 묻는 질문이에요. 시간·요일·날짜를 찾아요.';
  if(/^where/.test(s))return B('Where')+' → '+B('장소')+'를 묻는 질문이에요.';
  if(/^which/.test(s))return B('Which')+' → '+B('여러 개 중 선택')+'을 묻는 질문이에요.';
  if(/^what/.test(s))return B('What')+' → '+B('무엇')+'을 묻는 질문이에요. 질문의 핵심 단어를 글에서 찾아요.';
  return null;
 }
 function passageOf(q){const m=String(q.q).match(/<div[^>]*>([\s\S]*?)<\/div>/);return m?plain(m[1]).replace(/\n/g,' '):'';}
 // 영어 문장 목록과 우리말 해석을 같은 번호로 맞춰 줘요 (문장 수가 같을 때만)
 function sentPairs(R){
  const en=(typeof enSents==='function')?enSents(R.p):[];
  const ko=String(R.k||'').replace(/\n/g,' ').split(/(?<=[.!?。])\s+/).map(x=>x.trim()).filter(Boolean);
  return {en,ko:ko.length===en.length?ko:null};
 }
 function hRead(q,r,d,l){
  const R=(typeof EN_READ!=='undefined')&&EN_READ[l-1]&&EN_READ[l-1][r.i],x=R&&R.qs&&R.qs[r.j];if(!R||!x)return null;
  const L=[],P=sentPairs(R),sw=t=>(String(t).toLowerCase().match(/[a-z']+/g)||[]).filter(w=>w.length>=3&&!STOP.has(w));
  const bestIdx=()=>{const aw=new Set(sw(x.a)),qw=new Set(sw(x.q));let bi=-1,bs=0;P.en.forEach((st,i)=>{let sc=0;sw(st).forEach(w=>{if(aw.has(w))sc+=3;else if(qw.has(w))sc+=1;});if(sc>bs){bs=sc;bi=i;}});return bi;};
  const ansKo=w=>lookup(w,l);
  if(d==='ek'){
   const cue=qWordCue(x.q);if(cue)L.push('❓ '+cue);
   const bi=bestIdx(),main=/main idea|best title|mainly about|what is the passage about|topic/i.test(x.q);
   if(!main&&bi>=0&&P.en.length>=2){
    L.push('📌 글의 '+B((bi+1)+'번째 문장')+'(전체 '+P.en.length+'문장)을 다시 읽어 보세요.');
   }
   const g=gloss((bi>=0&&!main?P.en[bi]+' ':'')+x.q+' '+q.ch.join(' '),l,{skip:words(q.a),max:6});if(g.length)L.push('🔑 기본 뜻 '+g.join(' · '));
   if(L.length<2)L.push('👉 질문과 같은 낱말이 나오는 문장을 글에서 찾아 밑줄을 쳐 보세요.');
  }else if(d==='mt'){
   L.push('👀 보기 문장을 글의 문장과 하나씩 비교해요. 글에 없는 사람·장소·숫자·동작이 나오면 오답이에요.');
   const g=gloss(q.ch.join(' '),l,{max:6});if(g.length)L.push('🔑 보기 속 단어 '+g.join(' · '));
   L.push('👉 글을 한 번 더 읽고, 보기에 나온 낱말이 글에 있는지 ✔ 표시해 보세요.');
  }else if(d==='cz'){
   const pass=passageOf(q),sents=(typeof enSents==='function')?enSents(pass):[],bi=sents.findIndex(s=>/_{3,}/.test(s));
   if(bi>=0){
    const m=sents[bi].match(/(?:([A-Za-z']+)\s+)?_{3,}(?:\s+([A-Za-z']+))?/);
    if(m)L.push('✏️ 빈칸 바로 앞 '+B(m[1]||'(문장 처음)')+' · 바로 뒤 '+B(m[2]||'(문장 끝)')+' → 앞뒤와 어울리는 말이에요.');
    const ko=P.ko&&P.ko.length===sents.length?P.ko[bi]:null,mk=ko&&ansKo(q.a)?maskKo(ko,ansKo(q.a)):null;
    if(mk)L.push('📌 이 문장의 뜻: '+mk);
   }
   const g=gloss(q.ch.join(' '),l,{max:4});if(g.length)L.push('🔑 보기 기본 뜻 '+g.join(' · '));
   L.push('👉 빈칸이 있는 문장 앞뒤를 읽고, 뜻이 자연스러운 낱말을 골라요.');
  }else if(d==='ct'){
   const mm=plain(q.e).match(/^\s*([A-Za-z' -]+?)\s*=/),w=mm&&mm[1].trim();
   if(w){
    const i=P.en.findIndex(s=>new RegExp('\\b'+reEsc(w)+'\\b','i').test(s));
    if(i>=0){
     const mk=P.ko?maskKo(P.ko[i],q.a):null;
     if(mk)L.push('📌 이 낱말이 나온 문장의 뜻: '+mk);
     else{const g=gloss(P.en[i],l,{skip:[w],max:4});if(g.length)L.push('🔑 같은 문장 속 단어 '+g.join(' · ')+' → 문장의 흐름으로 뜻을 짐작해 보세요.');}
    }
    const mo=morph(w);if(mo)L.push('🧩 '+mo);
   }
   L.push(meaningClue(q.a));
  }else if(d==='nw'){
   L.push('👀 글을 읽으면서 보기 낱말이 나올 때마다 ✔ 표시해요. '+Math.max(1,(q.ch||[]).length-1)+'개는 글에 그대로 나와요.');
   const g=gloss(q.ch.join(' '),l,{max:6});if(g.length)L.push('🔑 보기 기본 뜻 '+g.join(' · '));
   L.push('👉 ✔가 하나도 안 붙은 낱말이 정답이에요.');
  }else return null;
  return L.slice(0,5);
 }

 // ---------- 마지막 안전망: 풀이(q.e)에서 정답을 가리고 보여 줘요 ----------
 function generic(q){
  const mk=keyToks(q),L=[];
  plain(q.e).split('\n').map(x=>x.trim()).filter(x=>x&&!/^(✅|❌|○|✗|✔)/.test(x)).forEach(x=>{const m=maskTok(x,mk);if(!leaks(m,q)&&m.replace(/[□\s]/g,'').length>6&&L.length<3)L.push(m);});
  if(!L.length)L.push('📖 문제를 소리 내어 끝까지 읽고, 아는 낱말에 동그라미를 쳐 보세요. 낱말 뜻으로 문장의 뜻을 짐작해요.');
  L.push(TIP);return L;
 }

 function enHint(q){
  const r=q.ref||{},t=r.t||q.type,d=r.d||'ek',l=r.l||1;
  let L=null;
  try{L=({vocabulary:hVocab,grammar:hGram,translation:hTrans,reading:hRead})[t]?({vocabulary:hVocab,grammar:hGram,translation:hTrans,reading:hRead})[t](q,r,d,l):null;}catch(e){console.warn('enHint',e);L=null;}
  if(!L||!L.length)L=generic(q);
  L=L.filter(Boolean);
  if(L.length<2&&L[L.length-1]!==TIP&&!/^👉/.test(L[L.length-1]))L.push(TIP);
  return L;
 }
 window.EN_HINT=enHint;
})();
