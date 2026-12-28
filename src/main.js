import * as THREE from 'three';
import './style.css';
import {
  REGIONS, WEAPONS, STORY_STEPS, SIDE_QUESTS,
  getTerrainHeight, getRegionAt
} from './data/worldData.js';
import { createTextureLibrary } from './engine/textures.js';
import { createKaiRig, animateRig } from './engine/characters.js';
import { buildWorld } from './engine/worldBuilder.js';
import { CombatSystem } from './engine/combat.js';
import { ControlSystem } from './engine/controls.js';
import { UIManager } from './engine/ui.js';
import { sound } from './engine/audio.js';
import { createDefaultState, hasSave, saveGame, loadGame } from './engine/save.js';

// === THREE.JS RENDERER & SCENE ===
const canvas = document.getElementById('game-canvas');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: false, powerPreference: 'high-performance' });
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5));
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.08;

const scene = new THREE.Scene();
scene.background = new THREE.Color(REGIONS[0].sky);
scene.fog = new THREE.FogExp2(REGIONS[0].fog, REGIONS[0].fogDensity);

const camera = new THREE.PerspectiveCamera(64, window.innerWidth / window.innerHeight, 0.15, 360);

const ambientLight = new THREE.HemisphereLight(0xbbaad9, 0x262030, 1.15);
scene.add(ambientLight);
const sunLight = new THREE.DirectionalLight(0xffc98a, 1.3);
sunLight.position.set(60, 110, 40);
scene.add(sunLight);

const textures = createTextureLibrary();
const world = buildWorld(scene, textures);
const kai = createKaiRig();
scene.add(kai);

// === GAME STATE ===
let state = createDefaultState();
let inGame = false;
let velY = 0;
let onGround = true;
let currentRegion = REGIONS[0];
let activeInteract = null;
let autoSaveTimer = 0;

function applyWeaponVisual() {
  const w = WEAPONS.find(x => x.id === state.player.weaponId) || WEAPONS[0];
  if (kai.userData.swordMat) {
    kai.userData.swordMat.color.setHex(w.color);
    kai.userData.swordMat.emissive.setHex(w.glow);
    kai.userData.swordMat.emissiveIntensity = w.id === 'wanderer' ? 0.15 : 0.95;
  }
}

function applySettings() {
  const s = state.settings;
  document.getElementById('crt-overlay').classList.toggle('hidden', !s.crt);
  document.getElementById('mobile-controls').classList.toggle('hidden', !s.showMobile);
  document.getElementById('crosshair').classList.toggle('hidden', !s.firstPerson);
  sound.setMuted(s.muted);
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 1.5) * s.resScale);
  saveGame(state);
}

function updateWorldQuestState() {
  // Show Astervale Chapter 5 Destruction if triggered
  if (world.animated.destructionGroup) {
    world.animated.destructionGroup.visible = !!state.astervaleDestroyed;
  }
  // Hide already-collected prop beacons
  for (const [id, mesh] of world.animated.propBeacons.entries()) {
    mesh.visible = !state.interactedProps.includes(id);
  }
}

// === UI & COMBAT & CONTROLS ===
const ui = new UIManager(state, {
  onStartNew: () => {
    state = createDefaultState();
    ui.state = state;
    combat.state = state;
    startGameSession();
    ui.toast('✨ Глава 1: Незнакомец из ниоткуда. Поговори с Бартоломью!');
  },
  onContinue: () => {
    const loaded = loadGame();
    if (loaded) {
      state = loaded;
      ui.state = state;
      combat.state = state;
    }
    startGameSession();
    ui.toast('📂 Сохранение загружено!');
  },
  onOverlayChange: (isOpen) => {
    controls.enabled = inGame && !isOpen;
  },
  onEquipWeapon: (weaponId) => {
    state.player.weaponId = weaponId;
    applyWeaponVisual();
    ui.updateHud(currentRegion);
    saveGame(state);
  },
  onFastTravel: (region) => {
    state.player.x = region.waystone.x;
    state.player.z = region.waystone.z + 3.5;
    velY = 0;
    ui.toast(`🔷 Перемещение: ${region.name}`);
    saveGame(state);
  },
  onToggleCamera: () => {
    state.settings.firstPerson = !state.settings.firstPerson;
    applySettings();
    ui.toast(state.settings.firstPerson ? '👁️ Вид от 1-го лица' : '👁️ Вид от 3-го лица');
  },
  onApplySettings: () => applySettings()
});

