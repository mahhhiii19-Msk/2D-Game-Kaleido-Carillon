// ============================================================================
// Symmetry-Shard Carillon — Phase 1
// ============================================================================
// Logical resolution: 1280 x 720
// Beginner-friendly, organized canvas setup with a dark-fantasy rose-window
// background, circular racing track, central crystal, HUD, and game loop.
// ============================================================================

// --- 1. Configuration & Constants -------------------------------------------
const LOGICAL_WIDTH = 1280;
const LOGICAL_HEIGHT = 720;

const CENTER_X = LOGICAL_WIDTH / 2;
const CENTER_Y = LOGICAL_HEIGHT / 2;

const TRACK_OUTER_RADIUS = 290;
const TRACK_INNER_RADIUS = 175;
const TRACK_MID_RADIUS = (TRACK_OUTER_RADIUS + TRACK_INNER_RADIUS) / 2;

const ROSE_SEGMENTS = 16;

// Dark fantasy stained-glass jewel tones
const GLASS_PALETTE = [
  "rgba(116, 44, 168, 0.36)",  // Amethyst
  "rgba(36, 86, 178, 0.36)",   // Sapphire
  "rgba(166, 38, 86, 0.34)",   // Crimson
  "rgba(34, 134, 118, 0.32)",  // Emerald
];

// --- 2. Canvas Setup --------------------------------------------------------
const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

// Ensure the internal drawing buffer matches the logical resolution
canvas.width = LOGICAL_WIDTH;
canvas.height = LOGICAL_HEIGHT;

// --- 3. Game State ----------------------------------------------------------
const gameState = {
  title: "Symmetry-Shard Carillon",
  score: 0,
  level: 1,
  elapsedTime: 0,
};

let lastTimestamp = 0;

// --- 4. Update Logic --------------------------------------------------------
function update(deltaTime) {
  // Advance elapsed time for subtle ambient crystal & glass animations
  gameState.elapsedTime += deltaTime;
}

// --- 5. Drawing Functions ---------------------------------------------------

/**
 * Draws the dark fantasy stained-glass rose-window background.
 */
