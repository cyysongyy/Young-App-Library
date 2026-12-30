'use strict';
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],main=$('#main');
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const KEY='sunzi-leadership-v1',EMPTY=()=>({notes:{},choice:{},pacts:[],cards:[],virtues:[]});
let db=EMPTY(),canSave=true,timer=0,draft=null,step=0,score={};
try{const v=JSON.parse(localStorage.getItem(KEY));if(v&&Array.isArray(v.cards)&&Array.isArray(v.virtues)){db={...EMPTY(),...v};if(!Array.isArray(db.pacts))db.pacts=[]}}catch(e){}
function save(){try{localStorage.setItem(KEY,JSON.stringify(db));canSave=true}catch(e){canSave=false}return canSave}
const say=t=>{$('#live').textContent='';setTimeout(()=>$('#live').textContent=t,50)};
const FAIL='這個瀏覽器不允許儲存，請先複製內容。';
const day=t=>new Date(t).toLocaleDateString('zh-TW',{year:'numeric',month:'long',day:'numeric'});
const refs=a=>`<div class="refs">${a.map(i=>`<a href="#c${i+1}">${CHAPTERS[i].n}篇：${CHAPTERS[i].theme}</a>`).join('')}</div>`;
const foot=`<p class="foot">引用《孫子兵法》古籍原文，白話、守則與練習為重新撰寫。各版本用字略有不同。故事的人物與結果都是虛構，用來練習判斷。本 App 協助思考，不能取代法律、人事或醫療等專業意見。你寫的內容只存在這個瀏覽器，不會上傳。</p>`;

const read=i=>db.choice[i]!=null,count=()=>CHAPTERS.filter((_,i)=>read(i)).length,next=()=>CHAPTERS.findIndex((_,i)=>!read(i));
const team=()=>{let t=50,p=50;STORY.forEach((x,i)=>{const o=x.o[db.choice[i]];if(o){t+=o.t*4;p+=o.p*4}});const f=n=>Math.max(4,Math.min(100,n));return{t:f(t),p:f(p)}};
const teamView=()=>{const v=team();return `<div class="team">${[['團隊信任',v.t],['工作進度',v.p]].map(([l,n])=>`<div class="meter wide ${n<50?'low':''}"><span>${l}</span><i style="--w:${n}%"></i><span>${n}</span></div>`).join('')}</div>`};
const WHEN={'今天':0,'三天內':3,'這星期':7},midnight=t=>new Date(t).setHours(0,0,0,0);
const pactItem=(p,i)=>{const d=Math.round((midnight(p.due)-midnight(Date.now()))/864e5);return `<li><p class="src">${CHAPTERS[p.c].n}篇，${d<0?`約定的日子過了 ${-d} 天`:d?`還有 ${d} 天`:'就是今天'}</p><h3>${CHAPTERS[p.c].acts[p.a]}</h3><div class="row"><button class="btn small" data-pact="${i}" data-r="做到了">做到了</button><button class="btn alt small" data-pact="${i}" data-r="延三天">再給我三天</button><button class="btn alt small" data-pact="${i}" data-r="放下了">先放下</button></div></li>`};
function bindPacts(again){$$('[data-pact]').forEach(b=>b.onclick=()=>{const p=db.pacts[b.dataset.pact],r=b.dataset.r;r==='延三天'?p.due=Date.now()+3*864e5:(p.res=r,p.end=Date.now());const ok=save();again();main.focus({preventScroll:true});say(ok?(r==='延三天'?'已延三天':'已記下：'+r):FAIL)})}
const openPacts=()=>db.pacts.map((p,i)=>[p,i]).filter(([p])=>!p.res).sort((a,b)=>a[0].due-b[0].due);
function home(){
 const d=new Date(),i=Math.floor((Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/864e5))%13,c=CHAPTERS[i],n=next(),k=count(),op=openPacts(),ad=advice(),sty=style(db.choice);
 main.innerHTML=`<div class="hero"><div><h1>孫子兵法<br>領導教戰守則</h1><p>${k?`你已經帶這個小組走過 ${k} 篇。${n<0?'故事走完了，看看你的結局。':''}`:'一本由你做決定的兵法書。你剛接下九人小組，十三週後要上線。每一篇，故事會停下來等你選。'}</p>
 <div class="row">${n<0?'<a class="btn" href="#end">看結局</a>':`<a class="btn" href="#c${n+1}">${k?`繼續讀：${CHAPTERS[n].n}篇`:'翻開第一篇'}</a>`}</div>
 <ol class="slips">${CHAPTERS.map((c,i)=>`<li><a href="#c${i+1}" class="${read(i)?'done':''}" aria-label="第${NUM[i]}篇 ${c.n}：${c.theme}${read(i)?'，已讀':''}"><span>${c.n}</span>${read(i)?'<i>✓</i>':''}</a></li>`).join('')}</ol></div></div>
 ${op.length?`<section><h2>你和自己的約定</h2><p class="lead">書裡選好的事，回到真實工作做了嗎？</p><ul class="list">${op.map(([p,i])=>pactItem(p,i)).join('')}</ul></section>`:''}
 ${ad.length?`<section><h2>接下來適合你的</h2><ul class="list">${ad.map(x=>`<li><p>${x.why}</p>${refs([x.c])}</li>`).join('')}</ul></section>`:''}
 ${askBox}
 ${k?`<section><h2>你的小組現在</h2>${teamView()}</section>`:''}
 ${sty?styleView(sty):''}
 <section class="today"><h2 class="src">今天的守則</h2><p class="say">${c.rule}</p><p class="lead">「${c.q}」<br>${c.n}篇</p></section>
 <section><h2>其他工具</h2><div class="row"><a class="btn alt" href="#scenes">情境清單</a><a class="btn alt" href="#card">決策卡</a><a class="btn alt" href="#book">列印手冊</a></div></section>${foot}`;
 bindPacts(home);bindAsk()}

