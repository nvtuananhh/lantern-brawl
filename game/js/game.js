// game.js — the loop that runs the fight.
// States: title → fight → roundEnd (KO slow-mo) → fight … → matchEnd.
// A 60-second round clock, best of 3 rounds, hitstop on every connect,
// slow motion on the KO, and a rematch. ?demo=1 plays both fighters with
// the built-in brain; ?shot=1..4 freezes a staged moment for screenshots.

const Game = (() => {
  const canvas = document.getElementById('game');
  const ctx = canvas.getContext('2d');
  const params = new URLSearchParams(location.search);
  const demoMode = params.get('demo') === '1';
  const shotNum = parseInt(params.get('shot') || '0', 10) || 0;

  const g = {
    state: 'title',
    p1: Fighters.makeFighter('linh', 420, 1),
    p2: Fighters.makeFighter('khang', 860, -1),
    projectiles: [],
    particles: [],
    timer: 60,
    round: 1,
    hitstop: 0,
    slowmo: 0,
    stateT: 0,
    roundEndT: 0,
    bannerText: '',
    bannerSub: '',
    shake: 0,
    frozen: false,
  };

  let lastTs = 0;
  let acc = 0;
  let seed = 12345;
  let titleBtn = null;
  let rematchBtn = null;

  function nextSeed() {
    seed = (seed * 1103515245 + 12345) & 0x7fffffff;
    return seed;
  }

  function startMatch() {
    g.p1.roundsWon = 0;
    g.p2.roundsWon = 0;
    g.round = 1;
    startRound();
  }

  function startRound() {
    Fighters.resetRound(g.p1, 420, 1);
    Fighters.resetRound(g.p2, 860, -1);
    g.projectiles = [];
    g.particles = [];
    g.timer = 60;
    g.state = 'fight';
    g.stateT = 0;
    g.hitstop = 0;
    g.slowmo = 0;
    AudioFX.bell();
  }

  function endRoundByKO(winner, loser) {
    winner.roundsWon++;
    g.state = 'roundEnd';
    g.stateT = 0;
    g.roundEndT = 0;
    g.slowmo = 75; // ~1.25s of slow motion on the KO
    g.bannerText = 'K.O.';
    g.bannerSub = winner.def.name + ' takes round ' + g.round + ' — ' + winner.def.name + ' ' + winner.def.title;
    AudioFX.ko();
    g.shake = 10;
  }

  function endRoundByTime() {
    const winner = g.p1.hp === g.p2.hp ? null : (g.p1.hp > g.p2.hp ? g.p1 : g.p2);
    if (!winner) {
      g.bannerText = 'DRAW';
      g.bannerSub = 'The round ends even — no one takes it';
    } else {
      winner.roundsWon++;
      g.bannerText = 'TIME';
      g.bannerSub = winner.def.name + ' takes round ' + g.round + ' on health';
    }
    g.state = 'roundEnd';
    g.stateT = 0;
    g.roundEndT = 0;
    AudioFX.bell();
  }

  function afterRound() {
    if (g.p1.roundsWon >= 2 || g.p2.roundsWon >= 2) {
      g.state = 'matchEnd';
      g.stateT = 0;
      AudioFX.roundWin();
    } else {
      g.round++;
      startRound();
    }
  }

  function tick() {
    g.stateT++;
    if (g.state !== 'fight') return;
    // Round clock.
    g.timer -= 1 / 60;
    if (g.timer <= 0) {
      g.timer = 0;
      endRoundByTime();
      return;
    }
    if (g.hitstop > 0) {
      g.hitstop--;
      return;
    }
    const in1 = demoMode ? Input.ai(g.p1, g.p2, nextSeed()) : Input.p1();
    const in2 = demoMode ? Input.ai(g.p2, g.p1, nextSeed()) : Input.p2();
    const ev1 = Fighters.update(g.p1, g.p2, in1, g.projectiles, g.particles);
    const ev2 = Fighters.update(g.p2, g.p1, in2, g.projectiles, g.particles);
    const evP = Fighters.updateProjectiles(g.projectiles, g.particles, (owner) => (owner === g.p1 ? g.p2 : g.p1));
    Fighters.updateParticles(g.particles);
    const ev = ev1 || ev2 || evP;
    if (ev && ev.hitstop) {
      g.hitstop = ev.hitstop;
      g.shake = Math.max(g.shake, 4);
    }
    if (g.p1.ko || g.p2.ko) {
      const winner = g.p1.ko ? g.p2 : g.p1;
      const loser = g.p1.ko ? g.p1 : g.p2;
      endRoundByKO(winner, loser);
    }
  }

  function render(t) {
    ctx.save();
    if (g.shake > 0) {
      ctx.translate((Math.random() - 0.5) * g.shake, (Math.random() - 0.5) * g.shake);
      g.shake *= 0.85;
      if (g.shake < 0.4) g.shake = 0;
    }
    Arena.draw(ctx, t);
    Render.drawProjectiles(ctx, g.projectiles);
    Render.drawFighter(ctx, g.p1, t);
    Render.drawFighter(ctx, g.p2, t);
    Render.drawParticles(ctx, g.particles);
    ctx.restore();
    if (g.state !== 'title') Render.drawHUD(ctx, g, t);
    if (g.state === 'title') {
      titleBtn = Render.drawTitle(ctx, t, Input.mouse());
    } else if (g.state === 'roundEnd') {
      if (g.slowmo <= 0) Render.banner(ctx, g.bannerText, g.bannerSub);
      else Render.banner(ctx, g.bannerText, g.bannerSub, '#ff5a2e');
    } else if (g.state === 'matchEnd') {
      rematchBtn = Render.drawMatchEnd(ctx, g, Input.mouse());
    }
  }

  function frame(ts) {
    requestAnimationFrame(frame);
    if (!lastTs) lastTs = ts;
    let dt = ts - lastTs;
    lastTs = ts;
    if (dt > 250) dt = 250;
    if (g.frozen) {
      render(ts);
      Input.endFrame();
      return;
    }
    // Slow motion stretches each tick; hitstop already freezes inside tick.
    const scale = g.slowmo > 0 ? 0.3 : 1;
    if (g.slowmo > 0) g.slowmo--;
    acc += dt * scale;
    let steps = 0;
    while (acc >= 1000 / 60 && steps < 5) {
      tick();
      acc -= 1000 / 60;
      steps++;
    }
    if (steps === 5) acc = 0;
    // Round-end pause, then the next round or the match end.
    if (g.state === 'roundEnd') {
      g.roundEndT++;
      if (g.roundEndT > 150) afterRound();
    }
    // Title → fight on click or any key; rematch on click or R.
    if (g.state === 'title') {
      const m = Input.mouse();
      const clicked = Input.consumeClick();
      if (clicked && titleBtn && m.x >= titleBtn.x && m.x <= titleBtn.x + titleBtn.w && m.y >= titleBtn.y && m.y <= titleBtn.y + titleBtn.h) {
        startMatch();
      } else if (Input.anyKey() && g.stateT > 30) {
        startMatch();
      }
    } else if (g.state === 'matchEnd') {
      const m = Input.mouse();
      const clicked = Input.consumeClick();
      const rPressed = Input.p1().jab || Input.p2().jab;
      if ((clicked && rematchBtn && m.x >= rematchBtn.x && m.x <= rematchBtn.x + rematchBtn.w && m.y >= rematchBtn.y && m.y <= rematchBtn.y + rematchBtn.h) || rPressed) {
        startMatch();
      }
    }
    render(ts);
    Input.endFrame();
  }

  // Staged moments for the screenshots (?shot=1..4). Each sets the exact
  // state and freezes the sim, so the shot is the same every run.
  function stageShot(n) {
    startMatch();
    if (n === 1) {
      // Mid-fight: both healthy, close in, LINH's jab just landed.
      g.p1.x = 560; g.p2.x = 660;
      g.p1.hp = 100; g.p2.hp = 94;
      g.timer = 47;
      g.p2.state = 'hit'; g.p2.stateT = 4;
      Fighters.spawnSparks(g.particles, 640, 480, '#f6b73c', 16, 6);
    } else if (n === 2) {
      // LINH's Lantern Flare arcs across the roof while KHANG blocks.
      g.p1.x = 420; g.p2.x = 830;
      g.p1.hp = 88; g.p2.hp = 96;
      g.timer = 38;
      g.p1.state = 'attack'; g.p1.attack = 'flare'; g.p1.stateT = 17;
      g.p2.state = 'block'; g.p2.blocking = true;
      g.projectiles.push({ x: 640, y: 470, vx: 9, vy: -1.2, r: 16, dmg: 10, owner: g.p1, colour: '#ff9a2e', life: 90 });
    } else if (n === 3) {
      // The clash: KHANG's heavy swing meets LINH mid-jab, sparks flying.
      g.p1.x = 590; g.p2.x = 700;
      g.p1.hp = 71; g.p2.hp = 68;
      g.timer = 24;
      g.p1.state = 'attack'; g.p1.attack = 'jab'; g.p1.stateT = 5;
      g.p2.state = 'attack'; g.p2.attack = 'heavy'; g.p2.stateT = 13;
      g.p2.meter = 2; g.p1.meter = 3;
      Fighters.spawnSparks(g.particles, 660, 470, '#ffd23e', 22, 7);
      Fighters.spawnSparks(g.particles, 660, 470, '#7ee0d2', 10, 5);
    } else if (n === 4) {
      // The round ends: KHANG down, LINH takes round 2, K.O. banner up.
      g.p1.x = 560; g.p2.x = 700;
      g.p1.hp = 54; g.p2.hp = 0;
      g.p1.roundsWon = 1; g.p2.roundsWon = 0;
      g.round = 2;
      g.timer = 12;
      g.p2.ko = true; g.p2.state = 'ko'; g.p2.stateT = 30;
      g.p1.state = 'idle';
      g.state = 'roundEnd';
      g.bannerText = 'K.O.';
      g.bannerSub = 'LINH takes round 2 — LINH the Lantern Keeper';
      g.slowmo = 0;
      g.roundEndT = 999; // hold the banner; the shot freezes the frame
    }
    g.frozen = true;
    window.__shotReady = true;
  }

  function boot() {
    Input.attach(canvas);
    window.addEventListener('keydown', (e) => {
      if (e.code === 'KeyM') AudioFX.toggleMute();
    });
    if (shotNum >= 1 && shotNum <= 4) {
      stageShot(shotNum);
    } else if (demoMode) {
      startMatch();
      window.__shotReady = true;
    }
    window.__game = g;
    requestAnimationFrame(frame);
  }

  document.addEventListener('DOMContentLoaded', boot);
  return { g };
})();
