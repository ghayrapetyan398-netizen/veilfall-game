import * as THREE from 'three';

function mat(color, opts = {}) {
  return new THREE.MeshStandardMaterial({
    color,
    roughness: opts.roughness ?? 0.78,
    metalness: opts.metalness ?? 0.08,
    emissive: opts.emissive ?? 0x000000,
    emissiveIntensity: opts.emissiveIntensity ?? 0,
    map: opts.map ?? null,
    transparent: opts.transparent ?? false,
    opacity: opts.opacity ?? 1,
    side: opts.side ?? THREE.FrontSide
  });
}

function addEyes(parent, y, z, color = 0x111111, emissive = 0x000000, size = 0.07, sep = 0.13) {
  const m = mat(color, { emissive, emissiveIntensity: emissive ? 1.6 : 0 });
  const g = new THREE.BoxGeometry(size, size, 0.05);
  const l = new THREE.Mesh(g, m); l.position.set(-sep, y, z);
  const r = new THREE.Mesh(g, m); r.position.set(sep, y, z);
  parent.add(l, r);
}

// Base humanoid helper with articulated limbs for walk/attack animations
function buildHumanoid(cfg) {
  const root = new THREE.Group();
  const s = cfg.scale || 1;
  root.scale.setScalar(s);

  const legGeo = new THREE.BoxGeometry(0.24, 0.72, 0.24);
  const legMat = mat(cfg.pants || 0x262630);
  const leftLeg = new THREE.Mesh(legGeo, legMat);
  leftLeg.position.set(-0.17, 0.36, 0);
  const rightLeg = new THREE.Mesh(legGeo, legMat);
  rightLeg.position.set(0.17, 0.36, 0);

  const torso = new THREE.Mesh(
    new THREE.BoxGeometry(cfg.torsoW || 0.64, cfg.torsoH || 0.82, 0.36),
    cfg.torsoMat || mat(cfg.torso || 0x5c3d2e)
  );
  torso.position.y = 1.12;
  torso.castShadow = true;

  const armGeo = new THREE.BoxGeometry(0.2, 0.68, 0.2);
  const armMat = cfg.armMat || mat(cfg.arms || cfg.torso || 0x5c3d2e);
  const leftArm = new THREE.Group();
  leftArm.position.set(-(cfg.torsoW || 0.64) / 2 - 0.12, 1.44, 0);
  const lArmMesh = new THREE.Mesh(armGeo, armMat);
  lArmMesh.position.y = -0.28;
  leftArm.add(lArmMesh);

  const rightArm = new THREE.Group();
  rightArm.position.set((cfg.torsoW || 0.64) / 2 + 0.12, 1.44, 0);
  const rArmMesh = new THREE.Mesh(armGeo, armMat);
  rArmMesh.position.y = -0.28;
  rightArm.add(rArmMesh);

  const head = new THREE.Group();
  head.position.set(0, 1.78, 0);
  if (!cfg.customHead) {
    const headMesh = new THREE.Mesh(
      new THREE.BoxGeometry(cfg.headW || 0.48, cfg.headH || 0.48, cfg.headD || 0.48),
      mat(cfg.skin || 0xf1c29b)
    );
    headMesh.castShadow = true;
    head.add(headMesh);
    addEyes(head, 0.04, (cfg.headD || 0.48) / 2 + 0.01, cfg.eyeColor ?? 0x1a1a24, cfg.eyeGlow ?? 0);
  }

  root.add(leftLeg, rightLeg, torso, leftArm, rightArm, head);
  root.userData.limbs = { leftLeg, rightLeg, leftArm, rightArm, head, torso };
  return root;
}

