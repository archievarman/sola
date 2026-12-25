// Five random addition flashcards, then the score.
import { arrow, head, setList, stateOf } from '../lib/ui.js';

const CARDS = 5;
const MAX = 12; // each number is 1 to MAX

const random = () => 1 + Math.floor(Math.random() * MAX);

function deal() {
  const cards = new Map();
  while (cards.size < CARDS) {
    const a = random();
    const b = random();
    cards.set([a, b].sort((x, y) => x - y).join('+'), { a, b, sum: a + b });
  }
  return [...cards.values()];
}

function start(root) {
  let cards, index, timer;

  function newSet() {
    clearTimeout(timer);
    cards = deal();
    index = 0;
    show();
  }

  const list = () => setList(cards.map((c, i) => {
    const done = c.given !== undefined;
    const right = c.given === c.sum;
    return {
      label: done ? `${c.a} + ${c.b} = ${c.sum}` : i === index ? `${c.a} + ${c.b}` : `Card ${i + 1}`,
      state: stateOf(done, right, i === index),
      note: done && !right ? `You put ${c.given}` : undefined,
    };
  }));

  const heading = () => (index === CARDS ? 'Set finished.' : `Card ${index + 1} of ${CARDS}. Type the answer.`);

  function show() {
    const done = index === CARDS;
    const right = cards.filter((c) => c.given === c.sum).length;
    root.innerHTML = head('Addition', heading())
      + `<div class="work">${done ? `
        <section class="panel score"><strong>${right} of ${CARDS}</strong><p>correct</p>
          <button type="button" class="go" data-new>New set ${arrow}</button></section>` : `
        <form class="panel" novalidate>
          <div class="sum">
            <span aria-hidden="true"></span><span class="plus" aria-hidden="true">+</span><span aria-hidden="true"></span>
            <input inputmode="numeric" maxlength="3" autocomplete="off" enterkeyhint="go">
          </div>
          <div class="foot"><p role="status"></p><button class="go"></button></div>
        </form>`}${list()}</div>`;
    for (const b of root.querySelectorAll('[data-new]')) b.addEventListener('click', newSet);
    if (done) return root.querySelector('.go').focus({ preventScroll: true });

    const input = root.querySelector('input');
    // Once checked, typing changes nothing. The field is not made read-only, because that closes the iPhone keyboard.
    input.addEventListener('input', () => { input.value = String(cards[index].given ?? input.value.replace(/\D/g, '')); });
    root.querySelector('form').addEventListener('submit', check);
    fill();
  }

  // Puts the current card into the form. The form stays for the whole set so the iPhone keyboard stays open.
  function fill() {
    const card = cards[index];
    const [a, , b] = root.querySelectorAll('.sum span');
    const input = root.querySelector('input');
    a.textContent = card.a;
    b.textContent = card.b;
    input.value = '';
    input.className = '';
    input.setAttribute('aria-label', `${card.a} plus ${card.b}`);
    root.querySelector('.head p').textContent = heading();
    root.querySelector('[role=status]').textContent = '';
    root.querySelector('.foot .go').textContent = 'Check';
    root.querySelector('.set').outerHTML = list();
    input.focus({ preventScroll: true });
  }

  function check(event) {
    event.preventDefault();
    const card = cards[index];
    const input = root.querySelector('input');
    const note = root.querySelector('[role=status]');
    const button = root.querySelector('.foot .go');
    if (card.given !== undefined) return next();
    if (input.value === '') {
      note.className = '';
      note.textContent = 'Type your answer first.';
      return input.focus();
    }
    card.given = Number(input.value);
    root.querySelector('.set').outerHTML = list();
    button.innerHTML = `${index + 1 < CARDS ? 'Next card' : 'See score'} ${arrow}`;
    if (card.given === card.sum) {
      note.className = 'ok';
      note.textContent = 'Correct';
      timer = setTimeout(next, 800);
    } else {
      input.classList.add('missed');
      note.className = 'bad';
      note.textContent = `${card.a} + ${card.b} = ${card.sum}`;
    }
  }

  function next() {
    clearTimeout(timer);
    index += 1;
    if (index < CARDS) fill();
    else show();
  }

  newSet();
  return () => clearTimeout(timer);
}

export default { id: 'addition', name: 'Addition', icon: '<path d="M12 5v14M5 12h14"/>', start };
