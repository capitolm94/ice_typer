'use strict';
// ============================================================
//  ICE TYPER  —  SNES-Style Hockey Typing Game
//  game.js — Complete game engine
// ============================================================

// ── Canvas Setup ─────────────────────────────────────────────
const canvas  = document.getElementById('gameCanvas');
const ctx     = canvas.getContext('2d');
const CW = 640, CH = 320;  // canvas dimensions

// Disable anti-aliasing for pixel-art look
ctx.imageSmoothingEnabled = false;

// ── Palette ──────────────────────────────────────────────────
const C = {
  iceLight:  '#C8ECFF', iceMid: '#B0D8F0', iceDark: '#8BBCD8',
  boards:    '#EEEEEE', boardsDark: '#BBBBBB',
  redLine:   '#CC0000', blueLine: '#0044CC',
  netWhite:  '#DDDDDD', netBack: '#E8E8E8',
  goalRed:   '#FF4400',
  creaseBlue:'#AACCFF',
  ice:       '#C8ECFF',
  jerseyRed: '#CC2200', jerseyRed2: '#991100',
  jerseyBlu: '#0022CC', jerseyBlu2: '#001188',
  helmetR:   '#AA1100', helmetB:   '#001199',
  pantsR:    '#880000', pantsB:    '#000077',
  skin:      '#FFCC88', skinDark: '#EEB866',
  stick:     '#8B4513', stickBlade: '#CCAA66',
  skate:     '#AAAAAA', skateBlade: '#DDDDEE',
  puck:      '#111111', puckEdge: '#333333',
  glass:     'rgba(180,220,255,0.18)',
  white:     '#FFFFFF', black: '#000000',
  yellow:    '#FFDD00', gold: '#FFD700',
  green:     '#00CC44', red: '#CC0000',
  crowd:     '#333355',
};

// ── Curriculum ───────────────────────────────────────────────
const LESSONS = [
  {
    id: 1, name: 'LESSON 1', subtitle: 'THE FACEOFF',
    period: 'HOME KEYS',
    desc:   'Place your INDEX fingers on F and J.\nThose bumps tell you where home is!',
    hint:   'Press F or J',
    keys:   ['f','j'],
    // Only f and j
    words:  ['f','j','f','j','fj','jf','fjf','jfj','ff','jj','fj','jf','fjfj'],
    needed: 8,
  },
  {
    id: 2, name: 'LESSON 2', subtitle: 'LEFT WING',
    period: 'LEFT HAND',
    desc:   'Left hand on A S D F.\nPinky→A  Ring→S  Middle→D  Index→F',
    hint:   'Left home row: A S D F',
    keys:   ['a','s','d','f'],
    // Only a s d f
    words:  ['as','sad','fad','ads','dad','add','fads','dads','sass','adds','dada'],
    needed: 7,
  },
  {
    id: 3, name: 'LESSON 3', subtitle: 'RIGHT WING',
    period: 'RIGHT HAND',
    desc:   'Right hand on J K L ;\nIndex→J  Middle→K  Ring→L  Pinky→;',
    hint:   'Right home row: J K L ;',
    keys:   ['j','k','l',';'],
    // Only j k l ;
    words:  ['jk','ll','lk','jl','kl','jkl','lkj','jll','llj','lkjl'],
    needed: 7,
  },
  {
    id: 4, name: 'LESSON 4', subtitle: 'FIRST PERIOD',
    period: 'FULL HOME ROW',
    desc:   'All fingers on home row!\nA S D F G — H J K L ;\nIndex fingers reach in for G and H.',
    hint:   'A S D F G H J K L ;',
    keys:   ['a','s','d','f','g','h','j','k','l',';'],
    // Only a s d f g h j k l ;  (no b, no top/bottom row letters)
    words:  ['fall','flag','glad','flask','slash','shall','glass','flash','lash','dash','halls','flags','shag','gash'],
    needed: 8,
  },
  {
    id: 5, name: 'LESSON 5', subtitle: 'SECOND PERIOD',
    period: 'TOP ROW',
    desc:   'Reach UP to E R T Y U I O P.\nKeep home-row fingers as anchors!',
    hint:   'Home row + E R T Y U I O P',
    keys:   ['e','r','t','y','u','i','o','p'],
    // Home row (incl g h) + e r t y u i o p  — no bottom row letters (b n m c v x z)
    words:  ['fire','ride','true','rule','girl','fuel','tire','rile','sure','lure','fruit','rider','pride','trout'],
    needed: 9,
  },
  {
    id: 6, name: 'LESSON 6', subtitle: 'THIRD PERIOD',
    period: 'BOTTOM ROW',
    desc:   'Reach DOWN to Z X C V B N M.\nKeep home-row fingers as anchors!',
    hint:   'Home row + Z X C V B N M',
    keys:   ['z','x','c','v','b','n','m'],
    // All prior keys + z x c v b n m  — no q or w yet
    words:  ['cab','ban','vex','box','zone','tube','cube','verb','back','cove','move','bone','neck'],
    needed: 8,
  },
  {
    id: 7, name: 'LESSON 7', subtitle: 'OVERTIME',
    period: 'FULL ALPHA',
    desc:   'Add Q and W to complete the alphabet!\nAll 26 keys are now unlocked.',
    hint:   'All alphabetic keys',
    keys:   ['q','w'],
    // Full alphabet — pangram-style words featuring q and w
    words:  ['quick','brown','waltz','queen','squid','quilt','twist','dwarf','swarm','qualm','woven','quiz'],
    needed: 8,
  },
  {
    id: 8, name: 'LESSON 8', subtitle: 'SUDDEN DEATH',
    period: 'SENTENCES',
    desc:   'Type full sentences with SPACES.\nKeep your eyes on the screen!',
    hint:   'Use Space between words',
    keys:   [' '],
    words:  [
      'the red team scores',
      'pass the puck fast',
      'skate to glory',
      'shoot to win',
      'the ice is cold',
      'great save by the goalie',
    ],
    needed: 5,
  },
  {
    id: 9, name: 'LESSON 9', subtitle: 'STANLEY CUP',
    period: 'CHAMPIONSHIP',
    desc:   'Give it everything you have!\nType fast and accurate to lift the Cup!',
    hint:   'Full keyboard — go!',
    keys:   [],
    words:  [
      'hockey is the greatest sport',
      'type fast to score a goal',
      'the puck slides on the ice',
      'practice makes perfect',
      'lift the stanley cup',
    ],
    needed: 4,
  },
];

