// Loads the question bank and works out progress. Nothing here draws.
const FILES = 28; // 01.txt to 28.txt, one topic each. The format is in the README.

export const kinds = { D: 'Diagnosis', W: 'Choosing the test', M: 'Management', S: 'Anatomy and science', C: 'Complications' };

// A question keeps its history as long as its wording does not change.
function hash(text) {
  let h = 2166136261;
  for (let i = 0; i < text.length; i += 1) h = Math.imul(h ^ text.charCodeAt(i), 16777619);
  return (h >>> 0).toString(36);
}

export function parse(text) {
  const topic = { name: '', conditions: [], questions: [] };
  let condition, q;
  for (const line of text.split('\n')) {
    const rest = line.slice(2).trim();
    if (line.startsWith('## ')) {
      condition = { name: line.slice(3).trim(), script: '', topic, questions: [] };
      topic.conditions.push(condition);
      q = undefined;
    } else if (line.startsWith('# ')) topic.name = rest;
    else if (line.startsWith('? ')) {
      const stem = rest.slice(2);
      q = { id: hash(stem), kind: rest[0], stem, choices: [], topic, condition };
      topic.questions.push(q);
      condition.questions.push(q);
    } else if (q && line.startsWith('+ ')) { q.answer = rest; q.choices.push(rest); }
    else if (q && line.startsWith('- ')) q.choices.push(rest);
    else if (q && line.startsWith('= ')) q.why = rest;
    else if (condition && !q && line.trim()) condition.script += line.trim();
  }
  return topic;
}

let loading;
export function load() {
  loading ??= Promise.all(Array.from({ length: FILES }, async (_, i) => {
    const res = await fetch(new URL(`${String(i + 1).padStart(2, '0')}.txt`, import.meta.url));
    if (!res.ok) throw new Error(res.status);
    return parse(await res.text());
  })).then((topics) => {
    topics.forEach((t, i) => { t.path = `#score/read/${i + 1}`; });
    const conditions = topics.flatMap((t) => t.conditions);
    const questions = topics.flatMap((t) => t.questions);
    return { topics, conditions, questions, byId: new Map(questions.map((q) => [q.id, q])) };
  }).catch((error) => { loading = undefined; throw error; });
  return loading;
}

// Saved in this browser only. log: [[question id, 1 right or 0 wrong, time in minutes]]
export function read(key, fallback) {
  try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; }
}
export function save(key, value) {
  try { localStorage.setItem(key, JSON.stringify(value)); } catch {}
}

export const log = read('score.log', []);
export function record(q, right) {
  log.push([q.id, right ? 1 : 0, Math.round(Date.now() / 60000)]);
  save('score.log', log);
}

// The latest answer to each question is what counts, so fixing a miss clears it.
export const latest = () => new Map(log.map(([id, right, at]) => [id, { right, at }]));

export function tally(questions, last) {
  const seen = questions.filter((q) => last.has(q.id));
  const right = seen.filter((q) => last.get(q.id).right).length;
  return { total: questions.length, seen: seen.length, right, missed: seen.length - right };
}

// Exam points still to gain in each topic: its share of the exam times the chance of a miss.
// A few answers say little, so each estimate leans toward the overall rate.
export function rank(bank, last) {
  const all = tally(bank.questions, last);
  const overall = all.seen ? all.right / all.seen : 0.5;
  return bank.topics.map((topic) => {
    const t = tally(topic.questions, last);
    const rate = (t.right + 3 * overall) / (t.seen + 3);
    return { topic, ...t, points: (100 * t.total / bank.questions.length) * (1 - rate) };
  }).sort((a, b) => b.points - a.points);
}
