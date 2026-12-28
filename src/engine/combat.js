import * as THREE from 'three';
import { ENEMY_SPAWNS, WEAPONS, getTerrainHeight } from '../data/worldData.js';
import { createEnemyRig, animateRig } from './characters.js';
import { sound } from './audio.js';

export class CombatSystem {
  constructor(scene, state, callbacks) {
    this.scene = scene;
    this.state = state;
    this.cb = callbacks; // { toast, updateHud, onBossDefeated, onPlayerDeath, flashDamage, flashVeil }
    this.enemies = [];
    this.shockwaves = [];
    this.riftTelegraphs = [];

    this.combo = 0;
    this.comboResetTimer = 0;
    this.attackCooldown = 0;
    this.attackAnim = 0;
    this.dodgeTimer = 0;
    this.dodgeDir = new THREE.Vector3();
    this.blocking = false;
    this.invulnTimer = 0;
    this.shakeTimer = 0;

    // Architect Boss state
    this.boss = null;
    this.spawnEnemies();
  }

  spawnEnemies() {
    for (const def of ENEMY_SPAWNS) {
      const mesh = createEnemyRig(def.type);
      mesh.position.set(def.x, getTerrainHeight(def.x, def.z), def.z);
      this.scene.add(mesh);
      this.enemies.push({
        def,
        mesh,
        hp: def.hp,
        maxHp: def.hp,
        alive: true,
        respawnTimer: 0,
        atkCd: 0,
        hitFlash: 0
      });
    }
  }

  getCurrentWeapon() {
    return WEAPONS.find(w => w.id === this.state.player.weaponId) || WEAPONS[0];
  }

  startArchitectBoss(architectNpcObj) {
    if (this.boss && this.boss.active) return;
    sound.bossRoar();
    this.boss = {
      active: true,
      npcObj: architectNpcObj,
      mesh: architectNpcObj.mesh,
      hp: 420,
      maxHp: 420,
      phase: 1,
      atkCd: 1.8,
      riftCd: 3.0
    };
    this.cb.toast('⚔️ БИТВА С АРХИТЕКТОРОМ НАЧАЛАСЬ!');
    this.cb.updateBossBar(this.boss);
  }

  tryAttack(kaiMesh, playerYaw) {
    if (this.attackCooldown > 0) return false;
    const p = this.state.player;
    if (p.stam < 12) return false;
    p.stam = Math.max(0, p.stam - 12);

    this.combo = this.comboResetTimer > 0 ? (this.combo % 3) + 1 : 1;
    this.comboResetTimer = 1.1;
    this.attackCooldown = 0.34;
    this.attackAnim = 1.0;
    sound.swordSlash(this.combo);

    const w = this.getCurrentWeapon();
    const dmg = Math.round(w.dmg * (1 + (this.combo - 1) * 0.25) + (p.level - 1) * 3);
    const px = p.x, pz = p.z;
    const fwdX = Math.sin(playerYaw), fwdZ = Math.cos(playerYaw);

    let hitAny = false;
    for (const e of this.enemies) {
      if (!e.alive) continue;
      const dx = e.mesh.position.x - px;
      const dz = e.mesh.position.z - pz;
      const dist = Math.hypot(dx, dz);
      if (dist < 4.2) {
        const dot = (dx * fwdX + dz * fwdZ) / (dist || 1);
        if (dot > -0.15 || dist < 2.1) {
          this.damageEnemy(e, dmg, dx, dz);
          hitAny = true;
        }
      }
    }

    if (this.boss && this.boss.active) {
      const dx = this.boss.mesh.position.x - px;
      const dz = this.boss.mesh.position.z - pz;
      const dist = Math.hypot(dx, dz);
      if (dist < 5.2) {
        this.damageBoss(dmg);
        hitAny = true;
      }
    }

    if (hitAny) sound.hitEnemy();
    this.cb.updateHud();
    return true;
  }

  tryDodge(moveX, moveZ, yaw) {
    if (this.dodgeTimer > 0) return false;
    const p = this.state.player;
    if (p.stam < 22) return false;
    p.stam = Math.max(0, p.stam - 22);
    this.dodgeTimer = 0.28;
    this.invulnTimer = 0.42;
    if (Math.hypot(moveX, moveZ) > 0.1) {
      this.dodgeDir.set(moveX, 0, moveZ).normalize();
    } else {
      this.dodgeDir.set(Math.sin(yaw), 0, Math.cos(yaw)).normalize();
    }
    sound.dodge();
    this.cb.updateHud();
    return true;
  }