// ── Puck zone positions (x coords, advancing left toward the net) ──
const PASS_X = [490, 430, 370, 310, 250, 170];

// ── Game State ────────────────────────────────────────────────
const G = {
  state:          'intro',   // intro | playing | animating | complete | gameover
  lessonIdx:      0,
  wordIdx:        0,
  charIdx:        0,
  wordsCompleted: 0,
  playerScore:    0,
  cpuScore:       0,
  lives:          3,
  errors:         0,          // consecutive errors
  totalErrors:    0,
  totalCorrect:   0,
  lessonCorrect:  0,          // per-lesson accuracy tracking
  lessonErrors:   0,
  puckZone:       0,          // index into PASS_X; advances each word
  passFromX:      PASS_X[0], // pass animation start x
  passToX:        PASS_X[1], // pass animation end x
  shotFromX:      PASS_X[0], // shot origin x
  animName:       null,
  animStartTime:  0,
  animDuration:   0,
  puck:    { x: PASS_X[0], y: 160, vx: 0, vy: 0, targetX: PASS_X[0], targetY: 160 },
  player:  { x: 380, y: 160, armUp: false, celebrate: false, legPhase: 0 },
  goalie:  { x: 80,  y: 160, reach: 0, reachDir: 0 },
  cpu:     { x: 520, y: 210, legPhase: 0 },
  fightPhase: 0,
  flashType: null,
  flashTimer: 0,
  lastTime: 0,
};

// ── Utility ───────────────────────────────────────────────────
function lerp(a, b, t) { return a + (b - a) * t; }
function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }
function easeOut(t) { return 1 - Math.pow(1 - t, 3); }
function easeIn(t)  { return t * t * t; }

// ── Drawing Primitives ─────────────────────────────────────────
function fillRect(x, y, w, h, color) {
  ctx.fillStyle = color;
  ctx.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h));
}
function strokeRect(x, y, w, h, color, lw=2) {
  ctx.strokeStyle = color; ctx.lineWidth = lw;
  ctx.strokeRect(Math.round(x)+0.5, Math.round(y)+0.5, Math.round(w), Math.round(h));
}
function fillCircle(x, y, r, color) {
  ctx.fillStyle = color;
  ctx.beginPath(); ctx.arc(Math.round(x), Math.round(y), r, 0, Math.PI*2); ctx.fill();
}
function line(x1, y1, x2, y2, color, lw=2) {
  ctx.strokeStyle = color; ctx.lineWidth = lw;
  ctx.beginPath(); ctx.moveTo(x1,y1); ctx.lineTo(x2,y2); ctx.stroke();
}
function pixelText(str, x, y, size, color, align='left') {
  ctx.font = `${size}px 'Press Start 2P', monospace`;
  ctx.fillStyle = color; ctx.textAlign = align;
  ctx.fillText(str, Math.round(x), Math.round(y));
  ctx.textAlign = 'left';
}
function shadowText(str, x, y, size, color, shadow, sx=3, sy=3) {
  pixelText(str, x+sx, y+sy, size, shadow);
  pixelText(str, x, y, size, color);
}

// ── Rink ─────────────────────────────────────────────────────
function drawRink() {
  // Ice surface
  fillRect(0, 0, CW, CH, C.iceLight);

  // Very subtle ice texture stripes
  for (let y = 20; y < CH-20; y += 12) {
    fillRect(0, y, CW, 2, C.iceMid);
  }

  // Boards — top and bottom
  fillRect(0, 0, CW, 18, C.boards);
  fillRect(0, CH-18, CW, 18, C.boards);
  // Board shadow/highlight
  fillRect(0, 17, CW, 3, C.boardsDark);
  fillRect(0, CH-21, CW, 3, C.boardsDark);

  // Glass on top boards
  fillRect(0, 0, CW, 4, C.glass);

  // Goal crease (left net)
  ctx.fillStyle = C.creaseBlue + '88';
  ctx.beginPath();
  ctx.arc(72, CH/2, 52, -Math.PI/2, Math.PI/2);
  ctx.closePath();
  ctx.fill();

  // Red center line
  fillRect(CW/2 - 2, 18, 4, CH-36, C.redLine);
  fillRect(CW/2 - 1, 18, 2, CH-36, '#FF6666');

  // Blue lines
  const blueL = 220, blueR = 420;
  fillRect(blueL - 3, 18, 6, CH-36, C.blueLine);
  fillRect(blueR - 3, 18, 6, CH-36, C.blueLine);
  fillRect(blueL - 1, 18, 2, CH-36, '#6699FF');
  fillRect(blueR - 1, 18, 2, CH-36, '#6699FF');

  // Face-off dots
  const dotPairs = [[160,100],[160,220],[320,CH/2],[480,100],[480,220]];
  dotPairs.forEach(([dx, dy]) => {
    fillCircle(dx, dy, 6, C.redLine);
    fillCircle(dx, dy, 3, '#FF8888');
  });

  // Center circle
  ctx.strokeStyle = C.redLine; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(CW/2, CH/2, 45, 0, Math.PI*2); ctx.stroke();

  // Crowd silhouettes (static colors to avoid per-frame flicker)
  const crowdColors = ['#334455','#443355','#335544','#554433','#334455',
                       '#445544','#334466','#443344','#335566','#445533'];
  for (let ci = 0, cx2 = 10; cx2 < CW; cx2 += 18, ci++) {
    fillRect(cx2, 2, 12, 12, crowdColors[ci % crowdColors.length]);
    // Head
    fillCircle(cx2 + 6, 5, 3, '#FFCC88');
  }
}