function drawStainedGlassBackground() {
  // Deep obsidian-violet backdrop
  const bgGradient = ctx.createRadialGradient(
    CENTER_X,
    CENTER_Y,
    40,
    CENTER_X,
    CENTER_Y,
    LOGICAL_WIDTH * 0.65
  );
  bgGradient.addColorStop(0, "#1c1333");
  bgGradient.addColorStop(0.5, "#100b1e");
  bgGradient.addColorStop(1, "#06040a");

  ctx.fillStyle = bgGradient;
  ctx.fillRect(0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT);

  const angleStep = (Math.PI * 2) / ROSE_SEGMENTS;
  const ringRadii = [120, 220, 340, 480, 640];

  // Draw colored stained-glass wedges across concentric rings
  for (let r = ringRadii.length - 1; r >= 0; r--) {
    const outerR = ringRadii[r];
    const innerR = r === 0 ? 0 : ringRadii[r - 1];

    for (let i = 0; i < ROSE_SEGMENTS; i++) {
      const startAngle = i * angleStep - Math.PI / 2;
      const endAngle = startAngle + angleStep;

      ctx.beginPath();
      ctx.arc(CENTER_X, CENTER_Y, outerR, startAngle, endAngle);
      if (innerR > 0) {
        ctx.arc(CENTER_X, CENTER_Y, innerR, endAngle, startAngle, true);
      } else {
        ctx.lineTo(CENTER_X, CENTER_Y);
      }
      ctx.closePath();

      // Alternate jewel colors around the rose window
      const colorIndex = (i + r) % GLASS_PALETTE.length;
      ctx.fillStyle = GLASS_PALETTE[colorIndex];
      ctx.fill();

      // Dark lead-came outline between panes
      ctx.strokeStyle = "rgba(8, 6, 14, 0.85)";
      ctx.lineWidth = 3;
      ctx.stroke();
    }
  }

  // Draw decorative gothic petal arches in the outer rose ring
  for (let i = 0; i < ROSE_SEGMENTS; i++) {
    const midAngle = (i + 0.5) * angleStep - Math.PI / 2;
    const petalX = CENTER_X + Math.cos(midAngle) * 395;
    const petalY = CENTER_Y + Math.sin(midAngle) * 395;

    ctx.beginPath();
    ctx.arc(petalX, petalY, 46, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(212, 175, 55, 0.08)";
    ctx.fill();
    ctx.strokeStyle = "rgba(212, 175, 55, 0.22)";
    ctx.lineWidth = 2;
    ctx.stroke();
  }

  // Subtle radial vignette to focus attention on the track
  const vignette = ctx.createRadialGradient(
    CENTER_X,
    CENTER_Y,
    240,
    CENTER_X,
    CENTER_Y,
    LOGICAL_WIDTH * 0.62
  );
  vignette.addColorStop(0, "rgba(0, 0, 0, 0)");
  vignette.addColorStop(1, "rgba(4, 3, 8, 0.72)");

  ctx.fillStyle = vignette;
  ctx.fillRect(0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT);
}

/**
 * Draws the basic circular racing track around the center.
 */
function drawRacingTrack() {
  // Track surface (donut ring)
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
  trackGradient.addColorStop(0, "#161426");
  trackGradient.addColorStop(0.5, "#1f1c34");
  trackGradient.addColorStop(1, "#141222");

  ctx.fillStyle = trackGradient;
  ctx.fill();

  // Outer gold-trimmed track border
  ctx.beginPath();
  ctx.arc(CENTER_X, CENTER_Y, TRACK_OUTER_RADIUS, 0, Math.PI * 2);
  ctx.strokeStyle = "#c9a449";
  ctx.lineWidth = 4;
  ctx.stroke();

  // Inner gold-trimmed track border
  ctx.beginPath();
  ctx.arc(CENTER_X, CENTER_Y, TRACK_INNER_RADIUS, 0, Math.PI * 2);
  ctx.strokeStyle = "#c9a449";
  ctx.lineWidth = 4;
  ctx.stroke();

  // Dashed center lane guide
  ctx.save();
  ctx.setLineDash([18, 16]);
  ctx.beginPath();
  ctx.arc(CENTER_X, CENTER_Y, TRACK_MID_RADIUS, 0, Math.PI * 2);
  ctx.strokeStyle = "rgba(235, 215, 160, 0.35)";
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.restore();

  // Simple start/finish line at the top of the track
  ctx.save();
  ctx.strokeStyle = "rgba(245, 226, 170, 0.8)";
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(CENTER_X, CENTER_Y - TRACK_OUTER_RADIUS + 4);
  ctx.lineTo(CENTER_X, CENTER_Y - TRACK_INNER_RADIUS - 4);
  ctx.stroke();
  ctx.restore();
}

/**
 * Draws the central crystal decoration at the heart of the arena.
 */
function drawCentralCrystal() {
  const pulse = 1 + Math.sin(gameState.elapsedTime * 2.2) * 0.05;
  const rotation = gameState.elapsedTime * 0.18;

  ctx.save();
  ctx.translate(CENTER_X, CENTER_Y);

  // Soft arcane glow behind the crystal
  const glow = ctx.createRadialGradient(0, 0, 10, 0, 0, 115 * pulse);
  glow.addColorStop(0, "rgba(130, 225, 255, 0.45)");
  glow.addColorStop(0.5, "rgba(155, 92, 246, 0.22)");
  glow.addColorStop(1, "rgba(0, 0, 0, 0)");

  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(0, 0, 115 * pulse, 0, Math.PI * 2);
  ctx.fill();

  // Decorative ornate pedestal ring
  ctx.beginPath();
  ctx.arc(0, 0, 88, 0, Math.PI * 2);
  ctx.fillStyle = "rgba(18, 14, 30, 0.9)";
  ctx.fill();
  ctx.strokeStyle = "rgba(201, 164, 73, 0.65)";
  ctx.lineWidth = 3;
  ctx.stroke();

  // Rotating outer crystal shards (8-point star)
  ctx.rotate(rotation);
  const points = 8;
  for (let i = 0; i < points; i++) {
    const angle = (i * Math.PI * 2) / points;
    const isMajor = i % 2 === 0;
    const length = (isMajor ? 66 : 46) * pulse;
    const width = isMajor ? 16 : 11;

    ctx.save();
    ctx.rotate(angle);

    // Left facet
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(-width, -length * 0.38);
    ctx.lineTo(0, -length);
    ctx.closePath();
    ctx.fillStyle = isMajor ? "#7be3ff" : "#b892ff";
    ctx.fill();

    // Right facet
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(width, -length * 0.38);
    ctx.lineTo(0, -length);
    ctx.closePath();
    ctx.fillStyle = isMajor ? "#3ea8d8" : "#7b52c7";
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
  ctx.fillStyle = "#e8fbff";
  ctx.fill();
  ctx.strokeStyle = "#ffffff";
  ctx.lineWidth = 1.5;
  ctx.stroke();

  ctx.restore();
}

/**
 * Draws a simple HUD showing the game title, score, and level.
 */
function drawHUD() {
  ctx.save();

  // Left HUD panel: Game Title
  drawHudPanel(24, 20, 380, 52);
  ctx.fillStyle = "#f2dfb0";
  ctx.font = "bold 22px Georgia, serif";
  ctx.textAlign = "left";
  ctx.textBaseline = "middle";
  ctx.fillText(gameState.title.toUpperCase(), 42, 46);

  // Right HUD panel: Score and Level
  drawHudPanel(LOGICAL_WIDTH - 294, 20, 270, 52);
  ctx.font = "bold 20px Georgia, serif";
  ctx.fillStyle = "#e6edf7";
  ctx.textAlign = "left";
  ctx.fillText(`Score: ${gameState.score}`, LOGICAL_WIDTH - 274, 46);

  ctx.fillStyle = "#8ce4ff";
  ctx.textAlign = "right";
  ctx.fillText(`Level: ${gameState.level}`, LOGICAL_WIDTH - 42, 46);

  ctx.restore();
}

/**
 * Helper to draw a dark fantasy translucent HUD panel.
 */
function drawHudPanel(x, y, width, height) {
  ctx.fillStyle = "rgba(12, 10, 22, 0.78)";
  ctx.strokeStyle = "rgba(201, 164, 73, 0.55)";
  ctx.lineWidth = 2;

  ctx.beginPath();
  ctx.roundRect(x, y, width, height, 8);
  ctx.fill();
  ctx.stroke();
}

// --- 6. Render & Main Game Loop ---------------------------------------------
function render() {
  ctx.clearRect(0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT);

  drawStainedGlassBackground();
  drawRacingTrack();
  drawCentralCrystal();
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