  tryVeilPulse() {
    const p = this.state.player;
    if (p.mana < 35) {
      this.cb.toast('Недостаточно маны для Импульса Завесы!');
      return false;
    }
    p.mana -= 35;
    sound.veilPulse();
    this.cb.flashVeil();

    // Expanding purple 3D shockwave ring
    const ring = new THREE.Mesh(
      new THREE.RingGeometry(0.6, 1.3, 24),
      new THREE.MeshBasicMaterial({ color: 0xc084fc, side: THREE.DoubleSide, transparent: true, opacity: 0.9 })
    );
    ring.rotation.x = -Math.PI / 2;
    ring.position.set(p.x, getTerrainHeight(p.x, p.z) + 0.45, p.z);
    this.scene.add(ring);
    this.shockwaves.push({ mesh: ring, t: 0 });

    const dmg = Math.round(this.getCurrentWeapon().dmg * 1.9 + p.level * 5);
    for (const e of this.enemies) {
      if (!e.alive) continue;
      const dx = e.mesh.position.x - p.x;
      const dz = e.mesh.position.z - p.z;
      if (Math.hypot(dx, dz) < 10.5) {
        this.damageEnemy(e, dmg, dx, dz);
      }
    }
    if (this.boss && this.boss.active) {
      const dist = Math.hypot(this.boss.mesh.position.x - p.x, this.boss.mesh.position.z - p.z);
      if (dist < 11.5) this.damageBoss(dmg);
    }
    this.cb.updateHud();
    return true;
  }

  tryPotion() {
    const p = this.state.player;
    if (p.potions <= 0) {
      this.cb.toast('Нет зелий! Купи их у Гримбла.');
      return false;
    }
    if (p.hp >= p.maxHp) return false;
    p.potions--;
    p.hp = Math.min(p.maxHp, p.hp + 60);
    sound.potion();
    this.cb.toast('🧪 +60 HP восстановлено');
    this.cb.updateHud();
    return true;
  }

  damageEnemy(e, dmg, dx, dz) {
    e.hp = Math.max(0, e.hp - dmg);
    e.hitFlash = 0.2;
    const d = Math.hypot(dx, dz) || 1;
    e.mesh.position.x += (dx / d) * 0.9;
    e.mesh.position.z += (dz / d) * 0.9;

    const ratio = e.hp / e.maxHp;
    e.mesh.userData.hpBarFill.scale.x = Math.max(0.001, ratio);

    if (e.hp <= 0) {
      e.alive = false;
      e.mesh.visible = false;
      e.respawnTimer = 26;
      const p = this.state.player;
      p.gold += e.def.gold;
      this.gainXp(e.def.xp);
      this.cb.toast(`⚔️ ${e.def.name} повержен! +${e.def.xp} XP, +${e.def.gold} золота`);
    }
  }

  damageBoss(dmg) {
    if (!this.boss || !this.boss.active) return;
    this.boss.hp = Math.max(0, this.boss.hp - dmg);
    const pct = this.boss.hp / this.boss.maxHp;
    const newPhase = pct <= 0.34 ? 3 : pct <= 0.67 ? 2 : 1;
    if (newPhase !== this.boss.phase) {
      this.boss.phase = newPhase;
      sound.bossRoar();
      this.shakeTimer = 0.8;
      this.cb.toast(`⚡ АРХИТЕКТОР ПЕРЕХОДИТ В ФАЗУ ${newPhase === 2 ? 'II' : 'III'}! ХРАМ РУШИТСЯ!`);
    }
    this.cb.updateBossBar(this.boss);

    if (this.boss.hp <= 0) {
      this.boss.active = false;
      this.state.bossDefeated = true;
      this.cb.updateBossBar(null);
      this.cb.onBossDefeated();
    }
  }

  gainXp(amount) {
    const p = this.state.player;
    p.xp += amount;
    while (p.xp >= p.nextXp) {
      p.xp -= p.nextXp;
      p.level++;
      p.nextXp = Math.round(p.nextXp * 1.35);
      p.maxHp += 15;
      p.hp = p.maxHp;
      p.maxMana += 10;
      p.mana = p.maxMana;
      sound.questDone();
      this.cb.toast(`✨ НОВЫЙ УРОВЕНЬ ${p.level}! (+15 HP, +10 Маны)`);
    }
  }

  hurtPlayer(amount) {
    if (this.invulnTimer > 0) return;
    const p = this.state.player;
    const finalDmg = this.blocking ? Math.max(2, Math.round(amount * 0.3)) : amount;
    if (this.blocking) p.stam = Math.max(0, p.stam - 10);
    p.hp = Math.max(0, p.hp - finalDmg);
    this.invulnTimer = 0.45;
    sound.hitPlayer();
    this.cb.flashDamage();
    this.cb.updateHud();

    if (p.hp <= 0) {
      this.cb.onPlayerDeath();
    }
  }

  spawnBossRift(tx, tz) {
    const mesh = new THREE.Mesh(
      new THREE.RingGeometry(0.4, 3.6, 22),
      new THREE.MeshBasicMaterial({ color: 0xe879f9, side: THREE.DoubleSide, transparent: true, opacity: 0.65 })
    );
    mesh.rotation.x = -Math.PI / 2;
    mesh.position.set(tx, getTerrainHeight(tx, tz) + 0.35, tz);
    this.scene.add(mesh);
    this.riftTelegraphs.push({ mesh, x: tx, z: tz, timer: 1.35 });
  }