// KAI — Main Protagonist (brown trench coat, red scarf, traveler's bag, swappable sword)
export function createKaiRig() {
  const kai = buildHumanoid({
    torso: 0x6b442a, arms: 0x5c3923, pants: 0x24212b, skin: 0xf0c4a0, eyeColor: 0x1f2937
  });
  const { head, torso, rightArm } = kai.userData.limbs;

  // Dark tousled hair
  const hair = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.22, 0.52), mat(0x231a16));
  hair.position.set(0, 0.22, -0.02);
  head.add(hair);

  // Coat tails
  const coatTail = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.45, 0.38), mat(0x5a3721));
  coatTail.position.set(0, 0.58, -0.02);
  kai.add(coatTail);

  // Iconic Red Scarf
  const scarf = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.16, 0.44), mat(0xb91c1c));
  scarf.position.set(0, 1.52, 0.02);
  const scarfTail = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.52, 0.08), mat(0x991b1b));
  scarfTail.position.set(-0.18, 1.24, -0.22);
  scarfTail.rotation.x = 0.18;
  kai.add(scarf, scarfTail);

  // Traveler's satchel
  const bag = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.38, 0.18), mat(0x3b2618));
  bag.position.set(0.24, 1.0, -0.24);
  kai.add(bag);

  // Sword holder in right hand
  const swordGroup = new THREE.Group();
  swordGroup.position.set(0, -0.58, 0.22);
  swordGroup.rotation.x = Math.PI * 0.42;
  const hilt = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.3, 0.08), mat(0x3f2e21));
  const guard = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.07, 0.1), mat(0xd4a348, { metalness: 0.6 }));
  guard.position.y = 0.15;
  const bladeMat = mat(0xcbd5e1, { metalness: 0.7, roughness: 0.25, emissive: 0x64748b, emissiveIntensity: 0.15 });
  const blade = new THREE.Mesh(new THREE.BoxGeometry(0.1, 1.12, 0.04), bladeMat);
  blade.position.y = 0.72;
  swordGroup.add(hilt, guard, blade);
  rightArm.add(swordGroup);

  kai.userData.swordMat = bladeMat;
  kai.userData.swordGroup = swordGroup;
  return kai;
}

