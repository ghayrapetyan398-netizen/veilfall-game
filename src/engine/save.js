// localStorage Save / Load System for VEILFALL
const SAVE_KEY = 'veilfall_ps2_save_v1';

export function createDefaultState() {
  return {
    player: {
      x: 0, z: 18, yaw: Math.PI,
      hp: 100, maxHp: 100,
      stam: 100, maxStam: 100,
      mana: 100, maxMana: 100,
      level: 1, xp: 0, nextXp: 100,
      gold: 50, potions: 3, shards: 0,
      weaponId: 'wanderer',
      ownedWeapons: ['wanderer'],
      keyItems: [],
      loreNotes: ['Ты очнулся в незнакомом лесу у The Odd Inn.']
    },
    storyStep: 0,
    completedSideQuests: [],
    interactedProps: [],
    talkedNpcs: [],
    unlockedWaystones: ['odd_inn'],
    astervaleDestroyed: false,
    bossDefeated: false,
    settings: {
      crt: false,
      resScale: 1.0,
      muted: false,
      firstPerson: false,
      showMobile: 'ontouchstart' in window || navigator.maxTouchPoints > 0
    }
  };
}

export function hasSave() {
  try {
    return !!localStorage.getItem(SAVE_KEY);
  } catch {
    return false;
  }
}

export function saveGame(state) {
  try {
    const payload = {
      ...state,
      savedAt: Date.now()
    };
    localStorage.setItem(SAVE_KEY, JSON.stringify(payload));
    return true;
  } catch {
    return false;
  }
}

export function loadGame() {
  try {
    const raw = localStorage.getItem(SAVE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    const def = createDefaultState();
    return {
      ...def,
      ...parsed,
      player: { ...def.player, ...(parsed.player || {}) },
      settings: { ...def.settings, ...(parsed.settings || {}) }
    };
  } catch {
    return null;
  }
}

export function clearSave() {
  try {
    localStorage.removeItem(SAVE_KEY);
  } catch {}
}
