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
    hint: 'the aff reads its case. this is about normal talking speed. warm up: the first line of each card is the tag. tap it to flow it.',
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
      { id: 'x1', row: 'cp', short: 'kick CP + K', tag: 'Kick the counterplan and the K. The round is the childcare DA.',
        card: 'We are going for one thing. Everything else is gone. Look at your flow on the disadvantage.' },
      { id: 'x2', row: 'da', short: 'DA DROPPED. extend', tag: 'The 2AC dropped the childcare DA. Dropped arguments are true.',
        card: 'There is not one answer on childcare and not one answer on recession. They had a whole speech and said nothing. So the plan forces parents out of work and causes a recession, full stop.' },
      { id: 'x3', row: 'da', short: 'recession > case', tag: 'Recession outweighs: it is certain, and it hits everyone.',
        card: 'Their teacher advantage is a maybe. Our recession is conceded, so it is a hundred percent. A certain recession that costs parents their jobs outweighs a risk of teacher shortages, and it turns their burnout advantage too.' },
    ] },
];
const ALL = SPEECHES.flatMap(s => s.segs.map(g => ({ ...g, side: s.side, sp: s.k })));
const CLIP = Object.fromEntries(ALL.map((g, i) => [g.id, 't' + (i + 1)]));
const LOOK = [ // how the page itself speeds up, per speech
  { cs: 21, cop: 1, cblur: 0, clh: 1.6 },
  { cs: 18, cop: .82, cblur: 0, clh: 1.42 },
  { cs: 15.5, cop: .66, cblur: .35, clh: 1.28 },
  { cs: 13.5, cop: .52, cblur: .7, clh: 1.15 },
];
const GRACE = 22; // words after a tag ends before it's gone

// ---------- shared bits ----------
let sound = true;
// Lakshya's cloned voice (Fish Audio). t1..t15 = the tags in speech order.
let clip = null;
function play(name, rate = 1) {
  if (!sound) return;
  if (clip) clip.pause();
  clip = new Audio('audio/' + name + '.mp3');
  clip.preservesPitch = true;
  clip.playbackRate = Math.max(1, Math.min(2.5, rate));
  clip.play().catch(() => {});
}
function say(text, rate = 1) {
  if (!sound || !('speechSynthesis' in window)) return;
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.rate = Math.max(.8, Math.min(2, rate)); u.lang = 'en-US';
  speechSynthesis.speak(u);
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

$('#sound').onclick = e => { sound = !sound; e.currentTarget.setAttribute('aria-pressed', sound); if (!sound && clip) clip.pause(); };

// ---------- flow grid ----------
function buildFlow(el) {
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
    });
  });
}
const cell = (el, row, col) => el.querySelector(`.cell[data-row="${row}"][data-col="${col}"]`);
function note(el, seg, cls = '') {
  const d = document.createElement('div');
  d.className = `n ${seg.side} ${cls}`; d.textContent = seg.short; d.dataset.id = seg.id;
  cell(el, seg.row, seg.sp).appendChild(d);
  return d;
}

// ---------- the round ----------
const R = { i: 0, pos: 0, shown: 0, words: [], tags: [], raf: 0, last: 0, running: false, slowUntil: 0, clears: 2, flowed: new Set(), prep: 20, cd: 0, ended: false };
const flowEl = $('#flow'), stream = $('#stream'), ov = $('#overlay');

function resetRound() {
  cancelAnimationFrame(R.raf); clearInterval(R.cd);
  Object.assign(R, { i: 0, flowed: new Set(), prep: 20, running: false });
  buildFlow(flowEl);
}

