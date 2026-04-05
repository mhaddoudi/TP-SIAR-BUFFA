// ─── SLITHER GAME — Steering Behaviors ────────────────────────────────────────
// States: 'start' | 'playing' | 'gameover'
// Behaviors used: Seek (player→mouse), Pursue (enemy→player), Wander (enemy idle)
// ─────────────────────────────────────────────────────────────────────────────

const CANVAS_W    = 1000;
const CANVAS_H    = 720;
const FOOD_TARGET = 65;   // pellets to maintain on map
const ENEMY_COUNT = 6;    // number of enemy snakes

let player;
let enemies   = [];
let foods     = [];
let particles = [];

let gameState = 'start';
let highScore = 0;

// ── Setup ──────────────────────────────────────────────────────────────────────
function setup() {
  createCanvas(CANVAS_W, CANVAS_H);
  textFont('monospace');
}

function initGame() {
  player  = new PlayerSnake(CANVAS_W / 2, CANVAS_H / 2);
  enemies = [];
  foods   = [];
  particles = [];

  spawnEnemies(ENEMY_COUNT);
  spawnFood(FOOD_TARGET);
}

function spawnEnemies(n) {
  for (let i = 0; i < n; i++) {
    let x, y;
    do {
      x = random(100, CANVAS_W - 100);
      y = random(100, CANVAS_H - 100);
    } while (dist(x, y, CANVAS_W / 2, CANVAS_H / 2) < 250);
    enemies.push(new EnemySnake(x, y));
  }
}

function spawnFood(n) {
  for (let i = 0; i < n; i++) {
    foods.push(new Food(random(20, CANVAS_W - 20), random(20, CANVAS_H - 20), 1));
  }
}

// ── Main loop ──────────────────────────────────────────────────────────────────
function draw() {
  if (gameState === 'start')    { drawStartScreen(); return; }
  if (gameState === 'gameover') { drawGameOverScreen(); return; }

  drawBackground();

  // Food
  for (let f of foods) f.show();

  // Enemies
  for (let e of enemies) {
    if (!e.alive) continue;
    e.applyBehaviors(player);
    e.update();
    e.show();
  }

  // Player
  if (player.alive) {
    player.handleInput(mouseX, mouseY);
    player.update();
  }
  player.show();

  // Particles
  updateParticles();

  // Collisions & game logic (only when playing)
  if (player.alive) resolveCollisions();

  // Refill food
  foods = foods.filter(f => f.alive);
  while (foods.length < FOOD_TARGET) spawnFood(1);

  // Respawn dead enemies away from player
  enemies = enemies.filter(e => e.alive);
  while (enemies.length < ENEMY_COUNT) {
    let x, y;
    do {
      x = random(100, CANVAS_W - 100);
      y = random(100, CANVAS_H - 100);
    } while (dist(x, y, player.pos.x, player.pos.y) < 300);
    enemies.push(new EnemySnake(x, y));
  }

  drawHUD();

  if (!player.alive) gameState = 'gameover';
}

// ── Collisions ─────────────────────────────────────────────────────────────────
function resolveCollisions() {
  // Player eats food
  for (let f of foods) {
    if (f.checkEat(player.pos, player.r)) {
      player.grow(2);
      player.score += f.value;
      spawnFloatText('+' + f.value, f.pos.x, f.pos.y, [150, 255, 150]);
    }
  }

  // Player head hits enemy body → player dies
  for (let e of enemies) {
    if (!e.alive) continue;
    if (player.hitsSnakeBody(e)) {
      player.die();
      spawnBurstParticles(player.pos.x, player.pos.y, player.baseColor, 30);
      highScore = max(highScore, player.score);
      return;
    }
  }

  // Enemy head hits player body → enemy dies, drops food
  for (let e of enemies) {
    if (!e.alive) continue;
    if (e.hitsSnakeBody(player)) {
      let drops = e.dropFood();
      foods.push(...drops);
      player.score += max(1, floor(e.segCount / 4));
      spawnFloatText('+' + max(1, floor(e.segCount / 4)), e.pos.x, e.pos.y, [255, 220, 80]);
      spawnBurstParticles(e.pos.x, e.pos.y, e.baseColor, 20);
      e.die();
    }
  }

  // Enemy eats normal food (they grow too, makes them tougher over time)
  for (let e of enemies) {
    if (!e.alive) continue;
    for (let f of foods) {
      if (f.value === 1 && f.checkEat(e.pos, e.r)) {
        e.grow(1);
      }
    }
  }
}

