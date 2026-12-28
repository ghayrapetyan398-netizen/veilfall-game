import * as THREE from 'three';
import { REGIONS, NPCS, WORLD_PROPS, getTerrainHeight } from '../data/worldData.js';
import { createNpcRig, createAstraDragon } from './characters.js';

function mat(color, opts = {}) {
  return new THREE.MeshStandardMaterial({
    color,
    roughness: opts.roughness ?? 0.82,
    metalness: opts.metalness ?? 0.06,
    emissive: opts.emissive ?? 0x000000,
    emissiveIntensity: opts.emissiveIntensity ?? 0,
    map: opts.map ?? null,
    transparent: opts.transparent ?? false,
    opacity: opts.opacity ?? 1,
    side: opts.side ?? THREE.FrontSide
  });
}

function placeOnTerrain(obj, x, z, yOffset = 0) {
  obj.position.set(x, getTerrainHeight(x, z) + yOffset, z);
  return obj;
}

function makeTree(x, z, style = 'forest', barkTex = null) {
  const g = new THREE.Group();
  const h = 4.2 + ((Math.abs(x * 7 + z * 13) % 30) / 10);
  const trunk = new THREE.Mesh(
    new THREE.CylinderGeometry(0.28, 0.45, h, 6),
    mat(style === 'snow' ? 0x4b3d33 : 0x4a3222, { map: barkTex })
  );
  trunk.position.y = h / 2;
  g.add(trunk);

  if (style === 'wonderwood') {
    const cap = new THREE.Mesh(
      new THREE.DodecahedronGeometry(2.1, 0),
      mat(0x14b8a6, { emissive: 0x0d9488, emissiveIntensity: 0.42 })
    );
    cap.position.y = h + 0.9;
    g.add(cap);
  } else if (style === 'snow') {
    const c1 = new THREE.Mesh(new THREE.ConeGeometry(2.1, 4.4, 6), mat(0xdce7f2));
    c1.position.y = h + 1.0;
    const c2 = new THREE.Mesh(new THREE.ConeGeometry(1.5, 3.2, 6), mat(0xeef5fc));
    c2.position.y = h + 2.8;
    g.add(c1, c2);
  } else {
    const leafCol = style === 'hollow' ? 0x4a4635 : 0x2a4f2d;
    const c1 = new THREE.Mesh(new THREE.ConeGeometry(2.2, 4.6, 6), mat(leafCol));
    c1.position.y = h + 1.1;
    const c2 = new THREE.Mesh(new THREE.ConeGeometry(1.6, 3.4, 6), mat(leafCol));
    c2.position.y = h + 2.9;
    g.add(c1, c2);
  }
  return placeOnTerrain(g, x, z);
}

function makeHouse(x, z, w, h, d, wallCol, roofCol, textures, rotY = 0) {
  const g = new THREE.Group();
  const walls = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat(wallCol, { map: textures.timber }));
  walls.position.y = h / 2;
  const roof = new THREE.Mesh(new THREE.ConeGeometry(Math.max(w, d) * 0.78, h * 0.65, 4), mat(roofCol));
  roof.position.y = h + h * 0.32;
  roof.rotation.y = Math.PI / 4;
  // Glowing warm window
  const win = new THREE.Mesh(
    new THREE.BoxGeometry(w * 0.25, h * 0.26, 0.14),
    mat(0xfde68a, { emissive: 0xf59e0b, emissiveIntensity: 1.1 })
  );
  win.position.set(0, h * 0.55, d / 2 + 0.04);
  g.add(walls, roof, win);
  g.rotation.y = rotY;
  return placeOnTerrain(g, x, z);
}

