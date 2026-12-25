// Every tool in the sidebar. To add one: create tools/<name>.js and list it here.
import addition from './tools/addition.js';

const tools = [addition];

const nav = document.getElementById('nav');
const main = document.getElementById('main');
let stop;

for (const tool of tools) {
  const link = document.createElement('a');
  link.href = `#${tool.id}`;
  link.textContent = tool.name;
  // Clicking the tool that is already open starts it again.
  link.addEventListener('click', () => {
    if (location.hash === link.hash) open();
  });
  nav.append(link);
}

function open() {
  const tool = tools.find((t) => t.id === location.hash.slice(1)) ?? tools[0];
  stop?.();
  for (const link of nav.children) {
    if (link.hash === `#${tool.id}`) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  }
  document.title = `${tool.name} – Sola`;
  main.replaceChildren();
  stop = tool.start(main);
}

addEventListener('hashchange', open);
open();
