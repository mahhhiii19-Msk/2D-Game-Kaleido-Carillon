// ============================================================================
// Symmetry-Shard Carillon — Phase 2: Game Screen Design
// ============================================================================
// Logical resolution: 1280 x 720
// Preserves Phase 1 structure while enhancing the dark-fantasy stained-glass
// rose-window, glowing racing track, symmetry shards, carillon bells,
// musical symbols, floating particles, and full HUD.
// ============================================================================

// --- 1. Configuration & Constants -------------------------------------------
const LOGICAL_WIDTH = 1280;
const LOGICAL_HEIGHT = 720;

const CENTER_X = LOGICAL_WIDTH / 2;
const CENTER_Y = LOGICAL_HEIGHT / 2;

const TRACK_OUTER_RADIUS = 295;
const TRACK_INNER_RADIUS = 172;
const TRACK_MID_RADIUS = (TRACK_OUTER_RADIUS + TRACK_INNER_RADIUS) / 2;

const ROSE_SEGMENTS = 16;
const PARTICLE_COUNT = 42;

// Dark fantasy stained-glass jewel tones (purple, blue, cyan, gold)
const GLASS_PALETTE = [
  "rgba(122, 48, 184, 0.40)",  // Deep Amethyst
  "rgba(42, 92, 196, 0.38)",   // Royal Sapphire
  "rgba(36, 168, 198, 0.32)",  // Luminous Cyan
  "rgba(202, 156, 54, 0.28)",  // Warm Gold
];

const PARTICLE_COLORS = [
  "rgba(140, 228, 255, ", // Cyan
  "rgba(178, 122, 255, ", // Purple
  "rgba(245, 206, 112, ", // Gold
  "rgba(96, 168, 255, ",  // Blue
];

// --- 2. Canvas Setup --------------------------------------------------------
const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

// Ensure the internal drawing buffer matches the logical resolution
canvas.width = LOGICAL_WIDTH;
canvas.height = LOGICAL_HEIGHT;

// Offscreen buffer for static stained-glass rose-window geometry (60fps smooth)
const backgroundCanvas = document.createElement("canvas");
backgroundCanvas.width = LOGICAL_WIDTH;
backgroundCanvas.height = LOGICAL_HEIGHT;
const bgCtx = backgroundCanvas.getContext("2d");

// --- 3. Game State ----------------------------------------------------------
const gameState = {
  title: "SYMMETRY-SHARD CARILLON",
  level: 1,
  score: 0,
  lives: 3,
  elapsedTime: 0,
};

let lastTimestamp = 0;
const particles = createParticles(PARTICLE_COUNT);

// --- 3b. Interactive Symmetry Shards & Harmonic Sequence (Phase 4) ----------
const SHARD_COUNT = 8;
const SHARD_ORBIT_RADIUS = TRACK_OUTER_RADIUS + 34;
const SHARD_HIT_RADIUS = 28;
const SHARD_NOTES = ["C", "D", "E", "F", "G", "A", "B", "C'"];

const shards = createSymmetryShards(SHARD_COUNT);
const harmonicState = {
  sequence: [],
  progress: 0,
  feedbackText: "Activate the 3-shard sequence (Click or 1-8)",
  feedbackType: "info", // "info" | "success" | "error"
  feedbackTimer: 0,
};

function createSymmetryShards(count) {
  const list = [];
  for (let i = 0; i < count; i++) {
    const angle = (i * Math.PI * 2) / count - Math.PI / 2;
    list.push({
      id: i + 1,
      note: SHARD_NOTES[i % SHARD_NOTES.length],
      angle,
      x: CENTER_X + Math.cos(angle) * SHARD_ORBIT_RADIUS,
      y: CENTER_Y + Math.sin(angle) * SHARD_ORBIT_RADIUS,
      isCyan: i % 2 === 0,
      hovered: false,
      activationGlow: 0,
      errorFlash: 0,
      matched: false,
    });
  }
  return list;
}

function generateHarmonicSequence() {
  const pool = shards.map((s) => s.id);
  const seq = [];
  while (seq.length < 3) {
    const idx = Math.floor(Math.random() * pool.length);
    seq.push(pool.splice(idx, 1)[0]);
  }
  harmonicState.sequence = seq;
  harmonicState.progress = 0;
  for (const s of shards) {
    s.matched = false;
  }
}

generateHarmonicSequence();

// --- 3b. Player Vehicle & Input State (Phase 3) -----------------------------
const player = {
  x: CENTER_X,
  y: CENTER_Y - TRACK_MID_RADIUS,
  angle: 0, // Facing right (clockwise along top of track)
  speed: 0,
  maxSpeed: 320,
  maxReverseSpeed: -140,
  acceleration: 380,
  brakeDeceleration: 520,
  friction: 180,
  turnSpeed: 2.9,
  radius: 16,
  hitFlash: 0,
};

const keys = {
  up: false,
  down: false,
  left: false,
  right: false,
};

function handleKeyChange(event, isPressed) {
  const key = event.key.toLowerCase();
  if (event.key === "ArrowUp" || key === "w") {
    keys.up = isPressed;
    if (event.key === "ArrowUp") event.preventDefault();
  } else if (event.key === "ArrowDown" || key === "s") {
    keys.down = isPressed;
    if (event.key === "ArrowDown") event.preventDefault();
  } else if (event.key === "ArrowLeft" || key === "a") {
    keys.left = isPressed;
    if (event.key === "ArrowLeft") event.preventDefault();
  } else if (event.key === "ArrowRight" || key === "d") {
    keys.right = isPressed;
    if (event.key === "ArrowRight") event.preventDefault();
  }
}

window.addEventListener("keydown", (e) => handleKeyChange(e, true));
window.addEventListener("keyup", (e) => handleKeyChange(e, false));
window.addEventListener("blur", () => {
  keys.up = false;
  keys.down = false;
  keys.left = false;
  keys.right = false;
});

