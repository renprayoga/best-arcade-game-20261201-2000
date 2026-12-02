// SATE RUSH — the world: skewers on the grill, customers at the counter,
// waves, combo and lives. Fixed 1/60 s steps, seeded RNG, no I/O, so a
// seed always replays the same game and the same screenshots.
import {
  COOK, CUSTOMER, GRILL, LIVES, SCORE,
  arriveSeconds, cookSeconds, patienceSeconds, waveQuota,
} from './config.js';

export const EVENT_SERVE = 1;
export const EVENT_REFUSE = 2;
export const EVENT_HIT = 4;
export const EVENT_TIP = 8;
export const EVENT_WAVE = 16;
export const EVENT_OVER = 32;

const SHIRTS = ['#e4572e', '#17a398', '#f2a541', '#7b5ea7', '#2e86ab', '#c44569', '#3d8b4f', '#d76a03'];
const SKINS = ['#f2c89b', '#e0ac69', '#c68642', '#8d5524', '#ffdbac'];
const HATS = ['cap', 'bandana', 'bun', 'none'];
const NAMES = ['Bu Tini', 'Pak Budi', 'Mbak Sari', 'Mas Agus', 'Dek Rani', 'Pak Slamet', 'Mbak Dewi', 'Bang Jaka'];

function slotRect(slot) {
  const row = Math.floor(slot / GRILL.cols);
  const col = slot % GRILL.cols;
  return {
    x: GRILL.x + col * (GRILL.slotW + GRILL.gapX),
    y: GRILL.y + row * (GRILL.slotH + GRILL.gapY),
    w: GRILL.slotW,
    h: GRILL.slotH,
  };
}

