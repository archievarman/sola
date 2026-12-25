// SCORE: 500 surgery questions, a short read on each condition, and analytics.
// #score is practice, #score/analytics the charts, #score/read/<n> one topic to read.
import { arrow, shuffle } from '../lib/ui.js';
import { kinds, latest, load, log, rank, read, record, save, tally } from './score/bank.js';

const SIZE = 10;
const FEW = 3; // topics with fewer answers than this are not charted
const percent = (right, seen) => `${Math.round((100 * right) / seen)}%`;

let bank;
let focus = read('score.focus', 'mix');
let set; // { items: [{ id, order, given }], index }

/* Choosing questions */

function pool(last) {
  const missed = (q) => last.get(q.id)?.right === 0;
  if (focus === 'missed') return bank.questions.filter(missed);
  if (focus === 'weak') {
    const weak = new Set(rank(bank, last).filter((t) => t.seen >= FEW).slice(0, 5).map((t) => t.topic));
    return bank.questions.filter((q) => (weak.size ? weak.has(q.topic) : true) && last.get(q.id)?.right !== 1);
  }
  const topic = bank.topics.find((t) => t.name === focus);
  return topic ? topic.questions : bank.questions;
}

// Up to three earlier misses, then new questions, then the ones answered longest ago.
function pick() {
  const last = latest();
  const from = shuffle(pool(last));
  const again = from.filter((q) => last.get(q.id)?.right === 0);
  const fresh = from.filter((q) => !last.has(q.id));
  const known = from.filter((q) => last.get(q.id)?.right === 1).sort((a, b) => last.get(a.id).at - last.get(b.id).at);
  const retry = focus === 'missed' ? SIZE : 3;
  const chosen = [...again.slice(0, retry), ...fresh, ...again.slice(retry), ...known].slice(0, SIZE);
  deal(shuffle(chosen));
}

function deal(questions) {
  set = { items: questions.map((q) => ({ id: q.id, order: shuffle([0, 1, 2, 3]) })), index: 0 };
  save('score.set', set);
}

function resume() {
  if (set) return;
  const old = read('score.set');
  if (old?.items?.length && old.items.every((i) => bank.byId.has(i.id))) set = old;
  else pick();
}

/* Practice */

