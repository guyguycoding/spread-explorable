// spread. an explorable policy round.
const $ = s => document.querySelector(s);
const $$ = s => [...document.querySelectorAll(s)];

const ROWS = [
  ['plan', 'plan'], ['adv1', 'adv 1 · burnout'], ['adv2', 'adv 2 · teachers'],
  ['da', 'childcare DA'], ['cp', 'counterplan'], ['k', 'grind K'],
];

// cards are written for this demo. not real evidence.
const SPEECHES = [
  { k: '1ac', side: 'aff', wpm: 160, real: '8:00', who: 'first affirmative constructive',
    hint: 'the aff reads its case. about normal talking speed. when you hear a tag, write it in its row under 1AC.',
    segs: [
      { id: 'a1', row: 'plan', short: 'Plan: 4-day week', tag: 'Plan: the United States should adopt a four-day school week.',
        card: 'Schools run Monday to Thursday with slightly longer days. Fridays are off for every student in the country. Same hours of learning, one more day to breathe.' },
      { id: 'a2', row: 'adv1', short: 'Adv 1: burnout', tag: 'Advantage one: student burnout is out of control.',
        card: 'Students stack homework, practice and jobs into five straight days. Sleep goes first, then grades, then mental health. A real third day of rest gives the whole system slack.' },
      { id: 'a3', row: 'adv2', short: 'Adv 2: teachers stay', tag: 'Advantage two: a four-day week keeps teachers from quitting.',
        card: 'Teachers are leaving faster than schools can hire. Districts that moved to four days used it as the perk that kept staff. Good teachers in the room move learning more than anything else.' },
    ] },
  { k: '1nc', side: 'neg', wpm: 260, real: '8:00', who: 'first negative constructive',
    hint: 'the neg makes as many arguments as it can. count them. every one needs an answer later.',
    segs: [
      { id: 'n1', row: 'da', short: 'DA: childcare costs', tag: 'Childcare DA: a free Friday means parents pay for childcare.',
        card: 'Kids still need somewhere to be on Friday. Working parents either pay for care or miss work. Low income families get hit the hardest, and they can least afford it.' },
      { id: 'n2', row: 'da', short: '→ recession', tag: 'Missed work tanks the economy into a recession.',
        card: 'Millions of parents cutting hours every Friday is a huge hit to output. Businesses lose workers every week. In a fragile economy that shock tips into recession, and recessions wreck families.' },
      { id: 'n3', row: 'cp', short: 'CP: later start', tag: 'Counterplan: later start times solve burnout without losing a day.',
        card: 'Start high school at nine. Teens get the sleep they need every day, and parents keep five days of school. It captures the best aff advantage with none of the childcare mess.' },
      { id: 'n4', row: 'k', short: 'K: grind', tag: 'Grind K: the aff treats rest as fuel for more work.',
        card: 'The plan only values a free day because it makes students more productive the other four. Rest stays a tool for output. Reject the aff and treat rest as worth something on its own.' },
      { id: 'n5', row: 'adv1', short: 'longer days = burnout', tag: 'Case: longer school days just move the burnout around.',
        card: 'Cramming five days of class into four means longer, more exhausting days. Students trade one free Friday for four days that end later. The stress just moves.' },
    ] },
  { k: '2ac', side: 'aff', wpm: 310, real: '8:00', who: 'second affirmative constructive',
    hint: 'the aff has to answer all five. watch which row stays empty.',
    segs: [
      { id: 'r1', row: 'adv1', short: 'rest day > long days', tag: 'Extend burnout: a full rest day beats four slightly longer days.',
        card: 'Their case answer counts minutes. Burnout comes from never getting a break. One full day off resets sleep and stress in a way an extra forty minutes never can.' },
      { id: 'r2', row: 'cp', short: 'Perm: do both', tag: 'Perm: do both. Later start times plus a four-day week.',
        card: 'Later start times work fine inside a four-day week. The counterplan has to compete with the plan, and this one does not.' },
      { id: 'r3', row: 'k', short: 'perm / rest good', tag: 'Perm on the K, and rest that helps you work is still good.',
        card: 'We can give students a day off now and still question the grind later. The alternative offers no path to helping a burnt out kid this year.' },
      { id: 'r4', row: 'adv2', short: 'teachers outweigh', tag: 'Teachers outweigh: a school with no teachers teaches no one.',
        card: 'Every other impact in this round depends on kids learning. Without teachers nothing else works, so even a small risk of our advantage outweighs.' },
    ] },
  { k: '2nr', side: 'neg', wpm: 350, real: '5:00', who: 'second negative rebuttal',
    hint: 'last neg speech. they go for whatever the aff dropped.',
    segs: [
      { id: 'x1', row: 'cp', alt: ['k', 'da'], short: 'kick CP + K', tag: 'Kick the counterplan and the K. The round is the childcare DA.',
        card: 'We are going for one thing. Everything else is gone. Look at your flow on the disadvantage.' },
      { id: 'x2', row: 'da', short: 'DA DROPPED. extend', tag: 'The 2AC dropped the childcare DA. Dropped arguments are true.',
        card: 'There is not one answer on childcare and not one answer on recession. They had a whole speech and said nothing. So the plan forces parents out of work and causes a recession, full stop.' },
      { id: 'x3', row: 'da', short: 'recession > case', tag: 'Recession outweighs: it is certain, and it hits everyone.',
        card: 'Their teacher advantage is a maybe. Our recession is conceded, so it is a hundred percent. A certain recession that costs parents their jobs outweighs a risk of teacher shortages, and it turns their burnout advantage too.' },
    ] },
];
const ALL = SPEECHES.flatMap(s => s.segs.map(g => ({ ...g, side: s.side, sp: s.k })));
const rowsOf = seg => [seg.row, ...(seg.alt || [])];
const LOOK = [ // how the page itself speeds up, per speech
  { cs: 21, cop: 1, cblur: 0, clh: 1.6 },
  { cs: 18, cop: .82, cblur: 0, clh: 1.42 },
  { cs: 15.5, cop: .66, cblur: .35, clh: 1.28 },
  { cs: 13.5, cop: .52, cblur: .7, clh: 1.15 },
];
const GRACE = 22; // words after a tag ends before it's gone