/* 依紀錄推薦：每一則都說明理由 */
const kept=c=>db.pacts.some(p=>p.c===c);
function advice(){const out=[],add=(c,why)=>{if(!kept(c)&&!out.some(x=>x.c===c))out.push({c,why})},v=db.virtues[0],r=db.cards.find(x=>x.res),s=style(db.choice);
 if(v){const lo=Math.min(...v.s);if(v.s.some(x=>x>lo)){const i=v.s.indexOf(lo);add(VIRTUES[i].c,`五德自評裡，你給「${VIRTUES[i].k}」的分數最低。`)}}
 if(r&&r.res==='下次改做法')add(7,'你有一張決策卡寫著「下次改做法」，這篇談怎麼同時看好處和壞處。');
 if(r&&r.me==='清楚'&&r.you==='還不清楚')add(12,'你做決定時還不清楚對方要什麼，這篇談怎麼問到實情。');
 if(s)add(s.c,`你在故事裡的習慣是「${s.n}」，這篇剛好補這一塊。`);
 return out.slice(0,2)}
const styleView=s=>`<section><h2>你在故事裡的帶人習慣</h2><p class="habit">${s.n}</p><p class="lead">你選過的 ${s.k} 篇裡，有 ${s.times} 篇是這樣做。</p><dl><div><dt>好處</dt><dd>${s.g}</dd></div><div><dt>要留意</dt><dd>${s.x}</dd></div><div><dt>可以試試</dt><dd>${s.do}</dd></div></dl><p class="src">只根據故事裡的選擇，不是性格測驗。繼續讀會跟著改變。</p></section>`;
const askBox=`<section class="ask"><h2><label for="aq">說說你現在的難題</label></h2><form id="af"><textarea id="aq" placeholder="例如：同仁反對新的做法，會議上沒有人說話"></textarea><div class="row"><button class="btn">幫我找做法</button></div></form><div id="ar" tabindex="-1"></div></section>`;
function bindAsk(){$('#af').onsubmit=e=>{e.preventDefault();const q=$('#aq').value.trim(),b=$('#ar');if(!q){b.innerHTML='<p class="err">先寫一句話，再幫你找。</p>';$('#aq').focus();return}
  const m=match(q);
  if(m.serious)b.innerHTML=m.serious==='self'?'<div class="read"><b>這件事請先找人陪</b><p>如果你或身邊的人有傷害自己的念頭，請現在就聯絡可以信任的人。在台灣可以撥 1925 安心專線，二十四小時都有人接；有立即危險請撥 119。</p></div>'
   :'<div class="read"><b>這件事請走正式管道</b><p>先確認當事人安全，再依規定通報，找人事、輔導或法律專業協助。不要自己私下調解。有立即危險請撥 110 或 119。</p></div>';
  else if(!m.hits.length)b.innerHTML='<div class="read"><b>還找不到對應的篇章</b><p>換個說法試試，例如寫出「反對」「拖延」「犯錯」這類字。也可以直接看情境清單。</p></div><div class="row"><a class="btn alt" href="#scenes">看情境清單</a></div>';
  else{b.innerHTML=m.hits.map((x,i)=>`<div class="hit"><p class="src">${i?'也可能是':'看起來像'}</p><h3>${x.t}</h3><p>${x.first}</p><p class="why">「${CHAPTERS[x.c[0]].q}」</p>${refs(x.c)}</div>`).join('')+'<div class="row"><button class="btn alt" id="ac">把這個難題寫成決策卡</button></div><p class="src">依關鍵字比對，你寫的內容不會送出，也不會儲存。</p>';
   $('#ac').onclick=()=>{draft={q};step=0;location.hash='card'}}
  b.focus({preventScroll:true});b.scrollIntoView({block:'nearest'})}}

