// The engine behind the rapid pages: one question, a short answer, then the next best question, without end.
// #<id> is the quiz and #<id>/analytics the progress.
//
// A page gives rapid() its name and a parse function that turns its text file into items:
//   { key, prompt, answer, options, points, topic, rank, title, label, kind, group, steps, table, picture, drawing, why }
// key: what history is saved under. rank: 3 comes up first. group: items that are twins of each other.
// steps: optional, how to decide in this problem, one branch per line. The opening words, and any later "Branch:", are bold.
// table: optional, { title, head, rows, row }: the numbers around this one, with the row that was asked marked.
// why: optional, the reason behind the answer, shown under the points.
// picture: optional, a drawing shown with the question. drawing: the same, but shown with the answer.
import { arrow, bars, shuffle } from './ui.js';

const DAY = 1440; // minutes
const WAIT = [1, 3, 7, 14, 30]; // days before a known item comes back, by times right in a row

export function read(key, fallback) {
  try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; }
}
export function save(key, value) {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch {}
}

// A short id for a question. It keeps its history as long as its wording does not change.
export function hash(text) {
  let h = 2166136261;
  for (let i = 0; i < text.length; i += 1) h = Math.imul(h ^ text.charCodeAt(i), 16777619);
  return (h >>> 0).toString(36);
}

const now = () => Math.round(Date.now() / 60000);

// For each item seen: right last time, right in a row, ever missed, and when.
function history(log) {
  const seen = new Map();
  log.forEach(([key, right, time], index) => {
    const h = seen.get(key) ?? { row: 0, missed: false };
    seen.set(key, { right, row: right ? h.row + 1 : 0, missed: h.missed || !right, time, index });
  });
  return seen;
}

function nextBest(bank, log) {
  const seen = history(log);
  const n = log.length;
  const last = log.at(-1)?.[0];
  const old = bank.filter((c) => seen.has(c.key) && c.key !== last)
    .sort((a, b) => seen.get(a.key).index - seen.get(b.key).index);
  const gap = (c) => n - seen.get(c.key).index;

  // A miss returns after 5 others, then again after 20 more to make sure.
  const again = old.find((c) => {
    const h = seen.get(c.key);
    return h.right ? h.missed && h.row === 1 && gap(c) > 20 : gap(c) > 5;
  });
  if (again) return again;

  const fresh = bank.filter((c) => !seen.has(c.key));

  // A twin follows 3 questions later, while the first is still in mind but not the obvious next answer.
  const recent = new Set(log.slice(-3).map(([key]) => bank.find((c) => c.key === key)?.group).filter(Boolean));
  const started = new Set(old.filter((c) => c.group).map((c) => c.group));
  const twin = fresh.find((c) => c.group && started.has(c.group) && !recent.has(c.group));
  if (twin) return twin;

  const due = old.find((c) => {
    const h = seen.get(c.key);
    return h.right && now() - h.time >= WAIT[Math.min(h.row, WAIT.length) - 1] * DAY;
  });
  if (due && (n % 3 === 0 || !fresh.length)) return due;

  // New ones: most tested first, leaning toward topics that are going badly.
  if (fresh.length) {
    const topics = new Map();
    for (const c of bank) {
      const t = topics.get(c.topic) ?? { seen: 0, wrong: 0 };
      if (seen.has(c.key)) { t.seen += 1; t.wrong += seen.get(c.key).right ? 0 : 1; }
      topics.set(c.topic, t);
    }
    const before = bank.find((c) => c.key === last)?.topic;
    const score = (c) => {
      const t = topics.get(c.topic);
      return c.rank + (1.5 * (t.wrong + 1)) / (t.seen + 3) + Math.random() * 0.8 - (c.topic === before ? 0.8 : 0);
    };
    return fresh.map((c) => [score(c), c]).sort((a, b) => b[0] - a[0])[0][1];
  }
  return old.find((c) => !seen.get(c.key).right) ?? old[0];
}

// The latest try at each item, by topic or by kind, weakest first.
function rates(bank, seen, by) {
  return [...new Set(bank.map((c) => c[by]))].map((name) => {
    const all = bank.filter((c) => c[by] === name);
    const met = all.filter((c) => seen.has(c.key));
    const right = met.filter((c) => seen.get(c.key).right).length;
    return { name, all: all.length, met: met.length, right, rate: met.length ? right / met.length : 1 };
  }).filter((t) => t.met).sort((a, b) => a.rate - b.rate || b.met - a.met);
}
const row = (t) => ({ name: t.name, value: `${Math.round(100 * t.rate)}%`, width: 100 * t.rate, note: `${t.right} of ${t.all} known` });

const steps = (item) => (item.steps?.length ? `<div class="steps"><h3>How to decide</h3><ul>${item.steps.map((s) => `
  <li>${s.replace(/^.+?[:.](?= )|(?<=\. )[^.:]{2,70}:(?= )/g, '<strong>$&</strong>')}</li>`).join('')}</ul></div>` : '');