// ---------- shared bits ----------
let sound = true;
// my cloned voice (Fish Audio): take.mp3 = my take, time.mp3 = "time."
let clip = null;
function play(name) {
  if (!sound) return;
  if (clip) clip.pause();
  clip = new Audio('audio/' + name + '.mp3');
  clip.play().catch(() => {});
}
function toast(t) {
  const d = document.createElement('div'); d.className = 'toast'; d.textContent = t;
  document.body.appendChild(d); setTimeout(() => d.remove(), 1200);
}
const fmt = s => { s = Math.max(0, Math.ceil(s)); return Math.floor(s / 60) + ':' + String(s % 60).padStart(2, '0'); };
function stage(id) {
  $$('.stage').forEach(s => s.hidden = s.id !== id);
  document.body.classList.toggle('in-round', id === 'round');
  const k = { ballot: 'rfd', drill: '2ar', lay: 'lay' }[id];
  if (k) setOrder(k);
  window.scrollTo(0, 0);
}
function setOrder(k) {
  let past = true;
  $$('#order li').forEach(li => { const on = li.dataset.k === k; if (on) past = false; li.classList.toggle('on', on); li.classList.toggle('done', past); });
}
function setClock(who, t, wpm) { $('#who').textContent = who; $('#timer').textContent = t; $('#wpm').textContent = wpm; }

// ---------- the voice ----------
// every word gets read out by the browser's voice. the text on screen follows the voice
// word by word (onboundary). if a voice gives no word events, a timer paced off the
// voice's measured speed fills in, and each chunk re-syncs when it ends.
const VO = { ok: 'speechSynthesis' in window, list: [], k: { Samantha: 178, Daniel: 162 }, blocked: false }; // k = wpm at rate 1, measured in chrome on a mac
function loadVoices() { VO.list = speechSynthesis.getVoices(); }
if (VO.ok) { loadVoices(); speechSynthesis.addEventListener?.('voiceschanged', loadVoices); }
const PREF = {
  aff: ['Samantha', 'Microsoft Aria', 'Microsoft Jenny', 'Microsoft Zira', 'Google US English', 'Karen', 'Tessa'],
  neg: ['Daniel', 'Microsoft Guy', 'Microsoft David', 'Google UK English Male', 'Alex', 'Rishi', 'Moira'],
};
function voiceFor(side) {
  const en = VO.list.filter(v => /^en/i.test(v.lang));
  for (const n of PREF[side] || PREF.aff) { const v = en.find(v => v.name.startsWith(n)); if (v) return v; }
  return en.find(v => v.default) || en[0] || null;
}
function unlock() { // iOS only lets a page talk after a tap
  if (!VO.ok) return;
  const u = new SpeechSynthesisUtterance(' '); u.volume = 0; speechSynthesis.speak(u);
}
let ACTIVE = null;
class Reader {
  // words: array of strings. breaks: Set of indexes that start a new chunk.
  // pause: Set of indexes with a short beat before them (tags).
  constructor(o) { Object.assign(this, { breaks: new Set(), pause: new Set(), side: 'aff', rateMul: () => 1 }, o); this.pos = 0; this.tok = 0; this.n = 0; this.ms = 0; this.live = false; }
  start(from = 0) { if (ACTIVE && ACTIVE !== this) ACTIVE.stop(); ACTIVE = this; this.pos = from; this.live = true; this.chunk(); }
  halt() { this.tok++; clearInterval(this.iv); clearTimeout(this.to); clearTimeout(this.safe); if (VO.ok) speechSynthesis.cancel(); }
  stop() { this.live = false; this.halt(); }
  restart() { if (!this.live) return; this.halt(); this.chunk(); }
  real() { return this.ms ? this.n / (this.ms / 60000) : 0; }
  emit(i) { while (this.pos <= i && this.pos < this.words.length) this.onWord(this.pos++); }
  chunk() {
    if (!this.live) return;
    if (this.pos >= this.words.length) { this.live = false; return this.onDone?.(); }
    const a = this.pos; let b = a + 1;
    while (b < this.words.length && !this.breaks.has(b)) b++;
    const ws = this.words.slice(a, b), target = this.wpm * this.rateMul();
    const tok = ++this.tok; let t0 = performance.now(), done = false;
    const fin = (measure, rate, name) => {
      if (tok !== this.tok || done) return; done = true;
      clearInterval(this.iv); clearTimeout(this.to); clearTimeout(this.safe);
      this.emit(b - 1);
      const dt = performance.now() - t0; this.ms += dt; this.n += ws.length;
      if (measure && ws.length >= 5) {
        const got = ws.length / (dt / 60000) / rate, k = VO.k[name] || 175;
        VO.k[name] = Math.max(80, Math.min(420, k * .4 + got * .6));
      }
      setTimeout(() => tok === this.tok && this.chunk(), this.pause.has(b) ? 220 : 30);
    };
    const timer = (wpm, hold) => {
      clearInterval(this.iv);
      this.iv = setInterval(() => {
        if (tok !== this.tok) return clearInterval(this.iv);
        if (this.pos < b - (hold ? 1 : 0)) this.onWord(this.pos++);
        else if (!hold) fin(false);
      }, 60000 / wpm);
    };
    this.onWord(this.pos++); // first word lands with the voice
    const v = sound && VO.ok && !VO.blocked ? voiceFor(this.side) : null;
    if (!v) { t0 = performance.now(); return timer(target, false); }
    const k = VO.k[v.name] || 175, rate = Math.max(.5, Math.min(10, target / k));
    const starts = []; let c = 0; ws.forEach(w => { starts.push(c); c += w.length + 1; });
    const u = new SpeechSynthesisUtterance(ws.join(' '));
    u.voice = v; u.lang = v.lang; u.rate = rate;
    let bnd = false, began = false;
    u.onstart = () => {
      began = true; t0 = performance.now();
      this.to = setTimeout(() => { if (!bnd && tok === this.tok) timer(rate * k, true); }, 450);
    };
    u.onboundary = e => {
      if (tok !== this.tok || (e.name && e.name !== 'word')) return;
      if (!bnd) { bnd = true; clearInterval(this.iv); }
      let j = 0; while (j + 1 < starts.length && starts[j + 1] <= e.charIndex) j++;
      this.emit(a + j);
    };
    u.onend = () => {
      if (tok !== this.tok || done) return;
      // a voice that "finishes" faster than any voice can talk is broken or muted: pace with the timer
      if (performance.now() - t0 < ws.length / (target * 2.5) * 60000) {
        VO.blocked = true; clearInterval(this.iv); clearTimeout(this.to); return timer(target, false);
      }
      fin(began, rate, v.name);
    };
    u.onerror = () => { if (tok !== this.tok || done) return; VO.blocked = true; clearInterval(this.iv); clearTimeout(this.to); timer(target, false); };
    this.keep = u; // chrome drops events on utterances it garbage collects
    speechSynthesis.speak(u);
    setTimeout(() => { // speech blocked (autoplay rules): fall back to the timer for good
      if (tok === this.tok && !began && !done) { VO.blocked = true; speechSynthesis.cancel(); t0 = performance.now(); timer(target, false); }
    }, 1500);
    this.safe = setTimeout(() => { if (tok === this.tok && !done) { speechSynthesis.cancel(); fin(false); } }, ws.length / target * 60000 * 3 + 5000);
  }
}
const words = t => t.split(' ').filter(Boolean);

