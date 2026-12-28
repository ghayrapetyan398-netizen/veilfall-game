// Unified PC (WASD + Mouse) & iPhone/Mobile Touch Controls

export class ControlSystem {
  constructor(canvas, callbacks) {
    this.canvas = canvas;
    this.cb = callbacks;
    this.keys = new Set();
    this.yaw = Math.PI;
    this.pitch = 0.24;
    this.joyX = 0;
    this.joyY = 0;
    this.draggingLook = false;
    this.lastX = 0;
    this.lastY = 0;
    this.lookTouchId = null;
    this.joyTouchId = null;
    this.enabled = false;

    this.bindKeyboard();
    this.bindMouse();
    this.bindMobile();
  }

  bindKeyboard() {
    window.addEventListener('keydown', (e) => {
      if (!this.enabled) return;
      const code = e.code;
      this.keys.add(code);
      if (code === 'KeyE') this.cb.interact();
      else if (code === 'KeyF') this.cb.attack();
      else if (code === 'Space') this.cb.jump();
      else if (code === 'ShiftLeft' || code === 'ShiftRight') this.cb.dodge();
      else if (code === 'KeyQ') this.cb.veilPulse();
      else if (code === 'KeyR') this.cb.potion();
      else if (code === 'KeyB') this.cb.setBlock(true);
      else if (code === 'KeyV') this.cb.toggleCamera();
      else if (code === 'KeyJ') this.cb.openQuests();
      else if (code === 'KeyI') this.cb.openInventory();
      else if (code === 'KeyM') this.cb.openMap();
      else if (code === 'Escape') this.cb.openPause();
    });

    window.addEventListener('keyup', (e) => {
      this.keys.delete(e.code);
      if (e.code === 'KeyB') this.cb.setBlock(false);
    });
  }

  bindMouse() {
    this.canvas.addEventListener('mousedown', (e) => {
      if (!this.enabled) return;
      if (e.button === 0) {
        this.draggingLook = true;
        this.lastX = e.clientX;
        this.lastY = e.clientY;
        this._downTime = performance.now();
        this._moved = 0;
      } else if (e.button === 2) {
        this.cb.setBlock(true);
      }
    });

    window.addEventListener('mousemove', (e) => {
      if (!this.enabled || !this.draggingLook) return;
      const dx = e.clientX - this.lastX;
      const dy = e.clientY - this.lastY;
      this.lastX = e.clientX;
      this.lastY = e.clientY;
      this._moved += Math.abs(dx) + Math.abs(dy);
      this.yaw -= dx * 0.0055;
      this.pitch = Math.max(-0.35, Math.min(0.85, this.pitch + dy * 0.0045));
    });

    window.addEventListener('mouseup', (e) => {
      if (e.button === 0 && this.draggingLook) {
        this.draggingLook = false;
        if (this.enabled && this._moved < 10 && performance.now() - this._downTime < 260) {
          this.cb.attack();
        }
      } else if (e.button === 2) {
        this.cb.setBlock(false);
      }
    });

    this.canvas.addEventListener('contextmenu', (e) => e.preventDefault());
  }

