import { GAME_CONFIG } from "../settings/config.js";
import { LEVELS } from "../levels/levelsData.js";
import { RunnerPlayer } from "../scripts/player/RunnerPlayer.js";
import { FirewallSentry } from "../scripts/enemies/FirewallSentry.js";
import { DataRecord } from "../scripts/gameplay/DataRecord.js";
import { ParticleSystem } from "../scripts/gameplay/ParticleSystem.js";

export class GameScene {
  constructor(canvas, saveSystem, audioSystem, uiManager) {
    this.canvas = canvas;
    this.ctx = canvas.getContext("2d");
    this.saveSystem = saveSystem;
    this.audio = audioSystem;
    this.ui = uiManager;

    this.state = "MENU";
    this.level = LEVELS[0];
    this.player = null;
    this.platforms = [];
    this.records = [];
    this.sentries = [];
    this.particles = new ParticleSystem();

    this.input = { left: false, right: false };
    this.score = 0;
    this.restoredCount = 0;
    this.timeLeft = 75;
    this.shiftTimer = 0;
    this.spawnTimer = 0;
    this.shakeTimer = 0;
    this.toastText = "";
    this.toastTimer = 0;
    this.exitPos = { x: 0, y: 0 };
  }

  getViewSize() {
    const dpr = window.devicePixelRatio || 1;
    return {
      w: this.canvas.width / dpr,
      h: this.canvas.height / dpr
    };
  }

  buildPlatforms(level, w, h) {
    return level.platforms.map((p) => ({
      x: p.x * w,
      y: p.y * h,
      w: p.w * w,
      h: p.h,
      baseX: p.baseX * w,
      baseY: p.baseY * h,
      moveX: p.moveX * w,
      moveY: p.moveY * h,
      speed: p.speed,
      phase: Math.random() * Math.PI * 2
    }));
  }

  populateEntities(level, w, h) {
    this.records = [];
    const totalOrbs = level.recordsToRestore + 4;
    for (let i = 0; i < totalOrbs; i++) {
      const plat = this.platforms[1 + (i % (this.platforms.length - 1))];
      const rx = plat.x + 28 + ((i * 73) % Math.max(40, plat.w - 56));
      const ry = plat.y - 26;
      const isCorrupted = i % 3 === 1;
      this.records.push(new DataRecord(i, rx, ry, isCorrupted));
    }

    this.sentries = [];
    for (let s = 0; s < level.sentryCount; s++) {
      const plat = this.platforms[1 + (s % (this.platforms.length - 1))];
      this.sentries.push(
        new FirewallSentry(s, plat.x + 12, plat.y - 30, plat.x + 8, plat.x + plat.w - 42, 105 + s * 18, false)
      );
    }

    if (level.bossLevel) {
      const bossPlat = this.platforms[3] || this.platforms[1];
      this.sentries.push(
        new FirewallSentry(99, bossPlat.x + 20, bossPlat.y - 46, bossPlat.x + 10, bossPlat.x + bossPlat.w - 64, 130, true)
      );
    }

    this.exitPos = {
      x: level.exitNode.x * w,
      y: level.exitNode.y * h
    };
  }

  startLevel(levelId, restoredState = null) {
    this.level = LEVELS.find((l) => l.id === levelId) || LEVELS[0];
    const diff = GAME_CONFIG.DIFFICULTY_PROFILES[this.saveSystem.data.settings.difficulty];
    const { w, h } = this.getViewSize();

    this.platforms = this.buildPlatforms(this.level, w, h);
    this.populateEntities(this.level, w, h);
    this.particles = new ParticleSystem();

    this.player = new RunnerPlayer(this.level.spawn.x * w, this.level.spawn.y * h);

    if (restoredState) {
      this.score = restoredState.score;
      this.restoredCount = restoredState.restoredCount;
      this.timeLeft = restoredState.timeLeft;
      this.player.hp = restoredState.hp;
      this.player.x = restoredState.px * w;
      this.player.y = restoredState.py * h;
    } else {
      this.score = 0;
      this.restoredCount = 0;
      this.timeLeft = Math.round(this.level.timeLimit * diff.timeScale);
    }

    this.shiftTimer = this.level.shiftInterval || 999;
    this.spawnTimer = diff.spawnInterval;
    this.state = "PLAYING";
    this.ui.showInGameControls();
    this.audio.startAmbience();
    this.showToast(`${this.level.code}: ${this.level.name}`);
  }

  showToast(text) {
    this.toastText = text;
    this.toastTimer = 2.4;
  }

  pause() {
    if (this.state !== "PLAYING") return;
    this.state = "PAUSED";
    this.input.left = false;
    this.input.right = false;
    this.ui.showPauseMenu();
  }

