// Every tool in the sidebar. To add one: create tools/<name>.js and list it here.
import { unlock } from './lib/gate.js';
import absite from './tools/absite.js';
import score from './tools/score.js';
import conditions from './tools/conditions.js';
import nextStep from './tools/next-step.js';
import numbers from './tools/numbers.js';
import eponymous from './tools/eponymous.js';

const tools = [absite, score, conditions, nextStep, numbers, eponymous];

const nav = document.getElementById('nav');
const main = document.getElementById('main');
const toggle = document.getElementById('toggle');
let stop;

for (const tool of tools) {
  const link = document.createElement('a');
  link.href = `#${tool.id}`;
  link.title = tool.name;
  link.innerHTML = `<svg viewBox="0 0 24 24" aria-hidden="true">${tool.icon}</svg><span>${tool.name}</span>`;
  // Clicking the tool that is already open starts it again.
  link.addEventListener('click', () => {
    if (location.hash === link.hash) open();
  });
  nav.append(link);
}

function open() {
  // A tool can have its own pages, such as #score/analytics.
  const tool = tools.find((t) => t.id === location.hash.slice(1).split('/')[0]) ?? tools[0];
  stop?.();
  for (const link of nav.children) {
    if (link.hash === `#${tool.id}`) {
      link.setAttribute('aria-current', 'page');
      // On a phone the menu scrolls sideways, so keep the open page in the middle of it.
      nav.scrollLeft = link.offsetLeft - nav.offsetLeft - (nav.clientWidth - link.offsetWidth) / 2;
    } else link.removeAttribute('aria-current');
  }
  document.title = `${tool.name} – Sola`;
  main.replaceChildren();
  scrollTo(0, 0);
  stop = tool.start(main);
}

function setCollapsed(collapsed) {
  document.body.classList.toggle('collapsed', collapsed);
  toggle.setAttribute('aria-expanded', String(!collapsed));
  toggle.setAttribute('aria-label', collapsed ? 'Expand sidebar' : 'Collapse sidebar');
}
toggle.addEventListener('click', () => {
  const collapsed = !document.body.classList.contains('collapsed');
  setCollapsed(collapsed);
  try { localStorage.setItem('collapsed', collapsed ? '1' : ''); } catch {}
});
try { setCollapsed(localStorage.getItem('collapsed') === '1'); } catch {}

await unlock();
document.body.classList.remove('locked');
addEventListener('hashchange', open);
open();
