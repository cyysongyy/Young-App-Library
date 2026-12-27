/* 心情小島 Feelings Island. Plain JavaScript, no network calls.
   Settings are kept in localStorage; feelings and answers only in sessionStorage. */
(function () {
  'use strict';
  const D = window.DATA, U = D.UI, W = D.W, T5 = D.THEMES, ZY = window.ZHUYIN || { d: {}, o: {} };
  const $ = s => document.querySelector(s);
  const load = (st, k, d) => { try { return Object.assign({}, d, JSON.parse(st.getItem(k) || '{}')); } catch (e) { return Object.assign({}, d); } };
  const save = (st, k, v) => { try { st.setItem(k, JSON.stringify(v)); } catch (e) { /* private mode: keep going */ } };
  const local = safeStore('localStorage'), sess = safeStore('sessionStorage');
  function safeStore(n) { try { return window[n]; } catch (e) { return { getItem: () => null, setItem() {} }; } }

  const reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const moreC = window.matchMedia && matchMedia('(prefers-contrast: more)').matches;
  let set = load(local, 'fi_set', { lang: 'zh', band: 0, size: 1, calm: reduce, contrast: moreC, auto: false, slow: false, theme: 'day', snd: true });
  const FRESH = { log: [], card: {}, day: {}, grow: {}, dm: {}, wings: [], cls: [[], []] };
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

  /* ---------- soft sounds ---------- */
  let ac = null;
  function chime(notes) {
    if (!set.snd || set.calm) return;
    try {
      ac = ac || new (window.AudioContext || window.webkitAudioContext)();
      notes.forEach((f, i) => { const o = ac.createOscillator(), v = ac.createGain(), at = ac.currentTime + i * .13; o.type = 'sine'; o.frequency.value = f; v.gain.setValueAtTime(0, at); v.gain.linearRampToValueAtTime(.12, at + .02); v.gain.exponentialRampToValueAtTime(.001, at + .45); o.connect(v).connect(ac.destination); o.start(at); o.stop(at + .5); });
    } catch (e) { /* no sound here: carry on */ }
  }

  /* ---------- pages ---------- */
  const seg = (name, opts, cur) => `<div class="seg" role="group" aria-label="${esc(name)}">${opts.map(o => `<button type="button" data-act="set" data-arg="${o[0]}" aria-pressed="${String(o[1]) === String(cur)}">${o[2]}</button>`).join('')}</div>`;
  const langSeg = () => seg('文字 Words', [['lang:zh', 'zh', '中文'], ['lang:zy', 'zy', '中文<small>ㄅㄆㄇ</small>'], ['lang:both', 'both', '中文 + English'], ['lang:en', 'en', '<span lang="en">English</span>']], set.lang);
  const bandCards = () => `<div class="bands" role="group" aria-label="${esc(tx(U.reading))}">${[1, 2, 3].map(n => `<button type="button" class="band" data-act="set" data-arg="band:${n}" aria-pressed="${set.band === n}"><span class="faces">${D.FEELINGS.filter(f => f.b <= n).slice(0, 4 * n).map(f => face(f.k, n === 1 ? 44 : n === 2 ? 30 : 24)).join('')}</span>${P('b', U['band' + n])}${P('span', U['band' + n + 'd'])}${P('small', U[['g12', 'g34', 'g56'][n - 1]])}</button>`).join('')}</div>`;

  /* ---------- the five islands ---------- */
  const KEYS = Object.keys(T5);
  const ACTS = {
    self: [['', '🌈', W.iFeel, W.iFeelD], ['thermo', '🌡️', U.tStr, U.tStrD], ['day/chart', '📊', U.tRes, W.dmTip], ['words', '💬', U.mWords, U.mWordsD]],
    manage: [['calm/puffer', '🐡', W.puff, W.puffD], ['calm/breath', '🌬️', D.TOOLS.breath.n, D.TOOLS.breath.d], ['calm', '🧺', U.mCalm, U.mCalmD]],
    social: [['lens', '🔍', W.mLens, W.mLensD], ['story', '📖', U.mStory, U.mStoryD]],
    rel: [['stick', '📣', W.mStick, W.mStickD], ['kind', '🕊️', U.mKind, U.mKindD], ['talk', '🃏', U.mTalk, U.mTalkD], ['sig', '🖐️', U.mSig, U.mSigD]],
    dec: [['quest', '🗺️', W.mQuest, W.mQuestD], ['road', '🚦', W.mRoad, W.mRoadD], ['day', '☀️', U.mDay, U.mDayD], ['math', '🧮', U.mMath, U.mMathD]]
  };
  const HOME_OF = {};
  KEYS.forEach(k => ACTS[k].forEach(a => { if (a[0] && !HOME_OF[a[0].split('/')[0]]) HOME_OF[a[0].split('/')[0]] = k; }));
  HOME_OF.day = 'dec';
  const theme = () => T5[set.theme] ? set.theme : KEYS[[0, 0, 1, 2, 3, 4, 4][new Date().getDay()]];   // Monday to Friday, one theme a day
  const isle = k => ISLES.svg(k, S.grow[k] || 0);
  // finishing something grows the island once; it never depends on which answers were chosen
  function grow(k) { if (V.g) return; V.g = 1; S.grow[k] = Math.min(ISLES.max, (S.grow[k] || 0) + 1); keep(); chime([523, 659, 784]); }
  const grew = k => `<a class="grew" href="#/place/${k}">${isle(k)}<span>${P('b', W.grew)}${P('span', T5[k].p)}</span></a>`;
  const grewNow = k => { grow(k); return grew(k); };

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
        ${themeStrip()}
        <section class="sea"><div class="in">${P('h2', W.isles)}${P('p', W.islesD)}
        <a class="advent" href="#/quest"><span class="ai" aria-hidden="true">${img('afternoon_04_lineup')}</span><span>${P('b', W.mQuest)}${P('span', W.mQuestD)}</span><span class="btn main" aria-hidden="true">${t(W.questGo)}</span></a>
        ${S.wings.length ? `<p class="wingl">${P('span', W.wings)} ${S.wings.map(n => `<span class="wing">${D.WINGS[n][0]} ${P('span', D.WINGS[n][1])}</span>`).join('')}</p>` : ''}
        <div class="isles">${KEYS.map(k => `<a class="il" href="#/place/${k}">${isle(k)}<span class="ilt">${P('b', T5[k].p)}${P('span', T5[k].kid)}</span></a>`).join('')}</div></div></section>
        <div class="in two"><a class="words sail" href="#/class"><span class="ic" aria-hidden="true">⛵</span><span>${P('b', W.mClass)}${P('span', W.mClassD)}</span></a><a class="words" href="#/words"><span class="ic" aria-hidden="true">💬</span><span>${P('b', U.mWords)}${P('span', U.mWordsD)}</span></a>
        <a class="words out" href="#/out"><span class="ic" aria-hidden="true">🌇</span><span>${P('b', W.mOut)}${P('span', W.mOutD)}</span></a></div>`;
    },
    place(k) {
      const T = T5[k]; if (!T) return PAGES.home();
      return wrap(`<div class="guide"><div class="gi" aria-hidden="true">${img(T.img)}</div><div class="bubble">${P('p', T.n, 'soft')}${H(T.p)}${P('p', T.say)}</div></div>
        <div class="pl"><div class="plis">${isle(k)}</div><div>${P('h2', W.allActs)}<div class="tools one">${ACTS[k].filter(a => a[0] !== 'math' || band() === 3).map(a => `<a class="tool" href="#/${a[0]}"><span class="ic" aria-hidden="true">${a[1]}</span><span>${P('b', a[2])}${P('span', a[3])}</span></a>`).join('')}</div></div></div>`);
    },
    lens() {
      if (!V.q) V = { q: shuffle(D.LENS.filter(s => s.b === band())), i: 0, d: 0, wrong: [] };
      if (V.i >= V.q.length) return finish();
      const c = V.q[V.i];
      if (V.ordi !== V.i) { V.ord = shuffle([0, 1, 2]); V.ordi = V.i; }
      return wrap(`${dots(V.i, V.q.length)}${H(W.mLens)}
        ${iceberg(c, V.wrong.length || V.ok)}
        ${V.d < 3 ? '' : `${P('p', W.guess, 'soft')}${P('h2', W.lensDo)}${choices(V.ord.map(n => ({ n, p: c.o[n] })), 'choose')}${V.ok ? `<div class="fb ok" tabindex="-1" data-focus>${P('p', U.good, 'big2')}</div><div class="row">${btn(U.next, { act: 'next', cls: 'big main' })}</div>` : V.wrong.length ? `<div class="fb" tabindex="-1" data-focus>${P('p', U.think, 'big2')}${P('p', U.thinkD)}</div>` : ''}`}`);
    },
    road() {
      if (!V.q) V = { q: shuffle(D.ROADS.filter(s => s.b === band())), i: 0, st: 0, seen: [] };
      if (V.i >= V.q.length) return finish();
      const c = V.q[V.i], st = V.st;
      let body;
      if (st === 0) body = `${H(W.st[0])}<div class="stopb"><button type="button" class="stopper" data-act="rstep" aria-label="${esc(tx(W.stopGo))}"><span aria-hidden="true">✋</span></button>${P('p', W.stopD, 'mid')}</div><div class="row c">${btn(W.stopGo, { act: 'rstep', cls: 'big main' })}</div>`;
      else if (st === 1) body = `${H(W.thinkQ)}<div class="paths">${c.o.map((o, n) => V.seen.includes(n) ? `<div class="path open" ${V.last === n ? 'tabindex="-1" data-focus' : ''}><span class="em" aria-hidden="true">${o[0]}</span>${P('h2', o[1])}<p>${P('b', W.forMe)} ${P('span', o[2])}</p><p>${P('b', W.forYou)} ${P('span', o[3])}</p></div>` : `<button type="button" class="path" data-act="peek" data-arg="${n}"><span class="em" aria-hidden="true">${o[0]}</span>${P('b', o[1], 'big2')}${P('span', W.open, 'go')}</button>`).join('')}</div>
        ${V.seen.length > 1 ? `<div class="row c">${btn(W.toChoose, { act: 'rstep', cls: 'big main' })}</div>` : P('p', W.lookMore, 'soft mid')}`;
      else if (st === 2) body = `${H(W.chooseQ)}<div class="choices">${c.o.map((o, n) => `<div class="ch"><button type="button" class="choice" data-act="rpick" data-arg="${n}"><span class="em" aria-hidden="true">${o[0]}</span>${P('span', o[1])}</button>${sayBtn(o[1])}</div>`).join('')}</div>`;
      else { const o = c.o[V.pick]; body = `${P('p', W.ownQ, 'soft')}${H(o[1])}<div class="own"><p>${P('b', W.forMe)} ${P('span', o[2])}</p><p>${P('b', W.forYou)} ${P('span', o[3])}</p></div><div class="fb ok">${P('p', W.ownD)}${P('p', o[4], 'big2')}</div><div class="row">${btn(U.next, { act: 'rnext', cls: 'big main' })}${btn(W.redo, { act: 'redo', i: '↩️' })}</div>`; }
      return wrap(`<ol class="four">${W.st.map((x, n) => `<li class="${n < st ? 'past' : ''}" ${n === st ? 'aria-current="step"' : ''}><span aria-hidden="true">${['🛑', '🤔', '✅', '💪'][n]}</span>${t(x)}</li>`).join('')}</ol>
        <div class="scene"><span class="em" aria-hidden="true">${c.i}</span>${P('p', c.s, 'st')}${sayBtn(c.s)}</div>${body}`);
    },
    stick() {
      if (V.c == null) V = { c: 0, st: 0, ord: shuffle([0, 1]) };
      const c = D.STICK[V.c], st = V.st, talkA = st === 0 || st === 3, end = st >= 4;
      const who = (nm, im, on, r, cls) => `<div class="who ${cls} ${on ? 'on' : ''}"><div class="bb ${r == null ? 'none' : ''}">${r == null ? '' : `${P('span', W.because, 'soft')} ${P('b', r)}`}</div><div class="wi">${img(im)}${on && !end ? `<span class="stk" aria-hidden="true">${STICK_IC}</span>` : ''}</div>${P('span', nm, 'nm')}</div>`;
      const A = V.a == null ? null : c.a[V.a], B = V.b == null ? null : c.b[V.b];
      let body;
      const name = x => `${P('span', x)}${isEn() ? ' ' : ''}`;
      const ask = (x, q) => `<h1 tabindex="-1" data-focus>${name(x)}${isEn() || q === W.has ? '' : '，'}${P('span', q)}</h1>`;
      if (st === 0 || st === 2) body = `${ask(st ? W.coon : W.frog, W.has)}<div class="choices">${(st ? c.b : c.a).map((o, n) => `<div class="ch"><button type="button" class="choice" data-act="reason" data-arg="${n}"><span>${P('span', W.because, 'soft')} ${P('span', o)}</span></button>${sayBtn(o)}</div>`).join('')}</div>`;
      else if (st === 1 || st === 3) {
        const said = st === 1 ? V.a : V.b, L = st === 1 ? c.a : c.b;
        body = `${ask(st === 1 ? W.coon : W.frog, W.echo)}${V.miss ? P('p', W.reListen, 'fb') : ''}<div class="choices">${V.ord.map(n => (n ? (said + 1) % 3 : said)).map(n => `<div class="ch"><button type="button" class="choice" data-act="echo" data-arg="${n}" ${V.miss && n !== said ? 'disabled' : ''}><span>${P('span', W.heard, 'soft')} ${P('span', L[n])}</span></button>${sayBtn(L[n])}</div>`).join('')}</div>`;
      } else if (st === 4) body = `<h1 tabindex="-1" data-focus data-say="${esc(tx(W.dealQ))}">${t(W.dealQ)}</h1><div class="choices">${[['both', '🤝', c.both], ['a', '🐸', W.letA], ['b', '🦝', W.letB], ['rps', '✌️', W.rps]].map(o => `<div class="ch"><button type="button" class="choice" data-act="deal" data-arg="${o[0]}"><span class="em" aria-hidden="true">${o[1]}</span>${P('span', o[2])}</button>${sayBtn(o[2])}</div>`).join('')}</div>`;
      else if (st === 5) { const R = V.r, h = ['✊', '✋', '✌️']; body = `<h1 tabindex="-1" data-focus data-say="${esc(tx(W.rpsGo))}">${t(W.rpsGo)}</h1><div class="rps" aria-hidden="true"><span>${R ? h[R[0]] : '✊'}</span><span>${R ? h[R[1]] : '✊'}</span></div>${R ? (R[0] === R[1] ? P('p', W.tie, 'mid big2') : `<p class="mid big2">${name((R[0] - R[1] + 3) % 3 === 1 ? W.frog : W.coon)}${P('span', W.first)}</p>`) : ''}<div class="row c">${R && R[0] !== R[1] ? btn(U.next, { act: 'deal', arg: 'end', cls: 'big main' }) : btn(W.rpsGo, { act: 'rps', cls: 'big main' })}</div>`; }
      else body = `<h1 tabindex="-1" data-focus data-say="${esc(tx(W.dealD))}">${t(W.dealD)}</h1>${V.deal ? `<p class="chipl">🤝 ${P('span', V.deal === 'both' ? c.both : V.deal === 'a' ? W.letA : W.letB)}</p>` : ''}${grewNow('rel')}<div class="row c">${btn(W.newCase, { act: 'newcase', cls: 'main' })}${btn(U.home, { go: '' })}</div>`;
      return wrap(`${st === 0 ? P('p', W.stickHow, 'soft') : ''}<div class="scene"><span class="em" aria-hidden="true">${c.i}</span>${P('p', c.s, 'st')}${sayBtn(c.s)}</div>
        <div class="duo">${who(W.frog, 'home_03_thanks', talkA || end, A, 'wa')}${who(W.coon, 'cool_03_ask', !talkA || end, B, 'wb')}</div>${body}`);
    },
    out() {
      const k = theme(), T = T5[k];
      V.h = V.h || [];
      const pals = ['home_03_thanks', 'home_05_proud', 'cool_05_talk', 'cool_03_ask'], line = n => `${P('span', T.out)} ${P('b', T.end[n][1])}`;
      if (V.p != null) {
        const f = S.log[0], l = S.log[S.log.length - 1];
        return wrap(`${H(W.outEnd)}${V.p >= 0 ? `<div class="mysay"><span class="em" aria-hidden="true">${T.end[V.p][0]}</span><p>${line(V.p)}</p></div>` : ''}
          ${f ? `<p class="mid">${t(W.outMorning)} <span class="chip z-${f.z}">${shape(f.z)}${t(feelName(f.z, f.i))}</span>${S.log.length > 1 ? ` <span aria-hidden="true">→</span> ${t(U.now)} <span class="chip z-${l.z}">${shape(l.z)}${t(feelName(l.z, l.i))}</span>` : ''}</p>` : ''}
          ${grewNow(k)}<div class="takeh">${P('p', W.outHome)}${P('p', T.home, 'big2')}</div><div class="row c">${btn(U.howNow, { go: '' })}${btn(D.TOOLS.breath.n, { go: 'calm/breath', i: '🌬️' })}</div>`, null, 'mid');
      }
      return wrap(`${H(W.mOut)}${P('p', T.n, 'soft')}${P('p', W.outTip)}
        <div class="circle">${pals.map((p, n) => `<button type="button" class="pal q${n}" data-act="pal" data-arg="${n}" aria-pressed="${V.h.includes(n)}"><span class="bb ${V.h.includes(n) ? '' : 'dot3'}">${V.h.includes(n) ? line(n) : '<span aria-hidden="true">…</span>'}</span>${img(p)}<span class="sr">${esc(tx(W.outTip))} ${n + 1}</span></button>`).join('')}<div class="cfire" aria-hidden="true">${FIRE_IC}</div></div>
        ${P('h2', W.outYou)}${P('p', W.outPick, 'soft')}<p class="starter">${P('b', T.out)} …</p><div class="picks">${T.end.map((o, n) => `<button type="button" class="pick" data-act="outpick" data-arg="${n}"><span class="em" aria-hidden="true">${o[0]}</span>${P('b', o[1])}</button>`).join('')}</div>
        <div class="row c">${btn(W.outPass, { act: 'outpick', arg: -1, i: '👂' })}</div>`);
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
        ${strong ? '' : `<div class="row">${btn(U.makeCard, { act: 'cardfrom', arg: z + '/' + i, i: '💬' })}</div>`}${S.grow.self ? grew('self') : ''}`);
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
      if (k === 'breath') body = `<div class="breath ${V.ph || ''}"><div class="ring"></div><div class="orb"><b id="bword" aria-hidden="true">${V.ph ? '' : '🌬️'}</b><span id="bnum" aria-hidden="true"></span></div></div>${V.fin ? P('p', U.breathDone, 'mid') + grewNow('manage') : P('p', U.breathTip, 'mid soft')}<div class="row c">${btn(V.ph ? U.stop : U.breathGo, { act: 'breath', cls: 'big main', attr: 'data-focus' })}</div>`;
      else if (k === 'puffer') { V.n = V.n || 0; body = V.n >= 3 ? P('p', W.puffDone, 'mid big2', 'tabindex="-1" data-focus') + grewNow('manage') + again() : puffer(3); }
      else if (k === 'bubbles') { V.b = V.b || []; body = V.b.length >= 8 ? P('p', U.popDone, 'mid big2', 'tabindex="-1" data-focus') + grewNow('manage') + again() : `${P('p', U.popTip, 'mid soft')}<div class="bubbles">${Array.from({ length: 8 }, (_, n) => V.b.includes(n) ? '<span class="gone" aria-hidden="true"></span>' : `<button type="button" class="bub b${n}" data-act="pop" data-arg="${n}" aria-label="${esc(tx(U.bubble))} ${n + 1}"></button>`).join('')}</div>`; }
      else if (k === 'stars') { V.b = V.b || []; body = V.b.length >= 3 ? `<p class="mid stars-done" aria-hidden="true">⭐⭐⭐</p>${P('p', U.starDone, 'mid big2', 'tabindex="-1" data-focus')}${grewNow('manage')}${again()}` : `${P('p', U.starTip, 'mid soft')}<div class="sky">${[0, 1, 2].map(n => `<button type="button" class="star ${V.b.includes(n) ? 'on' : ''}" data-act="pop" data-arg="${n}" aria-pressed="${V.b.includes(n)}" aria-label="${esc(tx(U.star))} ${n + 1}">${V.b.includes(n) ? '⭐' : '☆'}</button>`).join('')}</div>`; }
      else body = `<ol class="steps">${T.s.map((s, n) => `<li><span class="no" aria-hidden="true">${n + 1}</span>${P('span', s)}</li>`).join('')}</ol>${V.did ? `<div tabindex="-1" data-focus>${grewNow('manage')}</div>` : `<div class="row c">${btn(W.steps, { act: 'did', cls: 'big main' })}</div>`}`;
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
      if (i === 'chart') {
        const any = Object.keys(S.dm).length;
        return wrap(`${H(U.tRes)}${any ? `<div class="chart">${D.ROUTINES.map((d, n) => { const a = S.dm[n]; if (!a) return `<div class="col"><div class="cb"></div><b>${t(d.n)}</b><span>${t(W.none)}</span></div>`; const nm = a.z === 'mix' ? D.ZONES.mix.n : D.ZONES[a.z].f; return `<div class="col"><div class="cb"><div class="cf z-${a.z}" style="height:${34 + a.l * 33}%"></div></div>${zoneFace(a.z, 44)}<b data-say="${esc(tx(d.n) + (isEn() ? ': ' : '：') + tx(nm) + (isEn() ? ', ' : '，') + tx(D.LEVELS[a.l]))}">${t(d.n)}</b><span>${t(nm)}</span><small>${t(D.LEVELS[a.l])}</small></div>`; }).join('')}</div>${P('p', U.tResD)}` : P('p', W.dmTip)}
          <div class="row">${btn(U.mDay, { go: 'day', cls: 'main' })}${btn(U.mCalm, { go: 'calm' })}</div>`);
      }
      i = Math.min(4, Math.max(0, +(i || 0) || 0));
      const R = D.ROUTINES[i], full = R.t.every(x => S.day[x[0]]), m = S.dm[i];
      return wrap(`${H(U.mDay)}<nav class="tabs" aria-label="${esc(tx(U.mDay))}">${D.ROUTINES.map((r, n) => `<a href="#/day/${n}" ${n === i ? 'aria-current="page"' : ''}><span aria-hidden="true">${r.i}</span> ${t(r.n)}${S.dm[n] ? shape(S.dm[n].z) : ''}</a>`).join('')}</nav>
        <section class="mood">${P('h2', W.dmQ)}<div class="mz">${['red', 'yellow', 'blue', 'green', 'mix'].map(z => `<button type="button" class="mzb z-${z}" data-act="dmood" data-arg="${i}:${z}" aria-pressed="${!!m && m.z === z}" aria-label="${esc(tx(z === 'mix' ? D.ZONES.mix.n : D.ZONES[z].f))}">${zoneFace(z, 44)}</button>`).join('')}</div>
        ${m ? `<div class="mlv"><b>${t(m.z === 'mix' ? D.ZONES.mix.n : D.ZONES[m.z].f)}</b>${D.LEVELS.map((l, n) => `<button type="button" class="btn" data-act="dlev" data-arg="${i}:${n}" aria-pressed="${m.l === n}">${t(l)}</button>`).join('')}</div>` : ''}<div class="row">${btn(W.dmChart, { go: 'day/chart', i: '📊' })}</div></section>
        ${full ? P('p', U.allDone, 'fb ok', 'tabindex="-1" data-focus') + (V.full ? grewNow('dec') : '') : ''}
        <div class="jobs">${R.t.map(x => `<div class="job ${S.day[x[0]] ? 'on' : ''}"><div class="jp">${img(x[0])}</div>${P('h2', x[1])}<p class="js">${P('span', x[2])}${sayBtn(x[2])}</p><button type="button" class="btn" data-act="job" data-arg="${x[0]}" aria-pressed="${!!S.day[x[0]]}" aria-label="${esc(tx(U.didIt) + ' ' + tx(x[1]))}"><span class="tick" aria-hidden="true">${S.day[x[0]] ? '✓' : ''}</span>${t(U.didIt)}</button></div>`).join('')}</div>`);
    },
    quest(id) {
      const q = D.QUESTS[id];
      if (!q) return wrap(`<div class="deco" aria-hidden="true">${img('afternoon_04_lineup')}</div>${H(W.mQuest)}${P('p', W.mQuestD, 'soft')}<div class="tools">${D.QUESTS.map((x, n) => [x, n]).sort((a, b) => (b[0].b === band()) - (a[0].b === band())).map(([x, n]) => `<a class="tool" href="#/quest/${n}"><span class="ic" aria-hidden="true">${x.i}</span><span>${P('b', x.n)}${P('span', x.s)}</span></a>`).join('')}</div>`);
      if (V.st == null) V = { st: 0, d: 0, n: 0, wrong: [], ord: shuffle([0, 1, 2]) };
      const st = V.st, at = [0, 0, 1, 1, 2, 3, 4, 5, 5][st], z = V.z, need = (V.l || 0) + 1;
      const map = `<ol class="qmap" aria-hidden="true">${KEYS.map((k, n) => `<li class="${n < at ? 'past' : n === at ? 'on' : ''}">${ISLES.svg(k, n < at ? 4 : 1)}</li>`).join('')}</ol>`;
      const sc = `<div class="scene"><span class="em" aria-hidden="true">${q.i}</span>${P('p', q.s, 'st')}${sayBtn(q.s)}</div>`;
      const nx = `<div class="row c">${btn(U.next, { act: 'qnext', cls: 'big main' })}</div>`;
      let b;
      if (st === 0) b = `${sc}${H(U.feelQ)}${zonePick('qfeel')}`;
      else if (st === 1) b = `${sc}${H(U.strong)}${levelPick(z, 'qlev')}`;
      else if (st === 2) b = `<div class="narrow q2">${H(W.qCalm)}${V.n >= need ? P('p', W.puffDone, 'mid big2', 'tabindex="-1" data-focus') + nx : `${P('p', W.qCalmD, 'soft')}${puffer(need)}<div class="row c">${btn(W.qSkip, { act: 'qnext' })}</div>`}</div>`;
      else if (st === 3) b = `${H(W.qAgain)}${V.l2 == null ? levelPick(z, 'qlev2') : `<div class="chg big2" tabindex="-1" data-focus><span>${t(U.before)} ${t(D.LEVELS[V.l])}</span><span aria-hidden="true">→</span><span>${t(U.now)} ${t(D.LEVELS[V.l2])}</span></div>${P('p', V.l2 === 2 && z !== 'green' ? W.qStill : U.change)}<div class="row">${btn(U.next, { act: 'qnext', cls: 'big main' })}${V.l2 === 2 && z !== 'green' ? btn(U.helpT, { go: 'help', i: '🛟' }) : ''}</div>`}`;
      else if (st === 4) b = `${H(W.qLens)}${iceberg(q.o)}${V.d < 3 ? '' : P('p', W.guess, 'soft') + nx}`;
      else if (st === 5) b = `${H(W.qSay)}${choices(V.ord.map(n => ({ n, p: q.say[n] })), 'choose')}${V.ok ? `<div class="fb ok" tabindex="-1" data-focus>${P('p', q.re, 'big2')}</div>${nx}` : V.wrong.length ? `<div class="fb" tabindex="-1" data-focus>${P('p', U.think, 'big2')}${P('p', U.thinkD)}</div>` : ''}`;
      else if (st === 6) b = `${H(W.qRoad)}${P('p', W.qRoadD, 'soft')}<div class="paths">${q.road.map((o, n) => `<button type="button" class="path" data-act="qroad" data-arg="${n}"><span class="em" aria-hidden="true">${o[0]}</span>${P('b', o[1], 'big2')}<span class="pp">${P('b', W.forMe)} ${P('span', o[2])}</span><span class="pp">${P('b', W.forYou)} ${P('span', o[3])}</span></button>`).join('')}</div>`;
      else if (st === 7) b = `${H(W.wingQ)}${P('p', W.wingD, 'soft')}<div class="picks">${D.WINGS.map((w, n) => `<button type="button" class="pick" data-act="qwing" data-arg="${n}"><span class="em" aria-hidden="true">${w[0]}</span>${P('b', w[1])}</button>`).join('')}</div>`;
      else {
        const row = (ic, p, v) => `<div class="mr"><span aria-hidden="true">${ic}</span><p>${P('span', p, 'soft')} ${P('b', v)}</p></div>`;
        b = `${H(W.note)}<div class="mycard notes">${row(zoneFace(z, 60), W.nFelt, z === 'mix' ? D.ZONES.mix.n : D.ZONES[z].f)}${row('<span class="em">🔍</span>', W.nSaw, q.o.n)}${row('<span class="em">📣</span>', W.nSaid, q.say[0])}${row(`<span class="em">${q.road[V.r][0]}</span>`, W.nChose, q.road[V.r][1])}${row(`<span class="em">${D.WINGS[V.w][0]}</span>`, W.nGrew, D.WINGS[V.w][1])}</div>${P('p', W.grew, 'mid big2')}<div class="row c">${btn(W.seeIsle, { go: '', cls: 'big main' })}${btn(W.other, { go: 'quest' })}</div>`;
      }
      return wrap(map + b);
    },
    class() {
      const C = S.cls, r = C[1].length || V.second ? 1 : 0, now = C[r];
      if (!V.see && !(V.see === undefined && C[0].length && !V.on)) {
        if (V.sent) return wrap(`<div class="sentb">${boat(V.sent)}</div>${H(W.clThanks)}${P('p', W.clPass, 'big2')}<div class="row c">${btn(W.clNext, { act: 'clnext', cls: 'big main' })}</div><div class="row c">${btn(W.clDone, { act: 'clsee' })}</div>`, null, 'mid');
        return wrap(`${H(W.mClass)}${P('p', W.clTip)}${zonePick('clpick')}<p class="mid">${t(W.clCount)} <b class="big2">${now.length}</b></p>${now.length ? `<div class="row c">${btn(W.clDone, { act: 'clsee' })}</div>` : ''}`);
      }
      const show = C[1].length ? 1 : 0, L = C[show], Z = ['red', 'yellow', 'blue', 'green', 'mix'], n = (a, z) => a.filter(x => x === z).length;
      const top = Z.slice().sort((a, b) => n(L, b) - n(L, a))[0], pl = D.CLASS[top], sg = D.SIGNALS[pl.g], T = T5[theme()];
      const tally = (a, p) => `<p class="tally">${p ? `<span>${t(p)}</span>` : ''}${Z.filter(z => n(a, z)).map(z => `<span class="chip z-${z}">${shape(z)}<span data-say="${esc(tx(z === 'mix' ? D.ZONES.mix.n : D.ZONES[z].f) + ' ' + n(a, z))}">${t(z === 'mix' ? D.ZONES.mix.n : D.ZONES[z].f)} ${n(a, z)}</span></span>`).join('')}</p>`;
      return wrap(`${H(W.clSea)}${P('p', W.clAll, 'soft')}<div class="fleet" aria-hidden="true">${L.slice().sort().map(boat).join('')}</div>
        ${show ? tally(C[0], W.clBefore) + tally(C[1], W.clAfter) : tally(L)}
        ${P('h2', W.clPlan)}<div class="plan"><div>${P('b', W.clSay)}${P('p', pl.l)}</div><div class="psig">${img(sg.img)}<div>${P('b', W.clSig)}${P('p', sg.n)}</div></div><div>${P('b', D.TOOLS[pl.t].n)}${P('p', D.TOOLS[pl.t].d)}<div class="row">${btn(W.questGo, { go: 'calm/' + pl.t, i: D.TOOLS[pl.t].i })}</div></div><div>${P('b', W.clAsk)}${P('p', T.q[L.length % 3])}</div></div>
        <div class="row">${show ? '' : btn(W.clAgain, { act: 'clagain', cls: 'main' })}${btn(W.clClear, { act: 'clclear' })}</div>`);
    },
    thermo() {
        if (!V.q) V = { q: D.STRENGTH, i: 0 };
        if (V.i >= V.q.length) return wrap(`${H(U.finish)}${P('p', U.tStrD2)}${grewNow('self')}${again()}`, 'home_05_proud');
        const c = V.q[V.i];
        return wrap(`${dots(V.i, V.q.length)}<div class="scene"><span class="em" aria-hidden="true">${c.i}</span>${P('p', c.s, 'st')}${sayBtn(c.s)}</div>${H(U.strong)}
          <div class="levels">${D.LEVELS.map((l, n) => `<button type="button" class="level plain" data-act="pickl" data-arg="${n}" aria-pressed="${V.l === n}"><span class="bars" aria-hidden="true">${[0, 1, 2].map(k => `<i class="${k <= n ? 'on' : ''}"></i>`).join('')}</span>${P('b', l)}</button>`).join('')}</div>
          ${V.l != null ? `${P('p', c.f[V.l], 'fb ok', 'tabindex="-1" data-focus')}<div class="row">${btn(U.next, { act: 'next', cls: 'big main' })}</div>` : ''}`);
    },
    talk() {
      if (!V.q) V = { q: shuffle(D.TALK), i: 0 };
      const c = V.q[V.i % V.q.length];
      return wrap(`${H(U.mTalk)}<div class="tcard" tabindex="-1" data-focus>${P('p', c)}${sayBtn(c)}</div>${P('p', U.pass, 'soft mid')}<div class="row c">${btn(U.newCard, { act: 'nextcard', cls: 'big main', i: '🃏' })}</div>${V.i >= 3 ? grewNow('rel') : ''}`, null, 'mid');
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
        ${P('h2', U.comfort)}<div class="switches">${sw('auto', U.auto, U.autoD)}${sw('slow', U.slow, U.slowD)}${sw('snd', W.snd, W.sndD)}${sw('calm', U.calmMode, U.calmModeD)}${sw('contrast', U.contrast, U.contrastD)}</div>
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
      return wrap(`${H(U.adults)}<ul class="plain">${[U.a1, U.a2, U.a3, U.a4].map(p => P('li', p)).join('')}${P('li', W.aSchool)}</ul>
        ${P('h2', W.aTheme)}${P('p', W.aThemeD, 'soft')}${seg(tx(W.aTheme), [['theme:day', 'day', t(W.daily)]].concat(KEYS.map(k => ['theme:' + k, k, t(T5[k].n)])), set.theme)}
        <div class="row">${btn(W.mClass, { go: 'class', cls: 'main', i: '⛵' })}</div>${P('h2', U.aClass)}<ul class="links">${g.map((n, i) => `<li><a href="${base}CGPS-SEL-CHECK-IN-SYSTEM/?c=${i + 1}%E7%94%B2" target="_blank" rel="noopener">${isEn() ? 'Class ' + (i + 1) + 'A' : n + '甲'}</a></li>`).join('')}</ul>
        ${P('h2', U.aTools)}<ul class="links">${ex(base + 'SEL-SYSTEM/', U.aPulse)}${ex('https://script.google.com/macros/s/AKfycbx2-bCNyRkQ6rEGhlSCWqm_SESoLGEriJeNBpm_hIoVo7En5865L_4_YQhAcIszIxcY/exec', U.aNav)}${ex(base + 'Young-App-Library/', U.aLib)}</ul>${P('p', U.aSrc, 'soft')}`);
    }
  };
  const LENS_IC = '<svg viewBox="-24 -56 52 58" class="lensic"><path d="M10-22L24-4" stroke="#8A5A3B" stroke-width="7" stroke-linecap="round"/><circle cy="-34" r="17" fill="#D9F0FF" stroke="#16343A" stroke-width="5"/><path d="M-9-37Q-6-45 2-45" stroke="#fff" stroke-width="3.5" fill="none" stroke-linecap="round"/></svg>';
  const STICK_IC = '<svg viewBox="0 0 80 50"><path d="M6 19L58 4V46L6 31z" fill="#EF8A3C" stroke="#16343A" stroke-width="3" stroke-linejoin="round"/><ellipse cx="58" cy="25" rx="7" ry="21" fill="#FFD166" stroke="#16343A" stroke-width="3"/><path d="M20 34q2 12 12 10l-1-7" fill="none" stroke="#16343A" stroke-width="3"/><path d="M70 14l7-5M72 25h7M70 36l7 5" stroke="#16343A" stroke-width="3" stroke-linecap="round"/></svg>';
  const FIRE_IC = '<svg viewBox="-24 -46 48 52"><path d="M-18 2L16-6M-16-6L18 2" stroke="#8A5A3B" stroke-width="6" stroke-linecap="round"/><path class="flame" d="M0-42Q20-22 13-8Q8 0 0 0Q-8 0-13-8Q-16-20-5-27Q-4-20 0-22Q3-30 0-42z" fill="#EF8A3C"/><path class="flame" d="M0-22Q9-13 5-5Q3-2 0-2Q-3-2-5-5Q-7-12 0-22z" fill="#FFD166"/></svg>';
  const SPIKES = Array.from({ length: 14 }, (_, n) => `<path d="M-6-50L0-66L6-50z" transform="rotate(${n * 360 / 14 + 12})"/>`).join('');
  const PUFF_IC = `<svg viewBox="-110 -90 220 180" aria-hidden="true"><g class="pfb"><path d="M-48 0L-84-22Q-74 0-84 22z" fill="#EF9A3C"/><g class="spk" fill="#D98A20">${SPIKES}</g><circle r="54" fill="#FFD166"/><path d="M-50 20A54 54 0 0 0 50 20Q0 40-50 20z" fill="#FFF4DD"/><circle cx="-16" cy="8" r="0"/><circle cx="14" cy="-14" r="11" fill="#fff"/><circle cx="40" cy="-12" r="9" fill="#fff"/><circle cx="17" cy="-13" r="5.5" fill="#16343A"/><circle cx="42" cy="-11" r="4.500" fill="#16343A"/><ellipse cx="33" cy="12" rx="6" ry="5" fill="#D9726B" class="pm"/><circle cx="6" cy="8" r="6" fill="#F3A08F" opacity=".7"/><path d="M-22 4Q-40 14-24 24Q-12 16-22 4z" fill="#EF9A3C"/></g></svg>`;
  const puffer = n => `${P('p', W.puffTip, 'soft')}<button type="button" class="puffer" data-puff data-focus aria-label="${esc(tx(W.puffBtn))}">${PUFF_IC}</button><p class="pw" id="pword" aria-hidden="true">&nbsp;</p>${dots(V.n, n)}`;
  const boat = z => `<svg class="boat" viewBox="0 0 60 60" aria-hidden="true"><path d="M28 6L50 40H28z" class="bs s-${z}"/><path d="M26 12L12 40H26z" fill="#fff"/><path d="M6 43H54L46 55H14z" fill="#8A5A3B"/><g transform="translate(29 26) scale(.48)" class="bshape">${SHAPE[D.ZONES[z].shape]}</g></svg>`;
  // the underwater layers, shared by the magnifying glass and the adventure
  function iceberg(c, quiet) {
    const rows = [[W.l0, c.f === 'mix' ? D.ZONES.mix.n : D.ZONES[c.f].f, zoneFace(c.f, 54)], [W.l1, c.w, '<span class="em">🧩</span>'], [W.l2, c.n, '<span class="em">💗</span>']];
    return `<div class="berg"><div class="tip">${P('p', W.seen, 'lab')}<div class="scene"><span class="em" aria-hidden="true">${c.i || '👀'}</span>${P('p', c.s, 'st')}${sayBtn(c.s)}</div></div>
          <div class="deep">${P('p', W.under, 'lab')}<ol>${rows.map((x, n) => n < V.d ? `<li class="lv open d${n}" ${n === V.d - 1 && !quiet ? 'tabindex="-1" data-focus' : ''}><span class="lp" aria-hidden="true">${x[2]}</span><span>${P('span', x[0], 'soft')}${P('b', x[1])}</span></li>`
            : n === V.d ? `<li class="d${n}"><button type="button" class="lv next" data-act="deeper"><span class="lp" aria-hidden="true">${LENS_IC}</span>${P('b', W.look)}</button></li>` : `<li class="lv shut d${n}">${P('span', W.hidden)}</li>`).join('')}</ol></div></div>`;
  }
  const levelPick = (z, act) => `<div class="levels">${D.LEVELS.map((l, n) => `<button type="button" class="level z-${z}" data-act="${act}" data-arg="${n}"><span class="lvf">${zoneFace(z, 48 + n * 22)}</span><span class="bars" aria-hidden="true">${[0, 1, 2].map(k => `<i class="${k <= n ? 'on' : ''}"></i>`).join('')}</span>${P('b', l)}</button>`).join('')}</div>`;
  function themeStrip() {
    const k = theme(), T = T5[k]; if (V.cq == null) V.cq = 0;
    return `<div class="in"><section class="today"><div class="tdi" aria-hidden="true">${img(T.img)}</div><div><p class="lab2">${P('span', W.theme)} <b>${P('span', T.n)}</b></p>${P('p', T.q[V.cq], 'tq')}<div class="row">${btn(W.otherQ, { act: 'cq', i: '🔄' })}${sayBtn(T.q[V.cq])}</div></div></section></div>`;
  }
  function wrap(html, pic, cls) { return `<div class="in page ${cls === 'mid' ? 'narrow' : ''}">${pic ? `<div class="deco" aria-hidden="true">${img(pic)}</div>` : ''}${html}</div>`; }
  const toolCard = k => { const T = D.TOOLS[k]; return `<a class="tool" href="#/calm/${k}"><span class="ic" aria-hidden="true">${T.i}</span><span>${P('b', T.n)}${P('span', T.d)}</span></a>`; };
  const again = () => `<div class="row c">${btn(U.again, { act: 'reset', cls: 'main' })}${btn(U.home, { go: '' })}</div>`;
  const zonePick = act => `<div class="zones small">${['red', 'yellow', 'blue', 'green', 'mix'].map(z => `<button type="button" class="zone z-${z}" data-act="${act}" data-arg="${z}">${zoneFace(z, 60)}<span class="zn">${shape(z)}${P('b', z === 'mix' ? D.ZONES.mix.n : D.ZONES[z].f)}</span></button>`).join('')}</div>`;
  const choices = (list, act) => `<div class="choices">${list.map(o => { const bad = V.wrong.includes(o.n), good = V.ok && o.n === 0; return `<div class="ch"><button type="button" class="choice ${bad ? 'bad' : ''} ${good ? 'good' : ''}" data-act="${act}" data-arg="${o.n}" ${bad || V.ok ? 'disabled' : ''}><span class="mk" aria-hidden="true">${good ? '✓' : bad ? '↺' : ''}</span>${P('span', o.p)}</button>${sayBtn(o.p)}</div>`; }).join('')}</div>`;
  const finish = () => wrap(`${H(U.finish)}${P('p', U.finishD)}${grewNow(HOME_OF[page()] || 'self')}${again()}`, 'home_05_proud');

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
    set(a) { const [k, v] = a.split(':'), first = !set.band; set[k] = k === 'lang' || k === 'theme' ? v : +v; keep(); look(); if (k === 'band' && first) route(); else render(`[data-arg="${a}"]`); },
    toggle(a) { set[a] = !set[a]; keep(); look(); render(`[data-arg="${a}"]`); },
    level(a) { const [z, i, l] = a.split('/'); S.log.push({ z, i: +i, l: +l }); S.log = S.log.slice(-20); grow('self'); keep(); go('check/' + a); },
    card(a) { const [k, v] = a.split(':'), n = k === 'f' ? v : +v; S.card[k] = S.card[k] === n ? undefined : n; keep(); render(`[data-arg="${a}"]`); },
    cardfrom(a) { const [z, i] = a.split('/'); S.card = { f: z === 'mix' ? 'mix' : feelOf(z, +i).k }; keep(); go('words'); },
    saycard() {
      const c = S.card, out = [], f = c.f && (c.f === 'mix' ? D.ZONES.mix.n : D.FEELINGS.find(x => x.k === c.f).n);
      if (f) out.push([U.pickFeel, f]); if (c.r != null) out.push([U.pickWhy, D.REASONS[c.r][1]]); if (c.n != null) out.push([U.pickNeed, D.NEEDS[c.n][1]]);
      speak([{ text: out.map(o => tx(o[0]) + (isEn() ? ' ' : '') + tx(o[1])).join(isEn() ? '. ' : '。') }]);
    },
    say(a) { speak([{ text: a }]); },
    read() { if ($('#readbtn').getAttribute('aria-pressed') === 'true') hush(); else readPage(); },
    pop(a) { if (!V.b.includes(+a)) { V.b.push(+a); chime([440 + 40 * V.b.length]); } render('[data-focus]', '.bub,.star:not(.on)'); },
    reset() { V = {}; render('h1'); window.scrollTo(0, 0); },
    sfeel(a) { V.f = a; V.step = 'do'; render('[data-focus]'); },
    choose(a) { if (+a === 0) V.ok = true; else V.wrong.push(+a); render('[data-focus]'); },
    math(a) { if (+a === 0) V.ok = true; else V.wrong.push(+a); render('[data-focus]'); },
    signal(a) { if (+a === V.q[V.i].a) V.ok = true; else V.wrong.push(+a); render('[data-focus]'); },
    next() { V.i++; V.d = 0; V.ok = false; V.wrong = []; V.l = null; V.f = null; if (V.step) V.step = page() === 'story' ? 'feel' : 'do'; render('h1'); window.scrollTo(0, 0); },
    says() { let n; do { n = Math.floor(Math.random() * 5); } while (n === V.c); V.c = n; V.trap = Math.random() < .34; render('[data-focus]'); },
    nextcard() { V.i++; render('[data-focus]'); },
    job(a) { S.day[a] = !S.day[a]; V.full = S.day[a]; keep(); render(S.day[a] && document.querySelectorAll('.job.on').length === 4 ? '[data-focus]' : `[data-arg="${a}"]`); },
