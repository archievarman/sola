// Conditions: one clue, four conditions to choose from, then the next best one, without end.
// #conditions is the quiz, #conditions/analytics the progress. Clues are in conditions/clues.txt.
import { arrow, bars, shuffle } from '../lib/ui.js';
import { read, save } from './score/bank.js';

const DAY = 1440; // minutes
const WAIT = [1, 3, 7, 14, 30]; // days before a known condition comes back, by times right in a row

let bank;
let loading;

function parse(text) {
  const list = [];
  let topic, c;
  for (const line of text.split('\n')) {
    const rest = line.slice(2).trim();
    if (line.startsWith('## ')) {
      const [name, tag] = line.slice(5).split(' | ');
      c = { name, tag, topic, rank: Number(line[3]), others: [], points: [] };
      list.push(c);
    } else if (line.startsWith('# ')) topic = rest;
    else if (line.startsWith('? ')) c.clue = rest;
    else if (line.startsWith('- ')) c.others.push(rest);
    else if (line.startsWith('= ')) c.points.push(rest);
  }
  return list;
}

function load() {
  loading ??= fetch(new URL('conditions/clues.txt', import.meta.url)).then(async (res) => {
    if (!res.ok) throw new Error(res.status);
    return parse(await res.text());
  }).catch((error) => { loading = undefined; throw error; });
  return loading;
}

// log: [[condition, 1 right or 0 wrong, time in minutes, what was picked if wrong]]
const log = read('conditions.log', []);
const now = () => Math.round(Date.now() / 60000);

// For each condition seen: right last time, right in a row, ever missed, and when.
function history() {
  const seen = new Map();
  log.forEach(([name, right, time], index) => {
    const h = seen.get(name) ?? { row: 0, missed: false };
    seen.set(name, { right, row: right ? h.row + 1 : 0, missed: h.missed || !right, time, index });
  });
  return seen;
}

/* The next best condition */

function next() {
  const seen = history();
  const n = log.length;
  const last = log.at(-1)?.[0];
  const old = bank.filter((c) => seen.has(c.name) && c.name !== last)
    .sort((a, b) => seen.get(a.name).index - seen.get(b.name).index);
  const gap = (c) => n - seen.get(c.name).index;

  // A miss returns after 5 others, then again after 20 more to make sure.
  const again = old.find((c) => {
    const h = seen.get(c.name);
    return h.right ? h.missed && h.row === 1 && gap(c) > 20 : gap(c) > 5;
  });
  if (again) return again;

  const due = old.find((c) => {
    const h = seen.get(c.name);
    return h.right && now() - h.time >= WAIT[Math.min(h.row, WAIT.length) - 1] * DAY;
  });
  const fresh = bank.filter((c) => !seen.has(c.name));
  if (due && (n % 3 === 0 || !fresh.length)) return due;

  // New ones: most tested first, leaning toward topics that are going badly.
  if (fresh.length) {
    const topics = new Map();
    for (const c of bank) {
      const t = topics.get(c.topic) ?? { seen: 0, wrong: 0 };
      if (seen.has(c.name)) { t.seen += 1; t.wrong += seen.get(c.name).right ? 0 : 1; }
      topics.set(c.topic, t);
    }
    const before = bank.find((c) => c.name === last)?.topic;
    const score = (c) => {
      const t = topics.get(c.topic);
      return c.rank + (1.5 * (t.wrong + 1)) / (t.seen + 3) + Math.random() * 0.8 - (c.topic === before ? 0.8 : 0);
    };
    return fresh.map((c) => [score(c), c]).sort((a, b) => b[0] - a[0])[0][1];
  }
  return old.find((c) => !seen.get(c.name).right) ?? old[0];
}

const top = (view) => `<div class="bar"><h1>Conditions</h1><nav class="switch" aria-label="Conditions">
  <a href="#conditions"${view === 'rapid' ? ' aria-current="page"' : ''}>Rapid</a>
  <a href="#conditions/analytics"${view === 'analytics' ? ' aria-current="page"' : ''}>Analytics</a></nav></div>`;

function rapid(root) {
  function show() {
    const c = next();
    const choices = shuffle([c.name, ...c.others]);
    root.innerHTML = `<div class="score-page quick">${top('rapid')}
      <h2 tabindex="-1">${c.clue}</h2>
      <div class="choices">${choices.map((name, i) => `
        <button type="button" data-i="${i}"><b>${'ABCD'[i]}</b><span>${name}</span><em></em></button>`).join('')}</div>
      <div role="status"></div></div>`;
    for (const b of root.querySelectorAll('[data-i]')) b.addEventListener('click', () => answer(c, choices, choices[b.dataset.i]));
    scrollTo(0, 0);
    root.querySelector('h2').focus({ preventScroll: true });
  }

  function answer(c, choices, picked) {
    const right = picked === c.name;
    log.push(right ? [c.name, 1, now()] : [c.name, 0, now(), picked]);
    save('conditions.log', log);
    for (const b of root.querySelectorAll('[data-i]')) {
      const name = choices[b.dataset.i];
      b.disabled = true;
      if (name === c.name) { b.className = 'right'; b.lastElementChild.textContent = 'Correct'; }
      else if (name === picked) { b.className = 'wrong'; b.lastElementChild.textContent = 'You'; }
      else b.hidden = true;
    }
    root.querySelector('[role=status]').innerHTML = `<ul class="points">${c.points.map((p) => `<li>${p}</li>`).join('')}</ul>`;
    root.querySelector('.quick').insertAdjacentHTML('beforeend', `<div class="next"><button type="button" class="go">Next ${arrow}</button></div>`);
    const go = root.querySelector('.go');
    go.addEventListener('click', show);
    go.focus({ preventScroll: true });
  }

  // A to D or 1 to 4 picks an answer. Enter goes on.
  function onKey(event) {
    if (event.ctrlKey || event.metaKey || event.altKey || event.key.length !== 1) return;
    const i = Math.max('abcd'.indexOf(event.key.toLowerCase()), '1234'.indexOf(event.key));
    if (i >= 0) root.querySelector(`[data-i="${i}"]:enabled`)?.click();
  }
  addEventListener('keydown', onKey);
  show();
  return () => removeEventListener('keydown', onKey);
}

