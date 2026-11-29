// arena.js — the night-market rooftop, drawn in code.
// Dusk sky, a low moon, the city skyline, paper lanterns on strings,
// market stalls below the roof, and a wooden plank floor. Nothing is an
// image: every lantern, tile and banner is a canvas shape, so the stage
// never fights the fighters and reads at a glance when shrunk.

const Arena = (() => {
  const W = 1280;
  const H = 720;
  const FLOOR_Y = 600;

  function sky(ctx, t) {
    const g = ctx.createLinearGradient(0, 0, 0, FLOOR_Y);
    g.addColorStop(0, '#1b1440');
    g.addColorStop(0.45, '#4a2560');
    g.addColorStop(0.75, '#8a3b4d');
    g.addColorStop(1, '#c96a3f');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, W, FLOOR_Y + 4);
    // Stars fading out near the horizon.
    ctx.fillStyle = 'rgba(255,255,255,0.8)';
    const stars = [[90, 60], [210, 110], [330, 45], [520, 80], [700, 50], [900, 95], [1080, 55], [1200, 120], [430, 140], [820, 140]];
    for (const [x, y] of stars) {
      const tw = 0.4 + 0.6 * Math.abs(Math.sin(t * 0.001 + x));
      ctx.globalAlpha = tw * 0.7;
      ctx.fillRect(x, y, 2.5, 2.5);
    }
    ctx.globalAlpha = 1;
    // Low moon with a warm halo.
    const mg = ctx.createRadialGradient(1060, 120, 10, 1060, 120, 90);
    mg.addColorStop(0, 'rgba(255,236,180,0.9)');
    mg.addColorStop(0.4, 'rgba(255,220,140,0.35)');
    mg.addColorStop(1, 'rgba(255,220,140,0)');
    ctx.fillStyle = mg;
    ctx.fillRect(950, 10, 220, 220);
    ctx.fillStyle = '#ffedb0';
    ctx.beginPath();
    ctx.arc(1060, 120, 42, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(214,178,110,0.6)';
    ctx.beginPath();
    ctx.arc(1046, 108, 8, 0, Math.PI * 2);
    ctx.arc(1072, 134, 6, 0, Math.PI * 2);
    ctx.fill();
  }

  function skyline(ctx) {
    // Two layers of rooftops and towers, dark against the dusk.
    ctx.fillStyle = '#241a3d';
    const back = [[0, 470, 120, 130], [130, 500, 90, 100], [230, 440, 70, 160], [310, 490, 140, 110], [560, 460, 100, 140], [670, 500, 120, 100], [800, 450, 80, 150], [890, 495, 110, 105], [1010, 470, 90, 130], [1110, 500, 170, 100]];
    for (const [x, y, w, h] of back) ctx.fillRect(x, y, w, h);
    ctx.fillStyle = '#170f2c';
    const front = [[0, 520, 180, 80], [200, 540, 130, 60], [350, 515, 160, 85], [540, 545, 140, 55], [700, 520, 170, 80], [900, 540, 150, 60], [1070, 520, 210, 80]];
    for (const [x, y, w, h] of front) ctx.fillRect(x, y, w, h);
    // A few lit windows.
    ctx.fillStyle = 'rgba(255,200,90,0.85)';
    const wins = [[40, 545, 12, 14], [120, 560, 12, 14], [250, 555, 12, 14], [390, 540, 12, 14], [580, 560, 12, 14], [740, 545, 12, 14], [930, 560, 12, 14], [1120, 545, 12, 14], [1180, 565, 12, 14], [330, 510, 10, 12], [840, 480, 10, 12]];
    for (const [x, y, w, h] of wins) ctx.fillRect(x, y, w, h);
  }

  function lantern(ctx, x, y, r, colour, t, phase) {
    const sway = Math.sin(t * 0.0012 + phase) * 4;
    const cx = x + sway;
    // String.
    ctx.strokeStyle = 'rgba(30,16,8,0.9)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(x, y - r - 26);
    ctx.lineTo(cx, y - r);
    ctx.stroke();
    // Glow.
    const g = ctx.createRadialGradient(cx, y, 2, cx, y, r * 2.4);
    g.addColorStop(0, 'rgba(255,170,60,0.55)');
    g.addColorStop(1, 'rgba(255,170,60,0)');
    ctx.fillStyle = g;
    ctx.fillRect(cx - r * 2.4, y - r * 2.4, r * 4.8, r * 4.8);
    // Paper body with ribs.
    ctx.fillStyle = colour;
    ctx.beginPath();
    ctx.ellipse(cx, y, r, r * 1.15, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(120,20,10,0.55)';
    ctx.lineWidth = 1.5;
    for (let i = -2; i <= 2; i++) {
      ctx.beginPath();
      ctx.ellipse(cx, y, r * Math.abs(i) / 2.6, r * 1.15, 0, 0, Math.PI * 2);
      ctx.stroke();
    }
    // Caps and tassel.
    ctx.fillStyle = '#f6b73c';
    ctx.fillRect(cx - 7, y - r * 1.15 - 4, 14, 7);
    ctx.fillRect(cx - 7, y + r * 1.15 - 3, 14, 7);
    ctx.strokeStyle = '#f6b73c';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(cx, y + r * 1.15 + 4);
    ctx.lineTo(cx + Math.sin(t * 0.002 + phase) * 3, y + r * 1.15 + 20);
    ctx.stroke();
  }

  function stringLights(ctx, t) {
    // Two sagging strings of warm bulbs across the roof.
    for (let row = 0; row < 2; row++) {
      const y0 = 150 + row * 70;
      const sag = 46 + row * 12;
      ctx.strokeStyle = 'rgba(20,10,6,0.9)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(0, y0);
      ctx.quadraticCurveTo(640, y0 + sag * 2, 1280, y0);
      ctx.stroke();
      for (let i = 0; i <= 16; i++) {
        const u = i / 16;
        const x = u * 1280;
        const y = y0 + sag * 2 * 2 * u * (1 - u) * 0.5 + sag * 0.5 * 2 * u * (1 - u);
        const yy = y0 + (4 * sag * u * (1 - u));
        const on = (i + row) % 3 !== 0 || Math.sin(t * 0.004 + i * 2.1) > -0.6;
        ctx.fillStyle = on ? '#ffd97a' : '#8a6a3a';
        ctx.beginPath();
        ctx.arc(x, yy + 6, 5, 0, Math.PI * 2);
        ctx.fill();
        if (on) {
          ctx.fillStyle = 'rgba(255,200,90,0.25)';
          ctx.beginPath();
          ctx.arc(x, yy + 6, 11, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }
  }

  function stalls(ctx) {
    // Market stalls below the roofline: striped awnings, crates, fruit.
    const stalls = [
      { x: 30, w: 190, c1: '#b03030', c2: '#f2e3c9' },
      { x: 250, w: 170, c1: '#2e6b4f', c2: '#f2e3c9' },
      { x: 880, w: 180, c1: '#7a4a9e', c2: '#f2e3c9' },
      { x: 1090, w: 160, c1: '#b07020', c2: '#f2e3c9' },
    ];
    for (const s of stalls) {
      ctx.fillStyle = '#3a2418';
      ctx.fillRect(s.x, 520, s.w, 80);
      // Awning stripes.
      for (let i = 0; i < 8; i++) {
        ctx.fillStyle = i % 2 === 0 ? s.c1 : s.c2;
        ctx.fillRect(s.x + (i * s.w) / 8, 500, s.w / 8, 22);
      }
      ctx.fillStyle = 'rgba(0,0,0,0.25)';
      ctx.fillRect(s.x, 518, s.w, 4);
      // Goods: oranges and greens.
      for (let i = 0; i < 6; i++) {
        ctx.fillStyle = i % 2 === 0 ? '#e8722a' : '#7fae3e';
        ctx.beginPath();
        ctx.arc(s.x + 18 + i * 26, 556, 9, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  function floor(ctx, t) {
    // Wooden rooftop planks with a warm rim light.
    ctx.fillStyle = '#4a2c1c';
    ctx.fillRect(0, FLOOR_Y, W, H - FLOOR_Y);
    ctx.fillStyle = '#5d3a24';
    for (let i = 0; i < 6; i++) {
      ctx.fillRect(0, FLOOR_Y + 6 + i * 20, W, 14);
    }
    ctx.strokeStyle = 'rgba(20,10,5,0.6)';
    ctx.lineWidth = 2;
    for (let i = 0; i <= 6; i++) {
      ctx.beginPath();
      ctx.moveTo(0, FLOOR_Y + 4 + i * 20);
      ctx.lineTo(W, FLOOR_Y + 4 + i * 20);
      ctx.stroke();
    }
    // Lantern light pooling on the floor.
    const g = ctx.createRadialGradient(640, FLOOR_Y + 10, 10, 640, FLOOR_Y + 10, 420);
    g.addColorStop(0, 'rgba(255,170,60,0.16)');
    g.addColorStop(1, 'rgba(255,170,60,0)');
    ctx.fillStyle = g;
    ctx.fillRect(220, FLOOR_Y, 840, H - FLOOR_Y);
    // Roof edge shadow at the very bottom.
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    ctx.fillRect(0, H - 14, W, 14);
  }

  function draw(ctx, t) {
    sky(ctx, t);
    skyline(ctx);
    stalls(ctx);
    // Hanging lanterns frame the fight without covering it.
    lantern(ctx, 150, 250, 26, '#d92b1f', t, 0.0);
    lantern(ctx, 1130, 240, 24, '#e8702a', t, 1.4);
    lantern(ctx, 60, 330, 18, '#e8702a', t, 2.6);
    lantern(ctx, 1220, 330, 18, '#d92b1f', t, 3.9);
    stringLights(ctx, t);
    floor(ctx, t);
  }

  return { draw, FLOOR_Y, W, H };
})();