// ── Background — dot grid (slither.io style) ──────────────────────────────────
function drawBackground() {
  background(12, 14, 22);
  // Dot grid
  let gridSize = 30;
  let ox = (frameCount * 0) % gridSize; // static grid
  stroke(255, 255, 255, 14);
  strokeWeight(1.5);
  for (let x = ox; x < width + gridSize; x += gridSize) {
    for (let y = 0; y < height; y += gridSize) {
      point(x, y);
    }
  }
  noStroke();
}

// ── HUD ────────────────────────────────────────────────────────────────────────
function drawHUD() {
  // Top-left score
  push();
  noStroke();
  fill(0, 0, 0, 100); rect(6, 6, 200, 64, 6);
  fill(60, 220, 100, 220); textSize(11); textAlign(LEFT, TOP);
  text('SCORE',  14, 13);
  fill(255); textSize(22);
  text(player.score, 14, 27);
  fill(130, 130, 160); textSize(9);
  text('LONGUEUR : ' + player.segCount, 14, 56);
  pop();

  // Top-right — enemy count, length
  push();
  noStroke();
  fill(0, 0, 0, 100); rect(width - 170, 6, 164, 44, 6);
  fill(220, 130, 50); textSize(9); textAlign(LEFT, TOP);
  text('SERPENTS :  ' + enemies.filter(e => e.alive).length, width - 162, 13);
  fill(130, 130, 160); textSize(9);
  text('BEST : ' + highScore, width - 162, 30);
  pop();

  // Boost hint (bottom centre, only when long enough)
  if (player.segCount > 12) {
    push();
    noStroke();
    let alpha = player.boosting ? 200 : 80;
    fill(255, 255, 255, alpha);
    textSize(9); textAlign(CENTER, BOTTOM);
    text('[CLIC] BOOST — coûte de la longueur', width / 2, height - 8);
    pop();
  }

  // Red flash border when player was recently hit by trap/enemy proximity
  if (!player.alive) {
    noStroke(); fill(255, 0, 0, 40);
    rect(0, 0, width, height);
  }
}

// ── Screens ───────────────────────────────────────────────────────────────────
function drawStartScreen() {
  background(12, 14, 22);

  // Dot grid
  stroke(255, 255, 255, 12); strokeWeight(1.5);
  for (let x = 0; x < width; x += 30)
    for (let y = 0; y < height; y += 30)
      point(x, y);
  noStroke();

  // Demo snakes drifting in bg
  _drawDemoSnakes();

  // Panel
  noStroke(); fill(0, 0, 0, 180);
  rectMode(CENTER);
  rect(width / 2, height / 2, 440, 280, 16);
  rectMode(CORNER);

  // Title
  let pulse = 0.8 + sin(frameCount * 0.05) * 0.2;
  fill(60, 220 * pulse, 100 * pulse); textSize(48); textAlign(CENTER, CENTER);
  text('SLITHER', width / 2, height / 2 - 80);
  fill(200, 200, 220, 160); textSize(16);
  text('Steering Behaviors Edition', width / 2, height / 2 - 38);

  // Instructions
  fill(200, 200, 220); textSize(12);
  text('🐍  Suis la souris pour diriger ton serpent', width / 2, height / 2 + 10);
  text('🍎  Mange des billes pour grandir', width / 2, height / 2 + 32);
  text('💀  Touche un corps ennemi → mort', width / 2, height / 2 + 54);
  text('⚡  Clic gauche = BOOST (coûte de la taille)', width / 2, height / 2 + 76);

  // Start prompt
  let blink = frameCount % 60 < 40;
  if (blink) {
    fill(60, 255, 120); textSize(15);
    text('— Appuie sur ENTRÉE pour jouer —', width / 2, height / 2 + 115);
  }
}