$('#sound').onclick = e => {
  sound = !sound; e.currentTarget.setAttribute('aria-pressed', sound);
  if (!sound && clip) clip.pause();
  if (!sound) VO.blocked = false;
  ACTIVE?.restart();
};

// ---------- cover hook ----------
const HOOK = $('#hookline').textContent;
$('#hookline').innerHTML = words(HOOK).map(w => `<span>${w}</span>`).join(' ');
$('#hookgo').onclick = () => {
  unlock();
  const sp = $$('#hookline span'), b = $('#hookgo'); b.disabled = true;
  const run = (wpm, next) => {
    sp.forEach(s => s.className = '');
    $('#hookwpm').textContent = wpm + ' wpm';
    const r = new Reader({ words: words(HOOK), wpm, side: 'neg',
      onWord: i => { sp.forEach(s => s.classList.remove('now')); sp[i].classList.add('on', 'now'); },
      onDone: () => setTimeout(next, 500) });
    r.start();
  };
  run(150, () => run(350, () => { b.disabled = false; b.textContent = '▶ again'; $('#hookwpm').textContent = 'same words. half the time.'; }));
};

// ---------- ink ----------
// flow by writing. every stroke is stored in px with the size of the box it was drawn in,
// so it can be redrawn (scaled) on the ballot copy.
const INK = [];
const SIDE = Object.fromEntries(SPEECHES.map(s => [s.k, s.side]));
function inkColor(col) { return SIDE[col] === 'neg' ? '#c42b2b' : '#2247c4'; }
function fit(cv) {
  const r = cv.getBoundingClientRect(), d = devicePixelRatio || 1;
  const w = Math.round(r.width * d), h = Math.round(r.height * d);
  if (w && h && (cv.width !== w || cv.height !== h)) { cv.width = w; cv.height = h; redraw(cv); }
}
function drawSeg(ctx, s, i, sc, d) {
  const [x0, y0] = s.pts[Math.max(0, i - 1)], [x1, y1, p] = s.pts[i];
  ctx.lineWidth = (0.9 + p * 3.2) * sc * d;
  ctx.beginPath(); ctx.moveTo(x0 * sc * d, y0 * sc * d); ctx.lineTo(x1 * sc * d + (i ? 0 : .01), y1 * sc * d); ctx.stroke();
}
function redraw(cv) {
  const ctx = cv.getContext('2d'), d = devicePixelRatio || 1;
  ctx.clearRect(0, 0, cv.width, cv.height);
  ctx.lineCap = ctx.lineJoin = 'round';
  INK.filter(s => s.row === cv.dataset.row && s.col === cv.dataset.col).forEach(s => {
    const sc = Math.min(1, cv.width / d / s.w, cv.height / d / s.h);
    ctx.strokeStyle = s.color;
    s.pts.forEach((_, i) => drawSeg(ctx, s, i, sc, d));
  });
}
function inkPad(host, row, col, onStroke) { // onStroke(stroke, phase) — null = read only
  const cv = document.createElement('canvas');
  cv.className = 'ink'; cv.dataset.row = row; cv.dataset.col = col;
  host.appendChild(cv);
  if (!onStroke) { cv.classList.add('ro'); return cv; }
  let cur = null;
  const add = ev => {
    const r = cv.getBoundingClientRect(), d = devicePixelRatio || 1;
    const p = ev.pointerType === 'mouse' || !ev.pressure ? .5 : ev.pressure;
    cur.pts.push([ev.clientX - r.left, ev.clientY - r.top, p]);
    const ctx = cv.getContext('2d'); ctx.lineCap = ctx.lineJoin = 'round'; ctx.strokeStyle = cur.color;
    drawSeg(ctx, cur, cur.pts.length - 1, 1, d);
  };
  cv.addEventListener('pointerdown', e => {
    if (e.button > 0) return;
    e.preventDefault(); try { cv.setPointerCapture(e.pointerId); } catch {} fit(cv);
    const r = cv.getBoundingClientRect();
    cur = { row, col, pts: [], w: r.width, h: r.height, color: col === 'prac' ? '#1b1b1b' : inkColor(col) };
    INK.push(cur); add(e); onStroke(cur, 'down');
  });
  cv.addEventListener('pointermove', e => { if (!cur) return; const evs = e.getCoalescedEvents?.(); (evs && evs.length ? evs : [e]).forEach(add); });
  const up = () => {
    if (!cur) return; const s = cur; cur = null;
    const xs = s.pts.map(p => p[0]), ys = s.pts.map(p => p[1]);
    if (Math.max(...xs) - Math.min(...xs) < 5 && Math.max(...ys) - Math.min(...ys) < 5) { // a click: type instead
      INK.splice(INK.indexOf(s), 1); redraw(cv); return typeIn(host, row, col, onStroke);
    }
    onStroke(s, 'up');
  };
  cv.addEventListener('pointerup', up); cv.addEventListener('pointercancel', up);
  return cv;
}
addEventListener('resize', () => $$('canvas.ink').forEach(fit));
// no pen or touchscreen? click a cell and type. laptop flowers do this in excel.
const TYPED = [];
function addTyped(host, text, col) {
  const d = document.createElement('div'); d.className = 'typed';
  d.style.color = col === 'prac' ? '#1b1b1b' : inkColor(col); d.textContent = text;
  host.appendChild(d);
}
function typeIn(host, row, col, cb) {
  const old = host.querySelector('input.tin'); if (old) return old.focus();
  const inp = Object.assign(document.createElement('input'), { className: 'tin', placeholder: 'type, then enter', autocomplete: 'off', spellcheck: false });
  host.appendChild(inp); inp.focus();
  let started = false;
  inp.addEventListener('input', () => { if (!started) { started = true; cb({ row, col }, 'type'); } });
  inp.addEventListener('keydown', e => { e.stopPropagation(); if (e.key === 'Enter' || e.key === 'Escape') inp.blur(); });
  inp.addEventListener('blur', () => {
    const v = inp.value.trim(); inp.remove();
    if (v) { TYPED.push({ row, col, text: v }); addTyped(host, v, col); }
  });
}