// ── Goal Net ──────────────────────────────────────────────────
function drawNet(puckInNet) {
  const nx = 15, ny = CH/2, nw = 54, nh = 72, hnh = nh/2;

  // Back of net (shadow)
  fillRect(nx, ny - hnh, nw, nh, '#BBBBBB');

  // Net grid
  ctx.strokeStyle = '#AAAAAA'; ctx.lineWidth = 1;
  for (let gx = nx; gx <= nx+nw; gx += 9) {
    ctx.beginPath(); ctx.moveTo(gx, ny-hnh); ctx.lineTo(gx+6, ny+hnh); ctx.stroke();
  }
  for (let gy = ny-hnh; gy <= ny+hnh; gy += 9) {
    ctx.beginPath(); ctx.moveTo(nx, gy); ctx.lineTo(nx+nw, gy+3); ctx.stroke();
  }

  // Goal posts (pipes)
  fillRect(nx - 4, ny - hnh - 3, 5, nh + 3, C.netWhite);
  fillRect(nx - 4, ny - hnh - 3, nw + 8, 5, C.netWhite);
  strokeRect(nx - 4, ny - hnh - 3, nw + 8, nh + 3, C.boardsDark, 1);

  // Goal line
  fillRect(nx, ny - hnh, 4, nh, C.goalRed);

  // Puck in net effect
  if (puckInNet) {
    fillCircle(nx + 30, ny, 8, '#111111');
    fillCircle(nx + 30, ny, 5, '#333333');
  }
}

// ── Player Sprite ─────────────────────────────────────────────
// Draws a hockey player at pixel coords (cx, cy) = center-base
function drawPlayer(cx, cy, opts = {}) {
  const {
    team = 'red', celebrate = false, armUp = false,
    legPhase = 0, facing = 1, hasPuck = false, fight = false
  } = opts;

  const jc  = team === 'red' ? C.jerseyRed  : C.jerseyBlu;
  const jc2 = team === 'red' ? C.jerseyRed2 : C.jerseyBlu2;
  const hc  = team === 'red' ? C.helmetR    : C.helmetB;
  const pc  = team === 'red' ? C.pantsR     : C.pantsB;
  const s = 1; // scale multiplier for pixel blocks (keep 1 for direct px coords)

  ctx.save();
  ctx.translate(Math.round(cx), Math.round(cy));
  if (facing < 0) ctx.scale(-1, 1);

  // Leg animation
  const legSwing = celebrate ? Math.sin(Date.now()/120)*8 : Math.sin(legPhase)*5;

  // ── Stick ──
  if (!fight) {
    ctx.fillStyle = C.stick;
    ctx.save();
    ctx.translate(10, -20);
    ctx.rotate(0.3);
    fillRect(0, 0, 3, 38, C.stick);
    fillRect(-8, 34, 20, 4, C.stickBlade);
    ctx.restore();
  }

  // ── Skates ──
  fillRect(-14, -2, 12, 5, C.skate);
  fillRect(2,   -2, 12, 5, C.skate);
  fillRect(-16, 2,  14, 3, C.skateBlade);
  fillRect(2,   2,  14, 3, C.skateBlade);

  // ── Legs (animated) ──
  fillRect(-13, -18 + legSwing*0.5, 10, 18, pc);
  fillRect(3,   -18 - legSwing*0.5, 10, 18, pc);
  // Knee pads
  fillRect(-13, -18 + legSwing*0.5 + 4, 10, 5, jc2);
  fillRect(3,   -18 - legSwing*0.5 + 4, 10, 5, jc2);

  // ── Body / Jersey ──
  fillRect(-16, -44, 32, 28, jc);
  fillRect(-16, -44, 32, 4, jc2);   // collar band
  fillRect(-16, -20, 32, 4, jc2);   // jersey hem
  // Jersey number "9"
  ctx.fillStyle = C.white;
  ctx.font = 'bold 10px monospace';
  ctx.textAlign = 'center';
  ctx.fillText('9', 0, -28);
  ctx.textAlign = 'left';

  // ── Arms ──
  const armAngle = armUp ? -Math.PI*0.7 : (fight ? -Math.PI*0.4 : -Math.PI*0.15);
  // Left arm
  ctx.save();
  ctx.translate(-16, -38);
  ctx.rotate(armAngle + (fight ? Math.sin(Date.now()/80)*0.3 : 0));
  fillRect(-5, 0, 8, 20, jc);
  fillRect(-5, 16, 8, 6, C.skin);  // glove
  ctx.restore();
  // Right arm
  ctx.save();
  ctx.translate(16, -38);
  ctx.rotate(-armAngle + (fight ? -Math.sin(Date.now()/80)*0.3 : 0.2));
  fillRect(-3, 0, 8, 20, jc);
  fillRect(-3, 16, 8, 6, C.skin);
  ctx.restore();

  // ── Head / Helmet ──
  const headBob = celebrate ? Math.abs(Math.sin(Date.now()/100))*4 : 0;
  fillRect(-10, -70 - headBob, 20, 24, hc);        // helmet
  fillRect(-8,  -68 - headBob, 16, 10, C.skin);    // face opening
  fillRect(-8,  -62 - headBob, 16, 4, 'rgba(180,220,255,0.6)'); // visor
  fillRect(-10, -48 - headBob, 20, 4, hc);          // chin strap area
  // Eyes
  ctx.fillStyle = C.black;
  ctx.fillRect(-5, Math.round(-64 - headBob), 3, 3);
  ctx.fillRect(2,  Math.round(-64 - headBob), 3, 3);

  // Celebration sparkles
  if (celebrate) {
    const t = Date.now()/200;
    for (let i = 0; i < 4; i++) {
      const sx = Math.cos(t + i*1.57)*28;
      const sy = -80 - Math.abs(Math.sin(t*1.3 + i))*20;
      fillCircle(sx, sy, 3, [C.yellow, C.green, '#FF8800', '#FF44AA'][i]);
    }
  }

  ctx.restore();

  // Puck near player's feet
  if (hasPuck) {
    fillCircle(cx + facing*18, cy - 5, 7, C.puck);
    fillCircle(cx + facing*18, cy - 5, 4, C.puckEdge);
  }
}