// Create any of the 23+ Official NPCs with unique silhouettes
export function createNpcRig(rigType, textures) {
  let g;

  switch (rigType) {
    case 'bartholomew': {
      g = buildHumanoid({ torso: 0x4c1d95, arms: 0x261a38, pants: 0x181524, skin: 0xe7e2d5, eyeColor: 0x120b1c });
      const { head } = g.userData.limbs;
      const brim = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.06, 8), mat(0x16141f));
      brim.position.y = 0.26;
      const top = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.26, 0.42, 8), mat(0x16141f));
      top.position.y = 0.48;
      const band = new THREE.Mesh(new THREE.CylinderGeometry(0.29, 0.29, 0.08, 8), mat(0xa855f7));
      band.position.y = 0.33;
      head.add(brim, top, band);
      break;
    }

    case 'roland': {
      // Sir Roland: silver plate armor, OPEN FACE (no closed helmet!), blonde hair, red cape, greatsword
      g = buildHumanoid({
        torso: 0xb8c4d4, arms: 0x94a3b8, pants: 0x475569, skin: 0xf1c29b,
        torsoMat: mat(0xb8c4d4, { metalness: 0.65, roughness: 0.35 })
      });
      const { head } = g.userData.limbs;
      const hair = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.2, 0.52), mat(0xd4a348));
      hair.position.set(0, 0.22, -0.02);
      head.add(hair);
      const cape = new THREE.Mesh(new THREE.BoxGeometry(0.68, 1.15, 0.08), mat(0x991b1b));
      cape.position.set(0, 0.98, -0.24);
      const sword = new THREE.Mesh(new THREE.BoxGeometry(0.11, 1.35, 0.05), mat(0xe2e8f0, { metalness: 0.8 }));
      sword.position.set(-0.22, 1.15, -0.32);
      sword.rotation.z = 0.38;
      g.add(cape, sword);
      break;
    }

    case 'victor': {
      // Victor-0: Robot with CRT TV head & glowing cyan :) face, grey suit & red tie
      g = buildHumanoid({
        torso: 0x52525b, arms: 0x3f3f46, pants: 0x27272a, customHead: true
      });
      const { head } = g.userData.limbs;
      const tvMaterials = [
        mat(0x3f3f46, { metalness: 0.5 }),
        mat(0x3f3f46, { metalness: 0.5 }),
        mat(0x3f3f46, { metalness: 0.5 }),
        mat(0x3f3f46, { metalness: 0.5 }),
        mat(0xffffff, { map: textures.victorFace, emissive: 0x38bdf8, emissiveIntensity: 0.35 }),
        mat(0x27272a, { metalness: 0.5 })
      ];
      const tv = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.54, 0.52), tvMaterials);
      tv.position.y = 0.06;
      const ant1 = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.38, 6), mat(0x94a3b8));
      ant1.position.set(-0.18, 0.45, 0); ant1.rotation.z = 0.32;
      const ant2 = new THREE.Mesh(new THREE.CylinderGeometry(0.02, 0.02, 0.38, 6), mat(0x94a3b8));
      ant2.position.set(0.18, 0.45, 0); ant2.rotation.z = -0.32;
      head.add(tv, ant1, ant2);
      const tie = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.48, 0.06), mat(0xdc2626));
      tie.position.set(0, 1.18, 0.2);
      g.add(tie);
      break;
    }

    case 'elira': {
      // Elira: blonde winged elf in forest-green explorer tunic with REAL translucent wings!
      g = buildHumanoid({ torso: 0x166534, arms: 0x15803d, pants: 0x3f2e21, skin: 0xf6d5b8, scale: 0.96 });
      const { head } = g.userData.limbs;
      const hair = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.62, 0.24), mat(0xfde047));
      hair.position.set(0, -0.02, -0.2);
      const topHair = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.18, 0.52), mat(0xfde047));
      topHair.position.set(0, 0.22, 0);
      head.add(hair, topHair);

      const wingMat = mat(0x99f6e4, {
        emissive: 0x2dd4bf, emissiveIntensity: 0.45, transparent: true, opacity: 0.72, side: THREE.DoubleSide
      });
      const wingL = new THREE.Mesh(new THREE.PlaneGeometry(0.85, 1.05), wingMat);
      wingL.position.set(-0.48, 1.32, -0.28); wingL.rotation.y = 0.45;
      const wingR = new THREE.Mesh(new THREE.PlaneGeometry(0.85, 1.05), wingMat);
      wingR.position.set(0.48, 1.32, -0.28); wingR.rotation.y = -0.45;
      g.add(wingL, wingR);
      g.userData.wings = [wingL, wingR];
      break;
    }

    case 'moss': {
      // MOSS: Colossal ancient gnarled mossy tree-giant (24+ units tall!)
      g = new THREE.Group();
      const barkMat = mat(0x4a3728, { map: textures.mossBark });
      const leafMat = mat(0x1f6f54, { emissive: 0x0d3d2f, emissiveIntensity: 0.25 });

      // Massive gnarled trunk
      const trunk = new THREE.Mesh(new THREE.CylinderGeometry(2.4, 3.8, 14, 7), barkMat);
      trunk.position.y = 7;
      trunk.castShadow = true;
      g.add(trunk);

      // Spreading roots
      for (let i = 0; i < 5; i++) {
        const a = (i / 5) * Math.PI * 2;
        const root = new THREE.Mesh(new THREE.BoxGeometry(1.4, 1.8, 4.2), barkMat);
        root.position.set(Math.cos(a) * 3.5, 0.8, Math.sin(a) * 3.5);
        root.rotation.y = -a + Math.PI / 2;
        g.add(root);
      }

      // Wise glowing amber eyes on trunk face
      addEyes(g, 9.2, 2.7, 0xfbbf24, 0xf59e0b, 0.55, 1.05);
      const beard = new THREE.Mesh(new THREE.ConeGeometry(2.0, 4.2, 6), leafMat);
      beard.position.set(0, 5.8, 2.4);
      beard.rotation.x = Math.PI;
      g.add(beard);

      // Giant branch arms
      const armL = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 1.0, 7.5, 6), barkMat);
      armL.position.set(-4.6, 10.2, 0.8); armL.rotation.z = 0.85;
      const armR = new THREE.Mesh(new THREE.CylinderGeometry(0.65, 1.0, 7.5, 6), barkMat);
      armR.position.set(4.6, 10.2, 0.8); armR.rotation.z = -0.85;
      g.add(armL, armR);

      // Towering leafy crown
      const crown1 = new THREE.Mesh(new THREE.DodecahedronGeometry(6.2, 0), leafMat);
      crown1.position.set(0, 16.5, 0);
      const crown2 = new THREE.Mesh(new THREE.DodecahedronGeometry(4.4, 0), leafMat);
      crown2.position.set(-3.8, 14.5, 1.5);
      const crown3 = new THREE.Mesh(new THREE.DodecahedronGeometry(4.2, 0), leafMat);
      crown3.position.set(3.8, 14.8, -1.2);
      g.add(crown1, crown2, crown3);
      break;
    }

    case 'grimble': {
      g = buildHumanoid({ torso: 0x78350f, arms: 0x92400e, pants: 0x3b2618, skin: 0x4d7c3f, scale: 0.78 });
      const { head } = g.userData.limbs;
      const earL = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.36, 4), mat(0x4d7c3f));
      earL.position.set(-0.34, 0.05, 0); earL.rotation.z = 1.2;
      const earR = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.36, 4), mat(0x4d7c3f));
      earR.position.set(0.34, 0.05, 0); earR.rotation.z = -1.2;
      head.add(earL, earR);
      const pack = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.62, 0.36), mat(0xa16207));
      pack.position.set(0, 1.18, -0.34);
      g.add(pack);
      break;
    }

    case 'quack': {
      // Professor Quack: Frog CARTOGRAPHER & ARCHAEOLOGIST (NOT a wizard!)
      g = buildHumanoid({ torso: 0x854d0e, arms: 0x713f12, pants: 0x3f3f46, skin: 0x3f8f4e, scale: 0.86, headW: 0.58, headH: 0.42 });
      const { head } = g.userData.limbs;
      // Round spectacles
      const glassMat = mat(0xe0f2fe, { metalness: 0.4, roughness: 0.2 });
      const gL = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.14, 0.06), glassMat); gL.position.set(-0.14, 0.08, 0.26);
      const gR = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.14, 0.06), glassMat); gR.position.set(0.14, 0.08, 0.26);
      head.add(gL, gR);
      // Explorer backpack + rolled map
      const pack = new THREE.Mesh(new THREE.BoxGeometry(0.52, 0.58, 0.28), mat(0x573b24));
      pack.position.set(0, 1.15, -0.3);
      const mapRoll = new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.08, 0.68, 6), mat(0xfef3c7));
      mapRoll.position.set(0, 1.5, -0.32); mapRoll.rotation.z = Math.PI / 2;
      g.add(pack, mapRoll);
      break;
    }

    case 'ziggy':
    case 'bug': {
      // Ziggy (orange) & Bug (purple): small demonic dragon-like creatures with horns & wings
      const mainCol = rigType === 'ziggy' ? 0xea580c : 0x7e22ce;
      g = buildHumanoid({ torso: mainCol, arms: mainCol, pants: 0x1e1b2e, skin: mainCol, scale: 0.66, eyeColor: 0xfef08a, eyeGlow: 0xfacc15 });
      const { head } = g.userData.limbs;
      const hL = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.34, 5), mat(0x1f1726));
      hL.position.set(-0.16, 0.34, 0); hL.rotation.z = 0.25;
      const hR = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.34, 5), mat(0x1f1726));
      hR.position.set(0.16, 0.34, 0); hR.rotation.z = -0.25;
      head.add(hL, hR);
      const wMat = mat(0x2e1065, { side: THREE.DoubleSide });
      const wL = new THREE.Mesh(new THREE.PlaneGeometry(0.65, 0.55), wMat);
      wL.position.set(-0.42, 1.25, -0.24); wL.rotation.y = 0.5;
      const wR = new THREE.Mesh(new THREE.PlaneGeometry(0.65, 0.55), wMat);
      wR.position.set(0.42, 1.25, -0.24); wR.rotation.y = -0.5;
      g.add(wL, wR);
      g.userData.wings = [wL, wR];
      break;
    }

    case 'goblin_king': {
      g = buildHumanoid({ torso: 0x7f1d1d, arms: 0x991b1b, pants: 0x292524, skin: 0x3f6f34, scale: 1.28, torsoW: 0.85 });
      const { head } = g.userData.limbs;
      const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.26, 0.26, 6), mat(0xfacc15, { metalness: 0.7 }));
      crown.position.y = 0.34;
      head.add(crown);
      break;
    }

    case 'jester_king': {
      // Checkered/chessboard outfit (Rule 13!) + twin-tailed jester crown
      const chkMat = mat(0xffffff, { map: textures.jesterChecker });
      g = buildHumanoid({ torsoMat: chkMat, armMat: chkMat, pants: 0x4c1d2e, skin: 0xf4ece1 });
      const { head } = g.userData.limbs;
      const tailL = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.56, 5), chkMat);
      tailL.position.set(-0.26, 0.38, 0); tailL.rotation.z = 0.65;
      const tailR = new THREE.Mesh(new THREE.ConeGeometry(0.14, 0.56, 5), chkMat);
      tailR.position.set(0.26, 0.38, 0); tailR.rotation.z = -0.65;
      const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.24, 0.22, 0.16, 6), mat(0xeab308, { metalness: 0.7 }));
      crown.position.y = 0.28;
      head.add(tailL, tailR, crown);
      break;
    }

    case 'bones': {
      g = buildHumanoid({ torso: 0x991b1b, arms: 0x7f1d1d, pants: 0x1e293b, skin: 0xe5e0d5 });
      const { head } = g.userData.limbs;
      const hat = new THREE.Mesh(new THREE.ConeGeometry(0.45, 0.24, 3), mat(0x1c1917));
      hat.position.y = 0.32;
      head.add(hat);
      break;
    }

    case 'dungar': {
      g = buildHumanoid({ torso: 0x451a03, arms: 0x78350f, pants: 0x292524, skin: 0xe8b796, scale: 0.82, torsoW: 0.82 });
      const { head, rightArm } = g.userData.limbs;
      const beard = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.44, 0.22), mat(0x9a3412));
      beard.position.set(0, -0.22, 0.2);
      head.add(beard);
      const hammer = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.65, 0.18), mat(0x64748b, { metalness: 0.7 }));
      hammer.position.set(0, -0.58, 0.16);
      rightArm.add(hammer);
      break;
    }

    case 'valdis': {
      g = buildHumanoid({ torso: 0x18181b, arms: 0x18181b, pants: 0x09090b, skin: 0xdbe4ee, eyeColor: 0xdc2626, eyeGlow: 0xef4444, scale: 1.08 });
      const cloak = new THREE.Mesh(new THREE.BoxGeometry(0.84, 1.38, 0.1), mat(0x7f1d1d));
      cloak.position.set(0, 1.02, -0.22);
      g.add(cloak);
      break;
    }

    case 'broom': {
      g = buildHumanoid({ torso: 0x573b26, arms: 0x6b462b, pants: 0x292524, skin: 0x6b462b, scale: 1.24, torsoW: 0.84 });
      const { head } = g.userData.limbs;
      const hL = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.46, 5), mat(0xe7e5e4));
      hL.position.set(-0.32, 0.26, 0); hL.rotation.z = 0.7;
      const hR = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.46, 5), mat(0xe7e5e4));
      hR.position.set(0.32, 0.26, 0); hR.rotation.z = -0.7;
      head.add(hL, hR);
      break;
    }

    case 'champ': {
      g = buildHumanoid({ torso: 0xf5f0e1, arms: 0xf5f0e1, pants: 0xd6cbb8, skin: 0xf5f0e1, scale: 0.74 });
      const { head } = g.userData.limbs;
      const cap = new THREE.Mesh(new THREE.ConeGeometry(0.68, 0.48, 8), mat(0xdc2626));
      cap.position.y = 0.34;
      const spot1 = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.16, 0.16), mat(0xffffff));
      spot1.position.set(0.28, 0.32, 0.26);
      const spot2 = new THREE.Mesh(new THREE.BoxGeometry(0.15, 0.15, 0.15), mat(0xffffff));
      spot2.position.set(-0.26, 0.38, 0.2);
      head.add(cap, spot1, spot2);
      break;
    }

    case 'zorb': {
      g = buildHumanoid({ torso: 0x475569, arms: 0x334155, pants: 0x1e293b, skin: 0x94a3b8, scale: 0.92, eyeColor: 0x020617 });
      const tie = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.46, 0.06), mat(0xdc2626));
      tie.position.set(0, 1.18, 0.2);
      g.add(tie);
      break;
    }

    case 'sir_mortis': {
      // Black armored knight on a BLACK HORSE
      g = new THREE.Group();
      const horseMat = mat(0x14131a, { roughness: 0.65 });
      const body = new THREE.Mesh(new THREE.BoxGeometry(0.9, 0.95, 2.0), horseMat);
      body.position.y = 1.25;
      const neck = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.9, 0.45), horseMat);
      neck.position.set(0, 1.9, 0.85); neck.rotation.x = 0.35;
      const hHead = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.38, 0.72), horseMat);
      hHead.position.set(0, 2.25, 1.18);
      addEyes(g, 2.28, 1.52, 0xef4444, 0xdc2626, 0.07, 0.12);
      for (const [lx, lz] of [[-0.3, 0.72], [0.3, 0.72], [-0.3, -0.72], [0.3, -0.72]]) {
        const leg = new THREE.Mesh(new THREE.BoxGeometry(0.22, 1.0, 0.22), horseMat);
        leg.position.set(lx, 0.5, lz);
        g.add(leg);
      }
      g.add(body, neck, hHead);
      const rider = buildHumanoid({ torso: 0x18181f, arms: 0x18181f, pants: 0x0f0f14, skin: 0x18181f, eyeColor: 0x60a5fa, eyeGlow: 0x3b82f6 });
      rider.position.set(0, 1.45, -0.1);
      g.add(rider);
      break;
    }

    case 'smiler': {
      g = buildHumanoid({ torso: 0xea580c, arms: 0xc2410c, pants: 0x431407, skin: 0xfef3c7, eyeColor: 0x111111 });
      const { head } = g.userData.limbs;
      const grin = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.09, 0.06), mat(0x991b1b, { emissive: 0xdc2626, emissiveIntensity: 0.5 }));
      grin.position.set(0, -0.1, 0.25);
      head.add(grin);
      break;
    }

    case 'wise_wizard': {
      g = buildHumanoid({ torso: 0x312e81, arms: 0x1e1b4b, pants: 0x1e1b4b, skin: 0xe8c4a4 });
      const { head, rightArm } = g.userData.limbs;
      const beard = new THREE.Mesh(new THREE.ConeGeometry(0.26, 0.78, 6), mat(0xe2e8f0));
      beard.position.set(0, -0.36, 0.2); beard.rotation.x = Math.PI;
      const hat = new THREE.Mesh(new THREE.ConeGeometry(0.46, 0.82, 7), mat(0x312e81));
      hat.position.y = 0.58;
      head.add(beard, hat);
      const staff = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 2.2, 6), mat(0x78350f));
      staff.position.set(0, -0.2, 0.24);
      const orb = new THREE.Mesh(new THREE.OctahedronGeometry(0.16), mat(0x38bdf8, { emissive: 0x0284c7, emissiveIntensity: 1.5 }));
      orb.position.set(0, 0.95, 0.24);
      rightArm.add(staff, orb);
      break;
    }

    case 'king': {
      g = buildHumanoid({ torso: 0x1d4ed8, arms: 0x1e40af, pants: 0x1e293b, skin: 0xf1c29b, scale: 1.06 });
      const { head } = g.userData.limbs;
      const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.24, 0.22, 6), mat(0xfacc15, { metalness: 0.75 }));
      crown.position.y = 0.34;
      head.add(crown);
      break;
    }

    case 'sleepless_king': {
      g = buildHumanoid({
        torso: 0x1e1036, arms: 0x160b29, pants: 0x0d061a, skin: 0x140a24,
        eyeColor: 0xe879f9, eyeGlow: 0xc026d3, scale: 1.65
      });
      const { head } = g.userData.limbs;
      const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.34, 0.26, 0.36, 7), mat(0x7e22ce, { emissive: 0x6b21a8, emissiveIntensity: 0.7 }));
      crown.position.y = 0.38;
      head.add(crown);
      break;
    }

    case 'architect': {
      g = buildHumanoid({
        torso: 0x1a0b2e, arms: 0x2a124a, pants: 0x10071f, skin: 0xe8d5a8,
        eyeColor: 0xf0abfc, eyeGlow: 0xd946ef, scale: 1.48
      });
      const { head } = g.userData.limbs;
      // Spiked golden-violet crown/mask
      const crown = new THREE.Mesh(new THREE.CylinderGeometry(0.36, 0.24, 0.42, 6), mat(0xd4a348, { metalness: 0.85, emissive: 0x7e22ce, emissiveIntensity: 0.4 }));
      crown.position.y = 0.4;
      head.add(crown);
      // Floating Veil ring behind Architect
      const ring = new THREE.Mesh(
        new THREE.TorusGeometry(0.95, 0.06, 6, 18),
        mat(0xc084fc, { emissive: 0xa855f7, emissiveIntensity: 1.6 })
      );
      ring.position.set(0, 1.45, -0.45);
      g.add(ring);
      g.userData.auraRing = ring;
      break;
    }

    default:
      g = buildHumanoid({ torso: 0x475569, skin: 0xf1c29b });
  }

  return g;
}