// ---------- practice ----------
const PRAC = [
  { tag: 'Fridays off give teens back an hour of sleep a night.',
    card: 'Districts that switched saw students sleep in on Fridays and stay rested into the week. Rested students miss less school.' },
  { tag: 'A four-day week saves districts money on buses and heat.',
    card: 'One less day of driving and heating adds up across a year. That money can go back into paying teachers.' },
];
const P = { words: [], tagOf: [], live: -1, liveEnd: 0, got: new Set(), r: null };
function practice() {
  stage('practice'); setClock('warm up', '—', '150 wpm');
  const box = $('#pstream'); box.innerHTML = ''; $('#pres').hidden = true; $('#toRound').hidden = true;
  $('#pfb').textContent = '';
  P.words = []; P.tagOf = []; P.got = new Set(); P.live = -1;
  const breaks = new Set(), pause = new Set(), tagEnd = [];
  PRAC.forEach((c, n) => {
    breaks.add(P.words.length); if (n) pause.add(P.words.length);
    words(c.tag).forEach(w => { P.words.push(w); P.tagOf.push(n); });
    tagEnd[n] = P.words.length - 1;
    breaks.add(P.words.length);
    words(c.card).forEach(w => { P.words.push(w); P.tagOf.push(-1); });
  });
  const pad = $('#ppad'); pad.querySelectorAll('canvas,.typed,.tin').forEach(x => x.remove());
  for (let i = INK.length - 1; i >= 0; i--) if (INK[i].col === 'prac') INK.splice(i, 1);
  inkPad(pad, 'prac', 'prac', (s, ph) => {
    if (ph === 'down') { s.cand = P.live; return; }
    const was = s.cand ?? P.live;
    if (was >= 0) { if (!P.got.has(was)) { P.got.add(was); $('#pfb').textContent = 'got it. that was the tag.'; box.querySelectorAll('.t')[was]?.classList.add('flowed'); } }
    else if (P.r?.live) $('#pfb').textContent = 'that\'s the evidence. wait for the next beat of silence.';
  });
  requestAnimationFrame(() => fit(pad.querySelector('canvas')));
  $('#pgo').disabled = true;
  P.r = new Reader({ words: P.words, breaks, pause, wpm: 150, side: 'aff',
    onWord: i => {
      box.querySelector('.now')?.classList.remove('now');
      if (i && pause.has(i)) box.appendChild(Object.assign(document.createElement('span'), { className: 'gap' }));
      const n = P.tagOf[i], s = Object.assign(document.createElement('span'), { className: 'w now', textContent: P.words[i] });
      if (n >= 0) {
        if (i === 0 || P.tagOf[i - 1] !== n) { box.appendChild(Object.assign(document.createElement('span'), { className: 't' })); P.live = n; P.liveEnd = tagEnd[n] + 10; }
        const t = box.querySelectorAll('.t'); t[t.length - 1].append(s, ' ');
      } else box.appendChild(s);
      if (P.live >= 0 && i > P.liveEnd) P.live = -1;
    },
    onDone: () => {
      P.live = -1; $('#pgo').disabled = false; $('#pgo').textContent = 'hear it again';
      const n = P.got.size;
      $('#pres').innerHTML = n === 2 ? '2/2. the beat of silence, then the claim. that\'s the whole trick. now it gets faster.'
        : n ? `${n}/2. listen for the short pause. the sentence right after it is the tag.` : '0/2. listen for the short pause. the sentence right after it is the tag. write a word or two the second you hear it.';
      $('#pres').hidden = false; $('#toRound').hidden = false;
    } });
  setTimeout(() => P.r.start(), 400);
}
$('#start').onclick = () => { unlock(); practice(); };
$('#pgo').onclick = () => practice();
$('#toRound').onclick = () => { P.r?.stop(); resetRound(); stage('round'); intro(0, false); };

// ---------- flow grid ----------
function buildFlow(el, live) {
  el.innerHTML = '';
  el.appendChild(Object.assign(document.createElement('div'), { className: 'hd rl', textContent: '' }));
  SPEECHES.forEach(s => {
    const h = document.createElement('div');
    h.className = 'hd ' + s.side; h.dataset.col = s.k;
    h.innerHTML = `${s.k.toUpperCase()}<small>${s.wpm} wpm</small>`;
    el.appendChild(h);
  });
  ROWS.forEach(([r, label]) => {
    el.appendChild(Object.assign(document.createElement('div'), { className: 'rl', textContent: label }));
    SPEECHES.forEach(s => {
      const c = document.createElement('div');
      c.className = 'cell'; c.dataset.row = r; c.dataset.col = s.k;
      el.appendChild(c);
      inkPad(c, r, s.k, live ? (st, ph) => inked(st, ph) : null);
      TYPED.filter(t => t.row === r && t.col === s.k).forEach(t => addTyped(c, t.text, s.k));
    });
  });
  requestAnimationFrame(() => el.querySelectorAll('canvas.ink').forEach(fit));
}
const cell = (el, row, col) => el.querySelector(`.cell[data-row="${row}"][data-col="${col}"]`);
function note(el, seg, cls = '') {
  const d = document.createElement('div');
  d.className = `n ${seg.side} ${cls}`; d.textContent = seg.short; d.dataset.id = seg.id;
  cell(el, seg.row, seg.sp).appendChild(d);
  return d;
}
// ink in a row while that row's tag is still live = you flowed it
function inked(s, ph) {
  if (!R.running || s.col !== SPEECHES[R.i].k) return;
  const live = () => R.tags.find(t => t.state === 'live' && rowsOf(t.seg).includes(s.row));
  if (ph === 'down') { s.cand = live(); return; } // counts from the moment the pen lands
  const tg = s.cand || live();
  if (tg) flow(tg);
}

// ---------- the round ----------
const R = { i: 0, words: [], tags: [], breaks: null, pause: null, shown: 0, running: false, slowUntil: 0, clears: 2, flowed: new Set(), prep: 20, cd: 0, rd: null, real: {}, redo: false, first: null };
const flowEl = $('#flow'), stream = $('#stream'), ov = $('#overlay');

function resetRound() {
  R.rd?.stop(); clearInterval(R.cd);
  for (let i = INK.length - 1; i >= 0; i--) if (INK[i].col !== 'prac') INK.splice(i, 1);
  TYPED.length = 0;
  Object.assign(R, { i: 0, flowed: new Set(), prep: 20, running: false, real: {}, redo: false });
  buildFlow(flowEl, true);
}

