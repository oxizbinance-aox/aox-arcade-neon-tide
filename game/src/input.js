// Keyboard + mouse input for Neon Tide. Both steer the skiff in the
// same frame the key or pointer moves — no input lag by design.
export function createInput(canvas) {
  const keys = new Set();
  const mouse = { x: 640, y: 360, down: false, active: false };

  function keyName(e) {
    return e.key.length === 1 ? e.key.toLowerCase() : e.key;
  }

  window.addEventListener('keydown', (e) => {
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(e.key)) e.preventDefault();
    keys.add(keyName(e));
  });
  window.addEventListener('keyup', (e) => keys.delete(keyName(e)));
  window.addEventListener('blur', () => keys.clear());

  function trackPointer(e) {
    const rect = canvas.getBoundingClientRect();
    mouse.x = ((e.clientX - rect.left) / rect.width) * canvas.width;
    mouse.y = ((e.clientY - rect.top) / rect.height) * canvas.height;
    mouse.active = true;
  }
  canvas.addEventListener('pointermove', trackPointer);
  canvas.addEventListener('pointerdown', (e) => {
    trackPointer(e);
    mouse.down = true;
  });
  window.addEventListener('pointerup', () => { mouse.down = false; });

  function steerVector() {
    let x = 0;
    let y = 0;
    if (keys.has('arrowleft') || keys.has('a')) x -= 1;
    if (keys.has('arrowright') || keys.has('d')) x += 1;
    if (keys.has('arrowup') || keys.has('w')) y -= 1;
    if (keys.has('arrowdown') || keys.has('s')) y += 1;
    const len = Math.hypot(x, y);
    if (len > 0) return { x: x / len, y: y / len, from: 'keys' };
    if (mouse.down && mouse.active) {
      return { x: mouse.x, y: mouse.y, from: 'mouse' };
    }
    return { x: 0, y: 0, from: 'none' };
  }

  return {
    keys,
    mouse,
    steerVector,
    firing() { return keys.has(' ') || mouse.down; },
    pressed(code) { return keys.has(code); },
    consume(code) { keys.delete(code); },
  };
}