let peek=false;
function chapter(i){
 const c=CHAPTERS[i],st=STORY[i],prev=i&&STORY[i-1].o[db.choice[i-1]],ch=st.o[db.choice[i]],open=ch||peek===i;
 main.innerHTML=`<div class="top"><div class="strip" aria-hidden="true"><span>${c.n}篇</span></div><div><p class="src">第${NUM[i]}篇，共十三篇</p><h1>${c.theme}</h1></div></div>
 ${prev?`<p class="recap">上一篇，你選了「${prev.a}」。</p>`:''}<p class="tale">${st.s}</p>
 <fieldset class="pick"><legend>${ch?'你的選擇，也可以換一個看看':'你會怎麼做？'}</legend>${st.o.map((o,j)=>`<label><input type="radio" name="ch" value="${j}" ${db.choice[i]===j?'checked':''}><span>${o.a}</span></label>`).join('')}</fieldset>
 <div id="res" tabindex="-1"></div>${open?'':'<button class="link" id="sk">先不選，直接看這篇的守則</button>'}
 <div id="rest" ${open?'':'hidden'}>
 <section><h2>孫子怎麼說</h2><blockquote>${c.q}。</blockquote><blockquote>${c.q2}。</blockquote><p class="plain">${c.plain}</p><p class="rulebox">${c.rule}</p></section>
 <section class="warn"><h2>別用錯</h2><p>${c.warn}</p></section>
 <section><h2>換成你的故事</h2><label for="note">${c.ask}</label><textarea id="note" placeholder="寫幾個字就好">${esc(db.notes[i])}</textarea><p class="saved" id="st"></p></section>
 <section><h2>帶一件事回去做</h2><div id="pact"></div></section>
 <div class="pager">${i?`<a href="#c${i}">上一篇：${CHAPTERS[i-1].n}</a>`:'<a href="#home">回到目錄</a>'}${i<12?`<a href="#c${i+2}">下一篇：${CHAPTERS[i+1].n}</a>`:'<a href="#end">看結局</a>'}</div></div>`;
 const show=o=>{$('#res').innerHTML=`<div class="read"><b>後來</b><p>${o.r}</p></div><p class="delta">${[['信任',o.t],['進度',o.p]].map(([l,n])=>`<span class="${n<0?'dn':n?'up':''}">${l}${n>0?'上升':n<0?(n<-1?'大幅下降':'下降'):'不變'}</span>`).join('')}</p>${teamView()}`};
 if(ch)show(ch);
 const reveal=()=>{$('#rest').hidden=false;$('#sk')?.remove()};
 $$('[name=ch]').forEach(e=>e.onchange=()=>{db.choice[i]=+e.value;const ok=save(),o=st.o[e.value];show(o);reveal();say('後來，'+o.r+(ok?'':FAIL))});
 if($('#sk'))$('#sk').onclick=()=>{peek=i;reveal();$('#rest h2').tabIndex=-1;$('#rest h2').focus()};
 $('#note').oninput=e=>{const v=e.target.value;v.trim()?db.notes[i]=v:delete db.notes[i];$('#st').textContent=save()?'已存在這個瀏覽器':FAIL};
 pactForm(i)}
