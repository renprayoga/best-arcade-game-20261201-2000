// SATE RUSH — canvas renderer. Warm night-market palette on purpose: the
// field is full of neon space games, so charcoal orange, wood brown and
// string-light gold is what makes this one read at a glance. Everything is
// drawn in code; no images, no fonts fetched.
import { COOK, GRILL, VIEW } from './config.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_PAUSED = 'paused';
export const SCREEN_OVER = 'over';

const CUSTOMER_X = [170, 490, 810, 1130];
const COUNTER_Y = 252;

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function heart(ctx, x, y, size, fill) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(size / 16, size / 16);
  ctx.beginPath();
  ctx.moveTo(0, 5);
  ctx.bezierCurveTo(-9, -3, -6, -11, 0, -5);
  ctx.bezierCurveTo(6, -11, 9, -3, 0, 5);
  ctx.closePath();
  ctx.fillStyle = fill;
  ctx.fill();
  ctx.restore();
}

function meatColor(progress) {
  if (progress === null) return null;
  if (progress > COOK.goldenEnd) return '#26221f';
  if (progress >= 1) return '#f6b73c';
  // Raw pink -> cooked brown as progress goes 0..1.
  const t = Math.min(1, Math.max(0, progress));
  const r = Math.round(232 + (166 - 232) * t);
  const g = Math.round(120 + (110 - 120) * t);
  const b = Math.round(110 + (62 - 110) * t);
  return `rgb(${r},${g},${b})`;
}

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');

  function drawBackground(time) {
    const sky = ctx.createLinearGradient(0, 0, 0, VIEW.height);
    sky.addColorStop(0, '#171233');
    sky.addColorStop(0.45, '#2a1a3e');
    sky.addColorStop(1, '#4a2438');
    ctx.fillStyle = sky;
    ctx.fillRect(0, 0, VIEW.width, VIEW.height);
    // Stars.
    ctx.fillStyle = 'rgba(255,255,255,0.7)';
    for (let i = 0; i < 40; i += 1) {
      const x = (i * 373) % VIEW.width;
      const y = (i * 197) % 150;
      const tw = 0.4 + 0.6 * Math.abs(Math.sin(time * 0.7 + i));
      ctx.globalAlpha = tw * 0.8;
      ctx.fillRect(x, y, 2, 2);
    }
    ctx.globalAlpha = 1;
    // Rooftops.
    ctx.fillStyle = '#120e26';
    for (let i = 0; i < 8; i += 1) {
      const w = 150 + ((i * 97) % 90);
      const x = i * 165 - 20;
      const h = 60 + ((i * 53) % 70);
      ctx.fillRect(x, 150 - h, w, h + 30);
      ctx.beginPath();
      ctx.moveTo(x - 8, 150 - h);
      ctx.lineTo(x + w / 2, 150 - h - 26);
      ctx.lineTo(x + w + 8, 150 - h);
      ctx.closePath();
      ctx.fill();
    }
    // String lights across the top.
    ctx.strokeStyle = 'rgba(255,214,130,0.5)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, 18);
    ctx.quadraticCurveTo(VIEW.width / 2, 52, VIEW.width, 18);
    ctx.stroke();
    for (let i = 0; i < 17; i += 1) {
      const t = i / 16;
      const x = t * VIEW.width;
      const y = 18 + Math.sin(t * Math.PI) * 26;
      const flick = 0.75 + 0.25 * Math.sin(time * 2 + i * 1.7);
      ctx.globalAlpha = flick;
      ctx.fillStyle = i % 3 === 0 ? '#ffd166' : i % 3 === 1 ? '#ff8fa3' : '#8ecae6';
      ctx.beginPath();
      ctx.arc(x, y + 8, 5, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
  }

  function drawAwning() {
    // Striped warung awning under the HUD.
    const y0 = 56;
    const h = 24;
    for (let i = 0; i < 16; i += 1) {
      ctx.fillStyle = i % 2 === 0 ? '#c0392b' : '#f5e6c8';
      ctx.fillRect(i * 80, y0, 80, h);
    }
    ctx.fillStyle = 'rgba(0,0,0,0.25)';
    ctx.fillRect(0, y0 + h - 4, VIEW.width, 4);
  }

  function drawCounter() {
    // Wooden counter the customers stand behind.
    const grad = ctx.createLinearGradient(0, COUNTER_Y, 0, COUNTER_Y + 46);
    grad.addColorStop(0, '#8b5a2b');
    grad.addColorStop(1, '#5d3a17');
    ctx.fillStyle = grad;
    rr(ctx, 40, COUNTER_Y, VIEW.width - 80, 46, 8);
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.12)';
    ctx.fillRect(40, COUNTER_Y, VIEW.width - 80, 6);
    // Plates and a peanut bowl on the counter.
    ctx.fillStyle = '#f5e6c8';
    ctx.beginPath();
    ctx.ellipse(620, COUNTER_Y + 12, 46, 9, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#c0392b';
    ctx.beginPath();
    ctx.ellipse(700, COUNTER_Y + 12, 30, 8, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  function drawCustomer(c, time) {
    const x = CUSTOMER_X[c.slot];
    const bobY = Math.sin(c.bob) * 3;
    const leaving = c.leaving >= 0;
    const alpha = leaving ? Math.max(0, 1 - c.leaving) : 1;
    const rise = leaving ? -c.leaving * 60 : 0;
    ctx.save();
    ctx.globalAlpha = alpha;
    ctx.translate(x, 168 + bobY + rise);
    const frac = Math.max(0, c.patience / c.maxPatience);
    // Order bubble — hidden once the customer is leaving; a served
    // customer says thanks instead of showing "0 SATE".
    if (!leaving) {
      const remaining = c.want - c.got;
      ctx.fillStyle = 'rgba(245,230,200,0.95)';
      rr(ctx, -46, -78, 92, 46, 10);
      ctx.fill();
      ctx.fillStyle = '#26221f';
      ctx.font = 'bold 13px "Trebuchet MS", system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.fillText(c.mood === 'happy' ? 'MAKASIH!' : `${remaining} SATE`, 0, -60);
      // Mini skewers in the bubble.
      for (let i = 0; i < c.want; i += 1) {
        const sx = -24 + i * 24;
        ctx.strokeStyle = '#8b5a2b';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(sx - 8, -44);
        ctx.lineTo(sx + 8, -44);
        ctx.stroke();
        ctx.fillStyle = i < c.got ? '#f6b73c' : '#d98a7a';
        for (let k = 0; k < 3; k += 1) {
          ctx.beginPath();
          ctx.arc(sx - 5 + k * 5, -44, 3, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      // Patience bar.
      ctx.fillStyle = 'rgba(0,0,0,0.45)';
      rr(ctx, -40, -36, 80, 8, 4);
      ctx.fill();
      ctx.fillStyle = frac > 0.5 ? '#7bc96f' : frac > 0.25 ? '#f2a541' : '#e4572e';
      rr(ctx, -40, -36, 80 * frac, 8, 4);
      ctx.fill();
    }
    ctx.fillStyle = c.shirt;
    rr(ctx, -34, 26, 68, 62, 14);
    ctx.fill();
    // Head.
    ctx.fillStyle = c.skin;
    ctx.beginPath();
    ctx.arc(0, 0, 26, 0, Math.PI * 2);
    ctx.fill();
    // Hat.
    if (c.hat === 'cap') {
      ctx.fillStyle = '#2e86ab';
      ctx.beginPath();
      ctx.arc(0, -4, 26, Math.PI, 0);
      ctx.fill();
      ctx.fillRect(-26, -8, 52, 6);
    } else if (c.hat === 'bandana') {
      ctx.fillStyle = '#e4572e';
      ctx.beginPath();
      ctx.arc(0, -2, 26, Math.PI * 1.05, Math.PI * 1.95);
      ctx.fill();
    } else if (c.hat === 'bun') {
      ctx.fillStyle = '#26221f';
      ctx.beginPath();
      ctx.arc(0, -24, 9, 0, Math.PI * 2);
      ctx.fill();
    }
    // Face.
    ctx.fillStyle = '#26221f';
    const angry = c.mood === 'angry' || frac < 0.25;
    ctx.beginPath();
    ctx.arc(-9, -2, 2.6, 0, Math.PI * 2);
    ctx.arc(9, -2, 2.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#26221f';
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    if (c.mood === 'happy') {
      ctx.arc(0, 6, 9, 0.15 * Math.PI, 0.85 * Math.PI);
    } else if (angry) {
      ctx.moveTo(-10, 14);
      ctx.quadraticCurveTo(0, 6, 10, 14);
    } else {
      ctx.arc(0, 12, 7, 1.15 * Math.PI, 1.85 * Math.PI);
    }
    ctx.stroke();
    ctx.restore();
  }

  function drawGrill(state, time, hoverSlot) {
    // Charcoal bed glow under the grill.
    const flick = 0.75 + 0.25 * Math.sin(time * 6) * Math.sin(time * 3.7);
    const glow = ctx.createRadialGradient(640, 470, 60, 640, 470, 520);
    glow.addColorStop(0, `rgba(255,110,30,${0.34 * flick})`);
    glow.addColorStop(1, 'rgba(255,110,30,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(80, 280, 1120, 300);
    // Grill body.
    const gx = GRILL.x - 26;
    const gy = GRILL.y - 22;
    const gw = GRILL.cols * GRILL.slotW + (GRILL.cols - 1) * GRILL.gapX + 52;
    const gh = GRILL.rows * GRILL.slotH + (GRILL.rows - 1) * GRILL.gapY + 44;
    const body = ctx.createLinearGradient(0, gy, 0, gy + gh);
    body.addColorStop(0, '#3a3f4a');
    body.addColorStop(1, '#22242c');
    ctx.fillStyle = body;
    rr(ctx, gx, gy, gw, gh, 16);
    ctx.fill();
    ctx.strokeStyle = '#12131a';
    ctx.lineWidth = 3;
    ctx.stroke();
    // Smoke wisps.
    ctx.fillStyle = 'rgba(220,220,230,0.10)';
    for (let i = 0; i < 6; i += 1) {
      const sx = GRILL.x + ((i * 173 + 40) % 640);
      const sy = GRILL.y - ((time * 22 + i * 47) % 90);
      ctx.beginPath();
      ctx.arc(sx, sy, 12 + (i % 3) * 5, 0, Math.PI * 2);
      ctx.fill();
    }
    // Slots.
    for (let i = 0; i < state.skewers.length; i += 1) {
      const s = state.skewers[i];
      const row = Math.floor(i / GRILL.cols);
      const col = i % GRILL.cols;
      const x = GRILL.x + col * (GRILL.slotW + GRILL.gapX);
      const y = GRILL.y + row * (GRILL.slotH + GRILL.gapY);
      ctx.fillStyle = '#17181f';
      rr(ctx, x, y, GRILL.slotW, GRILL.slotH, 10);
      ctx.fill();
      // Ember dots under the slot.
      ctx.fillStyle = `rgba(255,${90 + Math.floor(40 * Math.abs(Math.sin(time * 2 + i)))},20,0.8)`;
      for (let e = 0; e < 5; e += 1) {
        ctx.beginPath();
        ctx.arc(x + 18 + e * 28, y + GRILL.slotH - 12, 3, 0, Math.PI * 2);
        ctx.fill();
      }
      if (s.progress !== null) {
        const golden = s.progress >= 1 && s.progress <= COOK.goldenEnd;
        const burnt = s.progress > COOK.goldenEnd;
        // Skewer stick + three meat cubes.
        const my = y + GRILL.slotH / 2 - 6;
        ctx.strokeStyle = '#d9b380';
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(x + 12, my + 8);
        ctx.lineTo(x + GRILL.slotW - 12, my + 8);
        ctx.stroke();
        const color = meatColor(s.progress);
        for (let k = 0; k < 3; k += 1) {
          const mx = x + 34 + k * 36;
          ctx.fillStyle = color;
          rr(ctx, mx - 11, my - 4, 22, 22, 5);
          ctx.fill();
          ctx.fillStyle = 'rgba(255,255,255,0.18)';
          rr(ctx, mx - 11, my - 4, 22, 7, 5);
          ctx.fill();
        }
        if (golden) {
          // Pulsing gold ring: this is the moment to click.
          const pulse = 0.6 + 0.4 * Math.sin(time * 8);
          ctx.strokeStyle = `rgba(255,209,102,${pulse})`;
          ctx.lineWidth = 4;
          rr(ctx, x + 3, y + 3, GRILL.slotW - 6, GRILL.slotH - 6, 9);
          ctx.stroke();
          ctx.fillStyle = 'rgba(255,209,102,0.9)';
          ctx.font = 'bold 13px "Trebuchet MS", system-ui, sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText('SIAP!', x + GRILL.slotW / 2, y + 18);
        }
        if (burnt) {
          ctx.fillStyle = 'rgba(255,255,255,0.85)';
          ctx.font = 'bold 13px "Trebuchet MS", system-ui, sans-serif';
          ctx.textAlign = 'center';
          ctx.fillText('GOSONG!', x + GRILL.slotW / 2, y + 18);
        }
        // Doneness bar.
        const frac = Math.min(1, s.progress / COOK.goldenEnd);
        ctx.fillStyle = 'rgba(0,0,0,0.5)';
        rr(ctx, x + 14, y + GRILL.slotH - 26, GRILL.slotW - 28, 7, 3);
        ctx.fill();
        ctx.fillStyle = burnt ? '#5a5a5a' : golden ? '#ffd166' : '#f2a541';
        rr(ctx, x + 14, y + GRILL.slotH - 26, (GRILL.slotW - 28) * frac, 7, 3);
        ctx.fill();
      } else {
        ctx.fillStyle = 'rgba(255,255,255,0.35)';
        ctx.font = '13px "Trebuchet MS", system-ui, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillText('menunggu sate…', x + GRILL.slotW / 2, y + GRILL.slotH / 2 + 5);
      }
      if (hoverSlot === i && s.progress !== null) {
        ctx.strokeStyle = 'rgba(255,255,255,0.65)';
        ctx.lineWidth = 2;
        rr(ctx, x + 1, y + 1, GRILL.slotW - 2, GRILL.slotH - 2, 9);
        ctx.stroke();
      }
      // Slot number for the keyboard.
      ctx.fillStyle = 'rgba(255,255,255,0.4)';
      ctx.font = 'bold 12px "Trebuchet MS", system-ui, sans-serif';
      ctx.textAlign = 'left';
      ctx.fillText(String(i + 1), x + 8, y + 16);
    }
    // Grill label.
    ctx.fillStyle = '#f5e6c8';
    ctx.font = 'bold 16px "Trebuchet MS", system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('—  ARANG PANAS  •  KLIK SATE EMAS UNTUK SAJIKAN  —', 640, gy + gh + 26);
  }

  function drawHUD(state) {
    // Top bar.
    ctx.fillStyle = 'rgba(10,8,24,0.72)';
    ctx.fillRect(0, 0, VIEW.width, 64);
    // Lives (reputasi) top-left.
    ctx.textAlign = 'left';
    ctx.fillStyle = '#f5e6c8';
    ctx.font = 'bold 15px "Trebuchet MS", system-ui, sans-serif';
    ctx.fillText('REPUTASI', 24, 26);
    for (let i = 0; i < 3; i += 1) {
      heart(ctx, 40 + i * 34, 46, 15, i < state.lives ? '#ff5d73' : 'rgba(255,255,255,0.18)');
    }
    // Score top-center.
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffd166';
    ctx.font = 'bold 34px "Trebuchet MS", system-ui, sans-serif';
    ctx.fillText(`SKOR ${state.score.toLocaleString('en-US')}`, VIEW.width / 2, 38);
    if (state.combo > 1) {
      ctx.fillStyle = '#ff8fa3';
      ctx.font = 'bold 17px "Trebuchet MS", system-ui, sans-serif';
      ctx.fillText(`KOMBO x${state.combo}`, VIEW.width / 2, 58);
    }
    // Wave top-right.
    ctx.textAlign = 'right';
    ctx.fillStyle = '#f5e6c8';
    ctx.font = 'bold 20px "Trebuchet MS", system-ui, sans-serif';
    ctx.fillText(`MALAM ${state.wave}`, VIEW.width - 24, 30);
    ctx.font = '15px "Trebuchet MS", system-ui, sans-serif';
    ctx.fillStyle = '#cbb8e0';
    ctx.fillText(`${state.servedInWave}/${state.quota} sate`, VIEW.width - 24, 52);
    // Wave progress bar.
    ctx.fillStyle = 'rgba(255,255,255,0.2)';
    rr(ctx, VIEW.width - 224, 56, 200, 5, 2);
    ctx.fill();
    ctx.fillStyle = '#ffd166';
    rr(ctx, VIEW.width - 224, 56, 200 * Math.min(1, state.servedInWave / state.quota), 5, 2);
    ctx.fill();
  }

  function drawFloaters(state) {
    ctx.textAlign = 'center';
    ctx.font = 'bold 20px "Trebuchet MS", system-ui, sans-serif';
    for (const f of state.floaters) {
      ctx.globalAlpha = Math.max(0, Math.min(1, f.life));
      ctx.fillStyle = f.color;
      ctx.fillText(f.text, f.x, f.y - (1 - f.life) * 36);
    }
    ctx.globalAlpha = 1;
  }

  function drawToast(state) {
    if (state.toastT <= 0 || !state.toast) return;
    ctx.globalAlpha = Math.min(1, state.toastT);
    ctx.fillStyle = 'rgba(10,8,24,0.8)';
    ctx.font = 'bold 18px "Trebuchet MS", system-ui, sans-serif';
    const w = ctx.measureText(state.toast).width + 36;
    rr(ctx, VIEW.width / 2 - w / 2, 636, w, 36, 18);
    ctx.fill();
    ctx.fillStyle = '#ffe9b0';
    ctx.textAlign = 'center';
    ctx.fillText(state.toast, VIEW.width / 2, 660);
    ctx.globalAlpha = 1;
  }

  function drawBanner(state) {
    if (state.banner <= 0 || !state.bannerText) return;
    ctx.globalAlpha = Math.min(1, state.banner);
    ctx.fillStyle = 'rgba(10,8,24,0.82)';
    ctx.fillRect(0, 300, VIEW.width, 84);
    ctx.fillStyle = '#ffd166';
    ctx.font = 'bold 40px "Trebuchet MS", system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(state.bannerText, VIEW.width / 2, 356);
    ctx.globalAlpha = 1;
  }

  function drawHelp() {
    ctx.fillStyle = 'rgba(245,230,200,0.75)';
    ctx.font = '15px "Trebuchet MS", system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Klik sate emas • tombol 1–8 • Spasi mulai • P jeda • M suara', VIEW.width / 2, 700);
  }

  function drawTitle(state, best) {
    ctx.fillStyle = 'rgba(12,8,28,0.74)';
    ctx.fillRect(0, 0, VIEW.width, VIEW.height);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffd166';
    ctx.font = 'bold 92px "Trebuchet MS", system-ui, sans-serif';
    ctx.fillText('SATE RUSH', VIEW.width / 2, 250);
    ctx.fillStyle = '#ff8fa3';
    ctx.font = 'bold 30px "Trebuchet MS", system-ui, sans-serif';
    ctx.fillText('—  WARUNG SATE MALAM  —', VIEW.width / 2, 300);
    ctx.fillStyle = '#f5e6c8';
    ctx.font = '20px "Trebuchet MS", system-ui, sans-serif';
    ctx.fillText('Sate di atas arang, pelanggan di depan warung. Sajikan selagi emas,', VIEW.width / 2, 360);
    ctx.fillText('jangan sampai gosong — dan jangan biarkan ada yang pulang marah.', VIEW.width / 2, 388);
    ctx.fillStyle = '#ffd166';
    ctx.font = 'bold 22px "Trebuchet MS", system-ui, sans-serif';
    ctx.fillText('KLIK sate emas / tombol 1–8 untuk sajikan  •  3 hati reputasi', VIEW.width / 2, 440);
    if (best > 0) {
      ctx.fillStyle = '#cbb8e0';
      ctx.font = '18px "Trebuchet MS", system-ui, sans-serif';
      ctx.fillText(`Skor terbaik: ${best.toLocaleString('en-US')}`, VIEW.width / 2, 480);
    }
    const blink = 0.65 + 0.35 * Math.sin(state.time * 4);
    ctx.globalAlpha = blink;
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 26px "Trebuchet MS", system-ui, sans-serif';
    ctx.fillText('TEKAN SPASI ATAU KLIK UNTUK BUKA WARUNG', VIEW.width / 2, 540);
    ctx.globalAlpha = 1;
  }

  function drawPaused() {
    ctx.fillStyle = 'rgba(12,8,28,0.7)';
    ctx.fillRect(0, 0, VIEW.width, VIEW.height);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#f5e6c8';
    ctx.font = 'bold 56px "Trebuchet MS", system-ui, sans-serif';
    ctx.fillText('JEDA', VIEW.width / 2, 340);
    ctx.font = '20px "Trebuchet MS", system-ui, sans-serif';
    ctx.fillText('Tekan P atau Spasi untuk lanjut memanggang.', VIEW.width / 2, 384);
  }

  function drawOver(state, best) {
    ctx.fillStyle = 'rgba(12,8,28,0.78)';
    ctx.fillRect(0, 0, VIEW.width, VIEW.height);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ff8fa3';
    ctx.font = 'bold 64px "Trebuchet MS", system-ui, sans-serif';
    ctx.fillText('TUTUP WARUNG!', VIEW.width / 2, 220);
    ctx.fillStyle = '#f5e6c8';
    ctx.font = '22px "Trebuchet MS", system-ui, sans-serif';
    ctx.fillText('Tiga pelanggan pulang marah — reputasi warung habis.', VIEW.width / 2, 268);
    ctx.fillStyle = '#ffd166';
    ctx.font = 'bold 30px "Trebuchet MS", system-ui, sans-serif';
    ctx.fillText('SKOR AKHIR', VIEW.width / 2, 340);
    ctx.font = 'bold 84px "Trebuchet MS", system-ui, sans-serif';
    ctx.fillText(state.score.toLocaleString('en-US'), VIEW.width / 2, 432);
    ctx.fillStyle = '#cbb8e0';
    ctx.font = '20px "Trebuchet MS", system-ui, sans-serif';
    ctx.fillText(
      `Skor terbaik ${Math.max(best, state.score).toLocaleString('en-US')}  •  ${state.servedTotal} sate terjual  •  ${state.tippedTotal} pelanggan puas  •  Kombo terbaik x${state.bestCombo}`,
      VIEW.width / 2,
      484,
    );
    const blink = 0.65 + 0.35 * Math.sin(state.time * 4);
    ctx.globalAlpha = blink;
    ctx.fillStyle = '#ffffff';
    ctx.font = 'bold 24px "Trebuchet MS", system-ui, sans-serif';
    ctx.fillText('TEKAN SPASI UNTUK BUKA LAGI', VIEW.width / 2, 556);
    ctx.globalAlpha = 1;
  }

  function draw(state, screen, best, hoverSlot) {
    drawBackground(state.time);
    drawAwning();
    for (const c of state.customers) drawCustomer(c, state.time);
    drawCounter();
    drawGrill(state, state.time, screen === SCREEN_PLAY ? hoverSlot : -1);
    drawHUD(state);
    drawFloaters(state);
    drawToast(state);
    drawBanner(state);
    if (screen === SCREEN_PLAY) drawHelp();
    if (screen === SCREEN_TITLE) drawTitle(state, best);
    else if (screen === SCREEN_PAUSED) drawPaused();
    else if (screen === SCREEN_OVER) drawOver(state, best);
  }

  return { draw };
}