export function createWorld(random) {
  const state = freshState();

  function freshState() {
    return {
      time: 0,
      score: 0,
      combo: 0,
      bestCombo: 0,
      lives: LIVES,
      wave: 1,
      servedInWave: 0,
      quota: waveQuota(1),
      over: false,
      banner: 0,
      bannerText: '',
      toast: '',
      toastT: 0,
      skewers: Array.from({ length: GRILL.cols * GRILL.rows }, () => ({
        progress: null,
        refill: 0,
      })),
      customers: [],
      arriveIn: CUSTOMER.firstArriveSeconds,
      floaters: [],
      servedTotal: 0,
      tippedTotal: 0,
    };
  }

  function refillSlot(i) {
    const s = state.skewers[i];
    s.progress = 0;
    s.refill = 0;
  }

  function spawnSkewer(i) {
    refillSlot(i);
  }

  function spawnCustomer() {
    const free = [0, 1, 2, 3].filter(
      (slot) => !state.customers.some((c) => c.slot === slot && c.leaving < 0.35),
    );
    if (free.length === 0) return;
    const slot = free[Math.floor(random.next() * free.length)];
    const want = random.int(CUSTOMER.wantMin, Math.min(CUSTOMER.wantMax, 1 + Math.floor(state.wave / 2)));
    const maxPatience = patienceSeconds(state.wave);
    state.customers.push({
      slot,
      want,
      got: 0,
      patience: maxPatience,
      maxPatience,
      shirt: random.pick(SHIRTS),
      skin: random.pick(SKINS),
      hat: random.pick(HATS),
      name: random.pick(NAMES),
      bob: random.next() * Math.PI * 2,
      leaving: -1,
      mood: 'wait',
    });
  }

  function firstNeedy() {
    return state.customers.find((c) => c.leaving < 0 && c.got < c.want) ?? null;
  }

  function addFloater(x, y, text, color) {
    // Stagger floaters that would land on top of each other.
    let dy = 0;
    for (const f of state.floaters) {
      if (Math.abs(f.x - x) < 120 && Math.abs(f.y - y) < 30) dy -= 26;
    }
    state.floaters.push({ x, y: y + dy, text, color, life: 1 });
    if (state.floaters.length > 12) state.floaters.shift();
  }

  function toast(text) {
    state.toast = text;
    state.toastT = 1.4;
  }

  function serveSkewer(slot) {
    const s = state.skewers[slot];
    if (s.progress === null) return 0;
    const rect = slotRect(slot);
    const cx = rect.x + rect.w / 2;
    const cy = rect.y + rect.h / 2;
    if (s.progress >= 1 && s.progress <= COOK.goldenEnd) {
      // Golden: serve it. A waiting customer pays full price; with nobody
      // waiting it still sells as takeaway for half points.
      const customer = firstNeedy();
      state.combo = Math.min(state.combo + 1, SCORE.comboMax);
      state.bestCombo = Math.max(state.bestCombo, state.combo);
      const mult = state.combo;
      let points = SCORE.perSkewer * mult;
      if (customer) {
        customer.got += 1;
        if (customer.got >= customer.want) {
          customer.leaving = 0;
          customer.mood = 'happy';
          points += SCORE.happyTip;
          state.tippedTotal += 1;
          addFloater(cx, cy - 30, `+${points} TIP!`, '#ffd166');
          state.floaters[state.floaters.length - 1].life = 1.4;
          s.progress = null;
          s.refill = COOK.refillSeconds;
          state.score += points;
          state.servedInWave += 1;
          state.servedTotal += 1;
          return EVENT_SERVE | EVENT_TIP;
        }
      } else {
        points = Math.floor(points / 2);
        addFloater(cx, cy - 30, `+${points} BUNGKUS x${mult}`, '#ffd166');
      }
      if (customer) addFloater(cx, cy - 30, `+${points} x${mult}`, '#ffd166');
      s.progress = null;
      s.refill = COOK.refillSeconds;
      state.score += points;
      state.servedInWave += 1;
      state.servedTotal += 1;
      return EVENT_SERVE;
    }
    if (s.progress > COOK.goldenEnd) {
      // Burnt: toss it off the grill. No score, no heart — the lost
      // skewer and the refill wait are the price.
      s.progress = null;
      s.refill = COOK.refillSeconds;
      state.combo = 0;
      addFloater(cx, cy - 30, 'GOSONG!', '#ff6b6b');
      toast('Gosong — dibuang!');
      return EVENT_REFUSE;
    }
    // Raw: not ready yet. A waiting customer refuses it and loses
    // patience; with nobody waiting it is just a wiggle.
    const customer = firstNeedy();
    if (customer) {
      customer.patience = Math.max(0, customer.patience - customer.maxPatience * 0.15);
      state.combo = 0;
      addFloater(cx, cy - 30, 'MENTAH!', '#ff9f43');
      toast('Masih mentah!');
      return EVENT_REFUSE;
    }
    toast('Belum matang — tunggu emas!');
    return 0;
  }

  function step(dt, serveSlot, attract) {
    if (state.over) return 0;
    let events = 0;
    state.time += dt;
    if (state.banner > 0) state.banner -= dt;
    if (state.toastT > 0) state.toastT -= dt;

    const cook = cookSeconds(state.wave);
    for (let i = 0; i < state.skewers.length; i += 1) {
      const s = state.skewers[i];
      if (s.progress === null) {
        s.refill -= dt;
        if (s.refill <= 0) spawnSkewer(i);
      } else {
        s.progress += dt / cook;
      }
    }

    for (const f of state.floaters) f.life -= dt * 0.8;
    state.floaters = state.floaters.filter((f) => f.life > 0);

    if (!attract) {
      // Customers arrive on a wave-paced schedule.
      state.arriveIn -= dt;
      if (state.arriveIn <= 0) {
        if (state.customers.filter((c) => c.leaving < 0).length < CUSTOMER.maxOnScreen) {
          spawnCustomer();
        }
        state.arriveIn = arriveSeconds(state.wave) * (0.8 + random.next() * 0.4);
      }
      for (const c of state.customers) {
        if (c.leaving >= 0) {
          c.leaving += dt;
          continue;
        }
        c.patience -= dt;
        c.bob += dt * 3;
        if (c.patience <= 0) {
          c.leaving = 0;
          c.mood = 'angry';
          state.lives -= 1;
          state.combo = 0;
          events |= EVENT_HIT;
          toast(`${c.name} pergi marah!`);
          if (state.lives <= 0) {
            state.over = true;
            events |= EVENT_OVER;
          }
        }
      }
      state.customers = state.customers.filter((c) => c.leaving < 0.9);

      if (serveSlot >= 0) events |= serveSkewer(serveSlot);

      if (!state.over && state.servedInWave >= state.quota) {
        const bonus = SCORE.waveBonusPerWave * state.wave;
        state.score += bonus;
        state.wave += 1;
        state.servedInWave = 0;
        state.quota = waveQuota(state.wave);
        state.banner = 2.6;
        state.bannerText = `MALAM ${state.wave} — MAKIN RAME!  +${bonus}`;
        events |= EVENT_WAVE;
      }
    } else if (serveSlot >= 0) {
      // Title attract mode: the grill still cooks, clicks do nothing.
      events |= 0;
    }
    return events;
  }

  function reset() {
    const fresh = freshState();
    for (const key of Object.keys(fresh)) state[key] = fresh[key];
    // Pre-load the grill so the title screen already smells of satay —
    // early in the cook, so the first minute eases the player in.
    for (let i = 0; i < state.skewers.length; i += 1) {
      state.skewers[i].progress = 0.05 + random.next() * 0.4;
    }
  }

  reset();
  return { state, step, reset, slotRect };
}
