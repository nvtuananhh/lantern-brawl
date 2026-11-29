// input.js — keyboard for both fighters, mouse for the menus.
// P1: A/D move, W jump, S block, F jab, G heavy, H special.
// P2: arrows move/jump/block, "," jab, "." heavy, "/" special.
// Keys are read as "held" plus edge-triggered "pressed" sets, so a tap
// fires exactly one move even when the key is held across frames.

const Input = (() => {
  const held = new Set();
  const pressed = new Set();
  const mouse = { x: 0, y: 0, clicked: false };
  let anyKey = false;

  const P1 = {
    left: 'KeyA', right: 'KeyD', up: 'KeyW', down: 'KeyS',
    jab: 'KeyF', heavy: 'KeyG', special: 'KeyH',
  };
  const P2 = {
    left: 'ArrowLeft', right: 'ArrowRight', up: 'ArrowUp', down: 'ArrowDown',
    jab: 'Comma', heavy: 'Period', special: 'Slash',
  };

  function onKeyDown(e) {
    if (e.repeat) return;
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) e.preventDefault();
    held.add(e.code);
    pressed.add(e.code);
    anyKey = true;
    AudioFX.unlock();
  }
  function onKeyUp(e) { held.delete(e.code); }
  function onMouseMove(e) {
    const r = e.target.getBoundingClientRect();
    mouse.x = e.clientX - r.left;
    mouse.y = e.clientY - r.top;
  }
  function onMouseDown(e) {
    const r = e.target.getBoundingClientRect();
    mouse.x = e.clientX - r.left;
    mouse.y = e.clientY - r.top;
    mouse.clicked = true;
    anyKey = true;
    AudioFX.unlock();
  }

  function read(map) {
    return {
      left: held.has(map.left),
      right: held.has(map.right),
      up: pressed.has(map.up),
      down: held.has(map.down),
      jab: pressed.has(map.jab),
      heavy: pressed.has(map.heavy),
      special: pressed.has(map.special),
    };
  }

  return {
    attach(canvas) {
      window.addEventListener('keydown', onKeyDown);
      window.addEventListener('keyup', onKeyUp);
      canvas.addEventListener('mousemove', onMouseMove);
      canvas.addEventListener('mousedown', onMouseDown);
    },
    p1() { return read(P1); },
    p2() { return read(P2); },
    mouse() { return mouse; },
    anyKey() { return anyKey; },
    consumeClick() { const c = mouse.clicked; mouse.clicked = false; return c; },
    endFrame() { pressed.clear(); },
    // A tiny brain for demo / staged shots: walks toward the foe, blocks
    // sometimes, and throws a move when in range. Deterministic per seed.
    ai(f, foe, seed) {
      const out = { left: false, right: false, up: false, down: false, jab: false, heavy: false, special: false };
      const dist = Math.abs(foe.x - f.x);
      const toward = foe.x > f.x ? 'right' : 'left';
      const r = (((seed * 2654435761) >>> 0) % 1000) / 1000;
      if (f.state === 'idle' || f.state === 'walk') {
        if (dist > 95) out[toward] = true;
        else if (r < 0.12) out.heavy = true;
        else if (r < 0.45) out.jab = true;
        else if (r < 0.55 && f.meter > 0) out.special = true;
        else if (r < 0.62) out.down = true;
        else if (r < 0.68) out.up = true;
      }
      return out;
    },
  };
})();