// ── Goalie Sprite ─────────────────────────────────────────────
function drawGoalie(cx, cy, opts = {}) {
  const { reach = 0, reachDir = 0, team = 'red' } = opts;

  const jc  = team === 'red' ? C.jerseyRed  : C.jerseyBlu;
  const jc2 = team === 'red' ? C.jerseyRed2 : C.jerseyBlu2;
  const hc  = team === 'red' ? C.helmetR    : C.helmetB;
  const pc  = team === 'red' ? C.pantsR     : C.pantsB;

  ctx.save();
  ctx.translate(Math.round(cx), Math.round(cy));

  // Big leg pads
  fillRect(-20, -30, 16, 32, '#EEEEEE');
  fillRect(4,   -30, 16, 32, '#EEEEEE');
  fillRect(-20, -30, 16, 4, jc2);
  fillRect(4,   -30, 16, 4, jc2);

  // Skates
  fillRect(-22, -2, 18, 5, C.skate);
  fillRect(4,   -2, 18, 5, C.skate);
  fillRect(-24, 2, 20, 3, C.skateBlade);
  fillRect(4,   2, 20, 3, C.skateBlade);

  // Body (wider than skater)
  fillRect(-20, -54, 40, 26, jc);
  fillRect(-20, -54, 40, 4, jc2);
  fillRect(-20, -32, 40, 4, jc2);

  // Blocker glove side
  ctx.save();
  ctx.translate(20, -38);
  ctx.rotate(-0.2 + reachDir * reach * 0.8);
  fillRect(0, 0, 14, 20, '#EEEEEE');
  fillRect(0, 0, 14, 4, jc2);
  ctx.restore();

  // Catching glove side
  ctx.save();
  ctx.translate(-20, -38);
  ctx.rotate(0.2 - reachDir * reach * 0.8);
  fillRect(-10, 0, 14, 18, jc2);
  fillRect(-12, -2, 16, 4, '#EEEEEE');
  ctx.restore();

  // Mask/head
  fillRect(-12, -76, 24, 24, hc);
  fillRect(-10, -74, 20, 16, '#EEEECC'); // mask face
  // Mask bars
  ctx.strokeStyle = hc; ctx.lineWidth = 2;
  for (let mx = -10; mx <= 10; mx += 7) {
    ctx.beginPath(); ctx.moveTo(mx, -74); ctx.lineTo(mx, -58); ctx.stroke();
  }
  ctx.beginPath(); ctx.moveTo(-10, -66); ctx.lineTo(10, -66); ctx.stroke();

  ctx.restore();
}

// ── CPU Opponent ──────────────────────────────────────────────
function drawCPU(cx, cy, opts = {}) {
  drawPlayer(cx, cy, { legPhase: 0, ...opts, team: 'blue', facing: 1 });
}

// ── Puck ──────────────────────────────────────────────────────
function drawPuck(x, y) {
  fillCircle(x, y+2, 8, 'rgba(0,0,0,0.3)'); // shadow
  fillCircle(x, y, 8, C.puck);
  fillCircle(x-2, y-2, 3, C.puckEdge);
}

// ── Stars / Goal Effect ──────────────────────────────────────
function drawGoalEffect(t) {
  const stars = 12;
  for (let i = 0; i < stars; i++) {
    const a = (i / stars) * Math.PI * 2 + t * 2;
    const r = 40 + Math.sin(t * 3 + i) * 20;
    const sx = CW/2 + Math.cos(a) * r;
    const sy = CH/2 + Math.sin(a) * r * 0.5;
    const size = 4 + Math.abs(Math.sin(t*2 + i)) * 6;
    ctx.fillStyle = ['#FFDD00','#FF8800','#FF4400','#FFFFFF'][i % 4];
    ctx.beginPath();
    ctx.arc(sx, sy, size, 0, Math.PI*2);
    ctx.fill();
  }
}