// ASTRA — Colossal soaring 3D Purple Winged Dragon (NOT a human, NOT Kai's companion!)
export function createAstraDragon() {
  const dragon = new THREE.Group();
  const scaleMat = mat(0x4c1d95, { roughness: 0.55, metalness: 0.25, emissive: 0x2e1065, emissiveIntensity: 0.2 });
  const bellyMat = mat(0xa78bfa, { roughness: 0.7 });
  const wingMat = mat(0x6d28d9, { side: THREE.DoubleSide, transparent: true, opacity: 0.88 });

  const body = new THREE.Mesh(new THREE.BoxGeometry(2.6, 2.2, 7.2), scaleMat);
  const belly = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.5, 6.4), bellyMat);
  belly.position.y = -1.0;
  const neck = new THREE.Mesh(new THREE.BoxGeometry(1.3, 1.3, 4.2), scaleMat);
  neck.position.set(0, 0.9, 4.8); neck.rotation.x = -0.25;
  const head = new THREE.Mesh(new THREE.BoxGeometry(1.7, 1.3, 2.8), scaleMat);
  head.position.set(0, 1.5, 7.2);
  addEyes(dragon, 1.7, 8.65, 0xfef08a, 0xf59e0b, 0.28, 0.45);

  const tail = new THREE.Mesh(new THREE.ConeGeometry(1.1, 8.5, 5), scaleMat);
  tail.position.set(0, 0, -7.5); tail.rotation.x = -Math.PI / 2;

  const wingL = new THREE.Group();
  wingL.position.set(-1.3, 0.6, 0.5);
  const wMeshL = new THREE.Mesh(new THREE.PlaneGeometry(11, 5.5), wingMat);
  wMeshL.position.x = -5.5; wMeshL.rotation.x = -Math.PI / 2;
  wingL.add(wMeshL);

  const wingR = new THREE.Group();
  wingR.position.set(1.3, 0.6, 0.5);
  const wMeshR = new THREE.Mesh(new THREE.PlaneGeometry(11, 5.5), wingMat);
  wMeshR.position.x = 5.5; wMeshR.rotation.x = -Math.PI / 2;
  wingR.add(wMeshR);

  dragon.add(body, belly, neck, head, tail, wingL, wingR);
  dragon.userData.wings = [wingL, wingR];
  return dragon;
}