function drawGameOverScreen() {
  // Draw the last frame of the scene behind
  drawBackground();
  for (let f of foods) f.show();
  for (let e of enemies) { if (e.alive) e.show(); }
  updateParticles();

  noStroke(); fill(0, 0, 0, 170);
  rectMode(CENTER);
  rect(width / 2, height / 2, 380, 240, 14);
  rectMode(CORNER);

  fill(255, 60, 60); textSize(42); textAlign(CENTER, CENTER);
  text('MORT', width / 2, height / 2 - 65);

  fill(200, 200, 220); textSize(14);
  text('Score    :  ' + player.score, width / 2, height / 2 - 10);
  text('Longueur :  ' + player.segCount + ' segments', width / 2, height / 2 + 15);
  text('Meilleur :  ' + highScore, width / 2, height / 2 + 40);

  let blink = frameCount % 60 < 40;
  if (blink) {
    fill(255, 200, 60); textSize(13);
    text('— ENTRÉE pour rejouer —', width / 2, height / 2 + 85);
  }
}

// ── Simple animated demo snakes on start screen ───────────────────────────────
let _demoData = null;
function _drawDemoSnakes() {
  if (!_demoData) {
    _demoData = [];
    let cols = [[220,60,60],[40,160,220],[160,60,220],[220,130,40]];
    for (let i = 0; i < 4; i++) {
      _demoData.push({
        x: random(width), y: random(height),
        angle: random(TWO_PI),
        col: cols[i],
        trail: [],
      });
    }
  }
  for (let d of _demoData) {
    d.angle += sin(frameCount * 0.02 + d.x * 0.01) * 0.04;
    let sp = 1.8;
    d.x = (d.x + cos(d.angle) * sp + width)  % width;
    d.y = (d.y + sin(d.angle) * sp + height) % height;
    d.trail.unshift({ x: d.x, y: d.y });
    if (d.trail.length > 180) d.trail.length = 180;
    let [cr, cg, cb] = d.col;
    noStroke();
    for (let i = 0; i < d.trail.length; i++) {
      let t = i / d.trail.length;
      let sz = lerp(18, 7, t);
      fill(cr, cg, cb, lerp(100, 0, t));
      circle(d.trail[i].x, d.trail[i].y, sz);
    }
  }
}

// ── Particles ─────────────────────────────────────────────────────────────────
function spawnBurstParticles(x, y, col, n = 20) {
  let [cr, cg, cb] = col;
  for (let i = 0; i < n; i++) {
    let a  = random(TWO_PI);
    let sp = random(1.5, 5.5);
    particles.push({
      x, y,
      vx: cos(a) * sp, vy: sin(a) * sp,
      cr, cg, cb,
      life: floor(random(30, 60)),
      maxLife: 50,
      r: random(3, 7),
    });
  }
}

function spawnFloatText(txt, x, y, col) {
  let [cr, cg, cb] = col;
  particles.push({
    type: 'text', txt, x, y,
    vy: -1.2, cr, cg, cb,
    life: 50, maxLife: 50,
  });
}

function updateParticles() {
  for (let i = particles.length - 1; i >= 0; i--) {
    let p = particles[i];
    p.life--;
    if (p.life <= 0) { particles.splice(i, 1); continue; }

    let fade = p.life / p.maxLife;
    if (p.type === 'text') {
      p.y += p.vy;
      noStroke(); fill(p.cr, p.cg, p.cb, 255 * fade);
      textSize(11); textAlign(CENTER, CENTER);
      text(p.txt, p.x, p.y);
    } else {
      p.x  += p.vx; p.y += p.vy; p.vy += 0.08;
      noStroke(); fill(p.cr, p.cg, p.cb, 200 * fade);
      circle(p.x, p.y, p.r * 2 * fade);
    }
  }
}

// ── Key input ─────────────────────────────────────────────────────────────────
function keyPressed() {
  if (key === 'Enter' || keyCode === ENTER) {
    if (gameState === 'start' || gameState === 'gameover') {
      initGame();
      gameState = 'playing';
    }
  }
}
