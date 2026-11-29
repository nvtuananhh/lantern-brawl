// render.js — everything the eye reads: the two fighters, the HUD, the
// banners. Fighters are drawn from code with thick outlines and flat,
// high-contrast colours so each silhouette reads at contact-sheet size:
// LINH tall and slim in red and gold with a lantern staff; KHANG broad
// in teal with a kite-wing cape.

const Render = (() => {
  const W = 1280;
  const H = 720;

  function limb(ctx, x0, y0, x1, y1, w, colour) {
    ctx.strokeStyle = colour;
    ctx.lineWidth = w;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(x0, y0);
    ctx.lineTo(x1, y1);
    ctx.stroke();
  }

  function drawFighter(ctx, f, t) {
    const d = f.def;
    const dir = f.dir;
    const h = d.height;
    const feetY = f.y;
    const bob = (f.state === 'idle' || f.state === 'block') ? Math.sin(t * 0.004 + (f.def.id === 'linh' ? 0 : 2)) * 2 : 0;
    const hipY = feetY - h * 0.52 + bob;
    const shoulderY = feetY - h * 0.82 + bob;
    const headY = feetY - h * 0.92 + bob;
    let x = f.x;
    const s = dir;

    ctx.save();
    if (f.state === 'ko') {
      // Fallen: lying on the floor, staff/cape dropped beside.
      ctx.translate(x, feetY - 14);
      ctx.rotate(s * 0.06);
      ctx.fillStyle = d.colour;
      ctx.fillRect(-70, -16, 140, 30);
      ctx.fillStyle = d.trim;
      ctx.fillRect(-70, -16, 140, 8);
      ctx.fillStyle = d.skin;
      ctx.beginPath();
      ctx.arc(82 * s, -10, 15, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#222';
      ctx.beginPath();
      ctx.arc(82 * s + 6, -14, 3, 0, Math.PI * 2);
      ctx.arc(82 * s + 10, -8, 3, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
      return;
    }

    const crouch = f.state === 'block' ? 12 : 0;
    const lean = f.state === 'hit' || f.state === 'stagger' ? -s * 10 : 0;
    const airTilt = !f.onGround ? s * 0.12 : 0;
    ctx.translate(x + lean, 0);
    ctx.rotate(airTilt);
    x = 0; // from here on, every limb is drawn relative to the fighter's feet

    // Shadow.
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    ctx.beginPath();
    ctx.ellipse(x, feetY + 4, 52, 9, 0, 0, Math.PI * 2);
    ctx.fill();

    // Legs.
    const legSpread = f.state === 'walk' ? Math.sin(t * 0.02) * 14 : 8;
    limb(ctx, x, hipY + crouch, x - 16 - legSpread, feetY, 13, '#2b1a12');
    limb(ctx, x, hipY + crouch, x + 16 + legSpread, feetY, 13, '#2b1a12');

    // KHANG's kite-wing cape; LINH's long robe skirt.
    if (d.id === 'khang') {
      ctx.fillStyle = d.dark;
      ctx.beginPath();
      ctx.moveTo(x - s * 6, shoulderY + 4);
      ctx.quadraticCurveTo(x - s * 58, shoulderY + 40, x - s * 52, feetY - 30);
      ctx.quadraticCurveTo(x - s * 30, feetY - 60, x - s * 6, shoulderY + 26);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = d.trim;
      ctx.beginPath();
      ctx.moveTo(x - s * 30, shoulderY + 30);
      ctx.lineTo(x - s * 48, shoulderY + 44);
      ctx.lineTo(x - s * 26, shoulderY + 52);
      ctx.closePath();
      ctx.fill();
    } else {
      ctx.fillStyle = d.colour;
      ctx.beginPath();
      ctx.moveTo(x - 18, hipY);
      ctx.lineTo(x + 18, hipY);
      ctx.lineTo(x + 26, feetY - 4);
      ctx.lineTo(x - 26, feetY - 4);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = d.trim;
      ctx.fillRect(x - 26, feetY - 12, 52, 5);
    }

    // Torso.
    ctx.fillStyle = d.colour;
    const torsoW = d.build === 'broad' ? 30 : 22;
    ctx.beginPath();
    ctx.moveTo(x - torsoW, hipY + crouch);
    ctx.lineTo(x + torsoW, hipY + crouch);
    ctx.lineTo(x + torsoW - 4, shoulderY + crouch);
    ctx.lineTo(x - torsoW + 4, shoulderY + crouch);
    ctx.closePath();
    ctx.fill();
    // Gold sash / teal belt.
    ctx.fillStyle = d.trim;
    ctx.fillRect(x - torsoW, hipY + crouch - 8, torsoW * 2, 7);
    // Shoulders.
    ctx.fillStyle = d.dark;
    ctx.beginPath();
    ctx.arc(x - torsoW + 2, shoulderY + crouch + 6, 9, 0, Math.PI * 2);
    ctx.arc(x + torsoW - 2, shoulderY + crouch + 6, 9, 0, Math.PI * 2);
    ctx.fill();

    // Head.
    ctx.fillStyle = d.skin;
    ctx.beginPath();
    ctx.arc(x + s * 3, headY + crouch, 15, 0, Math.PI * 2);
    ctx.fill();
    // Hair / headband.
    if (d.id === 'linh') {
      ctx.fillStyle = '#1d1210';
      ctx.beginPath();
      ctx.arc(x + s * 3 - s * 2, headY + crouch - 4, 14, Math.PI * 0.9, Math.PI * 2.05);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(x - s * 8, headY + crouch - 16, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = d.trim;
      ctx.fillRect(x - s * 14, headY + crouch - 19, 5, 10);
    } else {
      ctx.fillStyle = '#1d1210';
      ctx.beginPath();
      ctx.arc(x + s * 3, headY + crouch - 5, 14, Math.PI, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = d.trim;
      ctx.fillRect(x - 15, headY + crouch - 10, 30, 5);
      ctx.fillRect(x + s * 14, headY + crouch - 10, 10, 4);
    }
    // Eye.
    ctx.fillStyle = '#1d1210';
    ctx.beginPath();
    ctx.arc(x + s * 10, headY + crouch, 2.5, 0, Math.PI * 2);
    ctx.fill();

    // Arms — the pose tells the move.
    const ax = x + s * 6;
    const ay = shoulderY + crouch + 8;
    const move = f.attack;
    const mt = f.stateT;
    if (f.state === 'block') {
      // Forearms crossed in front of the face.
      limb(ctx, ax, ay, x + s * 34, ay - 26, 11, d.skin);
      limb(ctx, ax, ay + 12, x + s * 34, ay + 2, 11, d.skin);
      ctx.fillStyle = 'rgba(160,220,255,0.35)';
      ctx.fillRect(x + s * 18, ay - 40, 26, 62);
    } else if (move === 'jab' && f.state === 'attack' && mt >= 4) {
      limb(ctx, ax, ay, x + s * 66, ay - 4, 11, d.skin);
      limb(ctx, ax, ay + 12, x - s * 8, ay + 30, 11, d.skin);
    } else if (move === 'heavy' && f.state === 'attack') {
      const swing = mt < 12 ? -0.6 + (mt / 12) * 1.6 : 1.0;
      const hx = x + s * Math.cos(swing) * 66;
      const hy = ay - 10 + Math.sin(swing) * 30;
      limb(ctx, ax, ay, hx, hy, 12, d.skin);
      limb(ctx, ax, ay + 12, x - s * 14, ay + 32, 11, d.skin);
      if (d.id === 'linh') {
        // Lantern staff swept in the heavy arc.
        ctx.strokeStyle = '#6b4423';
        ctx.lineWidth = 6;
        ctx.beginPath();
        ctx.moveTo(hx, hy);
        ctx.lineTo(hx + s * 18, hy - 26);
        ctx.stroke();
        ctx.fillStyle = '#ff9a2e';
        ctx.beginPath();
        ctx.arc(hx + s * 20, hy - 30, 9, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (move === 'flare' && f.state === 'attack') {
      limb(ctx, ax, ay, x + s * 40, ay - 34, 11, d.skin);
      ctx.fillStyle = '#ff9a2e';
      ctx.beginPath();
      ctx.arc(x + s * 44, ay - 38, 12 + Math.sin(t * 0.02) * 2, 0, Math.PI * 2);
      ctx.fill();
      limb(ctx, ax, ay + 12, x - s * 10, ay + 30, 11, d.skin);
    } else if (move === 'dive' && f.state === 'attack') {
      limb(ctx, ax, ay, x + s * 30, ay - 30, 11, d.skin);
      limb(ctx, ax, ay + 12, x + s * 30, ay + 34, 11, d.skin);
    } else {
      // Guard: fists up, ready.
      limb(ctx, ax, ay, x + s * 26, ay - 18, 11, d.skin);
      limb(ctx, ax, ay + 12, x + s * 22, ay + 16, 11, d.skin);
    }
    // LINH always carries her lantern staff in the rear hand.
    if (d.id === 'linh' && !(move === 'heavy' && f.state === 'attack')) {
      ctx.strokeStyle = '#6b4423';
      ctx.lineWidth = 5;
      ctx.beginPath();
      ctx.moveTo(x - s * 12, ay - 30);
      ctx.lineTo(x - s * 12, ay + 44);
      ctx.stroke();
      ctx.fillStyle = '#ff9a2e';
      ctx.beginPath();
      ctx.arc(x - s * 12, ay - 36, 8, 0, Math.PI * 2);
      ctx.fill();
    }
    // Stagger stars.
    if (f.state === 'stagger') {
      ctx.fillStyle = '#ffd23e';
      for (let i = 0; i < 3; i++) {
        const a = t * 0.008 + (i * Math.PI * 2) / 3;
        ctx.beginPath();
        ctx.arc(x + Math.cos(a) * 24, headY + crouch - 18 + Math.sin(a) * 8, 4, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
  }

  function healthBar(ctx, x, y, w, hp, colour, alignRight) {
    ctx.fillStyle = 'rgba(0,0,0,0.55)';
    ctx.fillRect(x - 3, y - 3, w + 6, 30);
    ctx.fillStyle = '#3d0d0d';
    ctx.fillRect(x, y, w, 24);
    const frac = Math.max(0, hp / 100);
    const bw = w * frac;
    const grad = ctx.createLinearGradient(x, y, x + w, y);
    grad.addColorStop(0, '#ffd23e');
    grad.addColorStop(0.6, colour);
    grad.addColorStop(1, '#ff5a2e');
    ctx.fillStyle = grad;
    if (alignRight) ctx.fillRect(x + w - bw, y, bw, 24);
    else ctx.fillRect(x, y, bw, 24);
    ctx.strokeStyle = 'rgba(255,255,255,0.85)';
    ctx.lineWidth = 2;
    ctx.strokeRect(x, y, w, 24);
    // Damage ticks at 25/50/75.
    ctx.strokeStyle = 'rgba(0,0,0,0.5)';
    ctx.lineWidth = 1;
    for (const q of [0.25, 0.5, 0.75]) {
      ctx.beginPath();
      ctx.moveTo(x + w * q, y);
      ctx.lineTo(x + w * q, y + 24);
      ctx.stroke();
    }
  }

  function drawHUD(ctx, g, t) {
    const p1 = g.p1;
    const p2 = g.p2;
    // Name plates.
    ctx.font = 'bold 26px Georgia, serif';
    ctx.textBaseline = 'alphabetic';
    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'left';
    ctx.fillText('LINH', 40, 52);
    ctx.font = '16px Georgia, serif';
    ctx.fillStyle = '#f6b73c';
    ctx.fillText('the Lantern Keeper', 40, 74);
    ctx.textAlign = 'right';
    ctx.font = 'bold 26px Georgia, serif';
    ctx.fillStyle = '#ffffff';
    ctx.fillText('KHANG', 1240, 52);
    ctx.font = '16px Georgia, serif';
    ctx.fillStyle = '#7ee0d2';
    ctx.fillText('the Kite Hawk', 1240, 74);
    ctx.textAlign = 'left';
    // Health bars.
    healthBar(ctx, 40, 84, 460, p1.hp, '#e8392e', false);
    healthBar(ctx, 780, 84, 460, p2.hp, '#0f7d8c', true);
    // Lantern meters (special costs 1 lantern).
    for (let i = 0; i < 3; i++) {
      ctx.fillStyle = i < p1.meter ? '#ff9a2e' : 'rgba(255,255,255,0.25)';
      ctx.beginPath();
      ctx.arc(56 + i * 28, 132, 9, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = i < p2.meter ? '#ff9a2e' : 'rgba(255,255,255,0.25)';
      ctx.beginPath();
      ctx.arc(1224 - i * 28, 132, 9, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.font = '13px Georgia, serif';
    ctx.fillStyle = 'rgba(255,255,255,0.85)';
    ctx.fillText('LANTERNS = SPECIAL', 140, 137);
    ctx.textAlign = 'right';
    ctx.fillText('SPECIAL = 1 LANTERN', 1140, 137);
    ctx.textAlign = 'left';
    // Round timer in the middle.
    ctx.fillStyle = 'rgba(0,0,0,0.55)';
    ctx.beginPath();
    ctx.arc(640, 66, 44, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#f6b73c';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(640, 66, 44, 0, Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 40px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(String(Math.max(0, Math.ceil(g.timer))), 640, 80);
    ctx.textAlign = 'left';
    // Market clock — always visible, the night's deadline.
    ctx.font = '15px Georgia, serif';
    ctx.fillStyle = '#ffe9a8';
    ctx.textAlign = 'center';
    ctx.fillText('9:47 PM  ·  lanterns lit at 10:00  ·  first to 2 rounds takes the night market', 640, 128);
    ctx.textAlign = 'left';
    // Round pips.
    for (let i = 0; i < 2; i++) {
      ctx.fillStyle = i < p1.roundsWon ? '#f6b73c' : 'rgba(255,255,255,0.25)';
      ctx.beginPath();
      ctx.arc(560 - i * 26, 66, 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = i < p2.roundsWon ? '#f6b73c' : 'rgba(255,255,255,0.25)';
      ctx.beginPath();
      ctx.arc(720 + i * 26, 66, 10, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.font = 'bold 15px Georgia, serif';
    ctx.fillStyle = '#f6b73c';
    ctx.textAlign = 'center';
    ctx.fillText('ROUND ' + g.round, 640, 158);
    ctx.textAlign = 'left';
    // Legend bar — plain language, bottom of the screen.
    ctx.fillStyle = 'rgba(0,0,0,0.5)';
    ctx.fillRect(0, 686, 1280, 34);
    ctx.font = '14px Georgia, serif';
    ctx.fillStyle = '#ffe9a8';
    ctx.textAlign = 'center';
    ctx.fillText('BLOCK = no damage, small chip  ·  STAGGER = free hit  ·  SPECIAL costs 1 lantern  ·  first to 2 rounds wins the night', 640, 708);
    ctx.textAlign = 'left';
  }

  function drawProjectiles(ctx, projectiles) {
    for (const p of projectiles) {
      const g = ctx.createRadialGradient(p.x, p.y, 2, p.x, p.y, p.r * 2);
      g.addColorStop(0, 'rgba(255,200,90,0.9)');
      g.addColorStop(0.5, 'rgba(255,120,30,0.5)');
      g.addColorStop(1, 'rgba(255,120,30,0)');
      ctx.fillStyle = g;
      ctx.fillRect(p.x - p.r * 2, p.y - p.r * 2, p.r * 4, p.r * 4);
      ctx.fillStyle = '#ff9a2e';
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffe9a8';
      ctx.beginPath();
      ctx.arc(p.x, p.y, p.r * 0.55, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  function drawParticles(ctx, particles) {
    for (const p of particles) {
      ctx.globalAlpha = Math.max(0, p.life / 20);
      ctx.fillStyle = p.colour;
      ctx.fillRect(p.x - p.size / 2, p.y - p.size / 2, p.size, p.size);
    }
    ctx.globalAlpha = 1;
  }

  function banner(ctx, text, sub, colour) {
    ctx.save();
    ctx.fillStyle = 'rgba(0,0,0,0.45)';
    ctx.fillRect(0, 250, 1280, 150);
    ctx.fillStyle = colour || '#ffd23e';
    ctx.font = 'bold 84px Georgia, serif';
    ctx.textAlign = 'center';
    ctx.fillText(text, 640, 330);
    if (sub) {
      ctx.fillStyle = '#ffffff';
      ctx.font = '26px Georgia, serif';
      ctx.fillText(sub, 640, 372);
    }
    ctx.restore();
    ctx.textAlign = 'left';
  }

  function drawTitle(ctx, t, mouse) {
    ctx.fillStyle = 'rgba(10,6,20,0.55)';
    ctx.fillRect(0, 0, 1280, 720);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffd23e';
    ctx.font = 'bold 92px Georgia, serif';
    ctx.fillText('LANTERN BRAWL', 640, 190);
    ctx.fillStyle = '#ffffff';
    ctx.font = '30px Georgia, serif';
    ctx.fillText('2 fighters, 8 moves, 3 rounds, 1 rooftop', 640, 240);
    ctx.fillStyle = '#ffe9a8';
    ctx.font = '24px Georgia, serif';
    ctx.fillText('first to 2 KOs takes the night market', 640, 278);
    ctx.font = '22px Georgia, serif';
    ctx.fillStyle = '#ffffff';
    ctx.fillText('LINH — the Lantern Keeper  vs  KHANG — the Kite Hawk', 640, 340);
    ctx.font = '18px Georgia, serif';
    ctx.fillStyle = '#e8dcc0';
    ctx.fillText('P1 — A/D move · W jump · S block · F jab · G heavy · H special (Lantern Flare)', 640, 400);
    ctx.fillText('P2 — ←/→ move · ↑ jump · ↓ block · , jab · . heavy · / special (Kite Dive)', 640, 428);
    ctx.fillText('Jab is fast and short. Heavy is slow, strong, long — and leaves you open.', 640, 462);
    ctx.fillText('Special costs 1 lantern. Block takes no damage, only chip. Click or press any key.', 640, 490);
    // Start button.
    const bx = 520, by = 530, bw = 240, bh = 64;
    const hover = mouse.x >= bx && mouse.x <= bx + bw && mouse.y >= by && mouse.y <= by + bh;
    ctx.fillStyle = hover ? '#ff5a2e' : '#e8392e';
    ctx.fillRect(bx, by, bw, bh);
    ctx.strokeStyle = '#f6b73c';
    ctx.lineWidth = 3;
    ctx.strokeRect(bx, by, bw, bh);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 30px Georgia, serif';
    ctx.fillText('FIGHT', 640, by + 43);
    ctx.textAlign = 'left';
    return { x: bx, y: by, w: bw, h: bh };
  }

  function drawMatchEnd(ctx, g, mouse) {
    ctx.fillStyle = 'rgba(10,6,20,0.6)';
    ctx.fillRect(0, 0, 1280, 720);
    ctx.textAlign = 'center';
    const winner = g.p1.roundsWon > g.p2.roundsWon ? g.p1 : g.p2;
    ctx.fillStyle = '#ffd23e';
    ctx.font = 'bold 76px Georgia, serif';
    ctx.fillText(winner.def.name + ' TAKES THE NIGHT', 640, 260);
    ctx.fillStyle = '#ffffff';
    ctx.font = '28px Georgia, serif';
    ctx.fillText(winner.def.name + ' ' + winner.def.title + ' — ' + g.p1.roundsWon + ' : ' + g.p2.roundsWon + ' rounds', 640, 310);
    ctx.font = '20px Georgia, serif';
    ctx.fillStyle = '#e8dcc0';
    ctx.fillText('The market keeps its lanterns lit. Click REMATCH or press R.', 640, 350);
    const bx = 520, by = 400, bw = 240, bh = 64;
    const hover = mouse.x >= bx && mouse.x <= bx + bw && mouse.y >= by && mouse.y <= by + bh;
    ctx.fillStyle = hover ? '#ff5a2e' : '#e8392e';
    ctx.fillRect(bx, by, bw, bh);
    ctx.strokeStyle = '#f6b73c';
    ctx.lineWidth = 3;
    ctx.strokeRect(bx, by, bw, bh);
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 28px Georgia, serif';
    ctx.fillText('REMATCH', 640, by + 42);
    ctx.textAlign = 'left';
    return { x: bx, y: by, w: bw, h: bh };
  }

  return {
    W, H, drawFighter, drawHUD, drawProjectiles, drawParticles,
    banner, drawTitle, drawMatchEnd,
  };
})();