function practice(root) {
  resume();
  const show = () => (set.index < set.items.length ? question() : finish());

  const picker = () => {
    const option = (value, text) => `<option value="${value}"${value === focus ? ' selected' : ''}>${text}</option>`;
    return `<label class="pick"><span>Questions</span><select>
      ${option('mix', 'All topics')}${option('weak', 'My weakest topics')}${option('missed', 'Ones I missed')}
      <optgroup label="Topics">${bank.topics.map((t) => option(t.name, t.name)).join('')}</optgroup></select></label>`;
  };
  const top = () => `<div class="bar"><h1>SCORE</h1><a class="quiet" href="#score/analytics">Analytics</a></div>${picker()}`;
  const wire = () => root.querySelector('select').addEventListener('change', (event) => {
    focus = event.target.value;
    save('score.focus', focus);
    pick();
    show();
  });
  const again = () => { pick(); show(); scrollTo(0, 0); };

  function question() {
    const item = set.items[set.index];
    const q = bank.byId.get(item.id);
    const choices = item.order.map((i) => q.choices[i]);
    root.innerHTML = `<div class="score-page">${top()}
      <section>
        <p class="count">${set.index + 1} of ${set.items.length}</p>
        <h2 tabindex="-1">${q.stem}</h2>
        <div class="choices">${choices.map((c, i) => `
          <button type="button" data-i="${i}"><b>${'ABCD'[i]}</b><span>${c}</span><em></em></button>`).join('')}</div>
        <div class="after"></div>
      </section></div>`;
    wire();
    for (const b of root.querySelectorAll('[data-i]')) {
      b.addEventListener('click', () => {
        if (item.given !== undefined) return;
        item.given = choices[b.dataset.i];
        record(q, item.given === q.answer);
        save('score.set', set);
        reveal(q, choices, item.given);
      });
    }
    if (item.given !== undefined) reveal(q, choices, item.given, false);
  }

  function reveal(q, choices, given, move = true) {
    const right = given === q.answer;
    for (const b of root.querySelectorAll('[data-i]')) {
      const c = choices[b.dataset.i];
      b.disabled = true;
      if (c === q.answer) { b.className = 'right'; b.lastElementChild.textContent = 'Correct'; }
      else if (c === given) { b.className = 'wrong'; b.lastElementChild.textContent = 'You'; }
    }
    const after = root.querySelector('.after');
    after.innerHTML = `
      <p class="point" role="status"><strong class="ok">${right ? 'Correct.' : `Answer: ${q.answer}.`}</strong> ${q.why}</p>
      <article class="read"><h3>${q.condition.name}</h3><p>${q.condition.script}</p></article>
      <div class="next"><button type="button" class="go">${set.index + 1 < set.items.length ? 'Next' : 'See score'} ${arrow}</button></div>`;
    const button = after.querySelector('.go');
    button.addEventListener('click', () => {
      set.index += 1;
      save('score.set', set);
      show();
      scrollTo(0, 0);
      root.querySelector('h2').focus({ preventScroll: true });
    });
    if (!move) return;
    button.focus({ preventScroll: true });
    // Bring the explanation up, keeping the choices in view above it.
    const gap = after.getBoundingClientRect().top - innerHeight * 0.4;
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (gap > 0) scrollBy({ top: gap, behavior: calm ? 'auto' : 'smooth' });
  }

  function finish() {
    const done = set.items.map((i) => ({ q: bank.byId.get(i.id), right: i.given === bank.byId.get(i.id).answer }));
    const missed = [...new Set(done.filter((d) => !d.right).map((d) => d.q.condition))];
    const empty = !done.length;
    root.innerHTML = `<div class="score-page">${top()}
      <section>${empty ? `
        <h2 tabindex="-1">Nothing left to redo here.</h2>
        <p class="soft">Pick another group of questions above.</p>` : `
        <h2 tabindex="-1" class="big">${done.filter((d) => d.right).length} of ${done.length} correct</h2>
        ${missed.length ? `<h3>Read again</h3>${missed.map((c) => entry(c, latest())).join('')}` : ''}
        <div class="next"><button type="button" class="go">Next ${SIZE} ${arrow}</button></div>`}
      </section></div>`;
    wire();
    root.querySelector('.go')?.addEventListener('click', again);
  }

  // A to D or 1 to 4 picks an answer.
  function onKey(event) {
    if (event.ctrlKey || event.metaKey || event.altKey || event.key.length !== 1 || event.target.matches('select')) return;
    const i = Math.max('abcd'.indexOf(event.key.toLowerCase()), '1234'.indexOf(event.key));
    if (i >= 0) root.querySelector(`[data-i="${i}"]:enabled`)?.click();
  }
  addEventListener('keydown', onKey);
  show();
  return () => removeEventListener('keydown', onKey);
}

// One condition to open and read, with the questions missed in it.
function entry(condition, last, open = false) {
  const missed = condition.questions.filter((q) => last.get(q.id)?.right === 0);
  return `<details class="entry"${open ? ' open' : ''}><summary>${condition.name}</summary>
    <p>${condition.script}</p>
    ${missed.map((q) => `<div class="missed"><p class="soft">${q.stem}</p><p><strong>${q.answer}.</strong> ${q.why}</p></div>`).join('')}
  </details>`;
}

/* Analytics */

const bars = (rows) => `<div class="bars">${rows.map((r) => `
  <${r.href ? `a href="${r.href}"` : 'div'} class="row"><span>${r.name}</span><span>${r.value}</span>
    <i><b style="width:${Math.max(1, r.width)}%"></b></i><small>${r.note}</small></${r.href ? 'a' : 'div'}>`).join('')}</div>`;

const states = { none: ['', 'Not tried'], weak: ['×', 'Half or more missed'], mixed: ['–', 'Some missed'], solid: ['✓', 'All right'] };
function stateOf(t) {
  if (!t.seen) return 'none';
  if (!t.missed) return 'solid';
  return t.missed / t.seen >= 0.5 ? 'weak' : 'mixed';
}

