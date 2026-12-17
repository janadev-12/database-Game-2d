export class DataRecord {
  constructor(id, x, y, corrupted = false) {
    this.id = id;
    this.x = x;
    this.y = y;
    this.radius = 15;
    this.corrupted = corrupted;
    this.restored = false;
    this.purged = false;
    this.bobPhase = Math.random() * Math.PI * 2;
  }

  get active() {
    return !this.restored && !this.purged;
  }

  update(dt) {
    this.bobPhase += dt * 3.8;
  }

  draw(ctx) {
    if (!this.active) return;
    ctx.save();
    const y = this.y + Math.sin(this.bobPhase) * 4;
    const color = this.corrupted ? "#f43f5e" : "#10b981";
    const glow = this.corrupted ? "rgba(244, 63, 94, 0.28)" : "rgba(16, 185, 129, 0.28)";

    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(this.x, y, this.radius + 6, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = "#091324";
    ctx.strokeStyle = color;
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(this.x, y, this.radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = color;
    ctx.font = "bold 11px monospace";
    ctx.textAlign = "center";
    ctx.fillText(this.corrupted ? "ERR" : "REC", this.x, y + 4);
    ctx.restore();
  }
}