// --- 3c. Mouse & Keyboard Shard Interaction (Phase 4) -----------------------
function screenToLogical(clientX, clientY) {
  const rect = canvas.getBoundingClientRect();
  if (!rect.width || !rect.height) return { x: 0, y: 0 };
  return {
    x: ((clientX - rect.left) / rect.width) * LOGICAL_WIDTH,
    y: ((clientY - rect.top) / rect.height) * LOGICAL_HEIGHT,
  };
}

function findShardAtPoint(lx, ly) {
  for (const shard of shards) {
    if (Math.hypot(lx - shard.x, ly - shard.y) <= SHARD_HIT_RADIUS) {
      return shard;
    }
  }
  return null;
}

function findNearestShardToPlayer() {
  let nearest = null;
  let bestDist = Infinity;
  for (const shard of shards) {
    const d = Math.hypot(player.x - shard.x, player.y - shard.y);
    if (d < bestDist) {
      bestDist = d;
      nearest = shard;
    }
  }
  return nearest;
}

canvas.addEventListener("mousemove", (e) => {
  const pos = screenToLogical(e.clientX, e.clientY);
  const hit = findShardAtPoint(pos.x, pos.y);
  for (const shard of shards) {
    shard.hovered = shard === hit;
  }
  canvas.style.cursor = hit ? "pointer" : "default";
});

canvas.addEventListener("click", (e) => {
  const pos = screenToLogical(e.clientX, e.clientY);
  const hit = findShardAtPoint(pos.x, pos.y);
  if (hit) {
    activateShard(hit.id);
  }
});

window.addEventListener("keydown", (e) => {
  if (e.repeat) return;
  if (e.key >= "1" && e.key <= "8") {
    activateShard(Number(e.key));
  } else if (e.key === " " || e.key.toLowerCase() === "e") {
    if (e.key === " ") e.preventDefault();
    const nearest = findNearestShardToPlayer();
    if (nearest) {
      activateShard(nearest.id);
    }
  }
});

// Pre-render static stained-glass rose-window once at startup
buildStaticRoseWindow(bgCtx);

// --- 4. Initialization Helpers ----------------------------------------------

/**
 * Creates ambient floating arcane particles for the background atmosphere.
 */
function createParticles(count) {
  const list = [];
  for (let i = 0; i < count; i++) {
    list.push({
      x: Math.random() * LOGICAL_WIDTH,
      y: Math.random() * LOGICAL_HEIGHT,
      radius: 1.2 + Math.random() * 2.4,
      speedX: (Math.random() - 0.5) * 14,
      speedY: -8 - Math.random() * 16,
      phase: Math.random() * Math.PI * 2,
      colorPrefix: PARTICLE_COLORS[i % PARTICLE_COLORS.length],
    });
  }
  return list;
}

/**
 * Pre-renders the intricate dark-fantasy stained-glass rose-window architecture
 * onto an offscreen canvas for smooth rendering performance.
 */
function buildStaticRoseWindow(targetCtx) {
  // Deep obsidian-indigo backdrop
  const bgGradient = targetCtx.createRadialGradient(
    CENTER_X,
    CENTER_Y,
    40,
    CENTER_X,
    CENTER_Y,
    LOGICAL_WIDTH * 0.68
  );
  bgGradient.addColorStop(0, "#241644");
  bgGradient.addColorStop(0.45, "#120d26");
  bgGradient.addColorStop(1, "#05040a");

  targetCtx.fillStyle = bgGradient;
  targetCtx.fillRect(0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT);

  const angleStep = (Math.PI * 2) / ROSE_SEGMENTS;
  const ringRadii = [110, 195, 315, 435, 560, 700];

  // Concentric stained-glass wedges
  for (let r = ringRadii.length - 1; r >= 0; r--) {
    const outerR = ringRadii[r];
    const innerR = r === 0 ? 0 : ringRadii[r - 1];

    for (let i = 0; i < ROSE_SEGMENTS; i++) {
      const startAngle = i * angleStep - Math.PI / 2;
      const endAngle = startAngle + angleStep;

      targetCtx.beginPath();
      targetCtx.arc(CENTER_X, CENTER_Y, outerR, startAngle, endAngle);
      if (innerR > 0) {
        targetCtx.arc(CENTER_X, CENTER_Y, innerR, endAngle, startAngle, true);
      } else {
        targetCtx.lineTo(CENTER_X, CENTER_Y);
      }
      targetCtx.closePath();

      const colorIndex = (i + r) % GLASS_PALETTE.length;
      targetCtx.fillStyle = GLASS_PALETTE[colorIndex];
      targetCtx.fill();

      // Lead-came outline
      targetCtx.strokeStyle = "rgba(7, 5, 14, 0.9)";
      targetCtx.lineWidth = 3;
      targetCtx.stroke();
    }
  }

  // Symmetrical gothic petal medallions in the outer rose ring
  for (let i = 0; i < ROSE_SEGMENTS; i++) {
    const midAngle = (i + 0.5) * angleStep - Math.PI / 2;
    const petalX = CENTER_X + Math.cos(midAngle) * 380;
    const petalY = CENTER_Y + Math.sin(midAngle) * 380;

    targetCtx.beginPath();
    targetCtx.arc(petalX, petalY, 44, 0, Math.PI * 2);
    targetCtx.fillStyle = i % 2 === 0
      ? "rgba(86, 196, 240, 0.10)"
      : "rgba(218, 175, 64, 0.10)";
    targetCtx.fill();
    targetCtx.strokeStyle = "rgba(218, 175, 64, 0.28)";
    targetCtx.lineWidth = 2;
    targetCtx.stroke();

    // Inner quatrefoil diamond
    targetCtx.save();
    targetCtx.translate(petalX, petalY);
    targetCtx.rotate(midAngle + Math.PI / 2);
    targetCtx.beginPath();
    targetCtx.moveTo(0, -18);
    targetCtx.lineTo(12, 0);
    targetCtx.lineTo(0, 18);
    targetCtx.lineTo(-12, 0);
    targetCtx.closePath();
    targetCtx.fillStyle = "rgba(166, 118, 255, 0.16)";
    targetCtx.fill();
    targetCtx.strokeStyle = "rgba(140, 228, 255, 0.25)";
    targetCtx.lineWidth = 1.5;
    targetCtx.stroke();
    targetCtx.restore();
  }

  // Outer golden architectural rib rings
  [335, 435, 560].forEach((radius, idx) => {
    targetCtx.beginPath();
    targetCtx.arc(CENTER_X, CENTER_Y, radius, 0, Math.PI * 2);
    targetCtx.strokeStyle = idx === 1
      ? "rgba(212, 175, 55, 0.28)"
      : "rgba(116, 182, 240, 0.18)";
    targetCtx.lineWidth = 2;
    targetCtx.stroke();
  });

  // Radial vignette to frame the arena
  const vignette = targetCtx.createRadialGradient(
    CENTER_X,
    CENTER_Y,
    250,
    CENTER_X,
    CENTER_Y,
    LOGICAL_WIDTH * 0.65
  );
  vignette.addColorStop(0, "rgba(0, 0, 0, 0)");
  vignette.addColorStop(1, "rgba(4, 3, 9, 0.76)");

  targetCtx.fillStyle = vignette;
  targetCtx.fillRect(0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT);
}

