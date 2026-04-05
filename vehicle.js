// ─── Vehicle — base class (steering behaviors) ────────────────────────────────
// Behaviours used in this game: Seek, Pursue, Wander, Boundaries
class Vehicle {
  static debug = false;

  constructor(x, y) {
    this.pos      = createVector(x, y);
    this.vel      = createVector(0, 0);
    this.acc      = createVector(0, 0);
    this.maxSpeed = 3;
    this.maxForce = 0.15;
    this.r        = 12;

    // Wander params (Craig Reynolds)
    this.distanceCercle = 60;
    this.wanderRadius   = 30;
    this.wanderTheta    = -PI / 2;
    this.displaceRange  = 0.35;
  }

  // ── SEEK ──────────────────────────────────────────────────────────────────
  seek(target, arrival = false) {
    let force = p5.Vector.sub(target, this.pos);
    let desiredSpeed = this.maxSpeed;
    if (arrival) {
      let d = force.mag();
      if (d < 100) desiredSpeed = map(d, 0, 100, 0, this.maxSpeed);
    }
    force.setMag(desiredSpeed);
    force.sub(this.vel);
    force.limit(this.maxForce);
    return force;
  }

  // ── PURSUE ────────────────────────────────────────────────────────────────
  pursue(vehicle) {
    let target = vehicle.pos.copy();
    let pred   = vehicle.vel.copy().mult(8);
    target.add(pred);
    return this.seek(target);
  }

  // ── WANDER ────────────────────────────────────────────────────────────────
  wander() {
    let pointDevant = this.vel.copy();
    if (pointDevant.mag() < 0.01) pointDevant = createVector(1, 0);
    pointDevant.setMag(this.distanceCercle);
    pointDevant.add(this.pos);

    let theta = this.wanderTheta + this.vel.heading();
    let circ  = createVector(
      this.wanderRadius * cos(theta),
      this.wanderRadius * sin(theta)
    );
    circ.add(pointDevant);
    this.wanderTheta += random(-this.displaceRange, this.displaceRange);

    let force = p5.Vector.sub(circ, this.pos);
    force.setMag(this.maxForce);
    return force;
  }

  // ── BOUNDARIES ────────────────────────────────────────────────────────────
  boundaries(margin = 60) {
    let desired = null;
    if      (this.pos.x < margin)          desired = createVector( this.maxSpeed, this.vel.y);
    else if (this.pos.x > width  - margin) desired = createVector(-this.maxSpeed, this.vel.y);
    if      (this.pos.y < margin)          desired = createVector(this.vel.x,  this.maxSpeed);
    else if (this.pos.y > height - margin) desired = createVector(this.vel.x, -this.maxSpeed);
    if (desired) {
      desired.setMag(this.maxSpeed);
      let f = p5.Vector.sub(desired, this.vel);
      f.limit(this.maxForce);
      return f;
    }
    return createVector(0, 0);
  }

  // ── PHYSICS ───────────────────────────────────────────────────────────────
  applyForce(f) { this.acc.add(f); }

  update() {
    this.vel.add(this.acc);
    this.vel.limit(this.maxSpeed);
    this.pos.add(this.vel);
    this.acc.set(0, 0);
  }

  show() {
    push();
    stroke(255); strokeWeight(2); fill(255);
    translate(this.pos.x, this.pos.y);
    rotate(this.vel.heading());
    triangle(-this.r, -this.r / 2, -this.r, this.r / 2, this.r, 0);
    pop();
  }
}
