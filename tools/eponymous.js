// Eponymous: read a precise definition, type the name. The list is in eponymous/list.txt and the drawings in eponymous/pictures.js.
import { rapid } from '../lib/rapid.js';
import { picture } from './eponymous/pictures.js';

const kinds = { A: 'Anatomy', S: 'Signs and triads', D: 'Diseases and syndromes', H: 'Hernias', O: 'Operations and tools', C: 'Classifications and scores', M: 'Metastases', L: 'Blood', P: 'Physiology' };

// "Calot’s Node" becomes ["calot", "node"].
const words = (text) => text.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/['’‘`]s\b/g, '').replace(/['’‘`.]/g, '').split(/[^a-z0-9]+/).filter(Boolean);

const cells = (line) => line.slice(2).split(' | ').map((x) => x.trim());

function parse(text) {
  const list = [];
  let topic;
  for (const line of text.split('\n')) {
    if (line.startsWith('# ')) topic = line.slice(2).trim();
    else if (line.startsWith('= ')) list.at(-1).why = line.slice(2).trim();
    else if (line.startsWith('> ')) list.at(-1).table = { title: list.at(-1).title, head: cells(line), rows: [] };
    else if (line.startsWith('- ')) list.at(-1).table.rows.push(cells(line));
    else if (/^[123] /.test(line)) {
      const [tag, label, name, accept, prompt, point, drawing] = line.split(' | ');
      list.push({
        key: `${name}, ${label}`, title: name, answer: name, label, prompt, points: [point], topic, rank: Number(tag[0]), kind: kinds[tag[2]],
        accept: accept.split(', ').map(words), picture: drawing && picture(drawing.trim()),
      });
    }
  }
  const names = new Set(list.flatMap((c) => c.accept.flat()));
  for (const c of list) c.names = names;
  return list;
}

// Edits needed to turn one word into the other, where swapping two neighbors counts as one.
function distance(a, b) {
  const d = Array.from({ length: a.length + 1 }, (_, i) => [i]);
  for (let j = 1; j <= b.length; j += 1) d[0][j] = j;
  for (let i = 1; i <= a.length; i += 1) {
    for (let j = 1; j <= b.length; j += 1) {
      d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1]) d[i][j] = Math.min(d[i][j], d[i - 2][j - 2] + 1);
    }
  }
  return d[a.length][b.length];
}

// Only the name counts, and small spelling slips are fine, unless the slip is another name on the list.
function check(c, typed) {
  const given = words(typed);
  const same = (want, got) => want === got || (!c.names.has(got) && distance(want, got) <= (want.length < 5 ? 0 : want.length < 8 ? 1 : 2));
  return c.accept.some((name) => name.every((want) => given.some((got) => same(want, got))) || distance(name.join(''), given.join('')) === 0);
}

export default rapid({
  id: 'eponymous',
  name: 'Eponymous',
  icon: '<path d="M4 20h4L19 9l-4-4L4 16zM13 7l4 4"/>',
  file: new URL('eponymous/list.txt', import.meta.url),
  things: 'names',
  kinds: 'By type of name',
  parse,
  check,
});