// Enemy rigs with floating 3D HP bar
export function createEnemyRig(type) {
  let g;
  if (type === 'goblin') {
    g = buildHumanoid({ torso: 0x573b24, arms: 0x3f6f34, pants: 0x292524, skin: 0x4d7c3f, scale: 0.85, eyeColor: 0xfef08a, eyeGlow: 0xeab308 });
  } else if (type === 'veil_knight') {
    g = buildHumanoid({ torso: 0x2e1065, arms: 0x1e1b4b, pants: 0x0f0720, skin: 0x1e1b4b, scale: 1.18, eyeColor: 0xe879f9, eyeGlow: 0xd946ef });
    const sword = new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.3, 0.06), mat(0xc084fc, { emissive: 0x9333ea, emissiveIntensity: 1.1 }));
    sword.position.set(0, -0.6, 0.25); sword.rotation.x = Math.PI * 0.4;
    g.userData.limbs.rightArm.add(sword);
  } else {
    g = buildHumanoid({ torso: 0x3b0764, arms: 0x2e1065, pants: 0x140624, skin: 0x1c0b33, scale: 1.0, eyeColor: 0xc084fc, eyeGlow: 0xa855f7 });
  }

  // Floating HP bar
  const barBg = new THREE.Mesh(new THREE.PlaneGeometry(1.3, 0.16), new THREE.MeshBasicMaterial({ color: 0x111118, side: THREE.DoubleSide }));
  barBg.position.y = 2.45;
  const barFill = new THREE.Mesh(new THREE.PlaneGeometry(1.24, 0.11), new THREE.MeshBasicMaterial({ color: 0xef4444, side: THREE.DoubleSide }));
  barFill.position.set(0, 2.45, 0.01);
  g.add(barBg, barFill);
  g.userData.hpBarFill = barFill;
  g.userData.hpBarBg = barBg;
  return g;
}

