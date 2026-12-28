import { REGIONS, WEAPONS, SHOP_ITEMS, STORY_STEPS, SIDE_QUESTS } from '../data/worldData.js';
import { sound } from './audio.js';
import { saveGame } from './save.js';

export class UIManager {
  constructor(state, actions) {
    this.state = state;
    this.act = actions; // { onStartNew, onContinue, onCloseOverlay, onEquipWeapon, onFastTravel, onApplySettings, onStartBoss }
    this.modalOpen = false;
    this.dialogueOpen = false;
    this.minimapCtx = document.getElementById('minimap-canvas').getContext('2d');
    this.bindStaticButtons();
  }

  bindStaticButtons() {
    document.getElementById('btn-new-game').onclick = () => { sound.init(); sound.uiClick(); this.act.onStartNew(); };
    document.getElementById('btn-continue').onclick = () => { sound.init(); sound.uiClick(); this.act.onContinue(); };
    document.getElementById('btn-title-settings').onclick = () => { sound.init(); sound.uiClick(); this.openSettings(true); };
    document.getElementById('btn-title-controls').onclick = () => { sound.init(); sound.uiClick(); this.openControls(); };
    document.getElementById('btn-title-credits').onclick = () => { sound.init(); sound.uiClick(); this.openCredits(); };

    document.getElementById('btn-hud-quests').onclick = () => this.openQuests();
    document.getElementById('btn-hud-inv').onclick = () => this.openInventory();
    document.getElementById('btn-hud-map').onclick = () => this.openWaystones();
    document.getElementById('btn-hud-cam').onclick = () => this.act.onToggleCamera();
    document.getElementById('btn-hud-menu').onclick = () => this.openPause();
    document.getElementById('modal-close').onclick = () => this.closeModal();
  }

  setHasSave(exists) {
    document.getElementById('btn-continue').classList.toggle('hidden', !exists);
  }

  showTitle(show) {
    document.getElementById('title-screen').classList.toggle('hidden', !show);
    document.getElementById('hud').classList.toggle('hidden', show);
  }

  toast(msg) {
    const c = document.getElementById('toast-container');
    const el = document.createElement('div');
    el.className = 'toast';
    el.textContent = msg;
    c.appendChild(el);
    setTimeout(() => el.remove(), 3400);
  }

  flashDamage() {
    const el = document.getElementById('damage-flash');
    el.style.opacity = '1';
    setTimeout(() => { el.style.opacity = '0'; }, 220);
  }

  flashVeil() {
    const el = document.getElementById('veil-flash');
    el.style.opacity = '1';
    setTimeout(() => { el.style.opacity = '0'; }, 350);
  }

  updateHud(currentRegion) {
    const p = this.state.player;
    const w = WEAPONS.find(x => x.id === p.weaponId) || WEAPONS[0];
    document.getElementById('hud-level').textContent = `УР. ${p.level}`;
    document.getElementById('bar-hp').style.width = `${Math.max(0, (p.hp / p.maxHp) * 100)}%`;
    document.getElementById('txt-hp').textContent = `${Math.ceil(p.hp)}/${p.maxHp}`;
    document.getElementById('bar-stam').style.width = `${Math.max(0, (p.stam / p.maxStam) * 100)}%`;
    document.getElementById('txt-stam').textContent = `${Math.ceil(p.stam)}`;
    document.getElementById('bar-mana').style.width = `${Math.max(0, (p.mana / p.maxMana) * 100)}%`;
    document.getElementById('txt-mana').textContent = `${Math.ceil(p.mana)}`;
    document.getElementById('hud-gold').textContent = `🪙 ${p.gold}`;
    document.getElementById('hud-potions').textContent = `🧪 ${p.potions}`;
    document.getElementById('hud-weapon').textContent = `⚔️ ${w.name}`;

    if (currentRegion) {
      document.getElementById('region-name').textContent = currentRegion.name;
      document.getElementById('region-sub').textContent = currentRegion.sub;
    }

    // Objective Tracker
    const step = STORY_STEPS[this.state.storyStep];
    if (step) {
      document.getElementById('obj-chapter').textContent = `ГЛАВА ${step.chapter} • ${step.chName}`;
      document.getElementById('obj-title').textContent = step.title;
      const d = Math.round(Math.hypot(step.target.x - p.x, step.target.z - p.z));
      document.getElementById('obj-dist').textContent = `Цель: ${d} м`;
    } else {
      document.getElementById('obj-chapter').textContent = 'ГЛАВА 7 ЗАВЕРШЕНА';
      document.getElementById('obj-title').textContent = 'Свободное исследование Варендора';
      document.getElementById('obj-dist').textContent = `Побочных заданий: ${this.state.completedSideQuests.length}/${SIDE_QUESTS.length}`;
    }
  }

