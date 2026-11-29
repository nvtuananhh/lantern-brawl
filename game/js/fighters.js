// fighters.js — the two fighters, their moves, and the fight itself.
// Every move has a trade-off the legend states plainly: jab is fast, weak
// and short; heavy is slow, strong, long-reaching and leaves you open;
// special costs one lantern; block stops you moving and still takes chip.

const Fighters = (() => {
  const GROUND_Y = 600;
  const GRAVITY = 0.9;

  // startup / active / recovery are frames at 60fps. range is pixels in
  // front of the fighter's feet. kb is knockback speed.
  const MOVES = {
    jab:     { startup: 4,  active: 3,  recovery: 8,  range: 82,  dmg: 5,  kb: 2.5, hitstop: 4, stun: 11 },
    heavy:   { startup: 12, active: 4,  recovery: 18, range: 116, dmg: 12, kb: 6,   hitstop: 7, stun: 26, stagger: true },
    flare:   { startup: 16, active: 2,  recovery: 16, range: 60,  dmg: 4,  kb: 2,   hitstop: 4, stun: 11, projectile: true },
    dive:    { startup: 10, active: 99, recovery: 14, range: 96,  dmg: 16, kb: 8,   hitstop: 8, stun: 30, stagger: true, dive: true },
  };

  const DEFS = {
    linh: {
      id: 'linh', name: 'LINH', title: 'the Lantern Keeper',
      colour: '#e8392e', trim: '#f6b73c', dark: '#7d1410',
      skin: '#f2c49b', special: 'flare', specialName: 'Lantern Flare',
      speed: 4.4, jumpV: -15.5, height: 168, build: 'slim',
    },
    khang: {
      id: 'khang', name: 'KHANG', title: 'the Kite Hawk',
      colour: '#0f7d8c', trim: '#7ee0d2', dark: '#073a44',
      skin: '#d9a06b', special: 'dive', specialName: 'Kite Dive',
      speed: 3.7, jumpV: -14.5, height: 186, build: 'broad',
    },
  };

  function makeFighter(defId, x, dir) {
    const def = DEFS[defId];
    return {
      def, x, y: GROUND_Y, vx: 0, vy: 0, dir,
      hp: 100, meter: 1, roundsWon: 0,
      state: 'idle', stateT: 0, attack: null, attackHit: false,
      onGround: true, ko: false, blocking: false,
    };
  }

  function resetRound(f, x, dir) {
    f.x = x; f.y = GROUND_Y; f.vx = 0; f.vy = 0; f.dir = dir;
    f.hp = 100; f.state = 'idle'; f.stateT = 0; f.attack = null;
    f.attackHit = false; f.onGround = true; f.ko = false; f.blocking = false;
  }

  function startAttack(f, moveName) {
    const move = MOVES[moveName];
    if (!move) return false;
    if (moveName === f.def.special && f.meter < 1) return false;
    if (moveName === f.def.special) f.meter -= 1;
    f.attack = moveName;
    f.state = 'attack';
    f.stateT = 0;
    f.attackHit = false;
    f.blocking = false;
    if (moveName === 'flare') AudioFX.special();
    else if (moveName === 'heavy') AudioFX.heavy();
    else AudioFX.jab();
    return true;
  }

  function spawnSparks(particles, x, y, colour, n, power) {
    for (let i = 0; i < n; i++) {
      const a = Math.random() * Math.PI * 2;
      const sp = (Math.random() * 0.7 + 0.3) * (power || 5);
      particles.push({
        // Spread out at once, so a frozen staged frame shows a burst, not one dot.
        x: x + (Math.random() - 0.5) * 46, y: y + (Math.random() - 0.5) * 34,
        vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 1.5,
        life: 14 + Math.random() * 10, colour: i % 3 === 0 ? '#ffffff' : colour,
        size: 3 + Math.random() * 4,
      });
    }
  }

  function landHit(att, def, move, particles) {
    const blocked = def.state === 'block' || (def.state === 'idle' && def.blocking);
    const chip = blocked ? 1 : 0;
    const dmg = blocked ? chip : move.dmg;
    def.hp = Math.max(0, def.hp - dmg);
    def.vx = att.dir * (blocked ? move.kb * 0.4 : move.kb);
    if (blocked) {
      def.state = 'block';
      def.stateT = 0;
      AudioFX.block();
      spawnSparks(particles, def.x - att.dir * 30, def.y - 110, '#cfe8ff', 6, 3);
    } else {
      def.state = move.stagger ? 'stagger' : 'hit';
      def.stateT = 0;
      AudioFX.hit();
      spawnSparks(particles, def.x - att.dir * 30, def.y - 110, att.def.trim, 14, 6);
      spawnSparks(particles, def.x - att.dir * 30, def.y - 110, '#ffd23e', 8, 4);
    }
    att.meter = Math.min(3, att.meter + (blocked ? 0 : 1));
    if (def.hp <= 0) {
      def.ko = true;
      def.state = 'ko';
      def.stateT = 0;
      def.vx = att.dir * 7;
    }
    return { hitstop: move.hitstop, blocked };
  }

  function attackReachBox(f, move) {
    const reach = move.range;
    const x0 = f.dir > 0 ? f.x : f.x - reach;
    return { x0, x1: x0 + reach, y0: f.y - f.def.height, y1: f.y };
  }

  function bodyBox(f) {
    return { x0: f.x - 34, x1: f.x + 34, y0: f.y - f.def.height, y1: f.y };
  }

  function boxesOverlap(a, b) {
    return a.x0 < b.x1 && a.x1 > b.x0 && a.y0 < b.y1 && a.y1 > b.y0;
  }

  // One fixed tick (1/60s). Returns an event object the game loop reacts to
  // ({hitstop, ko}) or null.
  function update(f, foe, input, projectiles, particles) {
    if (f.ko) {
      f.stateT++;
      f.x += f.vx;
      f.vx *= 0.85;
      if (f.x < 60) f.x = 60;
      if (f.x > 1220) f.x = 1220;
      return null;
    }
    f.stateT++;
    let event = null;

    // Face the foe whenever free to act.
    if (f.state === 'idle' || f.state === 'walk' || f.state === 'block') {
      f.dir = foe.x >= f.x ? 1 : -1;
    }

    switch (f.state) {
      case 'idle':
      case 'walk': {
        f.blocking = !!input.down && f.onGround;
        if (f.blocking) { f.state = 'block'; f.stateT = 0; break; }
        let mv = 0;
        if (input.left) mv -= 1;
        if (input.right) mv += 1;
        if (mv !== 0) {
          f.state = 'walk';
          f.vx = mv * f.def.speed;
          // Never walk past the foe: fighters push against each other.
          const next = f.x + f.vx;
          if (Math.abs(next - foe.x) < 64 && ((mv > 0) === (foe.x > f.x))) f.vx = 0;
        } else {
          f.state = 'idle';
          f.vx = 0;
        }
        if (input.up && f.onGround) {
          f.vy = f.def.jumpV;
          f.onGround = false;
          f.state = 'jump';
          AudioFX.jump();
        } else if (input.jab) startAttack(f, 'jab');
        else if (input.heavy) startAttack(f, 'heavy');
        else if (input.special) startAttack(f, f.def.special);
        break;
      }
      case 'block': {
        f.vx = 0;
        f.blocking = !!input.down;
        if (!f.blocking) { f.state = 'idle'; f.stateT = 0; }
        break;
      }
      case 'jump': {
        let mv = 0;
        if (input.left) mv -= 1;
        if (input.right) mv += 1;
        f.vx = mv * f.def.speed * 0.8;
        if (input.jab) startAttack(f, 'jab');
        else if (input.heavy) startAttack(f, 'heavy');
        break;
      }
      case 'attack': {
        const move = MOVES[f.attack];
        const t = f.stateT;
        if (move.dive) {
          // Kite Dive: leap up-forward, then fall onto the foe.
          if (t === move.startup) { f.vy = -12; f.vx = f.dir * 7.5; f.onGround = false; }
          if (!f.onGround && f.vy > 0) f.vy += 0.35; // dive accelerates down
          if (f.onGround && t > move.startup) {
            f.state = 'idle'; f.stateT = 0; f.attack = null;
            spawnSparks(particles, f.x, f.y - 6, '#d8c9a3', 10, 4);
          }
        } else if (t === move.startup + move.active + move.recovery) {
          f.state = 'idle'; f.stateT = 0; f.attack = null;
        }
        // Active frames: one hit check per attack.
        if (!f.attackHit && t >= move.startup && t < move.startup + move.active) {
          if (move.projectile && t === move.startup) {
            projectiles.push({
              x: f.x + f.dir * 50, y: f.y - 120, vx: f.dir * 9, vy: -1.2,
              r: 16, dmg: 10, owner: f, colour: '#ff9a2e', life: 90,
            });
            f.attackHit = true;
          } else if (!move.projectile && !move.dive) {
            const box = attackReachBox(f, move);
            if (boxesOverlap(box, bodyBox(foe))) {
              const hit = landHit(f, foe, move, particles);
              f.attackHit = true;
              event = { hitstop: hit.hitstop };
              if (foe.ko) event.ko = true;
            }
          }
        }
        // Dive hit: while falling, the body itself is the weapon.
        if (move.dive && !f.attackHit && !f.onGround && f.vy > 2) {
          const box = { x0: f.x - 40, x1: f.x + 40, y0: f.y - f.def.height, y1: f.y + 10 };
          if (boxesOverlap(box, bodyBox(foe))) {
            const hit = landHit(f, foe, move, particles);
            f.attackHit = true;
            event = { hitstop: hit.hitstop };
            if (foe.ko) event.ko = true;
          }
        }
        break;
      }
      case 'hit': {
        f.vx *= 0.8;
        if (f.stateT >= 11) { f.state = 'idle'; f.stateT = 0; }
        break;
      }
      case 'stagger': {
        f.vx *= 0.85;
        if (f.stateT >= 26) { f.state = 'idle'; f.stateT = 0; }
        break;
      }
    }

    // Gravity and floor.
    if (!f.onGround) f.vy += GRAVITY;
    f.x += f.vx;
    f.y += f.vy;
    if (f.y >= GROUND_Y) {
      f.y = GROUND_Y;
      f.vy = 0;
      if (!f.onGround) {
        f.onGround = true;
        if (f.state === 'jump') { f.state = 'idle'; f.stateT = 0; }
      }
    }
    if (f.x < 60) f.x = 60;
    if (f.x > 1220) f.x = 1220;
    // The fighters never overlap: push apart.
    if (Math.abs(f.x - foe.x) < 64 && Math.abs(f.y - foe.y) < 140) {
      const push = (64 - Math.abs(f.x - foe.x)) / 2;
      const s = f.x < foe.x ? -1 : 1;
      f.x += s * push;
      foe.x -= s * push;
    }
    return event;
  }

  // Returns an event the game loop reacts to ({hitstop, ko}) or null.
  function updateProjectiles(projectiles, particles, foeOf) {
    let event = null;
    for (let i = projectiles.length - 1; i >= 0; i--) {
      const p = projectiles[i];
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.12;
      p.life--;
      if (Math.random() < 0.6) {
        particles.push({ x: p.x, y: p.y, vx: (Math.random() - 0.5) * 2, vy: (Math.random() - 0.5) * 2, life: 10, colour: '#ff9a2e', size: 3 });
      }
      let dead = p.life <= 0 || p.x < 0 || p.x > 1280 || p.y > GROUND_Y;
      if (!dead) {
        const foe = foeOf(p.owner);
        const box = bodyBox(foe);
        if (p.x > box.x0 - p.r && p.x < box.x1 + p.r && p.y > box.y0 - p.r && p.y < box.y1 + p.r) {
          const hit = landHit(p.owner, foe, { dmg: p.dmg, kb: 5, hitstop: 6, stun: 22, stagger: true }, particles);
          p.owner.meter = Math.min(3, p.owner.meter + 1);
          dead = true;
          event = { hitstop: hit.hitstop };
          if (foe.ko) event.ko = true;
        }
      }
      if (dead) projectiles.splice(i, 1);
    }
    return event;
  }

  function updateParticles(particles) {
    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.x += p.vx;
      p.y += p.vy;
      p.vy += 0.25;
      p.life--;
      if (p.life <= 0) particles.splice(i, 1);
    }
  }

  return {
    GROUND_Y, MOVES, DEFS,
    makeFighter, resetRound, startAttack,
    update, updateProjectiles, updateParticles, spawnSparks,
  };
})();
