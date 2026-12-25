// Numbers: the cutoffs, doses, margins and times worth knowing cold. They are in numbers/numbers.txt.
import { hash, rapid } from '../lib/rapid.js';

const kinds = { C: 'Cutoffs', T: 'Timing', D: 'Doses and rates', E: 'Margins and nodes', N: 'Normal values and math', A: 'Ages and angles' };

function parse(text) {
  const list = [];
  let topic;
  for (const line of text.split('\n')) {
    if (line.startsWith('# ')) topic = line.slice(2).trim();
    else if (/^[123] /.test(line)) {
      const [tag, prompt, choices, point] = line.split(' | ');
      const options = choices.replaceAll(' percent', '%').split('; ');
      const answer = options.find((o) => o.startsWith('*')).slice(1);
      list.push({
        key: hash(prompt), prompt, answer, options: options.map((o) => o.replace('*', '')), points: [point], topic, rank: Number(tag[0]), kind: kinds[tag[2]], title: prompt,
      });
    }
  }
  return list;
}

const table = (items) => `<dl class="facts">${items.map((c) => `<div><dt>${c.prompt}</dt><dd>${c.answer}</dd></div>`).join('')}</dl>`;

export default rapid({
  id: 'numbers',
  name: 'Numbers',
  icon: '<path d="M10 4 8 20M16 4l-2 16M4 9h16M4 15h16"/>',
  file: new URL('numbers/numbers.txt', import.meta.url),
  things: 'numbers',
  ordered: true,
  kinds: 'By type of number',
  parse,
  relearn: table,
  // The whole list, for a last read before the exam.
  extra: (bank) => ({
    end: `<section><h2>Every number</h2>${[...new Set(bank.map((c) => c.topic))].map((topic) => `
      <details class="entry"><summary>${topic}</summary>${table(bank.filter((c) => c.topic === topic))}</details>`).join('')}</section>`,
  }),
});
