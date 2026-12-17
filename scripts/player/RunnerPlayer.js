import { GAME_CONFIG } from "../../settings/config.js";

export class RunnerPlayer {
  constructor(x, y) {
    this.x = x;
    this.y = y;
    this.w = 32;
    this.h = 42;
    this.vx = 0;
    this.vy = 0;
    this.hp = GAME_CONFIG.PLAYER_MAX_HP;
    this.maxHp = GAME_CONFIG.PLAYER_MAX_HP;
    this.facing = 1;
    this.grounded = false;
    this.coyoteTimer = 0;
    this.jumpBufferTimer = 0;
    this.dashTimer = 0;
    this.dashCooldown = 0;
    this.pulseCooldown = 0;
    this.pulseAnimTimer = 0;
    this.invulnTimer = 0;
    this.animTime = 0;
  }

  requestJump() {
    this.jumpBufferTimer = 0.14;
  }

  triggerDash() {
    if (this.dashCooldown <= 0 && this.dashTimer <= 0) {
      this.dashTimer = GAME_CONFIG.DASH_DURATION;
      this.dashCooldown = GAME_CONFIG.DASH_COOLDOWN;
      this.invulnTimer = Math.max(this.invulnTimer, 0.22);
      return true;
    }
    return false;
  }

  triggerPulse() {
    if (this.pulseCooldown <= 0) {
      this.pulseCooldown = GAME_CONFIG.PULSE_COOLDOWN;
      this.pulseAnimTimer = 0.28;
      return true;
    }
    return false;
  }

  takeDamage(amount) {
    if (this.invulnTimer > 0) return false;
    this.hp = Math.max(0, this.hp - amount);
    this.invulnTimer = 0.9;
    this.vy = -260;
    return true;
  }

  heal(amount) {
    this.hp = Math.min(this.maxHp, this.hp + amount);
  }

  update(dt, input, platforms, worldW, worldH) {
    this.animTime += dt * 10;
    this.dashCooldown = Math.max(0, this.dashCooldown - dt);
    this.pulseCooldown = Math.max(0, this.pulseCooldown - dt);
    this.pulseAnimTimer = Math.max(0, this.pulseAnimTimer - dt);
    this.invulnTimer = Math.max(0, this.invulnTimer - dt);
    this.jumpBufferTimer = Math.max(0, this.jumpBufferTimer - dt);

    if (this.grounded) {
      this.coyoteTimer = 0.12;
    } else {
      this.coyoteTimer = Math.max(0, this.coyoteTimer - dt);
    }

    const moveDir = (input.right ? 1 : 0) - (input.left ? 1 : 0);
    if (moveDir !== 0) {
      this.facing = moveDir;
    }

    if (this.dashTimer > 0) {
      this.dashTimer -= dt;
      this.vx = this.facing * GAME_CONFIG.DASH_SPEED;
      this.vy = 0;
    } else {
      this.vx = moveDir * GAME_CONFIG.PLAYER_SPEED;
      this.vy = Math.min(920, this.vy + GAME_CONFIG.GRAVITY * dt);

      if (this.jumpBufferTimer > 0 && this.coyoteTimer > 0) {
        this.vy = GAME_CONFIG.PLAYER_JUMP_VELOCITY;
        this.grounded = false;
        this.coyoteTimer = 0;
        this.jumpBufferTimer = 0;
      }
    }

    this.x += this.vx * dt;
    this.x = Math.max(20, Math.min(worldW - this.w - 20, this.x));

    const prevBottom = this.y + this.h;
    this.y += this.vy * dt;
    this.grounded = false;

    if (this.vy >= 0) {
      for (const plat of platforms) {
        const withinX = this.x + this.w - 6 > plat.x && this.x + 6 < plat.x + plat.w;
        const crossedTop = prevBottom <= plat.y + 14 && this.y + this.h >= plat.y;
        if (withinX && crossedTop) {
          this.y = plat.y - this.h;
          this.vy = 0;
          this.grounded = true;
          break;
        }
      }
    }

    if (this.y > worldH + 40) {
      this.y = 80;
      this.x = 120;
      this.vy = 0;
      this.takeDamage(15);
    }
  }

  draw(ctx) {
    ctx.save();
    if (this.invulnTimer > 0 && Math.floor(this.invulnTimer * 18) % 2 === 0) {
      ctx.globalAlpha = 0.45;
    }

    if (this.pulseAnimTimer > 0) {
      const progress = 1 - this.pulseAnimTimer / 0.28;
      const radius = 20 + progress * GAME_CONFIG.PULSE_RADIUS;
      ctx.strokeStyle = `rgba(34, 211, 238, ${1 - progress})`;
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(this.x + this.w / 2, this.y + this.h / 2, radius, 0, Math.PI * 2);
      ctx.stroke();
    }

    const cx = this.x + this.w / 2;
    const stride = this.grounded && Math.abs(this.vx) > 10 ? Math.sin(this.animTime) * 6 : 0;

    ctx.strokeStyle = "#67e8f9";
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(cx - 6, this.y + this.h - 10);
    ctx.lineTo(cx - 6 - stride, this.y + this.h);
    ctx.moveTo(cx + 6, this.y + this.h - 10);
    ctx.lineTo(cx + 6 + stride, this.y + this.h);
    ctx.stroke();

    ctx.fillStyle = "#0f172a";
    ctx.strokeStyle = "#22d3ee";
    ctx.lineWidth = 2.2;
    ctx.beginPath();
    ctx.roundRect(this.x + 4, this.y + 10, this.w - 8, this.h - 20, 6);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#0891b2";
    ctx.strokeStyle = "#a5f3fc";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(this.x + 5, this.y, this.w - 10, 15, 5);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#fef08a";
    const visorX = this.facing > 0 ? cx + 2 : cx - 10;
    ctx.fillRect(visorX, this.y + 5, 8, 4);

    ctx.restore();
  }
}