// Animate humanoid walk / idle / wings
export function animateRig(rig, time, isMoving, attackPhase = 0) {
  const limbs = rig.userData.limbs;
  if (limbs) {
    const walkAmp = isMoving ? 0.65 : 0.04;
    const freq = isMoving ? 9.5 : 2.0;
    const swing = Math.sin(time * freq) * walkAmp;
    limbs.leftLeg.rotation.x = swing;
    limbs.rightLeg.rotation.x = -swing;
    limbs.leftArm.rotation.x = -swing * 0.7;
    if (attackPhase > 0) {
      limbs.rightArm.rotation.x = -Math.sin(attackPhase * Math.PI) * 2.1;
      limbs.rightArm.rotation.z = -Math.sin(attackPhase * Math.PI) * 0.6;
    } else {
      limbs.rightArm.rotation.x = swing * 0.7;
      limbs.rightArm.rotation.z = 0;
    }
  }
  if (rig.userData.wings) {
    const flap = Math.sin(time * 5.2) * 0.32;
    rig.userData.wings[0].rotation.y = 0.45 + flap;
    rig.userData.wings[1].rotation.y = -0.45 - flap;
  }
  if (rig.userData.auraRing) {
    rig.userData.auraRing.rotation.z = time * 1.1;
  }
}