function pactForm(i){const b=$('#pact'),cur=db.pacts.find(p=>p.c===i&&!p.res);
 if(cur){b.innerHTML=`<div class="read"><b>已約定</b><p>${CHAPTERS[i].acts[cur.a]}</p><p>${day(cur.due)}前。到時候打開首頁，會問你做到了沒。</p></div><button class="link" id="un">取消這個約定</button>`;$('#un').onclick=()=>{db.pacts.splice(db.pacts.indexOf(cur),1);save();pactForm(i);say('已取消')};return}
 b.innerHTML=`<form id="pf"><fieldset class="pick"><legend>選一件你做得到的</legend>${CHAPTERS[i].acts.map((a,j)=>`<label><input type="radio" name="a" value="${j}"><span>${a}</span></label>`).join('')}</fieldset><fieldset><legend>什麼時候以前？</legend><div class="opts">${Object.keys(WHEN).map((w,j)=>`<label><input type="radio" name="w" value="${w}" ${j==1?'checked':''}><span>${w}</span></label>`).join('')}</div></fieldset><p class="err" id="perr" role="alert"></p><button class="btn">和自己約定</button></form>`;
 $('#pf').onsubmit=e=>{e.preventDefault();const f=new FormData(e.target);if(f.get('a')==null){$('#perr').textContent='先選一件事。';$('[name=a]').focus();return}
  db.pacts.unshift({c:i,a:+f.get('a'),t:Date.now(),due:Date.now()+WHEN[f.get('w')]*864e5});const ok=save();pactForm(i);say(ok?'約定好了':FAIL)}}
function end(){const n=next(),v=team();
 if(n>=0){main.innerHTML=`<section><h1>結局還沒寫完</h1><p class="lead">十三篇都做過選擇，才會看到你的結局。還差 ${13-count()} 篇。</p><div class="row"><a class="btn" href="#c${n+1}">繼續讀：${CHAPTERS[n].n}篇</a></div></section>`;return}
 const e=ENDINGS[(v.t>=70?'t':'')+(v.p>=70?'p':'')||'n'],hard=STORY.map((x,i)=>[i,x.o[db.choice[i]]]).filter(([,o])=>o.t<0||o.p<0);
 main.innerHTML=`<section><p class="src">你的結局</p><h1>${e[0]}</h1><p class="tale">${e[1]}</p>${teamView()}</section>${styleView(style(db.choice))}
 ${hard.length?`<section><h2>這幾個選擇付出了代價</h2><p class="lead">回去換一個做法，結局可能不同。</p><ul class="list">${hard.map(([i,o])=>`<li><h3><a href="#c${i+1}">${CHAPTERS[i].n}篇</a></h3><p>${o.a}</p></li>`).join('')}</ul></section>`:''}
 <section><h2>故事結束，工作還在繼續</h2><p class="lead">每週挑一篇，和自己約定一件事。</p><div class="row"><a class="btn" href="#home">回到目錄</a><button class="btn alt" id="re">從頭再讀一次</button></div><p class="saved" id="st"></p></section>${foot}`;
 $('#re').onclick=ev=>{const b=ev.currentTarget;if(!b.dataset.sure){b.dataset.sure=1;b.textContent='再按一次就重新開始';$('#st').textContent='只會清掉故事裡的選擇，筆記和約定都會留著。';return}db.choice={};save();location.hash='c1'}}