// ── Fight Dust Cloud ──────────────────────────────────────────
function drawFightDust(cx, cy, phase) {
  const r = 35 + Math.sin(phase * 8) * 10;
  ctx.save();
  ctx.globalAlpha = 0.7;
  fillCircle(cx, cy, r, '#FFEECC');
  ctx.globalAlpha = 0.4;
  fillCircle(cx-10, cy+5, r*0.6, '#FFDDAA');
  ctx.globalAlpha = 1;

  // Stars from fight
  const starCount = 5;
  for (let i = 0; i < starCount; i++) {
    const a = (i/starCount)*Math.PI*2 + phase*4;
    const sr = r * 0.8;
    const sx = cx + Math.cos(a)*sr;
    const sy = cy + Math.sin(a)*sr*0.6;
    ctx.fillStyle = ['#FFDD00','#FF0000','#FFFFFF','#FF8800','#FFFF00'][i];
    ctx.font = 'bold 14px monospace';
    ctx.textAlign = 'center';
    ctx.fillText(['★','!','#','★','@'][i], sx, sy);
  }
  ctx.restore();
}

// ── Animations ─────────────────────────────────────────────────
// Returns true while animation is still playing
function startAnim(name, duration) {
  G.animName = name;
  G.animStartTime = performance.now();
  G.animDuration = duration;
  G.state = 'animating';
}

function animProgress() {
  return clamp((performance.now() - G.animStartTime) / G.animDuration, 0, 1);
}

function animDone() {
  return performance.now() - G.animStartTime >= G.animDuration;
}

// ── Main Render ────────────────────────────────────────────────
function render(now) {
  const dt = Math.min((now - G.lastTime) / 1000, 0.05);
  G.lastTime = now;

  ctx.clearRect(0, 0, CW, CH);
  drawRink();

  const lesson = LESSONS[G.lessonIdx];

  // Update leg animation for idle skaters
  G.player.legPhase += dt * 3;
  G.cpu.legPhase    += dt * 2.5;

  // Smooth puck movement
  G.puck.x = lerp(G.puck.x, G.puck.targetX, dt * 8);
  G.puck.y = lerp(G.puck.y, G.puck.targetY, dt * 8);

  // ── Animation States ───────────────────────────────────────
  if (G.state === 'animating') {
    const p = animProgress();

    if (G.animName === 'pass') {
      // Two players pass to each other as play advances up ice
      drawNet(false);
      drawGoalie(82, CH/2, { team:'red', reach: 0 });

      // Puck arcs from passer to receiver
      G.puck.targetX = lerp(G.passFromX, G.passToX, easeOut(p));
      G.puck.targetY = CH/2 - Math.sin(p * Math.PI) * 18;  // arc
      drawPuck(G.puck.x, G.puck.y);

      // Passer: arm-up at start of pass
      drawPlayer(G.passFromX, CH/2, {
        team:'red', legPhase: G.player.legPhase, facing: -1,
        hasPuck: false, armUp: p < 0.3,
      });
      // Receiver: glides to meet the puck
      const recvX = lerp(G.passToX + 25, G.passToX, easeOut(p));
      drawPlayer(recvX, CH/2 + 22, {
        team:'red', legPhase: G.player.legPhase + 1.6, facing: -1,
      });
      drawCPU(Math.min(G.cpu.x + 30, 560), CH/2 + 40, { legPhase: G.cpu.legPhase });

    } else if (G.animName === 'shot') {
      // Player fires from current zone position toward the net
      drawNet(p > 0.75);
      const reachOut = p > 0.6 ? easeOut((p - 0.6) / 0.4) : 0;
      drawGoalie(82, CH/2, { team:'red', reach: reachOut, reachDir: G.goalie.reachDir });
      G.puck.targetX = lerp(G.shotFromX, 40, easeOut(p));
      G.puck.targetY = lerp(CH/2, CH/2 + G.goalie.reachDir * 30, easeOut(p));
      drawPuck(G.puck.x, G.puck.y);
      drawPlayer(G.shotFromX + 20, CH/2, {
        team:'red', legPhase: G.player.legPhase, hasPuck: false, facing: -1,
        armUp: p < 0.25,
      });
      drawCPU(520, CH/2 + 40, { legPhase: G.cpu.legPhase });

    } else if (G.animName === 'goal') {
      // Goal scored! Puck in net, player celebrates
      drawGoalEffect(p * 5);
      drawNet(true);
      drawGoalie(82, CH/2 + 40, { team:'red', reach: 1, reachDir: G.goalie.reachDir });
      drawPuck(40, CH/2);
      drawPlayer(340, CH/2, {
        team:'red', celebrate: true, armUp: true, facing: -1,
        legPhase: G.player.legPhase,
      });
      drawCPU(520, CH/2 + 40, { legPhase: G.cpu.legPhase });

      // GOAL text
      const flashAlpha = Math.abs(Math.sin(p * Math.PI * 6));
      ctx.globalAlpha = 0.8 + flashAlpha * 0.2;
      shadowText('GOAL!', CW/2, CH/2 + 20, 48, C.yellow, '#CC0000', 4, 4);
      ctx.globalAlpha = 1;
      if (p > 0.1) shadowText('+1', CW/2+80, CH/2-20, 22, C.green, '#006622', 2, 2);

    } else if (G.animName === 'save') {
      // Goalie saves it! Puck flies in then bounces back
      const goReach = p < 0.5 ? easeOut(p * 2) : easeOut((1 - p) * 2);
      drawNet(false);
      drawGoalie(82, CH/2, { team:'red', reach: goReach, reachDir: G.goalie.reachDir });
      // Phase 1: puck moves toward net; Phase 2: bounces back
      let puckTX;
      if (p < 0.4) {
        puckTX = lerp(G.puck.x, 50, easeOut(p / 0.4));
      } else {
        puckTX = lerp(50, 340, easeOut((p - 0.4) / 0.6));
      }
      G.puck.targetX = puckTX;
      G.puck.targetY = CH/2 + G.goalie.reachDir * 20 * goReach;
      drawPuck(G.puck.x, G.puck.y);
      drawPlayer(380, CH/2, { team:'red', legPhase: G.player.legPhase, hasPuck: false, facing: -1 });
      drawCPU(520, CH/2 + 40, { legPhase: G.cpu.legPhase });
      shadowText('SAVE!', CW/2, CH/2+20, 28, '#FF8800', '#662200', 3, 3);

    } else if (G.animName === 'fight') {
      // Fight animation!
      drawNet(false);
      drawGoalie(82, CH/2, { team:'red', reach: 0 });
      const fx = 440, fy = CH/2;
      drawFightDust(fx, fy, p * 3);
      // Refs skating in at end
      if (p > 0.7) {
        shadowText('PENALTY!', CW/2, 80, 18, C.yellow, '#884400', 2, 2);
        pixelText('2 MIN PENALTY', CW/2, 108, 9, '#FF8800', 'center');
      } else {
        shadowText('FIGHT!', CW/2, 80, 26, C.red, '#440000', 3, 3);
      }
      drawPuck(480, CH/2 + 60);
    }

    if (animDone()) {
      const name = G.animName;
      G.animName = null;

      if (name === 'shot') {
        // Shot done — chain into goal celebration
        startAnim('goal', 1600);
        G.playerScore++;
        updateScore();
      } else if (name === 'goal') {
        // Check lesson complete
        if (G.wordsCompleted >= lesson.needed) {
          if (G.lessonIdx >= LESSONS.length - 1) {
            endGame();
          } else {
            showComplete();
          }
        } else {
          resumePlaying();
        }
      } else if (name === 'fight') {
        // Lose a life
        G.lives = Math.max(0, G.lives - 1);
        G.errors = 0;
        updateLives();
        if (G.lives <= 0) { endGame(); return; }
        G.cpuScore++;
        updateScore();
        resumePlaying();
      } else {
        resumePlaying();
      }
    }

  } else {
    // ── Normal Playing State ──────────────────────────────────
    const zoneX  = PASS_X[Math.min(G.puckZone, PASS_X.length - 1)];
    const trailX = Math.min(zoneX + 85, 530);

    drawNet(false);
    drawGoalie(82, CH/2, { team:'red', reach: G.goalie.reach, reachDir: G.goalie.reachDir });

    // Trailing teammate slightly behind the puck carrier
    drawPlayer(trailX, CH/2 + 28, {
      team:'red', legPhase: G.player.legPhase + 1.4, facing: -1,
    });
    drawPuck(G.puck.x, G.puck.y);
    // Puck carrier at current zone
    drawPlayer(zoneX, CH/2, {
      team:'red', legPhase: G.player.legPhase, hasPuck: false, facing: -1,
    });
    drawCPU(520, CH/2 + 40, { legPhase: G.cpu.legPhase });

    // Progress: passes made shown as puck icons advancing toward net
    const needed = lesson.needed;
    const done   = G.wordsCompleted;
    pixelText('PASSES:', 222, CH - 4, 7, '#88AACC');
    for (let i = 0; i < needed; i++) {
      const px2 = 310 + i * 14;
      fillCircle(px2, CH - 8, 5, i < done ? C.green : '#335577');
    }
  }

  // Flash overlay (error feedback)
  if (G.flashType && G.flashTimer > 0) {
    G.flashTimer -= dt;
    const fa = clamp(G.flashTimer / 0.15, 0, 1) * 0.25;
    ctx.fillStyle = G.flashType === 'red'
      ? `rgba(200,0,0,${fa})` : `rgba(0,200,50,${fa})`;
    ctx.fillRect(0, 0, CW, CH);
    if (G.flashTimer <= 0) G.flashType = null;
  }

  requestAnimationFrame(render);
}