// --- 5. Update Logic --------------------------------------------------------
function update(deltaTime) {
  gameState.elapsedTime += deltaTime;
  updateParticles(deltaTime);
  updatePlayer(deltaTime);
  updateShards(deltaTime);
}

/**
 * Updates shard bobbing positions, activation glow, error flash, and feedback timer.
 */
function updateShards(deltaTime) {
  for (let i = 0; i < shards.length; i++) {
    const shard = shards[i];
    const bob = Math.sin(gameState.elapsedTime * 2.2 + i * 0.8) * 4;
    shard.x = CENTER_X + Math.cos(shard.angle) * (SHARD_ORBIT_RADIUS + bob);
    shard.y = CENTER_Y + Math.sin(shard.angle) * (SHARD_ORBIT_RADIUS + bob);

    if (shard.activationGlow > 0) {
      shard.activationGlow = Math.max(0, shard.activationGlow - deltaTime * 1.4);
    }
    if (shard.errorFlash > 0) {
      shard.errorFlash = Math.max(0, shard.errorFlash - deltaTime * 2.0);
    }
  }

  if (harmonicState.feedbackTimer > 0) {
    harmonicState.feedbackTimer = Math.max(0, harmonicState.feedbackTimer - deltaTime);
    if (harmonicState.feedbackTimer === 0) {
      harmonicState.feedbackText = "Activate the 3-shard sequence (Click or 1-8)";
      harmonicState.feedbackType = "info";
    }
  }
}

/**
 * Processes activation of a symmetry shard against the 3-shard harmonic sequence.
 */
function activateShard(shardId) {
  const shard = shards.find((s) => s.id === shardId);
  if (!shard) return;

  const expectedId = harmonicState.sequence[harmonicState.progress];

  if (shardId === expectedId) {
    shard.activationGlow = 1;
    shard.matched = true;
    harmonicState.progress += 1;
    gameState.score += 100;

    if (harmonicState.progress >= harmonicState.sequence.length) {
      gameState.score += 200;
      harmonicState.feedbackText = "Harmony Complete! +300 Resonance";
      harmonicState.feedbackType = "success";
      harmonicState.feedbackTimer = 2.2;
      generateHarmonicSequence();
    } else {
      harmonicState.feedbackText = `Shard #${shard.id} (${shard.note}) Activated! (${harmonicState.progress}/3)`;
      harmonicState.feedbackType = "success";
      harmonicState.feedbackTimer = 1.6;
    }
  } else {
    shard.errorFlash = 1;
    harmonicState.progress = 0;
    for (const s of shards) {
      s.matched = false;
    }
    harmonicState.feedbackText = `Wrong Shard #${shard.id}! Sequence Reset`;
    harmonicState.feedbackType = "error";
    harmonicState.feedbackTimer = 1.8;
  }
}

/**
 * Updates player vehicle acceleration, braking, rotation, and track bounds.
 */
function updatePlayer(deltaTime) {
  // Acceleration and braking
  if (keys.up) {
    if (player.speed < 0) {
      player.speed += player.brakeDeceleration * deltaTime;
    } else {
      player.speed += player.acceleration * deltaTime;
    }
    if (player.speed > player.maxSpeed) {
      player.speed = player.maxSpeed;
    }
  } else if (keys.down) {
    if (player.speed > 0) {
      player.speed -= player.brakeDeceleration * deltaTime;
      if (player.speed < 0) player.speed = 0;
    } else {
      player.speed -= player.acceleration * 0.65 * deltaTime;
      if (player.speed < player.maxReverseSpeed) {
        player.speed = player.maxReverseSpeed;
      }
    }
  } else {
    // Natural coasting friction
    if (Math.abs(player.speed) <= player.friction * deltaTime) {
      player.speed = 0;
    } else {
      player.speed -= Math.sign(player.speed) * player.friction * deltaTime;
    }
  }

  // Smooth steering rotation
  const speedFactor = Math.min(1, Math.abs(player.speed) / 90);
  const steerAmount = player.turnSpeed * (0.35 + 0.65 * speedFactor) * deltaTime;
  const reverseSign = player.speed < -5 ? -1 : 1;

  if (keys.left) {
    player.angle -= steerAmount * reverseSign;
  }
  if (keys.right) {
    player.angle += steerAmount * reverseSign;
  }

  // Move vehicle along its heading
  player.x += Math.cos(player.angle) * player.speed * deltaTime;
  player.y += Math.sin(player.angle) * player.speed * deltaTime;

  // Keep player within the playable circular track
  constrainPlayerToTrack();

  if (player.hitFlash > 0) {
    player.hitFlash = Math.max(0, player.hitFlash - deltaTime);
  }
}