  updateBossBar(boss) {
    const wrap = document.getElementById('boss-bar-wrap');
    if (!boss || !boss.active) {
      wrap.classList.add('hidden');
      return;
    }
    wrap.classList.remove('hidden');
    document.getElementById('boss-phase').textContent = `ФАЗА ${boss.phase === 1 ? 'I' : boss.phase === 2 ? 'II' : 'III'}`;
    document.getElementById('boss-hp-fill').style.width = `${(boss.hp / boss.maxHp) * 100}%`;
  }

  setInteractPrompt(label) {
    const el = document.getElementById('interact-prompt');
    const mBtn = document.getElementById('m-btn-interact');
    if (label) {
      document.getElementById('interact-label').textContent = label;
      el.classList.remove('hidden');
      mBtn.textContent = `💬 ${label.slice(0, 18)}`;
      mBtn.classList.remove('hidden');
    } else {
      el.classList.add('hidden');
      mBtn.classList.add('hidden');
    }
  }

  drawMinimap(playerX, playerZ, yaw, npcs, enemies) {
    const ctx = this.minimapCtx;
    const W = 136, H = 136, cx = W / 2, cy = H / 2;
    const scale = 0.72;
    ctx.clearRect(0, 0, W, H);
    ctx.fillStyle = '#0e0b18';
    ctx.fillRect(0, 0, W, H);

    // Subtle radar rings
    ctx.strokeStyle = 'rgba(178,138,255,0.16)';
    ctx.beginPath(); ctx.arc(cx, cy, 32, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.arc(cx, cy, 58, 0, Math.PI * 2); ctx.stroke();

    const toMap = (wx, wz) => {
      const dx = (wx - playerX) * scale;
      const dz = (wz - playerZ) * scale;
      return [cx + dx, cy + dz];
    };

    // NPC dots (cyan)
    ctx.fillStyle = '#38bdf8';
    for (const n of npcs) {
      const [mx, my] = toMap(n.data.x, n.data.z);
      if (mx > 4 && mx < W - 4 && my > 4 && my < H - 4) {
        ctx.fillRect(mx - 2, my - 2, 4, 4);
      }
    }

    // Enemy dots (red)
    ctx.fillStyle = '#ef4444';
    for (const e of enemies) {
      if (!e.alive) continue;
      const [mx, my] = toMap(e.mesh.position.x, e.mesh.position.z);
      if (mx > 4 && mx < W - 4 && my > 4 && my < H - 4) {
        ctx.beginPath(); ctx.arc(mx, my, 2.5, 0, Math.PI * 2); ctx.fill();
      }
    }

    // Active story objective marker (gold)
    const step = STORY_STEPS[this.state.storyStep];
    if (step) {
      let [tx, ty] = toMap(step.target.x, step.target.z);
      const dist = Math.hypot(tx - cx, ty - cy);
      if (dist > 58) {
        tx = cx + ((tx - cx) / dist) * 58;
        ty = cy + ((ty - cy) / dist) * 58;
      }
      ctx.fillStyle = '#facc15';
      ctx.beginPath(); ctx.arc(tx, ty, 4.5, 0, Math.PI * 2); ctx.fill();
    }

    // Player arrow
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(-yaw);
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.moveTo(0, -7);
    ctx.lineTo(5, 5);
    ctx.lineTo(-5, 5);
    ctx.closePath();
    ctx.fill();
    ctx.restore();

    const dirs = ['N', 'NW', 'W', 'SW', 'S', 'SE', 'E', 'NE'];
    const idx = Math.round((((yaw % (Math.PI * 2)) + Math.PI * 2) % (Math.PI * 2)) / (Math.PI / 4)) % 8;
    document.getElementById('compass-dir').textContent = dirs[idx];
  }

  // BRANCHING NPC DIALOGUE
  openDialogue(npcData, extraChoices = []) {
    this.dialogueOpen = true;
    this.act.onOverlayChange(true);
    document.getElementById('dialogue-overlay').classList.remove('hidden');
    document.getElementById('dlg-speaker').textContent = npcData.name;
    document.getElementById('dlg-role').textContent = npcData.role;
    document.getElementById('dlg-text').textContent = npcData.greeting;

    const choicesEl = document.getElementById('dlg-choices');
    const renderChoices = (list) => {
      choicesEl.innerHTML = '';
      for (const ch of list) {
        const b = document.createElement('button');
        b.className = 'dlg-choice-btn';
        b.textContent = ch.label;
        b.onclick = () => { sound.uiClick(); ch.action(); };
        choicesEl.appendChild(b);
      }
    };

    const baseChoices = [...extraChoices];
    if (npcData.extra) {
      baseChoices.push({
        label: '❓ Расскажи подробнее о Варендоре',
        action: () => {
          document.getElementById('dlg-text').textContent = npcData.extra;
          renderChoices([
            ...extraChoices,
            { label: '👋 До встречи', action: () => this.closeDialogue() }
          ]);
        }
      });
    }
    if (npcData.isShop) {
      baseChoices.push({
        label: '🪙 Открыть лавку Гримбла',
        action: () => { this.closeDialogue(); this.openShop(); }
      });
    }
    if (npcData.isForge) {
      baseChoices.push({
        label: '🔥 Открыть кузницу Дунгара',
        action: () => { this.closeDialogue(); this.openForge(); }
      });
    }
    baseChoices.push({ label: '👋 Завершить разговор', action: () => this.closeDialogue() });
    renderChoices(baseChoices);
  }

  closeDialogue() {
    this.dialogueOpen = false;
    document.getElementById('dialogue-overlay').classList.add('hidden');
    if (!this.modalOpen) this.act.onOverlayChange(false);
  }

  // MODAL HELPERS
  openModal(title, tabs = null) {
    this.modalOpen = true;
    this.act.onOverlayChange(true);
    document.getElementById('modal-overlay').classList.remove('hidden');
    document.getElementById('modal-title').textContent = title;
    const tabEl = document.getElementById('modal-tabs');
    if (tabs && tabs.length) {
      tabEl.classList.remove('hidden');
      tabEl.innerHTML = '';
      tabs.forEach((t, i) => {
        const b = document.createElement('button');
        b.className = 'tab-btn' + (i === 0 ? ' active' : '');
        b.textContent = t.label;
        b.onclick = () => {
          sound.uiClick();
          tabEl.querySelectorAll('.tab-btn').forEach(x => x.classList.remove('active'));
          b.classList.add('active');
          t.render(document.getElementById('modal-body'));
        };
        tabEl.appendChild(b);
      });
      tabs[0].render(document.getElementById('modal-body'));
    } else {
      tabEl.classList.add('hidden');
    }
  }

  closeModal() {
    this.modalOpen = false;
    document.getElementById('modal-overlay').classList.add('hidden');
    if (!this.dialogueOpen) this.act.onOverlayChange(false);
  }

  // GRIMBLE SHOP
  openShop() {
    this.openModal('🪙 ЛАВКА ГРИМБЛА');
    const render = () => {
      const p = this.state.player;
      const body = document.getElementById('modal-body');
      body.innerHTML = `<p style="color:#e6b85c;font-weight:700;">Твоё золото: 🪙 ${p.gold} • Осколки Завесы: 💎 ${p.shards}</p>`;
      for (const item of SHOP_ITEMS) {
        const row = document.createElement('div');
        row.className = 'card-row';
        row.innerHTML = `<div class="card-info"><h4>${item.name}</h4><p>${item.desc}</p></div>`;
        const btn = document.createElement('button');
        btn.className = 'ps2-btn small primary';
        btn.textContent = `Купить (${item.cost} 🪙)`;
        btn.onclick = () => {
          if (p.gold < item.cost) { this.toast('Недостаточно золота!'); return; }
          p.gold -= item.cost;
          if (item.id === 'potion') p.potions++;
          else if (item.id === 'veil_tonic') { p.maxMana += 10; p.mana = p.maxMana; }
          else if (item.id === 'veil_shard') p.shards++;
          else if (item.id === 'armor_charm') { p.maxHp += 25; p.hp = p.maxHp; }
          sound.questDone();
          this.toast(`Куплено: ${item.name}!`);
          this.updateHud();
          saveGame(this.state);
          render();
        };
        row.appendChild(btn);
        body.appendChild(row);
      }
    };
    render();
  }

  // DUNGAR WEAPON FORGE
  openForge() {
    this.openModal('🔥 КУЗНИЦА ДУНГАРА');
    const render = () => {
      const p = this.state.player;
      const body = document.getElementById('modal-body');
      body.innerHTML = `<p style="color:#e6b85c;font-weight:700;">Золото: 🪙 ${p.gold} • Осколки Завесы: 💎 ${p.shards}</p>`;
      for (const w of WEAPONS) {
        const owned = p.ownedWeapons.includes(w.id);
        const equipped = p.weaponId === w.id;
        const row = document.createElement('div');
        row.className = 'card-row' + (equipped ? ' done' : '');
        row.innerHTML = `<div class="card-info"><h4>⚔️ ${w.name} (Урон: ${w.dmg})</h4><p>${w.desc}</p></div>`;
        const btn = document.createElement('button');
        btn.className = 'ps2-btn small ' + (equipped ? '' : 'primary');
        if (equipped) {
          btn.textContent = 'Экипировано';
          btn.disabled = true;
        } else if (owned) {
          btn.textContent = 'Экипировать';
          btn.onclick = () => { this.act.onEquipWeapon(w.id); render(); };
        } else {
          btn.textContent = `Выковать (${w.cost}🪙, ${w.shards}💎)`;
          btn.onclick = () => {
            if (p.gold < w.cost || p.shards < w.shards) {
              this.toast('Не хватает золота или Осколков Завесы!');
              return;
            }
            p.gold -= w.cost;
            p.shards -= w.shards;
            p.ownedWeapons.push(w.id);
            this.act.onEquipWeapon(w.id);
            sound.questDone();
            this.toast(`🔥 Выкован ${w.name}!`);
            render();
          };
        }
        row.appendChild(btn);
        body.appendChild(row);
      }
    };
    render();
  }

  // 5-TAB INVENTORY
  openInventory() {
    const p = this.state.player;
    this.openModal('🎒 ИНВЕНТАРЬ КАЯ', [
      {
        label: '⚔️ Оружие',
        render: (body) => {
          body.innerHTML = '';
          for (const w of WEAPONS) {
            if (!p.ownedWeapons.includes(w.id)) continue;
            const eq = p.weaponId === w.id;
            const row = document.createElement('div');
            row.className = 'card-row' + (eq ? ' done' : '');
            row.innerHTML = `<div class="card-info"><h4>${w.name} (Урон ${w.dmg})</h4><p>${w.desc}</p></div>`;
            const btn = document.createElement('button');
            btn.className = 'ps2-btn small';
            btn.textContent = eq ? 'В руках' : 'Взять';
            btn.disabled = eq;
            btn.onclick = () => { this.act.onEquipWeapon(w.id); this.openInventory(); };
            row.appendChild(btn);
            body.appendChild(row);
          }
        }
      },
      {
        label: '🧪 Зелья',
        render: (body) => {
          body.innerHTML = `<div class="card-row"><div class="card-info"><h4>Зелье исцеления × ${p.potions}</h4><p>Восстанавливает +60 HP.</p></div></div>`;
        }
      },
      {
        label: '🔑 Ключевые',
        render: (body) => {
          body.innerHTML = p.keyItems.length
            ? p.keyItems.map(k => `<div class="card-row"><div class="card-info"><h4>🔑 ${k}</h4></div></div>`).join('')
            : '<p style="color:#a69bb8;">Пока нет ключевых предметов. Исследуй Варендор!</p>';
        }
      },
      {
        label: '💎 Материалы',
        render: (body) => {
          body.innerHTML = `<div class="card-row"><div class="card-info"><h4>Осколки Завесы × ${p.shards}</h4><p>Используются в кузнице Дунгара в Вондервуде.</p></div></div>
          <div class="card-row"><div class="card-info"><h4>Золото Варендора: ${p.gold} 🪙</h4><p>Принимается у Гримбла и Дунгара.</p></div></div>`;
        }
      },
      {
        label: '📖 Заметки',
        render: (body) => {
          body.innerHTML = p.loreNotes.map(n => `<div class="card-row"><div class="card-info"><p>• ${n}</p></div></div>`).join('');
        }
      }
    ]);
  }

  // QUEST JOURNAL
  openQuests() {
    this.openModal('📜 ЖУРНАЛ ЗАДАНИЙ', [
      {
        label: 'Основной сюжет (7 глав)',
        render: (body) => {
          body.innerHTML = '';
          STORY_STEPS.forEach((st, idx) => {
            const done = idx < this.state.storyStep;
            const active = idx === this.state.storyStep;
            const row = document.createElement('div');
            row.className = 'card-row' + (done ? ' done' : '');
            row.innerHTML = `<div class="card-info"><h4>${done ? '✅' : active ? '⭐' : '🔒'} Глава ${st.chapter}: ${st.title}</h4><p>${st.chName} • Награда: ${st.rewardXp} XP, ${st.rewardGold}🪙</p></div>`;
            body.appendChild(row);
          });
        }
      },
      {
        label: `Побочные (${this.state.completedSideQuests.length}/${SIDE_QUESTS.length})`,
        render: (body) => {
          body.innerHTML = '';
          for (const sq of SIDE_QUESTS) {
            const done = this.state.completedSideQuests.includes(sq.id);
            const row = document.createElement('div');
            row.className = 'card-row' + (done ? ' done' : '');
            row.innerHTML = `<div class="card-info"><h4>${done ? '✅' : '🧭'} ${sq.name}</h4><p>${sq.desc} • Награда: ${sq.gold}🪙, ${sq.xp} XP${sq.shard ? ', +1 Осколок Завесы' : ''}</p></div>`;
            body.appendChild(row);
          }
        }
      }
    ]);
  }

  // WAYSTONE FAST TRAVEL MAP
  openWaystones() {
    this.openModal('🗺️ ПУТЕВЫЕ КАМНИ ВАРЕНДОРА');
    const body = document.getElementById('modal-body');
    body.innerHTML = '<p style="color:#a69bb8;font-size:13px;">Открывай Путевые камни, посещая регионы, чтобы быстро перемещаться между ними.</p>';
    for (const r of REGIONS) {
      const unlocked = this.state.unlockedWaystones.includes(r.id);
      const row = document.createElement('div');
      row.className = 'card-row' + (unlocked ? '' : ' done');
      row.innerHTML = `<div class="card-info"><h4>${unlocked ? '🔷' : '🔒'} ${r.name}</h4><p>${r.sub}</p></div>`;
      if (unlocked) {
        const btn = document.createElement('button');
        btn.className = 'ps2-btn small primary';
        btn.textContent = 'Переместиться';
        btn.onclick = () => {
          this.closeModal();
          this.act.onFastTravel(r);
        };
        row.appendChild(btn);
      }
      body.appendChild(row);
    }
  }

  // SETTINGS & PAUSE
  openPause() {
    this.openSettings(false);
  }

  openSettings(fromTitle = false) {
    this.openModal(fromTitle ? '⚙️ НАСТРОЙКИ' : '⚙️ МЕНЮ И НАСТРОЙКИ');
    const render = () => {
      const s = this.state.settings;
      const body = document.getElementById('modal-body');
      body.innerHTML = '';

      const addToggle = (label, val, onToggle) => {
        const row = document.createElement('div');
        row.className = 'setting-row';
        row.innerHTML = `<span>${label}</span>`;
        const b = document.createElement('button');
        b.className = 'ps2-btn small ' + (val ? 'primary' : '');
        b.textContent = val ? 'ВКЛ' : 'ВЫКЛ';
        b.onclick = () => { onToggle(); this.act.onApplySettings(); render(); };
        row.appendChild(b);
        body.appendChild(row);
      };

      addToggle('📺 PS2 CRT-фильтр (сканлайны)', s.crt, () => { s.crt = !s.crt; });
      addToggle('🔇 Отключить звук и музыку', s.muted, () => { s.muted = !s.muted; });
      addToggle('👁️ Камера от 1-го лица', s.firstPerson, () => { s.firstPerson = !s.firstPerson; });
      addToggle('📱 Сенсорные кнопки на экране', s.showMobile, () => { s.showMobile = !s.showMobile; });

      // Resolution scale selector
      const resRow = document.createElement('div');
      resRow.className = 'setting-row';
      resRow.innerHTML = '<span>🎮 Разрешение PS2</span>';
      const resBtn = document.createElement('button');
      resBtn.className = 'ps2-btn small primary';
      resBtn.textContent = `${Math.round(s.resScale * 100)}%`;
      resBtn.onclick = () => {
        s.resScale = s.resScale === 1 ? 0.75 : s.resScale === 0.75 ? 0.5 : 1;
        this.act.onApplySettings();
        render();
      };
      resRow.appendChild(resBtn);
      body.appendChild(resRow);

      if (!fromTitle) {
        const saveBtn = document.createElement('button');
        saveBtn.className = 'ps2-btn primary';
        saveBtn.textContent = '💾 СОХРАНИТЬ ИГРУ ВРУЧНУЮ';
        saveBtn.onclick = () => { saveGame(this.state); this.toast('💾 Прогресс сохранён!'); };
        body.appendChild(saveBtn);

        const titleBtn = document.createElement('button');
        titleBtn.className = 'ps2-btn';
        titleBtn.textContent = '🏠 ВЫЙТИ В ГЛАВНОЕ МЕНЮ';
        titleBtn.onclick = () => { saveGame(this.state); this.closeModal(); this.showTitle(true); this.setHasSave(true); };
        body.appendChild(titleBtn);
      }
    };
    render();
  }

  openControls() {
    this.openModal('🎮 УПРАВЛЕНИЕ');
    document.getElementById('modal-body').innerHTML = `
      <div class="card-row"><div class="card-info"><h4>🖥️ Компьютер (ПК)</h4><p><b>WASD / Стрелки</b> — ходьба • <b>Зажать ЛКМ и вести мышь</b> — вращение камеры • <b>Клик ЛКМ / F</b> — 3-ударное комбо мечом • <b>Пробел</b> — прыжок • <b>Shift</b> — уворот • <b>ПКМ / B</b> — блок • <b>Q</b> — Импульс Завесы • <b>R</b> — зелье • <b>E</b> — диалог/действие • <b>V</b> — камера 1/3 лица • <b>J / I / M</b> — Журнал / Инвентарь / Путевые камни.</p></div></div>
      <div class="card-row"><div class="card-info"><h4>📱 iPhone / Android</h4><p><b>Левый джойстик</b> — движение • <b>Провести пальцем по экрану</b> — поворот камеры • <b>Кнопки справа</b> — Атака (⚔️), Импульс Завесы (✨), Уворот (💨), Блок (🛡️), Зелье (🧪), Прыжок (⬆️) и кнопка диалога (💬).</p></div></div>
    `;
  }

  openCredits() {
    this.openModal('✨ ТИТРЫ VEILFALL');
    document.getElementById('modal-body').innerHTML = `
      <div class="card-row"><div class="card-info"><h4>VEILFALL — Dark Fantasy 3D Adventure</h4><p>Мир Варендора • 8 связанных регионов • 23+ уникальных персонажа эпохи PlayStation 2 • 7 глав сюжета и 12 побочных заданий.</p></div></div>
      <div class="card-row"><div class="card-info"><h4>Технологии</h4><p>Three.js / WebGL • Процедурные PS2-текстуры • Web Audio API синтезатор • Сохранения в браузере (localStorage).</p></div></div>
    `;
  }

  // CANON CHAPTER 7 ENDING CINEMATIC
  playCanonEnding() {
    this.act.onOverlayChange(true);
    const ov = document.getElementById('ending-overlay');
    const sp = document.getElementById('ending-speaker');
    const ln = document.getElementById('ending-line');
    const logo = document.getElementById('ending-logo');
    const nextBtn = document.getElementById('btn-ending-next');
    ov.classList.remove('hidden');
    logo.classList.add('hidden');
    nextBtn.classList.remove('hidden');

    const beats = [
      { speaker: 'АРХИТЕКТОР', text: '«Ты остановил меня… Но ты даже не представляешь, что сейчас освободил».' },
      { speaker: 'ВЕЛИКИЙ ПЕРЕКРЁСТОК', text: 'Храм содрогается. В центре вращающихся колец распахивается огромный фиолетовый портал — и из него выступает неизвестная тень…' },
      { speaker: 'НЕИЗВЕСТНЫЙ ГОЛОС', text: '«Кай… Мы долго тебя искали».' },
      { speaker: 'СЭР РОЛАНД', text: '«Кай? Ты знаешь их?»' },
      { speaker: 'КАЙ', text: '… (Кай молчит. Экран медленно темнеет.)' }
    ];
    let idx = 0;
    const showBeat = () => {
      if (idx < beats.length) {
        sp.textContent = beats[idx].speaker;
        ln.textContent = beats[idx].text;
      } else {
        sp.textContent = '';
        ln.textContent = '';
        nextBtn.classList.add('hidden');
        logo.classList.remove('hidden');
      }
    };
    showBeat();
    nextBtn.onclick = () => { sound.uiClick(); idx++; showBeat(); };

    document.getElementById('btn-ending-free').onclick = () => {
      ov.classList.add('hidden');
      this.act.onOverlayChange(false);
    };
    document.getElementById('btn-ending-title').onclick = () => {
      ov.classList.add('hidden');
      this.showTitle(true);
      this.setHasSave(true);
    };
  }
}