  openHowToPlay() {
    if (this.state === "PLAYING") {
      this.state = "PAUSED";
      this.input.left = false;
      this.input.right = false;
      this.ui.showHowToPlay(() => this.resume());
    }
  }

  resume() {
    if (this.state !== "PAUSED") return;
    this.state = "PLAYING";
    this.ui.showInGameControls();
  }

  quitToMenu(saveProgress = true) {
    const { w, h } = this.getViewSize();
    if (saveProgress && this.state !== "ENDED" && this.player) {
      this.saveSystem.saveSession({
        levelId: this.level.id,
        score: this.score,
        restoredCount: this.restoredCount,
        timeLeft: this.timeLeft,
        hp: this.player.hp,
        px: this.player.x / Math.max(1, w),
        py: this.player.y / Math.max(1, h)
      });
    }
    this.state = "MENU";
    this.ui.showMainMenu();
  }

  handlePointerDown() {
    if (this.state !== "PLAYING" || !this.player) return;
    this.performPulse();
  }

  handleKeyDown(code) {
    if (code === "Escape" || code === "KeyP") {
      if (this.state === "PLAYING") this.pause();
      else if (this.state === "PAUSED") this.resume();
      return;
    }
    if (code === "KeyH") {
      if (this.state === "PLAYING") this.openHowToPlay();
      return;
    }
    if (this.state !== "PLAYING" || !this.player) return;

    if (code === "ArrowLeft" || code === "KeyA") {
      this.input.left = true;
    } else if (code === "ArrowRight" || code === "KeyD") {
      this.input.right = true;
    } else if (code === "ArrowUp" || code === "KeyW" || code === "Space") {
      this.player.requestJump();
      this.audio.playJump();
    } else if (code === "ShiftLeft" || code === "ShiftRight") {
      if (this.player.triggerDash()) {
        this.audio.playDash();
        this.particles.emitBurst(this.player.x + this.player.w / 2, this.player.y + this.player.h / 2, "#67e8f9", 10);
      }
    } else if (code === "KeyF" || code === "KeyJ") {
      this.performPulse();
    }
  }

  handleKeyUp(code) {
    if (code === "ArrowLeft" || code === "KeyA") this.input.left = false;
    if (code === "ArrowRight" || code === "KeyD") this.input.right = false;
  }

  performPulse() {
    if (!this.player.triggerPulse()) return;
    this.audio.playPulse();
    const px = this.player.x + this.player.w / 2;
    const py = this.player.y + this.player.h / 2;
    this.particles.emitBurst(px, py, "#22d3ee", 14);

    for (const rec of this.records) {
      if (!rec.active) continue;
      const dist = Math.hypot(rec.x - px, rec.y - py);
      if (dist <= GAME_CONFIG.PULSE_RADIUS && rec.corrupted) {
        rec.purged = true;
        this.score += 150;
        this.particles.emitBurst(rec.x, rec.y, "#fb7185", 16);
        this.showToast("CORRUPTED ENTRY PURGED! +150");
        this.saveSystem.unlockAchievement("purge_virus");
      }
    }

    for (const s of this.sentries) {
      if (!s.alive) continue;
      const sx = s.x + s.w / 2;
      const sy = s.y + s.h / 2;
      const dist = Math.hypot(sx - px, sy - py);
      if (dist <= GAME_CONFIG.PULSE_RADIUS + 20) {
        const defeated = s.takePulseHit(1);
        this.particles.emitBurst(sx, sy, "#f0abfc", 14);
        if (defeated) {
          this.score += s.isBoss ? 600 : 220;
          this.showToast(s.isBoss ? "CORE FIREWALL NEUTRALIZED! +600" : "SENTRY PURGED! +220");
          this.saveSystem.unlockAchievement("purge_virus");
        }
      }
    }
  }

