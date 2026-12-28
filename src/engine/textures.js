import * as THREE from 'three';

function makeCanvas(w, h, drawFn, repeat = 1) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d');
  drawFn(ctx, w, h);
  const tex = new THREE.CanvasTexture(c);
  tex.magFilter = THREE.NearestFilter;
  tex.minFilter = THREE.LinearMipmapLinearFilter;
  tex.colorSpace = THREE.SRGBColorSpace;
  if (repeat > 1) {
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repeat, repeat);
  }
  return tex;
}

export function createTextureLibrary() {
  const checkerboard = makeCanvas(64, 64, (ctx, w, h) => {
    const s = 16;
    for (let y = 0; y < h; y += s) {
      for (let x = 0; x < w; x += s) {
        const dark = ((x / s + y / s) % 2) === 0;
        ctx.fillStyle = dark ? '#3c344a' : '#b8a898';
        ctx.fillRect(x, y, s, s);
        ctx.strokeStyle = 'rgba(0,0,0,0.22)';
        ctx.strokeRect(x + 0.5, y + 0.5, s - 1, s - 1);
      }
    }
  }, 10);

  const cobblestone = makeCanvas(64, 64, (ctx, w, h) => {
    ctx.fillStyle = '#36323d';
    ctx.fillRect(0, 0, w, h);
    const colors = ['#5b5563', '#4c4754', '#6b6370', '#44404d'];
    for (let y = 0; y < h; y += 16) {
      const off = (y / 16) % 2 === 0 ? 0 : 8;
      for (let x = -8; x < w; x += 16) {
        ctx.fillStyle = colors[(x * 7 + y * 13) & 3];
        ctx.fillRect(x + off + 1, y + 1, 14, 14);
      }
    }
  }, 6);

  const timber = makeCanvas(64, 64, (ctx, w, h) => {
    ctx.fillStyle = '#4e3524';
    ctx.fillRect(0, 0, w, h);
    for (let y = 0; y < h; y += 8) {
      ctx.fillStyle = y % 16 === 0 ? '#5e402b' : '#4a3120';
      ctx.fillRect(0, y, w, 7);
      ctx.fillStyle = '#2d1c11';
      ctx.fillRect(0, y + 7, w, 1);
    }
  }, 3);

  const mossBark = makeCanvas(64, 64, (ctx, w, h) => {
    ctx.fillStyle = '#3a2c22';
    ctx.fillRect(0, 0, w, h);
    for (let x = 0; x < w; x += 6) {
      ctx.fillStyle = x % 12 === 0 ? '#2b2018' : '#4a382b';
      ctx.fillRect(x, 0, 4, h);
    }
    ctx.fillStyle = '#2d7a5b';
    for (let i = 0; i < 18; i++) {
      ctx.fillRect((i * 19) % 56, (i * 23) % 56, 8, 6);
    }
  }, 3);

  const circusStripe = makeCanvas(64, 64, (ctx, w, h) => {
    for (let x = 0; x < w; x += 16) {
      ctx.fillStyle = (x / 16) % 2 === 0 ? '#a62639' : '#efe3cc';
      ctx.fillRect(x, 0, 16, h);
    }
  }, 2);

  const jesterChecker = makeCanvas(64, 64, (ctx, w, h) => {
    const s = 16;
    for (let y = 0; y < h; y += s) {
      for (let x = 0; x < w; x += s) {
        ctx.fillStyle = ((x / s + y / s) % 2 === 0) ? '#7c1d38' : '#f2e8d5';
        ctx.fillRect(x, y, s, s);
      }
    }
  }, 2);

  const veilRunes = makeCanvas(64, 64, (ctx, w, h) => {
    ctx.fillStyle = '#201633';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#c084fc';
    ctx.lineWidth = 2;
    ctx.strokeRect(4, 4, 56, 56);
    ctx.beginPath();
    ctx.arc(32, 32, 16, 0, Math.PI * 2);
    ctx.moveTo(32, 8); ctx.lineTo(32, 56);
    ctx.moveTo(8, 32); ctx.lineTo(56, 32);
    ctx.stroke();
  }, 2);

  const stainedGlass = makeCanvas(64, 64, (ctx, w, h) => {
    ctx.fillStyle = '#1b142b';
    ctx.fillRect(0, 0, w, h);
    const cols = ['#7e22ce', '#2563eb', '#eab308', '#db2777'];
    for (let y = 4; y < 60; y += 14) {
      for (let x = 4; x < 60; x += 14) {
        ctx.fillStyle = cols[((x + y) / 14) & 3];
        ctx.fillRect(x, y, 11, 11);
      }
    }
  }, 1);

  const snowRock = makeCanvas(64, 64, (ctx, w, h) => {
    ctx.fillStyle = '#6f7c8a';
    ctx.fillRect(0, 0, w, h);
    ctx.fillStyle = '#dbe6f2';
    ctx.fillRect(0, 0, w, 24);
    for (let i = 0; i < 16; i++) {
      ctx.fillStyle = i % 2 === 0 ? '#55616e' : '#c9d9eb';
      ctx.fillRect((i * 17) % 56, 20 + (i * 11) % 38, 10, 7);
    }
  }, 4);

  const victorFace = makeCanvas(128, 96, (ctx, w, h) => {
    ctx.fillStyle = '#08202b';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 4;
    ctx.strokeRect(4, 4, w - 8, h - 8);
    ctx.fillStyle = '#67e8f9';
    ctx.fillRect(34, 24, 14, 18);
    ctx.fillRect(80, 24, 14, 18);
    ctx.beginPath();
    ctx.arc(64, 52, 22, 0.15 * Math.PI, 0.85 * Math.PI);
    ctx.lineWidth = 6;
    ctx.strokeStyle = '#67e8f9';
    ctx.stroke();
  });

  const solFace = makeCanvas(256, 256, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);
    const g = ctx.createRadialGradient(128, 128, 25, 128, 128, 118);
    g.addColorStop(0, '#fff7c2');
    g.addColorStop(0.55, '#f59e0b');
    g.addColorStop(0.85, '#b45309');
    g.addColorStop(1, 'rgba(180,83,9,0)');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(128, 128, 118, 0, Math.PI * 2); ctx.fill();
    // Stylized surreal sun face
    ctx.fillStyle = '#451a03';
    ctx.beginPath(); ctx.ellipse(94, 108, 12, 8, 0, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.ellipse(162, 108, 12, 8, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = '#451a03';
    ctx.lineWidth = 7;
    ctx.beginPath(); ctx.arc(128, 134, 34, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
  });

  const lunaFace = makeCanvas(256, 256, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);
    const g = ctx.createRadialGradient(128, 128, 20, 128, 128, 114);
    g.addColorStop(0, '#f1f5ff');
    g.addColorStop(0.65, '#94a3d8');
    g.addColorStop(0.9, '#47558c');
    g.addColorStop(1, 'rgba(71,85,140,0)');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(128, 128, 114, 0, Math.PI * 2); ctx.fill();
    // Serene moon face
    ctx.strokeStyle = '#1e294b';
    ctx.lineWidth = 6;
    ctx.beginPath(); ctx.arc(96, 112, 14, 0.1 * Math.PI, 0.9 * Math.PI); ctx.stroke();
    ctx.beginPath(); ctx.arc(160, 112, 14, 0.1 * Math.PI, 0.9 * Math.PI); ctx.stroke();
    ctx.beginPath(); ctx.arc(128, 142, 24, 0.2 * Math.PI, 0.8 * Math.PI); ctx.stroke();
  });

  return {
    checkerboard, cobblestone, timber, mossBark, circusStripe,
    jesterChecker, veilRunes, stainedGlass, snowRock,
    victorFace, solFace, lunaFace
  };
}
