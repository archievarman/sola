// Five random addition flashcards, then a summary.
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
    cards = deal();
    index = 0;
    showCard();
  }

  function marks() {
    return cards.map((c, i) => {
      const state = c.given === undefined ? (i === index ? 'now' : '') : c.given === c.sum ? 'right' : 'wrong';
      return `<i class="${state}"></i>`;
    }).join('');
  }

  function showCard() {
    const card = cards[index];
    root.innerHTML = `
      <form class="drill" novalidate>
        <h1 class="sr">Addition</h1>
        <div class="marks" role="img" aria-label="Card ${index + 1} of ${CARDS}">${marks()}</div>
        <div class="card">
          <div class="sum" aria-hidden="true"><span>${card.a}</span><span class="plus">+</span><span>${card.b}</span></div>
          <input inputmode="numeric" maxlength="3" autocomplete="off" enterkeyhint="go"
            aria-label="${card.a} plus ${card.b}">
        </div>
        <p class="note" role="status"></p>
        <button>Check</button>
      </form>`;
    const form = root.querySelector('form');
    const input = root.querySelector('input');
    const note = root.querySelector('.note');
    const button = root.querySelector('button');
    input.addEventListener('input', () => { input.value = input.value.replace(/\D/g, ''); });
    form.addEventListener('submit', (event) => {
      event.preventDefault();
      if (card.given !== undefined) return next();
      if (input.value === '') {
        note.textContent = 'Type your answer first.';
        return input.focus();
      }
      card.given = Number(input.value);
      input.readOnly = true;
      root.querySelector('.marks').innerHTML = marks();
      button.textContent = index + 1 < CARDS ? 'Next card' : 'See results';
      if (card.given === card.sum) {
        note.textContent = 'Correct';
        timer = setTimeout(next, 800);
      } else {
        root.querySelector('.card').classList.add('missed');
        note.textContent = `${card.a} + ${card.b} = ${card.sum}`;
        button.focus();
      }
    });
    input.focus({ preventScroll: true });
  }

  function next() {
    clearTimeout(timer);
    index += 1;
    if (index < CARDS) showCard();
    else showResults();
  }

  function showResults() {
    const right = cards.filter((c) => c.given === c.sum).length;
    root.innerHTML = `
      <section class="drill">
        <h1>${right} of ${CARDS} correct</h1>
        <ul class="results">${cards.map((c) => `
          <li><span>${c.a} + ${c.b} = ${c.sum}</span>${c.given === c.sum ? '' : `<span class="miss">You put ${c.given}</span>`}</li>`).join('')}
        </ul>
        <button type="button">New set</button>
      </section>`;
    const button = root.querySelector('button');
    button.addEventListener('click', newSet);
    button.focus({ preventScroll: true });
  }

  newSet();
  return () => clearTimeout(timer);
}

export default { id: 'addition', name: 'Addition', start };