const combat = new CombatSystem(scene, state, {
  toast: (m) => ui.toast(m),
  updateHud: () => ui.updateHud(currentRegion),
  updateBossBar: (b) => ui.updateBossBar(b),
  flashDamage: () => ui.flashDamage(),
  flashVeil: () => ui.flashVeil(),
  onBossDefeated: () => {
    advanceStoryStep();
    saveGame(state);
    ui.playCanonEnding();
  },
  onPlayerDeath: () => {
    const p = state.player;
    p.hp = p.maxHp;
    p.mana = p.maxMana;
    p.x = currentRegion.waystone.x;
    p.z = currentRegion.waystone.z + 3;
    ui.toast('💫 Кай очнулся у ближайшего Путевого камня.');
    ui.updateHud(currentRegion);
  }
});

const controls = new ControlSystem(canvas, {
  interact: () => handleInteract(),
  attack: () => combat.tryAttack(kai, controls.yaw + Math.PI),
  jump: () => {
    if (onGround) { velY = 9.2; onGround = false; }
  },
  dodge: () => {
    const mv = controls.getMoveInput();
    combat.tryDodge(mv.x, mv.z, controls.yaw + Math.PI);
  },
  setBlock: (v) => { combat.blocking = v; },
  veilPulse: () => combat.tryVeilPulse(),
  potion: () => combat.tryPotion(),
  toggleCamera: () => {
    state.settings.firstPerson = !state.settings.firstPerson;
    applySettings();
  },
  openQuests: () => ui.openQuests(),
  openInventory: () => ui.openInventory(),
  openMap: () => ui.openWaystones(),
  openPause: () => ui.openPause()
});

function startGameSession() {
  inGame = true;
  controls.yaw = state.player.yaw ?? Math.PI;
  controls.enabled = true;
  ui.showTitle(false);
  applyWeaponVisual();
  applySettings();
  updateWorldQuestState();
  ui.updateHud(getRegionAt(state.player.x, state.player.z));
  saveGame(state);
}

function advanceStoryStep() {
  const step = STORY_STEPS[state.storyStep];
  if (!step) return;
  state.player.gold += step.rewardGold;
  combat.gainXp(step.rewardXp);
  state.player.loreNotes.push(`Глава ${step.chapter}: ${step.title} — выполнено.`);

  if (step.triggersDestruction && !state.astervaleDestroyed) {
    state.astervaleDestroyed = true;
    updateWorldQuestState();
    sound.bossRoar();
    ui.flashVeil();
    ui.toast('🔥 НЕБО НАД АСТЕРВЕЙЛОМ РАСКОЛОЛОСЬ! НАЧАЛОСЬ НАПАДЕНИЕ АРХИТЕКТОРА!');
  }

  state.storyStep++;
  sound.questDone();
  const next = STORY_STEPS[state.storyStep];
  if (next) {
    ui.toast(`⭐ Новая цель: ${next.title}`);
  }
  ui.updateHud(currentRegion);
  saveGame(state);
}

function completeSideQuest(sq) {
  if (state.completedSideQuests.includes(sq.id)) return;
  state.completedSideQuests.push(sq.id);
  state.player.gold += sq.gold;
  if (sq.shard) state.player.shards += sq.shard;
  combat.gainXp(sq.xp);
  sound.questDone();
  ui.toast(`✅ Побочное задание «${sq.name}» выполнено! +${sq.gold}🪙${sq.shard ? ', +1💎' : ''}`);
  ui.updateHud(currentRegion);
  saveGame(state);
}