function analytics(root) {
  const last = latest();
  const all = tally(bank.questions, last);
  const library = `<section><h2>Read by topic</h2><div class="links">${bank.topics.map((t) => `<a href="${t.path}">${t.name}</a>`).join('')}</div></section>`;
  const top = '<div class="bar"><h1>Analytics</h1><a class="quiet" href="#score">Practice</a></div>';
  if (!all.seen) {
    root.innerHTML = `<div class="score-page">${top}<p class="lead">Answer your first ten questions and your weak spots will show here.</p>${library}</div>`;
    return;
  }

  const ranked = rank(bank, last);
  const known = ranked.filter((t) => t.seen >= FEW);
  const worst = known.find((t) => t.missed);
  const weakest = bank.conditions.map((c) => ({ c, ...tally(c.questions, last) })).filter((c) => c.missed)
    .sort((a, b) => b.missed / b.seen - a.missed / a.seen || b.missed - a.missed);
  const most = Math.max(...known.map((t) => t.points), 0.1);
  const topicRow = (t) => ({
    name: t.topic.name, href: t.topic.path, value: `${t.points.toFixed(1)} pts`, width: (100 * t.points) / most, note: `${t.right} of ${t.seen} right`,
  });
  const byKind = Object.entries(kinds).map(([k, name]) => ({ name, ...tally(bank.questions.filter((q) => q.kind === k), last) }))
    .filter((k) => k.seen).sort((a, b) => a.right / a.seen - b.right / b.seen);

  root.innerHTML = `<div class="score-page">${top}
    <p class="lead">${worst ? `${worst.topic.name} is your biggest gap. You have ${worst.right} of ${worst.seen} right there.`
      : known.length ? 'No topic stands out as weak yet.' : `Answer ${FEW} or more questions in a topic to compare topics.`}</p>
    <dl class="stats">
      <div><dt>Correct</dt><dd>${percent(all.right, all.seen)}</dd></div>
      <div><dt>Answered</dt><dd>${all.seen}<small> of ${all.total}</small></dd></div>
      <div><dt>To redo</dt><dd>${all.missed}</dd></div>
    </dl>
    ${worst ? `<button type="button" class="go wide" data-weak>Practice my weakest topics ${arrow}</button>` : ''}

    ${known.length ? `<section><h2>Points to gain</h2>
      <p class="soft">Each topic's share of the exam times your estimated miss rate. Tap one to read it.</p>
      ${bars(known.slice(0, 6).map(topicRow))}
      ${known.length > 6 ? `<details class="more"><summary>${known.length - 6} more topics</summary>${bars(known.slice(6).map(topicRow))}</details>` : ''}
    </section>` : ''}

    ${weakest.length ? `<section><h2>Rapid review</h2><p class="soft">Your weakest conditions, with what you missed.</p>
      ${weakest.slice(0, 6).map((w, i) => entry(w.c, last, i === 0)).join('')}</section>` : ''}

    <section><h2>By type of question</h2>
      ${bars(byKind.map((k) => ({ name: k.name, value: percent(k.right, k.seen), width: (100 * k.right) / k.seen, note: `${k.right} of ${k.seen} right` })))}</section>

    ${trend()}

    <section><h2>Every condition</h2>
      <p class="key">${Object.entries(states).map(([k, [mark, text]]) => `<span><i class="cell ${k}">${mark}</i>${text}</span>`).join('')}</p>
      <div class="map">${bank.topics.map((t) => `<div><h3>${t.name}</h3><div class="cells">${t.conditions.map((c) => {
        const state = stateOf(tally(c.questions, last));
        return `<button type="button" class="cell ${state}" data-c="${bank.conditions.indexOf(c)}" aria-expanded="false" aria-label="${c.name}: ${states[state][1]}">${states[state][0]}</button>`;
      }).join('')}</div></div>`).join('')}</div></section>
    ${library}</div>`;

  root.querySelector('[data-weak]')?.addEventListener('click', () => {
    focus = 'weak';
    save('score.focus', focus);
    pick();
    location.hash = '#score';
  });
  // Tapping a square opens that condition under its row.
  root.querySelector('.map').addEventListener('click', (event) => {
    const cell = event.target.closest('[data-c]');
    if (!cell) return;
    const was = cell.getAttribute('aria-expanded') === 'true';
    root.querySelector('.map .entry')?.remove();
    for (const c of root.querySelectorAll('.map [aria-expanded=true]')) c.setAttribute('aria-expanded', 'false');
    if (was) return;
    cell.setAttribute('aria-expanded', 'true');
    cell.parentElement.insertAdjacentHTML('afterend', entry(bank.conditions[cell.dataset.c], last, true));
  });
  wireTrend(root);
}