  bindMobile() {
    const joyZone = document.getElementById('joystick-zone');
    const joyKnob = document.getElementById('joystick-knob');
    if (joyZone && joyKnob) {
      const updateJoy = (touch) => {
        const rect = joyZone.getBoundingClientRect();
        const cx = rect.left + rect.width / 2;
        const cy = rect.top + rect.height / 2;
        const maxR = 40;
        let dx = touch.clientX - cx;
        let dy = touch.clientY - cy;
        const d = Math.hypot(dx, dy);
        if (d > maxR) { dx = (dx / d) * maxR; dy = (dy / d) * maxR; }
        joyKnob.style.transform = `translate(${dx}px, ${dy}px)`;
        this.joyX = dx / maxR;
        this.joyY = dy / maxR;
      };

      joyZone.addEventListener('touchstart', (e) => {
        e.preventDefault();
        const t = e.changedTouches[0];
        this.joyTouchId = t.identifier;
        updateJoy(t);
      }, { passive: false });

      joyZone.addEventListener('touchmove', (e) => {
        e.preventDefault();
        for (const t of e.changedTouches) {
          if (t.identifier === this.joyTouchId) updateJoy(t);
        }
      }, { passive: false });

      const resetJoy = () => {
        this.joyTouchId = null;
        this.joyX = 0;
        this.joyY = 0;
        joyKnob.style.transform = 'translate(0px, 0px)';
      };
      joyZone.addEventListener('touchend', resetJoy);
      joyZone.addEventListener('touchcancel', resetJoy);
    }

    // Touch drag on canvas to rotate camera
    this.canvas.addEventListener('touchstart', (e) => {
      if (!this.enabled) return;
      for (const t of e.changedTouches) {
        if (this.lookTouchId === null) {
          this.lookTouchId = t.identifier;
          this.lastX = t.clientX;
          this.lastY = t.clientY;
        }
      }
    }, { passive: true });

    this.canvas.addEventListener('touchmove', (e) => {
      if (!this.enabled) return;
      for (const t of e.changedTouches) {
        if (t.identifier === this.lookTouchId) {
          const dx = t.clientX - this.lastX;
          const dy = t.clientY - this.lastY;
          this.lastX = t.clientX;
          this.lastY = t.clientY;
          this.yaw -= dx * 0.0075;
          this.pitch = Math.max(-0.35, Math.min(0.85, this.pitch + dy * 0.0055));
        }
      }
    }, { passive: true });

    const endLook = (e) => {
      for (const t of e.changedTouches) {
        if (t.identifier === this.lookTouchId) this.lookTouchId = null;
      }
    };
    this.canvas.addEventListener('touchend', endLook);
    this.canvas.addEventListener('touchcancel', endLook);

    // Mobile action buttons
    const bindBtn = (id, fn) => {
      const el = document.getElementById(id);
      if (!el) return;
      el.addEventListener('touchstart', (e) => { e.preventDefault(); fn(); }, { passive: false });
      el.addEventListener('click', (e) => { e.preventDefault(); fn(); });
    };
    bindBtn('m-btn-attack', () => this.cb.attack());
    bindBtn('m-btn-veil', () => this.cb.veilPulse());
    bindBtn('m-btn-dodge', () => this.cb.dodge());
    bindBtn('m-btn-potion', () => this.cb.potion());
    bindBtn('m-btn-jump', () => this.cb.jump());
    bindBtn('m-btn-interact', () => this.cb.interact());

    const blk = document.getElementById('m-btn-block');
    if (blk) {
      blk.addEventListener('touchstart', (e) => { e.preventDefault(); this.cb.setBlock(true); }, { passive: false });
      blk.addEventListener('touchend', () => this.cb.setBlock(false));
      blk.addEventListener('mousedown', () => this.cb.setBlock(true));
      blk.addEventListener('mouseup', () => this.cb.setBlock(false));
    }
  }

  getMoveInput() {
    let f = 0, r = 0;
    if (this.keys.has('KeyW') || this.keys.has('ArrowUp')) f += 1;
    if (this.keys.has('KeyS') || this.keys.has('ArrowDown')) f -= 1;
    if (this.keys.has('KeyD') || this.keys.has('ArrowRight')) r += 1;
    if (this.keys.has('KeyA') || this.keys.has('ArrowLeft')) r -= 1;

    f -= this.joyY;
    r += this.joyX;

    const len = Math.hypot(f, r);
    if (len > 1) { f /= len; r /= len; }
    // Camera-relative world XZ vector
    const fwdX = -Math.sin(this.yaw), fwdZ = -Math.cos(this.yaw);
    const rightX = Math.cos(this.yaw), rightZ = -Math.sin(this.yaw);
    return {
      x: fwdX * f + rightX * r,
      z: fwdZ * f + rightZ * r,
      mag: Math.min(1, len)
    };
  }
}
