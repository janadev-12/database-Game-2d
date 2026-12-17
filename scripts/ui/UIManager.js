import { ACHIEVEMENTS_LIST } from "../../settings/config.js";
import { LEVELS } from "../../levels/levelsData.js";

export class UIManager {
  constructor(container, saveSystem, audioSystem, callbacks) {
    this.container = container;
    this.saveSystem = saveSystem;
    this.audio = audioSystem;
    this.callbacks = callbacks;
  }

  clear() {
    this.container.innerHTML = "";
  }

  showInGameControls() {
    this.container.innerHTML = `
      <div class="hud-bar">
        <button class="hud-btn hud-btn-help" id="btn-hud-howto" title="Press H for How to Play">? HOW TO PLAY (H)</button>
        <button class="hud-btn" id="btn-hud-pause" title="Press P or Esc to Pause">PAUSE (P)</button>
      </div>
    `;
    this.bind("btn-hud-howto", () => this.callbacks.openHowToPlay());
    this.bind("btn-hud-pause", () => this.callbacks.pauseGame());
  }

  showMainMenu() {
    const hasSession = Boolean(this.saveSystem.data.activeSession);
    this.container.innerHTML = `
      <div class="overlay-panel">
        <div class="studio-card">
          <div class="title-badge">G0464 • CYBER/TECH ARCHIVE EXTRACTION</div>
          <h1 class="game-title">DATABASE RESCUE</h1>
          <p class="subtitle">
            Restore intact database records while identifying and purging corrupted entries across sector vaults and shifting firewall cores.
          </p>
          <div style="margin-bottom: 14px; font-size: 13px; color: #22d3ee;">
            Archive Credits: <strong>${this.saveSystem.data.credits} CR</strong> &nbsp;|&nbsp;
            Achievements: <strong>${this.saveSystem.data.achievements.length}/${ACHIEVEMENTS_LIST.length}</strong>
          </div>
          <div class="menu-grid">
            <button class="btn btn-primary" id="btn-play">PLAY MISSION (SECTOR 01)</button>
            ${hasSession ? `<button class="btn" id="btn-continue" style="grid-column: span 2; border-color: #34d399; color: #6ee7b7;">CONTINUE SAVED SESSION</button>` : ""}
            <button class="btn btn-howto" id="btn-howto">HOW TO PLAY</button>
            <button class="btn" id="btn-levels">LEVEL SELECTION</button>
            <button class="btn" id="btn-settings">SETTINGS</button>
            <button class="btn" id="btn-achievements">ACHIEVEMENTS</button>
            <button class="btn" id="btn-credits">CREDITS</button>
            <button class="btn btn-danger" id="btn-exit">EXIT GAME</button>
          </div>
        </div>
      </div>
    `;

    this.bind("btn-play", () => this.callbacks.startLevel(1));
    if (hasSession) {
      this.bind("btn-continue", () => this.callbacks.continueSession());
    }
    this.bind("btn-howto", () => this.showHowToPlay(() => this.showMainMenu()));
    this.bind("btn-levels", () => this.showLevelSelect());
    this.bind("btn-settings", () => this.showSettings(() => this.showMainMenu()));
    this.bind("btn-achievements", () => this.showAchievements());
    this.bind("btn-credits", () => this.showCredits());
    this.bind("btn-exit", () => this.showExitNotice());
  }