export function buildWorld(scene, textures) {
  const animated = {
    ferrisWheel: null,
    templeRings: [],
    astra: null,
    sol: null,
    luna: null,
    waystoneCrystals: [],
    propBeacons: new Map(),
    particles: null,
    destructionGroup: null
  };

  // 1. CONTINUOUS VERTEX-COLORED TERRAIN (520 x 560 covering x:[-230..230], z:[-510..70])
  const tW = 460, tD = 580, segX = 115, segZ = 145;
  const tGeo = new THREE.PlaneGeometry(tW, tD, segX, segZ);
  tGeo.rotateX(-Math.PI / 2);
  const pos = tGeo.attributes.position;
  const colors = new Float32Array(pos.count * 3);
  const tmpCol = new THREE.Color();

  for (let i = 0; i < pos.count; i++) {
    const vx = pos.getX(i);
    const vz = pos.getZ(i) - 220;
    pos.setZ(i, vz);
    const vy = getTerrainHeight(vx, vz);
    pos.setY(i, vy);

    // Blend vertex color by nearest region
    let bestR = REGIONS[0], bestD = Infinity;
    for (const r of REGIONS) {
      const d = Math.hypot(vx - r.x, vz - r.z);
      if (d < bestD) { bestD = d; bestR = r; }
    }
    tmpCol.set(bestR.groundColor);
    const jitter = (Math.sin(vx * 0.15) * Math.cos(vz * 0.15)) * 0.04;
    colors[i * 3] = Math.min(1, Math.max(0, tmpCol.r + jitter));
    colors[i * 3 + 1] = Math.min(1, Math.max(0, tmpCol.g + jitter));
    colors[i * 3 + 2] = Math.min(1, Math.max(0, tmpCol.b + jitter));
  }
  tGeo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  tGeo.computeVertexNormals();
  const terrain = new THREE.Mesh(
    tGeo,
    new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.94, metalness: 0.02 })
  );
  terrain.receiveShadow = true;
  scene.add(terrain);

  // 2. CONNECTING ROADS BETWEEN ALL 8 REGIONS
  const roadPairs = [
    [[0, 12], [0, -155]],           // Odd Inn -> Forest Road -> Carnivalia
    [[-30, -195], [-135, -195]],    // Carnivalia -> Hollow Fields
    [[-125, -210], [-125, -310]],   // Hollow Fields -> Wonderwood
    [[-100, -320], [105, -300]],    // Wonderwood -> Mountain Pass -> Astervale
    [[138, -325], [140, -415]]      // Astervale -> Ancient Temple
  ];
  const roadMat = mat(0x7c6f64, { map: textures.cobblestone, roughness: 0.92 });
  for (const [[x1, z1], [x2, z2]] of roadPairs) {
    const steps = 16;
    for (let s = 0; s < steps; s++) {
      const t = s / steps;
      const rx = x1 + (x2 - x1) * t;
      const rz = z1 + (z2 - z1) * t;
      const pad = new THREE.Mesh(new THREE.BoxGeometry(5.2, 0.25, 11.5), roadMat);
      pad.rotation.y = Math.atan2(x2 - x1, z2 - z1);
      placeOnTerrain(pad, rx, rz, 0.02);
      scene.add(pad);
    }
  }

  // 3. SOL & LUNA — Giant Celestial Faces in the Sky (NO human bodies!)
  const sol = new THREE.Sprite(new THREE.SpriteMaterial({ map: textures.solFace, transparent: true, fog: false }));
  sol.scale.set(58, 58, 1);
  sol.position.set(160, 145, -140);
  scene.add(sol);
  animated.sol = sol;

  const luna = new THREE.Sprite(new THREE.SpriteMaterial({ map: textures.lunaFace, transparent: true, fog: false }));
  luna.scale.set(52, 52, 1);
  luna.position.set(-165, 138, -320);
  scene.add(luna);
  animated.luna = luna;

  // 4. REGION 1 — THE ODD INN (0, 0)
  const inn = new THREE.Group();
  const innBody = new THREE.Mesh(new THREE.BoxGeometry(16, 8.5, 11), mat(0x6e4a32, { map: textures.timber }));
  innBody.position.y = 4.25;
  const innRoof = new THREE.Mesh(new THREE.ConeGeometry(12.2, 5.2, 4), mat(0x3a243d));
  innRoof.position.y = 11.1; innRoof.rotation.y = Math.PI / 4;
  const porch = new THREE.Mesh(new THREE.BoxGeometry(14, 0.5, 4), mat(0x523522, { map: textures.timber }));
  porch.position.set(0, 0.25, 7.2);
  const innWin1 = new THREE.Mesh(new THREE.BoxGeometry(2.6, 2.2, 0.2), mat(0xfef08a, { emissive: 0xf59e0b, emissiveIntensity: 1.4 }));
  innWin1.position.set(-4.2, 3.6, 5.55);
  const innWin2 = innWin1.clone(); innWin2.position.x = 4.2;
  const innLight = new THREE.PointLight(0xffb454, 18, 28);
  innLight.position.set(0, 4.2, 8);
  inn.add(innBody, innRoof, porch, innWin1, innWin2, innLight);
  placeOnTerrain(inn, 0, -16);
  scene.add(inn);

  // Old Well at (14, 14)
  const well = new THREE.Group();
  const wellBase = new THREE.Mesh(new THREE.CylinderGeometry(1.7, 1.9, 1.5, 8), mat(0x646070, { map: textures.cobblestone }));
  wellBase.position.y = 0.75;
  const wellWater = new THREE.Mesh(new THREE.CylinderGeometry(1.3, 1.3, 0.2, 8), mat(0x60a5fa, { emissive: 0x3b82f6, emissiveIntensity: 1.1 }));
  wellWater.position.y = 1.25;
  const wellRoof = new THREE.Mesh(new THREE.ConeGeometry(2.2, 1.5, 4), mat(0x4a3121));
  wellRoof.position.y = 3.8; wellRoof.rotation.y = Math.PI / 4;
  well.add(wellBase, wellWater, wellRoof);
  placeOnTerrain(well, 14, 14);
  scene.add(well);

  for (const [tx, tz] of [[-24, -18], [-28, 6], [-18, 26], [24, -14], [28, 8], [20, 28], [-12, -32], [14, -34]]) {
    scene.add(makeTree(tx, tz, 'forest', textures.mossBark));
  }

  // 5. REGION 2 — FOREST ROAD (0, -92)
  // Luminous Brook & Wooden Bridge at z = -82
  const brook = new THREE.Mesh(
    new THREE.BoxGeometry(78, 0.25, 8.5),
    mat(0x38bdf8, { emissive: 0x0284c7, emissiveIntensity: 0.55, transparent: true, opacity: 0.85 })
  );
  brook.position.set(0, -0.55, -82);
  scene.add(brook);

  const bridge = new THREE.Mesh(new THREE.BoxGeometry(8.5, 0.6, 13), mat(0x6b4428, { map: textures.timber }));
  bridge.position.set(0, 0.7, -82);
  scene.add(bridge);

  // Grimble's Broken Cart at (16, -98)
  const cart = new THREE.Group();
  const cartBed = new THREE.Mesh(new THREE.BoxGeometry(3.6, 1.2, 2.2), mat(0x6e472b, { map: textures.timber }));
  cartBed.position.y = 1.0; cartBed.rotation.z = 0.22;
  const wheel = new THREE.Mesh(new THREE.CylinderGeometry(0.75, 0.75, 0.25, 8), mat(0x3b2416));
  wheel.rotation.x = Math.PI / 2; wheel.position.set(2.4, 0.2, 1.2);
  cart.add(cartBed, wheel);
  placeOnTerrain(cart, 17, -98);
  scene.add(cart);

  // Roadside Cave at (-26, -108)
  const cave = new THREE.Mesh(new THREE.DodecahedronGeometry(6.5, 0), mat(0x4a4854, { map: textures.cobblestone }));
  placeOnTerrain(cave, -28, -110, 2.0);
  scene.add(cave);

  for (const [tx, tz] of [[-18, -62], [18, -66], [-22, -92], [26, -112], [-18, -124], [20, -128]]) {
    scene.add(makeTree(tx, tz, 'forest', textures.mossBark));
  }

  // 6. REGION 3 — CARNIVALIA (0, -195)
  const carnPlaza = new THREE.Mesh(
    new THREE.CylinderGeometry(42, 42, 0.3, 16),
    mat(0xffffff, { map: textures.checkerboard })
  );
  placeOnTerrain(carnPlaza, 0, -195, 0.05);
  scene.add(carnPlaza);

  // Central Fountain
  const fountain = new THREE.Group();
  const fBase = new THREE.Mesh(new THREE.CylinderGeometry(4.5, 5.2, 1.1, 10), mat(0x7c758a, { map: textures.cobblestone }));
  fBase.position.y = 0.55;
  const fWater = new THREE.Mesh(new THREE.CylinderGeometry(3.9, 3.9, 0.3, 10), mat(0x38bdf8, { emissive: 0x0ea5e9, emissiveIntensity: 0.8 }));
  fWater.position.y = 1.05;
  const fSpire = new THREE.Mesh(new THREE.CylinderGeometry(0.6, 1.1, 4.2, 8), mat(0x948ca3));
  fSpire.position.y = 2.6;
  fountain.add(fBase, fWater, fSpire);
  placeOnTerrain(fountain, 0, -195);
  scene.add(fountain);

  // Giant Rotating 3D Ferris Wheel at (34, -205)
  const ferrisBase = new THREE.Group();
  const legL = new THREE.Mesh(new THREE.BoxGeometry(0.8, 17, 0.8), mat(0x475569));
  legL.position.set(-2.5, 8.2, 0); legL.rotation.z = -0.15;
  const legR = new THREE.Mesh(new THREE.BoxGeometry(0.8, 17, 0.8), mat(0x475569));
  legR.position.set(2.5, 8.2, 0); legR.rotation.z = 0.15;
  const wheelGroup = new THREE.Group();
  wheelGroup.position.set(0, 15.5, 0);
  const rim = new THREE.Mesh(new THREE.TorusGeometry(11.5, 0.45, 6, 18), mat(0xeab308, { emissive: 0xca8a04, emissiveIntensity: 0.35 }));
  wheelGroup.add(rim);
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const spoke = new THREE.Mesh(new THREE.BoxGeometry(0.22, 23, 0.22), mat(0xd4a348));
    spoke.rotation.z = a;
    wheelGroup.add(spoke);
    const cabin = new THREE.Mesh(
      new THREE.BoxGeometry(2.0, 2.2, 2.0),
      mat(i % 2 === 0 ? 0xb91c1c : 0x7e22ce, { emissive: 0x3b0764, emissiveIntensity: 0.3 })
    );
    cabin.position.set(Math.cos(a) * 11.5, Math.sin(a) * 11.5, 0);
    wheelGroup.add(cabin);
  }
  ferrisBase.add(legL, legR, wheelGroup);
  ferrisBase.rotation.y = -0.45;
  placeOnTerrain(ferrisBase, 34, -205);
  scene.add(ferrisBase);
  animated.ferrisWheel = wheelGroup;

  // Striped Circus Tents
  for (const [tx, tz] of [[22, -172], [-18, -222], [18, -222]]) {
    const tent = new THREE.Group();
    const base = new THREE.Mesh(new THREE.CylinderGeometry(5.5, 5.8, 4.2, 8), mat(0xffffff, { map: textures.circusStripe }));
    base.position.y = 2.1;
    const top = new THREE.Mesh(new THREE.ConeGeometry(6.2, 4.6, 8), mat(0xffffff, { map: textures.circusStripe }));
    top.position.y = 6.5;
    tent.add(base, top);
    placeOnTerrain(tent, tx, tz);
    scene.add(tent);
  }

  // Old Tower at (-32, -210) with Map of Varendor
  const tower = new THREE.Group();
  const tShaft = new THREE.Mesh(new THREE.CylinderGeometry(4.2, 5.0, 15, 8), mat(0x635d70, { map: textures.cobblestone }));
  tShaft.position.y = 7.5;
  const tCap = new THREE.Mesh(new THREE.ConeGeometry(5.4, 5.5, 8), mat(0x312e81));
  tCap.position.y = 17.5;
  tower.add(tShaft, tCap);
  placeOnTerrain(tower, -32, -210);
  scene.add(tower);

  // 7. REGION 4 — HOLLOW FIELDS (-125, -195)
  // Goblin Fortress at (-145, -172)
  const fort = new THREE.Group();
  const fortMat = mat(0x524638, { map: textures.timber });
  for (const [wx, wz, rw, rd] of [[-14, 0, 1.5, 28], [14, 0, 1.5, 28], [0, -14, 28, 1.5], [-9, 14, 10, 1.5], [9, 14, 10, 1.5]]) {
    const wall = new THREE.Mesh(new THREE.BoxGeometry(rw, 6.2, rd), fortMat);
    wall.position.set(wx, 3.1, wz);
    fort.add(wall);
  }
  const throne = new THREE.Mesh(new THREE.BoxGeometry(4.5, 3.5, 3.5), mat(0x7f1d1d));
  throne.position.set(0, 1.75, -8);
  fort.add(throne);
  placeOnTerrain(fort, -145, -172);
  scene.add(fort);

  // Old Mine at (-162, -222)
  const mineArch = new THREE.Mesh(new THREE.TorusGeometry(4.5, 1.4, 6, 10, Math.PI), mat(0x4b4852, { map: textures.cobblestone }));
  placeOnTerrain(mineArch, -162, -222, 0.2);
  scene.add(mineArch);

  // Old Graveyard at (-108, -230)
  for (let i = 0; i < 10; i++) {
    const gx = -118 + (i % 5) * 5.2;
    const gz = -225 - Math.floor(i / 5) * 8;
    const stone = new THREE.Mesh(new THREE.BoxGeometry(1.1, 2.2, 0.35), mat(0x64748b));
    stone.rotation.z = (i % 2 === 0 ? 1 : -1) * 0.14;
    placeOnTerrain(stone, gx, gz, 1.0);
    scene.add(stone);
  }

  // Ruined Chapel at (-98, -162)
  const chapel = new THREE.Group();
  const cWall = new THREE.Mesh(new THREE.BoxGeometry(10, 7.5, 12), mat(0x5b5866, { map: textures.cobblestone }));
  cWall.position.y = 3.75;
  const cGlass = new THREE.Mesh(new THREE.BoxGeometry(3.2, 4.2, 0.2), mat(0xffffff, { map: textures.stainedGlass, emissive: 0x6d28d9, emissiveIntensity: 0.45 }));
  cGlass.position.set(0, 4.2, 6.08);
  chapel.add(cWall, cGlass);
  placeOnTerrain(chapel, -98, -162);
  scene.add(chapel);

  for (const [tx, tz] of [[-126, -152], [-164, -195], [-92, -210], [-140, -242]]) {
    scene.add(makeTree(tx, tz, 'hollow', textures.mossBark));
  }

  // 8. REGION 5 — WONDERWOOD (-130, -320)
  // Bioluminescent Giant Mushrooms
  const mushColors = [0x14b8a6, 0xa855f7, 0x38bdf8, 0xec4899];
  for (let i = 0; i < 14; i++) {
    const a = (i / 14) * Math.PI * 2;
    const rad = 22 + (i % 3) * 14;
    const mx = -130 + Math.cos(a) * rad;
    const mz = -320 + Math.sin(a) * rad;
    const mGroup = new THREE.Group();
    const h = 3.5 + (i % 4) * 1.4;
    const stem = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.7, h, 7), mat(0xdce8e6));
    stem.position.y = h / 2;
    const col = mushColors[i % mushColors.length];
    const cap = new THREE.Mesh(new THREE.ConeGeometry(2.4 + (i % 2), 1.8, 8), mat(col, { emissive: col, emissiveIntensity: 0.65 }));
    cap.position.y = h + 0.7;
    mGroup.add(stem, cap);
    placeOnTerrain(mGroup, mx, mz);
    scene.add(mGroup);
  }
  for (const [tx, tz] of [[-155, -295], [-108, -346], [-152, -352], [-102, -285]]) {
    scene.add(makeTree(tx, tz, 'wonderwood', textures.mossBark));
  }

  // Waterfall & Glowing Lake at (-162, -336)
  const lake = new THREE.Mesh(
    new THREE.CylinderGeometry(13, 13, 0.25, 14),
    mat(0x2dd4bf, { emissive: 0x0d9488, emissiveIntensity: 0.65, transparent: true, opacity: 0.85 })
  );
  placeOnTerrain(lake, -162, -336, 0.05);
  scene.add(lake);
  const waterfall = new THREE.Mesh(
    new THREE.BoxGeometry(6, 16, 1.2),
    mat(0x5eead4, { emissive: 0x14b8a6, emissiveIntensity: 0.75, transparent: true, opacity: 0.78 })
  );
  placeOnTerrain(waterfall, -172, -344, 7.5);
  scene.add(waterfall);

  // Dwarf Settlement & Dungar's Forge at (-95, -305)
  scene.add(makeHouse(-90, -300, 8, 5, 7, 0x6b5b4d, 0x3b2f2f, textures, -0.5));
  const forgeFire = new THREE.PointLight(0xff6b2b, 16, 22);
  placeOnTerrain(forgeFire, -95, -308, 2.5);
  scene.add(forgeFire);
  const anvil = new THREE.Mesh(new THREE.BoxGeometry(1.6, 1.1, 1.0), mat(0x334155, { metalness: 0.8 }));
  placeOnTerrain(anvil, -95, -308, 0.55);
  scene.add(anvil);

  // 9. REGION 6 — MOUNTAIN PASS (0, -320)
  for (const [rx, rz, rs] of [[-32, -296, 8], [32, -302, 9], [-36, -344, 11], [36, -342, 10], [0, -356, 12]]) {
    const rock = new THREE.Mesh(new THREE.ConeGeometry(rs, rs * 1.9, 6), mat(0x94a3b8, { map: textures.snowRock }));
    placeOnTerrain(rock, rx, rz, rs * 0.7);
    scene.add(rock);
  }
  for (const [tx, tz] of [[-22, -298], [24, -298], [-20, -342], [22, -338]]) {
    scene.add(makeTree(tx, tz, 'snow', textures.mossBark));
  }
  // Refugee Campfire & Tents
  const campLight = new THREE.PointLight(0xff9436, 18, 24);
  placeOnTerrain(campLight, -10, -312, 2.2);
  scene.add(campLight);
  const campFire = new THREE.Mesh(new THREE.ConeGeometry(0.9, 1.8, 6), mat(0xf97316, { emissive: 0xea580c, emissiveIntensity: 1.5 }));
  placeOnTerrain(campFire, -10, -312, 0.9);
  scene.add(campFire);

  // ASTRA — Giant Soaring Purple Dragon circling overhead
  const astra = createAstraDragon();
  astra.position.set(0, 38, -320);
  scene.add(astra);
  animated.astra = astra;

  // 10. REGION 7 — ASTERVALE CAPITAL (135, -295)
  const astPlaza = new THREE.Mesh(
    new THREE.BoxGeometry(74, 0.35, 74),
    mat(0xffffff, { map: textures.checkerboard })
  );
  placeOnTerrain(astPlaza, 135, -295, 0.05);
  scene.add(astPlaza);

  // 4-Turret Royal Castle at (158, -316)
  const castle = new THREE.Group();
  const keep = new THREE.Mesh(new THREE.BoxGeometry(20, 16, 16), mat(0x7c8294, { map: textures.cobblestone }));
  keep.position.y = 8;
  castle.add(keep);
  for (const [tx, tz] of [[-10, -8], [10, -8], [-10, 8], [10, 8]]) {
    const tur = new THREE.Mesh(new THREE.CylinderGeometry(2.6, 3.0, 21, 8), mat(0x6b7280, { map: textures.cobblestone }));
    tur.position.set(tx, 10.5, tz);
    const spire = new THREE.Mesh(new THREE.ConeGeometry(3.4, 6.5, 8), mat(0x1e3a8a));
    spire.position.set(tx, 24, tz);
    castle.add(tur, spire);
  }
  const cWin = new THREE.Mesh(new THREE.BoxGeometry(4.5, 6.0, 0.3), mat(0xffffff, { map: textures.stainedGlass, emissive: 0x3b82f6, emissiveIntensity: 0.45 }));
  cWin.position.set(0, 9, 8.15);
  castle.add(cWin);
  placeOnTerrain(castle, 158, -318);
  scene.add(castle);

  // Astervale Townhouses
  scene.add(makeHouse(114, -276, 9, 6.5, 8, 0x8b7e74, 0x374151, textures, 0.2));
  scene.add(makeHouse(114, -314, 9, 6.5, 8, 0x8b7e74, 0x1e3a8a, textures, -0.2));
  scene.add(makeHouse(154, -274, 9, 6.5, 8, 0x8b7e74, 0x4c1d95, textures, -0.4));

  // Dynamic Chapter 5 Astervale Destruction Event Group (hidden until Ch. 5!)
  const destGroup = new THREE.Group();
  destGroup.visible = false;
  for (let i = 0; i < 7; i++) {
    const rx = 115 + (i % 4) * 14;
    const rz = -278 - Math.floor(i / 4) * 24;
    const rift = new THREE.Mesh(
      new THREE.OctahedronGeometry(2.8, 0),
      mat(0xe879f9, { emissive: 0xc026d3, emissiveIntensity: 1.8 })
    );
    placeOnTerrain(rift, rx, rz, 3.2);
    destGroup.add(rift);
    const rubble = new THREE.Mesh(new THREE.DodecahedronGeometry(2.1, 0), mat(0x27272a));
    placeOnTerrain(rubble, rx + 3, rz + 2, 0.8);
    destGroup.add(rubble);
  }
  const skyCrack = new THREE.Mesh(
    new THREE.BoxGeometry(55, 2.2, 1.5),
    mat(0xf43f5e, { emissive: 0xe11d48, emissiveIntensity: 2.2 })
  );
  skyCrack.position.set(135, 36, -295);
  skyCrack.rotation.z = 0.28;
  destGroup.add(skyCrack);
  scene.add(destGroup);
  animated.destructionGroup = destGroup;

  // 11. REGION 8 — THE ANCIENT TEMPLE / GREAT CROSSROADS (140, -435)
  const arena = new THREE.Mesh(
    new THREE.CylinderGeometry(42, 46, 1.4, 16),
    mat(0x2d2240, { map: textures.veilRunes })
  );
  placeOnTerrain(arena, 140, -435, 0.0);
  scene.add(arena);

  // Floating Megalithic Obelisks
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const ob = new THREE.Mesh(
      new THREE.BoxGeometry(3.2, 16, 3.2),
      mat(0x24163b, { map: textures.veilRunes, emissive: 0x6b21a8, emissiveIntensity: 0.45 })
    );
    placeOnTerrain(ob, 140 + Math.cos(a) * 34, -435 + Math.sin(a) * 34, 9.5);
    scene.add(ob);
  }

  // Two Giant Counter-Rotating Arcane Rings around the Great Crossroads Portal
  const ring1 = new THREE.Mesh(
    new THREE.TorusGeometry(18, 0.9, 8, 28),
    mat(0xc084fc, { emissive: 0x9333ea, emissiveIntensity: 1.4 })
  );
  placeOnTerrain(ring1, 140, -455, 19);
  const ring2 = new THREE.Mesh(
    new THREE.TorusGeometry(13.5, 0.7, 8, 24),
    mat(0xfacc15, { emissive: 0xca8a04, emissiveIntensity: 1.1 })
  );
  placeOnTerrain(ring2, 140, -455, 19);
  scene.add(ring1, ring2);
  animated.templeRings.push(ring1, ring2);

  // 12. ALL 8 WAYSTONES (Fast-Travel Rune Pillars)
  const waystoneObjs = [];
  for (const r of REGIONS) {
    const wg = new THREE.Group();
    const base = new THREE.Mesh(new THREE.CylinderGeometry(1.0, 1.3, 3.2, 6), mat(0x2d2442, { map: textures.veilRunes }));
    base.position.y = 1.6;
    const crystal = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.72),
      mat(0x38bdf8, { emissive: 0x0ea5e9, emissiveIntensity: 1.6 })
    );
    crystal.position.y = 4.1;
    wg.add(base, crystal);
    placeOnTerrain(wg, r.waystone.x, r.waystone.z);
    scene.add(wg);
    animated.waystoneCrystals.push(crystal);
    waystoneObjs.push({ regionId: r.id, name: r.name, x: r.waystone.x, z: r.waystone.z, mesh: wg });
  }

  // 13. ALL 23+ OFFICIAL NPCs
  const npcObjects = [];
  for (const n of NPCS) {
    const rig = createNpcRig(n.rig, textures);
    placeOnTerrain(rig, n.x, n.z);
    rig.rotation.y = n.rot || 0;
    scene.add(rig);

    // Subtle floating marker above NPC
    const marker = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.24),
      mat(n.isBossNpc ? 0xe879f9 : (n.isShop || n.isForge ? 0xfacc15 : 0x38bdf8), {
        emissive: n.isBossNpc ? 0xc026d3 : 0xf59e0b, emissiveIntensity: 1.3
      })
    );
    marker.position.y = n.rig === 'moss' ? 23 : 2.85;
    rig.add(marker);
    npcObjects.push({ data: n, mesh: rig, marker });
  }

  // 14. INTERACTABLE WORLD PROPS (Quest Beacons)
  const propObjects = [];
  for (const p of WORLD_PROPS) {
    const pg = new THREE.Group();
    const core = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.65),
      mat(p.color, { emissive: p.color, emissiveIntensity: 1.5 })
    );
    core.position.y = 1.25;
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(0.95, 0.08, 6, 16),
      mat(p.color, { emissive: p.color, emissiveIntensity: 1.1 })
    );
    ring.rotation.x = Math.PI / 2;
    ring.position.y = 0.3;
    pg.add(core, ring);
    placeOnTerrain(pg, p.x, p.z);
    scene.add(pg);
    animated.propBeacons.set(p.id, pg);
    propObjects.push({ data: p, mesh: pg });
  }

  // 15. AMBIENT PARTICLES (Fireflies / Bioluminescent Spores / Snow / Veil Embers)
  const pCount = 420;
  const pPos = new Float32Array(pCount * 3);
  for (let i = 0; i < pCount; i++) {
    pPos[i * 3] = (Math.random() - 0.5) * 380;
    pPos[i * 3 + 1] = 2 + Math.random() * 24;
    pPos[i * 3 + 2] = -470 + Math.random() * 510;
  }
  const pGeo = new THREE.BufferGeometry();
  pGeo.setAttribute('position', new THREE.BufferAttribute(pPos, 3));
  const pMat = new THREE.PointsMaterial({ color: 0xd8b4fe, size: 0.75, transparent: true, opacity: 0.75 });
  const particles = new THREE.Points(pGeo, pMat);
  scene.add(particles);
  animated.particles = particles;

  return { npcObjects, propObjects, waystoneObjs, animated };
}