/* Accuracy over time, in blocks of 20 answers */

const BLOCK = 20;
const blocks = () => Array.from({ length: Math.floor(log.length / BLOCK) }, (_, i) => {
  const right = log.slice(i * BLOCK, (i + 1) * BLOCK).filter((a) => a[1]).length;
  return { from: i * BLOCK + 1, rate: (100 * right) / BLOCK };
}).slice(-20);
const W = 340, H = 150, L = 34, R = 10, T = 10, B = 10;
const px = (i, n) => L + (i * (W - L - R)) / (n - 1);
const py = (v) => T + ((100 - v) * (H - T - B)) / 100;
const says = (b) => `Answers ${b.from} to ${b.from + BLOCK - 1}: ${Math.round(b.rate)}% right`;

function trend() {
  const list = blocks();
  if (list.length < 2) return '';
  return `<section><h2>Over time</h2><p class="soft" data-says>${says(list.at(-1))}</p>
    <svg class="trend" viewBox="0 0 ${W} ${H}" role="img" aria-label="Percent right in each block of ${BLOCK} answers: ${list.map((b) => Math.round(b.rate)).join(', ')}">
      ${[0, 50, 100].map((v) => `<path class="grid" d="M${L} ${py(v)}H${W - R}"/><text x="${L - 6}" y="${py(v) + 4}">${v}</text>`).join('')}
      <polyline points="${list.map((b, i) => `${px(i, list.length)},${py(b.rate)}`).join(' ')}"/>
      <circle r="4.5" cx="${px(list.length - 1, list.length)}" cy="${py(list.at(-1).rate)}"/>
    </svg></section>`;
}

function wireTrend(root) {
  const svg = root.querySelector('.trend');
  if (!svg) return;
  const list = blocks();
  const move = (event) => {
    const box = svg.getBoundingClientRect();
    const x = ((event.clientX - box.left) * W) / box.width;
    const i = Math.min(list.length - 1, Math.max(0, Math.round(((x - L) * (list.length - 1)) / (W - L - R))));
    svg.querySelector('circle').setAttribute('cx', px(i, list.length));
    svg.querySelector('circle').setAttribute('cy', py(list[i].rate));
    root.querySelector('[data-says]').textContent = says(list[i]);
  };
  svg.addEventListener('pointerdown', move);
  svg.addEventListener('pointermove', move);
}

/* Reading */

function reading(root, topic) {
  root.innerHTML = `<div class="score-page"><div class="bar"><h1>${topic.name}</h1><a class="quiet" href="#score/analytics">Analytics</a></div>
    ${topic.conditions.map((c) => `<article class="read"><h2>${c.name}</h2><p>${c.script}</p></article>`).join('')}
    <div class="next"><button type="button" class="go">Practice this topic ${arrow}</button></div></div>`;
  root.querySelector('.go').addEventListener('click', () => {
    focus = topic.name;
    save('score.focus', focus);
    pick();
    location.hash = '#score';
  });
}

function start(root) {
  let open = true;
  let stop;
  const [, view, n] = location.hash.split('/');
  root.innerHTML = '<p class="soft" role="status">Loading questions</p>';
  load().then((loaded) => {
    if (!open) return;
    bank = loaded;
    if (view === 'analytics') analytics(root);
    else if (view === 'read' && bank.topics[n - 1]) reading(root, bank.topics[n - 1]);
    else stop = practice(root);
  }, () => {
    if (!open) return;
    root.innerHTML = '<p class="lead">The questions did not load. Check your connection.</p><button type="button" class="go">Try again</button>';
    root.querySelector('.go').addEventListener('click', () => { stop = start(root); });
  });
  return () => { open = false; stop?.(); };
}

export default {
  id: 'score',
  name: 'SCORE',
  icon: '<path d="M4 20h16M7 16v-5M12 16V5M17 16V9"/>',
  start,
};