  showHowToPlay(onClose) {
    this.container.innerHTML = `
      <div class="overlay-panel">
        <div class="studio-card">
          <div class="title-badge">FIELD OPERATOR MANUAL</div>
          <h2 style="margin-bottom:6px;">How to Play Database Rescue</h2>
          <p class="subtitle" style="margin-bottom:10px;">
            Restore enough <strong>Intact Records (REC)</strong>, spot <strong>Corrupted Entries (ERR)</strong>, neutralize firewall sentries, and reach the <strong>Extraction Node</strong> before time expires.
          </p>

          <div class="howto-grid">
            <div class="howto-box">
              <h3>1. Intact (REC) vs Corrupted (ERR)</h3>
              • <strong style="color:#10b981;">Green [REC] Orbs:</strong> Touch to <strong>Restore Record</strong> (+Score & progress).<br/>
              • <strong style="color:#fb7185;">Red [ERR] Orbs:</strong> Corrupted entries! Touching raw ERR deals damage—use <strong>Purge Pulse (F / Click)</strong> to neutralize safely for bonus points.
            </div>

            <div class="howto-box">
              <h3>2. Extraction Node & Boss Core</h3>
              • Once the <strong>Records Restored</strong> target is met, the glowing <strong>EXIT</strong> portal activates on the upper platform.<br/>
              • In <strong>Sector 02</strong>, platforms shift periodically and the <strong>Core Firewall</strong> patrols the archive.
            </div>

            <div class="howto-box">
              <h3>3. Controls (Keyboard & Mouse)</h3>
              • <strong>A / D or Left / Right:</strong> Move runner &nbsp;|&nbsp; <strong>W / Up / Space:</strong> Jump<br/>
              • <strong>Shift:</strong> Cyber Dash &nbsp;|&nbsp; <strong>F or Left-Click:</strong> Purge Pulse (clears nearby ERR & damages sentries)<br/>
              • <strong>H:</strong> How to Play &nbsp;|&nbsp; <strong>P / Esc:</strong> Pause
            </div>

            <div class="howto-box">
              <h3>4. Survival & Scoring Tips</h3>
              • Watch the top countdown timer and HP bar.<br/>
              • Staying above 55% / 95% HP awards 2-star or 3-star sector ratings and extra archive credits.
            </div>
          </div>

          <button class="btn btn-primary" id="btn-howto-close" style="width:100%;">GOT IT — RETURN</button>
        </div>
      </div>
    `;
    this.bind("btn-howto-close", onClose);
  }

  showLevelSelect() {
    const unlocked = this.saveSystem.data.unlockedLevel;
    const cardsHtml = LEVELS.map((lvl) => {
      const locked = lvl.id > unlocked;
      const hi = this.saveSystem.data.highScores[lvl.id] || 0;
      const stars = this.saveSystem.data.stars[lvl.id] || 0;
      const starStr = "★".repeat(stars) + "☆".repeat(3 - stars);
      return `
        <div class="level-card ${locked ? "locked" : ""}" data-lvl="${lvl.id}">
          <div style="display:flex; justify-content:space-between; align-items:center;">
            <strong style="color:#22d3ee; font-size:16px;">${lvl.code}: ${lvl.name}</strong>
            <span style="color:#fbbf24; font-size:15px;">${locked ? "LOCKED" : starStr}</span>
          </div>
          <p style="font-size:13px; color:#94a3b8; margin:6px 0;">${lvl.subtitle}</p>
          <div style="font-size:12px; color:#cbd5e1;">
            Records Needed: ${lvl.recordsToRestore} &nbsp;•&nbsp; Timer: ${lvl.timeLimit}s &nbsp;•&nbsp; Best Score: ${hi}
          </div>
        </div>
      `;
    }).join("");

    this.container.innerHTML = `
      <div class="overlay-panel">
        <div class="studio-card">
          <div class="title-badge">SECTOR SELECTION</div>
          <h2 style="margin-bottom:16px;">Choose Mission Sector</h2>
          ${cardsHtml}
          <button class="btn" id="btn-back" style="width:100%; margin-top:8px;">BACK TO MAIN MENU</button>
        </div>
      </div>
    `;

    this.container.querySelectorAll(".level-card:not(.locked)").forEach((el) => {
      el.addEventListener("click", () => {
        this.audio.playUiClick();
        this.callbacks.startLevel(Number(el.dataset.lvl));
      });
    });
    this.bind("btn-back", () => this.showMainMenu());
  }