function scenes(){main.innerHTML=`<section><h1>遇到這種狀況，先做這一步</h1><ul class="list">${SCENES.map(s=>`<li><h2>${s.t}</h2><p>${s.first}</p>${refs(s.c)}</li>`).join('')}</ul></section>${foot}`}

/* 決策卡 */
const radio=(k,l,o)=>`<fieldset><legend>${l}</legend><div class="opts">${o.map(x=>`<label><input type="radio" name="${k}" value="${x}" ${draft[k]===x?'checked':''}><span>${x}</span></label>`).join('')}</div></fieldset>`;
const field=(k,l,ph,big)=>`<label for="${k}">${l}</label>${big?`<textarea id="${k}" placeholder="${ph}">${esc(draft[k])}</textarea>`:`<input type="text" id="${k}" value="${esc(draft[k])}" placeholder="${ph}">`}`;
const cite=(q,c)=>`<p class="quote">「${q}」${c}篇</p>`;
function know(d){const a=d.me==='清楚',b=d.you==='清楚';if(!d.me||!d.you)return null;
 return a&&b?['知彼知己，百戰不殆','兩邊都清楚，可以往下走。']:a?['不知彼而知己，一勝一負','對方還看不清楚。先去問一個問題，再決定。']:b?['先回頭看自己','你了解對方，但還沒盤點自己的時間、能力和底線。原文沒有談這種情況，這是本 App 的提醒。']:['不知彼，不知己，每戰必殆','兩邊都不清楚。先蒐集資料，今天不急著決定。']}
const STEPS=[
 ()=>`<h1>你正在面對什麼決定？</h1>${field('q','用一句話寫下來','例如：要不要換掉現在的合作廠商',1)}${cite('多算勝，少算不勝','始計')}`,
 ()=>`<h1>你掌握了多少？</h1>${radio('me','我清楚自己的條件和底線嗎？',['清楚','還不清楚'])}${radio('you','我清楚對方要什麼嗎？',['清楚','還不清楚'])}<div id="rd" aria-live="polite"></div>${field('need','對方最在意的是什麼？','例如：希望年底前確定')}`,
 ()=>`<h1>好處和壞處一起看</h1>${field('gain','這樣做，最大的好處','例如：每月省下兩天作業時間')}${field('harm','這樣做，最大的壞處','例如：同仁要重新學一套流程')}${cite('智者之慮，必雜於利害','九變')}`,
 ()=>`<h1>你現在的心情？</h1>${radio('mood','選一個最接近的',['平靜','著急','生氣','擔心'])}<div id="cool"></div>${cite('主不可以怒而興師，將不可以慍而致戰','火攻')}`,
 ()=>`<h1>踏出哪一小步？</h1>${field('act','下一個行動','例如：先打電話問廠商交期')}${radio('when','什麼時候做？',['今天','明天','這星期'])}${cite('兵無常勢，水無常形','虛實')}`];