// ── UI Updates ─────────────────────────────────────────────────
function updateScore() {
  document.getElementById('player-score').textContent = G.playerScore;
  document.getElementById('cpu-score').textContent    = G.cpuScore;
}

function updateLives() {
  const lifeEls = document.querySelectorAll('#hud-lives .life');
  lifeEls.forEach((el, i) => {
    el.classList.toggle('lost', i >= G.lives);
  });
}

function updateHUD() {
  const lesson = LESSONS[G.lessonIdx];
  document.getElementById('hud-lesson').textContent = lesson.name;
  document.getElementById('hud-period').textContent = lesson.period;
}

function updatePrompt() {
  const lesson = LESSONS[G.lessonIdx];
  if (G.wordIdx >= lesson.words.length) return;

  const word = lesson.words[G.wordIdx];
  const typed = word.slice(0, G.charIdx);
  const cur   = word[G.charIdx] || '';
  const rem   = word.slice(G.charIdx + 1);

  document.getElementById('typed-text').textContent     = typed;
  document.getElementById('cursor-char').textContent    = cur === ' ' ? '·' : cur;
  document.getElementById('remaining-text').textContent = rem;

  // Hint text
  const hint = lesson.hint;
  document.getElementById('hint-row').textContent = hint;

  // Highlight keyboard
  highlightKeys(lesson.keys, cur);
}

function highlightKeys(lessonKeys, currentKey) {
  // Remove previous highlights
  document.querySelectorAll('.kb-key').forEach(el => {
    el.classList.remove('active','lesson-key','pressed-correct','pressed-wrong');
  });

  // Lesson keys (blue glow)
  lessonKeys.forEach(k => {
    const el = document.querySelector(`.kb-key[data-key="${k}"]`);
    if (el) el.classList.add('lesson-key');
  });

  // Current key (gold, pulsing)
  if (currentKey) {
    const el = document.querySelector(`.kb-key[data-key="${currentKey}"]`);
    if (el) el.classList.add('active');
  }
}