function prepare(i) {
  const sp = SPEECHES[i];
  Object.assign(R, { i, shown: 0, words: [], tags: [], clears: 2, slowUntil: 0, breaks: new Set(), pause: new Set() });
  sp.segs.forEach((g, n) => {
    const seg = { ...g, side: sp.side, sp: sp.k };
    R.breaks.add(R.words.length); if (n) R.pause.add(R.words.length);
    const tag = { seg, start: R.words.length, end: 0, el: null, state: 'wait' };
    words(g.tag).forEach(w => R.words.push({ w, tag }));
    tag.end = R.words.length - 1;
    R.tags.push(tag);
    R.breaks.add(R.words.length);
    words(g.card).forEach(w => R.words.push({ w }));
  });
  stream.innerHTML = '';
  const L = LOOK[i]; document.body.dataset.speed = i;
  const st = document.documentElement.style;
  st.setProperty('--cs', L.cs + 'px'); st.setProperty('--cop', L.cop); st.setProperty('--cblur', L.cblur + 'px'); st.setProperty('--clh', L.clh);
  $('#pside').textContent = sp.side; $('#pside').className = sp.side;
  $('#pname').textContent = sp.k.toUpperCase() + ' · ' + sp.who;
  $('#phint').textContent = 'write each tag in its row, or click a cell and type';
  $$('#flow .hd').forEach(h => h.classList.toggle('live', h.dataset.col === sp.k));
  $$('#flow .cell').forEach(c => c.classList.toggle('col-live', c.dataset.col === sp.k));
  setOrder(sp.k);
  setClock(sp.k + ' · ' + sp.side, fmt(R.words.length / sp.wpm * 60), sp.wpm + ' wpm');
  const h = flowEl.querySelector(`.hd[data-col="${sp.k}"]`);
  const wrap = $('#flowwrap'); wrap.scrollLeft = Math.max(0, h.offsetLeft - (innerWidth < 700 ? 62 : 96) - 10);
}

function intro(i, auto, hint) {
  const sp = SPEECHES[i];
  prepare(i);
  ov.hidden = false;
  ov.innerHTML = `
    ${auto ? '<p class="meta time">TIME.</p>' : ''}
    <h3 class="${sp.side === 'aff' ? 'affc' : 'negc'}">${sp.k.toUpperCase()}: ${sp.who}</h3>
    <p class="meta">${sp.side} · ${sp.wpm} wpm · real speech ${sp.real}, here ${fmt(R.words.length / sp.wpm * 60)}</p>
    <p>${hint || sp.hint}</p>
    <div class="row"><button class="go" id="ovgo">${auto ? 'start now' : 'start the ' + sp.k.toUpperCase()}</button>
    ${auto ? `<button id="ovprep">take prep (${R.prep}s left)</button><span class="meta" id="ovcd"></span>` : ''}</div>`;
  $('#ovgo').onclick = go;
  if (auto) {
    let n = 6;
    const tickCd = () => { $('#ovcd').textContent = `starts in ${n}…`; if (n-- <= 0) go(); };
    tickCd(); R.cd = setInterval(tickCd, 1000);
    $('#ovprep').onclick = e => {
      clearInterval(R.cd);
      const b = e.currentTarget; b.disabled = true;
      if (R.prep <= 0) { $('#ovcd').textContent = 'no prep left. starting.'; setTimeout(go, 800); return; }
      $('#ovcd').textContent = `prep running: ${R.prep}s. look at your flow.`;
      R.cd = setInterval(() => {
        R.prep--; $('#ovcd').textContent = `prep running: ${R.prep}s. look at your flow.`;
        if (R.prep <= 0) { clearInterval(R.cd); $('#ovcd').textContent = 'prep is gone.'; setTimeout(go, 700); }
      }, 1000);
    };
  }
  setTimeout(() => $('#ovgo')?.focus(), 50);
}

function go() {
  clearInterval(R.cd);
  if (ov.hidden && R.running) return;
  ov.hidden = true; R.running = true;
  $('#clear').disabled = false; $('#clear').textContent = 'clear! ×2';
  const sp = SPEECHES[R.i];
  R.rd = new Reader({ words: R.words.map(w => w.w), breaks: R.breaks, pause: R.pause, wpm: sp.wpm, side: sp.side,
    rateMul: () => performance.now() < R.slowUntil ? .7 : 1,
    onWord: show, onDone: () => setTimeout(endSpeech, 900) });
  R.rd.start();
}

function show(i) {
  const w = R.words[i];
  stream.querySelector('.now')?.classList.remove('now');
  if (i && R.pause.has(i)) stream.appendChild(Object.assign(document.createElement('span'), { className: 'gap' }));
  const s = Object.assign(document.createElement('span'), { className: 'w now', textContent: w.w });
  if (w.tag) {
    const tg = w.tag;
    if (i === tg.start) {
      tg.el = document.createElement('span');
      tg.el.className = 't ' + tg.seg.side; tg.state = 'live';
      stream.appendChild(tg.el);
    } else tg.el.append(' ');
    tg.el.appendChild(s);
  } else stream.appendChild(s);
  while (stream.children.length > 120) {
    const f = stream.firstChild;
    const tg = R.tags.find(t => t.el === f); if (tg && tg.state === 'live') gone(tg);
    f.remove();
  }
  R.shown = i + 1;
  expire(i);
  const sp = SPEECHES[R.i], real = R.rd?.real();
  $('#timer').textContent = fmt((R.words.length - R.shown) / (real || sp.wpm) * 60);
  if (real) { $('#wpm').textContent = Math.round(real) + ' wpm'; $('#wpm').title = `target ${sp.wpm}, your browser's voice is really doing ${Math.round(real)}`; }
}

function expire(at) { R.tags.forEach(tg => { if (tg.state === 'live' && at - tg.end > GRACE) gone(tg); }); }
function gone(tg) { tg.state = 'gone'; tg.el.classList.add('gone'); }

function flow(tg) {
  if (!tg || tg.state === 'flowed' || tg.state === 'wait') return;
  tg.state = 'flowed'; tg.el.classList.add('flowed');
  R.flowed.add(tg.seg.id);
}

function endSpeech() {
  if (!R.running) return;
  R.running = false;
  const sp = SPEECHES[R.i];
  R.real[sp.k] = Math.round(R.rd.real());
  R.tags.forEach(tg => tg.state === 'live' && gone(tg));
  $('#clear').disabled = true;
  play('time');
  if (R.redo) {
    ov.hidden = false;
    ov.innerHTML = `<p class="meta time">TIME.</p><h3>that's the 2NR, again.</h3><div class="row"><button class="go" id="ovgo">see the difference →</button></div>`;
    $('#ovgo').onclick = payoff; $('#ovgo').focus();
    return;
  }
  if (sp.k === '2ac') markEmpty();
  if (R.i < SPEECHES.length - 1) intro(R.i + 1, true);
  else {
    ov.hidden = false;
    ov.innerHTML = `<p class="meta time">TIME. that's the round.</p><h3>sign the ballot.</h3>
      <p>look at your flow one last time. who won?</p><div class="row"><button class="go" id="ovgo">write the rfd →</button></div>`;
    $('#ovgo').onclick = ballot; $('#ovgo').focus();
  }
}

const hasInk = (row, col) => INK.some(s => s.row === row && s.col === col) || TYPED.some(t => t.row === row && t.col === col);
function markEmpty() { // empty 2AC cell next to a written-on 1NC cell = looks like a drop
  ROWS.forEach(([r]) => {
    if (hasInk(r, '1nc') && !hasInk(r, '2ac')) cell(flowEl, r, '2ac').classList.add('empty-q');
  });
}