/**
 * Detects collisions with the inner and outer track borders and keeps the
 * player inside the playable circular racing track.
 */
function constrainPlayerToTrack() {
  const dx = player.x - CENTER_X;
  const dy = player.y - CENTER_Y;
  const dist = Math.hypot(dx, dy);

  const minRadius = TRACK_INNER_RADIUS + player.radius + 4;
  const maxRadius = TRACK_OUTER_RADIUS - player.radius - 4;

  const nx = dist > 0 ? dx / dist : 0;
  const ny = dist > 0 ? dy / dist : -1;

  if (dist < minRadius) {
    player.x = CENTER_X + nx * minRadius;
    player.y = CENTER_Y + ny * minRadius;
    player.speed *= 0.65;
    player.hitFlash = 0.18;
  } else if (dist > maxRadius) {
    player.x = CENTER_X + nx * maxRadius;
    player.y = CENTER_Y + ny * maxRadius;
    player.speed *= 0.65;
    player.hitFlash = 0.18;
  }
}

function updateParticles(deltaTime) {
  for (const p of particles) {
    p.x += p.speedX * deltaTime;
    p.y += p.speedY * deltaTime;

    // Wrap particles seamlessly around the screen
    if (p.y < -10) {
      p.y = LOGICAL_HEIGHT + 10;
      p.x = Math.random() * LOGICAL_WIDTH;
    }
    if (p.x < -10) p.x = LOGICAL_WIDTH + 10;
    if (p.x > LOGICAL_WIDTH + 10) p.x = -10;
  }
}

// --- 6. Drawing Functions ---------------------------------------------------

/**
 * Draws the pre-rendered stained-glass rose-window plus subtle animated light rays.
 */
function drawStainedGlassBackground() {
  ctx.drawImage(backgroundCanvas, 0, 0);

  // Subtle rotating golden & cyan light shimmer through the rose window
  ctx.save();
  ctx.translate(CENTER_X, CENTER_Y);
  ctx.rotate(gameState.elapsedTime * 0.04);

  const rayCount = 8;
  for (let i = 0; i < rayCount; i++) {
    const angle = (i * Math.PI * 2) / rayCount;
    ctx.save();
    ctx.rotate(angle);

    const rayGradient = ctx.createLinearGradient(0, 0, 0, -520);
    rayGradient.addColorStop(0, "rgba(130, 220, 255, 0.0)");
    rayGradient.addColorStop(0.35, i % 2 === 0
      ? "rgba(130, 220, 255, 0.05)"
      : "rgba(224, 182, 72, 0.05)");
    rayGradient.addColorStop(1, "rgba(0, 0, 0, 0)");

    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(-34, -520);
    ctx.lineTo(34, -520);
    ctx.closePath();
    ctx.fillStyle = rayGradient;
    ctx.fill();

    ctx.restore();
  }

  ctx.restore();
}

/**
 * Draws subtle floating arcane particles across the arena.
 */
function drawParticles() {
  ctx.save();
  for (const p of particles) {
    const alpha = 0.25 + 0.45 * (0.5 + 0.5 * Math.sin(gameState.elapsedTime * 2 + p.phase));
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
    ctx.fillStyle = `${p.colorPrefix}${alpha.toFixed(3)})`;
    ctx.fill();
  }
  ctx.restore();
}

/**
 * Draws the large circular racing track with glowing borders and symmetrical inlays.
 */
function drawRacingTrack() {
  const borderGlowPulse = 0.75 + 0.25 * Math.sin(gameState.elapsedTime * 2.4);

  // Track surface (high-contrast obsidian-slate ring so it stays clearly visible)
  ctx.beginPath();
  ctx.arc(CENTER_X, CENTER_Y, TRACK_OUTER_RADIUS, 0, Math.PI * 2);
  ctx.arc(CENTER_X, CENTER_Y, TRACK_INNER_RADIUS, 0, Math.PI * 2, true);
  ctx.closePath();

  const trackGradient = ctx.createRadialGradient(
    CENTER_X,
    CENTER_Y,
    TRACK_INNER_RADIUS,
    CENTER_X,
    CENTER_Y,
    TRACK_OUTER_RADIUS
  );
  trackGradient.addColorStop(0, "#151328");
  trackGradient.addColorStop(0.5, "#23203d");
  trackGradient.addColorStop(1, "#141225");

  ctx.fillStyle = trackGradient;
  ctx.fill();

  // Symmetrical geometric track filigree & rune markers (8-fold symmetry)
  const markers = 8;
  for (let i = 0; i < markers; i++) {
    const angle = (i * Math.PI * 2) / markers - Math.PI / 2;
    const mx = CENTER_X + Math.cos(angle) * TRACK_MID_RADIUS;
    const my = CENTER_Y + Math.sin(angle) * TRACK_MID_RADIUS;

    ctx.save();
    ctx.translate(mx, my);
    ctx.rotate(angle + Math.PI / 2);

    // Subtle diamond inlay on the track
    ctx.beginPath();
    ctx.moveTo(0, -14);
    ctx.lineTo(9, 0);
    ctx.lineTo(0, 14);
    ctx.lineTo(-9, 0);
    ctx.closePath();
    ctx.fillStyle = "rgba(130, 224, 255, 0.14)";
    ctx.fill();
    ctx.strokeStyle = "rgba(218, 178, 72, 0.35)";
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.restore();
  }

  // Subtle inner & outer lane accent rings
  [TRACK_INNER_RADIUS + 18, TRACK_OUTER_RADIUS - 18].forEach((r) => {
    ctx.beginPath();
    ctx.arc(CENTER_X, CENTER_Y, r, 0, Math.PI * 2);
    ctx.strokeStyle = "rgba(140, 220, 255, 0.16)";
    ctx.lineWidth = 1.5;
    ctx.stroke();
  });

  // Dashed center lane guide
  ctx.save();
  ctx.setLineDash([20, 16]);
  ctx.beginPath();
  ctx.arc(CENTER_X, CENTER_Y, TRACK_MID_RADIUS, 0, Math.PI * 2);
  ctx.strokeStyle = "rgba(240, 218, 158, 0.42)";
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.restore();

  // Glowing outer track border
  ctx.save();
  ctx.shadowColor = `rgba(110, 220, 255, ${0.55 * borderGlowPulse})`;
  ctx.shadowBlur = 16;
  ctx.beginPath();
  ctx.arc(CENTER_X, CENTER_Y, TRACK_OUTER_RADIUS, 0, Math.PI * 2);
  ctx.strokeStyle = "#d8b45a";
  ctx.lineWidth = 4;
  ctx.stroke();
  ctx.restore();

  // Glowing inner track border
  ctx.save();
  ctx.shadowColor = `rgba(176, 118, 255, ${0.55 * borderGlowPulse})`;
  ctx.shadowBlur = 14;
  ctx.beginPath();
  ctx.arc(CENTER_X, CENTER_Y, TRACK_INNER_RADIUS, 0, Math.PI * 2);
  ctx.strokeStyle = "#d8b45a";
  ctx.lineWidth = 4;
  ctx.stroke();
  ctx.restore();

  // Ornate start/finish gate at the top of the track
  ctx.save();
  ctx.shadowColor = "rgba(140, 232, 255, 0.7)";
  ctx.shadowBlur = 10;
  ctx.strokeStyle = "#f7e6b2";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(CENTER_X, CENTER_Y - TRACK_OUTER_RADIUS + 4);
  ctx.lineTo(CENTER_X, CENTER_Y - TRACK_INNER_RADIUS - 4);
  ctx.stroke();
  ctx.restore();
}