function handleInteract() {
  if (!activeInteract) return;
  const item = activeInteract;

  if (item.type === 'npc') {
    const npc = item.obj.data;
    if (!state.talkedNpcs.includes(npc.id)) state.talkedNpcs.push(npc.id);

    // Check side quest tied to NPC
    for (const sq of SIDE_QUESTS) {
      if (sq.npcId === npc.id && !state.completedSideQuests.includes(sq.id)) {
        completeSideQuest(sq);
      }
    }

    const extraChoices = [];
    const curStep = STORY_STEPS[state.storyStep];
    if (curStep && curStep.npcId === npc.id) {
      if (curStep.startsBoss) {
        extraChoices.push({
          label: '⚔️ [СЮЖЕТ] Бросить вызов Архитектору!',
          action: () => {
            ui.closeDialogue();
            advanceStoryStep();
            combat.startArchitectBoss(item.obj);
          }
        });
      } else {
        extraChoices.push({
          label: `⭐ [СЮЖЕТ] ${curStep.title}`,
          action: () => {
            ui.closeDialogue();
            advanceStoryStep();
          }
        });
      }
    }
    ui.openDialogue(npc, extraChoices);
  } else if (item.type === 'prop') {
    const prop = item.obj.data;
    if (!state.interactedProps.includes(prop.id)) {
      state.interactedProps.push(prop.id);
      state.player.keyItems.push(prop.label.replace(/^[^ ]+ /, ''));
      updateWorldQuestState();
    }
    ui.toast(`🔎 ${prop.desc}`);

    const curStep = STORY_STEPS[state.storyStep];
    if (curStep && curStep.propId === prop.id) {
      advanceStoryStep();
    }
    for (const sq of SIDE_QUESTS) {
      if (sq.propId === prop.id && !state.completedSideQuests.includes(sq.id)) {
        completeSideQuest(sq);
      }
    }
    saveGame(state);
  } else if (item.type === 'waystone') {
    const ws = item.obj;
    if (!state.unlockedWaystones.includes(ws.regionId)) {
      state.unlockedWaystones.push(ws.regionId);
      sound.questDone();
      ui.toast(`🔷 Путевой камень «${ws.name}» активирован!`);
      saveGame(state);
    }
    ui.openWaystones();
  }
}

// === MAIN GAME LOOP ===
ui.setHasSave(hasSave());
const clock = new THREE.Clock();
const targetSky = new THREE.Color();
const targetFog = new THREE.Color();

