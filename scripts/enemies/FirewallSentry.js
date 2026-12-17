export class FirewallSentry {
  constructor(id, x, y, minX, maxX, speed = 110, isBoss = false) {
    this.id = id;
    this.x = x;
    this.y = y;
    this.w = isBoss ? 54 : 34;
    this.h = isBoss ? 46 : 30;
    this.minX = minX;
    this.maxX = maxX;
    this.speed = speed;
    this.dir = 1;
    this.hp = isBoss ? 5 : 2;
    this.maxHp = this.hp;
    this.isBoss = isBoss;
    this.hitFlash = 0;
    this.alive = true;
    this.phase = Math.random() * Math.PI * 2;
  }

  takePulseHit(dmg = 1) {
    this.hp -= dmg;
    this.hitFlash = 0.25;
    if (this.hp <= 0) {
      this.alive = false;
      return true;
    }
    return false;
  }

  update(dt, playerX, playerY, speedScale = 1) {
    if (!this.alive) return;
    this.phase += dt * 4;
    this.hitFlash = Math.max(0, this.hitFlash - dt);

    const dx = playerX - (this.x + this.w / 2);
    const dy = playerY - (this.y + this.h / 2);
    const dist = Math.hypot(dx, dy);

    if (dist < 250) {
      this.dir = dx >= 0 ? 1 : -1;
    }

    this.x += this.dir * this.speed * speedScale * dt;
    if (this.x <= this.minX) {
      this.x = this.minX;
      this.dir = 1;
    } else if (this.x + this.w >= this.maxX) {
      this.x = this.maxX - this.w;
      this.dir = -1;
    }
  }

  draw(ctx) {
    if (!this.alive) return;
    ctx.save();
    const bobY = this.y + Math.sin(this.phase) * 3;
    ctx.fillStyle = this.hitFlash > 0 ? "#fde047" : this.isBoss ? "#9333ea" : "#be123c";
    ctx.strokeStyle = this.isBoss ? "#f0abfc" : "#fda4af";
    ctx.lineWidth = 2.2;

    ctx.beginPath();
    ctx.roundRect(this.x, bobY, this.w, this.h, 7);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = "#fff1f2";
    const eyeX = this.x + this.w / 2 + (this.dir > 0 ? 5 : -9);
    ctx.fillRect(eyeX, bobY + 9, 5, 5);

    if (this.isBoss) {
      ctx.fillStyle = "#f5d0fe";
      ctx.font = "bold 10px monospace";
      ctx.textAlign = "center";
      ctx.fillText(`CORE FIREWALL [${this.hp}/${this.maxHp}]`, this.x + this.w / 2, bobY - 6);
    }
    ctx.restore();
  }
}