function prepare(i) {
  const sp = SPEECHES[i];
  R.i = i; R.pos = 0; R.shown = 0; R.words = []; R.tags = []; R.clears = 2; R.ended = false; R.slowUntil = 0;
  sp.segs.forEach((g, n) => {
    const seg = { ...g, side: sp.side, sp: sp.k };
    if (n) R.words.push({ gap: true });
    const start = R.words.length;
    const tag = { seg, start, end: 0, el: null, state: 'wait' };
    g.tag.split(' ').forEach(w => R.words.push({ w, tag }));
    tag.end = R.words.length - 1;
    R.tags.push(tag);
    g.card.split(' ').forEach(w => R.words.push({ w }));
  });
  stream.innerHTML = '';
  const L = LOOK[i]; document.body.dataset.speed = i;
  const st = document.documentElement.style;
  st.setProperty('--cs', L.cs + 'px'); st.setProperty('--cop', L.cop); st.setProperty('--cblur', L.cblur + 'px'); st.setProperty('--clh', L.clh);
  $('#pside').textContent = sp.side; $('#pside').className = sp.side;
  $('#pname').textContent = sp.k.toUpperCase() + ' · ' + sp.who;
  $('#phint').textContent = 'tap a tag to flow it · space/F';
  $$('#flow .hd').forEach(h => h.classList.toggle('live', h.dataset.col === sp.k));
  $$('#flow .cell').forEach(c => c.classList.toggle('col-live', c.dataset.col === sp.k));
  setOrder(sp.k);
  const secs = R.words.filter(w => !w.gap).length / sp.wpm * 60;
  setClock(sp.k + ' · ' + sp.side, fmt(secs), sp.wpm + ' wpm');
  // keep the live column in view
  const h = flowEl.querySelector(`.hd[data-col="${sp.k}"]`);
  const wrap = $('#flowwrap'); wrap.scrollLeft = Math.max(0, h.offsetLeft - (innerWidth < 700 ? 62 : 96) - 10);
}

