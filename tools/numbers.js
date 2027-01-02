// Numbers: the cutoffs, doses, margins and times worth knowing cold. They are in numbers/numbers.txt.
import { hash, rapid } from '../lib/rapid.js';
import { picture } from './eponymous/pictures.js';

const kinds = { C: 'Cutoffs', T: 'Timing', D: 'Doses and rates', E: 'Margins and nodes', N: 'Normal values and math', A: 'Ages and angles' };

const cells = (line) => line.slice(2).replace(/(\d) percent/g, '$1%').split(' | ').map((x) => x.trim());

function parse(text) {
  const list = [];
  const tables = new Map();
  let topic, table;
  for (const line of text.split('\n')) {
    if (line.startsWith('## ')) tables.set(line.slice(3).trim(), table = { title: line.slice(3).trim(), head: [], rows: [] });
    else if (line.startsWith('> ')) table.head = cells(line);
    else if (line.startsWith('= ')) list.at(-1).why = line.slice(2).replace(/(\d) percent/g, '$1%').trim();
    else if (line.startsWith('! ')) list.at(-1).drawing = picture(line.slice(2).trim());
    else if (line.startsWith('- ')) table.rows.push(cells(line));
    else if (line.startsWith('# ')) topic = line.slice(2).trim();
    else if (/^[123] /.test(line)) {
      const [tag, prompt, choices, point, link = ''] = line.split(' | ');
      const options = choices.replace(/(\d) percent/g, '$1%').split('; ');
      const answer = options.find((o) => o.startsWith('*')).slice(1);
      list.push({
        key: hash(prompt), prompt, answer, options: options.map((o) => o.replace('*', '')), points: [point], topic, rank: Number(tag[0]), kind: kinds[tag[2]], title: prompt, link,
      });
    }
  }
  // "Breast margins 2" is the table called Breast margins, with its second row marked.
  for (const c of list) {
    const [, name, row] = c.link.match(/^(.*?)(?: (\d+))?$/);
    if (tables.has(name)) c.table = { ...tables.get(name), row: Number(row) - 1 };
  }
  return list;
}

const facts = (items, why) => `<dl class="facts">${items.map((c) => `<div><dt>${c.prompt}</dt><dd>${c.answer}</dd>${why && c.why ? `<dd class="reason">${c.why}</dd>` : ''}</div>`).join('')}</dl>`;

export default rapid({
  id: 'numbers',
  name: 'Numbers',
  icon: '<path d="M10 4 8 20M16 4l-2 16M4 9h16M4 15h16"/>',
  file: new URL('numbers/numbers.txt', import.meta.url),
  things: 'numbers',
  ordered: true,
  kinds: 'By type of number',
  parse,
  relearn: (items) => facts(items, true),
  // The whole list, for a last read before the exam.
  extra: (bank) => ({
    end: `<section><h2>Every number</h2>${[...new Set(bank.map((c) => c.topic))].map((topic) => `
      <details class="entry"><summary>${topic}</summary>${facts(bank.filter((c) => c.topic === topic))}</details>`).join('')}</section>`,
  }),
});
