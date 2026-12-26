// Next Step: one scenario, four moves. Scenarios come in sets where one changed detail changes the answer.
// They are in next-step/scenarios.txt.
import { hash, rapid } from '../lib/rapid.js';

const kinds = { F: 'First move', T: 'Which test', O: 'Operate or wait', E: 'How much to do', D: 'Which treatment' };

function parse(text) {
  const list = [];
  let topic, set;
  for (const line of text.split('\n')) {
    if (line.startsWith('## ')) set = { title: line.slice(7).trim(), kind: kinds[line[5]], rank: Number(line[3]), topic, options: [], steps: [] };
    else if (line.startsWith('# ')) topic = line.slice(2).trim();
    else if (line.startsWith('- ')) set.options.push(line.slice(2).trim());
    else if (line.startsWith('= ')) set.steps.push(line.slice(2).trim());
    else if (/^[1-4] /.test(line)) {
      const [prompt, point] = line.slice(2).split(' | ');
      list.push({ ...set, key: hash(set.title + prompt), label: set.title, group: set.title, prompt, answer: set.options[line[0] - 1], points: [point] });
    }
  }
  return list;
}

// Sets where some scenarios are right and others missed: the detail that changes the answer is not solid yet.
function extra(bank, log, seen) {
  const sets = Map.groupBy ? Map.groupBy(bank, (c) => c.group) : bank.reduce((m, c) => m.set(c.group, [...(m.get(c.group) ?? []), c]), new Map());
  const split = [...sets].filter(([, all]) => all.some((c) => seen.get(c.key)?.right === 0) && all.some((c) => seen.get(c.key)?.right)).slice(0, 8);
  return {
    middle: split.length ? `<section><h2>Details that change the answer</h2><p class="soft">You have part of each set. The missed ones are marked.</p>
      ${split.map(([title, all]) => `<div class="mix"><h3>${title}</h3>${all.filter((c) => seen.has(c.key)).map((c) => `
        <p${seen.get(c.key).right ? '' : ' class="miss"'}>${c.prompt} <strong>${c.answer}.</strong> ${c.points[0]}</p>`).join('')}</div>`).join('')}</section>` : '',
  };
}

export default rapid({
  id: 'next-step',
  name: 'Next Step',
  icon: '<path d="M6 4v7a4 4 0 0 0 4 4h9M15 11l4 4-4 4"/>',
  file: new URL('next-step/scenarios.txt', import.meta.url),
  things: 'decisions',
  kinds: 'By type of decision',
  parse,
  extra,
});