function intro(i, auto) {
  const sp = SPEECHES[i];
  prepare(i);
  const realSecs = R.words.filter(w => !w.gap).length / sp.wpm * 60;
  ov.hidden = false;
  ov.innerHTML = `
    ${auto ? '<p class="meta time">TIME.</p>' : ''}
    <h3 class="${sp.side === 'aff' ? 'affc' : 'negc'}">${sp.k.toUpperCase()}: ${sp.who}</h3>
    <p class="meta">${sp.side} · ${sp.wpm} wpm · real speech ${sp.real}, here ${fmt(realSecs)}</p>
    <p>${sp.hint}</p>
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
  ov.hidden = true;
  R.running = true; R.last = 0;
  $('#clear').disabled = false; $('#clear').textContent = 'clear! ×2';
  cancelAnimationFrame(R.raf); R.raf = requestAnimationFrame(tick);
}

function rate(t) { return SPEECHES[R.i].wpm * (t < R.slowUntil ? .7 : 1); }

function tick(t) {
  if (!R.running) return;
  const dt = R.last ? Math.min(1000, t - R.last) : 0; R.last = t;
  const sp = SPEECHES[R.i];
  R.pos += dt * rate(t) / 60000;
  while (R.shown < R.words.length && R.shown < Math.floor(R.pos) + 1) show(R.shown++);
  const total = R.words.length;
  const left = Math.max(0, (total - R.pos) / sp.wpm * 60);
  $('#timer').textContent = fmt(left);
  $('#timer').classList.toggle('low', left < 5 && left > 0);
  expire(R.shown - 1);
  if (R.pos >= total + sp.wpm / 60 * 1.6) return endSpeech();
  R.raf = requestAnimationFrame(tick);
}

function show(i) {
  const w = R.words[i];
  stream.querySelector('.now')?.classList.remove('now');
  if (w.gap) { stream.appendChild(Object.assign(document.createElement('span'), { className: 'gap' })); return; }
  if (w.tag) {
    const tg = w.tag;
    if (i === tg.start) {
      tg.el = document.createElement('button');
      tg.el.className = 't ' + tg.seg.side; tg.state = 'live';
      tg.el.onclick = () => flow(tg);
      tg.el.setAttribute('aria-label', 'flow: ' + tg.seg.tag);
      stream.appendChild(tg.el);
      play(CLIP[tg.seg.id], SPEECHES[R.i].wpm / 140);
    }
    if (i !== tg.start) tg.el.append(' ');
    tg.el.appendChild(Object.assign(document.createElement('span'), { className: 'w now', textContent: w.w }));
  } else {
    const s = document.createElement('span'); s.className = 'w now'; s.textContent = w.w;
    stream.appendChild(s);
  }
  while (stream.children.length > 120) {
    const f = stream.firstChild;
    const tg = R.tags.find(t => t.el === f); if (tg && tg.state === 'live') gone(tg);
    f.remove();
  }
}

function expire(at) { R.tags.forEach(tg => { if (tg.state === 'live' && at - tg.end > GRACE) gone(tg); }); }
function gone(tg) { tg.state = 'gone'; tg.el.classList.add('gone'); tg.el.disabled = true; }

function flow(tg) {
  if (!tg || tg.state !== 'live') return;
  tg.state = 'flowed'; tg.el.classList.add('flowed'); tg.el.disabled = true;
  R.flowed.add(tg.seg.id);
  note(flowEl, tg.seg);
}

function endSpeech() {
  R.running = false; cancelAnimationFrame(R.raf);
  R.tags.forEach(tg => tg.state === 'live' && gone(tg));
  $('#clear').disabled = true; $('#timer').classList.remove('low');
  play('time');
  if (SPEECHES[R.i].k === '2ac') markEmpty();
  if (R.i < SPEECHES.length - 1) intro(R.i + 1, true);
  else {
    ov.hidden = false;
    ov.innerHTML = `<p class="meta time">TIME. that's the round.</p><h3>sign the ballot.</h3>
      <p>look at your flow one last time. who won?</p><div class="row"><button class="go" id="ovgo">write the rfd →</button></div>`;
    $('#ovgo').onclick = ballot; $('#ovgo').focus();
  }
}

function markEmpty() { // empty 2AC cell next to a flowed 1NC cell = looks like a drop
  ROWS.forEach(([r]) => {
    const a = cell(flowEl, r, '1nc'), b = cell(flowEl, r, '2ac');
    if (a.children.length && !b.children.length) b.classList.add('empty-q');
  });
}

$('#clear').onclick = () => {
  if (!R.running || R.clears <= 0) return;
  R.clears--; R.slowUntil = performance.now() + 4000;
  $('#clear').textContent = R.clears ? 'clear! ×1' : 'clear! ×0';
  $('#clear').disabled = !R.clears;
  $('#clear').classList.add('flash'); setTimeout(() => $('#clear').classList.remove('flash'), 4000);
  toast('CLEAR!');
  $('#wpm').textContent = Math.round(rate(performance.now())) + ' wpm';
  setTimeout(() => $('#wpm').textContent = SPEECHES[R.i].wpm + ' wpm', 4000);
};

document.addEventListener('keydown', e => {
  if ($('#round').hidden || !R.running) return;
  if (e.code === 'Space' || e.key === 'f' || e.key === 'F') {
    e.preventDefault();
    const live = R.tags.filter(t => t.state === 'live');
    flow(live[live.length - 1]);
  }
});

$('#start').onclick = () => { resetRound(); stage('round'); intro(0, false); };
$('#home').onclick = e => { e.preventDefault(); R.running = false; cancelAnimationFrame(R.raf); clearInterval(R.cd); if (clip) clip.pause(); stage('cover'); setOrder(''); setClock('pre-round', '0:00', '— wpm'); };

// ---------- ballot ----------
function ballot() {
  stage('ballot');
  setClock('rfd', '0:00', '');
  const f = R.flowed;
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
  const rows = SPEECHES.map(s => { const n = s.segs.filter(g => f.has(g.id)).length; return { s, n, of: s.segs.length }; });
  $('#bars').innerHTML = rows.map(r => `<div class="bar"><span>${r.s.k.toUpperCase()} · ${r.s.wpm}</span><i data-w="${r.n / r.of * 100}"></i><span>${r.n}/${r.of}</span></div>`).join('');
  requestAnimationFrame(() => setTimeout(() => $$('#bars i').forEach(i => i.style.width = i.dataset.w + '%'), 60));
  const first = rows[0].n / rows[0].of, last = rows[3].n / rows[3].of;
  $('#barnote').textContent = last < first
    ? `you caught ${Math.round(first * 100)}% at 160 wpm and ${Math.round(last * 100)}% at 350. that drop is exactly what the neg is betting on, for the other team and for you.`
    : `you held on at 350 wpm. most new judges don't. real rounds are 8 minutes of this, times six speeches.`;

  // copy of your flow
  const copy = document.createElement('div'); copy.className = 'flow'; buildFlow(copy);
  ALL.forEach(seg => { if (f.has(seg.id)) note(copy, seg); });
  const fc = $('#flowcopy'); fc.innerHTML = ''; fc.appendChild(copy);
  $('#ghosts').checked = false;
  $('#ghosts').onchange = e => {
    copy.querySelectorAll('.ghost').forEach(n => n.remove());
    if (e.target.checked) ALL.forEach(seg => { if (!f.has(seg.id)) note(copy, seg, 'ghost'); });
  };
  arms();
}

