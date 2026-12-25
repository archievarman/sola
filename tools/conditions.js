// Conditions: one clue, four conditions to choose from. Clues are in conditions/clues.txt.
import { rapid } from '../lib/rapid.js';

function parse(text) {
  const list = [];
  let topic, c;
  for (const line of text.split('\n')) {
    const rest = line.slice(2).trim();
    if (line.startsWith('## ')) {
      const [name] = line.slice(5).split(' | ');
      c = { key: name, title: name, answer: name, options: [name], topic, rank: Number(line[3]), points: [] };
      list.push(c);
    } else if (line.startsWith('# ')) topic = rest;
    else if (line.startsWith('? ')) c.prompt = rest;
    else if (line.startsWith('- ')) c.options.push(rest);
    else if (line.startsWith('= ')) c.points.push(rest);
  }
  return list;
}

// Pairs confused, counted in both directions. A pair missed once goes away when both are right again.
function extra(bank, log, seen) {
  const find = new Map(bank.map((c) => [c.key, c]));
  const pairs = new Map();
  for (const [name, right, , picked] of log) {
    if (right || !find.has(name) || !find.has(picked)) continue;
    const key = [name, picked].sort().join('|');
    pairs.set(key, (pairs.get(key) ?? 0) + 1);
  }
  const mix = [...pairs].map(([key, times]) => ({ two: key.split('|').map((x) => find.get(x)), times }))
    .filter((m) => m.times > 1 || m.two.some((c) => seen.get(c.key)?.right === 0))
    .sort((a, b) => b.times - a.times).slice(0, 8);
  return {
    middle: mix.length ? `<section><h2>Pairs you mix up</h2>${mix.map((m) => `<div class="mix">${m.two.map((c) => `
      <p><strong>${c.title}.</strong> ${c.prompt}</p>`).join('')}</div>`).join('')}</section>` : '',
  };
}

export default rapid({
  id: 'conditions',
  name: 'Conditions',
  icon: '<path d="M4 6h16M4 12h16M4 18h10"/>',
  file: new URL('conditions/clues.txt', import.meta.url),
  things: 'conditions',
  parse,
  extra,
});
