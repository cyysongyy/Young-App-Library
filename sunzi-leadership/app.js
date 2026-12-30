'use strict';
const $=s=>document.querySelector(s),$$=s=>[...document.querySelectorAll(s)],main=$('#main');
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const KEY='sunzi-leadership-v1',EMPTY=()=>({notes:{},done:{},cards:[],virtues:[]});
let db=EMPTY(),canSave=true,timer=0,draft=null,step=0,score={};
try{const v=JSON.parse(localStorage.getItem(KEY));if(v&&Array.isArray(v.cards)&&Array.isArray(v.virtues))db={...EMPTY(),...v}}catch(e){}
function save(){try{localStorage.setItem(KEY,JSON.stringify(db));canSave=true}catch(e){canSave=false}return canSave}
const say=t=>{$('#live').textContent='';setTimeout(()=>$('#live').textContent=t,50)};
const FAIL='這個瀏覽器不允許儲存，請先複製內容。';
const day=t=>new Date(t).toLocaleDateString('zh-TW',{year:'numeric',month:'long',day:'numeric'});
const refs=a=>`<div class="refs">${a.map(i=>`<a href="#c${i+1}">${CHAPTERS[i].n}篇：${CHAPTERS[i].theme}</a>`).join('')}</div>`;
const foot=`<p class="foot">引用《孫子兵法》古籍原文，白話、守則與練習為重新撰寫。各版本用字略有不同。本 App 協助思考，不能取代法律、人事或醫療等專業意見。你寫的內容只存在這個瀏覽器，不會上傳。</p>`;

function home(){
 const d=new Date(),i=Math.floor((Date.UTC(d.getFullYear(),d.getMonth(),d.getDate())/864e5))%13,c=CHAPTERS[i];
 main.innerHTML=`<div class="hero"><div><h1>孫子兵法<br>領導教戰守則</h1><p>十三篇兵法，十三條帶人做事的守則。選一篇，讀一句，做一件今天就能做的事。</p>
 <ol class="slips">${CHAPTERS.map((c,i)=>`<li><a href="#c${i+1}" class="${db.done[i]?'done':''}" aria-label="第${NUM[i]}篇 ${c.n}：${c.theme}${db.done[i]?'，已練習':''}"><span>${c.n}</span>${db.done[i]?'<i>✓</i>':''}</a></li>`).join('')}</ol></div></div>
 <section class="today"><h2 class="src">今天的守則</h2><p class="say">${c.rule}</p><p class="lead">「${c.q}」<br>${c.n}篇</p><div class="row"><a class="btn" href="#c${i+1}">看怎麼做</a><a class="btn alt" href="#card">寫一張決策卡</a></div></section>
 <section><h2>手上有急事？</h2><p class="lead">從你遇到的狀況找對應的篇章。</p><ul class="list">${SCENES.slice(0,4).map(s=>`<li><h3>${s.t}</h3><p>${s.first}</p></li>`).join('')}</ul><a class="btn alt" href="#scenes">看全部八種情境</a></section>
 <section><h2>印成一本手冊</h2><p class="lead">十三條守則和做法排在一起，可以列印或存成 PDF，開會時帶著用。</p><div class="row"><a class="btn alt" href="#book">打開手冊版</a></div></section>${foot}`}