const NEED=[['q','先寫下你的決定，才能往下走。'],null,null,null,['act','寫下一個小行動，再完成決策卡。']];
function card(focus){
 clearInterval(timer);draft=draft||{};
 main.innerHTML=`<div class="steps" role="img" aria-label="第 ${step+1} 步，共 5 步">${STEPS.map((_,j)=>`<i class="${j<=step?'on':''}"></i>`).join('')}</div><section style="margin-top:22px"><p class="src">決策卡，第 ${step+1} 步，共 5 步</p>${STEPS[step]()}<p class="err" id="err" role="alert"></p><div class="row">${step?'<button class="btn alt" id="bk">上一步</button>':''}<button class="btn" id="nx">${step<4?'下一步':'完成決策卡'}</button></div></section>`;
 $$('#main textarea,#main input[type=text]').forEach(e=>e.oninput=()=>{draft[e.id]=e.value;$('#err').textContent=''});
 $$('#main input[type=radio]').forEach(e=>e.onchange=()=>{draft[e.name]=e.value;if(step===1)reading();if(step===3)cool()});
 if(step===1)reading();if(step===3)cool();
 if(step)$('#bk').onclick=()=>{step--;card(1)};
 $('#nx').onclick=()=>{const n=NEED[step];if(n&&!(draft[n[0]]||'').trim()){$('#err').textContent=n[1];$('#'+n[0]).focus();return}
  if(step<4){step++;card(1);return}
  const r={...draft,t:Date.now()};db.cards.unshift(r);const ok=save();draft=null;step=0;done(r,ok)};
 if(focus)top_()}
function reading(){const r=know(draft);$('#rd').innerHTML=r?`<div class="read"><b>${r[0]}</b><p>${r[1]}</p></div>`:''}
function cool(){clearInterval(timer);const m=draft.mood,b=$('#cool');if(!m){b.innerHTML='';return}
 if(m==='平靜'){b.innerHTML='<div class="read"><b>可以做決定</b><p>趁現在往下一步走。</p></div>';return}
 b.innerHTML=`<div class="read"><b>先停三十秒</b><p class="timer" id="tm">30</p><p>慢慢呼吸，再看一次剛才寫的好處和壞處。還是${m}的話，今天可以先不決定。</p></div>`;
 const end=Date.now()+3e4;timer=setInterval(()=>{const n=Math.ceil((end-Date.now())/1000),t=$('#tm');if(!t){clearInterval(timer);return}t.textContent=n>0?n:'好了';if(n<=0){clearInterval(timer);say('三十秒到了')}},250)}
const rows=r=>[['勝算判讀',(know(r)||['未填'])[0]],['對方在意',r.need],['好處',r.gain],['壞處',r.harm],['當時心情',r.mood],['下一步',(r.when?r.when+'：':'')+(r.act||'')]];
const table=r=>`<dl>${rows(r).map(([a,b])=>`<div><dt>${a}</dt><dd>${esc(b||'未填')}</dd></div>`).join('')}</dl>`;
function done(r,ok){main.innerHTML=`<section><p class="src">決策卡完成，${day(r.t)}</p><h1 class="rec">${esc(r.q)}</h1>${table(r)}<p class="lead">${ok?'已存進紀錄。做完之後，回來記下結果。':FAIL}</p><div class="row"><a class="btn" href="#log">看我的紀錄</a><a class="btn alt" href="#home">回到守則</a></div></section>`;top_()}

/* 五德 */
function virtues(){score={};
 main.innerHTML=`<section><h1>將者，智、信、仁、勇、嚴也</h1><p class="lead">孫子說的將領五種品格，出自始計篇。想想最近兩週的自己，每句選一個分數。1 是很少做到，5 是幾乎都做到。</p>
 <form id="vf">${VIRTUES.map((v,i)=>`<section><h2>${v.k}：${v.m}</h2>${v.s.map((s,j)=>`<fieldset><legend>${s}</legend><div class="opts">${[1,2,3,4,5].map(n=>`<label><input type="radio" name="v${i}${j}" value="${n}"><span>${n}</span></label>`).join('')}</div></fieldset>`).join('')}</section>`).join('')}<p class="err" id="err" role="alert"></p><button class="btn">看結果</button></form></section>`;
 $('#vf').onsubmit=e=>{e.preventDefault();const f=new FormData(e.target),miss=VIRTUES.flatMap((_,i)=>[`v${i}0`,`v${i}1`]).filter(k=>!f.get(k));
  if(miss.length){$('#err').textContent=`還有 ${miss.length} 題沒有選。`;$(`[name=${miss[0]}]`).focus();return}
  const s=VIRTUES.map((_,i)=>+f.get(`v${i}0`)+ +f.get(`v${i}1`));db.virtues.unshift({t:Date.now(),s});vresult(s,save())}}