  update(dt, time, camera) {
    const p = this.state.player;
    if (this.attackCooldown > 0) this.attackCooldown -= dt;
    if (this.comboResetTimer > 0) this.comboResetTimer -= dt;
    if (this.attackAnim > 0) this.attackAnim = Math.max(0, this.attackAnim - dt * 3.4);
    if (this.invulnTimer > 0) this.invulnTimer -= dt;
    if (this.shakeTimer > 0) this.shakeTimer -= dt;
    if (this.dodgeTimer > 0) this.dodgeTimer -= dt;

    // Stamina & Mana regeneration
    if (!this.blocking) p.stam = Math.min(p.maxStam, p.stam + dt * 20);
    p.mana = Math.min(p.maxMana, p.mana + dt * 6.5);

    // Update shockwaves
    for (let i = this.shockwaves.length - 1; i >= 0; i--) {
      const s = this.shockwaves[i];
      s.t += dt * 2.6;
      s.mesh.scale.setScalar(1 + s.t * 9.5);
      s.mesh.material.opacity = Math.max(0, 0.9 - s.t);
      if (s.t >= 0.95) {
        this.scene.remove(s.mesh);
        this.shockwaves.splice(i, 1);
      }
    }

    // Update Boss Rift AoE Telegraphs
    for (let i = this.riftTelegraphs.length - 1; i >= 0; i--) {
      const r = this.riftTelegraphs[i];
      r.timer -= dt;
      r.mesh.rotation.z += dt * 3;
      r.mesh.material.opacity = 0.4 + Math.abs(Math.sin(time * 12)) * 0.45;
      if (r.timer <= 0) {
        const dist = Math.hypot(p.x - r.x, p.z - r.z);
        if (dist < 3.8) this.hurtPlayer(22 + (this.boss ? this.boss.phase * 4 : 0));
        this.scene.remove(r.mesh);
        this.riftTelegraphs.splice(i, 1);
      }
    }

    // Update regular enemies
    for (const e of this.enemies) {
      if (!e.alive) {
        e.respawnTimer -= dt;
        if (e.respawnTimer <= 0) {
          e.alive = true;
          e.hp = e.maxHp;
          e.mesh.userData.hpBarFill.scale.x = 1;
          e.mesh.position.set(e.def.x, getTerrainHeight(e.def.x, e.def.z), e.def.z);
          e.mesh.visible = true;
        }
        continue;
      }

      if (e.atkCd > 0) e.atkCd -= dt;
      const dx = p.x - e.mesh.position.x;
      const dz = p.z - e.mesh.position.z;
      const dist = Math.hypot(dx, dz);
      const homeDist = Math.hypot(e.mesh.position.x - e.def.x, e.mesh.position.z - e.def.z);

      let moving = false;
      if (dist < 17 && homeDist < 28) {
        e.mesh.rotation.y = Math.atan2(dx, dz);
        if (dist > 2.3) {
          const spd = 4.6;
          e.mesh.position.x += (dx / dist) * spd * dt;
          e.mesh.position.z += (dz / dist) * spd * dt;
          e.mesh.position.y = getTerrainHeight(e.mesh.position.x, e.mesh.position.z);
          moving = true;
        } else if (e.atkCd <= 0) {
          e.atkCd = 1.45;
          this.hurtPlayer(e.def.dmg);
        }
      }

      animateRig(e.mesh, time, moving);
      e.mesh.userData.hpBarBg.lookAt(camera.position);
      e.mesh.userData.hpBarFill.lookAt(camera.position);
    }

    // Update Architect Boss AI
    if (this.boss && this.boss.active) {
      const b = this.boss;
      const dx = p.x - b.mesh.position.x;
      const dz = p.z - b.mesh.position.z;
      const dist = Math.hypot(dx, dz);
      b.mesh.rotation.y = Math.atan2(dx, dz);

      let moving = false;
      if (dist > 3.2 && dist < 44) {
        const spd = 4.2 + b.phase * 1.0;
        b.mesh.position.x += (dx / dist) * spd * dt;
        b.mesh.position.z += (dz / dist) * spd * dt;
        b.mesh.position.y = getTerrainHeight(b.mesh.position.x, b.mesh.position.z);
        moving = true;
      }

      b.atkCd -= dt;
      if (dist <= 3.6 && b.atkCd <= 0) {
        b.atkCd = Math.max(0.95, 1.8 - b.phase * 0.25);
        this.hurtPlayer(16 + b.phase * 5);
      }

      b.riftCd -= dt;
      if (b.riftCd <= 0) {
        b.riftCd = Math.max(2.2, 4.4 - b.phase * 0.7);
        const count = b.phase;
        for (let k = 0; k < count; k++) {
          const ox = k === 0 ? 0 : (Math.random() - 0.5) * 9;
          const oz = k === 0 ? 0 : (Math.random() - 0.5) * 9;
          this.spawnBossRift(p.x + ox, p.z + oz);
        }
      }
      animateRig(b.mesh, time, moving);
    }
  }
}