  update(dt) {
    if (this.state !== "PLAYING" || !this.player) return;
    const { w, h } = this.getViewSize();
    const diff = GAME_CONFIG.DIFFICULTY_PROFILES[this.saveSystem.data.settings.difficulty];

    this.timeLeft -= dt;
    if (this.timeLeft <= 0) {
      this.timeLeft = 0;
      this.finishGame(false, "COUNTDOWN EXPIRED");
      return;
    }

    if (this.level.movingPlatforms) {
      for (let i = 1; i < this.platforms.length; i++) {
        const p = this.platforms[i];
        p.phase += dt * p.speed;
        p.x = p.baseX + Math.sin(p.phase) * p.moveX;
        p.y = p.baseY + Math.cos(p.phase) * p.moveY;
      }
    }

    if (this.level.shiftInterval > 0) {
      this.shiftTimer -= dt;
      if (this.shiftTimer <= 0) {
        this.shiftTimer = this.level.shiftInterval;
        this.audio.playShift();
        this.showToast("STAGE GEOMETRY SHIFTED!");
        for (let i = 1; i < this.platforms.length; i++) {
          const p = this.platforms[i];
          const jitter = (Math.random() - 0.5) * 44;
          p.baseY = Math.max(h * 0.25, Math.min(h * 0.72, p.baseY + jitter));
        }
      }
    }

    this.player.update(dt, this.input, this.platforms, w, h);
    if (this.player.hp <= 0) {
      this.finishGame(false, "RUNNER OFFLINE");
      return;
    }

    for (const rec of this.records) {
      rec.update(dt);
      if (!rec.active) continue;
      const px = this.player.x + this.player.w / 2;
      const py = this.player.y + this.player.h / 2;
      if (Math.hypot(rec.x - px, rec.y - py) < rec.radius + 18) {
        if (rec.corrupted) {
          rec.purged = true;
          const damaged = this.player.takeDamage(GAME_CONFIG.CORRUPTION_CONTACT_DAMAGE);
          if (damaged) {
            this.audio.playDamage();
            this.shakeTimer = 0.28;
            this.particles.emitBurst(rec.x, rec.y, "#f43f5e", 16);
            this.showToast("CORRUPTED DATA HIT! USE PULSE (F) TO PURGE");
          }
        } else {
          rec.restored = true;
          this.restoredCount++;
          this.score += Math.round(200 * diff.scoreScale);
          this.audio.playRestore();
          this.particles.emitBurst(rec.x, rec.y, "#10b981", 16);
          this.showToast(`RECORD RESTORED (${this.restoredCount}/${this.level.recordsToRestore})`);
          this.saveSystem.unlockAchievement("first_restore");
        }
      }
    }

    this.spawnTimer -= dt;
    if (this.spawnTimer <= 0) {
      this.spawnTimer = diff.spawnInterval;
      const activeCount = this.records.filter((r) => r.active).length;
      if (activeCount < 10) {
        const plat = this.platforms[1 + Math.floor(Math.random() * (this.platforms.length - 1))];
        const rx = plat.x + 24 + Math.random() * Math.max(20, plat.w - 48);
        const ry = plat.y - 24;
        this.records.push(new DataRecord(Date.now() + Math.random(), rx, ry, Math.random() < 0.35));
      }
    }

    const px = this.player.x + this.player.w / 2;
    const py = this.player.y + this.player.h / 2;
    for (const s of this.sentries) {
      s.update(dt, px, py, diff.enemySpeed);
      if (!s.alive) continue;
      const overlap =
        this.player.x < s.x + s.w - 4 &&
        this.player.x + this.player.w > s.x + 4 &&
        this.player.y < s.y + s.h - 4 &&
        this.player.y + this.player.h > s.y + 4;
      if (overlap && this.player.takeDamage(GAME_CONFIG.SENTRY_CONTACT_DAMAGE)) {
        this.audio.playDamage();
        this.shakeTimer = 0.32;
        this.showToast("FIREWALL SENTRY IMPACT!");
      }
    }

    const exitReady = this.restoredCount >= this.level.recordsToRestore;
    if (exitReady && Math.hypot(px - this.exitPos.x, py - this.exitPos.y) < 38) {
      this.score += Math.round(this.timeLeft * 15 * diff.scoreScale);
      this.finishGame(true, "EXTRACTION COMPLETE");
      return;
    }

    if (this.score >= 3000) {
      this.saveSystem.unlockAchievement("high_score");
    }

    this.particles.update(dt);
    if (this.shakeTimer > 0) this.shakeTimer -= dt;
    if (this.toastTimer > 0) this.toastTimer -= dt;
  }

  finishGame(victory, reason) {
    this.state = "ENDED";
    let stars = 0;
    if (victory) {
      this.audio.playVictory();
      stars = this.saveSystem.recordLevelClear(this.level.id, this.score, this.player.hp);
      if (this.level.id === 1) this.saveSystem.unlockAchievement("lvl1_clear");
      if (this.level.id === 2) this.saveSystem.unlockAchievement("lvl2_clear");
      if (this.player.hp >= 100) this.saveSystem.unlockAchievement("full_integrity");
    } else {
      this.audio.playGameOver();
      this.saveSystem.clearSession();
    }

    this.ui.showEndScreen({
      victory,
      reason,
      level: this.level,
      score: this.score,
      restoredCount: this.restoredCount,
      hp: this.player ? this.player.hp : 0,
      stars
    });
  }