function vresult(s,ok){const lo=Math.min(...s),all=s.every(x=>x===lo),idx=all?[]:s.map((x,i)=>x===lo?i:-1).filter(i=>i>=0);
 main.innerHTML=`<section><h1>${all?'五項分數一樣':`這兩週先練「${idx.map(i=>VIRTUES[i].k).join('、')}」`}</h1><div>${s.map((x,i)=>`<div class="meter ${idx.includes(i)?'low':''}"><b>${VIRTUES[i].k}</b><i style="--w:${x*10}%"></i><span>${x}／10</span></div>`).join('')}</div>
 ${all?'<p class="lead">選一項你最想加強的，從那一篇開始練。</p>'+refs(VIRTUES.map(v=>v.c)):`<ul class="list">${idx.map(i=>`<li><h2>${VIRTUES[i].k}：${VIRTUES[i].m}</h2><p>${VIRTUES[i].tip}</p>${refs([VIRTUES[i].c])}</li>`).join('')}</ul>`}
 <p class="lead">${ok?'這是自我提醒，不是正式評量。結果已存進紀錄。':FAIL}</p><div class="row"><a class="btn" href="#log">看我的紀錄</a></div></section>`;top_()}

/* 紀錄 */
const RES=['比預期好','和預期差不多','下次改做法'];
function log(){const n=Object.keys(db.notes).map(Number).sort((a,b)=>a-b),any=db.pacts.length||count()||db.cards.length||db.virtues.length||n.length;
 main.innerHTML=`<section><h1>我的紀錄</h1><p class="lead">已讀 ${count()}／13 篇。內容只存在這個瀏覽器，清除瀏覽資料就會消失。共用裝置請記得刪除。</p>
 ${any?'':'<p style="margin-top:22px">還沒有紀錄。翻開第一篇，做第一個選擇。</p><div class="row"><a class="btn" href="#c1">翻開第一篇</a></div>'}
 ${db.pacts.length?`<section><h2>約定</h2><p class="lead">做到了 ${db.pacts.filter(p=>p.res==='做到了').length} 件。</p><ul class="list">${db.pacts.map((p,i)=>p.res?`<li><p class="src">${CHAPTERS[p.c].n}篇，${day(p.end)}</p><p>${CHAPTERS[p.c].acts[p.a]}</p><p><b>${esc(p.res)}</b></p></li>`:pactItem(p,i)).join('')}</ul></section>`:''}
 ${db.cards.length?`<section><h2>決策卡</h2><ul class="list">${db.cards.map((r,i)=>`<li class="rec"><p class="src">${day(r.t)}</p><h3>${esc(r.q)}</h3>${table(r)}<fieldset><legend>後來怎麼樣？</legend><div class="opts">${RES.map(x=>`<label><input type="radio" name="r${i}" data-i="${i}" value="${x}" ${r.res===x?'checked':''}><span>${x}</span></label>`).join('')}</div></fieldset><button class="link" data-del="${i}">刪除這張</button></li>`).join('')}</ul></section>`:''}
 ${db.virtues.length?`<section><h2>五德</h2><ul class="list">${db.virtues.map(v=>`<li><p class="src">${day(v.t)}</p><p>${v.s.map((x,i)=>`${VIRTUES[i].k} ${+x}`).join('　')}</p></li>`).join('')}</ul></section>`:''}
 ${n.length?`<section><h2>各篇筆記</h2><ul class="list">${n.map(i=>`<li class="rec"><h3><a href="#c${i+1}">${CHAPTERS[i].n}篇</a></h3><p class="src">${CHAPTERS[i].ask}</p><p style="white-space:pre-line">${esc(db.notes[i])}</p></li>`).join('')}</ul></section>`:''}
 ${any?'<div class="row"><button class="btn alt" id="cp">複製全部文字</button><button class="btn alt" id="clr">全部刪除</button></div><p class="saved" id="st" role="status"></p>':''}</section>`;
 bindPacts(log);
 $$('[data-i]').forEach(e=>e.onchange=()=>{db.cards[e.dataset.i].res=e.value;say(save()?'已儲存':FAIL)});
 $$('[data-del]').forEach(b=>b.onclick=()=>{if(!b.dataset.sure){b.dataset.sure=1;b.textContent='再按一次就刪除';return}db.cards.splice(b.dataset.del,1);save();log();say('已刪除')});
 if(any){$('#cp').onclick=async()=>{try{await navigator.clipboard.writeText(text());$('#st').textContent='已複製，可以貼到文件裡。'}catch(e){$('#st').textContent='這個瀏覽器不允許複製，請直接選取文字。'}};
  $('#clr').onclick=e=>{const b=e.currentTarget;if(!b.dataset.sure){b.dataset.sure=1;b.textContent='再按一次，全部刪除';return}db=EMPTY();save();log();say('已全部刪除')}}}