const compare = ({ table: t }) => (t ? `<table class="compare"><caption>${t.title}</caption>
  <thead><tr>${t.head.map((x) => `<th scope="col">${x}</th>`).join('')}</tr></thead>
  <tbody>${t.rows.map((cols, i) => `<tr${i === t.row ? ' class="now"' : ''}>${cols.map((x, j) => (j ? `<td>${x}</td>` : `<th scope="row">${x}</th>`)).join('')}</tr>`).join('')}</tbody></table>` : '');

const fold = (item) => `<details class="entry"><summary>${item.title}</summary>
  <p>${item.prompt}</p>${item.picture ?? ''}<p>${item.answer === item.title ? '' : `<strong>${item.answer}.</strong> `}${item.points.join(' ')}</p>${steps(item)}</details>`;

// name: page title. things: what is counted, such as "conditions". file: URL of the text.
// ordered: keep the choices in order, two across, for numbers. kinds: heading for a chart by item.kind.
// check(item, typed): the answer is typed instead of picked, and this says if it is right.
// extra(bank, log, seen): more analytics. relearn(items): how missed items are listed.
export function rapid({ id, name, icon, file, parse, things, ordered = false, kinds, check, extra, relearn }) {
  const store = `${id}.log`;
  const log = read(store, []); // [[key, 1 right or 0 wrong, minutes, what was picked if wrong]]
  let bank;
  let loading;

  const load = () => {
    loading ??= fetch(file).then(async (res) => {
      if (!res.ok) throw new Error(res.status);
      return parse(await res.text());
    }).catch((error) => { loading = undefined; throw error; });
    return loading;
  };

  const top = (view) => `<div class="bar"><h1>${name}</h1><nav class="switch" aria-label="${name}">
    <a href="#${id}"${view === 'rapid' ? ' aria-current="page"' : ''}>Rapid</a>
    <a href="#${id}/analytics"${view === 'analytics' ? ' aria-current="page"' : ''}>Analytics</a></nav></div>`;

  function quiz(root) {
    // Shows what follows an answer, and the Next button.
    function after(c, right) {
      root.querySelector('[role=status]').innerHTML = `<span class="sr">${right ? 'Correct.' : `The answer is ${c.answer}.`}</span>
        <ul class="points">${c.points.map((p) => `<li>${p}</li>`).join('')}</ul>${c.why ? `<div class="reason"><h3>Why</h3><p>${c.why}</p></div>` : ''}${c.drawing ?? ''}${steps(c)}${compare(c)}`;
      root.querySelector('.quick').insertAdjacentHTML('beforeend', `<div class="next"><button type="button" class="go">Next ${arrow}</button></div>`);
      const go = root.querySelector('.next .go');
      go.addEventListener('click', show);
      go.focus({ preventScroll: true });
    }

    function showTyped(c) {
      root.innerHTML = `<div class="score-page quick">${top('rapid')}
        <p class="label">${c.label}</p>
        <h2 id="ask">${c.prompt}</h2>
        ${c.picture ?? ''}
        <form class="type"><input type="text" aria-labelledby="ask" placeholder="Type the name" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="go">
          <button class="go">Check</button><button type="button" class="quiet">I don’t know</button></form>
        <div role="status"></div></div>`;
      const form = root.querySelector('form');
      const input = form.querySelector('input');
      const finish = (typed) => {
        const right = Boolean(typed) && check(c, typed);
        log.push(right ? [c.key, 1, now()] : [c.key, 0, now(), typed]);
        save(store, log);
        input.blur();
        const verdict = document.createElement('div');
        verdict.className = 'verdict';
        verdict.innerHTML = `${typed && !right ? '<p class="wrong"><span></span><em>You</em></p>' : ''}<p class="right"><strong>${c.answer}</strong><em>${right ? 'Correct' : 'Answer'}</em></p>
          ${typed && !right ? '<button type="button" class="quiet">I had it right</button>' : ''}`;
        if (typed && !right) {
          verdict.querySelector('.wrong span').textContent = typed;
          const fix = verdict.querySelector('button');
          fix.addEventListener('click', () => {
            log[log.length - 1] = [c.key, 1, log.at(-1)[2]];
            save(store, log);
            verdict.querySelector('.wrong').remove();
            verdict.querySelector('em').textContent = 'Correct';
            fix.remove();
            root.querySelector('.next .go').focus({ preventScroll: true });
          });
        }
        form.replaceWith(verdict);
        after(c, right);
        // Brings the explanation up from behind the Next button.
        root.querySelector('[role=status]').scrollIntoView({ block: 'nearest' });
      };
      form.addEventListener('submit', (event) => {
        event.preventDefault();
        const typed = input.value.trim();
        if (typed) finish(typed); else input.focus();
      });
      form.querySelector('.quiet').addEventListener('click', () => finish(''));
      scrollTo(0, 0);
      // On a phone the keyboard would cover the drawing, so there it waits for a tap.
      if (!c.picture || matchMedia('(hover: hover)').matches) input.focus({ preventScroll: true });
    }

    function show() {
      const c = nextBest(bank, log);
      if (check) return showTyped(c);
      const choices = ordered ? c.options : shuffle(c.options);
      root.innerHTML = `<div class="score-page quick">${top('rapid')}
        ${c.label ? `<p class="label">${c.label}</p>` : ''}
        <h2 tabindex="-1">${c.prompt}</h2>
        <div class="choices${ordered ? ' pairs' : ''}">${choices.map((text, i) => `
          <button type="button" data-i="${i}"><b>${'ABCD'[i]}</b><span>${text}</span><em></em></button>`).join('')}</div>
        <div role="status"></div></div>`;
      for (const b of root.querySelectorAll('[data-i]')) b.addEventListener('click', () => answer(c, choices, choices[b.dataset.i]));
      scrollTo(0, 0);
      root.querySelector('h2').focus({ preventScroll: true });
    }

    function answer(c, choices, picked) {
      const right = picked === c.answer;
      log.push(right ? [c.key, 1, now()] : [c.key, 0, now(), picked]);
      save(store, log);
      for (const b of root.querySelectorAll('[data-i]')) {
        const text = choices[b.dataset.i];
        b.disabled = true;
        if (text === c.answer) { b.className = 'right'; b.lastElementChild.textContent = ordered ? '✓' : 'Correct'; }
        else if (text === picked) { b.className = 'wrong'; b.lastElementChild.textContent = ordered ? '×' : 'You'; }
        else if (!ordered) b.hidden = true;
      }
      after(c, right);
    }

    // A to D or 1 to 4 picks an answer. Enter goes on.
    function onKey(event) {
      if (check || event.ctrlKey || event.metaKey || event.altKey || event.key.length !== 1) return;
      const i = Math.max('abcd'.indexOf(event.key.toLowerCase()), '1234'.indexOf(event.key));
      if (i >= 0) root.querySelector(`[data-i="${i}"]:enabled`)?.click();
    }
    addEventListener('keydown', onKey);
    show();
    return () => removeEventListener('keydown', onKey);
  }

  function analytics(root) {
    const more = () => extra?.(bank, log, history(log)) ?? {};
    if (!log.length) {
      root.innerHTML = `<div class="score-page">${top('analytics')}<p class="lead">Answer a few and your progress will show here.</p>${more().end ?? ''}</div>`;
      return;
    }
    const seen = history(log);
    const known = bank.filter((c) => seen.get(c.key)?.right).length;
    const redo = bank.filter((c) => seen.get(c.key)?.right === 0);
    const goal = Math.ceil(bank.length * 0.8);
    const recent = log.slice(-50);
    const topics = rates(bank, seen, 'topic');
    const weak = topics.filter((t) => t.rate < 1).slice(0, 6);
    const rest = topics.slice(weak.length);
    const { middle = '', end = '' } = more();

    root.innerHTML = `<div class="score-page">${top('analytics')}
      <div class="goal"><strong>${known}</strong> of ${bank.length} ${things} known
        <div class="track"><b style="width:${(100 * known) / bank.length}%"></b><i></i></div>
        <p class="soft">${known >= goal ? 'You are past the 80% goal.' : `${goal - known} more to reach 80%.`}</p></div>
      <dl class="stats">
        <div><dt>Last ${recent.length} answers</dt><dd>${Math.round((100 * recent.filter((a) => a[1]).length) / recent.length)}%<small> right</small></dd></div>
        <div><dt>To relearn</dt><dd>${redo.length}</dd></div>
      </dl>
      ${kinds ? `<section><h2>${kinds}</h2><p class="soft">Right on your latest try.</p>${bars(rates(bank, seen, 'kind').map(row))}</section>` : ''}
      <section><h2>Weakest topics</h2><p class="soft">${weak.length ? 'Right on your latest try.' : 'None so far. You are right on everything you have seen.'}</p>
        ${bars(weak.map(row))}
        ${rest.length ? `<details class="more"><summary>${weak.length ? 'Other topics' : 'All topics'}</summary>${bars(rest.map(row))}</details>` : ''}</section>
      ${middle}
      ${redo.length ? `<section><h2>To relearn</h2>${relearn ? relearn(redo) : redo.map(fold).join('')}</section>` : ''}
      ${end}</div>`;
  }

  function start(root) {
    let open = true;
    let stop;
    root.innerHTML = '<p class="soft" role="status">Loading</p>';
    load().then((list) => {
      if (!open) return;
      bank = list;
      if (location.hash.endsWith('/analytics')) analytics(root);
      else stop = quiz(root);
    }, () => {
      if (!open) return;
      root.innerHTML = '<p class="lead">The questions did not load. Check your connection.</p><button type="button" class="go">Try again</button>';
      root.querySelector('.go').addEventListener('click', () => { stop = start(root); });
    });
    return () => { open = false; stop?.(); };
  }

  return { id, name, icon, start };
}
