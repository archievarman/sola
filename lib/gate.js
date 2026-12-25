// Asks for the passcode once per browser tab.
// The code here is public, so this keeps casual visitors out; it is not real security.
const SALT = 'b7ebf462a9b54c30be575e7b3d166ebd';
const HASH = '89f7de2c37710d663a320666be328880540489781f8a9633196960d3d9bd9d76';

async function matches(code) {
  const bytes = Uint8Array.from(SALT.match(/../g), (x) => parseInt(x, 16));
  const key = await crypto.subtle.importKey('raw', new TextEncoder().encode(code), 'PBKDF2', false, ['deriveBits']);
  const bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: bytes, iterations: 600000 }, key, 256);
  return [...new Uint8Array(bits)].map((x) => x.toString(16).padStart(2, '0')).join('') === HASH;
}

export function unlock() {
  try { if (sessionStorage.getItem('unlocked') === HASH) return Promise.resolve(); } catch {}
  return new Promise((resolve) => {
    const gate = document.createElement('form');
    gate.className = 'gate';
    gate.innerHTML = `<div class="panel">
      <h1>Sola</h1>
      <label for="code">Passcode</label>
      <input id="code" type="password" inputmode="numeric" autocomplete="current-password" aria-describedby="code-note">
      <p id="code-note" role="alert"></p>
      <button class="go">Open</button>
    </div>`;
    document.body.append(gate);
    const input = gate.querySelector('input');
    const note = gate.querySelector('[role=alert]');
    const button = gate.querySelector('button');
    input.focus();
    gate.addEventListener('submit', async (event) => {
      event.preventDefault();
      if (button.disabled) return;
      button.disabled = true;
      const ok = await matches(input.value);
      button.disabled = false;
      if (!ok) {
        note.textContent = 'That passcode is wrong. Try again.';
        return input.select();
      }
      try { sessionStorage.setItem('unlocked', HASH); } catch {}
      gate.remove();
      resolve();
    });
  });
}