/**
 * Draws glowing interactive symmetry shards arranged symmetrically around the track.
 */
function drawSymmetryShards() {
  const nextExpectedId = harmonicState.sequence[harmonicState.progress];

  for (const shard of shards) {
    const isNextTarget = shard.id === nextExpectedId;
    const activeLevel = Math.max(shard.activationGlow, shard.matched ? 0.65 : 0);

    let glowColor = shard.isCyan
      ? "rgba(110, 228, 255, 0.65)"
      : "rgba(186, 122, 255, 0.65)";
    let glowBlur = 14;

    if (shard.errorFlash > 0) {
      glowColor = `rgba(255, 78, 108, ${0.9 * shard.errorFlash})`;
      glowBlur = 24;
    } else if (activeLevel > 0) {
      glowColor = "rgba(250, 218, 112, 0.95)";
      glowBlur = 24 + activeLevel * 10;
    } else if (shard.hovered) {
      glowBlur = 22;
    }

    ctx.save();
    ctx.translate(shard.x, shard.y);

    // Subtle pulsing ring on the next target shard or hovered shard
    if (isNextTarget || shard.hovered || activeLevel > 0 || shard.errorFlash > 0) {
      const ringPulse = 1 + Math.sin(gameState.elapsedTime * 5) * 0.08;
      ctx.beginPath();
      ctx.arc(0, 0, 22 * ringPulse, 0, Math.PI * 2);
      if (shard.errorFlash > 0) {
        ctx.strokeStyle = `rgba(255, 92, 120, ${0.85 * shard.errorFlash})`;
      } else if (activeLevel > 0) {
        ctx.strokeStyle = "rgba(250, 218, 112, 0.9)";
      } else if (isNextTarget) {
        ctx.strokeStyle = "rgba(243, 207, 114, 0.65)";
      } else {
        ctx.strokeStyle = "rgba(140, 232, 255, 0.65)";
      }
      ctx.lineWidth = 2;
      ctx.stroke();
    }

    // Draw crystal facets rotated radially
    ctx.save();
    ctx.rotate(shard.angle + Math.PI / 2);
    const scale = 1 + activeLevel * 0.18 + (shard.hovered ? 0.1 : 0);
    ctx.scale(scale, scale);

    ctx.shadowColor = glowColor;
    ctx.shadowBlur = glowBlur;

    // Left crystal facet
    ctx.beginPath();
    ctx.moveTo(0, -16);
    ctx.lineTo(-8, 0);
    ctx.lineTo(0, 12);
    ctx.closePath();
    ctx.fillStyle = shard.errorFlash > 0.2
      ? "#ff6b86"
      : activeLevel > 0.2
      ? "#ffe58f"
      : shard.isCyan
      ? "#8be8ff"
      : "#caa2ff";
    ctx.fill();

    // Right crystal facet
    ctx.beginPath();
    ctx.moveTo(0, -16);
    ctx.lineTo(8, 0);
    ctx.lineTo(0, 12);
    ctx.closePath();
    ctx.fillStyle = shard.errorFlash > 0.2
      ? "#c93252"
      : activeLevel > 0.2
      ? "#d4a638"
      : shard.isCyan
      ? "#3ca8dc"
      : "#7c50c8";
    ctx.fill();

    ctx.restore();

    // Small shard number badge (1-8) for keyboard & mouse clarity
    ctx.font = "bold 12px Georgia, serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = activeLevel > 0.2 ? "#fff5d6" : "#e6f2ff";
    ctx.fillText(String(shard.id), 0, 24);

    ctx.restore();
  }
}

/**
 * Draws the central crystal decoration with glowing aura and orbiting micro-shards.
 */