  showSettings(onClose) {
    const s = this.saveSystem.data.settings;
    this.container.innerHTML = `
      <div class="overlay-panel">
        <div class="studio-card">
          <div class="title-badge">SYSTEM SETTINGS</div>
          <h2 style="margin-bottom:16px;">Audio, Difficulty & Display</h2>
          <div class="setting-row">
            <span>Music Volume (${Math.round(s.musicVolume * 100)}%)</span>
            <input type="range" id="set-music" min="0" max="1" step="0.05" value="${s.musicVolume}" />
          </div>
          <div class="setting-row">
            <span>SFX Volume (${Math.round(s.sfxVolume * 100)}%)</span>
            <input type="range" id="set-sfx" min="0" max="1" step="0.05" value="${s.sfxVolume}" />
          </div>
          <div class="setting-row">
            <span>Difficulty Regime</span>
            <select id="set-diff" style="padding:6px 10px; border-radius:6px; background:#0f172a; color:#fff; border:1px solid #22d3ee;">
              <option value="standard" ${s.difficulty === "standard" ? "selected" : ""}>Standard (Relaxed Timer)</option>
              <option value="hard" ${s.difficulty === "hard" ? "selected" : ""}>Hard (Mission Spec)</option>
              <option value="overclock" ${s.difficulty === "overclock" ? "selected" : ""}>Overclock (High Pressure)</option>
            </select>
          </div>
          <div class="setting-row">
            <span>Screen Shake</span>
            <input type="checkbox" id="set-shake" ${s.screenShake ? "checked" : ""} />
          </div>
          <div style="display:flex; gap:10px; margin-top:16px;">
            <button class="btn btn-danger" id="btn-reset" style="flex:1;">RESET SAVE DATA</button>
            <button class="btn btn-primary" id="btn-save-close" style="flex:2;">SAVE & RETURN</button>
          </div>
        </div>
      </div>
    `;

    document.getElementById("set-music").addEventListener("input", (e) => {
      s.musicVolume = parseFloat(e.target.value);
      this.saveSystem.save();
    });
    document.getElementById("set-sfx").addEventListener("input", (e) => {
      s.sfxVolume = parseFloat(e.target.value);
      this.saveSystem.save();
      this.audio.playUiClick();
    });
    document.getElementById("set-diff").addEventListener("change", (e) => {
      s.difficulty = e.target.value;
      this.saveSystem.save();
    });
    document.getElementById("set-shake").addEventListener("change", (e) => {
      s.screenShake = e.target.checked;
      this.saveSystem.save();
    });
    this.bind("btn-reset", () => {
      this.saveSystem.resetAll();
      this.showSettings(onClose);
    });
    this.bind("btn-save-close", onClose);
  }

  showAchievements() {
    const unlocked = this.saveSystem.data.achievements;
    const itemsHtml = ACHIEVEMENTS_LIST.map((a) => {
      const done = unlocked.includes(a.id);
      return `
        <div class="achievement-item ${done ? "unlocked" : ""}">
          <div>
            <strong style="color:${done ? "#6ee7b7" : "#e2e8f0"};">${a.title}</strong>
            <div style="font-size:12px; color:#94a3b8;">${a.desc}</div>
          </div>
          <span style="font-size:12px; font-weight:700; color:${done ? "#34d399" : "#64748b"};">
            ${done ? "UNLOCKED" : "LOCKED"}
          </span>
        </div>
      `;
    }).join("");

    this.container.innerHTML = `
      <div class="overlay-panel">
        <div class="studio-card">
          <div class="title-badge">OPERATOR COMMENDATIONS</div>
          <h2 style="margin-bottom:14px;">Achievements</h2>
          ${itemsHtml}
          <button class="btn" id="btn-back" style="width:100%; margin-top:10px;">BACK TO MAIN MENU</button>
        </div>
      </div>
    `;
    this.bind("btn-back", () => this.showMainMenu());
  }

  showCredits() {
    this.container.innerHTML = `
      <div class="overlay-panel">
        <div class="studio-card">
          <div class="title-badge">PRODUCTION CREDITS</div>
          <h2 style="margin-bottom:12px;">G0464: Database Rescue</h2>
          <p class="subtitle">
            Built with a modular HTML5 Canvas 2D architecture, ES6 modules, procedural Web Audio synthesis, shifting stage mechanics, and persistent save storage.
          </p>
          <button class="btn btn-primary" id="btn-back" style="width:100%;">BACK TO MAIN MENU</button>
        </div>
      </div>
    `;
    this.bind("btn-back", () => this.showMainMenu());
  }