function chapter(i){
 const c=CHAPTERS[i],p=(i+12)%13,n=(i+1)%13;
 main.innerHTML=`<div class="top"><div class="strip" aria-hidden="true"><span>${c.n}篇</span></div><div><p class="src">第${NUM[i]}篇 ${c.n}：${c.theme}</p><h1>${c.rule}</h1></div></div>
 <blockquote>${c.q}。</blockquote><blockquote>${c.q2}。</blockquote><p class="plain">${c.plain}</p>
 <section><h2>這樣做</h2><ol class="acts">${c.acts.map(a=>`<li><span>${a}</span></li>`).join('')}</ol></section>
 <section class="warn"><h2>別用錯</h2><p>${c.warn}</p></section>
 <section><h2>換我想一想</h2><label for="note">${c.ask}</label><textarea id="note" placeholder="寫幾個字就好">${esc(db.notes[i])}</textarea><p class="saved" id="st"></p>
 <button class="btn" id="dn" aria-pressed="${!!db.done[i]}">${db.done[i]?'✓ 已練習':'標記為已練習'}</button></section>
 <div class="pager"><a href="#c${p+1}">上一篇：${CHAPTERS[p].n}</a><a href="#c${n+1}">下一篇：${CHAPTERS[n].n}</a></div>`;
 $('#note').oninput=e=>{const v=e.target.value;v.trim()?db.notes[i]=v:delete db.notes[i];$('#st').textContent=save()?'已存在這個瀏覽器':FAIL};
 $('#dn').onclick=e=>{db.done[i]?delete db.done[i]:db.done[i]=Date.now();const ok=save(),b=e.currentTarget;b.setAttribute('aria-pressed',!!db.done[i]);b.textContent=db.done[i]?'✓ 已練習':'標記為已練習';if(!ok)$('#st').textContent=FAIL}}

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
function log(){const n=Object.keys(db.notes).map(Number).sort((a,b)=>a-b),any=db.cards.length||db.virtues.length||n.length;
 main.innerHTML=`<section><h1>我的紀錄</h1><p class="lead">已練習 ${Object.keys(db.done).length}／13 篇。內容只存在這個瀏覽器，清除瀏覽資料就會消失。共用裝置請記得刪除。</p>
 ${any?'':'<p style="margin-top:22px">還沒有紀錄。從一張決策卡開始，大約三分鐘。</p><div class="row"><a class="btn" href="#card">寫一張決策卡</a></div>'}
 ${db.cards.length?`<section><h2>決策卡</h2><ul class="list">${db.cards.map((r,i)=>`<li class="rec"><p class="src">${day(r.t)}</p><h3>${esc(r.q)}</h3>${table(r)}<fieldset><legend>後來怎麼樣？</legend><div class="opts">${RES.map(x=>`<label><input type="radio" name="r${i}" data-i="${i}" value="${x}" ${r.res===x?'checked':''}><span>${x}</span></label>`).join('')}</div></fieldset><button class="link" data-del="${i}">刪除這張</button></li>`).join('')}</ul></section>`:''}
 ${db.virtues.length?`<section><h2>五德</h2><ul class="list">${db.virtues.map(v=>`<li><p class="src">${day(v.t)}</p><p>${v.s.map((x,i)=>`${VIRTUES[i].k} ${+x}`).join('　')}</p></li>`).join('')}</ul></section>`:''}
 ${n.length?`<section><h2>各篇筆記</h2><ul class="list">${n.map(i=>`<li class="rec"><h3><a href="#c${i+1}">${CHAPTERS[i].n}篇</a></h3><p class="src">${CHAPTERS[i].ask}</p><p style="white-space:pre-line">${esc(db.notes[i])}</p></li>`).join('')}</ul></section>`:''}
 ${any?'<div class="row"><button class="btn alt" id="cp">複製全部文字</button><button class="btn alt" id="clr">全部刪除</button></div><p class="saved" id="st" role="status"></p>':''}</section>`;
 $$('[data-i]').forEach(e=>e.onchange=()=>{db.cards[e.dataset.i].res=e.value;say(save()?'已儲存':FAIL)});
 $$('[data-del]').forEach(b=>b.onclick=()=>{if(!b.dataset.sure){b.dataset.sure=1;b.textContent='再按一次就刪除';return}db.cards.splice(b.dataset.del,1);save();log();say('已刪除')});
 if(any){$('#cp').onclick=async()=>{try{await navigator.clipboard.writeText(text());$('#st').textContent='已複製，可以貼到文件裡。'}catch(e){$('#st').textContent='這個瀏覽器不允許複製，請直接選取文字。'}};
  $('#clr').onclick=e=>{const b=e.currentTarget;if(!b.dataset.sure){b.dataset.sure=1;b.textContent='再按一次，全部刪除';return}db=EMPTY();save();log();say('已全部刪除')}}}
function text(){return ['孫子兵法領導教戰守則：我的紀錄',...db.cards.map(r=>[`\n【決策卡】${day(r.t)}\n${r.q}`,...rows(r).map(([a,b])=>`${a}：${b||'未填'}`),`結果：${r.res||'未填'}`].join('\n')),...db.virtues.map(v=>`\n【五德】${day(v.t)} `+v.s.map((x,i)=>VIRTUES[i].k+x).join('、')),...Object.keys(db.notes).map(i=>`\n【${CHAPTERS[i].n}篇】${CHAPTERS[i].ask}\n${db.notes[i]}`)].join('\n')}

function book(){main.innerHTML=`<section class="book"><h1>孫子兵法 領導教戰守則</h1><div class="row noprint" style="margin-bottom:24px"><button class="btn" id="pr">列印或存成 PDF</button></div>${CHAPTERS.map((c,i)=>`<article><h2>${NUM[i]}、${c.rule}<small>${c.n}篇</small></h2><p>「${c.q}。」「${c.q2}。」</p><p>${c.plain}</p><ul>${c.acts.map(a=>`<li>${a}</li>`).join('')}</ul><p><b>別用錯：</b>${c.warn}</p></article>`).join('')}</section>${foot}`;$('#pr').onclick=()=>print()}

function top_(){scrollTo(0,0);main.focus({preventScroll:true})}
const PAGES={home,scenes,card,virtues,log,book};
function route(first){clearInterval(timer);const h=location.hash.slice(1),m=h.match(/^c(\d+)$/),i=m?m[1]-1:-1;
 const name=CHAPTERS[i]?'home':PAGES[h]?h:'home';
 CHAPTERS[i]?chapter(i):PAGES[name]();
 document.title=(CHAPTERS[i]?CHAPTERS[i].n+'篇｜':'')+'孫子兵法 領導教戰守則';
 $$('.bar a').forEach(a=>a.dataset.n===name?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'));
 if(first!==true)top_()}
$('#skip').onclick=e=>{e.preventDefault();main.focus()};
addEventListener('hashchange',route);route(true);