  draw() {
    const { ctx } = this;
    const { w, h } = this.getViewSize();

    ctx.save();
    if (this.shakeTimer > 0 && this.saveSystem.data.settings.screenShake) {
      const mag = this.shakeTimer * 16;
      ctx.translate((Math.random() - 0.5) * mag, (Math.random() - 0.5) * mag);
    }

    const bgGrad = ctx.createLinearGradient(0, 0, 0, h);
    bgGrad.addColorStop(0, this.level.theme.skyTop);
    bgGrad.addColorStop(1, this.level.theme.skyBottom);
    ctx.fillStyle = bgGrad;
    ctx.fillRect(0, 0, w, h);

    ctx.strokeStyle = this.level.theme.gridColor;
    ctx.lineWidth = 1;
    for (let gx = 0; gx < w; gx += 48) {
      ctx.beginPath();
      ctx.moveTo(gx, 0);
      ctx.lineTo(gx, h);
      ctx.stroke();
    }
    for (let gy = 0; gy < h; gy += 48) {
      ctx.beginPath();
      ctx.moveTo(0, gy);
      ctx.lineTo(w, gy);
      ctx.stroke();
    }

    if (this.state === "MENU") {
      ctx.restore();
      return;
    }

    for (const plat of this.platforms) {
      ctx.fillStyle = "#0b192e";
      ctx.strokeStyle = this.level.theme.accent;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(plat.x, plat.y, plat.w, plat.h, 5);
      ctx.fill();
      ctx.stroke();
    }

    const exitReady = this.restoredCount >= this.level.recordsToRestore;
    ctx.save();
    ctx.strokeStyle = exitReady ? "#34d399" : "#64748b";
    ctx.fillStyle = exitReady ? "rgba(16, 185, 129, 0.2)" : "rgba(30, 41, 59, 0.45)";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(this.exitPos.x, this.exitPos.y, 26, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = exitReady ? "#a7f3d0" : "#94a3b8";
    ctx.font = "bold 10px monospace";
    ctx.textAlign = "center";
    ctx.fillText(exitReady ? "EXIT OPEN" : "LOCKED", this.exitPos.x, this.exitPos.y - 32);
    ctx.restore();

    this.records.forEach((r) => r.draw(ctx));
    this.sentries.forEach((s) => s.draw(ctx));
    if (this.player) this.player.draw(ctx);
    this.particles.draw(ctx);

    this.drawHUD(ctx, w, h);
    ctx.restore();
  }

  drawHUD(ctx, w, h) {
    ctx.fillStyle = "rgba(6, 13, 26, 0.92)";
    ctx.fillRect(0, 0, w, 62);
    ctx.strokeStyle = "rgba(34, 211, 238, 0.25)";
    ctx.beginPath();
    ctx.moveTo(0, 62);
    ctx.lineTo(w, 62);
    ctx.stroke();

    const hp = this.player ? this.player.hp : 0;
    ctx.fillStyle = "#cbd5e1";
    ctx.font = "bold 11px sans-serif";
    ctx.textAlign = "left";
    ctx.fillText(`RUNNER HP: ${Math.round(hp)}%`, 18, 21);

    ctx.fillStyle = "#1e293b";
    ctx.fillRect(18, 29, 165, 14);
    ctx.fillStyle = hp > 45 ? "#10b981" : "#f43f5e";
    ctx.fillRect(18, 29, 165 * (hp / 100), 14);

    ctx.textAlign = "center";
    ctx.fillStyle = "#e2e8f0";
    ctx.fillText(`${this.level.code} • TIME: ${this.timeLeft.toFixed(1)}s`, w * 0.42, 21);
    ctx.fillStyle = "#34d399";
    ctx.fillText(`RECORDS RESTORED: ${this.restoredCount}/${this.level.recordsToRestore}`, w * 0.42, 41);

    ctx.textAlign = "left";
    ctx.fillStyle = "#22d3ee";
    ctx.font = "bold 14px monospace";
    ctx.fillText(`SCORE: ${this.score}`, w * 0.62, 24);

    if (this.toastTimer > 0) {
      ctx.fillStyle = "rgba(10, 22, 42, 0.94)";
      ctx.strokeStyle = "#22d3ee";
      ctx.beginPath();
      ctx.roundRect(w / 2 - 215, 72, 430, 30, 8);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#e0f2fe";
      ctx.textAlign = "center";
      ctx.font = "bold 12px sans-serif";
      ctx.fillText(this.toastText, w / 2, 91);
    } else if (this.level.tutorial) {
      ctx.fillStyle = "#94a3b8";
      ctx.textAlign = "center";
      ctx.font = "12px sans-serif";
      ctx.fillText("TIP: Grab Green [REC] orbs to restore records • Press F / Click to Purge Red [ERR] orbs & sentries • Reach EXIT OPEN!", w / 2, 90);
    }

    ctx.fillStyle = "#64748b";
    ctx.textAlign = "center";
    ctx.font = "12px sans-serif";
    ctx.fillText("[A/D or Left/Right] Move  •  [W/Space] Jump  •  [Shift] Dash  •  [F / Click] Purge Pulse  •  [H] How to Play  •  [P] Pause", w / 2, h - 12);
  }
}