  showExitNotice() {
    this.container.innerHTML = `
      <div class="overlay-panel">
        <div class="studio-card" style="max-width:460px;">
          <div class="title-badge">SESSION TERMINATED</div>
          <h2 style="margin-bottom:10px;">Exit Game</h2>
          <p class="subtitle">
            Your progress and settings are saved locally. You can close the browser tab or return to Main Menu anytime.
          </p>
          <button class="btn btn-primary" id="btn-back-menu" style="width:100%;">RETURN TO MAIN MENU</button>
        </div>
      </div>
    `;
    this.bind("btn-back-menu", () => this.showMainMenu());
  }

  showPauseMenu() {
    this.container.innerHTML = `
      <div class="overlay-panel">
        <div class="studio-card" style="max-width:460px;">
          <div class="title-badge">SIMULATION PAUSED</div>
          <h2 style="margin-bottom:18px;">Mission Halted</h2>
          <div style="display:flex; flex-direction:column; gap:10px;">
            <button class="btn btn-primary" id="btn-resume">RESUME MISSION</button>
            <button class="btn btn-howto" id="btn-pause-howto">HOW TO PLAY</button>
            <button class="btn" id="btn-restart">RESTART SECTOR</button>
            <button class="btn" id="btn-pause-settings">SETTINGS</button>
            <button class="btn btn-danger" id="btn-quit">SAVE & EXIT TO MENU</button>
          </div>
        </div>
      </div>
    `;
    this.bind("btn-resume", () => this.callbacks.resumeGame());
    this.bind("btn-pause-howto", () => this.showHowToPlay(() => this.showPauseMenu()));
    this.bind("btn-restart", () => this.callbacks.restartLevel());
    this.bind("btn-pause-settings", () => this.showSettings(() => this.showPauseMenu()));
    this.bind("btn-quit", () => this.callbacks.quitToMenu());
  }

  showEndScreen({ victory, reason, level, score, restoredCount, hp, stars }) {
    const starStr = victory ? "★".repeat(stars) + "☆".repeat(3 - stars) : "☆☆☆";
    const hasNext = victory && level.id < LEVELS.length;
    this.container.innerHTML = `
      <div class="overlay-panel">
        <div class="studio-card" style="max-width:520px;">
          <div class="title-badge" style="color:${victory ? "#34d399" : "#fb7185"}; border-color:${victory ? "#34d399" : "#fb7185"};">
            ${victory ? "ARCHIVE EXTRACTION COMPLETE" : reason || "MISSION FAILED"}
          </div>
          <h1 class="game-title" style="font-size:34px;">${victory ? "VICTORY" : "GAME OVER"}</h1>
          <div style="font-size:26px; color:#fbbf24; margin:8px 0;">${starStr}</div>
          <div style="display:grid; grid-template-columns:repeat(3,1fr); gap:10px; margin:18px 0;">
            <div class="setting-row" style="flex-direction:column;">
              <span style="font-size:11px; color:#94a3b8;">SCORE</span>
              <strong style="font-size:18px; color:#22d3ee;">${score}</strong>
            </div>
            <div class="setting-row" style="flex-direction:column;">
              <span style="font-size:11px; color:#94a3b8;">RESTORED</span>
              <strong style="font-size:18px; color:#34d399;">${restoredCount}/${level.recordsToRestore}</strong>
            </div>
            <div class="setting-row" style="flex-direction:column;">
              <span style="font-size:11px; color:#94a3b8;">RUNNER HP</span>
              <strong style="font-size:18px; color:#fbbf24;">${Math.round(hp)}%</strong>
            </div>
          </div>
          <div style="display:flex; flex-direction:column; gap:10px;">
            ${hasNext ? `<button class="btn btn-primary" id="btn-next">NEXT SECTOR (LEVEL 2)</button>` : ""}
            <button class="btn ${hasNext ? "" : "btn-primary"}" id="btn-retry">RETRY SECTOR</button>
            <button class="btn" id="btn-menu">MAIN MENU</button>
          </div>
        </div>
      </div>
    `;
    if (hasNext) {
      this.bind("btn-next", () => this.callbacks.startLevel(level.id + 1));
    }
    this.bind("btn-retry", () => this.callbacks.restartLevel());
    this.bind("btn-menu", () => this.callbacks.quitToMenu(false));
  }

  bind(id, fn) {
    const el = document.getElementById(id);
    if (el) {
      el.addEventListener("click", () => {
        this.audio.playUiClick();
        fn();
      });
    }
  }
}