$('#clear').onclick = () => {
  if (!R.running || R.clears <= 0) return;
  R.clears--; R.slowUntil = performance.now() + 4000;
  $('#clear').textContent = R.clears ? 'clear! ×1' : 'clear! ×0';
  $('#clear').disabled = !R.clears;
  $('#clear').classList.add('flash'); setTimeout(() => $('#clear').classList.remove('flash'), 4000);
  toast('CLEAR!');
  R.rd.restart();
  setTimeout(() => R.running && R.rd.restart(), 4050);
};

$('#home').onclick = e => {
  e.preventDefault(); R.running = false; D.running = false; micOff(); ACTIVE?.stop(); clearInterval(R.cd); if (clip) clip.pause();
  stage('cover'); setOrder(''); setClock('pre-round', '0:00', '— wpm');
};

// ---------- ballot ----------
function ballot() {
  stage('ballot');
  setClock('rfd', '0:00', '');
  const f = R.flowed;
  R.first = new Set(f);
  const da1 = f.has('n1') || f.has('n2');
  const ext = f.has('x2') || f.has('x3');
  let neg = false, why;
  if (!da1) why = `on your flow the childcare DA shows up for the first time in the 2NR. you can't vote on a brand new argument in the last rebuttal, so it's out. the aff's case is the only offense left.`;
  else if (!ext) why = `the DA is in your 1NC column, but you never caught the 2NR going for it. an argument that isn't extended is out of the round.`;
  else { neg = true; why = `1NC read a childcare DA. look at the 2AC column on that row: empty. the 2NR extended it. dropped arguments are true, so the plan causes a recession, and a certain recession outweighs a maybe teacher shortage.`; }
  $('#verdict').innerHTML = `you vote <span class="${neg ? 'negc' : 'affc'}">${neg ? 'neg' : 'aff'}</span>.`;
  let extra = '';
  if (f.has('n3') && !f.has('r2')) extra += `<p>you also missed the perm, so on your flow the counterplan looked dropped too. lucky the neg kicked it.</p>`;
  if (neg) extra += `<p>that's the strategy working. the 1NC made 5 arguments, the 2AC got to 4. one drop, round over.</p>`;
  else extra += `<p>on a full flow this round goes <b class="negc">neg</b>: the aff really did drop the DA. the neg spread the aff out of it, and the speed spread you out of seeing it.</p>`;
  $('#rfd').innerHTML = `<p class="hand">${why}</p>${extra}`;

  // comprehension collapse, from your own flow
  const rows = SPEECHES.map(s => ({ s, n: s.segs.filter(g => f.has(g.id)).length, of: s.segs.length }));
  $('#bars').innerHTML = rows.map(r => `<div class="bar"><span>${r.s.k.toUpperCase()} · ${r.s.wpm}</span><i data-w="${r.n / r.of * 100}"></i><span>${r.n}/${r.of}</span></div>`).join('');
  requestAnimationFrame(() => setTimeout(() => $$('#bars i').forEach(i => i.style.width = i.dataset.w + '%'), 60));
  const first = rows[0].n / rows[0].of, last = rows[3].n / rows[3].of;
  const real = SPEECHES.map(s => R.real[s.k]).every(Boolean) ? ` (your browser's voice really hit ${SPEECHES.map(s => R.real[s.k]).join(', ')} wpm.)` : '';
  $('#barnote').textContent = (last < first
    ? `you caught ${Math.round(first * 100)}% at 160 wpm and ${Math.round(last * 100)}% at 350. that drop is exactly what the neg is betting on, for the other team and for you.`
    : `you held on at 350 wpm. most new judges don't. real rounds are 8 minutes of this, times six speeches.`) + real;

  // copy of your flow: your ink, plus a small check for each tag it counted
  const copy = document.createElement('div'); copy.className = 'flow';
  const fc = $('#flowcopy'); fc.innerHTML = ''; fc.appendChild(copy);
  buildFlow(copy, false);
  ALL.forEach(seg => { if (f.has(seg.id)) note(copy, seg, 'caught'); });
  $('#ghosts').checked = false;
  $('#ghosts').onchange = e => {
    copy.querySelectorAll('.ghost').forEach(n => n.remove());
    if (e.target.checked) ALL.forEach(seg => { if (!f.has(seg.id)) note(copy, seg, 'ghost'); });
  };
  arms();
}

// ---------- arms race ----------
function arms() {
  const neg = +$('#neg').value;
  $('#negv').textContent = neg;
  const args = Math.floor(neg * 8 / 150), answers = 6, need = Math.ceil(args * 25 / 10) * 10;
  $('#dots').innerHTML = Array.from({ length: args }, (_, i) => i < answers ? '<b class="ans" title="answered">✓</b>' : '<b class="drop" title="dropped">!</b>').join('');
  $('#armsnote').textContent = args > answers
    ? `${args} arguments. a 2AC at 150 wpm answers ${answers}. ${args - answers} dropped. to answer all ${args}, the 2AC needs ${need} wpm.`
    : `${args} arguments. a 2AC at 150 wpm answers all of them. speed the 1NC up.`;
}
$('#neg').oninput = arms;
$('#toDrill').onclick = () => { stage('drill'); setClock('2ar · you', '0:20', $('#dw').value + ' wpm'); dSetup(); $('#redores').hidden = true; };

