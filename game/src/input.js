// Keyboard + mouse input: one action queue per frame, no held-key repeats.
// Space / ArrowUp / W = jump, ArrowDown / S = slide, Shift / X = dash,
// P = pause, M = mute, R = restart, Enter/Space/click = confirm on menus.
export const ACTION_JUMP = 1;
export const ACTION_SLIDE = 2;
export const ACTION_DASH = 4;
export const ACTION_CONFIRM = 8;
export const ACTION_PAUSE = 16;
export const ACTION_MUTE = 32;
export const ACTION_RESTART = 64;

export function createInput(canvas) {
  let queued = 0;
  let jumpHeld = false;

  function press(action) {
    queued |= action;
  }

  function onKeyDown(event) {
    if (event.repeat) return;
    switch (event.code) {
      case 'Space':
      case 'ArrowUp':
      case 'KeyW':
        event.preventDefault();
        jumpHeld = true;
        press(ACTION_JUMP | ACTION_CONFIRM);
        break;
      case 'ArrowDown':
      case 'KeyS':
        event.preventDefault();
        press(ACTION_SLIDE);
        break;
      case 'ShiftLeft':
      case 'ShiftRight':
      case 'KeyX':
        press(ACTION_DASH);
        break;
      case 'Enter':
        press(ACTION_CONFIRM);
        break;
      case 'KeyP':
      case 'Escape':
        press(ACTION_PAUSE);
        break;
      case 'KeyM':
        press(ACTION_MUTE);
        break;
      case 'KeyR':
        press(ACTION_RESTART);
        break;
      default:
        break;
    }
  }

  function onKeyUp(event) {
    if (event.code === 'Space' || event.code === 'ArrowUp' || event.code === 'KeyW') jumpHeld = false;
  }

  function onPointerDown(event) {
    event.preventDefault();
    press(ACTION_JUMP | ACTION_CONFIRM);
  }

  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);
  canvas.addEventListener('pointerdown', onPointerDown);

  return {
    takeActions() {
      const actions = queued;
      queued = 0;
      return actions;
    },
    get jumpHeld() {
      return jumpHeld;
    },
  };
}