function drawCentralCrystal() {
  const pulse = 1 + Math.sin(gameState.elapsedTime * 2.2) * 0.05;
  const rotation = gameState.elapsedTime * 0.2;

  ctx.save();
  ctx.translate(CENTER_X, CENTER_Y);

  // Multi-tone arcane aura
  const glow = ctx.createRadialGradient(0, 0, 12, 0, 0, 130 * pulse);
  glow.addColorStop(0, "rgba(140, 232, 255, 0.50)");
  glow.addColorStop(0.45, "rgba(155, 92, 246, 0.26)");
  glow.addColorStop(0.75, "rgba(218, 175, 64, 0.12)");
  glow.addColorStop(1, "rgba(0, 0, 0, 0)");

  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(0, 0, 130 * pulse, 0, Math.PI * 2);
  ctx.fill();

  // Ornate golden pedestal rings
  ctx.beginPath();
  ctx.arc(0, 0, 92, 0, Math.PI * 2);
  ctx.fillStyle = "rgba(16, 12, 28, 0.92)";
  ctx.fill();
  ctx.strokeStyle = "rgba(216, 180, 90, 0.72)";
  ctx.lineWidth = 3;
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(0, 0, 76, 0, Math.PI * 2);
  ctx.strokeStyle = "rgba(130, 224, 255, 0.35)";
  ctx.lineWidth = 1.5;
  ctx.stroke();

  // Rotating 8-point faceted crystal star
  ctx.save();
  ctx.rotate(rotation);
  const points = 8;
  for (let i = 0; i < points; i++) {
    const angle = (i * Math.PI * 2) / points;
    const isMajor = i % 2 === 0;
    const length = (isMajor ? 68 : 48) * pulse;
    const width = isMajor ? 16 : 11;

    ctx.save();
    ctx.rotate(angle);

    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(-width, -length * 0.38);
    ctx.lineTo(0, -length);
    ctx.closePath();
    ctx.fillStyle = isMajor ? "#82e8ff" : "#c09aff";
    ctx.fill();

    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(width, -length * 0.38);
    ctx.lineTo(0, -length);
    ctx.closePath();
    ctx.fillStyle = isMajor ? "#3ea8d8" : "#7b52c7";
    ctx.fill();

    ctx.restore();
  }
  ctx.restore();

  // Orbiting micro-shards around the central crystal
  for (let i = 0; i < 4; i++) {
    const orbitAngle = -rotation * 1.6 + (i * Math.PI) / 2;
    const ox = Math.cos(orbitAngle) * 108;
    const oy = Math.sin(orbitAngle) * 108;

    ctx.save();
    ctx.translate(ox, oy);
    ctx.rotate(orbitAngle + Math.PI / 2);
    ctx.beginPath();
    ctx.moveTo(0, -7);
    ctx.lineTo(5, 0);
    ctx.lineTo(0, 7);
    ctx.lineTo(-5, 0);
    ctx.closePath();
    ctx.fillStyle = i % 2 === 0 ? "#8ce8ff" : "#f5cf70";
    ctx.fill();
    ctx.restore();
  }

  // Bright central gem core
  ctx.beginPath();
  ctx.moveTo(0, -22 * pulse);
  ctx.lineTo(18 * pulse, 0);
  ctx.lineTo(0, 22 * pulse);
  ctx.lineTo(-18 * pulse, 0);
  ctx.closePath();
  ctx.fillStyle = "#ebfcff";
  ctx.fill();
  ctx.strokeStyle = "#ffffff";
  ctx.lineWidth = 1.5;
  ctx.stroke();

  ctx.restore();
}

/**
 * Draws decorative carillon bells and glowing musical symbols around the rose window.
 */
function drawMusicalDecorations() {
  // 4 symmetrical carillon bells at intercardinal positions outside the track
  const bellAngles = [
    -Math.PI / 4,
    Math.PI / 4,
    (3 * Math.PI) / 4,
    (-3 * Math.PI) / 4,
  ];
  const bellRadius = TRACK_OUTER_RADIUS + 92;

  bellAngles.forEach((angle, idx) => {
    const bx = CENTER_X + Math.cos(angle) * bellRadius;
    const by = CENTER_Y + Math.sin(angle) * bellRadius;
    const sway = Math.sin(gameState.elapsedTime * 1.8 + idx) * 0.08;

    drawCarillonBell(bx, by, sway);
  });

  // Glowing musical symbols arranged symmetrically around the outer arc
  const musicSymbols = [
    { symbol: "♪", angle: -Math.PI / 2 - 0.32, color: "#8ce8ff" },
    { symbol: "♫", angle: -Math.PI / 2 + 0.32, color: "#f3cf72" },
    { symbol: "𝄞", angle: Math.PI / 2 - 0.32, color: "#f3cf72" },
    { symbol: "♫", angle: Math.PI / 2 + 0.32, color: "#8ce8ff" },
    { symbol: "♪", angle: 0, color: "#c39eff" },
    { symbol: "♪", angle: Math.PI, color: "#c39eff" },
  ];

  ctx.save();
  ctx.font = "28px Georgia, serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

  musicSymbols.forEach((item, idx) => {
    const floatOffset = Math.sin(gameState.elapsedTime * 2 + idx) * 4;
    const r = TRACK_OUTER_RADIUS + 68 + floatOffset;
    const x = CENTER_X + Math.cos(item.angle) * r;
    const y = CENTER_Y + Math.sin(item.angle) * r;

    ctx.shadowColor = item.color;
    ctx.shadowBlur = 12;
    ctx.fillStyle = item.color;
    ctx.fillText(item.symbol, x, y);
  });

  ctx.restore();
}

/**
 * Helper to draw a stylized golden carillon bell.
 */