// ---------- drill ----------
const DRILL = 'Extend teachers. They never answered retention, so it is conceded. A school with no teachers teaches no one. Their recession is a guess; ours is a generation of kids. Even if you buy the DA, districts already run Friday programs, so parents are covered. Weigh it. Probability, magnitude, timeframe. We win all three. Vote aff.';
const TIPS = {
  normal: 'breathing: breathe from your stomach, at commas and periods, and before every tag. a mid-sentence breath counts as a gasp and cuts the judge\'s flow in half.',
  pen: 'pen drill: put a pen sideways in your teeth and read it anyway. hit every consonant and stay loud. it makes your tongue and lips work twice as hard, so when the pen comes out you sound way clearer. costs more air too.',
  back: 'backwards: the card is reversed word by word. you can\'t lean on meaning to guess the next word, so you have to actually say each one. great for clarity at speed.',
};
const D = { mode: 'normal', words: [], spans: [], pos: 0, shown: 0, air: 100, breathing: false, running: false, left: 20, last: 0, clean: 0, gasp: 0, lost: 0, said: 0, raf: 0 };
function dSetup() {
  cancelAnimationFrame(D.raf);
  let w = DRILL.split(' ');
  if (D.mode === 'back') w = w.reverse();
  D.words = w.concat(w); // loops if you're fast
  const box = $('#dtext'); box.innerHTML = ''; box.className = 'dtext ' + D.mode;
  D.spans = D.words.map(t => { const s = document.createElement('span'); s.textContent = t + ' '; box.appendChild(s); return s; });
  Object.assign(D, { pos: 0, shown: 0, air: 100, breathing: false, running: false, left: 20, last: 0, clean: 0, gasp: 0, lost: 0, said: 0 });
  $('#mtip').textContent = TIPS[D.mode];
  $('#air').style.height = '100%'; $('#air').classList.remove('low');
  $('#dclock').textContent = '0:20'; $('#dres').hidden = true;
  $('#breathe').disabled = true; $('#dgo').disabled = false; $('#dgo').textContent = 'start · 20s';
}
$$('.modes button').forEach(b => b.onclick = () => {
  $$('.modes button').forEach(x => x.setAttribute('aria-pressed', x === b));
  D.mode = b.dataset.m; dSetup();
});
$('#dw').oninput = e => { $('#dwv').textContent = e.target.value; $('#wpm').textContent = e.target.value + ' wpm'; };
// ---------- the mic: the drill listens to you ----------
// nothing is recorded or sent. a tiny audio worklet tracks loudness on the audio clock,
// counts syllable bursts (loudness peaks, then dips), and silence is your breath.
// words = syllables / syllables-per-word of this card.
const MIC = { on: false, stream: null, ctx: null, node: null, src: null, thr: .03, env: 0, syl: 0, quiet: 0 };
const SPW = (() => {
  const w = DRILL.split(' ');
  return w.reduce((n, x) => n + Math.max(1, (x.toLowerCase().replace(/[^a-z]/g, '').replace(/e$/, '').match(/[aeiouy]+/g) || []).length), 0) / w.length;
})();
const SYL = `class Syl extends AudioWorkletProcessor {
  constructor() { super(); this.env = 0; this.pk = 0; this.vl = 0; this.up = true; this.n = 0; this.thr = 9; this.last = 0; this.t = 0;
    this.port.onmessage = e => { this.thr = e.data; this.n = 0; }; }
  process(inp) {
    const ch = inp[0] && inp[0][0]; if (!ch) return true;
    let q = 0; for (let i = 0; i < ch.length; i++) q += ch[i] * ch[i];
    const r = Math.sqrt(q / ch.length), dt = ch.length / sampleRate;
    this.env += (r - this.env) * Math.min(1, dt / .025); this.t += dt;
    if (this.up) {
      if (this.env > this.pk) this.pk = this.env;
      else if (this.env < this.pk * .72 && this.pk > this.thr * 1.3 && this.t - this.last > .07) { this.n++; this.last = this.t; this.up = false; this.vl = this.env; }
    } else {
      if (this.env < this.vl) this.vl = this.env;
      else if (this.env > this.vl * 1.3 + .002) { this.up = true; this.pk = this.env; }
    }
    if ((Math.round(this.t / dt) & 7) === 0) this.port.postMessage([this.env, this.n]);
    return true;
  }
}
registerProcessor('syl', Syl);`;
async function micOn(src) { // src: any AudioNode (for testing); default is the real mic
  MIC.ctx = MIC.ctx || new (window.AudioContext || window.webkitAudioContext)();
  await MIC.ctx.resume();
  if (!MIC.loaded) { await MIC.ctx.audioWorklet.addModule(URL.createObjectURL(new Blob([SYL], { type: 'text/javascript' }))); MIC.loaded = true; }
  if (!src) {
    MIC.stream = await navigator.mediaDevices.getUserMedia({ audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true } });
    src = MIC.ctx.createMediaStreamSource(MIC.stream);
  }
  MIC.src = src;
  MIC.node = new AudioWorkletNode(MIC.ctx, 'syl');
  MIC.node.port.onmessage = e => { MIC.env = e.data[0]; MIC.syl = e.data[1]; };
  src.connect(MIC.node); MIC.node.connect(MIC.ctx.destination); // outputs silence; keeps it running
  let sum = 0, n = 0; const t0 = performance.now(); // a second of room noise
  while (performance.now() - t0 < 1000) { await new Promise(r => setTimeout(r, 30)); sum += MIC.env; n++; }
  MIC.thr = Math.max(.012, sum / n * 3);
  MIC.node.port.postMessage(MIC.thr);
  Object.assign(MIC, { syl: 0, quiet: 0, on: true });
}
function micOff() {
  MIC.stream?.getTracks().forEach(t => t.stop()); MIC.stream = null;
  try { MIC.src?.disconnect(MIC.node); } catch {} MIC.node?.disconnect(); MIC.node?.port.close(); MIC.node = null; MIC.on = false;
}
function micStep() { // true while you're talking
  $('#miclvl').style.width = Math.min(100, MIC.env / (MIC.thr * 4) * 100) + '%';
  return MIC.env > MIC.thr;
}
function setMic() {
  $('#dmic').setAttribute('aria-pressed', D.mic); $('#dmic').textContent = D.mic ? 'mic: on' : 'mic: off';
  $('#microw').hidden = !D.mic;
}
$('#dmic').onclick = () => { if (D.running) return; D.mic = !D.mic; setMic(); };
$('#dgo').onclick = async () => {
  dSetup(); $('#dgo').disabled = true;
  if (D.mic) {
    $('#mtip').textContent = 'stay quiet for a second. measuring the room…';
    try { await micOn(); $('#mtip').textContent = 'go. read it out loud. stop talking to breathe.'; }
    catch { D.mic = false; setMic(); toast('no mic'); $('#mtip').textContent = TIPS[D.mode]; }
  }
  D.running = true; D.last = 0; D.t0 = performance.now(); $('#breathe').disabled = D.mic;
  D.raf = requestAnimationFrame(dtick);
};
function dtick(t) {
  if (!D.running) return;
  const dt = D.last ? Math.min(1000, t - D.last) : 0; D.last = t;
  D.left -= dt / 1000;
  if (D.mic && MIC.on) {
    if (micStep()) { MIC.quiet = 0; breath(false); }
    else if ((MIC.quiet += dt) > 260) breath(true);
    const el = (performance.now() - D.t0) / 60000;
    if (el > .04) $('#wpm').textContent = Math.round(D.said / el) + ' wpm';
  }
  if (D.breathing) D.air = Math.min(100, D.air + dt * .085);
  else {
    if (D.mic && MIC.on) D.pos = Math.max(D.pos, MIC.syl / SPW); // your mouth is the highlighter
    else D.pos += dt * +$('#dw').value / 60000;
    while (D.shown < Math.floor(D.pos) && D.shown < D.spans.length) {
      const s = D.spans[D.shown++];
      D.spans.forEach(x => x.classList.remove('now'));
      D.air -= D.mode === 'pen' ? 3.2 : 2.4;
      if (D.air <= 0) { D.air = 0; s.classList.add('lost'); D.lost++; }
      else { s.classList.add('said', 'now'); D.said++; }
      const box = $('#dtext'); if (s.offsetTop - box.offsetTop > box.clientHeight - 40) box.scrollTop = s.offsetTop - box.offsetTop - 40;
    }
  }
  $('#air').style.height = D.air + '%'; $('#air').classList.toggle('low', D.air < 25);
  $('#dclock').textContent = $('#timer').textContent = fmt(D.left);
  if (D.left <= 0 || D.shown >= D.spans.length) return dEnd();
  D.raf = requestAnimationFrame(dtick);
}
function breath(on) {
  if (!D.running || on === D.breathing) return;
  D.breathing = on; $('#breathe').classList.toggle('on', on);
  if (on) {
    const prev = D.spans[D.shown - 1];
    const ok = !prev || /[.,;:]\s$/.test(prev.textContent) || D.mode === 'back';
    if (ok) { D.clean++; prev?.classList.add('br'); } else { D.gasp++; prev?.classList.add('gs'); toast('gasp'); }
  }
}
const bb = $('#breathe');
bb.addEventListener('pointerdown', e => { e.preventDefault(); breath(true); });
['pointerup', 'pointerleave', 'pointercancel'].forEach(ev => bb.addEventListener(ev, () => breath(false)));
document.addEventListener('keydown', e => { if (!$('#drill').hidden && e.code === 'Space' && D.running) { e.preventDefault(); breath(true); } });
document.addEventListener('keyup', e => { if (!$('#drill').hidden && e.code === 'Space') breath(false); });
function dEnd() {
  D.running = false; breath(false); $('#breathe').disabled = true; $('#dgo').disabled = false; $('#dgo').textContent = 'again · 20s';
  const heard = D.mic && MIC.on; micOff();
  const wpm = Math.round(D.said / ((performance.now() - D.t0) / 60000));
  const lines = [heard
    ? `your mouth: about <b>${wpm} wpm</b> (target ${$('#dw').value}). <b>${D.said}</b> words the judge heard, <b>${D.lost}</b> lost to no air.`
    : `<b>${D.said}</b> words the judge heard (${wpm} wpm real), <b>${D.lost}</b> lost to no air.`, `breaths: <b>${D.clean}</b> clean, <b>${D.gasp}</b> gasps.`];
  if (heard && wpm > +$('#dw').value + 20) lines.push('faster than the target. is every word still landing? enunciation first.');
  if (D.lost > 5) lines.push('you ran dry. breathe earlier, at every period, before you need it.');
  else if (D.gasp > D.clean) lines.push('you breathed mid-sentence a lot. plan breaths at punctuation.');
  else lines.push('clean. bump it 10 wpm, but only if every word still lands. enunciation first.');
  $('#dres').innerHTML = lines.join('<br>'); $('#dres').hidden = false;
}
$('#hear').onclick = () => { ACTIVE?.stop(); play('take'); };

