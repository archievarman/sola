// Pieces the tools share.
export const arrow = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';

export function shuffle(list) {
  const out = [...list];
  for (let i = out.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

// Page title, one line under it, and the "New set" button.
export function head(title, sub) {
  return `<div class="head">
    <div><h1>${title}</h1><p>${sub}</p></div>
    <button type="button" class="quiet" data-new>New set</button>
  </div>`;
}

// The list of the set beside the current card. rows: [{ label, state, note }]
export function setList(rows) {
  const text = { right: 'Correct', wrong: 'Missed', now: 'Now', '': '' };
  return `<ol class="set" aria-label="This set">${rows.map((r) => `
    <li class="${r.state}"><span>${r.label}</span><span>${r.note ?? text[r.state]}</span></li>`).join('')}</ol>`;
}

export const stateOf = (answered, right, current) => (answered ? (right ? 'right' : 'wrong') : current ? 'now' : '');

// Labelled bars. rows: [{ name, value, width in percent, note, href }]
export const bars = (rows) => `<div class="bars">${rows.map((r) => `
  <${r.href ? `a href="${r.href}"` : 'div'} class="row"><span>${r.name}</span><span>${r.value}</span>
    <i><b style="width:${Math.max(1, r.width)}%"></b></i><small>${r.note}</small></${r.href ? 'a' : 'div'}>`).join('')}</div>`;