function drawCarillonBell(x, y, swayAngle) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(swayAngle);

  ctx.shadowColor = "rgba(240, 196, 86, 0.55)";
  ctx.shadowBlur = 14;

  // Bell crown / loop
  ctx.beginPath();
  ctx.arc(0, -16, 4, 0, Math.PI * 2);
  ctx.strokeStyle = "#f2d27a";
  ctx.lineWidth = 2;
  ctx.stroke();

  // Bell body
  ctx.beginPath();
  ctx.moveTo(-6, -12);
  ctx.quadraticCurveTo(-10, 2, -15, 10);
  ctx.lineTo(15, 10);
  ctx.quadraticCurveTo(10, 2, 6, -12);
  ctx.closePath();

  const bellGrad = ctx.createLinearGradient(-14, -12, 14, 10);
  bellGrad.addColorStop(0, "#f5d77f");
  bellGrad.addColorStop(0.5, "#c89636");
  bellGrad.addColorStop(1, "#8d631e");
  ctx.fillStyle = bellGrad;
  ctx.fill();
  ctx.strokeStyle = "#fae4a2";
  ctx.lineWidth = 1.5;
  ctx.stroke();

  // Bell clapper
  ctx.beginPath();
  ctx.arc(0, 13, 3.5, 0, Math.PI * 2);
  ctx.fillStyle = "#8ce8ff";
  ctx.fill();

  ctx.restore();
}

/**
 * Draws the top-down dark-fantasy racing vehicle with arcane thruster animation.
 */
