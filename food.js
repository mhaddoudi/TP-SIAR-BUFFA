// ─── Food ──────────────────────────────────────────────────────────────────────
// value 1 = normal pellet (green tones)
// value 2 = enemy death drop (warm glow, larger, worth more)
class Food {
  constructor(x, y, value = 1) {
    this.pos    = createVector(x, y);
    this.value  = value;
    this.alive  = true;
    this.r      = value > 1 ? 7 : 5;
    this._phase = random(TWO_PI);

    if (value > 1) {
      // Warm drop from dead enemy
      let h = random([
        [255, 210, 60],   // gold
        [255, 130, 50],   // orange
        [220, 80,  255],  // violet
      ]);
      this._col = h;
    } else {
      // Normal food — greens / teals / blues
      let h = random([
        [80,  255, 120],
        [60,  220, 255],
        [180, 255, 80 ],
        [255, 240, 80 ],
      ]);
      this._col = h;
    }
  }

  checkEat(headPos, headR) {
    if (!this.alive) return false;
    if (headPos.dist(this.pos) < headR + this.r) {
      this.alive = false;
      return true;
    }
    return false;
  }

  show() {
    if (!this.alive) return;
    let [cr, cg, cb] = this._col;
    let fl = 0.65 + sin(frameCount * 0.09 + this._phase) * 0.35;

    noStroke();
    // Outer glow
    fill(cr, cg, cb, 18 * fl); circle(this.pos.x, this.pos.y, this.r * 5);
    fill(cr, cg, cb, 50 * fl); circle(this.pos.x, this.pos.y, this.r * 3);
    // Core
    fill(cr, cg, cb);           circle(this.pos.x, this.pos.y, this.r * 2);
    // Shine
    fill(255, 255, 255, 200);   circle(this.pos.x - this.r * 0.3, this.pos.y - this.r * 0.3, this.r * 0.55);
  }
}
