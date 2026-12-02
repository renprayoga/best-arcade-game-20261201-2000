// Keyboard + mouse. Clicking a grill slot serves that skewer; keys 1-8 do
// the same without the mouse. Space/Enter confirms, P pauses, M mutes.
import { GRILL } from './config.js';

export const ACTION_CONFIRM = 1;
export const ACTION_PAUSE = 2;
export const ACTION_MUTE = 4;

export function createInput(canvas) {
  let actions = 0;
  let servedSlot = -1;
  let mouse = { x: -1, y: -1 };
  let clicked = false;

  function slotAt(x, y) {
    const rect = canvas.getBoundingClientRect();
    const sx = ((x - rect.left) / rect.width) * canvas.width;
    const sy = ((y - rect.top) / rect.height) * canvas.height;
    for (let row = 0; row < GRILL.rows; row += 1) {
      for (let col = 0; col < GRILL.cols; col += 1) {
        const gx = GRILL.x + col * (GRILL.slotW + GRILL.gapX);
        const gy = GRILL.y + row * (GRILL.slotH + GRILL.gapY);
        if (sx >= gx && sx <= gx + GRILL.slotW && sy >= gy && sy <= gy + GRILL.slotH) {
          return row * GRILL.cols + col;
        }
      }
    }
    return -1;
  }

  function onKey(event) {
    if (event.repeat) return;
    const key = event.key;
    if (key === ' ' || key === 'Enter') {
      actions |= ACTION_CONFIRM;
      event.preventDefault();
    } else if (key === 'p' || key === 'P' || key === 'Escape') {
      actions |= ACTION_PAUSE;
    } else if (key === 'm' || key === 'M') {
      actions |= ACTION_MUTE;
    } else if (key >= '1' && key <= '8') {
      servedSlot = Number.parseInt(key, 10) - 1;
    }
  }

  function onMove(event) {
    const rect = canvas.getBoundingClientRect();
    mouse = {
      x: ((event.clientX - rect.left) / rect.width) * canvas.width,
      y: ((event.clientY - rect.top) / rect.height) * canvas.height,
    };
  }

  function onDown(event) {
    onMove(event);
    clicked = true;
    const slot = slotAt(event.clientX, event.clientY);
    if (slot >= 0) servedSlot = slot;
  }

  window.addEventListener('keydown', onKey);
  canvas.addEventListener('mousemove', onMove);
  canvas.addEventListener('mousedown', onDown);

  return {
    takeActions() {
      const taken = actions;
      actions = 0;
      return taken;
    },
    takeServe() {
      const slot = servedSlot;
      servedSlot = -1;
      return slot;
    },
    takeClick() {
      const was = clicked;
      clicked = false;
      return was;
    },
    mouse() {
      return mouse;
    },
    hoverSlot() {
      if (mouse.x < 0) return -1;
      for (let row = 0; row < GRILL.rows; row += 1) {
        for (let col = 0; col < GRILL.cols; col += 1) {
          const gx = GRILL.x + col * (GRILL.slotW + GRILL.gapX);
          const gy = GRILL.y + row * (GRILL.slotH + GRILL.gapY);
          if (mouse.x >= gx && mouse.x <= gx + GRILL.slotW && mouse.y >= gy && mouse.y <= gy + GRILL.slotH) {
            return row * GRILL.cols + col;
          }
        }
      }
      return -1;
    },
  };
}
