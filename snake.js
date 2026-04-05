// ─── SnakeBase — extends Vehicle ──────────────────────────────────────────────
// Shared trail system + rendering for player and enemy snakes.
class SnakeBase extends Vehicle {
  constructor(x, y) {
    super(x, y);
    this.alive       = true;
    this.r           = 10;        // head collision radius
    this.segCount    = 8;         // number of body segments rendered
    this.segSpacing  = 10;        // trail samples between each segment
    this._trail      = [];        // raw position ring buffer
    this.segments    = [];        // computed segment positions [{x,y}]
    this.baseColor   = [100, 220, 100];
  }

  // ── Trail update — call once per frame after moving ──────────────────────
  _updateTrail() {
    this._trail.unshift({ x: this.pos.x, y: this.pos.y });
    let maxLen = (this.segCount + 4) * this.segSpacing + 60;
    if (this._trail.length > maxLen) this._trail.length = maxLen;

    this.segments = [];
    for (let i = 1; i <= this.segCount; i++) {
      let idx = Math.round(i * this.segSpacing);
      if (idx < this._trail.length) this.segments.push(this._trail[idx]);
    }
  }

  grow(amount = 3) {
    this.segCount += amount;
  }

  die() { this.alive = false; }

  // ── Boundary: hard clamp so snake can't leave canvas ─────────────────────
  _clampToBounds() {
    this.pos.x = constrain(this.pos.x, this.r, width  - this.r);
    this.pos.y = constrain(this.pos.y, this.r, height - this.r);
  }

  // ── Collision: does THIS snake's head hit another snake's body? ──────────
  hitsSnakeBody(other) {
    for (let i = 2; i < other.segments.length; i++) {  // skip first 2 (near head)
      let s  = other.segments[i];
      let sr = map(i, 0, other.segCount, other.r * 0.9, other.r * 0.45);
      if (this.pos.dist(createVector(s.x, s.y)) < this.r * 0.8 + sr) return true;
    }
    return false;
  }

  // ── Drop food pellets at body segments ───────────────────────────────────
  dropFood() {
    let drops = [];
    for (let i = 0; i < this.segments.length; i += 2) {
      let s = this.segments[i];
      drops.push(new Food(
        s.x + random(-10, 10),
        s.y + random(-10, 10),
        2
      ));
    }
    return drops;
  }

  // ── Rendering — solid ribbon body ────────────────────────────────────────
  show() {
    let [cr, cg, cb] = this.baseColor;
    let trail  = this._trail;
    let maxIdx = min(trail.length - 2, this.segCount * this.segSpacing);
    if (maxIdx < 4) { if (this.alive) this._showHead(cr, cg, cb); return; }

    let step  = 3; // sample every N trail points for ribbon vertices
    let left  = [];
    let right = [];
    let mid   = []; // centerline + width info for details

    for (let i = 0; i <= maxIdx; i += step) {
      let t    = i / maxIdx;              // 0 = head, 1 = tail
      let w    = lerp(this.r * 1.05, this.r * 0.15, pow(t, 0.65));
      let pt   = trail[i];
      let next = trail[min(i + step, trail.length - 1)];

      // Direction from this point toward the tail
      let dx = next.x - pt.x, dy = next.y - pt.y;
      let mag = sqrt(dx * dx + dy * dy);
      if (mag < 0.001) continue;
      dx /= mag; dy /= mag;

      // Perpendicular (left and right offsets)
      let px = -dy, py = dx;
      left.push({ x: pt.x + px * w, y: pt.y + py * w });
      right.push({ x: pt.x - px * w, y: pt.y - py * w });
      mid.push({ x: pt.x, y: pt.y, t, w, px, py });
    }

    if (left.length < 3) { if (this.alive) this._showHead(cr, cg, cb); return; }

    let dr = cr * 0.55, dg = cg * 0.55, db = cb * 0.55; // dark edge color

    // ── Main ribbon — one solid filled polygon ────────────────────────────
    fill(cr, cg, cb);
    stroke(dr, dg, db); strokeWeight(1.4);
    beginShape();
    for (let p of left)                  vertex(p.x, p.y);
    for (let p of [...right].reverse())  vertex(p.x, p.y);
    endShape(CLOSE);

    // ── Spine highlight (bright stripe down the center) ───────────────────
    noFill();
    stroke(min(255, cr + 55), min(255, cg + 55), min(255, cb + 55), 85);
    strokeWeight(this.r * 0.45);
    beginShape();
    for (let m of mid) curveVertex(m.x, m.y);
    endShape();

    // ── Scale marks — short perpendicular dashes ──────────────────────────
    stroke(dr, dg, db, 130); strokeWeight(0.9);
    for (let i = 1; i < mid.length; i += 2) {
      let m = mid[i];
      if (m.w < 2.5) continue;
      let sw = m.w * 0.82;
      line(m.x + m.px * sw, m.y + m.py * sw,
           m.x - m.px * sw, m.y - m.py * sw);
    }

    // ── Head (drawn last so it sits on top) ───────────────────────────────
    if (this.alive) this._showHead(cr, cg, cb);
  }

