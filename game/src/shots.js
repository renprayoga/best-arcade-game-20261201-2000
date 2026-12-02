// The screenshot scenes behind ?shot=start|play|rush|end. Each one plays
// the real rules forward from a fresh world for a fixed number of steps,
// steered by a simple autopilot, so the frame is what a short game really
// looks like and the same seed always gives the same frame.
//
// The autopilot serves any golden skewer. Its skill knob decides how it
// treats the rest: a good pilot never touches a raw skewer; a careless one
// clicks whatever is under its hand, burns the grill and lets customers
// walk out — which is how the end scene reaches game over on its own.
import { COOK, STEP } from './config.js';
import { SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE } from './render.js';

const START_SECONDS = 6;
const PLAY_SECONDS = 22;
const RUSH_SECONDS = 78;
const END_LIMIT_SECONDS = 600;
const SAMPLE = STEP;
/** A good pilot waits for the middle of the golden window, so a frame
 * usually still holds a golden skewer to show; and serves at most once
 * every 1.0 s of game time, like a human hand, so customers stay on
 * screen instead of being cleared the instant they arrive. */
const GOLDEN_SERVE_FROM = 1.15;
const SERVE_COOLDOWN = 1.0;

/** The slot the autopilot would serve now, or -1. */
function autopilot(state, careless) {
  for (let i = 0; i < state.skewers.length; i += 1) {
    const s = state.skewers[i];
    if (s.progress === null) continue;
    if (s.progress >= GOLDEN_SERVE_FROM && s.progress <= COOK.goldenEnd) return i;
  }
  if (!careless) return -1;
  // Careless pilot: click the first skewer that is cooking or burnt.
  for (let i = 0; i < state.skewers.length; i += 1) {
    const s = state.skewers[i];
    if (s.progress !== null) return i;
  }
  return -1;
}

/**
 * Set `world` to the named scene (start, play, rush or end; any other name
 * is start) and return the screen to draw over it and the best score to show.
 */
export function stageShot(name, world) {
  world.reset();
  if (name !== 'play' && name !== 'rush' && name !== 'end') {
    for (let index = 0; index < START_SECONDS / STEP; index += 1) {
      world.step(STEP, -1, true);
    }
    return { screen: SCREEN_TITLE, best: 0 };
  }
  const seconds = name === 'play' ? PLAY_SECONDS : name === 'rush' ? RUSH_SECONDS : END_LIMIT_SECONDS;
  const careless = name === 'end';
  let lastServeAt = -10;
  const serveStep = () => {
    let slot = -1;
    if (world.state.time - lastServeAt >= SERVE_COOLDOWN) {
      slot = autopilot(world.state, careless);
      if (slot >= 0) lastServeAt = world.state.time;
    }
    return world.step(STEP, slot, false);
  };
  for (let index = 0; index < seconds / STEP; index += 1) {
    serveStep();
    if (world.state.over) break;
  }
  // Play and rush are the game's shop window: wait (up to 15 s more of
  // real play) for a frame that shows both waiting customers and a golden
  // skewer, instead of catching the gap between two arrivals.
  if ((name === 'play' || name === 'rush') && !world.state.over) {
    const goodFrame = () => {
      const waiting = world.state.customers.filter((c) => c.leaving < 0 && c.got < c.want).length;
      const golden = world.state.skewers.filter(
        (s) => s.progress !== null && s.progress >= 1 && s.progress <= COOK.goldenEnd,
      ).length;
      return waiting >= 2 && golden >= 1;
    };
    for (let index = 0; index < 30 / STEP && !goodFrame(); index += 1) {
      serveStep();
      if (world.state.over) break;
    }
  }
  const over = world.state.over;
  return { screen: over ? SCREEN_OVER : SCREEN_PLAY, best: world.state.score };
}