dmood(a) { const [i, z] = a.split(':'); S.dm[i] = { z, l: S.dm[i] ? S.dm[i].l : 1 }; keep(); render(`[data-arg="${a}"]`); },
    dlev(a) { const [i, l] = a.split(':'); S.dm[i].l = +l; keep(); render(`[data-act=dlev][data-arg="${a}"]`); },
    qnext() { V.st++; V.wrong = []; V.ok = false; V.ord = shuffle([0, 1, 2]); render('h1'); window.scrollTo(0, 0); },
    qfeel(a) { V.z = a; ACT.qnext(); },
    qlev(a) { V.l = +a; ACT.qnext(); },
    qlev2(a) { V.l2 = +a; render('[data-focus]'); },
    qroad(a) { V.r = +a; ACT.qnext(); },
    qwing(a) { V.w = +a; if (!S.wings.includes(+a)) S.wings.push(+a); KEYS.forEach(k => { V.g = 0; grow(k); }); ACT.qnext(); },
    clpick(a) { S.cls[S.cls[1].length || V.second ? 1 : 0].push(a); V.sent = a; V.on = 1; V.see = false; keep(); chime([392, 523]); render('h1'); },
    clnext() { V.sent = null; V.on = 1; render('h1'); },
    clsee() { V.see = true; V.sent = null; render('h1'); window.scrollTo(0, 0); },
    clagain() { V = { on: 1, second: true, see: false }; render('h1'); window.scrollTo(0, 0); },
    clclear() { S.cls = [[], []]; V = {}; keep(); render('h1'); window.scrollTo(0, 0); },
        pickl(a) { V.l = +a; render('[data-focus]'); },
    cq() { V.cq = (V.cq + 1) % 3; render('[data-act=cq]'); },
    did() { V.did = true; render('[data-focus]'); },
    deeper() { V.d++; render('[data-focus]'); },
    rstep() { V.st++; V.last = null; render('h1'); },
    peek(a) { V.seen.push(+a); V.last = +a; render('[data-focus]'); },
    rpick(a) { V.pick = +a; V.st = 3; render('h1'); },
    redo() { V.st = 1; V.seen = []; render('h1'); },
    rnext() { V.i++; V.st = 0; V.seen = []; render('h1'); window.scrollTo(0, 0); },
    reason(a) { V[V.st ? 'b' : 'a'] = +a; V.st++; V.ord = shuffle([0, 1]); render('[data-focus]'); },
    echo(a) { if (+a !== (V.st === 1 ? V.a : V.b)) V.miss = true; else { V.miss = false; V.st++; V.ord = shuffle([0, 1]); } render('[data-focus]'); },
    deal(a) { if (a === 'rps') V.st = 5; else { V.deal = a === 'end' ? ((V.r[0] - V.r[1] + 3) % 3 === 1 ? 'a' : 'b') : a; V.st = 6; } render('[data-focus]'); },
    rps() { const f = () => Math.floor(Math.random() * 3); V.r = [f(), f()]; render('[data-focus]'); },
    newcase() { V = { c: (V.c + 1) % D.STICK.length, st: 0, ord: [0, 1] }; render('[data-focus]'); window.scrollTo(0, 0); },
    pal(a) { if (!V.h.includes(+a)) V.h.push(+a); render(`[data-act=pal][data-arg="${a}"]`); },
    outpick(a) { V.p = +a; render('h1'); window.scrollTo(0, 0); },
    breath() { if (V.ph) stopBreath(); else runBreath(); },
    nextkid() { S = Object.assign(JSON.parse(JSON.stringify(FRESH)), { cls: S.cls }); keep(); go(''); toast(U.cleared); }
  };

  /* Pufferfish: hold to breathe in, let go to breathe out. A quick tap or the Enter key plays one whole breath. */
  let pf = 0;
  function pufferIn(auto) {
    const el = $('[data-puff]'); if (!el || pf) return;
    pf = auto ? 2 : 1; el.dataset.t = Date.now(); el.classList.add('big'); $('#pword').innerHTML = t(U.breatheIn); announce(tx(U.breatheIn));
    clearTimeout(bt); if (auto) bt = setTimeout(pufferOut, 4000);
  }
  function pufferOut() {
    const el = $('[data-puff]'); if (!el || !pf || pf === 3) return;
    pf = 3; el.classList.remove('big'); el.classList.add('small'); $('#pword').innerHTML = t(U.breatheOut); announce(tx(U.breatheOut));
    clearTimeout(bt); bt = setTimeout(() => { pf = 0; V.n++; render('[data-focus]'); }, 6000);
  }
  document.addEventListener('pointerdown', e => { if (e.target.closest('[data-puff]') && e.isPrimary) pufferIn(false); });
  ['pointerup', 'pointercancel'].forEach(n => window.addEventListener(n, () => {
    if (pf !== 1) return;
    const el = $('[data-puff]'); if (!el) { pf = 0; return; }
    const held = Date.now() - el.dataset.t;
    if (held < 700) { pf = 2; bt = setTimeout(pufferOut, 4000 - held); } else pufferOut();
  }));
  document.addEventListener('click', e => { if (e.detail === 0 && e.target.closest('[data-puff]')) pufferIn(true); });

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
    const inside = pg === 'day' && rest[0] === 'chart' ? 'day' : rest.length && pg !== 'day' && pg !== 'check' && pg !== 'place' ? pg : HOME_OF[pg] ? 'place/' + HOME_OF[pg] : '', up = inside;
    $('#bar').innerHTML = `<div class="in">${pg === 'home' || pg === 'welcome' ? `<span class="brand"><svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="30" fill="#FFD166"/><path d="M8 40q24-24 48 0a26 26 0 0 1-48 0z" fill="#0F5C63"/><circle cx="32" cy="19" r="6" fill="#fff"/></svg>${t(U.app)}</span>` : hb('#/' + up, up ? ICON.back : ICON.home, up ? U.back : U.home)}
      <span class="sp1"></span>${synth ? `<button type="button" class="hb" id="readbtn" data-act="read" aria-pressed="false" aria-label="${esc(tx(U.read))}"><span class="bi">${ICON.sound}</span><span class="bl" aria-hidden="true">${t(U.read)}</span></button>` : ''}${pg === 'welcome' ? '' : hb('#/settings', ICON.gear, U.settings)}</div>`;
    $('#foot').innerHTML = pg === 'welcome' ? '' : `<div class="in"><a class="sos" href="#/help"><span aria-hidden="true">🛟</span> <span><b>${t(U.helpT)}</b><span class="soft">${t(U.helpD)}</span></span></a><a class="ad" href="#/adults">${t(U.adults)}</a></div>`;
    const h = $('#main h1'); document.title = (h && pg !== 'home' ? (h.querySelector('.sr') || h).textContent + '｜' : '') + '心情小島 Feelings Island';
    if (focus) { const e = $('#main ' + focus) || (fallback && $('#main ' + fallback)) || h; if (e) e.focus({ preventScroll: focus === 'h1' }); if (e && e.dataset.focus !== undefined) e.scrollIntoView({ block: 'nearest' }); }
  }
  function route() {
    hush(); clearTimeout(bt); bt = null; pf = 0; V = {};
    const p = parts(); // "not sure" has no strength step, so note it on arrival
    if (set.band && p[0] === 'check' && p[1] === 'mix' && !(S.log.length && S.log[S.log.length - 1].z === 'mix')) { S.log.push({ z: 'mix', i: 0, l: 0 }); grow('self'); }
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