function text(){return ['孫子兵法領導教戰守則：我的紀錄',...db.pacts.map(p=>`\n【約定】${CHAPTERS[p.c].n}篇：${CHAPTERS[p.c].acts[p.a]}\n${p.res||'進行中'}`),...db.cards.map(r=>[`\n【決策卡】${day(r.t)}\n${r.q}`,...rows(r).map(([a,b])=>`${a}：${b||'未填'}`),`結果：${r.res||'未填'}`].join('\n')),...db.virtues.map(v=>`\n【五德】${day(v.t)} `+v.s.map((x,i)=>VIRTUES[i].k+x).join('、')),...Object.keys(db.notes).map(i=>`\n【${CHAPTERS[i].n}篇】${CHAPTERS[i].ask}\n${db.notes[i]}`)].join('\n')}

function book(){main.innerHTML=`<section class="book"><h1>孫子兵法 領導教戰守則</h1><div class="row noprint" style="margin-bottom:24px"><button class="btn" id="pr">列印或存成 PDF</button></div>${CHAPTERS.map((c,i)=>`<article><h2>${NUM[i]}、${c.rule}<small>${c.n}篇</small></h2><p>「${c.q}。」「${c.q2}。」</p><p>${c.plain}</p><ul>${c.acts.map(a=>`<li>${a}</li>`).join('')}</ul><p><b>別用錯：</b>${c.warn}</p></article>`).join('')}</section>${foot}`;$('#pr').onclick=()=>print()}

function top_(){scrollTo(0,0);main.focus({preventScroll:true})}
const PAGES={home,scenes,card,virtues,log,book,end};
function route(first){clearInterval(timer);peek=false;const h=location.hash.slice(1),m=h.match(/^c(\d+)$/),i=m?m[1]-1:-1;
 const name=CHAPTERS[i]||h==='end'?'home':PAGES[h]?h:'home';
 CHAPTERS[i]?chapter(i):h==='end'?end():PAGES[name]();
 document.title=(CHAPTERS[i]?CHAPTERS[i].n+'篇｜':'')+'孫子兵法 領導教戰守則';
 $$('.bar a').forEach(a=>a.dataset.n===name?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'));
 if(first!==true)top_()}
$('#skip').onclick=e=>{e.preventDefault();main.focus()};
addEventListener('hashchange',route);route(true);