  _showHead(cr, cg, cb) {
    let angle = this.vel.heading();
    push();
    translate(this.pos.x, this.pos.y);
    rotate(angle);

    // Shadow
    noStroke(); fill(0, 0, 0, 55);
    circle(2, 3, this.r * 2.6);

    // Head
    noStroke(); fill(cr, cg, cb);
    circle(0, 0, this.r * 2.6);

    // Shine
    fill(255, 255, 255, 70);
    circle(-this.r * 0.32, -this.r * 0.32, this.r * 0.9);

    // Eyes (side-by-side from the front)
    let ex = this.r * 0.55, ey = this.r * 0.46;
    for (let sy of [-ey, ey]) {
      fill(255);
      circle(ex, sy, this.r * 0.68);
      fill(20, 15, 35);
      circle(ex + this.r * 0.1, sy, this.r * 0.38);
      fill(255, 255, 255, 220);
      circle(ex, sy - this.r * 0.1, this.r * 0.15);
    }

    pop();
  }
}


// ─── PlayerSnake ───────────────────────────────────────────────────────────────
// Seeks mouse. Can't stop. Hold click to boost (costs body length).
class PlayerSnake extends SnakeBase {
  constructor(x, y) {
    super(x, y);
    this.maxSpeed   = 3.4;
    this.maxForce   = 0.30;
    this.baseColor  = [60, 220, 100];
    this.score      = 0;
    this.boosting   = false;
    // Initial velocity so the snake isn't stuck
    this.vel = createVector(this.maxSpeed, 0);
  }

  handleInput(mx, my) {
    let seekF = this.seek(createVector(mx, my));
    this.applyForce(seekF);
    this.boosting = mouseIsPressed && this.segCount > 12;
  }

  update() {
    // Boost
    if (this.boosting) {
      this.maxSpeed = 6.0;
      if (frameCount % 6 === 0) this.segCount = max(10, this.segCount - 1);
    } else {
      this.maxSpeed = 3.4;
    }

    this.vel.add(this.acc);
    this.vel.limit(this.maxSpeed);
    // Enforce minimum speed — can NEVER stop
    if (this.vel.mag() < 1.8) this.vel.setMag(1.8);
    this.pos.add(this.vel);
    this.acc.set(0, 0);

    this._clampToBounds();
    this._updateTrail();
  }
}


// ─── EnemySnake ────────────────────────────────────────────────────────────────
// Wanders randomly. Chases player when close. Varies in size and color.
class EnemySnake extends SnakeBase {
  constructor(x, y) {
    super(x, y);
    this.segCount  = floor(random(6, 18));
    this.maxSpeed  = random(1.8, 2.6);
    this.maxForce  = random(0.10, 0.16);
    this.detectionRange = random(160, 280);
    this._state    = 'wander';

    // Pick a distinct color palette
    this.baseColor = random([
      [220, 55,  55 ],   // red
      [220, 130, 40 ],   // orange
      [160, 55,  220],   // purple
      [40,  170, 220],   // cyan
      [220, 45,  140],   // pink
      [200, 220, 50 ],   // lime
    ]);

    this.vel = p5.Vector.random2D().mult(this.maxSpeed);
    // Wander params vary per snake for diversity
    this.wanderRadius  = random(20, 45);
    this.displaceRange = random(0.25, 0.5);
  }

  applyBehaviors(player) {
    let d = this.pos.dist(player.pos);

    if (d < this.detectionRange) {
      this._state = 'chase';
      let chaseF = this.pursue(player);
      chaseF.mult(1.6);
      this.applyForce(chaseF);
    } else {
      this._state = 'wander';
      this.applyForce(this.wander());
    }

    // Strong boundary repulsion
    let bF = this.boundaries(70);
    bF.mult(3);
    this.applyForce(bF);
  }

  update() {
    this.vel.add(this.acc);
    this.vel.limit(this.maxSpeed);
    if (this.vel.mag() < 0.9) this.vel.setMag(0.9);
    this.pos.add(this.vel);
    this.acc.set(0, 0);

    this._clampToBounds();
    this._updateTrail();
  }

  // Override head to show enraged eyes when chasing
  _showHead(cr, cg, cb) {
    let angle = this.vel.heading();
    push();
    translate(this.pos.x, this.pos.y);
    rotate(angle);

    noStroke(); fill(0, 0, 0, 55);
    circle(2, 3, this.r * 2.6);

    noStroke(); fill(cr, cg, cb);
    circle(0, 0, this.r * 2.6);

    fill(255, 255, 255, 70);
    circle(-this.r * 0.32, -this.r * 0.32, this.r * 0.9);

    let ex = this.r * 0.55, ey = this.r * 0.46;
    let chasing = this._state === 'chase';
    for (let sy of [-ey, ey]) {
      // Enraged = red eyes
      fill(chasing ? color(255, 50, 50) : color(255));
      circle(ex, sy, this.r * 0.68);
      fill(20, 15, 35);
      circle(ex + this.r * 0.1, sy, this.r * 0.38);
      if (chasing) {
        // Angry brow
        stroke(180, 0, 0); strokeWeight(1.2);
        line(ex - this.r*0.2, sy - ey*0.6, ex + this.r*0.3, sy - ey*0.9);
        noStroke();
      } else {
        fill(255, 255, 255, 220);
        circle(ex, sy - this.r * 0.1, this.r * 0.15);
      }
    }

    pop();
  }
}