function flashKey(key, correct) {
  const el = document.querySelector(`.kb-key[data-key="${key}"]`);
  if (!el) return;
  const cls = correct ? 'pressed-correct' : 'pressed-wrong';
  el.classList.add(cls);
  setTimeout(() => el.classList.remove(cls), 300);
}

function flashTypingArea(correct) {
  const area = document.getElementById('typing-area');
  area.classList.remove('flash-red','flash-green');
  void area.offsetWidth; // reflow
  area.classList.add(correct ? 'flash-green' : 'flash-red');
  setTimeout(() => area.classList.remove('flash-red','flash-green'), 300);
}

// ── Input Handling ─────────────────────────────────────────────
function handleKey(e) {
  // Space / Enter advance overlays when not actively typing
  if (G.state !== 'playing') {
    if (e.key === ' ' || e.key === 'Enter') {
      e.preventDefault();
      handleOverlayActivate();
    }
    return;
  }
  if (e.metaKey || e.ctrlKey || e.altKey) return;

  // Ignore modifier-only keys
  const ignore = ['Shift','Control','Alt','Meta','CapsLock','Tab',
                  'ArrowLeft','ArrowRight','ArrowUp','ArrowDown',
                  'Escape','F1','F2','F3','F4','F5','F6','F7','F8','F9','F10','F11','F12'];
  if (ignore.includes(e.key)) return;

  e.preventDefault();

  const lesson = LESSONS[G.lessonIdx];
  const word   = lesson.words[G.wordIdx];
  const expected = word[G.charIdx];

  // Normalize: lowercase
  const pressed = e.key.length === 1 ? e.key.toLowerCase() : e.key;

  if (pressed === expected) {
    // Correct!
    G.charIdx++;
    G.totalCorrect++;
    G.lessonCorrect++;
    G.errors = Math.max(0, G.errors - 1);
    flashKey(pressed, true);
    flashTypingArea(true);
    G.flashType = 'green'; G.flashTimer = 0.12;

    // Puck drifts slightly forward within current zone (visual feedback)
    const zoneXOk = PASS_X[Math.min(G.puckZone, PASS_X.length - 1)];
    G.puck.targetX = Math.max(zoneXOk - 25, G.puck.targetX - 8);

    if (G.charIdx >= word.length) {
      // Word complete → SHOT!
      onWordComplete();
    } else {
      updatePrompt();
    }
  } else {
    // Wrong!
    G.totalErrors++;
    G.lessonErrors++;
    G.errors++;
    flashKey(pressed, false);
    flashTypingArea(false);
    G.flashType = 'red'; G.flashTimer = 0.15;
    G.goalie.reachDir = Math.random() > 0.5 ? 1 : -1;

    // Shake canvas
    canvas.style.transform = 'translateX(-4px)';
    setTimeout(() => canvas.style.transform = 'translateX(4px)', 80);
    setTimeout(() => canvas.style.transform = '', 160);

    if (G.errors >= 5) {
      startAnim('fight', 1800);
    } else if (G.errors >= 2) {
      startAnim('save', 700);
    }
    // Puck drifts back slightly within the current zone
    const zoneXErr = PASS_X[Math.min(G.puckZone, PASS_X.length - 1)];
    G.puck.targetX = Math.min(zoneXErr + 30, G.puck.targetX + 18);
    updatePrompt();
  }
}

// ── Word / Lesson Flow ─────────────────────────────────────────
function onWordComplete() {
  G.wordsCompleted++;
  G.wordIdx = (G.wordIdx + 1) % LESSONS[G.lessonIdx].words.length;
  G.charIdx = 0;
  G.errors  = 0;

  // Advance the puck zone
  const fromZone  = G.puckZone;
  const toZone    = Math.min(G.puckZone + 1, PASS_X.length - 1);
  G.passFromX     = PASS_X[fromZone];
  G.passToX       = PASS_X[toZone];
  G.puckZone      = toZone;

  if (G.wordsCompleted >= LESSONS[G.lessonIdx].needed) {
    // All words done — wind up the final shot
    G.shotFromX       = PASS_X[toZone];
    G.goalie.reachDir = Math.random() > 0.5 ? 1 : -1;
    startAnim('shot', 750);
  } else {
    // Intermediate word — pass to teammate
    startAnim('pass', 480);
  }

  updatePrompt();
}

function resumePlaying() {
  G.state = 'playing';
  G.puck.targetX = PASS_X[Math.min(G.puckZone, PASS_X.length - 1)];
  G.puck.targetY = CH / 2;
  updatePrompt();
  focusInput();
}

function getLessonAccuracy() {
  const total = G.lessonCorrect + G.lessonErrors;
  return total > 0 ? Math.round(G.lessonCorrect / total * 100) : 100;
}

function showComplete() {
  const acc    = getLessonAccuracy();
  const passed = acc >= 90;
  G.state = 'complete';

  // Title
  const titleEl = document.getElementById('complete-title');
  if (passed) {
    titleEl.textContent = 'PERIOD COMPLETE!';
    titleEl.className   = 'gold-text';
  } else {
    titleEl.textContent = 'ACCURACY TOO LOW';
    titleEl.className   = 'red-text';
  }

  // Accuracy message
  const accEl = document.getElementById('complete-acc-msg');
  if (passed) {
    accEl.textContent = `ACCURACY: ${acc}% \u2014 GREAT WORK!`;
    accEl.className   = 'acc-pass';
  } else {
    accEl.textContent = `ACCURACY: ${acc}% \u2014 NEED 90% TO ADVANCE`;
    accEl.className   = 'acc-fail';
  }

  document.getElementById('complete-stats').innerHTML =
    `WORDS: ${G.wordsCompleted}&nbsp;&nbsp;CORRECT: ${G.lessonCorrect}&nbsp;&nbsp;ERRORS: ${G.lessonErrors}`;

  // Show the right action button
  document.getElementById('btn-next').classList.toggle('hidden', !passed);
  document.getElementById('btn-retry').classList.toggle('hidden', passed);

  document.getElementById('overlay-complete').classList.remove('hidden');
}

