// Five random surgery questions, by topic. Questions live in absite-questions.js.
import { arrow, head, setList, shuffle, stateOf } from '../lib/ui.js';
import questions from './absite-questions.js';

const COUNT = 5;
const topics = ['All', ...new Set(questions.map((q) => q.topic))];
const inTopic = (topic) => questions.filter((q) => topic === 'All' || q.topic === topic);

function start(root) {
  let topic = 'All';
  let set, index;

  function newSet() {
    set = shuffle(inTopic(topic)).slice(0, COUNT).map((q) => ({ ...q, choices: shuffle([q.answer, ...q.others]) }));
    index = 0;
    show();
  }

  const list = () => setList(set.map((q, i) => ({
    label: q.given || i === index ? q.title : `Question ${i + 1}`,
    state: stateOf(q.given, q.given === q.answer, i === index),
  })));

  function show(focus = true) {
    const done = index === set.length;
    const right = set.filter((q) => q.given === q.answer).length;
    const q = set[index];
    root.innerHTML = head('ABSITE', done ? 'Set finished.' : `Question ${index + 1} of ${set.length}. Pick the best answer.`)
      + `<div class="tabs" role="group" aria-label="Topic">${topics.map((t) => `
          <button type="button" aria-pressed="${t === topic}" data-topic="${t}">${t} <span>${inTopic(t).length}</span></button>`).join('')}</div>
      <div class="work">${done ? `
        <section class="panel score"><strong>${right} of ${set.length}</strong><p>correct</p>
          <button type="button" class="go" data-new>New set ${arrow}</button></section>` : `
        <section class="panel">
          <h2 tabindex="-1">${q.stem}</h2>
          <div class="choices">${q.choices.map((c, i) => `
            <button type="button" data-i="${i}"><b>${'ABCD'[i]}</b><span>${c}</span><em></em></button>`).join('')}</div>
          <div role="status" class="why"></div>
        </section>`}${list()}</div>
      <p class="fine">Original practice questions for review, not official ABSITE items or clinical advice.</p>`;

    for (const b of root.querySelectorAll('[data-new]')) b.addEventListener('click', newSet);
    for (const b of root.querySelectorAll('[data-topic]')) {
      b.addEventListener('click', () => {
        topic = b.dataset.topic;
        newSet();
        root.querySelector('[data-topic][aria-pressed=true]').focus({ preventScroll: true });
      });
    }
    if (done) return root.querySelector('.go').focus({ preventScroll: true });
    for (const b of root.querySelectorAll('[data-i]')) b.addEventListener('click', () => answer(q, q.choices[b.dataset.i]));
    if (focus) root.querySelector('h2').focus({ preventScroll: true });
  }

  function answer(q, choice) {
    if (q.given) return;
    q.given = choice;
    for (const b of root.querySelectorAll('[data-i]')) {
      const c = q.choices[b.dataset.i];
      b.disabled = true;
      if (c === q.answer) { b.className = 'right'; b.lastElementChild.textContent = 'Correct answer'; }
      else if (c === choice) { b.className = 'wrong'; b.lastElementChild.textContent = 'Your answer'; }
    }
    root.querySelector('.set').outerHTML = list();
    const last = index + 1 === set.length;
    root.querySelector('.why').innerHTML = `<p><strong>${choice === q.answer ? 'Correct.' : 'Not this one.'}</strong> ${q.why}</p>
      <button type="button" class="go">${last ? 'See score' : 'Next question'} ${arrow}</button>`;
    const button = root.querySelector('.why .go');
    button.addEventListener('click', () => { index += 1; show(); });
    button.focus({ preventScroll: true });
    button.scrollIntoView({ block: 'nearest' });
  }

  // A, B, C, D or 1 to 4 picks an answer.
  function onKey(event) {
    if (event.ctrlKey || event.metaKey || event.altKey) return;
    const i = Math.max('abcd'.indexOf(event.key.toLowerCase()), '1234'.indexOf(event.key));
    if (i >= 0 && event.key.length === 1) root.querySelector(`[data-i="${i}"]:enabled`)?.click();
  }
  addEventListener('keydown', onKey);

  newSet();
  return () => removeEventListener('keydown', onKey);
}

export default {
  id: 'absite',
  name: 'ABSITE',
  icon: '<rect x="5" y="4" width="14" height="17" rx="2"/><path d="M9 4V3h6v1M9 13l2 2 4-4"/>',
  start,
};