// ---------- payoff: re-flow the 2NR ----------
$('#redoGo').onclick = () => {
  D.running = false; micOff(); unlock();
  for (let i = INK.length - 1; i >= 0; i--) if (INK[i].col === '2nr') INK.splice(i, 1);
  for (let i = TYPED.length - 1; i >= 0; i--) if (TYPED[i].col === '2nr') TYPED.splice(i, 1);
  SPEECHES[3].segs.forEach(g => R.flowed.delete(g.id));
  stage('round'); R.redo = true;
  buildFlow(flowEl, true);
  intro(3, false, 'same 2NR, same 350. you\'ve drilled since. write every tag you hear.');
};
function payoff() {
  R.redo = false;
  stage('drill');
  const segs = SPEECHES[3].segs, of = segs.length;
  const before = segs.filter(g => R.first?.has(g.id)).length, after = segs.filter(g => R.flowed.has(g.id)).length;
  $('#redobars').innerHTML = [['before', before], ['after', after]].map(([l, n]) => `<div class="bar"><span>2NR ${l}</span><i data-w="${n / of * 100}"></i><span>${n}/${of}</span></div>`).join('');
  requestAnimationFrame(() => setTimeout(() => $$('#redobars i').forEach(i => i.style.width = i.dataset.w + '%'), 60));
  $('#redonote').textContent = (after > before
    ? `${before} → ${after}. part of that is the drills. part is you knew what was coming. that counts too: good flowers know the arguments before they're read.`
    : after === of ? `${of}/${of} both times. you can judge on the national circuit.`
    : `${before} → ${after}. 350 is brutal. most debaters take a season to flow it clean.`);
  $('#redores').hidden = false;
  setTimeout(() => $('#redo').scrollIntoView({ block: 'center' }), 50);
}

// ---------- lay judge ----------
const NR = SPEECHES[3].segs.map(g => g.tag + ' ' + g.card).join(' ');
function layPrep() {
  $('#slow').innerHTML = words(NR).map(w => `<span class="w">${w}</span>`).join(' ');
  $('#layballot').hidden = true; $('#split').hidden = true; $('#slowgo').disabled = false;
  $('#slowgo').textContent = 'play the 2NR at 350 wpm';
}
$('#toLay').onclick = () => { D.running = false; micOff(); stage('lay'); setClock('lay judge', '—', '350 wpm'); layPrep(); };
$('#slowgo').onclick = () => {
  unlock();
  const ws = $$('#slow .w'); $('#slowgo').disabled = true;
  ws.forEach(w => w.classList.remove('on'));
  $('#slow').scrollIntoView({ block: 'center' });
  const breaks = new Set(); let n = 0;
  SPEECHES[3].segs.forEach(g => { breaks.add(n); n += words(g.tag).length; breaks.add(n); n += words(g.card).length; });
  const r = new Reader({ words: words(NR), breaks, wpm: 350, side: 'neg',
    onWord: i => { if (i) ws[i - 1].classList.remove('now'); ws[i].classList.add('on', 'now'); },
    onDone: () => {
      ws.forEach(w => w.classList.remove('now'));
      $('#layballot').hidden = false; $('#split').hidden = false; $('#slowgo').disabled = false; $('#slowgo').textContent = 'play it again';
    } });
  r.start();
};
$$('.vote button').forEach(b => b.onclick = () => {
  $$('.vote button').forEach(x => x.setAttribute('aria-pressed', x === b));
  $('#voteres').textContent = b.dataset.v === 'skill'
    ? 'fair. it takes real work and a lot of prep. just know the price: every lay judge and every listener who can\'t keep up.'
    : 'fair. a lot of circuits agree, and some formats ban it. but on the national circuit, the team that won\'t spread usually gets spread out.';
});
$('#again').onclick = () => { $('#start').click(); };