// ---------- arms race ----------
function arms() {
  const neg = +$('#neg').value, aff = +$('#aff').value;
  $('#negv').textContent = neg; $('#affv').textContent = aff;
  const args = Math.floor(neg * 8 / 150), answers = Math.floor(aff * 6 / 150), drops = Math.max(0, args - answers);
  $('#dots').innerHTML = Array.from({ length: args }, (_, i) => i < answers ? '<b class="ans" title="answered">✓</b>' : '<b class="drop" title="dropped">!</b>').join('');
  $('#armsnote').textContent = drops
    ? `1NC: ${args} arguments. 2AC answers ${Math.min(args, answers)}. ${drops} drop${drops > 1 ? 's' : ''}, and every drop is a free argument for the 2NR.`
    : `1NC: ${args} arguments. 2AC answers all of them. to keep up, the aff had to go ${aff} wpm.`;
}
$('#neg').oninput = arms; $('#aff').oninput = arms;
$('#toDrill').onclick = () => { stage('drill'); setClock('2ar · you', '0:20', $('#dw').value + ' wpm'); dSetup(); };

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
$('#dgo').onclick = () => {
  dSetup(); D.running = true; $('#dgo').disabled = true; $('#breathe').disabled = false;
  D.raf = requestAnimationFrame(dtick);
};
function dtick(t) {
  if (!D.running) return;
  const dt = D.last ? Math.min(1000, t - D.last) : 0; D.last = t;
  D.left -= dt / 1000;
  if (D.breathing) D.air = Math.min(100, D.air + dt * .085);
  else {
    D.pos += dt * +$('#dw').value / 60000;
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
  const wpm = Math.round(D.said / 20 * 60);
  const lines = [`<b>${D.said}</b> words the judge heard (${wpm} wpm real), <b>${D.lost}</b> lost to no air.`, `breaths: <b>${D.clean}</b> clean, <b>${D.gasp}</b> gasps.`];
  if (D.lost > 5) lines.push('you ran dry. breathe earlier, at every period, before you need it.');
  else if (D.gasp > D.clean) lines.push('you breathed mid-sentence a lot. plan breaths at punctuation.');
  else lines.push('clean. bump it 10 wpm, but only if every word still lands. enunciation first.');
  $('#dres').innerHTML = lines.join('<br>'); $('#dres').hidden = false;
}
$('#hear').onclick = () => play('take');
$('#toLay').onclick = () => { D.running = false; stage('lay'); setClock('lay judge', '—', '350 wpm'); layPrep(); };

// ---------- lay judge ----------
const NR = SPEECHES[3].segs.map(g => g.tag + ' ' + g.card).join(' ');
function layPrep() {
  $('#slow').innerHTML = NR.split(' ').map(w => `<span class="w">${w}</span>`).join(' ');
  $('#layballot').hidden = true; $('#split').hidden = true; $('#slowgo').disabled = false;
  $('#slowgo').textContent = 'play the 2NR at 350 wpm';
}
$('#slowgo').onclick = () => {
  const ws = $$('#slow .w'); let i = 0; $('#slowgo').disabled = true;
  $('#slow').scrollIntoView({ block: 'center' });
  const id = setInterval(() => {
    if (i > 0) ws[i - 1].classList.remove('on');
    if (i >= ws.length) { clearInterval(id); ws.forEach(w => w.classList.add('on')); $('#layballot').hidden = false; $('#split').hidden = false; $('#slowgo').disabled = false; $('#slowgo').textContent = 'play it again'; return; }
    ws[i++].classList.add('on');
  }, 60000 / 350);
};
$$('.pt').forEach(b => b.onclick = () => b.classList.add('open'));
$$('.vote button').forEach(b => b.onclick = () => {
  $$('.vote button').forEach(x => x.setAttribute('aria-pressed', x === b));
  $('#voteres').textContent = b.dataset.v === 'skill'
    ? 'fair. it takes real work and a lot of prep. just know the price: every lay judge and every listener who can\'t keep up.'
    : 'fair. a lot of circuits agree, and some formats ban it. but on the national circuit, the team that won\'t spread usually gets spread out.';
});
$('#again').onclick = () => { $('#start').click(); };
