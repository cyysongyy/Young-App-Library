/* 心情小島 Feelings Island. Plain JavaScript, no network calls.
   Settings are kept in localStorage; feelings and answers only in sessionStorage. */
(function () {
  'use strict';
  const D = window.DATA, U = D.UI, ZY = window.ZHUYIN || { d: {}, o: {} };
  const $ = s => document.querySelector(s);
  const load = (st, k, d) => { try { return Object.assign({}, d, JSON.parse(st.getItem(k) || '{}')); } catch (e) { return Object.assign({}, d); } };
  const save = (st, k, v) => { try { st.setItem(k, JSON.stringify(v)); } catch (e) { /* private mode: keep going */ } };
  const local = safeStore('localStorage'), sess = safeStore('sessionStorage');
  function safeStore(n) { try { return window[n]; } catch (e) { return { getItem: () => null, setItem() {} }; } }

  const reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const moreC = window.matchMedia && matchMedia('(prefers-contrast: more)').matches;
  let set = load(local, 'fi_set', { lang: 'zh', band: 0, size: 1, calm: reduce, contrast: moreC, auto: false, slow: false });
  const FRESH = { log: [], card: {}, day: {} };
  let S = load(sess, 'fi_now', JSON.parse(JSON.stringify(FRESH)));
  let V = {};                       // state of the open page; reset on every navigation
  const keep = () => { save(local, 'fi_set', set); save(sess, 'fi_now', S); };

  /* ---------- words ---------- */
  const isEn = () => set.lang === 'en';
  const tx = p => p[isEn() ? 1 : 0];
  const HAN = /[㐀-鿿]/;
  const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  function zhuyin(str) {
    const over = ZY.o[str] || {}, cs = Array.from(str);
    let out = '';
    for (let i = 0; i < cs.length; i++) {
      const c = cs[i];
      let cell;
      if (HAN.test(c) && (over[i] || ZY.d[c])) {
        const r = over[i] || ZY.d[c], tone = (r.match(/[ˊˇˋ˙]/) || [''])[0], body = r.replace(/[ˊˇˋ˙]/g, '');
        cell = `<span class="zc">${c}<span class="zb">${tone === '˙' ? '<i>˙</i>' : ''}${Array.from(body).map(x => `<i>${x}</i>`).join('')}</span>${tone && tone !== '˙' ? `<span class="zt">${tone}</span>` : ''}</span>`;
      } else cell = esc(c);
      // keep closing punctuation on the same line as the character before it
      let tail = '';
      while (i + 1 < cs.length && /[，。！？：；、」）]/.test(cs[i + 1])) tail += cs[++i];
      out += tail ? `<span class="nb">${cell}${tail}</span>` : cell;
    }
    return out;
  }
  function t(p) {
    if (isEn()) return `<span lang="en">${esc(p[1])}</span>`;
    if (set.lang === 'zy') return `<span class="sr">${esc(p[0])}</span><span class="zy" aria-hidden="true">${zhuyin(p[0])}</span>`;
    if (set.lang === 'both' && p[0] !== p[1]) return `${esc(p[0])} <span class="en" lang="en">${esc(p[1])}</span>`;
    return esc(p[0]);
  }
  // a readable element: "Read to me" walks through every [data-say] in order
  const P = (tag, p, cls, attr) => `<${tag}${cls ? ` class="${cls}"` : ''} ${attr || ''} data-say="${esc(tx(p))}">${t(p)}</${tag}>`;
  const H = p => P('h1', p, '', 'tabindex="-1"');
  const btn = (p, o) => `<${o.go !== undefined ? `a href="#/${o.go}"` : 'button type="button"'} class="btn ${o.cls || ''}" ${o.act ? `data-act="${o.act}"` : ''} ${o.arg !== undefined ? `data-arg="${esc(o.arg)}"` : ''} ${o.attr || ''}>${o.i ? `<span class="ic" aria-hidden="true">${o.i}</span>` : ''}<span data-say="${esc(tx(p))}">${t(p)}</span></${o.go !== undefined ? 'a' : 'button'}>`;
  const sayBtn = p => `<button type="button" class="say" data-act="say" data-arg="${esc(tx(p))}" aria-label="${esc(tx(U.read) + (isEn() ? ': ' : '：') + tx(p))}">${ICON.sound}</button>`;

  const ICON = {
    home: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 11l8-7 8 7v9h-5v-6H9v6H4z"/></svg>',
    sound: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 9v6h4l5 4V5L8 9z"/><path class="ln" d="M16 9q2 3 0 6M18.5 6.5q4 5.5 0 11"/></svg>',
    stop: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="6" y="6" width="12" height="12" rx="2"/></svg>',
    gear: '<svg viewBox="0 0 24 24" aria-hidden="true"><path class="ln" d="M4 7h9M18 7h2M4 17h2M11 17h9"/><circle class="ln" cx="15.5" cy="7" r="2.5"/><circle class="ln" cx="8.5" cy="17" r="2.5"/></svg>',
    back: '<svg viewBox="0 0 24 24" aria-hidden="true"><path class="ln" d="M14 5l-7 7 7 7"/></svg>'
  };
  // every feeling zone has a colour AND a shape AND a word
  const SHAPE = {
    tri: '<path d="M12 3L22 21H2z"/>', dia: '<path d="M12 1.5L22.5 12 12 22.5 1.5 12z"/>',
    drop: '<path d="M12 1.5Q21 12 19 17a7.5 7.5 0 0 1-14 0Q3 12 12 1.5z"/>', round: '<circle cx="12" cy="12" r="10"/>',
    mix: '<path d="M12 12V2a10 10 0 0 1 10 10z" class="m1"/><path d="M12 12h10a10 10 0 0 1-10 10z" class="m2"/><path d="M12 12v10A10 10 0 0 1 2 12z" class="m3"/><path d="M12 12H2A10 10 0 0 1 12 2z" class="m4"/>'
  };
  const shape = z => `<svg class="shape s-${z}" viewBox="0 0 24 24" aria-hidden="true">${SHAPE[D.ZONES[z].shape]}</svg>`;
  const face = (k, n) => `<span class="fc" aria-hidden="true">${SELFaces.svg(k, n || 64)}</span>`;
  const mixFace = n => `<span class="fc mixf" style="width:${n}px;height:${n}px" aria-hidden="true">?</span>`;
  const zoneFace = (z, n) => z === 'mix' ? mixFace(n) : face(D.FEELINGS.find(f => f.z === z).k, n);
  const img = (n, alt) => `<img src="img/${n}.webp" alt="${alt ? esc(tx(alt)) : ''}" loading="lazy">`;
  const feelOf = (z, i) => z === 'mix' ? null : D.FEELINGS.filter(f => f.z === z)[i || 0];
  const feelName = (z, i) => z === 'mix' ? D.ZONES.mix.n : feelOf(z, i).n;
  const band = () => set.band || 1;
  const shuffle = a => { a = a.slice(); for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const dots = (i, n) => `<div class="dots" role="img" aria-label="${i + 1} / ${n}">${Array.from({ length: n }, (_, k) => `<i class="${k < i ? 'past' : k === i ? 'on' : ''}"></i>`).join('')}</div>`;
  const announce = s => { const l = $('#live'); l.textContent = ''; setTimeout(() => { l.textContent = s; }, 60); };

  /* ---------- reading aloud ---------- */
  const synth = window.speechSynthesis;
  let reading = 0;
  const voiceFor = l => { const v = synth ? synth.getVoices() : []; return l === 'en' ? v.find(x => /^en/i.test(x.lang)) : v.find(x => /zh[-_](TW|Hant)/i.test(x.lang)) || v.find(x => /^(zh|cmn)/i.test(x.lang)); };
  if (synth) synth.getVoices();   // some browsers load voices only after the first ask
  function hush() { reading++; if (synth) synth.cancel(); document.querySelectorAll('.lit').forEach(e => e.classList.remove('lit')); syncRead(false); }
  function syncRead(on) { const b = $('#readbtn'); if (!b) return; b.setAttribute('aria-pressed', on); b.querySelector('.bi').innerHTML = on ? ICON.stop : ICON.sound; b.querySelector('.bl').innerHTML = t(on ? U.stop : U.read); b.setAttribute('aria-label', tx(on ? U.stop : U.read)); }
  function speak(list) {          // list of {text, el}
    hush();
    if (!synth || !window.SpeechSynthesisUtterance) { toast(U.noVoice); return; }
    const l = isEn() ? 'en' : 'zh', v = voiceFor(l);
    if (synth.getVoices().length && !v) { toast(U.noVoice); return; }
    const me = ++reading;
    let i = 0;
    const step = () => {
      if (me !== reading) return;
      document.querySelectorAll('.lit').forEach(e => e.classList.remove('lit'));
      if (i >= list.length) { syncRead(false); return; }
      const it = list[i++], u = new SpeechSynthesisUtterance(it.text);
      u.lang = l === 'en' ? 'en-US' : 'zh-TW'; if (v) u.voice = v; u.rate = set.slow ? .7 : .9;
      u.onend = step; u.onerror = () => { if (me === reading) step(); };
      if (it.el) { it.el.classList.add('lit'); it.el.scrollIntoView({ block: 'nearest' }); }
      synth.speak(u);
    };
    syncRead(true); step();
  }
  const readPage = () => speak([...document.querySelectorAll('#main [data-say]')].filter(e => e.offsetParent).map(e => ({ text: e.dataset.say, el: e })));
  let toastT;
  function toast(p) { let e = $('#toast'); if (!e) { e = document.createElement('div'); e.id = 'toast'; e.className = 'toast'; document.body.appendChild(e); } e.innerHTML = t(p); e.classList.add('on'); announce(tx(p)); clearTimeout(toastT); toastT = setTimeout(() => e.classList.remove('on'), 4500); }

  /* ---------- pages ---------- */
  const seg = (name, opts, cur) => `<div class="seg" role="group" aria-label="${esc(name)}">${opts.map(o => `<button type="button" data-act="set" data-arg="${o[0]}" aria-pressed="${String(o[1]) === String(cur)}">${o[2]}</button>`).join('')}</div>`;
  const langSeg = () => seg('文字 Words', [['lang:zh', 'zh', '中文'], ['lang:zy', 'zy', '中文<small>ㄅㄆㄇ</small>'], ['lang:both', 'both', '中文 + English'], ['lang:en', 'en', '<span lang="en">English</span>']], set.lang);
  const bandCards = () => `<div class="bands" role="group" aria-label="${esc(tx(U.reading))}">${[1, 2, 3].map(n => `<button type="button" class="band" data-act="set" data-arg="band:${n}" aria-pressed="${set.band === n}"><span class="faces">${D.FEELINGS.filter(f => f.b <= n).slice(0, 4 * n).map(f => face(f.k, n === 1 ? 44 : n === 2 ? 30 : 24)).join('')}</span>${P('b', U['band' + n])}${P('span', U['band' + n + 'd'])}${P('small', U[['g12', 'g34', 'g56'][n - 1]])}</button>`).join('')}</div>`;

  const PLACES = {
    calm: ['calm', U.mCalm, U.mCalmD, 'afternoon_05_wakeup'], story: ['story', U.mStory, U.mStoryD, 'cool_04_solution'],
    kind: ['kind', U.mKind, U.mKindD, 'cool_05_talk'], sig: ['sig', U.mSig, U.mSigD, 'sig2'],
    day: ['day', U.mDay, U.mDayD, 'home_01_pack'], thermo: ['thermo', U.mThermo, U.mThermoD, 'svg'],
    talk: ['talk', U.mTalk, U.mTalkD, 'home_04_smile'], math: ['math', U.mMath, U.mMathD, 'notebook_04_helper']
  };
  const ORDER = { 1: ['calm', 'day', 'story', 'sig', 'kind', 'talk', 'thermo'], 2: ['calm', 'story', 'kind', 'thermo', 'sig', 'talk', 'day'], 3: ['calm', 'story', 'kind', 'thermo', 'math', 'talk', 'sig', 'day'] };
  const thermoSvg = '<svg class="thermo-ic" viewBox="0 0 120 120" aria-hidden="true"><rect x="47" y="8" width="26" height="78" rx="13" fill="#fff" stroke="currentColor" stroke-width="5"/><circle cx="60" cy="92" r="21" fill="#E98A84" stroke="currentColor" stroke-width="5"/><rect x="54" y="42" width="12" height="46" fill="#E98A84"/><path d="M80 26h14M80 44h20M80 62h14" stroke="currentColor" stroke-width="5" stroke-linecap="round"/></svg>';

  const PAGES = {
    welcome() {
      return `<div class="hello">${P('h1', U.welcome, '', 'tabindex="-1"')}
        ${P('h2', U.pickLang, 'q')}${langSeg()}
        ${P('h2', U.pickBand, 'q')}${P('p', U.bandNote, 'soft')}${bandCards()}</div>`;
    },
    home() {
      const last = S.log[S.log.length - 1];
      return `<section class="hero"><div class="in">${P('h1', U.how, '', 'tabindex="-1"')}${P('p', U.howSub, 'sub')}
        <div class="zones">${['red', 'yellow', 'blue', 'green', 'mix'].map(z => `<a class="zone z-${z}" href="#/check/${z}">${zoneFace(z, 76)}<span class="zn">${shape(z)}${P('b', z === 'mix' ? D.ZONES.mix.n : D.ZONES[z].f)}</span></a>`).join('')}</div>
        ${last ? `<p class="last">${t(U.before)} <span class="chip z-${last.z}">${shape(last.z)}${t(feelName(last.z, last.i))}</span></p>` : ''}</div>
        <svg class="wave" viewBox="0 0 1200 60" preserveAspectRatio="none" aria-hidden="true"><path d="M0 34Q150 4 300 30T600 30T900 30T1200 26V61H0z"/></svg></section>
        <div class="in"><a class="words" href="#/words"><span class="ic" aria-hidden="true">💬</span><span>${P('b', U.mWords)}${P('span', U.mWordsD)}</span></a>
        ${P('h2', U.explore)}
        <div class="places">${ORDER[band()].map((k, n) => { const p = PLACES[k]; return `<a class="place p${n}" href="#/${p[0]}"><span class="pic" aria-hidden="true">${p[3] === 'svg' ? thermoSvg : img(p[3])}</span><span class="tx">${P('b', p[1])}${P('span', p[2])}</span></a>`; }).join('')}</div></div>`;
    },
    check(z, i, lv) {
      if (!D.ZONES[z]) return PAGES.home();
      const Z = D.ZONES[z], list = z === 'mix' ? [] : D.FEELINGS.filter(f => f.z === z && f.b <= band());
      if (z !== 'mix' && i === undefined) {
        if (list.length === 1) i = '0';
        else return wrap(`${H(U.which)}<div class="feels">${list.map((f, n) => `<a class="feel z-${z}" href="#/check/${z}/${n}">${face(f.k, 88)}${P('b', f.n)}${P('span', f.d)}</a>`).join('')}</div>`);
      }
      i = +(i || 0);
      if (z !== 'mix' && !feelOf(z, i)) return PAGES.home();
      if (lv === undefined && z !== 'mix') {
        const f = feelOf(z, i);
        return wrap(`${H(U.strong)}<p class="now"><span class="chip z-${z}">${shape(z)}${P('span', f.n)}</span></p><div class="levels">${D.LEVELS.map((l, n) => `<button type="button" class="level z-${z}" data-act="level" data-arg="${z}/${i}/${n}"><span class="lvf">${face(f.k, 52 + n * 26)}</span><span class="bars" aria-hidden="true">${[0, 1, 2].map(k => `<i class="${k <= n ? 'on' : ''}"></i>`).join('')}</span>${P('b', l)}</button>`).join('')}</div>`);
      }
      lv = +(lv || 0);
      const n = S.log.length, prev = n > 1 ? S.log[n - 2] : null, strong = z !== 'green' && z !== 'mix' && lv === 2;
      return wrap(`<div class="res z-${z}">${z === 'mix' ? mixFace(96) : face(feelOf(z, i).k, 104)}<div>${P('p', U.youFeel, 'soft')}${H(z === 'mix' ? Z.n : feelOf(z, i).n)}${P('p', Z.msg)}</div></div>
        ${prev ? `<div class="chg"><span>${t(U.before)} <span class="chip z-${prev.z}">${shape(prev.z)}${t(feelName(prev.z, prev.i))}</span></span><span aria-hidden="true">→</span><span>${t(U.now)} <span class="chip z-${z}">${shape(z)}${t(feelName(z, i))}</span></span>${P('p', U.change, 'soft')}</div>` : ''}
        ${strong ? `<div class="tell">${P('p', U.bigFeel)}${P('p', U.noSend, 'soft')}<div class="row">${btn(U.makeCard, { act: 'cardfrom', arg: z + '/' + i, cls: 'main', i: '💬' })}${btn(U.helpT, { go: 'help', i: '🛟' })}</div></div>` : ''}
        ${P('h2', U.tryThis)}<div class="tools">${Z.tools.map(toolCard).join('')}</div>
        ${strong ? '' : `<div class="row">${btn(U.makeCard, { act: 'cardfrom', arg: z + '/' + i, i: '💬' })}</div>`}`);
    },
    words(show) {
      const c = S.card;
      if (show === 'card') {
        const f = c.f && c.f !== 'mix' ? D.FEELINGS.find(x => x.k === c.f) : null;
        const rows = [];
        if (c.f) rows.push([U.pickFeel, f ? f.n : D.ZONES.mix.n, f ? face(f.k, 110) : mixFace(100)]);
        if (c.r != null) rows.push([U.pickWhy, D.REASONS[c.r][1], `<span class="em">${D.REASONS[c.r][0]}</span>`]);
        if (c.n != null) rows.push([U.pickNeed, D.NEEDS[c.n][1], `<span class="em">${D.NEEDS[c.n][0]}</span>`]);
        if (!rows.length) return PAGES.words();
        return wrap(`<h1 class="sr" tabindex="-1">${esc(tx(U.myCard))}</h1><div class="mycard">${rows.map(r => `<div class="mr"><span aria-hidden="true">${r[2]}</span><p>${P('span', r[0], 'soft')} ${P('b', r[1])}</p></div>`).join('')}</div>
          <div class="row">${btn(U.sayIt, { act: 'saycard', cls: 'big main', i: '🔊' })}${btn(U.change2, { go: 'words' })}</div>`);
      }
      const pick = (kind, items) => `<div class="picks">${items.map(o => `<button type="button" class="pick ${o.cls || ''}" data-act="card" data-arg="${kind}:${o.v}" aria-pressed="${String(c[kind]) === String(o.v)}">${o.pic}${P('b', o.p)}</button>`).join('')}</div>`;
      const fs = D.FEELINGS.filter(f => f.b <= band()).map(f => ({ v: f.k, p: f.n, pic: face(f.k, 56), cls: 'z-' + f.z })).concat([{ v: 'mix', p: D.ZONES.mix.n, pic: mixFace(52), cls: 'z-mix' }]);
      const em = a => a.map((o, n) => ({ v: n, p: o[1], pic: `<span class="em" aria-hidden="true">${o[0]}</span>` }));
      return wrap(`${H(U.mWords)}${P('p', U.mWordsD, 'soft')}
        ${P('h2', U.pickFeel)}${pick('f', fs)}
        ${P('h2', U.pickWhy)}${P('p', U.skip, 'soft')}${pick('r', em(D.REASONS))}
        ${P('h2', U.pickNeed)}${pick('n', em(D.NEEDS))}
        <div class="row stick">${btn(U.showCard, { go: 'words/card', cls: 'big main', i: '💬' })}</div>`);
    },
    calm(k) {
      if (!k) return wrap(`${H(U.mCalm)}${P('p', U.mCalmD, 'soft')}<div class="tools">${Object.keys(D.TOOLS).map(toolCard).join('')}</div>`, 'afternoon_05_wakeup');
      const T = D.TOOLS[k];
      if (!T) return PAGES.calm();
      let body;
      if (k === 'breath') body = `<div class="breath ${V.ph || ''}"><div class="ring"></div><div class="orb"><b id="bword" aria-hidden="true">${V.ph ? '' : '🌬️'}</b><span id="bnum" aria-hidden="true"></span></div></div>${V.fin ? P('p', U.breathDone, 'mid') : P('p', U.breathTip, 'mid soft')}<div class="row c">${btn(V.ph ? U.stop : U.breathGo, { act: 'breath', cls: 'big main', attr: 'data-focus' })}</div>`;
      else if (k === 'bubbles') { V.b = V.b || []; body = V.b.length >= 8 ? P('p', U.popDone, 'mid big2', 'tabindex="-1" data-focus') + again() : `${P('p', U.popTip, 'mid soft')}<div class="bubbles">${Array.from({ length: 8 }, (_, n) => V.b.includes(n) ? '<span class="gone" aria-hidden="true"></span>' : `<button type="button" class="bub b${n}" data-act="pop" data-arg="${n}" aria-label="${esc(tx(U.bubble))} ${n + 1}"></button>`).join('')}</div>`; }
      else if (k === 'stars') { V.b = V.b || []; body = V.b.length >= 3 ? `<p class="mid stars-done" aria-hidden="true">⭐⭐⭐</p>${P('p', U.starDone, 'mid big2', 'tabindex="-1" data-focus')}${again()}` : `${P('p', U.starTip, 'mid soft')}<div class="sky">${[0, 1, 2].map(n => `<button type="button" class="star ${V.b.includes(n) ? 'on' : ''}" data-act="pop" data-arg="${n}" aria-pressed="${V.b.includes(n)}" aria-label="${esc(tx(U.star))} ${n + 1}">${V.b.includes(n) ? '⭐' : '☆'}</button>`).join('')}</div>`; }
      else body = `<ol class="steps">${T.s.map((s, n) => `<li><span class="no" aria-hidden="true">${n + 1}</span>${P('span', s)}</li>`).join('')}</ol>`;
      return wrap(`<p class="toolic" aria-hidden="true">${T.i}</p>${H(T.n)}${P('p', T.d, 'soft')}${body}
        <div class="row c end">${btn(U.howNow, { go: '' })}${btn(U.allTools, { go: 'calm' })}</div>`, null, 'mid');
    },
    story() { return playScenes(D.STORIES.filter(s => s.b === band()), U.mStory, true); },
    kind() { return playScenes(D.WORDS.filter(s => s.b === band()), U.mKind, false); },
    sig(m) {
      if (m === 'learn') return wrap(`${H(U.learn)}<div class="sigs">${D.SIGNALS.map((s, n) => `<article class="sig"><div class="sp">${img(s.img, s.n)}</div><div>${`<h2><span class="no" aria-hidden="true">${n + 1}</span>${P('span', s.n)}</h2>`}${P('p', s.m)}${P('p', s.u, 'soft')}<p class="alt">${P('b', U.ways)}<br>${P('span', s.a)}</p></div></article>`).join('')}</div><div class="row">${btn(U.quiz, { go: 'sig/quiz', cls: 'main' })}</div>`);
      if (m === 'quiz') {
        if (!V.q) V = { q: shuffle(D.SCENES).slice(0, 5), i: 0, wrong: [] };
        if (V.i >= V.q.length) return finish('sig');
        const c = V.q[V.i];
        return wrap(`${dots(V.i, V.q.length)}<div class="scene"><span class="em" aria-hidden="true">${c.i}</span>${P('p', c.s, 'st')}${sayBtn(c.s)}</div>${H(U.whichSig)}
          ${V.ok ? `<div class="fb ok" tabindex="-1" data-focus><div class="sp">${img(D.SIGNALS[c.a].img)}</div><div>${P('p', U.right, 'big2')}${P('b', D.SIGNALS[c.a].n)}${P('p', D.SIGNALS[c.a].m)}${P('p', U.together, 'soft')}</div></div><div class="row">${btn(U.next, { act: 'next', cls: 'big main' })}</div>`
          : `${V.wrong.length ? P('p', U.notYet, 'fb', 'tabindex="-1" data-focus') : ''}<div class="sgrid">${D.SIGNALS.map((s, n) => `<button type="button" class="sbtn" data-act="signal" data-arg="${n}" ${V.wrong.includes(n) ? 'disabled' : ''}>${img(s.img)}${P('b', s.n)}</button>`).join('')}</div>`}`);
      }
      if (m === 'says') {
        const c = V.c != null ? D.SIGNALS[V.c] : null;
        return wrap(`${H(U.says)}${P('p', U.saysRule)}${P('p', U.saysSlow, 'soft')}
          <div class="stage ${c ? (V.trap ? 'trap' : 'go') : ''}" tabindex="-1" data-focus>${c ? `${P('p', V.trap ? U.freeze : U.doIt, 'big2')}<div class="sp">${img(c.img)}</div>${P('b', c.n, 'big2')}${V.trap ? '' : P('p', c.m)}` : '<p class="em" aria-hidden="true">☀️</p>'}</div>
          <div class="row c">${btn(U.draw, { act: 'says', cls: 'big main' })}</div>`);
      }
      return wrap(`${H(U.mSig)}${P('p', U.mSigD, 'soft')}<div class="tools">${[['learn', '🖐️', U.learn], ['quiz', '🎯', U.quiz], ['says', '☀️', U.says]].map(x => `<a class="tool" href="#/sig/${x[0]}"><span class="ic" aria-hidden="true">${x[1]}</span><span>${P('b', x[2])}</span></a>`).join('')}</div>
        <div class="sgrid look">${D.SIGNALS.map(s => `<figure>${img(s.img)}<figcaption>${P('b', s.n)}</figcaption></figure>`).join('')}</div>`);
    },
    day(i) {
      i = Math.min(4, Math.max(0, +(i || 0)));
      const R = D.ROUTINES[i], full = R.t.every(x => S.day[x[0]]);
      return wrap(`${H(U.mDay)}<nav class="tabs" aria-label="${esc(tx(U.mDay))}">${D.ROUTINES.map((r, n) => `<a href="#/day/${n}" ${n === i ? 'aria-current="page"' : ''}><span aria-hidden="true">${r.i}</span> ${t(r.n)}</a>`).join('')}</nav>
        ${full ? P('p', U.allDone, 'fb ok', 'tabindex="-1" data-focus') : ''}
        <div class="jobs">${R.t.map(x => `<div class="job ${S.day[x[0]] ? 'on' : ''}"><div class="jp">${img(x[0])}</div>${P('h2', x[1])}<p class="js">${P('span', x[2])}${sayBtn(x[2])}</p><button type="button" class="btn" data-act="job" data-arg="${x[0]}" aria-pressed="${!!S.day[x[0]]}" aria-label="${esc(tx(U.didIt) + ' ' + tx(x[1]))}"><span class="tick" aria-hidden="true">${S.day[x[0]] ? '✓' : ''}</span>${t(U.didIt)}</button></div>`).join('')}</div>`);
    },
    thermo(m) {
      if (m === 'day') {
        V.a = V.a || [];
        const i = V.a.length;
        if (i >= 5) {
          return wrap(`${H(U.tRes)}<div class="chart">${D.DAY.map((d, n) => { const a = V.a[n], nm = a.z === 'mix' ? D.ZONES.mix.n : D.ZONES[a.z].f; return `<div class="col"><div class="cb"><div class="cf z-${a.z}" style="height:${34 + a.l * 33}%"></div></div>${zoneFace(a.z, 44)}<b data-say="${esc(tx(d.n) + (isEn() ? ': ' : '：') + tx(nm) + (isEn() ? ', ' : '，') + tx(D.LEVELS[a.l]))}">${t(d.n)}</b><span>${t(nm)}</span><small>${t(D.LEVELS[a.l])}</small></div>`; }).join('')}</div>${P('p', U.tResD)}
            <div class="row">${btn(U.again, { act: 'reset' })}${btn(U.mCalm, { go: 'calm', cls: 'main' })}</div>`);
        }
        const d = D.DAY[i];
        return wrap(`${dots(i, 5)}<div class="scene"><span class="em" aria-hidden="true">${d.i}</span><div>${P('b', d.n)}${P('p', d.s, 'st')}</div>${sayBtn(d.s)}</div>
          ${V.z ? `${H(U.strong)}<div class="levels">${D.LEVELS.map((l, n) => `<button type="button" class="level z-${V.z}" data-act="tlevel" data-arg="${n}"><span class="lvf">${zoneFace(V.z, 48 + n * 22)}</span><span class="bars" aria-hidden="true">${[0, 1, 2].map(k => `<i class="${k <= n ? 'on' : ''}"></i>`).join('')}</span>${P('b', l)}</button>`).join('')}</div>` : `${H(U.tDayQ)}${zonePick('tzone')}`}`);
      }
      if (m === 'strong') {
        if (!V.q) V = { q: D.STRENGTH, i: 0 };
        if (V.i >= V.q.length) return wrap(`${H(U.finish)}${P('p', U.tStrD2)}${again()}`, 'home_05_proud');
        const c = V.q[V.i];
        return wrap(`${dots(V.i, V.q.length)}<div class="scene"><span class="em" aria-hidden="true">${c.i}</span>${P('p', c.s, 'st')}${sayBtn(c.s)}</div>${H(U.strong)}
          <div class="levels">${D.LEVELS.map((l, n) => `<button type="button" class="level plain" data-act="pickl" data-arg="${n}" aria-pressed="${V.l === n}"><span class="bars" aria-hidden="true">${[0, 1, 2].map(k => `<i class="${k <= n ? 'on' : ''}"></i>`).join('')}</span>${P('b', l)}</button>`).join('')}</div>
          ${V.l != null ? `${P('p', c.f[V.l], 'fb ok', 'tabindex="-1" data-focus')}<div class="row">${btn(U.next, { act: 'next', cls: 'big main' })}</div>` : ''}`);
      }
      return wrap(`${H(U.mThermo)}${P('p', U.mThermoD, 'soft')}<div class="tools">${[['day', '🗓️', U.tDay, U.tDayD], ['strong', '🌡️', U.tStr, U.tStrD]].map(x => `<a class="tool" href="#/thermo/${x[0]}"><span class="ic" aria-hidden="true">${x[1]}</span><span>${P('b', x[2])}${P('span', x[3])}</span></a>`).join('')}</div>`);
    },
    talk() {
      if (!V.q) V = { q: shuffle(D.TALK), i: 0 };
      const c = V.q[V.i % V.q.length];
      return wrap(`${H(U.mTalk)}<div class="tcard" tabindex="-1" data-focus>${P('p', c)}${sayBtn(c)}</div>${P('p', U.pass, 'soft mid')}<div class="row c">${btn(U.newCard, { act: 'nextcard', cls: 'big main', i: '🃏' })}</div>`, null, 'mid');
    },
    math(u) {
      const M = D.MATH[u];
      if (!M) return wrap(`${H(U.mMath)}${P('p', U.mMathD, 'soft')}<div class="tools">${D.MATH.map((m, n) => `<a class="tool" href="#/math/${n}"><span class="ic" aria-hidden="true">${m.i}</span><span>${P('b', m.n)}${P('span', m.t)}</span></a>`).join('')}</div>`, 'notebook_04_helper');
      if (V.i == null) V = { i: 0, wrong: [] };
      if (V.i >= M.q.length) return finish('math');
      const c = M.q[V.i], opt = o => Array.isArray(o) ? o : [o, o];
      if (!V.ord || V.ordi !== V.i) { V.ord = shuffle(c.o.map((_, n) => n)); V.ordi = V.i; }
      return wrap(`${dots(V.i, M.q.length)}${P('p', M.n, 'soft')}<div class="scene"><span class="em" aria-hidden="true">${M.i}</span>${P('p', M.p, 'st')}${sayBtn(M.p)}</div>${H(c.q)}
        ${choices(V.ord.map(n => ({ n, p: opt(c.o[n]) })), 'math')}
        ${V.ok ? `<div class="fb ok" tabindex="-1" data-focus>${P('p', U.right, 'big2')}${P('p', c.w)}</div><div class="row">${btn(U.next, { act: 'next', cls: 'big main' })}</div>` : V.wrong.length ? P('p', U.notYet, 'fb', 'tabindex="-1" data-focus') : ''}`);
    },
    settings() {
      const sw = (k, a, b) => `<button type="button" class="switch" role="switch" aria-checked="${!!set[k]}" data-act="toggle" data-arg="${k}"><span>${P('b', a)}${P('span', b)}</span><i aria-hidden="true"></i></button>`;
      return wrap(`${H(U.settings)}${P('h2', U.language)}${langSeg()}
        ${P('h2', U.textSize)}${seg(tx(U.textSize), [1, 2, 3].map(n => ['size:' + n, n, `<span style="font-size:${.9 + n * .2}em">${t(U['sizes' + n])}</span>`]), set.size)}
        ${P('h2', U.comfort)}<div class="switches">${sw('auto', U.auto, U.autoD)}${sw('slow', U.slow, U.slowD)}${sw('calm', U.calmMode, U.calmModeD)}${sw('contrast', U.contrast, U.contrastD)}</div>
        ${P('h2', U.reading)}${P('p', U.bandNote2, 'soft')}${bandCards()}
        <div class="nextkid"><div>${P('b', U.nextKid)}${P('p', U.nextKidD, 'soft')}</div>${btn(U.nextKid, { act: 'nextkid', i: '🔄' })}</div>`);
    },
    help() {
      return wrap(`${H(U.helpT)}<div class="tell">${P('p', U.help1, 'big2')}</div><ul class="plain">${P('li', U.help2)}${P('li', U.help3)}</ul>
        <div class="row">${btn(U.makeCard, { go: 'words', cls: 'main', i: '💬' })}</div>${P('h2', U.help4)}
        <div class="calls">${[['113', U.h113], ['1925', U.h1925], ['110', U.h110]].map(x => `<a class="call" href="tel:${x[0]}"><b>${x[0]}</b>${P('span', x[1])}</a>`).join('')}</div>`);
    },
    adults() {
      const base = 'https://cyysongyy.github.io/', g = ['一', '二', '三', '四', '五', '六'];
      const ex = (u, p) => `<li><a href="${u}" target="_blank" rel="noopener">${t(p)}</a></li>`;
      return wrap(`${H(U.adults)}<ul class="plain">${[U.a1, U.a2, U.a3, U.a4].map(p => P('li', p)).join('')}</ul>
        ${P('h2', U.aClass)}<ul class="links">${g.map((n, i) => `<li><a href="${base}CGPS-SEL-CHECK-IN-SYSTEM/?c=${i + 1}%E7%94%B2" target="_blank" rel="noopener">${isEn() ? 'Class ' + (i + 1) + 'A' : n + '甲'}</a></li>`).join('')}</ul>
        ${P('h2', U.aTools)}<ul class="links">${ex(base + 'SEL-SYSTEM/', U.aPulse)}${ex(base + 'sel-archive/', U.aArch)}${ex('https://htmlpreview.github.io/?https://github.com/cyysongyy/sel-classroom-toolkit/blob/add-sel-journey/sel-journey/index.html', U.aJour)}${ex('https://script.google.com/macros/s/AKfycbx2-bCNyRkQ6rEGhlSCWqm_SESoLGEriJeNBpm_hIoVo7En5865L_4_YQhAcIszIxcY/exec', U.aNav)}${ex(base + 'Young-App-Library/', U.aLib)}</ul>${P('p', U.aSrc, 'soft')}`);
    }
  };
  function wrap(html, pic, cls) { return `<div class="in page ${cls === 'mid' ? 'narrow' : ''}">${pic ? `<div class="deco" aria-hidden="true">${img(pic)}</div>` : ''}${html}</div>`; }
  const toolCard = k => { const T = D.TOOLS[k]; return `<a class="tool" href="#/calm/${k}"><span class="ic" aria-hidden="true">${T.i}</span><span>${P('b', T.n)}${P('span', T.d)}</span></a>`; };
  const again = () => `<div class="row c">${btn(U.again, { act: 'reset', cls: 'main' })}${btn(U.home, { go: '' })}</div>`;
  const zonePick = act => `<div class="zones small">${['red', 'yellow', 'blue', 'green', 'mix'].map(z => `<button type="button" class="zone z-${z}" data-act="${act}" data-arg="${z}">${zoneFace(z, 60)}<span class="zn">${shape(z)}${P('b', z === 'mix' ? D.ZONES.mix.n : D.ZONES[z].f)}</span></button>`).join('')}</div>`;
  const choices = (list, act) => `<div class="choices">${list.map(o => { const bad = V.wrong.includes(o.n), good = V.ok && o.n === 0; return `<div class="ch"><button type="button" class="choice ${bad ? 'bad' : ''} ${good ? 'good' : ''}" data-act="${act}" data-arg="${o.n}" ${bad || V.ok ? 'disabled' : ''}><span class="mk" aria-hidden="true">${good ? '✓' : bad ? '↺' : ''}</span>${P('span', o.p)}</button>${sayBtn(o.p)}</div>`; }).join('')}</div>`;
  const finish = () => wrap(`${H(U.finish)}${P('p', U.finishD)}${again()}`, 'home_05_proud');

  // stories and kind words share one flow; the helpful choice is index 0 in the data
  function playScenes(pool, title, feel) {
    if (!V.q) V = { q: shuffle(pool).slice(0, 4), i: 0, step: feel ? 'feel' : 'do', wrong: [] };
    if (V.i >= V.q.length) return finish();
    const c = V.q[V.i];
    if (V.ordi !== V.i) { V.ord = shuffle([0, 1, 2]); V.ordi = V.i; }
    const head = `${dots(V.i, V.q.length)}${P('p', title, 'soft')}<div class="scene"><span class="em" aria-hidden="true">${c.i}</span>${P('p', c.s, 'st')}${sayBtn(c.s)}</div>`;
    if (V.step === 'feel') return wrap(`${head}${H(U.feelQ)}${zonePick('sfeel')}`);
    let echo = '';
    if (feel && !V.ok && !V.wrong.length) echo = `<div class="echo" tabindex="-1" data-focus>${V.f === c.c ? `${shape(V.f)}${P('span', U.feelSame)}` : `${P('span', U.feelOther)} <span class="chip z-${c.c}">${shape(c.c)}${P('span', D.ZONES[c.c].f)}</span>`}</div>`;
    return wrap(`${head}${echo}${H(feel ? U.doQ : U.sayQ)}
      ${c.w && !feel ? `<p class="silly">${P('span', U.silly, 'soft')} ${P('b', c.w)}</p>` : ''}
      ${choices(V.ord.map(n => ({ n, p: c.o[n] })), 'choose')}
      ${V.ok ? `<div class="fb ok" tabindex="-1" data-focus>${P('p', U.good, 'big2')}${P('p', feel ? (c.w || D.WHY[c.c]) : (c.y || D.WORDS_WHY))}</div><div class="row">${btn(U.next, { act: 'next', cls: 'big main' })}</div>`
      : V.wrong.length ? `<div class="fb" tabindex="-1" data-focus>${P('p', U.think, 'big2')}${P('p', U.thinkD)}</div>` : ''}`);
  }

  /* ---------- actions ---------- */
  const go = h => { location.hash = '#/' + h; };
  const ACT = {
    set(a) { const [k, v] = a.split(':'), first = !set.band; set[k] = k === 'lang' ? v : +v; keep(); look(); if (k === 'band' && first) route(); else render(`[data-arg="${a}"]`); },
    toggle(a) { set[a] = !set[a]; keep(); look(); render(`[data-arg="${a}"]`); },
    level(a) { const [z, i, l] = a.split('/'); S.log.push({ z, i: +i, l: +l }); S.log = S.log.slice(-20); keep(); go('check/' + a); },
    card(a) { const [k, v] = a.split(':'), n = k === 'f' ? v : +v; S.card[k] = S.card[k] === n ? undefined : n; keep(); render(`[data-arg="${a}"]`); },
    cardfrom(a) { const [z, i] = a.split('/'); S.card = { f: z === 'mix' ? 'mix' : feelOf(z, +i).k }; keep(); go('words'); },
    saycard() {
      const c = S.card, out = [], f = c.f && (c.f === 'mix' ? D.ZONES.mix.n : D.FEELINGS.find(x => x.k === c.f).n);
      if (f) out.push([U.pickFeel, f]); if (c.r != null) out.push([U.pickWhy, D.REASONS[c.r][1]]); if (c.n != null) out.push([U.pickNeed, D.NEEDS[c.n][1]]);
      speak([{ text: out.map(o => tx(o[0]) + (isEn() ? ' ' : '') + tx(o[1])).join(isEn() ? '. ' : '。') }]);
    },
    say(a) { speak([{ text: a }]); },
    read() { if ($('#readbtn').getAttribute('aria-pressed') === 'true') hush(); else readPage(); },
    pop(a) { if (!V.b.includes(+a)) V.b.push(+a); render('[data-focus]', '.bub,.star:not(.on)'); },
    reset() { V = {}; render('h1'); window.scrollTo(0, 0); },
    sfeel(a) { V.f = a; V.step = 'do'; render('[data-focus]'); },
    choose(a) { if (+a === 0) V.ok = true; else V.wrong.push(+a); render('[data-focus]'); },
    math(a) { if (+a === 0) V.ok = true; else V.wrong.push(+a); render('[data-focus]'); },
    signal(a) { if (+a === V.q[V.i].a) V.ok = true; else V.wrong.push(+a); render('[data-focus]'); },
    next() { V.i++; V.ok = false; V.wrong = []; V.l = null; V.f = null; if (V.step) V.step = page() === 'story' ? 'feel' : 'do'; render('h1'); window.scrollTo(0, 0); },
    says() { let n; do { n = Math.floor(Math.random() * 5); } while (n === V.c); V.c = n; V.trap = Math.random() < .34; render('[data-focus]'); },
    nextcard() { V.i++; render('[data-focus]'); },
    job(a) { S.day[a] = !S.day[a]; keep(); render(S.day[a] && document.querySelectorAll('.job.on').length === 4 ? '[data-focus]' : `[data-arg="${a}"]`); },
    tzone(a) { V.z = a; render('h1'); },
    tlevel(a) { V.a.push({ z: V.z, l: +a }); V.z = null; render('h1'); },
    pickl(a) { V.l = +a; render('[data-focus]'); },
    breath() { if (V.ph) stopBreath(); else runBreath(); },
    nextkid() { S = JSON.parse(JSON.stringify(FRESH)); keep(); go(''); toast(U.cleared); }
  };

  let bt = null;
  function stopBreath() { clearTimeout(bt); bt = null; V.ph = ''; render('[data-focus]'); }
  function runBreath() {
    V.fin = false; V.ph = 'ready'; render('[data-focus]');
    let round = 0;
    const phase = inn => {
      const el = $('.breath'); if (!el) return;
      if (inn && round >= 5) { V.fin = true; stopBreath(); announce(tx(U.breathDone)); return; }
      if (inn) round++;
      el.className = 'breath ' + (inn ? 'in-b' : 'out-b');
      const p = inn ? U.breatheIn : U.breatheOut, n = inn ? 4 : 6;
      $('#bword').innerHTML = t(p); announce(tx(p));
      let k = 1;
      const tick = () => { const b = $('#bnum'); if (!b) return; if (k > n) { phase(!inn); return; } b.textContent = k++; bt = setTimeout(tick, 1000); };
      tick();
    };
    phase(true);
  }

  /* ---------- router ---------- */
  const parts = () => decodeURIComponent(location.hash.replace(/^#\/?/, '')).split('/').filter(Boolean);
  const page = () => (set.band ? parts()[0] || 'home' : 'welcome');
  function look() {
    const b = document.body, r = document.documentElement;
    r.lang = isEn() ? 'en' : 'zh-Hant'; r.dataset.size = set.size;
    b.className = `l-${set.lang} band${band()} ${set.calm ? 'calm' : ''} ${set.contrast ? 'contrast' : ''}`;
  }
  function render(focus, fallback) {
    const [, ...rest] = parts(), pg = page(), fn = Object.prototype.hasOwnProperty.call(PAGES, pg) ? PAGES[pg] : PAGES.home;
    if (synth && reading && $('#readbtn') && $('#readbtn').getAttribute('aria-pressed') === 'true') hush();
    $('#main').innerHTML = fn(...rest);
    const hb = (href, ic, p, id) => `<a class="hb" href="${href}" ${id || ''} aria-label="${esc(tx(p))}"><span class="bi">${ic}</span><span class="bl" aria-hidden="true">${t(p)}</span></a>`;
    const up = pg === 'home' ? '' : rest.length ? pg === 'check' ? '' : pg : '';
    $('#bar').innerHTML = `<div class="in">${pg === 'home' || pg === 'welcome' ? `<span class="brand"><svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="30" fill="#FFD166"/><path d="M8 40q24-24 48 0a26 26 0 0 1-48 0z" fill="#0F5C63"/><circle cx="32" cy="19" r="6" fill="#fff"/></svg>${t(U.app)}</span>` : hb('#/' + (up && pg !== 'day' ? up : ''), up && pg !== 'day' ? ICON.back : ICON.home, up && pg !== 'day' ? U.back : U.home)}
      <span class="sp1"></span>${synth ? `<button type="button" class="hb" id="readbtn" data-act="read" aria-pressed="false" aria-label="${esc(tx(U.read))}"><span class="bi">${ICON.sound}</span><span class="bl" aria-hidden="true">${t(U.read)}</span></button>` : ''}${pg === 'welcome' ? '' : hb('#/settings', ICON.gear, U.settings)}</div>`;
    $('#foot').innerHTML = pg === 'welcome' ? '' : `<div class="in"><a class="sos" href="#/help"><span aria-hidden="true">🛟</span> <span><b>${t(U.helpT)}</b><span class="soft">${t(U.helpD)}</span></span></a><a class="ad" href="#/adults">${t(U.adults)}</a></div>`;
    const h = $('#main h1'); document.title = (h && pg !== 'home' ? (h.querySelector('.sr') || h).textContent + '｜' : '') + '心情小島 Feelings Island';
    if (focus) { const e = $('#main ' + focus) || (fallback && $('#main ' + fallback)) || h; if (e) e.focus({ preventScroll: focus === 'h1' }); if (e && e.dataset.focus !== undefined) e.scrollIntoView({ block: 'nearest' }); }
  }
  function route() {
    hush(); clearTimeout(bt); bt = null; V = {};
    const p = parts(); // "not sure" has no strength step, so note it on arrival
    if (set.band && p[0] === 'check' && p[1] === 'mix' && !(S.log.length && S.log[S.log.length - 1].z === 'mix')) { S.log.push({ z: 'mix', i: 0, l: 0 }); keep(); }
    render('h1'); window.scrollTo(0, 0);
    if (set.auto && set.band) setTimeout(readPage, 350);
  }
  document.addEventListener('click', e => {
    const s = e.target.closest('#skipto'); if (s) { e.preventDefault(); $('#main').focus(); return; }
    const b = e.target.closest('[data-act]'); if (!b || b.disabled) return;
    const f = ACT[b.dataset.act]; if (f) f(b.dataset.arg);
  });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') hush(); });
  window.addEventListener('hashchange', route);
  window.addEventListener('pagehide', () => { if (synth) synth.cancel(); });
  look(); render();
})();