function animate() {
  requestAnimationFrame(animate);
  const dt = Math.min(0.05, clock.getDelta());
  const elapsed = clock.elapsedTime;

  // Animate world landmarks
  if (world.animated.ferrisWheel) world.animated.ferrisWheel.rotation.z += dt * 0.25;
  if (world.animated.templeRings.length === 2) {
    world.animated.templeRings[0].rotation.y += dt * 0.35;
    world.animated.templeRings[0].rotation.x += dt * 0.15;
    world.animated.templeRings[1].rotation.y -= dt * 0.52;
    world.animated.templeRings[1].rotation.z += dt * 0.22;
  }
  if (world.animated.astra) {
    const a = elapsed * 0.35;
    world.animated.astra.position.set(Math.cos(a) * 46, 36 + Math.sin(elapsed * 1.4) * 3.5, -320 + Math.sin(a) * 36);
    world.animated.astra.rotation.y = -a;
    const flap = Math.sin(elapsed * 4.2) * 0.45;
    world.animated.astra.userData.wings[0].rotation.z = flap;
    world.animated.astra.userData.wings[1].rotation.z = -flap;
  }
  for (const c of world.animated.waystoneCrystals) {
    c.rotation.y += dt * 1.4;
    c.position.y = 4.1 + Math.sin(elapsed * 2.5) * 0.25;
  }
  for (const n of world.npcObjects) {
    if (n.marker) n.marker.rotation.y += dt * 2.0;
    if (n.data.rig !== 'moss' && n.data.rig !== 'sir_mortis' && (!combat.boss || combat.boss.npcObj !== n)) {
      animateRig(n.mesh, elapsed, false);
    }
  }
  if (world.animated.particles) {
    world.animated.particles.position.y = Math.sin(elapsed * 0.6) * 1.2;
  }

  if (!inGame) {
    // Cinematic slow orbit on title screen
    const a = elapsed * 0.15;
    camera.position.set(Math.sin(a) * 28, 13, Math.cos(a) * 28);
    camera.lookAt(0, 4, -14);
    renderer.render(scene, camera);
    return;
  }

  // Player movement
  const p = state.player;
  let isMoving = false;
  if (controls.enabled) {
    const mv = controls.getMoveInput();
    const speed = combat.dodgeTimer > 0 ? 18.5 : (combat.blocking ? 4.2 : 10.2);
    const vx = combat.dodgeTimer > 0 ? combat.dodgeDir.x * speed : mv.x * speed;
    const vz = combat.dodgeTimer > 0 ? combat.dodgeDir.z * speed : mv.z * speed;

    if (Math.hypot(vx, vz) > 0.15) {
      isMoving = true;
      p.x = Math.max(-215, Math.min(215, p.x + vx * dt));
      p.z = Math.max(-495, Math.min(55, p.z + vz * dt));
      if (!state.settings.firstPerson) {
        kai.rotation.y = Math.atan2(vx, vz);
      }
    }
  }
  if (state.settings.firstPerson) {
    kai.rotation.y = controls.yaw + Math.PI;
  }

  // Gravity & Terrain Height
  const groundY = getTerrainHeight(p.x, p.z);
  velY -= 24 * dt;
  let py = kai.position.y + velY * dt;
  if (py <= groundY) {
    py = groundY;
    velY = 0;
    onGround = true;
  }
  kai.position.set(p.x, py, p.z);
  p.yaw = controls.yaw;
  kai.visible = !state.settings.firstPerson;
  animateRig(kai, elapsed, isMoving, combat.attackAnim);

  // Camera follow (3rd person OR 1st person)
  const shakeX = combat.shakeTimer > 0 ? (Math.random() - 0.5) * 0.45 : 0;
  const shakeY = combat.shakeTimer > 0 ? (Math.random() - 0.5) * 0.45 : 0;
  if (state.settings.firstPerson) {
    camera.position.set(p.x + shakeX, py + 1.72 + shakeY, p.z);
    const lookX = p.x - Math.sin(controls.yaw) * 10;
    const lookZ = p.z - Math.cos(controls.yaw) * 10;
    camera.lookAt(lookX, py + 1.72 - Math.sin(controls.pitch) * 6, lookZ);
  } else {
    const camDist = 7.4;
    const cx = p.x + Math.sin(controls.yaw) * camDist * Math.cos(controls.pitch);
    const cz = p.z + Math.cos(controls.yaw) * camDist * Math.cos(controls.pitch);
    const cy = Math.max(getTerrainHeight(cx, cz) + 1.1, py + 2.4 + Math.sin(controls.pitch) * camDist);
    camera.position.set(cx + shakeX, cy + shakeY, cz);
    camera.lookAt(p.x, py + 1.55, p.z);
  }

  // Region atmosphere transition & Waystone auto-unlock
  const reg = getRegionAt(p.x, p.z);
  if (reg.id !== currentRegion.id) {
    currentRegion = reg;
    sound.setRegion(reg.id);
    if (!state.unlockedWaystones.includes(reg.id)) {
      state.unlockedWaystones.push(reg.id);
      ui.toast(`🧭 Открыт регион: ${reg.name}`);
      saveGame(state);
    }
  }
  const isDestroyedAst = reg.id === 'astervale' && state.astervaleDestroyed;
  targetSky.setHex(isDestroyedAst ? 0x3d102b : reg.sky);
  targetFog.setHex(isDestroyedAst ? 0x4d1433 : reg.fog);
  scene.background.lerp(targetSky, dt * 1.8);
  scene.fog.color.lerp(targetFog, dt * 1.8);
  scene.fog.density += (reg.fogDensity - scene.fog.density) * dt * 1.8;
  sunLight.color.setHex(isDestroyedAst ? 0xff758f : reg.sunColor);

  // Combat & AI update
  combat.update(dt, elapsed, camera);

  // Proximity Interaction Check
  activeInteract = null;
  let bestD = 5.6;
  for (const n of world.npcObjects) {
    if (combat.boss && combat.boss.active && combat.boss.npcObj === n) continue;
    const d = Math.hypot(p.x - n.data.x, p.z - n.data.z);
    const range = n.data.rig === 'moss' ? 9.5 : 5.2;
    if (d < range && d < bestD) {
      bestD = d;
      activeInteract = { type: 'npc', obj: n, label: `Поговорить: ${n.data.name}` };
    }
  }
  for (const pr of world.propObjects) {
    if (!pr.mesh.visible) continue;
    const d = Math.hypot(p.x - pr.data.x, p.z - pr.data.z);
    if (d < 4.5 && d < bestD) {
      bestD = d;
      activeInteract = { type: 'prop', obj: pr, label: pr.data.label };
    }
  }
  for (const ws of world.waystoneObjs) {
    const d = Math.hypot(p.x - ws.x, p.z - ws.z);
    if (d < 4.6 && d < bestD) {
      bestD = d;
      activeInteract = { type: 'waystone', obj: ws, label: `Путевой камень: ${ws.name}` };
    }
  }
  ui.setInteractPrompt(controls.enabled && activeInteract ? activeInteract.label : null);

  // HUD & Minimap
  ui.updateHud(currentRegion);
  ui.drawMinimap(p.x, p.z, controls.yaw, world.npcObjects, combat.enemies);

  // Auto-save every 25 seconds
  autoSaveTimer += dt;
  if (autoSaveTimer > 25) {
    autoSaveTimer = 0;
    saveGame(state);
  }

  renderer.render(scene, camera);
}

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

animate();