function endGame() {
  G.state = 'gameover';
  const acc = G.totalCorrect + G.totalErrors > 0
    ? Math.round(G.totalCorrect / (G.totalCorrect + G.totalErrors) * 100) : 100;
  document.getElementById('gameover-stats').innerHTML =
    `FINAL SCORE: ${G.playerScore}<br>ACCURACY: ${acc}%`;
  document.getElementById('overlay-gameover').classList.remove('hidden');
}

// ── Lesson Setup ──────────────────────────────────────────────
function startLesson(idx) {
  G.lessonIdx      = idx;
  G.wordIdx        = 0;
  G.charIdx        = 0;
  G.wordsCompleted = 0;
  G.errors         = 0;
  G.lessonCorrect  = 0;
  G.lessonErrors   = 0;
  G.puckZone       = 0;
  G.puck.x = G.puck.targetX = PASS_X[0];
  G.puck.y = G.puck.targetY = CH/2;

  const lesson = LESSONS[idx];

  // Populate intro overlay
  document.getElementById('intro-title').textContent    = lesson.name;
  document.getElementById('intro-subtitle').textContent = lesson.subtitle;
  document.getElementById('intro-desc').innerHTML       = lesson.desc.replace(/\n/g,'<br>');

  // Show lesson keys visually
  const keysDiv = document.getElementById('intro-keys');
  keysDiv.innerHTML = '';
  lesson.keys.forEach(k => {
    const badge = document.createElement('div');
    badge.className = 'intro-key-badge';
    badge.textContent = k === ' ' ? 'SPC' : k.toUpperCase();
    keysDiv.appendChild(badge);
  });

  // Hide all overlays, show intro
  document.getElementById('overlay-goal').classList.add('hidden');
  document.getElementById('overlay-complete').classList.add('hidden');
  document.getElementById('overlay-gameover').classList.add('hidden');
  document.getElementById('overlay-intro').classList.remove('hidden');

  updateHUD();
  updateScore();
  updateLives();
  updatePrompt();
}

function beginPlaying() {
  document.getElementById('overlay-intro').classList.add('hidden');
  G.state = 'playing';
  updatePrompt();
  focusInput();
}

function focusInput() {
  document.getElementById('ghost-input').focus({ preventScroll: true });
}

// ── Overlay Keyboard Activation ────────────────────────────────
function handleOverlayActivate() {
  const introUp    = !document.getElementById('overlay-intro').classList.contains('hidden');
  const completeUp = !document.getElementById('overlay-complete').classList.contains('hidden');
  const gameoverUp = !document.getElementById('overlay-gameover').classList.contains('hidden');

  if (introUp) {
    beginPlaying();
  } else if (completeUp) {
    document.getElementById('overlay-complete').classList.add('hidden');
    const passed = !document.getElementById('btn-next').classList.contains('hidden');
    if (passed) {
      startLesson(G.lessonIdx + 1);
    } else {
      startLesson(G.lessonIdx); // retry same lesson
    }
  } else if (gameoverUp) {
    document.getElementById('btn-replay').click();
  }
}

// ── Responsive Scaling ─────────────────────────────────────────
function scaleGame() {
  const gc = document.getElementById('game-container');

  // Reset zoom/transform to measure natural height
  gc.style.transform = '';
  const naturalH = gc.offsetHeight; // true layout height at 1x

  const availW = window.innerWidth;
  const availH = window.innerHeight;

  // Scale to fill the viewport, never exceed 3x, never go below 0.4x
  const scale = Math.max(0.4, Math.min(availW / 640, availH / naturalH, 3.0));

  gc.style.transform       = `scale(${scale})`;
  gc.style.transformOrigin = 'top center';

  document.body.style.alignItems = 'flex-start';
}

window.addEventListener('resize', scaleGame);

// ── Button Handlers ───────────────────────────────────────────
document.getElementById('btn-start').addEventListener('click', () => {
  beginPlaying();
});

document.getElementById('btn-next').addEventListener('click', () => {
  document.getElementById('overlay-complete').classList.add('hidden');
  startLesson(G.lessonIdx + 1);
});

document.getElementById('btn-retry').addEventListener('click', () => {
  document.getElementById('overlay-complete').classList.add('hidden');
  startLesson(G.lessonIdx);
});

document.getElementById('btn-menu').addEventListener('click', () => {
  document.getElementById('overlay-complete').classList.add('hidden');
  G.totalCorrect = 0; G.totalErrors = 0;
  G.playerScore  = 0; G.cpuScore    = 0;
  G.lives        = 3;
  updateScore(); updateLives();
  startLesson(0);
});

document.getElementById('btn-replay').addEventListener('click', () => {
  document.getElementById('overlay-gameover').classList.add('hidden');
  G.totalCorrect = 0; G.totalErrors = 0;
  G.playerScore  = 0; G.cpuScore    = 0;
  G.lives        = 3;
  updateScore(); updateLives();
  startLesson(0);
});

// Keep ghost input focused for keypress capture
document.addEventListener('click', () => {
  if (G.state === 'playing') focusInput();
});
document.addEventListener('keydown', handleKey);

// ── Boot ──────────────────────────────────────────────────────
G.lastTime = performance.now();
requestAnimationFrame(render);
startLesson(0);
// Scale after first layout pass so offsetHeight is accurate
requestAnimationFrame(scaleGame);