function drawPlayerCar() {
  const speedRatio = Math.min(1, Math.abs(player.speed) / player.maxSpeed);
  const pulse = 0.85 + 0.15 * Math.sin(gameState.elapsedTime * 12);

  ctx.save();
  ctx.translate(player.x, player.y);
  ctx.rotate(player.angle);

  // Subtle boundary-hit flash aura
  if (player.hitFlash > 0) {
    ctx.beginPath();
    ctx.arc(0, 0, player.radius + 8, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(255, 196, 110, ${(player.hitFlash / 0.18) * 0.35})`;
    ctx.fill();
  }

  // Arcane thruster flame behind the vehicle when moving
  if (Math.abs(player.speed) > 8) {
    const flameLen = (10 + speedRatio * 20) * pulse;
    const isForward = player.speed > 0;
    ctx.save();
    ctx.shadowColor = isForward ? "rgba(110, 228, 255, 0.9)" : "rgba(245, 180, 90, 0.85)";
    ctx.shadowBlur = 12;

    [-7, 7].forEach((offsetY) => {
      ctx.beginPath();
      if (isForward) {
        ctx.moveTo(-14, offsetY - 3);
        ctx.lineTo(-14 - flameLen, offsetY);
        ctx.lineTo(-14, offsetY + 3);
      } else {
        ctx.moveTo(14, offsetY - 2.5);
        ctx.lineTo(14 + flameLen * 0.65, offsetY);
        ctx.lineTo(14, offsetY + 2.5);
      }
      ctx.closePath();
      ctx.fillStyle = isForward ? "#8ce8ff" : "#f5cf70";
      ctx.fill();
    });
    ctx.restore();
  }

  // Vehicle soft drop-glow
  ctx.shadowColor = "rgba(120, 210, 255, 0.5)";
  ctx.shadowBlur = 12;

  // Outer swept dark-fantasy wing blades
  ctx.beginPath();
  ctx.moveTo(20, 0);
  ctx.lineTo(-6, -15);
  ctx.lineTo(-16, -11);
  ctx.lineTo(-11, 0);
  ctx.lineTo(-16, 11);
  ctx.lineTo(-6, 15);
  ctx.closePath();

  const hullGrad = ctx.createLinearGradient(-16, 0, 20, 0);
  hullGrad.addColorStop(0, "#241946");
  hullGrad.addColorStop(0.55, "#3b2c70");
  hullGrad.addColorStop(1, "#5c4da3");
  ctx.fillStyle = hullGrad;
  ctx.fill();
  ctx.strokeStyle = "#e6c367";
  ctx.lineWidth = 2;
  ctx.stroke();

  // Golden side trim ribs
  ctx.beginPath();
  ctx.moveTo(10, -5);
  ctx.lineTo(-8, -11);
  ctx.moveTo(10, 5);
  ctx.lineTo(-8, 11);
  ctx.strokeStyle = "rgba(245, 215, 130, 0.75)";
  ctx.lineWidth = 1.5;
  ctx.stroke();

  // Central glowing crystal canopy
  ctx.beginPath();
  ctx.moveTo(11, 0);
  ctx.lineTo(0, -5.5);
  ctx.lineTo(-7, 0);
  ctx.lineTo(0, 5.5);
  ctx.closePath();
  ctx.fillStyle = "#9cf0ff";
  ctx.fill();
  ctx.strokeStyle = "#ffffff";
  ctx.lineWidth = 1;
  ctx.stroke();

  ctx.restore();
}

/**
 * Draws the professional Phase 2/3 HUD: Title, Level, Score, Timer, Lives, and Speed.
 */
function drawHUD() {
  ctx.save();

  // --- Left HUD Panel: Game Title & Level ---
  drawHudPanel(22, 20, 326, 76);

  ctx.fillStyle = "#f4dfac";
  ctx.font = "bold 18px Georgia, serif";
  ctx.textAlign = "left";
  ctx.textBaseline = "middle";
  ctx.fillText(gameState.title, 40, 44);

  ctx.fillStyle = "#8ce8ff";
  ctx.font = "bold 16px Georgia, serif";
  ctx.fillText(`Level: ${gameState.level}`, 40, 72);

  // --- Right HUD Panel: Score, Timer, Lives & Speed ---
  drawHudPanel(LOGICAL_WIDTH - 328, 20, 306, 102);

  ctx.font = "bold 17px Georgia, serif";
  ctx.fillStyle = "#eef4fc";
  ctx.textAlign = "left";
  ctx.fillText(`Score: ${gameState.score}`, LOGICAL_WIDTH - 308, 44);

  ctx.fillStyle = "#f3cf72";
  ctx.textAlign = "right";
  ctx.fillText(`Time: ${formatTime(gameState.elapsedTime)}`, LOGICAL_WIDTH - 42, 44);

  // Lives label + 3 glowing crystal pips
  ctx.fillStyle = "#d9c8ff";
  ctx.textAlign = "left";
  ctx.fillText(`Lives: ${gameState.lives}`, LOGICAL_WIDTH - 308, 73);

  for (let i = 0; i < gameState.lives; i++) {
    drawLifeShardPip(LOGICAL_WIDTH - 208 + i * 24, 73);
  }

  // Current vehicle speed
  const displaySpeed = Math.round(Math.abs(player.speed));
  ctx.fillStyle = "#8ce8ff";
  ctx.textAlign = "left";
  ctx.fillText(`Speed: ${displaySpeed}`, LOGICAL_WIDTH - 308, 102);

  // --- Bottom-Left HUD Panel: 3-Shard Harmonic Sequence & Progress ---
  drawHudPanel(22, LOGICAL_HEIGHT - 108, 326, 88);

  ctx.fillStyle = "#f4dfac";
  ctx.font = "bold 15px Georgia, serif";
  ctx.textAlign = "left";
  ctx.fillText("HARMONIC SEQUENCE", 40, LOGICAL_HEIGHT - 84);

  ctx.fillStyle = "#c39eff";
  ctx.textAlign = "right";
  ctx.fillText(`${harmonicState.progress} / ${harmonicState.sequence.length}`, 330, LOGICAL_HEIGHT - 84);

  // Draw the 3 sequence slots
  for (let i = 0; i < harmonicState.sequence.length; i++) {
    const slotX = 40 + i * 96;
    const slotY = LOGICAL_HEIGHT - 64;
    const shardId = harmonicState.sequence[i];
    const isCompleted = i < harmonicState.progress;
    const isCurrent = i === harmonicState.progress;

    ctx.fillStyle = isCompleted
      ? "rgba(218, 178, 72, 0.30)"
      : isCurrent
      ? "rgba(130, 224, 255, 0.22)"
      : "rgba(22, 18, 40, 0.75)";
    ctx.strokeStyle = isCompleted
      ? "#f5cf70"
      : isCurrent
      ? "#8ce8ff"
      : "rgba(180, 160, 220, 0.35)";
    ctx.lineWidth = isCurrent ? 2 : 1.5;

    ctx.beginPath();
    ctx.roundRect(slotX, slotY, 82, 30, 6);
    ctx.fill();
    ctx.stroke();

    ctx.font = "bold 15px Georgia, serif";
    ctx.textAlign = "center";
    ctx.fillStyle = isCompleted ? "#ffe9a8" : isCurrent ? "#ffffff" : "#9aa8c7";
    ctx.fillText(`#${shardId} (${SHARD_NOTES[shardId - 1]})`, slotX + 41, slotY + 15);
  }

  // --- Top-Center Feedback Banner (Success / Incorrect / Hint) ---
  let fbBorder = "rgba(216, 178, 86, 0.45)";
  let fbText = "#dbe8ff";
  if (harmonicState.feedbackType === "success") {
    fbBorder = "rgba(140, 232, 255, 0.85)";
    fbText = "#9cf2ff";
  } else if (harmonicState.feedbackType === "error") {
    fbBorder = "rgba(255, 92, 120, 0.9)";
    fbText = "#ff99aa";
  }

  ctx.fillStyle = "rgba(11, 9, 22, 0.82)";
  ctx.strokeStyle = fbBorder;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.roundRect(CENTER_X - 210, 16, 420, 34, 8);
  ctx.fill();
  ctx.stroke();

  ctx.font = "bold 14px Georgia, serif";
  ctx.textAlign = "center";
  ctx.fillStyle = fbText;
  ctx.fillText(harmonicState.feedbackText, CENTER_X, 33);

  ctx.restore();
}

/**
 * Formats seconds as MM:SS for the HUD timer.
 */
function formatTime(totalSeconds) {
  const mins = Math.floor(totalSeconds / 60);
  const secs = Math.floor(totalSeconds % 60);
  return `${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`;
}

/**
 * Draws a small glowing shard pip representing a life in the HUD.
 */
function drawLifeShardPip(x, y) {
  ctx.save();
  ctx.translate(x, y);
  ctx.shadowColor = "rgba(140, 232, 255, 0.8)";
  ctx.shadowBlur = 8;

  ctx.beginPath();
  ctx.moveTo(0, -8);
  ctx.lineTo(6, 0);
  ctx.lineTo(0, 8);
  ctx.lineTo(-6, 0);
  ctx.closePath();
  ctx.fillStyle = "#8ce8ff";
  ctx.fill();
  ctx.strokeStyle = "#ffffff";
  ctx.lineWidth = 1;
  ctx.stroke();

  ctx.restore();
}

/**
 * Helper to draw an ornate dark-fantasy translucent HUD panel.
 */
function drawHudPanel(x, y, width, height) {
  ctx.save();
  ctx.fillStyle = "rgba(11, 9, 22, 0.82)";
  ctx.strokeStyle = "rgba(216, 178, 86, 0.65)";
  ctx.lineWidth = 2;

  ctx.beginPath();
  ctx.roundRect(x, y, width, height, 10);
  ctx.fill();
  ctx.stroke();

  // Subtle inner highlight
  ctx.strokeStyle = "rgba(140, 224, 255, 0.16)";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.roundRect(x + 3, y + 3, width - 6, height - 6, 8);
  ctx.stroke();
  ctx.restore();
}

// --- 7. Render & Main Game Loop ---------------------------------------------
function render() {
  ctx.clearRect(0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT);

  drawStainedGlassBackground();
  drawParticles();
  drawMusicalDecorations();
  drawRacingTrack();
  drawSymmetryShards();
  drawCentralCrystal();
  drawPlayerCar();
  drawHUD();
}

function gameLoop(timestamp) {
  if (!lastTimestamp) {
    lastTimestamp = timestamp;
  }

  const deltaTime = (timestamp - lastTimestamp) / 1000;
  lastTimestamp = timestamp;

  update(deltaTime);
  render();

  requestAnimationFrame(gameLoop);
}

// Start the game loop
requestAnimationFrame(gameLoop);