/* Analytics */

function analytics(root) {
  const seen = history();
  if (!log.length) {
    root.innerHTML = `<div class="score-page">${top('analytics')}<p class="lead">Answer a few and your progress will show here.</p></div>`;
    return;
  }
  const find = new Map(bank.map((c) => [c.name, c]));
  const known = bank.filter((c) => seen.get(c.name)?.right).length;
  const redo = bank.filter((c) => seen.get(c.name)?.right === 0);
  const goal = Math.ceil(bank.length * 0.8);
  const recent = log.slice(-50);

  const topics = [...new Set(bank.map((c) => c.topic))].map((name) => {
    const all = bank.filter((c) => c.topic === name);
    const met = all.filter((c) => seen.has(c.name));
    const right = met.filter((c) => seen.get(c.name).right).length;
    return { name, all: all.length, met: met.length, right, rate: met.length ? right / met.length : 1 };
  }).filter((t) => t.met).sort((a, b) => a.rate - b.rate || b.met - a.met);
  const row = (t) => ({ name: t.name, value: `${Math.round(100 * t.rate)}%`, width: 100 * t.rate, note: `${t.right} of ${t.all} known` });

  const weak = topics.filter((t) => t.rate < 1).slice(0, 6);
  const rest = topics.slice(weak.length);

  // Pairs confused, counted in both directions. A pair missed once goes away when both are right again.
  const pairs = new Map();
  for (const [name, right, , picked] of log) {
    if (right || !find.has(name) || !find.has(picked)) continue;
    const key = [name, picked].sort().join('|');
    pairs.set(key, (pairs.get(key) ?? 0) + 1);
  }
  const mix = [...pairs].map(([key, times]) => ({ two: key.split('|').map((x) => find.get(x)), times }))
    .filter((m) => m.times > 1 || m.two.some((c) => seen.get(c.name)?.right === 0))
    .sort((a, b) => b.times - a.times).slice(0, 8);

  root.innerHTML = `<div class="score-page">${top('analytics')}
    <div class="goal"><strong>${known}</strong> of ${bank.length} conditions known
      <div class="track"><b style="width:${(100 * known) / bank.length}%"></b><i></i></div>
      <p class="soft">${known >= goal ? 'You are past the 80% goal.' : `${goal - known} more to reach 80%.`}</p></div>
    <dl class="stats">
      <div><dt>Last ${recent.length} answers</dt><dd>${Math.round((100 * recent.filter((a) => a[1]).length) / recent.length)}%<small> right</small></dd></div>
      <div><dt>To relearn</dt><dd>${redo.length}</dd></div>
    </dl>
    <section><h2>Weakest topics</h2><p class="soft">${weak.length ? 'Right on your latest try.' : 'None so far. You are right on everything you have seen.'}</p>
      ${bars(weak.map(row))}
      ${rest.length ? `<details class="more"><summary>${weak.length ? 'Other topics' : 'All topics'}</summary>${bars(rest.map(row))}</details>` : ''}</section>
    ${mix.length ? `<section><h2>Pairs you mix up</h2>${mix.map((m) => `<div class="mix">${m.two.map((c) => `<p><strong>${c.name}.</strong> ${c.clue}</p>`).join('')}</div>`).join('')}</section>` : ''}
    ${redo.length ? `<section><h2>To relearn</h2>${redo.map((c) => `<details class="entry"><summary>${c.name}</summary>
      <p>${c.clue}</p><p>${c.points.join(' ')}</p></details>`).join('')}</section>` : ''}</div>`;
}

function start(root) {
  let open = true;
  let stop;
  root.innerHTML = '<p class="soft" role="status">Loading conditions</p>';
  load().then((list) => {
    if (!open) return;
    bank = list;
    if (location.hash.endsWith('/analytics')) analytics(root);
    else stop = rapid(root);
  }, () => {
    if (!open) return;
    root.innerHTML = '<p class="lead">The conditions did not load. Check your connection.</p><button type="button" class="go">Try again</button>';
    root.querySelector('.go').addEventListener('click', () => { stop = start(root); });
  });
  return () => { open = false; stop?.(); };
}

export default {
  id: 'conditions',
  name: 'Conditions',
  icon: '<path d="M4 6h16M4 12h16M4 18h10"/>',
  start,
};
