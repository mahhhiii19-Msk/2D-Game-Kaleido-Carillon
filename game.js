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

// --- 3. Game State & Level Configurations -----------------------------------
const LEVEL_1_TIME_LIMIT = 60;

const LEVEL_CONFIGS = {
  1: {
    name: "SYMMETRY-SHARD CARILLON",
    subtitle: "The First Acoustic Gate",
    timeLimit: 60,
    sequenceLength: 3,
    timingSpeed: 0.85,
    obstacleSpeedMultiplier: 1.0,
    glassPalette: [
      "rgba(122, 48, 184, 0.40)",
      "rgba(42, 92, 196, 0.38)",
      "rgba(36, 168, 198, 0.32)",
      "rgba(202, 156, 54, 0.28)",
    ],
    bgCenter: "#241644",
    bgMid: "#120d26",
    bgEdge: "#05040a",
    trackInner: "#151328",
    trackMid: "#23203d",
    trackOuter: "#141225",
    trackBorder: "#d8b45a",
  },
  2: {
    name: "HARMONIC RACEWAY",
    subtitle: "Emerald Sanctuary of Four Chimes",
    timeLimit: 75,
    sequenceLength: 4,
    timingSpeed: 1.02,
    obstacleSpeedMultiplier: 1.25,
    glassPalette: [
      "rgba(22, 152, 134, 0.40)",
      "rgba(38, 128, 204, 0.38)",
      "rgba(218, 148, 42, 0.34)",
      "rgba(156, 44, 108, 0.32)",
    ],
    bgCenter: "#0f2d2e",
    bgMid: "#091b22",
    bgEdge: "#040a0e",
    trackInner: "#102429",
    trackMid: "#19363d",
    trackOuter: "#0e2024",
    trackBorder: "#5ee6d0",
  },
  3: {
    name: "SPLIT-SYMMETRY CIRCUIT",
    subtitle: "Dual-Lane Resonance Track",
    timeLimit: 90,
    sequenceLength: 4,
    timingSpeed: 1.05,
    obstacleSpeedMultiplier: 1.25,
    dualLane: true,
    glassPalette: [
      "rgba(42, 108, 224, 0.40)",
      "rgba(196, 46, 118, 0.36)",
      "rgba(224, 174, 58, 0.34)",
      "rgba(46, 186, 206, 0.32)",
    ],
    bgCenter: "#1a1038",
    bgMid: "#0d0920",
    bgEdge: "#040309",
    trackInner: "#14112c",
    trackMid: "#221a42",
    trackOuter: "#12152d",
    trackBorder: "#f3cf72",
  },
  4: {
    name: "TILTED CRYSTAL TRIAL",
    subtitle: "Transport the Sacred Crystal Safely",
    timeLimit: 90,
    sequenceLength: 4,
    timingSpeed: 1.0,
    obstacleSpeedMultiplier: 1.15,
    dualLane: false,
    hasCrystalPayload: true,
    glassPalette: [
      "rgba(218, 156, 48, 0.38)",
      "rgba(148, 52, 186, 0.36)",
      "rgba(42, 178, 206, 0.32)",
      "rgba(182, 46, 92, 0.32)",
    ],
    bgCenter: "#281430",
    bgMid: "#130a1c",
    bgEdge: "#050308",
    trackInner: "#1b1126",
    trackMid: "#2c1b3b",
    trackOuter: "#160d20",
    trackBorder: "#ffd470",
  },
  5: {
    name: "MASTER CARILLON",
    subtitle: "The Final Racing Circuit",
    timeLimit: 120,
    sequenceLength: 5,
    dualTargetLength: 2,
    timingSpeed: 1.1,
    obstacleSpeedMultiplier: 1.25,
    dualLane: true,
    hasCrystalPayload: true,
    isFinalCircuit: true,
    glassPalette: [
      "rgba(232, 180, 62, 0.40)",
      "rgba(54, 178, 224, 0.36)",
      "rgba(162, 66, 212, 0.36)",
      "rgba(208, 56, 118, 0.32)",
    ],
    bgCenter: "#261648",
    bgMid: "#100c24",
    bgEdge: "#040308",
    trackInner: "#161230",
    trackMid: "#271f4a",
    trackOuter: "#13122a",
    trackBorder: "#ffe082",
  },
};

// --- 3i. Crystal Payload & Checkpoint State (Phase 15, Level 4) -------------
const PAYLOAD_CHECKPOINT_ANGLES = [-Math.PI / 2, 0, Math.PI / 2, Math.PI];

const crystalPayload = {
  x: CENTER_X,
  y: CENTER_Y - TRACK_MID_RADIUS,
  rotation: 0,
  floatOffset: 0,
  stability: 100, // 0..100
  tilt: 0,        // -1..1 prepared for Phase 16 beam balancing
  status: "STABLE", // "STABLE" | "WOBBLING" | "CRITICAL"
  checkpointIndex: 0,
  checkpointX: CENTER_X + 36,
  checkpointY: CENTER_Y - TRACK_MID_RADIUS,
  checkpointAngle: 0,
};

// --- 3j. Final Boss Gate State (Phase 19, Level 5) --------------------------
const BOSS_GATE_STAGES = 3;

const bossGateState = {
  stage: 1,
  totalStages: BOSS_GATE_STAGES,
  stageFlash: 0,
  unlockBannerTimer: 0,
  shockwaveRadius: 0,
};

// --- 3f. Dual-Lane Track Structure (Phase 11) -------------------------------
const dualLaneState = {
  activeLane: 1, // 0 = Inner Lane, 1 = Outer Lane
  innerLaneRadius: (TRACK_INNER_RADIUS + TRACK_MID_RADIUS) / 2,
  outerLaneRadius: (TRACK_MID_RADIUS + TRACK_OUTER_RADIUS) / 2,
  dividerRadius: TRACK_MID_RADIUS,
  laneSwitchTarget: null, // null | 0 | 1
  innerNodeAngle: -Math.PI / 2,
  outerNodeAngle: Math.PI / 2,
};

// --- 3g. Misaligned Symmetry Axes State (Phase 12, visual-only) -----------
const symmetryAxes = {
  innerAxisAngle: -Math.PI / 2,
  outerAxisAngle: -Math.PI / 2 + 0.32,
  deltaDeg: 18,
  isMisaligned: true,
  misalignThresholdDeg: 10,
};

// --- 3h. Dual-Target Mechanic State (Phase 13, Level 3) ---------------------
const dualTargetState = {
  inner: {
    lane: 0,
    label: "INNER",
    sequence: [],
    noteSequence: [],
    progress: 0,
    completed: false,
    glow: 0,
  },
  outer: {
    lane: 1,
    label: "OUTER",
    sequence: [],
    noteSequence: [],
    progress: 0,
    completed: false,
    glow: 0,
  },
};

const gameState = {
  title: "SYMMETRY-SHARD CARILLON",
  level: 1,
  score: 0,
  lives: 3,
  elapsedTime: 0,
  timeRemaining: LEVEL_1_TIME_LIMIT,
  status: "playing", // "playing" | "intro" | "paused" | "won" | "gameover" | "level3_ready" | "final_victory"
  gameOverReason: "",
  completedLevels: [],
};

// --- 3k. Polish: Stats, Audio Mute/BGM & HUD Action Buttons (Phase 20) ------
const gameStats = {
  perfectHits: 0,
  goodHits: 0,
  missHits: 0,
  totalPlayTime: 0,
};

const audioState = {
  muted: false,
  bgmTimer: 0,
  bgmStep: 0,
};

const BGM_MELODY = [261.63, 329.63, 392.0, 523.25, 440.0, 392.0, 329.63, 293.66];

const pauseButton = { x: 356, y: 18, width: 68, height: 30, hovered: false };
const muteButton = { x: 856, y: 18, width: 88, height: 30, hovered: false };
const levelSelectButtons = [1, 2, 3, 4, 5].map((lvl, idx) => ({
  level: lvl,
  x: CENTER_X - 165 + idx * 68,
  y: CENTER_Y + 26,
  width: 58,
  height: 36,
  hovered: false,
}));

// --- 3a. Acoustic Gate & Finish Line State (Phase 5 & 9) --------------------
const acousticGate = {
  x: CENTER_X,
  y: CENTER_Y + TRACK_MID_RADIUS,
  state: "LOCKED", // "LOCKED" | "CHARGING" | "UNLOCKED" | "OPEN"
  unlocked: false,
  charge: 0,       // Smoothly animated 0..1 charge level
  targetCharge: 0, // Target charge from musical sequence progress
  openProgress: 0, // 0 = closed, 1 = fully open
  surgeFlash: 0,   // Visual surge on PERFECT timing charge
  passed: false,
};

const finishLine = {
  x: CENTER_X,
  yMin: CENTER_Y - TRACK_OUTER_RADIUS + 4,
  yMax: CENTER_Y - TRACK_INNER_RADIUS - 4,
};

const restartButton = {
  x: CENTER_X - 120,
  y: CENTER_Y + 76,
  width: 240,
  height: 48,
  hovered: false,
};

const nextLevelButton = {
  x: CENTER_X - 120,
  y: CENTER_Y + 20,
  width: 240,
  height: 46,
  hovered: false,
};

let lastTimestamp = 0;
const particles = createParticles(PARTICLE_COUNT);

// --- 3b. Interactive Symmetry Shards & Musical Sequence (Phase 4 & 6) -------
const SHARD_COUNT = 8;
const SHARD_ORBIT_RADIUS = TRACK_OUTER_RADIUS + 34;
const SHARD_HIT_RADIUS = 28;
const SHARD_NOTES = ["C4", "D4", "E4", "F4", "G4", "A4", "B4", "C5"];
const SHARD_FREQUENCIES = [261.63, 293.66, 329.63, 349.23, 392.0, 440.0, 493.88, 523.25];

const shards = createSymmetryShards(SHARD_COUNT);
const noteRipples = [];

// Web Audio API synthesizer for original carillon shard tones
let audioCtx = null;

function getAudioContext() {
  if (audioState.muted) return null;
  if (typeof window === "undefined") return null;
  const AudioContextClass = window.AudioContext || window.webkitAudioContext;
  if (!AudioContextClass) return null;
  if (!audioCtx) {
    audioCtx = new AudioContextClass();
  }
  if (audioCtx.state === "suspended") {
    audioCtx.resume().catch(() => {});
  }
  return audioCtx;
}

/**
 * Plays a gentle, original ambient carillon melody in the background.
 */
function updateBackgroundMusic(deltaTime) {
  if (audioState.muted || gameState.status !== "playing") return;
  audioState.bgmTimer += deltaTime;
  if (audioState.bgmTimer >= 0.72) {
    audioState.bgmTimer = 0;
    const freq = BGM_MELODY[audioState.bgmStep % BGM_MELODY.length];
    audioState.bgmStep += 1;

    const ac = getAudioContext();
    if (!ac) return;
    const now = ac.currentTime;
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.032, now + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.65);
    osc.connect(gain);
    gain.connect(ac.destination);
    osc.start(now);
    osc.stop(now + 0.68);
  }
}

function toggleMute() {
  audioState.muted = !audioState.muted;
}

function togglePause() {
  if (gameState.status === "playing") {
    gameState.status = "paused";
  } else if (gameState.status === "paused") {
    gameState.status = "playing";
  }
}

/**
 * Plays an original carillon bell tone using the Web Audio API.
 */
function playShardTone(frequency, isError = false) {
  const ac = getAudioContext();
  if (!ac) return;

  const now = ac.currentTime;
  const oscMain = ac.createOscillator();
  const oscOver = ac.createOscillator();
  const gain = ac.createGain();

  if (isError) {
    oscMain.type = "sawtooth";
    oscMain.frequency.setValueAtTime(135, now);
    oscMain.frequency.exponentialRampToValueAtTime(98, now + 0.25);

    oscOver.type = "triangle";
    oscOver.frequency.setValueAtTime(143, now);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.12, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
  } else {
    oscMain.type = "sine";
    oscMain.frequency.setValueAtTime(frequency, now);

    // Soft bell overtone at 2x frequency
    oscOver.type = "triangle";
    oscOver.frequency.setValueAtTime(frequency * 2, now);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.18, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.55);
  }

  oscMain.connect(gain);
  oscOver.connect(gain);
  gain.connect(ac.destination);

  oscMain.start(now);
  oscOver.start(now);
  oscMain.stop(now + 0.6);
  oscOver.stop(now + 0.6);
}

/**
 * Plays a brief ascending 3-note chime when the musical sequence is completed.
 */
function playSequenceCompleteChime(noteList) {
  const ac = getAudioContext();
  if (!ac) return;

  noteList.forEach((note, idx) => {
    const shard = shards.find((s) => s.note === note);
    if (!shard) return;
    const start = ac.currentTime + idx * 0.09;
    const osc = ac.createOscillator();
    const gain = ac.createGain();

    osc.type = "sine";
    osc.frequency.setValueAtTime(shard.frequency, start);

    gain.gain.setValueAtTime(0.001, start);
    gain.gain.linearRampToValueAtTime(0.12, start + 0.01);
    gain.gain.exponentialRampToValueAtTime(0.001, start + 0.35);

    osc.connect(gain);
    gain.connect(ac.destination);
    osc.start(start);
    osc.stop(start + 0.38);
  });
}

/**
 * Plays original Web Audio sound effects for acoustic gate state changes.
 */
function playGateStateSound(newState) {
  const ac = getAudioContext();
  if (!ac) return;

  const now = ac.currentTime;
  if (newState === "CHARGING") {
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(392, now);
    osc.frequency.exponentialRampToValueAtTime(523.25, now + 0.18);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.08, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.22);
    osc.connect(gain);
    gain.connect(ac.destination);
    osc.start(now);
    osc.stop(now + 0.24);
  } else if (newState === "UNLOCKED") {
    [523.25, 659.25, 783.99].forEach((freq, i) => {
      const osc = ac.createOscillator();
      const gain = ac.createGain();
      const start = now + i * 0.05;
      osc.type = "sine";
      osc.frequency.setValueAtTime(freq, start);
      gain.gain.setValueAtTime(0.001, start);
      gain.gain.linearRampToValueAtTime(0.11, start + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, start + 0.45);
      osc.connect(gain);
      gain.connect(ac.destination);
      osc.start(start);
      osc.stop(start + 0.48);
    });
  } else if (newState === "OPEN") {
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(523.25, now);
    osc.frequency.exponentialRampToValueAtTime(1046.5, now + 0.28);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.1, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.38);
    osc.connect(gain);
    gain.connect(ac.destination);
    osc.start(now);
    osc.stop(now + 0.4);
  } else if (newState === "LOCKED") {
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(220, now);
    osc.frequency.exponentialRampToValueAtTime(146.83, now + 0.24);
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.09, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
    osc.connect(gain);
    gain.connect(ac.destination);
    osc.start(now);
    osc.stop(now + 0.3);
  }
}

/**
 * Plays an original Web Audio fanfare for Final Boss Gate stages and unlock.
 */
function playBossGateSound(stageNum, isFinalUnlock = false) {
  const ac = getAudioContext();
  if (!ac) return;

  const now = ac.currentTime;
  const notes = isFinalUnlock
    ? [523.25, 659.25, 783.99, 1046.5]
    : [392.0 + stageNum * 65, 523.25 + stageNum * 65, 659.25 + stageNum * 65];

  notes.forEach((freq, i) => {
    const osc = ac.createOscillator();
    const gain = ac.createGain();
    const start = now + i * 0.07;
    osc.type = isFinalUnlock ? "sine" : "triangle";
    osc.frequency.setValueAtTime(freq, start);
    gain.gain.setValueAtTime(0.001, start);
    gain.gain.linearRampToValueAtTime(isFinalUnlock ? 0.14 : 0.1, start + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, start + (isFinalUnlock ? 0.65 : 0.4));
    osc.connect(gain);
    gain.connect(ac.destination);
    osc.start(start);
    osc.stop(start + 0.7);
  });
}

const harmonicState = {
  sequence: [],
  noteSequence: [],
  progress: 0,
  feedbackText: "Play the 3-note sequence (Click or 1-8)",
  feedbackType: "info", // "info" | "success" | "error"
  feedbackTimer: 0,
};

// --- 3d. Resonance Timing Meter State (Phase 7) -----------------------------
const timingMeter = {
  cursor: 0.5,        // Normalized 0..1 position
  direction: 1,       // +1 or -1 bounce
  speed: 0.85,        // Fair, beginner-friendly sweep speed
  perfectHalfWidth: 0.08, // [0.42, 0.58] -> PERFECT
  goodHalfWidth: 0.22,    // [0.28, 0.72] -> GOOD
  lastRating: "",         // "PERFECT" | "GOOD" | "MISS"
  ratingTimer: 0,
};

function updateTimingMeter(deltaTime) {
  timingMeter.cursor += timingMeter.direction * timingMeter.speed * deltaTime;
  if (timingMeter.cursor >= 1) {
    timingMeter.cursor = 1;
    timingMeter.direction = -1;
  } else if (timingMeter.cursor <= 0) {
    timingMeter.cursor = 0;
    timingMeter.direction = 1;
  }

  if (timingMeter.ratingTimer > 0) {
    timingMeter.ratingTimer = Math.max(0, timingMeter.ratingTimer - deltaTime);
    if (timingMeter.ratingTimer === 0) {
      timingMeter.lastRating = "";
    }
  }
}

function evaluateTiming() {
  const dist = Math.abs(timingMeter.cursor - 0.5);
  if (dist <= timingMeter.perfectHalfWidth) return "PERFECT";
  if (dist <= timingMeter.goodHalfWidth) return "GOOD";
  return "MISS";
}

function createSymmetryShards(count) {
  const list = [];
  for (let i = 0; i < count; i++) {
    const angle = (i * Math.PI * 2) / count - Math.PI / 2;
    list.push({
      id: i + 1,
      note: SHARD_NOTES[i % SHARD_NOTES.length],
      frequency: SHARD_FREQUENCIES[i % SHARD_FREQUENCIES.length],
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

// --- 3e. Moving Track Obstacles State (Phase 8 & 14) ------------------------
function createObstacles(levelNum = 1) {
  const cfg = LEVEL_CONFIGS[levelNum] || LEVEL_CONFIGS[1];

  if (cfg.dualLane) {
    return [
      // Inner Lane (lane 0): Counter-clockwise Shard Sentinels
      {
        type: "orbiter",
        lane: 0,
        angle: Math.PI * 0.2,
        angularSpeed: -0.45,
        orbitRadius: dualLaneState.innerLaneRadius,
        radius: 12,
        x: 0,
        y: 0,
        hitFlash: 0,
      },
      {
        type: "orbiter",
        lane: 0,
        angle: Math.PI * 1.2,
        angularSpeed: -0.45,
        orbitRadius: dualLaneState.innerLaneRadius,
        radius: 12,
        x: 0,
        y: 0,
        hitFlash: 0,
      },
      // Inner Lane (lane 0): Gentle Harmonic Pulse Sweeper (clear of Inner Target at PI)
      {
        type: "pulse",
        lane: 0,
        baseAngle: Math.PI * 0.52,
        angle: Math.PI * 0.52,
        orbitRadius: dualLaneState.innerLaneRadius,
        radius: 12,
        phase: 0.5,
        x: 0,
        y: 0,
        hitFlash: 0,
      },
      // Outer Lane (lane 1): Radial Pendulums confined to Outer Lane
      {
        type: "pendulum",
        lane: 1,
        baseAngle: -Math.PI * 0.18,
        angle: -Math.PI * 0.18,
        orbitRadius: dualLaneState.outerLaneRadius,
        radius: 12,
        phase: 0,
        x: 0,
        y: 0,
        hitFlash: 0,
      },
      {
        type: "pendulum",
        lane: 1,
        baseAngle: Math.PI * 0.82,
        angle: Math.PI * 0.82,
        orbitRadius: dualLaneState.outerLaneRadius,
        radius: 12,
        phase: Math.PI,
        x: 0,
        y: 0,
        hitFlash: 0,
      },
      // Outer Lane (lane 1): Clockwise Drifter (distinct pattern from Inner Lane)
      {
        type: "orbiter",
        lane: 1,
        angle: Math.PI * 1.5,
        angularSpeed: 0.36,
        orbitRadius: dualLaneState.outerLaneRadius,
        radius: 12,
        x: 0,
        y: 0,
        hitFlash: 0,
      },
    ];
  }

  return [
    // Type 1: Arcane Bell Pendulums (radial sweep on right and left sides)
    {
      type: "pendulum",
      baseAngle: 0,
      angle: 0,
      radius: 15,
      orbitRadius: TRACK_MID_RADIUS,
      phase: 0,
      x: CENTER_X + TRACK_MID_RADIUS,
      y: CENTER_Y,
      hitFlash: 0,
    },
    {
      type: "pendulum",
      baseAngle: Math.PI,
      angle: Math.PI,
      radius: 15,
      orbitRadius: TRACK_MID_RADIUS,
      phase: Math.PI,
      x: CENTER_X - TRACK_MID_RADIUS,
      y: CENTER_Y,
      hitFlash: 0,
    },
    // Type 2: Discordant Shard Sentinels (orbiting counter-clockwise in outer/inner lanes)
    {
      type: "orbiter",
      angle: Math.PI * 0.25,
      angularSpeed: -0.52,
      orbitRadius: TRACK_OUTER_RADIUS - 34,
      radius: 14,
      x: 0,
      y: 0,
      hitFlash: 0,
    },
    {
      type: "orbiter",
      angle: Math.PI * 1.25,
      angularSpeed: -0.52,
      orbitRadius: TRACK_INNER_RADIUS + 34,
      radius: 14,
      x: 0,
      y: 0,
      hitFlash: 0,
    },
    // Type 3: Harmonic Resonance Sweepers (predictable figure-8 track patrol)
    {
      type: "pulse",
      baseAngle: Math.PI * 0.72,
      angle: Math.PI * 0.72,
      orbitRadius: TRACK_MID_RADIUS,
      radius: 15,
      phase: 0.4,
      x: 0,
      y: 0,
      hitFlash: 0,
    },
    {
      type: "pulse",
      baseAngle: Math.PI * 1.72,
      angle: Math.PI * 1.72,
      orbitRadius: TRACK_MID_RADIUS,
      radius: 15,
      phase: 2.0,
      x: 0,
      y: 0,
      hitFlash: 0,
    },
  ];
}

let obstacles = createObstacles();

// Initialize obstacle coordinates immediately
updateObstacles(0);

function generateHarmonicSequence() {
  const cfg = LEVEL_CONFIGS[gameState.level] || LEVEL_CONFIGS[1];
  const pool = shards.map((s) => s.id);
  const seq = [];
  while (seq.length < cfg.sequenceLength) {
    const idx = Math.floor(Math.random() * pool.length);
    seq.push(pool.splice(idx, 1)[0]);
  }
  harmonicState.sequence = seq;
  harmonicState.noteSequence = seq.map((id) => shards[id - 1].note);
  harmonicState.progress = 0;
  for (const s of shards) {
    s.matched = false;
  }

  // Generate two independent targets for dual-lane mode (2 notes in L3, 3 notes in L5)
  if (cfg.dualLane) {
    const perLane = cfg.dualTargetLength || 2;
    const dualPool = shards.map((s) => s.id);
    const pickNotes = () => {
      const pair = [];
      for (let i = 0; i < perLane; i++) {
        const idx = Math.floor(Math.random() * dualPool.length);
        pair.push(dualPool.splice(idx, 1)[0]);
      }
      return pair;
    };
    const innerSeq = pickNotes();
    const outerSeq = pickNotes();

    dualTargetState.inner.sequence = innerSeq;
    dualTargetState.inner.noteSequence = innerSeq.map((id) => shards[id - 1].note);
    dualTargetState.inner.progress = 0;
    dualTargetState.inner.completed = false;
    dualTargetState.inner.glow = 0;

    dualTargetState.outer.sequence = outerSeq;
    dualTargetState.outer.noteSequence = outerSeq.map((id) => shards[id - 1].note);
    dualTargetState.outer.progress = 0;
    dualTargetState.outer.completed = false;
    dualTargetState.outer.glow = 0;
  }
}

generateHarmonicSequence();

// --- 3b. Player Vehicle & Input State (Phase 3) -----------------------------
const player = {
  x: CENTER_X + 36,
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
  invulnTimer: 0,
};

const keys = {
  up: false,
  down: false,
  left: false,
  right: false,
};

const balanceKeys = {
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
  } else if (key === "z" || key === "," || key === "[") {
    balanceKeys.left = isPressed;
  } else if (key === "c" || key === "." || key === "]") {
    balanceKeys.right = isPressed;
  }
}

window.addEventListener("keydown", (e) => handleKeyChange(e, true));
window.addEventListener("keyup", (e) => handleKeyChange(e, false));
window.addEventListener("blur", () => {
  keys.up = false;
  keys.down = false;
  keys.left = false;
  keys.right = false;
  balanceKeys.left = false;
  balanceKeys.right = false;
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

function isPointInButton(lx, ly, btn) {
  return (
    lx >= btn.x &&
    lx <= btn.x + btn.width &&
    ly >= btn.y &&
    ly <= btn.y + btn.height
  );
}

function startLevel(levelNum, initialStatus = "playing", resetScore = false) {
  const cfg = LEVEL_CONFIGS[levelNum] || LEVEL_CONFIGS[1];
  gameState.level = levelNum;
  gameState.status = initialStatus;
  if (resetScore) {
    gameState.score = 0;
    gameState.completedLevels = [];
    gameStats.perfectHits = 0;
    gameStats.goodHits = 0;
    gameStats.missHits = 0;
    gameStats.totalPlayTime = 0;
  }
  gameState.lives = 3;
  gameState.elapsedTime = 0;
  gameState.timeRemaining = cfg.timeLimit;
  gameState.gameOverReason = "";

  player.x = CENTER_X + 36;
  player.y = cfg.dualLane
    ? CENTER_Y - dualLaneState.outerLaneRadius
    : CENTER_Y - TRACK_MID_RADIUS;
  player.angle = 0;
  player.speed = 0;
  player.hitFlash = 0;
  player.invulnTimer = 0;

  dualLaneState.activeLane = 1;
  dualLaneState.laneSwitchTarget = null;

  symmetryAxes.innerAxisAngle = -Math.PI / 2;
  symmetryAxes.outerAxisAngle = -Math.PI / 2 + 0.32;
  symmetryAxes.deltaDeg = 18;
  symmetryAxes.isMisaligned = true;

  crystalPayload.x = player.x - 26;
  crystalPayload.y = player.y;
  crystalPayload.rotation = 0;
  crystalPayload.floatOffset = 0;
  crystalPayload.stability = 100;
  crystalPayload.tilt = 0;
  crystalPayload.status = "STABLE";
  crystalPayload.checkpointIndex = 0;
  crystalPayload.checkpointX = player.x;
  crystalPayload.checkpointY = player.y;
  crystalPayload.checkpointAngle = 0;

  obstacles = createObstacles(levelNum);
  updateObstacles(0);

  acousticGate.state = "LOCKED";
  acousticGate.unlocked = false;
  acousticGate.charge = 0;
  acousticGate.targetCharge = 0;
  acousticGate.openProgress = 0;
  acousticGate.surgeFlash = 0;
  acousticGate.passed = false;

  bossGateState.stage = 1;
  bossGateState.stageFlash = 0;
  bossGateState.unlockBannerTimer = 0;
  bossGateState.shockwaveRadius = 0;

  for (const shard of shards) {
    shard.activationGlow = 0;
    shard.errorFlash = 0;
    shard.matched = false;
    shard.hovered = false;
  }

  noteRipples.length = 0;
  timingMeter.cursor = 0.5;
  timingMeter.direction = 1;
  timingMeter.speed = cfg.timingSpeed;
  timingMeter.lastRating = "";
  timingMeter.ratingTimer = 0;
  harmonicState.feedbackText = `Play the ${cfg.sequenceLength}-note sequence (Click or 1-8)`;
  harmonicState.feedbackType = "info";
  harmonicState.feedbackTimer = 0;
  generateHarmonicSequence();
  buildStaticRoseWindow(bgCtx, cfg);
}

function restartLevel1() {
  startLevel(1, "playing", true);
}

canvas.addEventListener("mousemove", (e) => {
  const pos = screenToLogical(e.clientX, e.clientY);

  if (gameState.status !== "playing") {
    restartButton.hovered = isPointInButton(pos.x, pos.y, restartButton);
    nextLevelButton.hovered =
      gameState.status === "won" && isPointInButton(pos.x, pos.y, nextLevelButton);
    pauseButton.hovered =
      gameState.status === "paused" && isPointInButton(pos.x, pos.y, pauseButton);
    muteButton.hovered = isPointInButton(pos.x, pos.y, muteButton);

    let levelHover = false;
    if (gameState.status === "paused" || gameState.status === "final_victory") {
      for (const btn of levelSelectButtons) {
        btn.hovered = isPointInButton(pos.x, pos.y, btn);
        if (btn.hovered) levelHover = true;
      }
    } else {
      for (const btn of levelSelectButtons) btn.hovered = false;
    }

    for (const shard of shards) shard.hovered = false;
    canvas.style.cursor =
      restartButton.hovered ||
      nextLevelButton.hovered ||
      pauseButton.hovered ||
      muteButton.hovered ||
      levelHover
        ? "pointer"
        : "default";
    return;
  }

  restartButton.hovered = false;
  nextLevelButton.hovered = false;
  for (const btn of levelSelectButtons) btn.hovered = false;

  pauseButton.hovered = isPointInButton(pos.x, pos.y, pauseButton);
  muteButton.hovered = isPointInButton(pos.x, pos.y, muteButton);
  const hit = findShardAtPoint(pos.x, pos.y);
  for (const shard of shards) {
    shard.hovered = shard === hit;
  }
  canvas.style.cursor =
    hit || pauseButton.hovered || muteButton.hovered ? "pointer" : "default";
});

canvas.addEventListener("click", (e) => {
  const pos = screenToLogical(e.clientX, e.clientY);

  // Mute toggle works in all states
  if (isPointInButton(pos.x, pos.y, muteButton)) {
    toggleMute();
    return;
  }

  // Pause toggle button
  if (
    (gameState.status === "playing" || gameState.status === "paused") &&
    isPointInButton(pos.x, pos.y, pauseButton)
  ) {
    togglePause();
    return;
  }

  if (gameState.status === "paused") {
    if (isPointInButton(pos.x, pos.y, nextLevelButton)) {
      togglePause();
      return;
    }
    if (isPointInButton(pos.x, pos.y, restartButton)) {
      startLevel(gameState.level, "playing", gameState.level === 1);
      return;
    }
    for (const btn of levelSelectButtons) {
      if (isPointInButton(pos.x, pos.y, btn)) {
        startLevel(btn.level, "intro", false);
        return;
      }
    }
    return;
  }

  if (gameState.status === "intro") {
    if (isPointInButton(pos.x, pos.y, restartButton)) {
      gameState.status = "playing";
    }
    return;
  }

  if (gameState.status === "won") {
    if (isPointInButton(pos.x, pos.y, nextLevelButton)) {
      if (gameState.level === 1) {
        startLevel(2, "intro", false);
      } else if (gameState.level === 2) {
        startLevel(3, "intro", false);
      } else if (gameState.level === 3) {
        startLevel(4, "intro", false);
      } else if (gameState.level === 4) {
        startLevel(5, "intro", false);
      } else {
        gameState.status = "final_victory";
      }
      return;
    }
    if (isPointInButton(pos.x, pos.y, restartButton)) {
      startLevel(gameState.level, "playing", gameState.level === 1);
    }
    return;
  }

  if (gameState.status === "final_victory") {
    for (const btn of levelSelectButtons) {
      if (isPointInButton(pos.x, pos.y, btn)) {
        startLevel(btn.level, "intro", false);
        return;
      }
    }
    if (isPointInButton(pos.x, pos.y, restartButton)) {
      startLevel(1, "playing", true);
    }
    return;
  }

  if (gameState.status === "gameover" || gameState.status === "level3_ready") {
    if (isPointInButton(pos.x, pos.y, restartButton)) {
      if (gameState.status === "level3_ready") {
        startLevel(1, "playing", true);
      } else {
        startLevel(gameState.level, "playing", gameState.level === 1);
      }
    }
    return;
  }

  const hit = findShardAtPoint(pos.x, pos.y);
  if (hit) {
    activateShard(hit.id);
  }
});

window.addEventListener("keydown", (e) => {
  if (e.repeat) return;

  if (e.key.toLowerCase() === "m") {
    toggleMute();
    return;
  }

  if (
    (gameState.status === "playing" || gameState.status === "paused") &&
    (e.key.toLowerCase() === "p" || e.key === "Escape")
  ) {
    togglePause();
    return;
  }

  if (gameState.status === "paused") {
    if (e.key.toLowerCase() === "r") {
      startLevel(gameState.level, "playing", gameState.level === 1);
    }
    return;
  }

  if (gameState.status === "intro") {
    if (e.key === "Enter" || e.key === " ") {
      if (e.key === " ") e.preventDefault();
      gameState.status = "playing";
    }
    return;
  }

  if (gameState.status === "won") {
    if (e.key === "Enter" || e.key.toLowerCase() === "n") {
      if (gameState.level === 1) {
        startLevel(2, "intro", false);
      } else if (gameState.level === 2) {
        startLevel(3, "intro", false);
      } else if (gameState.level === 3) {
        startLevel(4, "intro", false);
      } else if (gameState.level === 4) {
        startLevel(5, "intro", false);
      } else {
        gameState.status = "final_victory";
      }
    } else if (e.key.toLowerCase() === "r") {
      startLevel(gameState.level, "playing", gameState.level === 1);
    }
    return;
  }

  if (
    gameState.status === "gameover" ||
    gameState.status === "level3_ready" ||
    gameState.status === "final_victory"
  ) {
    if (e.key.toLowerCase() === "r" || e.key === "Enter") {
      if (gameState.status === "level3_ready" || gameState.status === "final_victory") {
        startLevel(1, "playing", true);
      } else {
        startLevel(gameState.level, "playing", gameState.level === 1);
      }
    }
    return;
  }

  if (
    LEVEL_CONFIGS[gameState.level]?.dualLane &&
    (e.key.toLowerCase() === "q" || e.key === "Tab" || e.key === "Shift")
  ) {
    if (e.key === "Tab") e.preventDefault();
    switchLane();
    return;
  }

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
function buildStaticRoseWindow(targetCtx, levelConfig = LEVEL_CONFIGS[1]) {
  // Deep obsidian-indigo or emerald-teal backdrop per level
  const bgGradient = targetCtx.createRadialGradient(
    CENTER_X,
    CENTER_Y,
    40,
    CENTER_X,
    CENTER_Y,
    LOGICAL_WIDTH * 0.68
  );
  bgGradient.addColorStop(0, levelConfig.bgCenter);
  bgGradient.addColorStop(0.45, levelConfig.bgMid);
  bgGradient.addColorStop(1, levelConfig.bgEdge);

  targetCtx.fillStyle = bgGradient;
  targetCtx.fillRect(0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT);

  const palette = levelConfig.glassPalette || GLASS_PALETTE;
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

      const colorIndex = (i + r) % palette.length;
      targetCtx.fillStyle = palette[colorIndex];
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

  if (gameState.status !== "playing") {
    return;
  }

  gameState.timeRemaining = Math.max(0, gameState.timeRemaining - deltaTime);
  gameStats.totalPlayTime += deltaTime;
  updateBackgroundMusic(deltaTime);
  if (gameState.timeRemaining <= 0) {
    gameState.status = "gameover";
    gameState.gameOverReason = "Time Expired!";
    return;
  }

  updatePlayer(deltaTime);
  updateObstacles(deltaTime);
  checkObstacleCollisions();
  updateCrystalPayload(deltaTime);
  updateShards(deltaTime);
  updateTimingMeter(deltaTime);
  updateSymmetryAxes(deltaTime);
  updateAcousticGate(deltaTime);
  checkLevel1Completion();
}

/**
 * Updates Level 4 Crystal Payload smooth following, rotation, floating,
 * stability, checkpoints, and unstable penalty.
 */
function updateCrystalPayload(deltaTime) {
  if (!LEVEL_CONFIGS[gameState.level]?.hasCrystalPayload) return;

  // Smoothly trail behind the player's vehicle
  const targetX = player.x - Math.cos(player.angle) * 26;
  const targetY = player.y - Math.sin(player.angle) * 26;
  const followAlpha = Math.min(1, deltaTime * 8.5);
  crystalPayload.x += (targetX - crystalPayload.x) * followAlpha;
  crystalPayload.y += (targetY - crystalPayload.y) * followAlpha;

  crystalPayload.rotation += deltaTime * 1.5;
  crystalPayload.floatOffset = Math.sin(gameState.elapsedTime * 3.0) * 4;

  // Beam balancing physics (Phase 16)
  const speedRatio = Math.abs(player.speed) / player.maxSpeed;
  const turnForce = (keys.left ? 1 : keys.right ? -1 : 0) * speedRatio * 0.65;
  const ambientSway = Math.sin(gameState.elapsedTime * 1.6) * 0.22;
  const playerBalanceInput = (balanceKeys.right ? 1.45 : 0) - (balanceKeys.left ? 1.45 : 0);

  crystalPayload.tilt += (turnForce + ambientSway + playerBalanceInput) * deltaTime;
  crystalPayload.tilt = Math.max(-1, Math.min(1, crystalPayload.tilt));

  const absTilt = Math.abs(crystalPayload.tilt);
  if (absTilt <= 0.55) {
    crystalPayload.stability = Math.min(100, crystalPayload.stability + 10 * deltaTime);
  } else if (absTilt <= 0.8) {
    crystalPayload.stability = Math.max(0, crystalPayload.stability - 10 * deltaTime);
  } else {
    crystalPayload.stability = Math.max(0, crystalPayload.stability - 24 * deltaTime);
  }

  crystalPayload.status = absTilt <= 0.55 && crystalPayload.stability >= 60
    ? "STABLE"
    : absTilt <= 0.8 && crystalPayload.stability >= 25
    ? "WOBBLING"
    : "CRITICAL";

  // Check next checkpoint (must not be CRITICAL to secure balancing section)
  const nextCpIdx = (crystalPayload.checkpointIndex + 1) % PAYLOAD_CHECKPOINT_ANGLES.length;
  if (nextCpIdx > crystalPayload.checkpointIndex) {
    const cpAngle = PAYLOAD_CHECKPOINT_ANGLES[nextCpIdx];
    const cpX = CENTER_X + Math.cos(cpAngle) * TRACK_MID_RADIUS;
    const cpY = CENTER_Y + Math.sin(cpAngle) * TRACK_MID_RADIUS;
    if (Math.hypot(player.x - cpX, player.y - cpY) < 48) {
      if (crystalPayload.status === "CRITICAL") {
        harmonicState.feedbackText = "Stabilize Beam (Z/C) to Secure Checkpoint!";
        harmonicState.feedbackType = "error";
        harmonicState.feedbackTimer = 1.4;
      } else {
        crystalPayload.checkpointIndex = nextCpIdx;
        crystalPayload.checkpointX = cpX;
        crystalPayload.checkpointY = cpY;
        crystalPayload.checkpointAngle = cpAngle + Math.PI / 2;
        gameState.score += crystalPayload.status === "STABLE" ? 100 : 75;
        playGateStateSound("CHARGING");
        harmonicState.feedbackText = `Balanced Checkpoint #${nextCpIdx} Reached!`;
        harmonicState.feedbackType = "success";
        harmonicState.feedbackTimer = 1.8;
      }
    }
  }

  // Fair recovery if balance/stability is lost
  if (crystalPayload.stability <= 0) {
    crystalPayload.stability = 80;
    crystalPayload.tilt = 0;
    crystalPayload.status = "STABLE";
    player.speed = 0;
    player.x = crystalPayload.checkpointX;
    player.y = crystalPayload.checkpointY;
    player.angle = crystalPayload.checkpointAngle;
    crystalPayload.x = player.x - Math.cos(player.angle) * 26;
    crystalPayload.y = player.y - Math.sin(player.angle) * 26;
    player.invulnTimer = 1.5;

    gameState.lives = Math.max(0, gameState.lives - 1);
    playShardTone(130, true);
    if (gameState.lives <= 0) {
      gameState.status = "gameover";
      gameState.gameOverReason = "Crystal Shattered — Out of Lives!";
    } else {
      harmonicState.feedbackText = `Crystal Unstable! Returned to Checkpoint #${crystalPayload.checkpointIndex}`;
      harmonicState.feedbackType = "error";
      harmonicState.feedbackTimer = 2.2;
    }
  }
}

/**
 * Updates the rotating and shifting symmetry axes for Level 3 (visual-only).
 */
function updateSymmetryAxes(deltaTime) {
  if (!LEVEL_CONFIGS[gameState.level]?.dualLane) return;

  symmetryAxes.innerAxisAngle += 0.16 * deltaTime;
  const shift = 0.28 + 0.18 * Math.sin(gameState.elapsedTime * 1.1);
  symmetryAxes.outerAxisAngle = symmetryAxes.innerAxisAngle + shift;

  // Shortest angular difference in degrees
  const diffRad = Math.atan2(
    Math.sin(symmetryAxes.outerAxisAngle - symmetryAxes.innerAxisAngle),
    Math.cos(symmetryAxes.outerAxisAngle - symmetryAxes.innerAxisAngle)
  );
  symmetryAxes.deltaDeg = Math.round(Math.abs(diffRad) * (180 / Math.PI));
  symmetryAxes.isMisaligned = symmetryAxes.deltaDeg > symmetryAxes.misalignThresholdDeg;
}

/**
 * Animates the three types of moving obstacles in predictable patterns along the track.
 */
function updateObstacles(deltaTime) {
  const cfg = LEVEL_CONFIGS[gameState.level] || LEVEL_CONFIGS[1];
  const speedMult = cfg.obstacleSpeedMultiplier || 1;
  const t = gameState.elapsedTime * speedMult;
  for (const obs of obstacles) {
    if (obs.hitFlash > 0) {
      obs.hitFlash = Math.max(0, obs.hitFlash - deltaTime * 2.5);
    }

    if (obs.type === "pendulum") {
      if (cfg.dualLane) {
        const laneCenter = obs.lane === 0
          ? dualLaneState.innerLaneRadius
          : dualLaneState.outerLaneRadius;
        obs.orbitRadius = laneCenter + Math.sin(t * 2.0 + obs.phase) * 14;
      } else {
        obs.orbitRadius = TRACK_MID_RADIUS + Math.sin(t * 2.0 + obs.phase) * 40;
      }
      obs.angle = obs.baseAngle;
    } else if (obs.type === "orbiter") {
      obs.angle += obs.angularSpeed * speedMult * deltaTime;
    } else if (obs.type === "pulse") {
      obs.angle = obs.baseAngle + Math.sin(t * 0.9 + obs.phase) * 0.35;
      if (cfg.dualLane) {
        const laneCenter = obs.lane === 0
          ? dualLaneState.innerLaneRadius
          : dualLaneState.outerLaneRadius;
        obs.orbitRadius = laneCenter + Math.cos(t * 1.8 + obs.phase) * 10;
      } else {
        obs.orbitRadius = TRACK_MID_RADIUS + Math.cos(t * 1.8 + obs.phase) * 32;
      }
    }

    obs.x = CENTER_X + Math.cos(obs.angle) * obs.orbitRadius;
    obs.y = CENTER_Y + Math.sin(obs.angle) * obs.orbitRadius;
  }
}

/**
 * Detects player-obstacle collisions, applies a fair speed penalty,
 * gives clear HUD feedback, and grants a brief recovery window.
 */
function checkObstacleCollisions() {
  if (player.invulnTimer > 0) return;

  const isDual = Boolean(LEVEL_CONFIGS[gameState.level]?.dualLane);

  for (const obs of obstacles) {
    // In Level 3 dual-lane mode, collide independently per lane
    if (isDual && typeof obs.lane === "number" && obs.lane !== dualLaneState.activeLane) {
      continue;
    }

    const dx = player.x - obs.x;
    const dy = player.y - obs.y;
    const dist = Math.hypot(dx, dy);
    const minDist = player.radius + obs.radius;

    if (dist < minDist) {
      // Gentle separation so the player is never stuck
      const nx = dist > 0 ? dx / dist : 1;
      const ny = dist > 0 ? dy / dist : 0;
      player.x = obs.x + nx * (minDist + 3);
      player.y = obs.y + ny * (minDist + 3);
      constrainPlayerToTrack();

      // Fair speed penalty + brief recovery invulnerability
      player.speed *= 0.35;
      player.invulnTimer = 1.25;
      player.hitFlash = 0.35;
      obs.hitFlash = 0.45;
      if (LEVEL_CONFIGS[gameState.level]?.hasCrystalPayload) {
        crystalPayload.stability = Math.max(0, crystalPayload.stability - 22);
      }

      playShardTone(145, true);
      if (isDual) {
        const laneName = dualLaneState.activeLane === 0 ? "INNER" : "OUTER";
        harmonicState.feedbackText = `${laneName} Lane Obstacle Hit! Speed Penalty — Recovering!`;
      } else {
        harmonicState.feedbackText = "Obstacle Hit! Speed Penalty — Recovering!";
      }
      harmonicState.feedbackType = "error";
      harmonicState.feedbackTimer = 1.6;
      break;
    }
  }
}

/**
 * Animates the acoustic gate charge, opening/closing, and state transitions.
 */
function updateAcousticGate(deltaTime) {
  if (acousticGate.surgeFlash > 0) {
    acousticGate.surgeFlash = Math.max(0, acousticGate.surgeFlash - deltaTime * 2.0);
  }

  if (bossGateState.stageFlash > 0) {
    bossGateState.stageFlash = Math.max(0, bossGateState.stageFlash - deltaTime * 1.5);
  }
  if (bossGateState.unlockBannerTimer > 0) {
    bossGateState.unlockBannerTimer = Math.max(0, bossGateState.unlockBannerTimer - deltaTime);
  }
  if (acousticGate.unlocked && LEVEL_CONFIGS[gameState.level]?.isFinalCircuit) {
    bossGateState.shockwaveRadius = (bossGateState.shockwaveRadius + deltaTime * 90) % 95;
  }

  // Smoothly interpolate visual charge toward targetCharge
  const chargeDiff = acousticGate.targetCharge - acousticGate.charge;
  if (Math.abs(chargeDiff) > 0.002) {
    acousticGate.charge += chargeDiff * Math.min(1, deltaTime * 5.5);
  } else {
    acousticGate.charge = acousticGate.targetCharge;
  }

  if (acousticGate.unlocked) {
    if (acousticGate.openProgress < 1) {
      acousticGate.openProgress = Math.min(1, acousticGate.openProgress + deltaTime * 1.4);
      if (acousticGate.openProgress >= 0.98 && acousticGate.state !== "OPEN") {
        acousticGate.openProgress = 1;
        acousticGate.state = "OPEN";
        playGateStateSound("OPEN");
      }
    }
  } else if (acousticGate.openProgress > 0) {
    acousticGate.openProgress = Math.max(0, acousticGate.openProgress - deltaTime * 2.0);
  }
}

/**
 * Checks if the player has passed through the open acoustic gate and
 * crossed the top finish line to complete Level 1.
 */
function checkLevel1Completion() {
  if (acousticGate.state !== "OPEN") return;

  // Detect passing through the bottom acoustic gate
  if (player.y > CENTER_Y && Math.abs(player.x - CENTER_X) < 28) {
    acousticGate.passed = true;
  }

  // Detect crossing the top finish line after passing the gate
  if (
    acousticGate.passed &&
    player.y < CENTER_Y &&
    Math.abs(player.x - CENTER_X) < 22
  ) {
    if (
      LEVEL_CONFIGS[gameState.level]?.hasCrystalPayload &&
      crystalPayload.status === "CRITICAL"
    ) {
      harmonicState.feedbackText = "Balance the Crystal Beam (Z/C) to Finish!";
      harmonicState.feedbackType = "error";
      harmonicState.feedbackTimer = 1.4;
      return;
    }
    const timeBonus = Math.round(gameState.timeRemaining * 10);
    gameState.score += 500 + timeBonus;
    if (!gameState.completedLevels.includes(gameState.level)) {
      gameState.completedLevels.push(gameState.level);
    }
    gameState.status = "won";
  }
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
      harmonicState.feedbackText = "Play the 3-note sequence (Click or 1-8)";
      harmonicState.feedbackType = "info";
    }
  }

  for (let i = noteRipples.length - 1; i >= 0; i--) {
    const ripple = noteRipples[i];
    ripple.age += deltaTime;
    if (ripple.age >= ripple.duration) {
      noteRipples.splice(i, 1);
    }
  }

  if (dualTargetState.inner.glow > 0) {
    dualTargetState.inner.glow = Math.max(0, dualTargetState.inner.glow - deltaTime * 1.5);
  }
  if (dualTargetState.outer.glow > 0) {
    dualTargetState.outer.glow = Math.max(0, dualTargetState.outer.glow - deltaTime * 1.5);
  }
}

/**
 * Processes activation of a symmetry shard by checking timing and matching its
 * musical note against the next required note in the sequence.
 */
function activateShard(shardId) {
  const shard = shards.find((s) => s.id === shardId);
  if (!shard) return;

  const timing = evaluateTiming();
  timingMeter.lastRating = timing;
  timingMeter.ratingTimer = 1.25;

  if (timing === "PERFECT") gameStats.perfectHits += 1;
  else if (timing === "GOOD") gameStats.goodHits += 1;
  else gameStats.missHits += 1;

  if (LEVEL_CONFIGS[gameState.level]?.dualLane) {
    activateDualTargetShard(shard, timing);
    return;
  }

  if (timing === "MISS") {
    shard.errorFlash = 1;
    playShardTone(shard.frequency, true);
    noteRipples.push({
      x: shard.x,
      y: shard.y,
      label: "MISS",
      isError: true,
      age: 0,
      duration: 0.8,
    });

    harmonicState.progress = 0;
    for (const s of shards) {
      s.matched = false;
    }
    if (!acousticGate.unlocked && acousticGate.state !== "LOCKED") {
      acousticGate.state = "LOCKED";
      acousticGate.targetCharge = 0;
      playGateStateSound("LOCKED");
    }
    harmonicState.feedbackText = "MISS! Time the Resonance Meter — Sequence Reset";
    harmonicState.feedbackType = "error";
    harmonicState.feedbackTimer = 1.8;
    return;
  }

  const expectedNote = harmonicState.noteSequence[harmonicState.progress];

  if (shard.note === expectedNote) {
    shard.activationGlow = 1;
    shard.matched = true;
    harmonicState.progress += 1;
    const timingBonus = timing === "PERFECT" ? 50 : 0;
    gameState.score += 100 + timingBonus;

    playShardTone(shard.frequency, false);
    noteRipples.push({
      x: shard.x,
      y: shard.y,
      label: timing === "PERFECT" ? `${shard.note} ★ PERFECT` : `${shard.note} GOOD`,
      isError: false,
      age: 0,
      duration: 0.85,
    });

    if (harmonicState.progress >= harmonicState.noteSequence.length) {
      gameState.score += 200;
      playSequenceCompleteChime(harmonicState.noteSequence);
      if (!acousticGate.unlocked) {
        acousticGate.unlocked = true;
        acousticGate.targetCharge = 1;
        acousticGate.state = "UNLOCKED";
        acousticGate.surgeFlash = timing === "PERFECT" ? 1 : 0.6;
        playGateStateSound("UNLOCKED");
        harmonicState.feedbackText = `${timing}! Gate UNLOCKED & Opening!`;
      } else {
        harmonicState.feedbackText = `${timing}! Harmony Complete! +${300 + timingBonus} Resonance`;
      }
      harmonicState.feedbackType = "success";
      harmonicState.feedbackTimer = 2.6;
      generateHarmonicSequence();
    } else {
      if (!acousticGate.unlocked) {
        const prevState = acousticGate.state;
        acousticGate.state = "CHARGING";
        acousticGate.targetCharge = harmonicState.progress / harmonicState.noteSequence.length;
        acousticGate.surgeFlash = timing === "PERFECT" ? 1 : 0.4;
        if (prevState !== "CHARGING") {
          playGateStateSound("CHARGING");
        }
      }
      harmonicState.feedbackText = `${timing}! Note ${shard.note} (#${shard.id}) — Gate Charging (${harmonicState.progress}/3)`;
      harmonicState.feedbackType = "success";
      harmonicState.feedbackTimer = 1.6;
    }
  } else {
    shard.errorFlash = 1;
    playShardTone(shard.frequency, true);
    noteRipples.push({
      x: shard.x,
      y: shard.y,
      label: `${shard.note} ✕`,
      isError: true,
      age: 0,
      duration: 0.75,
    });

    harmonicState.progress = 0;
    for (const s of shards) {
      s.matched = false;
    }
    if (!acousticGate.unlocked && acousticGate.state !== "LOCKED") {
      acousticGate.state = "LOCKED";
      acousticGate.targetCharge = 0;
      playGateStateSound("LOCKED");
    }
    gameState.lives = Math.max(0, gameState.lives - 1);
    if (gameState.lives <= 0) {
      gameState.status = "gameover";
      gameState.gameOverReason = "Out of Lives!";
      harmonicState.feedbackText = "Harmony Shattered!";
    } else {
      harmonicState.feedbackText = `Wrong Note ${shard.note} (Need ${expectedNote})! Sequence Reset`;
    }
    harmonicState.feedbackType = "error";
    harmonicState.feedbackTimer = 2.0;
  }
}

/**
 * Handles Level 3 dual-target shard activation for the active lane (INNER or OUTER).
 */
function activateDualTargetShard(shard, timing) {
  const isInner = dualLaneState.activeLane === 0;
  const target = isInner ? dualTargetState.inner : dualTargetState.outer;
  const other = isInner ? dualTargetState.outer : dualTargetState.inner;

  if (target.completed) {
    harmonicState.feedbackText = `${target.label} Target Done! Switch to ${other.label} Lane (Q)`;
    harmonicState.feedbackType = "info";
    harmonicState.feedbackTimer = 1.6;
    return;
  }

  if (timing === "MISS") {
    shard.errorFlash = 1;
    playShardTone(shard.frequency, true);
    noteRipples.push({
      x: shard.x,
      y: shard.y,
      label: "MISS",
      isError: true,
      age: 0,
      duration: 0.8,
    });
    target.progress = 0;
    updateDualGateCharge(false);
    harmonicState.feedbackText = `MISS! ${target.label} Target Reset`;
    harmonicState.feedbackType = "error";
    harmonicState.feedbackTimer = 1.8;
    return;
  }

  const expectedNote = target.noteSequence[target.progress];
  if (shard.note === expectedNote) {
    shard.activationGlow = 1;
    target.glow = 1;
    target.progress += 1;
    const timingBonus = timing === "PERFECT" ? 50 : 0;
    gameState.score += 100 + timingBonus;

    playShardTone(shard.frequency, false);
    noteRipples.push({
      x: shard.x,
      y: shard.y,
      label: timing === "PERFECT" ? `${shard.note} ★ PERFECT` : `${shard.note} GOOD`,
      isError: false,
      age: 0,
      duration: 0.85,
    });

    if (target.progress >= target.noteSequence.length) {
      target.completed = true;
      gameState.score += 150;
      playSequenceCompleteChime(target.noteSequence);

      if (dualTargetState.inner.completed && dualTargetState.outer.completed) {
        gameState.score += 250;
        const isFinal = Boolean(LEVEL_CONFIGS[gameState.level]?.isFinalCircuit);

        if (isFinal && !acousticGate.unlocked) {
          if (bossGateState.stage < bossGateState.totalStages) {
            bossGateState.stage += 1;
            bossGateState.stageFlash = 1;
            playBossGateSound(bossGateState.stage, false);
            generateHarmonicSequence();
            updateDualGateCharge(timing === "PERFECT");
            harmonicState.feedbackText = `Boss Gate Stage ${bossGateState.stage - 1}/${bossGateState.totalStages} Cleared!`;
          } else {
            acousticGate.unlocked = true;
            acousticGate.targetCharge = 1;
            acousticGate.state = "UNLOCKED";
            acousticGate.surgeFlash = 1;
            bossGateState.stageFlash = 1;
            bossGateState.unlockBannerTimer = 3.0;
            playBossGateSound(bossGateState.stage, true);
            harmonicState.feedbackText = "FINAL GATE UNLOCKED! Cross the Finish Line!";
          }
        } else {
          if (!acousticGate.unlocked) {
            acousticGate.unlocked = true;
            acousticGate.targetCharge = 1;
            acousticGate.state = "UNLOCKED";
            acousticGate.surgeFlash = 1;
            playGateStateSound("UNLOCKED");
          }
          harmonicState.feedbackText = "BOTH TARGETS COMPLETE! Gate UNLOCKED!";
        }
      } else {
        updateDualGateCharge(timing === "PERFECT");
        harmonicState.feedbackText = `${target.label} Target Complete! Finish ${other.label} Target!`;
      }
      harmonicState.feedbackType = "success";
      harmonicState.feedbackTimer = 2.4;
    } else {
      updateDualGateCharge(timing === "PERFECT");
      harmonicState.feedbackText = `${timing}! ${target.label} Note ${shard.note} (${target.progress}/${target.noteSequence.length})`;
      harmonicState.feedbackType = "success";
      harmonicState.feedbackTimer = 1.6;
    }
  } else {
    shard.errorFlash = 1;
    playShardTone(shard.frequency, true);
    noteRipples.push({
      x: shard.x,
      y: shard.y,
      label: `${shard.note} ✕`,
      isError: true,
      age: 0,
      duration: 0.75,
    });
    target.progress = 0;
    updateDualGateCharge(false);
    gameState.lives = Math.max(0, gameState.lives - 1);
    if (gameState.lives <= 0) {
      gameState.status = "gameover";
      gameState.gameOverReason = "Out of Lives!";
      harmonicState.feedbackText = "Harmony Shattered!";
    } else {
      harmonicState.feedbackText = `Wrong Note ${shard.note} (Need ${expectedNote})! ${target.label} Reset`;
    }
    harmonicState.feedbackType = "error";
    harmonicState.feedbackTimer = 2.0;
  }
}

function updateDualGateCharge(isPerfect) {
  if (acousticGate.unlocked) return;
  const totalSteps =
    dualTargetState.inner.noteSequence.length +
    dualTargetState.outer.noteSequence.length;
  const doneSteps =
    dualTargetState.inner.progress + dualTargetState.outer.progress;
  const localRatio = totalSteps > 0 ? doneSteps / totalSteps : 0;

  const isFinal = Boolean(LEVEL_CONFIGS[gameState.level]?.isFinalCircuit);
  const ratio = isFinal
    ? ((bossGateState.stage - 1) + localRatio) / bossGateState.totalStages
    : localRatio;

  if (ratio > 0) {
    const prevState = acousticGate.state;
    acousticGate.state = "CHARGING";
    acousticGate.targetCharge = ratio;
    acousticGate.surgeFlash = isPerfect ? 1 : 0.4;
    if (prevState !== "CHARGING") {
      playGateStateSound("CHARGING");
    }
  } else if (acousticGate.state !== "LOCKED") {
    acousticGate.state = "LOCKED";
    acousticGate.targetCharge = 0;
    playGateStateSound("LOCKED");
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

  // Smooth lane switching in Level 3 dual-lane track
  if (LEVEL_CONFIGS[gameState.level]?.dualLane) {
    const dx = player.x - CENTER_X;
    const dy = player.y - CENTER_Y;
    const dist = Math.hypot(dx, dy);

    if (dualLaneState.laneSwitchTarget !== null && dist > 0) {
      const targetR = dualLaneState.laneSwitchTarget === 0
        ? dualLaneState.innerLaneRadius
        : dualLaneState.outerLaneRadius;
      const diff = targetR - dist;
      const step = Math.sign(diff) * Math.min(Math.abs(diff), 260 * deltaTime);
      const nextR = dist + step;
      player.x = CENTER_X + (dx / dist) * nextR;
      player.y = CENTER_Y + (dy / dist) * nextR;

      if (Math.abs(diff) <= 2) {
        dualLaneState.activeLane = dualLaneState.laneSwitchTarget;
        dualLaneState.laneSwitchTarget = null;
      }
    } else {
      dualLaneState.activeLane = dist < dualLaneState.dividerRadius ? 0 : 1;
    }
  }

  // Keep player within the playable circular track
  constrainPlayerToTrack();

  if (player.hitFlash > 0) {
    player.hitFlash = Math.max(0, player.hitFlash - deltaTime);
  }
  if (player.invulnTimer > 0) {
    player.invulnTimer = Math.max(0, player.invulnTimer - deltaTime);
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

  // Block passage through the acoustic gate until it is fully OPEN
  if (acousticGate.state !== "OPEN" && player.y > CENTER_Y) {
    const gateHalfWidth = player.radius + 10;
    if (Math.abs(player.x - CENTER_X) < gateHalfWidth) {
      player.x = player.x >= CENTER_X
        ? CENTER_X + gateHalfWidth
        : CENTER_X - gateHalfWidth;
      player.speed *= 0.45;
      player.hitFlash = 0.18;
    }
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
 * Switches the player smoothly between the Inner (0) and Outer (1) lanes
 * on Level 3's dual-lane track.
 */
function switchLane() {
  const currentTarget =
    dualLaneState.laneSwitchTarget !== null
      ? dualLaneState.laneSwitchTarget
      : dualLaneState.activeLane;
  dualLaneState.laneSwitchTarget = currentTarget === 0 ? 1 : 0;
  playGateStateSound("CHARGING");
}

/**
 * Draws the large circular racing track with glowing borders and symmetrical inlays.
 */
function drawRacingTrack() {
  const cfg = LEVEL_CONFIGS[gameState.level] || LEVEL_CONFIGS[1];
  const borderGlowPulse = 0.75 + 0.25 * Math.sin(gameState.elapsedTime * 2.4);

  // Track surface (high-contrast obsidian-slate or emerald-slate ring)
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
  trackGradient.addColorStop(0, cfg.trackInner);
  trackGradient.addColorStop(0.5, cfg.trackMid);
  trackGradient.addColorStop(1, cfg.trackOuter);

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

  // Dual-lane track overlays for Level 3 (SPLIT-SYMMETRY CIRCUIT)
  if (cfg.dualLane) {
    // Inner lane tint
    ctx.beginPath();
    ctx.arc(CENTER_X, CENTER_Y, dualLaneState.dividerRadius - 3, 0, Math.PI * 2);
    ctx.arc(CENTER_X, CENTER_Y, TRACK_INNER_RADIUS + 2, 0, Math.PI * 2, true);
    ctx.closePath();
    ctx.fillStyle = dualLaneState.activeLane === 0
      ? "rgba(48, 178, 232, 0.16)"
      : "rgba(32, 118, 178, 0.08)";
    ctx.fill();

    // Outer lane tint
    ctx.beginPath();
    ctx.arc(CENTER_X, CENTER_Y, TRACK_OUTER_RADIUS - 2, 0, Math.PI * 2);
    ctx.arc(CENTER_X, CENTER_Y, dualLaneState.dividerRadius + 3, 0, Math.PI * 2, true);
    ctx.closePath();
    ctx.fillStyle = dualLaneState.activeLane === 1
      ? "rgba(218, 166, 62, 0.14)"
      : "rgba(148, 62, 188, 0.08)";
    ctx.fill();

    // Stained-glass symmetry bridges connecting both lanes (8-fold radial links)
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI * 2) / 8 - Math.PI / 2;
      const x1 = CENTER_X + Math.cos(a) * (TRACK_INNER_RADIUS + 6);
      const y1 = CENTER_Y + Math.sin(a) * (TRACK_INNER_RADIUS + 6);
      const x2 = CENTER_X + Math.cos(a) * (TRACK_OUTER_RADIUS - 6);
      const y2 = CENTER_Y + Math.sin(a) * (TRACK_OUTER_RADIUS - 6);

      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.strokeStyle = "rgba(243, 207, 114, 0.24)";
      ctx.lineWidth = 2;
      ctx.stroke();
    }

    // Glowing central stained-glass lane divider
    ctx.save();
    ctx.shadowColor = "rgba(243, 207, 114, 0.75)";
    ctx.shadowBlur = 10;
    ctx.beginPath();
    ctx.arc(CENTER_X, CENTER_Y, dualLaneState.dividerRadius, 0, Math.PI * 2);
    ctx.strokeStyle = "#f3cf72";
    ctx.lineWidth = 3;
    ctx.stroke();
    ctx.restore();

    // Clockwise direction chevrons along both lanes
    const chevronCount = 8;
    for (let i = 0; i < chevronCount; i++) {
      const a = (i * Math.PI * 2) / chevronCount + 0.2;
      [
        { r: dualLaneState.innerLaneRadius, color: "rgba(140, 232, 255, 0.55)" },
        { r: dualLaneState.outerLaneRadius, color: "rgba(245, 207, 112, 0.55)" },
      ].forEach((lane) => {
        const cx = CENTER_X + Math.cos(a) * lane.r;
        const cy = CENTER_Y + Math.sin(a) * lane.r;
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(a + Math.PI / 2);
        ctx.beginPath();
        ctx.moveTo(6, 0);
        ctx.lineTo(-4, -5);
        ctx.lineTo(-2, 0);
        ctx.lineTo(-4, 5);
        ctx.closePath();
        ctx.fillStyle = lane.color;
        ctx.fill();
        ctx.restore();
      });
    }
  } else {
    // Dashed center lane guide for single-lane levels
    ctx.save();
    ctx.setLineDash([20, 16]);
    ctx.beginPath();
    ctx.arc(CENTER_X, CENTER_Y, TRACK_MID_RADIUS, 0, Math.PI * 2);
    ctx.strokeStyle = "rgba(240, 218, 158, 0.42)";
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.restore();
  }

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
 * Draws the Phase 12 visual-only Misaligned Symmetry Axes across the Level 3
 * dual-lane track, with distinct lane axis markers, rotating stained-glass
 * decorations, and a misalignment warning arc.
 */
function drawSymmetryAxes() {
  if (!LEVEL_CONFIGS[gameState.level]?.dualLane) return;

  const innerA = symmetryAxes.innerAxisAngle;
  const outerA = symmetryAxes.outerAxisAngle;
  const dividerR = dualLaneState.dividerRadius;
  const warnPulse = 0.65 + 0.35 * Math.sin(gameState.elapsedTime * 5.0);

  ctx.save();

  // 1. Rotating & shifting stained-glass symmetry diamonds along the divider ring
  for (let i = 0; i < 6; i++) {
    const a = innerA + (i * Math.PI) / 3;
    const dx = CENTER_X + Math.cos(a) * dividerR;
    const dy = CENTER_Y + Math.sin(a) * dividerR;
    ctx.save();
    ctx.translate(dx, dy);
    ctx.rotate(a + (outerA - innerA));
    ctx.beginPath();
    ctx.moveTo(0, -8);
    ctx.lineTo(6, 0);
    ctx.lineTo(0, 8);
    ctx.lineTo(-6, 0);
    ctx.closePath();
    ctx.fillStyle = i % 2 === 0
      ? "rgba(140, 232, 255, 0.45)"
      : "rgba(245, 207, 112, 0.45)";
    ctx.fill();
    ctx.strokeStyle = "rgba(255, 255, 255, 0.4)";
    ctx.lineWidth = 1;
    ctx.stroke();
    ctx.restore();
  }

  // 2. Misalignment arc wedge between Inner & Outer axes on both poles
  [0, Math.PI].forEach((poleOffset) => {
    const a1 = innerA + poleOffset;
    const a2 = outerA + poleOffset;

    ctx.beginPath();
    ctx.arc(CENTER_X, CENTER_Y, dividerR, a1, a2, false);
    ctx.strokeStyle = symmetryAxes.isMisaligned
      ? `rgba(255, 110, 138, ${0.85 * warnPulse})`
      : "rgba(140, 232, 255, 0.7)";
    ctx.lineWidth = 5;
    ctx.stroke();
  });

  // 3. Inner Lane Symmetry Axis (Cyan dashed axis + diamond markers)
  [0, Math.PI].forEach((poleOffset) => {
    const a = innerA + poleOffset;
    const x1 = CENTER_X + Math.cos(a) * (TRACK_INNER_RADIUS + 4);
    const y1 = CENTER_Y + Math.sin(a) * (TRACK_INNER_RADIUS + 4);
    const x2 = CENTER_X + Math.cos(a) * (dividerR - 2);
    const y2 = CENTER_Y + Math.sin(a) * (dividerR - 2);

    ctx.save();
    ctx.setLineDash([6, 4]);
    ctx.strokeStyle = "rgba(130, 228, 255, 0.9)";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();
    ctx.restore();

    // Inner axis diamond marker
    const mx = CENTER_X + Math.cos(a) * dualLaneState.innerLaneRadius;
    const my = CENTER_Y + Math.sin(a) * dualLaneState.innerLaneRadius;
    ctx.save();
    ctx.translate(mx, my);
    ctx.rotate(a);
    ctx.fillStyle = "#8ce8ff";
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(0, -7);
    ctx.lineTo(7, 0);
    ctx.lineTo(0, 7);
    ctx.lineTo(-7, 0);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.restore();
  });

  // 4. Outer Lane Symmetry Axis (Gold/Rose solid axis + star/circle markers)
  [0, Math.PI].forEach((poleOffset) => {
    const a = outerA + poleOffset;
    const x1 = CENTER_X + Math.cos(a) * (dividerR + 2);
    const y1 = CENTER_Y + Math.sin(a) * (dividerR + 2);
    const x2 = CENTER_X + Math.cos(a) * (TRACK_OUTER_RADIUS - 4);
    const y2 = CENTER_Y + Math.sin(a) * (TRACK_OUTER_RADIUS - 4);

    ctx.strokeStyle = symmetryAxes.isMisaligned
      ? `rgba(255, 192, 102, ${0.95 * warnPulse})`
      : "rgba(243, 207, 114, 0.9)";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
    ctx.stroke();

    // Outer axis circular ring marker
    const mx = CENTER_X + Math.cos(a) * dualLaneState.outerLaneRadius;
    const my = CENTER_Y + Math.sin(a) * dualLaneState.outerLaneRadius;
    ctx.beginPath();
    ctx.arc(mx, my, 6.5, 0, Math.PI * 2);
    ctx.fillStyle = symmetryAxes.isMisaligned ? "#ff9fb0" : "#f5cf70";
    ctx.fill();
    ctx.strokeStyle = "#ffffff";
    ctx.lineWidth = 1.5;
    ctx.stroke();
  });

  ctx.restore();
}

/**
 * Draws glowing interactive symmetry shards arranged symmetrically around the track.
 */
function drawSymmetryShards() {
  const isDual = Boolean(LEVEL_CONFIGS[gameState.level]?.dualLane);
  const activeTarget = dualLaneState.activeLane === 0
    ? dualTargetState.inner
    : dualTargetState.outer;
  const nextExpectedId = isDual
    ? (activeTarget.completed ? -1 : activeTarget.sequence[activeTarget.progress])
    : harmonicState.sequence[harmonicState.progress];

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

    // Shard number & musical note badge for keyboard/mouse clarity
    ctx.font = "bold 11px Georgia, serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = activeLevel > 0.2 ? "#fff5d6" : "#e6f2ff";
    ctx.fillText(`${shard.id}:${shard.note}`, 0, 25);

    ctx.restore();
  }

  // Draw expanding musical note ripples for activated shards
  for (const ripple of noteRipples) {
    const t = ripple.age / ripple.duration;
    const alpha = 1 - t;
    const radius = 18 + t * 32;

    ctx.save();
    ctx.beginPath();
    ctx.arc(ripple.x, ripple.y, radius, 0, Math.PI * 2);
    ctx.strokeStyle = ripple.isError
      ? `rgba(255, 92, 120, ${alpha.toFixed(3)})`
      : `rgba(140, 232, 255, ${alpha.toFixed(3)})`;
    ctx.lineWidth = 2.5;
    ctx.stroke();

    ctx.font = "bold 14px Georgia, serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = ripple.isError
      ? `rgba(255, 150, 170, ${alpha.toFixed(3)})`
      : `rgba(247, 226, 164, ${alpha.toFixed(3)})`;
    ctx.fillText(ripple.label, ripple.x, ripple.y - 26 - t * 18);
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

  // Subtle recovery shimmer after hitting an obstacle
  if (player.invulnTimer > 0) {
    ctx.globalAlpha = 0.55 + 0.45 * Math.sin(gameState.elapsedTime * 20);
  }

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

  // --- Left HUD Panel: Game Title, Level & Axis/Payload Status ---
  const levelCfg = LEVEL_CONFIGS[gameState.level] || LEVEL_CONFIGS[1];
  const leftPanelH =
    levelCfg.dualLane && levelCfg.hasCrystalPayload
      ? 136
      : levelCfg.dualLane || levelCfg.hasCrystalPayload
      ? 108
      : 76;
  drawHudPanel(22, 20, 326, leftPanelH);

  ctx.fillStyle = "#f4dfac";
  ctx.font = "bold 18px Georgia, serif";
  ctx.textAlign = "left";
  ctx.textBaseline = "middle";
  ctx.fillText(gameState.title, 40, 44);

  ctx.fillStyle = "#8ce8ff";
  ctx.font = "bold 14px Georgia, serif";
  const levelLabel = gameState.level >= 2
    ? `Level: ${gameState.level} — ${levelCfg.name}`
    : `Level: ${gameState.level}`;
  ctx.fillText(levelLabel, 40, 72);

  if (levelCfg.dualLane) {
    const activeAxisLabel = dualLaneState.activeLane === 0 ? "INNER" : "OUTER";
    ctx.font = "bold 13px Georgia, serif";
    ctx.fillStyle = "#d9c8ff";
    ctx.fillText(`Axis: ${activeAxisLabel} (Δ${symmetryAxes.deltaDeg}°)`, 40, 102);

    ctx.textAlign = "right";
    ctx.fillStyle = symmetryAxes.isMisaligned ? "#ff9fb0" : "#8ce8ff";
    ctx.fillText(
      symmetryAxes.isMisaligned ? "⚠ AXES MISALIGNED" : "✓ AXES ALIGNED",
      330,
      102
    );
    ctx.textAlign = "left";
  }

  if (levelCfg.hasCrystalPayload) {
    const crystalY = levelCfg.dualLane ? 130 : 102;
    const stabPct = Math.round(crystalPayload.stability);
    const stabColor = crystalPayload.status === "STABLE"
      ? "#8ce8ff"
      : crystalPayload.status === "WOBBLING"
      ? "#f3cf72"
      : "#ff8da1";
    ctx.font = "bold 13px Georgia, serif";
    ctx.fillStyle = stabColor;
    ctx.fillText(`Crystal: ${crystalPayload.status} (${stabPct}%)`, 40, crystalY);

    ctx.textAlign = "right";
    ctx.fillStyle = "#d9c8ff";
    ctx.fillText(`CP: ${crystalPayload.checkpointIndex}/3`, 330, crystalY);
    ctx.textAlign = "left";

    // Phase 16/17/18 Beam Balance Meter below Left HUD panel
    drawBalanceMeter(levelCfg.dualLane ? 164 : 136);
  }

  // --- Right HUD Panel: Score, Timer, Lives, Speed & Gate Progress ---
  drawHudPanel(LOGICAL_WIDTH - 328, 20, 306, levelCfg.isFinalCircuit ? 148 : 122);

  ctx.font = "bold 17px Georgia, serif";
  ctx.fillStyle = "#eef4fc";
  ctx.textAlign = "left";
  ctx.fillText(`Score: ${gameState.score}`, LOGICAL_WIDTH - 308, 44);

  ctx.fillStyle = gameState.timeRemaining <= 10 ? "#ff8da1" : "#f3cf72";
  ctx.textAlign = "right";
  ctx.fillText(`Time: ${formatTime(Math.ceil(gameState.timeRemaining))}`, LOGICAL_WIDTH - 42, 44);

  // Lives label + 3 glowing crystal pips
  ctx.fillStyle = "#d9c8ff";
  ctx.textAlign = "left";
  ctx.fillText(`Lives: ${gameState.lives}`, LOGICAL_WIDTH - 308, 73);

  for (let i = 0; i < gameState.lives; i++) {
    drawLifeShardPip(LOGICAL_WIDTH - 208 + i * 24, 73);
  }

  // Current vehicle speed & Gate State
  const displaySpeed = Math.round(Math.abs(player.speed));
  ctx.fillStyle = "#8ce8ff";
  ctx.textAlign = "left";
  const speedText = levelCfg.dualLane
    ? `Speed: ${displaySpeed}  |  ${dualLaneState.activeLane === 0 ? "INNER" : "OUTER"}`
    : `Speed: ${displaySpeed}`;
  ctx.fillText(speedText, LOGICAL_WIDTH - 308, 100);

  const gateColor = acousticGate.state === "OPEN"
    ? "#8ce8ff"
    : acousticGate.state === "UNLOCKED"
    ? "#ffe58f"
    : acousticGate.state === "CHARGING"
    ? "#f3cf72"
    : "#ff9fb0";
  ctx.fillStyle = gateColor;
  ctx.textAlign = "right";
  ctx.fillText(`Gate: ${acousticGate.state}`, LOGICAL_WIDTH - 42, 100);

  // Gate charge progress bar
  const barX = LOGICAL_WIDTH - 308;
  const barY = 119;
  const barW = 266;
  const barH = 9;
  ctx.fillStyle = "rgba(22, 18, 42, 0.9)";
  ctx.beginPath();
  ctx.roundRect(barX, barY, barW, barH, 4);
  ctx.fill();

  const fillW = Math.max(0, Math.min(1, acousticGate.charge)) * barW;
  if (fillW > 0) {
    ctx.fillStyle = acousticGate.state === "OPEN" ? "#8ce8ff" : "#f3cf72";
    ctx.beginPath();
    ctx.roundRect(barX, barY, fillW, barH, 4);
    ctx.fill();
  }
  ctx.strokeStyle = "rgba(216, 178, 86, 0.5)";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.roundRect(barX, barY, barW, barH, 4);
  ctx.stroke();

  if (levelCfg.isFinalCircuit) {
    const circuitPct = Math.round(
      acousticGate.charge * 50 +
      (crystalPayload.checkpointIndex / 3) * 30 +
      (acousticGate.passed ? 20 : 0)
    );
    ctx.font = "bold 13px Georgia, serif";
    ctx.fillStyle = "#ffe58f";
    ctx.textAlign = "left";
    ctx.fillText(`Circuit: ${circuitPct}%`, LOGICAL_WIDTH - 308, 148);

    ctx.textAlign = "right";
    ctx.fillStyle = acousticGate.unlocked ? "#8ce8ff" : "#d9c8ff";
    ctx.fillText(
      `Boss Gate: ${bossGateState.stage}/${bossGateState.totalStages}`,
      LOGICAL_WIDTH - 42,
      148
    );
  }

  // --- Bottom-Left HUD Panel: Dual Targets (Level 3) or Musical Sequence (Levels 1-2) ---
  if (levelCfg.dualLane) {
    drawDualTargetsHUD();
  } else {
    drawHudPanel(22, LOGICAL_HEIGHT - 108, 326, 88);

    ctx.fillStyle = "#f4dfac";
    ctx.font = "bold 15px Georgia, serif";
    ctx.textAlign = "left";
    ctx.fillText("MUSICAL SEQUENCE", 40, LOGICAL_HEIGHT - 84);

    ctx.fillStyle = "#c39eff";
    ctx.textAlign = "right";
    ctx.fillText(`Notes: ${harmonicState.progress} / ${harmonicState.noteSequence.length}`, 330, LOGICAL_HEIGHT - 84);

    // Draw the 3 or 4 required note slots dynamically
    const slotCount = harmonicState.noteSequence.length;
    const slotW = slotCount >= 4 ? 66 : 82;
    const slotStep = slotCount >= 4 ? 73 : 96;
    for (let i = 0; i < slotCount; i++) {
      const slotX = 40 + i * slotStep;
      const slotY = LOGICAL_HEIGHT - 64;
      const shardId = harmonicState.sequence[i];
      const noteName = harmonicState.noteSequence[i];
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
      ctx.roundRect(slotX, slotY, slotW, 30, 6);
      ctx.fill();
      ctx.stroke();

      ctx.font = slotCount >= 4 ? "bold 13px Georgia, serif" : "bold 15px Georgia, serif";
      ctx.textAlign = "center";
      ctx.fillStyle = isCompleted ? "#ffe9a8" : isCurrent ? "#ffffff" : "#9aa8c7";
      ctx.fillText(`${noteName}(#${shardId})`, slotX + slotW / 2, slotY + 15);
    }
  }

  // --- Bottom-Right HUD Panel: Resonance Timing Meter (Phase 7) ---
  drawTimingMeter();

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

  // --- Top Margin Utility Buttons: Pause (P) & Sound Mute (M) ---
  drawHudPillButton(
    pauseButton,
    gameState.status === "paused" ? "▶ Resume" : "❚❚ Pause",
    "#8ce8ff"
  );
  drawHudPillButton(
    muteButton,
    audioState.muted ? "♪ MUTE" : "♪ SOUND",
    audioState.muted ? "#ff9fb0" : "#f3cf72"
  );

  ctx.restore();
}

function drawHudPillButton(btn, label, accentColor) {
  ctx.fillStyle = btn.hovered
    ? "rgba(218, 178, 72, 0.30)"
    : "rgba(11, 9, 22, 0.82)";
  ctx.strokeStyle = btn.hovered ? "#ffe58f" : accentColor;
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.roundRect(btn.x, btn.y, btn.width, btn.height, 7);
  ctx.fill();
  ctx.stroke();

  ctx.font = "bold 12px Georgia, serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = "#eef4fc";
  ctx.fillText(label, btn.x + btn.width / 2, btn.y + btn.height / 2);
}

/**
 * Draws the two distinct Phase 13 Dual Targets on the Level 3 Inner and Outer lanes.
 */
function drawDualTargets() {
  if (!LEVEL_CONFIGS[gameState.level]?.dualLane) return;

  const pulse = 1 + 0.08 * Math.sin(gameState.elapsedTime * 4);

  // Inner Lane Target Beacon (Cyan Diamond at left pole of Inner Lane)
  const innerX = CENTER_X - dualLaneState.innerLaneRadius;
  const innerY = CENTER_Y;
  const innerT = dualTargetState.inner;

  ctx.save();
  ctx.translate(innerX, innerY);
  ctx.shadowColor = innerT.completed
    ? "rgba(140, 255, 210, 0.95)"
    : "rgba(110, 228, 255, 0.85)";
  ctx.shadowBlur = 14 + innerT.glow * 14;

  ctx.rotate(gameState.elapsedTime * 0.6);
  ctx.beginPath();
  ctx.moveTo(0, -14 * pulse);
  ctx.lineTo(14 * pulse, 0);
  ctx.lineTo(0, 14 * pulse);
  ctx.lineTo(-14 * pulse, 0);
  ctx.closePath();
  ctx.fillStyle = innerT.completed ? "#8cffd6" : "#5ee6ff";
  ctx.fill();
  ctx.strokeStyle = "#ffffff";
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.restore();

  // Outer Lane Target Beacon (Gold/Amethyst Star-Ring at right pole of Outer Lane)
  const outerX = CENTER_X + dualLaneState.outerLaneRadius;
  const outerY = CENTER_Y;
  const outerT = dualTargetState.outer;

  ctx.save();
  ctx.translate(outerX, outerY);
  ctx.shadowColor = outerT.completed
    ? "rgba(140, 255, 210, 0.95)"
    : "rgba(245, 207, 112, 0.85)";
  ctx.shadowBlur = 14 + outerT.glow * 14;

  ctx.beginPath();
  ctx.arc(0, 0, 13 * pulse, 0, Math.PI * 2);
  ctx.fillStyle = outerT.completed ? "rgba(140, 255, 210, 0.35)" : "rgba(186, 122, 255, 0.35)";
  ctx.fill();
  ctx.strokeStyle = outerT.completed ? "#8cffd6" : "#f5cf70";
  ctx.lineWidth = 2.5;
  ctx.stroke();

  ctx.beginPath();
  ctx.arc(0, 0, 5, 0, Math.PI * 2);
  ctx.fillStyle = "#ffffff";
  ctx.fill();
  ctx.restore();
}

/**
 * Draws the Level 3 Dual Targets HUD panel showing independent progress for
 * both the INNER and OUTER lane targets.
 */
function drawDualTargetsHUD() {
  const panelX = 22;
  const panelY = LOGICAL_HEIGHT - 126;
  const panelW = 344;
  const panelH = 106;
  drawHudPanel(panelX, panelY, panelW, panelH);

  ctx.save();
  ctx.fillStyle = "#f4dfac";
  ctx.font = "bold 14px Georgia, serif";
  ctx.textAlign = "left";
  ctx.fillText("DUAL TARGETS (Switch Lane: Q)", panelX + 18, panelY + 20);

  [
    { t: dualTargetState.inner, y: panelY + 48, accent: "#8ce8ff", active: dualLaneState.activeLane === 0 },
    { t: dualTargetState.outer, y: panelY + 82, accent: "#f5cf70", active: dualLaneState.activeLane === 1 },
  ].forEach(({ t, y, accent, active }) => {
    ctx.font = "bold 13px Georgia, serif";
    ctx.textAlign = "left";
    ctx.fillStyle = active ? accent : "rgba(200, 210, 230, 0.65)";
    ctx.fillText(`${active ? "▸ " : "  "}${t.label}:`, panelX + 14, y);

    // 2 or 3 sequence slots for this target
    const isTriple = t.noteSequence.length >= 3;
    const slotW = isTriple ? 52 : 68;
    const slotStep = isTriple ? 56 : 76;
    const startX = panelX + (isTriple ? 88 : 98);
    ctx.font = isTriple ? "bold 11px Georgia, serif" : "bold 13px Georgia, serif";

    for (let i = 0; i < t.noteSequence.length; i++) {
      const slotX = startX + i * slotStep;
      const slotY = y - 13;
      const isDone = t.completed || i < t.progress;
      const isCur = !t.completed && i === t.progress;

      ctx.fillStyle = isDone
        ? "rgba(140, 255, 210, 0.22)"
        : isCur && active
        ? "rgba(130, 224, 255, 0.24)"
        : "rgba(22, 18, 40, 0.78)";
      ctx.strokeStyle = isDone ? "#8cffd6" : isCur && active ? accent : "rgba(180, 160, 220, 0.35)";
      ctx.lineWidth = isCur && active ? 2 : 1.2;

      ctx.beginPath();
      ctx.roundRect(slotX, slotY, slotW, 25, 5);
      ctx.fill();
      ctx.stroke();

      ctx.textAlign = "center";
      ctx.fillStyle = isDone ? "#b6ffe5" : "#ffffff";
      ctx.fillText(`${t.noteSequence[i]}(#${t.sequence[i]})`, slotX + slotW / 2, y);
    }

    ctx.textAlign = "right";
    ctx.fillStyle = t.completed ? "#8cffd6" : accent;
    ctx.fillText(
      t.completed ? "✓ DONE" : `${t.progress}/${t.noteSequence.length}`,
      panelX + panelW - 14,
      y
    );
  });

  ctx.restore();
}

/**
 * Draws the Phase 7 Resonance Timing Meter in the bottom-right HUD corner.
 */
function drawTimingMeter() {
  const panelX = LOGICAL_WIDTH - 348;
  const panelY = LOGICAL_HEIGHT - 108;
  const panelW = 326;
  const panelH = 88;

  drawHudPanel(panelX, panelY, panelW, panelH);

  ctx.save();
  ctx.fillStyle = "#f4dfac";
  ctx.font = "bold 15px Georgia, serif";
  ctx.textAlign = "left";
  ctx.textBaseline = "middle";
  ctx.fillText("RESONANCE TIMING", panelX + 18, panelY + 24);

  // Show PERFECT / GOOD / MISS rating badge
  if (timingMeter.lastRating) {
    const ratingAlpha = Math.min(1, timingMeter.ratingTimer * 1.6);
    ctx.font = "bold 15px Georgia, serif";
    ctx.textAlign = "right";
    if (timingMeter.lastRating === "PERFECT") {
      ctx.fillStyle = `rgba(255, 229, 128, ${ratingAlpha})`;
    } else if (timingMeter.lastRating === "GOOD") {
      ctx.fillStyle = `rgba(140, 232, 255, ${ratingAlpha})`;
    } else {
      ctx.fillStyle = `rgba(255, 118, 142, ${ratingAlpha})`;
    }
    ctx.fillText(timingMeter.lastRating, panelX + panelW - 18, panelY + 24);
  }

  // Meter bar geometry
  const barX = panelX + 18;
  const barY = panelY + 46;
  const barW = panelW - 36;
  const barH = 22;

  // Base dark bar
  ctx.fillStyle = "rgba(18, 14, 34, 0.9)";
  ctx.beginPath();
  ctx.roundRect(barX, barY, barW, barH, 6);
  ctx.fill();

  // GOOD target zone (centered)
  const goodLeft = (0.5 - timingMeter.goodHalfWidth) * barW;
  const goodWidth = timingMeter.goodHalfWidth * 2 * barW;
  ctx.fillStyle = "rgba(62, 168, 220, 0.32)";
  ctx.fillRect(barX + goodLeft, barY + 2, goodWidth, barH - 4);

  // PERFECT sweet-spot zone (centered inside GOOD)
  const perfLeft = (0.5 - timingMeter.perfectHalfWidth) * barW;
  const perfWidth = timingMeter.perfectHalfWidth * 2 * barW;
  ctx.fillStyle = "rgba(245, 207, 112, 0.55)";
  ctx.fillRect(barX + perfLeft, barY + 2, perfWidth, barH - 4);

  // Outer meter border
  ctx.strokeStyle = "rgba(216, 178, 86, 0.55)";
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.roundRect(barX, barY, barW, barH, 6);
  ctx.stroke();

  // Moving glowing timing indicator needle
  const needleX = barX + timingMeter.cursor * barW;
  const inPerfect = Math.abs(timingMeter.cursor - 0.5) <= timingMeter.perfectHalfWidth;
  const inGood = Math.abs(timingMeter.cursor - 0.5) <= timingMeter.goodHalfWidth;

  ctx.shadowColor = inPerfect
    ? "rgba(255, 226, 128, 0.95)"
    : inGood
    ? "rgba(140, 232, 255, 0.9)"
    : "rgba(200, 180, 240, 0.7)";
  ctx.shadowBlur = 10;
  ctx.fillStyle = inPerfect ? "#ffe896" : inGood ? "#9ef0ff" : "#e6dcff";
  ctx.beginPath();
  ctx.roundRect(needleX - 4, barY - 3, 8, barH + 6, 3);
  ctx.fill();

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

/**
 * Draws a visible checkered & luminous racing finish line at the top of the track.
 */
function drawFinishLine() {
  const yStart = finishLine.yMin;
  const yEnd = finishLine.yMax;
  const squareSize = 10;
  const rows = Math.floor((yEnd - yStart) / squareSize);

  ctx.save();
  for (let r = 0; r < rows; r++) {
    const sy = yStart + r * squareSize;
    for (let c = 0; c < 2; c++) {
      const sx = finishLine.x - squareSize + c * squareSize;
      const isLight = (r + c) % 2 === 0;
      ctx.fillStyle = isLight ? "rgba(247, 232, 185, 0.9)" : "rgba(24, 20, 44, 0.9)";
      ctx.fillRect(sx, sy, squareSize, squareSize);
    }
  }

  // Glowing golden finish line posts
  ctx.shadowColor = "rgba(140, 232, 255, 0.75)";
  ctx.shadowBlur = 10;
  ctx.fillStyle = "#f3cf72";
  ctx.beginPath();
  ctx.arc(finishLine.x, yStart - 2, 5, 0, Math.PI * 2);
  ctx.arc(finishLine.x, yEnd + 2, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

/**
 * Draws the three visually distinct Phase 8 moving obstacle types.
 */
function drawObstacles() {
  const levelCfg = LEVEL_CONFIGS[gameState.level] || LEVEL_CONFIGS[1];
  const isDual = Boolean(levelCfg.dualLane);
  const showApproachWarn = isDual || Boolean(levelCfg.hasCrystalPayload);
  const warnPulse = 0.65 + 0.35 * Math.sin(gameState.elapsedTime * 8);

  for (const obs of obstacles) {
    // Clear approaching-obstacle warning indicator in Level 3 active lane & Level 4
    if (showApproachWarn && (!isDual || obs.lane === dualLaneState.activeLane)) {
      const distToPlayer = Math.hypot(player.x - obs.x, player.y - obs.y);
      if (distToPlayer < 155) {
        ctx.save();
        ctx.beginPath();
        ctx.arc(obs.x, obs.y, obs.radius + 9 + warnPulse * 4, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(255, 110, 138, ${0.85 * warnPulse})`;
        ctx.lineWidth = 2.5;
        ctx.stroke();

        ctx.font = "bold 12px Georgia, serif";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillStyle = "#ff9fb0";
        ctx.fillText("!", obs.x, obs.y - obs.radius - 13);
        ctx.restore();
      }
    }

    ctx.save();

    if (obs.type === "pendulum") {
      // Tether line from track or lane center
      const anchorR = isDual
        ? (obs.lane === 0 ? dualLaneState.innerLaneRadius : dualLaneState.outerLaneRadius)
        : TRACK_MID_RADIUS;
      const anchorX = CENTER_X + Math.cos(obs.baseAngle) * anchorR;
      const anchorY = CENTER_Y + Math.sin(obs.baseAngle) * anchorR;
      ctx.beginPath();
      ctx.moveTo(anchorX, anchorY);
      ctx.lineTo(obs.x, obs.y);
      ctx.strokeStyle = "rgba(245, 180, 90, 0.35)";
      ctx.lineWidth = 2;
      ctx.stroke();

      ctx.translate(obs.x, obs.y);
      ctx.shadowColor = obs.hitFlash > 0 ? "rgba(255, 255, 255, 0.9)" : "rgba(255, 110, 86, 0.75)";
      ctx.shadowBlur = 14;

      // Ornate crimson-gold pendulum orb
      ctx.beginPath();
      ctx.arc(0, 0, obs.radius, 0, Math.PI * 2);
      ctx.fillStyle = "#8a243b";
      ctx.fill();
      ctx.strokeStyle = "#f3cf72";
      ctx.lineWidth = 2.5;
      ctx.stroke();

      ctx.beginPath();
      ctx.arc(0, 0, 5, 0, Math.PI * 2);
      ctx.fillStyle = "#ffae70";
      ctx.fill();
    } else if (obs.type === "orbiter") {
      // Rotating 4-point Discordant Shard Sentinel
      ctx.translate(obs.x, obs.y);
      ctx.rotate(gameState.elapsedTime * 2.6);
      ctx.shadowColor = obs.hitFlash > 0 ? "rgba(255, 255, 255, 0.9)" : "rgba(220, 70, 180, 0.8)";
      ctx.shadowBlur = 14;

      ctx.beginPath();
      for (let i = 0; i < 8; i++) {
        const a = (i * Math.PI) / 4;
        const r = i % 2 === 0 ? obs.radius + 2 : obs.radius * 0.48;
        const px = Math.cos(a) * r;
        const py = Math.sin(a) * r;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fillStyle = "#6e2278";
      ctx.fill();
      ctx.strokeStyle = "#ff7ad9";
      ctx.lineWidth = 2;
      ctx.stroke();
    } else {
      // Type 3: Harmonic Resonance Sweeper (spinning dual-ring gear)
      ctx.translate(obs.x, obs.y);
      ctx.rotate(-gameState.elapsedTime * 2.2);
      ctx.shadowColor = obs.hitFlash > 0 ? "rgba(255, 255, 255, 0.9)" : "rgba(180, 120, 255, 0.8)";
      ctx.shadowBlur = 14;

      ctx.beginPath();
      ctx.arc(0, 0, obs.radius, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(46, 22, 74, 0.92)";
      ctx.fill();
      ctx.strokeStyle = "#c39eff";
      ctx.lineWidth = 2.5;
      ctx.stroke();

      // Inner rotating diamond
      ctx.beginPath();
      ctx.moveTo(0, -9);
      ctx.lineTo(9, 0);
      ctx.lineTo(0, 9);
      ctx.lineTo(-9, 0);
      ctx.closePath();
      ctx.fillStyle = "#f5cf70";
      ctx.fill();
    }

    ctx.restore();
  }
}

/**
 * Draws the Phase 5/9 Acoustic Gate at the bottom of the track with musical
 * visual effects, 3 charge nodes, and smooth opening/closing animations.
 */
function drawAcousticGate() {
  const topY = CENTER_Y + TRACK_INNER_RADIUS + 4;
  const bottomY = CENTER_Y + TRACK_OUTER_RADIUS - 4;
  const span = bottomY - topY;
  const halfSpan = span / 2;
  const midY = (topY + bottomY) / 2;
  const openOffset = acousticGate.openProgress * (halfSpan - 6);
  const pulse = 0.75 + 0.25 * Math.sin(gameState.elapsedTime * 3.5);
  const isOpenOrUnlocked = acousticGate.state === "UNLOCKED" || acousticGate.state === "OPEN";

  ctx.save();

  // Radiating musical wave rings when CHARGING, UNLOCKED, or OPEN
  if (acousticGate.charge > 0.05 || acousticGate.surgeFlash > 0) {
    const wavePhase = (gameState.elapsedTime * 1.4) % 1;
    const waveR = 16 + wavePhase * 34;
    const waveAlpha = (1 - wavePhase) * (0.45 + acousticGate.surgeFlash * 0.45);
    ctx.beginPath();
    ctx.arc(CENTER_X, midY, waveR, 0, Math.PI * 2);
    ctx.strokeStyle = isOpenOrUnlocked
      ? `rgba(140, 232, 255, ${waveAlpha})`
      : `rgba(245, 207, 112, ${waveAlpha})`;
    ctx.lineWidth = 2;
    ctx.stroke();
  }

  // Left/right gate pillars on inner & outer borders
  ctx.shadowColor = isOpenOrUnlocked
    ? "rgba(130, 232, 255, 0.9)"
    : acousticGate.state === "CHARGING"
    ? "rgba(245, 207, 112, 0.95)"
    : "rgba(218, 178, 72, 0.85)";
  ctx.shadowBlur = 14 + acousticGate.surgeFlash * 10;
  ctx.fillStyle = isOpenOrUnlocked ? "#8ce8ff" : "#e6c367";
  ctx.beginPath();
  ctx.arc(CENTER_X, topY, 6, 0, Math.PI * 2);
  ctx.arc(CENTER_X, bottomY, 6, 0, Math.PI * 2);
  ctx.fill();

  // Parting acoustic energy doors
  const doorHeight = halfSpan - openOffset;
  if (doorHeight > 2) {
    ctx.strokeStyle = isOpenOrUnlocked
      ? `rgba(140, 232, 255, ${0.85 * (1 - acousticGate.openProgress * 0.6)})`
      : acousticGate.state === "CHARGING"
      ? `rgba(248, 214, 112, ${0.95 * pulse})`
      : `rgba(245, 196, 86, ${0.85 * pulse})`;
    ctx.lineWidth = 6;

    // Upper door leaf
    ctx.beginPath();
    ctx.moveTo(CENTER_X, topY);
    ctx.lineTo(CENTER_X, topY + doorHeight);
    ctx.stroke();

    // Lower door leaf
    ctx.beginPath();
    ctx.moveTo(CENTER_X, bottomY);
    ctx.lineTo(CENTER_X, bottomY - doorHeight);
    ctx.stroke();
  }

  // 3 musical charge nodes along the gate
  for (let i = 0; i < 3; i++) {
    const threshold = (i + 1) / 3;
    const lit = acousticGate.charge >= threshold - 0.05;
    const ny = topY + span * (0.25 + i * 0.25);
    ctx.beginPath();
    ctx.arc(CENTER_X, ny, lit ? 4.5 : 3, 0, Math.PI * 2);
    ctx.fillStyle = lit ? (isOpenOrUnlocked ? "#8ce8ff" : "#ffe58f") : "rgba(40, 32, 64, 0.9)";
    ctx.fill();
    ctx.strokeStyle = "rgba(245, 215, 130, 0.7)";
    ctx.lineWidth = 1;
    ctx.stroke();
  }

  // Floating musical notes when unlocked or open
  if (isOpenOrUnlocked) {
    ctx.font = "bold 16px Georgia, serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    const floatY = Math.sin(gameState.elapsedTime * 3) * 6;
    ctx.fillStyle = "rgba(140, 232, 255, 0.9)";
    ctx.fillText("♪", CENTER_X - 22, midY + floatY);
    ctx.fillStyle = "rgba(245, 207, 112, 0.9)";
    ctx.fillText("♫", CENTER_X + 22, midY - floatY);
  }

  // Special Final Boss Gate stained-glass carillon design (Phase 19)
  if (LEVEL_CONFIGS[gameState.level]?.isFinalCircuit) {
    // 3 concentric stained-glass stage rings
    for (let s = 1; s <= bossGateState.totalStages; s++) {
      const ringR = 18 + s * 9;
      const cleared = acousticGate.unlocked || bossGateState.stage > s;
      const current = !acousticGate.unlocked && bossGateState.stage === s;
      ctx.beginPath();
      ctx.arc(CENTER_X, midY, ringR, 0, Math.PI * 2);
      ctx.strokeStyle = cleared
        ? "rgba(140, 232, 255, 0.85)"
        : current
        ? `rgba(255, 224, 130, ${0.55 + pulse * 0.35})`
        : "rgba(166, 118, 255, 0.25)";
      ctx.lineWidth = cleared || current ? 2.5 : 1.5;
      ctx.stroke();
    }

    // Flanking ornate golden carillon bells on gate pillars
    const sway = Math.sin(gameState.elapsedTime * 2.5) * 0.1;
    drawCarillonBell(CENTER_X - 24, topY - 4, sway);
    drawCarillonBell(CENTER_X + 24, bottomY + 4, -sway);

    // Dramatic opening shockwave when unlocked
    if (acousticGate.unlocked && bossGateState.shockwaveRadius > 0) {
      const alpha = Math.max(0, 1 - bossGateState.shockwaveRadius / 95);
      ctx.beginPath();
      ctx.arc(CENTER_X, midY, 20 + bossGateState.shockwaveRadius, 0, Math.PI * 2);
      ctx.strokeStyle = `rgba(140, 232, 255, ${alpha * 0.85})`;
      ctx.lineWidth = 3;
      ctx.stroke();
    }

    // Stage flash burst
    if (bossGateState.stageFlash > 0) {
      ctx.beginPath();
      ctx.arc(CENTER_X, midY, 55 * (1.2 - bossGateState.stageFlash * 0.5), 0, Math.PI * 2);
      ctx.fillStyle = `rgba(255, 229, 143, ${bossGateState.stageFlash * 0.28})`;
      ctx.fill();
    }

    // Prominent "FINAL GATE UNLOCKED" banner
    if (bossGateState.unlockBannerTimer > 0) {
      const bAlpha = Math.min(1, bossGateState.unlockBannerTimer);
      ctx.fillStyle = `rgba(11, 9, 22, ${0.88 * bAlpha})`;
      ctx.strokeStyle = `rgba(243, 207, 114, ${bAlpha})`;
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.roundRect(CENTER_X - 165, midY - 22, 330, 44, 10);
      ctx.fill();
      ctx.stroke();

      ctx.font = "bold 20px Georgia, serif";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillStyle = `rgba(255, 232, 150, ${bAlpha})`;
      ctx.fillText("FINAL GATE UNLOCKED", CENTER_X, midY);
    }
  }

  ctx.restore();
}

/**
 * Draws the Level 2 Intro, Victory (Level 1/2), Game-Over, or Level 3 Ready overlay.
 */
function drawEndScreen() {
  if (gameState.status === "playing") return;

  const isIntro = gameState.status === "intro";
  const isPaused = gameState.status === "paused";
  const isWin = gameState.status === "won";
  const isLevel3Ready = gameState.status === "level3_ready";
  const isFinalVictory = gameState.status === "final_victory";

  ctx.save();
  ctx.fillStyle = "rgba(5, 4, 12, 0.82)";
  ctx.fillRect(0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT);

  const cardW = isFinalVictory || isPaused ? 600 : 540;
  const cardH = isFinalVictory ? 440 : isPaused ? 380 : isWin ? 330 : 290;
  const cardX = CENTER_X - cardW / 2;
  const cardY = CENTER_Y - cardH / 2;

  ctx.shadowColor = isIntro || isWin || isLevel3Ready || isFinalVictory || isPaused
    ? "rgba(130, 232, 255, 0.55)"
    : "rgba(255, 92, 120, 0.5)";
  ctx.shadowBlur = 28;
  ctx.fillStyle = "rgba(14, 11, 28, 0.96)";
  ctx.strokeStyle = isIntro
    ? "#5ee6d0"
    : isWin || isLevel3Ready || isFinalVictory
    ? "#f3cf72"
    : isPaused
    ? "#8ce8ff"
    : "#ff6b86";
  ctx.lineWidth = 3;

  ctx.beginPath();
  ctx.roundRect(cardX, cardY, cardW, cardH, 14);
  ctx.fill();
  ctx.stroke();
  ctx.shadowBlur = 0;

  ctx.textAlign = "center";
  ctx.textBaseline = "middle";

  if (isPaused) {
    ctx.font = "bold 32px Georgia, serif";
    ctx.fillStyle = "#8ce8ff";
    ctx.fillText("GAME PAUSED", CENTER_X, cardY + 50);

    ctx.font = "16px Georgia, serif";
    ctx.fillStyle = "#d9c8ff";
    ctx.fillText(
      `Level ${gameState.level}: ${(LEVEL_CONFIGS[gameState.level] || LEVEL_CONFIGS[1]).name}`,
      CENTER_X,
      cardY + 90
    );

    ctx.font = "14px Georgia, serif";
    ctx.fillStyle = "#f4dfac";
    ctx.fillText("Select Level:", CENTER_X, cardY + 118);
    drawLevelSelectRow(cardY + 134);

    drawModalButton(nextLevelButton, "Resume (P)", "#8ce8ff");
    drawModalButton(restartButton, `Restart Level ${gameState.level} (R)`, "#f3cf72");

    ctx.font = "13px Georgia, serif";
    ctx.fillStyle = "rgba(216, 226, 248, 0.72)";
    ctx.fillText("P / Esc: Resume  •  M: Sound  •  R: Restart", CENTER_X, cardY + cardH - 22);
    ctx.restore();
    return;
  }

  if (isFinalVictory) {
    // Celebratory floating stars around the victory card
    for (let i = 0; i < 8; i++) {
      const angle = gameState.elapsedTime * 0.7 + (i * Math.PI) / 4;
      const sx = CENTER_X + Math.cos(angle) * (cardW * 0.56);
      const sy = CENTER_Y + Math.sin(angle) * (cardH * 0.54);
      ctx.font = "18px Georgia, serif";
      ctx.fillStyle = i % 2 === 0 ? "rgba(255, 229, 143, 0.85)" : "rgba(140, 232, 255, 0.85)";
      ctx.fillText(i % 2 === 0 ? "✦" : "♪", sx, sy);
    }

    ctx.font = "bold 36px Georgia, serif";
    ctx.fillStyle = "#ffe58f";
    ctx.fillText("CARILLON MASTER!", CENTER_X, cardY + 50);

    ctx.font = "17px Georgia, serif";
    ctx.fillStyle = "#8ce8ff";
    ctx.fillText(
      "All 5 Sacred Trials Completed in Perfect Harmony!",
      CENTER_X,
      cardY + 90
    );

    // Completed Levels Badges (1-5)
    const levelsText = [1, 2, 3, 4, 5]
      .map((l) => `✓ L${l}: ${LEVEL_CONFIGS[l].name.split(" ")[0]}`)
      .join("   ");
    ctx.font = "bold 13px Georgia, serif";
    ctx.fillStyle = "#8cffd6";
    ctx.fillText(levelsText, CENTER_X, cardY + 126);

    // Final Score & Game Statistics
    ctx.font = "bold 17px Georgia, serif";
    ctx.fillStyle = "#ffffff";
    ctx.fillText(
      `Final Score: ${gameState.score}   |   Time Played: ${formatTime(Math.round(gameStats.totalPlayTime))}`,
      CENTER_X,
      cardY + 162
    );

    ctx.font = "15px Georgia, serif";
    ctx.fillStyle = "#d9c8ff";
    ctx.fillText(
      `PERFECT: ${gameStats.perfectHits}   •   GOOD: ${gameStats.goodHits}   •   MISS: ${gameStats.missHits}`,
      CENTER_X,
      cardY + 194
    );

    ctx.font = "14px Georgia, serif";
    ctx.fillStyle = "#f4dfac";
    ctx.fillText("Replay Any Level:", CENTER_X, cardY + 234);
    drawLevelSelectRow(cardY + 250);

    drawModalButton(restartButton, "Replay Full Game (Level 1)", "#8ce8ff");

    // Credits
    ctx.font = "12px Georgia, serif";
    ctx.fillStyle = "rgba(216, 226, 248, 0.78)";
    ctx.fillText(
      "Credits: Symmetry-Shard Carillon — Built with HTML5 Canvas, Vanilla JS & Web Audio API",
      CENTER_X,
      cardY + cardH - 22
    );
    ctx.restore();
    return;
  }

  if (isIntro) {
    const cfg = LEVEL_CONFIGS[gameState.level] || LEVEL_CONFIGS[2];
    ctx.font = "bold 18px Georgia, serif";
    ctx.fillStyle = "#5ee6d0";
    ctx.fillText(`ENTERING LEVEL ${gameState.level}`, CENTER_X, cardY + 46);

    ctx.font = "bold 30px Georgia, serif";
    ctx.fillStyle = "#f7e2a4";
    ctx.fillText(cfg.name, CENTER_X, cardY + 88);

    ctx.font = "16px Georgia, serif";
    ctx.fillStyle = "#d8f8f2";
    const introLine = cfg.isFinalCircuit
      ? "Dual Lanes • 6-Note Targets • Crystal Beam • Final Circuit"
      : cfg.hasCrystalPayload
      ? "Balance the Crystal Beam (Z/C)  •  Dodge Obstacles & Hit Checkpoints"
      : cfg.dualLane
      ? "Dual-Lane Circuit  •  Press Q / Tab / Shift to Switch Lanes"
      : `${cfg.sequenceLength}-Note Sequence  •  Brisker Timing  •  Faster Obstacles`;
    ctx.fillText(introLine, CENTER_X, cardY + 134);

    drawModalButton(restartButton, `Start Level ${gameState.level}`, "#5ee6d0");

    ctx.font = "13px Georgia, serif";
    ctx.fillStyle = "rgba(216, 226, 248, 0.72)";
    ctx.fillText("Click button or press Enter / Space", CENTER_X, cardY + 266);
    ctx.restore();
    return;
  }

  if (isLevel3Ready) {
    ctx.font = "bold 30px Georgia, serif";
    ctx.fillStyle = "#f7e2a4";
    ctx.fillText("FINAL GATE PREPARED", CENTER_X, cardY + 56);

    ctx.font = "18px Georgia, serif";
    ctx.fillStyle = "#8ce8ff";
    ctx.fillText(
      "Phase 19 Final Boss Gate — Coming Soon!",
      CENTER_X,
      cardY + 102
    );

    ctx.font = "bold 18px Georgia, serif";
    ctx.fillStyle = "#ffffff";
    ctx.fillText(
      `Total Score: ${gameState.score}   |   Levels Cleared: ${gameState.completedLevels.join(", ") || "1–5"}`,
      CENTER_X,
      cardY + 148
    );

    drawModalButton(restartButton, "Replay From Level 1", "#8ce8ff");

    ctx.font = "13px Georgia, serif";
    ctx.fillStyle = "rgba(216, 226, 248, 0.72)";
    ctx.fillText("Click button or press R / Enter", CENTER_X, cardY + 266);
    ctx.restore();
    return;
  }

  // Victory or Game-Over title
  ctx.font = "bold 32px Georgia, serif";
  ctx.fillStyle = isWin ? "#f7e2a4" : "#ff8da1";
  ctx.fillText(
    isWin ? `LEVEL ${gameState.level} COMPLETED` : "GAME OVER",
    CENTER_X,
    cardY + 54
  );

  ctx.font = "18px Georgia, serif";
  ctx.fillStyle = isWin ? "#8ce8ff" : "#e8d6ff";
  ctx.fillText(
    isWin
      ? "The Acoustic Gate Resonates in Harmony!"
      : gameState.gameOverReason || "Harmony Lost",
    CENTER_X,
    cardY + 96
  );

  ctx.font = "bold 18px Georgia, serif";
  ctx.fillStyle = "#ffffff";
  ctx.fillText(
    `Score: ${gameState.score}   |   Time Left: ${formatTime(Math.ceil(gameState.timeRemaining))}`,
    CENTER_X,
    cardY + 138
  );

  if (isWin) {
    drawModalButton(
      nextLevelButton,
      gameState.level === 1
        ? "Next Level (Level 2)"
        : gameState.level === 2
        ? "Next Level (Level 3)"
        : gameState.level === 3
        ? "Next Level (Level 4)"
        : gameState.level === 4
        ? "Next Level (Level 5)"
        : "Claim Victory (Finale)",
      "#f3cf72"
    );
    drawModalButton(restartButton, `Restart Level ${gameState.level}`, "#8ce8ff");

    ctx.font = "13px Georgia, serif";
    ctx.fillStyle = "rgba(216, 226, 248, 0.72)";
    ctx.fillText("Press Enter / N for Next Level, or R to Restart", CENTER_X, cardY + 306);
  } else {
    drawModalButton(restartButton, `Restart Level ${gameState.level}`, "#8ce8ff");

    ctx.font = "13px Georgia, serif";
    ctx.fillStyle = "rgba(216, 226, 248, 0.72)";
    ctx.fillText("Click button or press R / Enter", CENTER_X, cardY + 266);
  }

  ctx.restore();
}

function drawLevelSelectRow(overrideY = null) {
  for (const btn of levelSelectButtons) {
    if (overrideY !== null) btn.y = overrideY;
    else btn.y = CENTER_Y - 12;
    drawModalButton(btn, `L${btn.level}`, "#c39eff");
  }
}

function drawModalButton(btn, label, accentColor) {
  ctx.fillStyle = btn.hovered
    ? "rgba(218, 178, 72, 0.35)"
    : "rgba(130, 224, 255, 0.16)";
  ctx.strokeStyle = btn.hovered ? "#ffe58f" : accentColor;
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(btn.x, btn.y, btn.width, btn.height, 10);
  ctx.fill();
  ctx.stroke();

  ctx.font = "bold 17px Georgia, serif";
  ctx.fillStyle = "#ffffff";
  ctx.fillText(label, btn.x + btn.width / 2, btn.y + btn.height / 2);
}

/**
 * Draws the Level 4 Crystal Payload checkpoints, tether, and floating crystal.
 */
function drawCrystalPayload() {
  if (!LEVEL_CONFIGS[gameState.level]?.hasCrystalPayload) return;

  // Draw track checkpoints
  for (let i = 1; i < PAYLOAD_CHECKPOINT_ANGLES.length; i++) {
    const a = PAYLOAD_CHECKPOINT_ANGLES[i];
    const cx = CENTER_X + Math.cos(a) * TRACK_MID_RADIUS;
    const cy = CENTER_Y + Math.sin(a) * TRACK_MID_RADIUS;
    const reached = crystalPayload.checkpointIndex >= i;
    const isNext = crystalPayload.checkpointIndex + 1 === i;

    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, isNext ? 22 : 17, 0, Math.PI * 2);
    ctx.strokeStyle = reached
      ? "rgba(140, 255, 210, 0.7)"
      : isNext
      ? "rgba(255, 212, 112, 0.9)"
      : "rgba(180, 160, 220, 0.35)";
    ctx.lineWidth = isNext ? 2.5 : 1.5;
    ctx.stroke();

    ctx.font = "bold 11px Georgia, serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = reached ? "#8cffd6" : "#f5cf70";
    ctx.fillText(`CP${i}`, cx, cy);
    ctx.restore();
  }

  // Tether beam between player and crystal payload
  const cy = crystalPayload.y + crystalPayload.floatOffset;
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(player.x, player.y);
  ctx.lineTo(crystalPayload.x, cy);
  ctx.strokeStyle = crystalPayload.status === "CRITICAL"
    ? "rgba(255, 110, 138, 0.6)"
    : "rgba(140, 232, 255, 0.55)";
  ctx.lineWidth = 2;
  ctx.stroke();

  // Floating, rotating crystal payload on a visible tilting Balancing Beam
  const beamAngle = crystalPayload.tilt * 0.55;
  const beamDeg = Math.round(crystalPayload.tilt * 32);
  ctx.translate(crystalPayload.x, cy);

  // Balancing Beam
  ctx.save();
  ctx.rotate(beamAngle);
  ctx.shadowColor = crystalPayload.status === "CRITICAL"
    ? "rgba(255, 92, 120, 0.9)"
    : "rgba(245, 207, 112, 0.8)";
  ctx.shadowBlur = 10;

  ctx.fillStyle = "#261b3d";
  ctx.strokeStyle = crystalPayload.status === "CRITICAL" ? "#ff6b86" : "#f3cf72";
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(-27, 8, 54, 7, 3);
  ctx.fill();
  ctx.stroke();

  // Crystal sliding on the beam based on tilt
  const crystalOffsetX = crystalPayload.tilt * 16;
  ctx.translate(crystalOffsetX, -2);
  ctx.rotate(crystalPayload.rotation);
  const auraColor = crystalPayload.status === "STABLE"
    ? "rgba(130, 232, 255, 0.9)"
    : crystalPayload.status === "WOBBLING"
    ? "rgba(245, 207, 112, 0.95)"
    : "rgba(255, 92, 120, 0.95)";
  ctx.shadowColor = auraColor;
  ctx.shadowBlur = 18;

  ctx.beginPath();
  ctx.moveTo(0, -14);
  ctx.lineTo(10, 0);
  ctx.lineTo(0, 14);
  ctx.lineTo(-10, 0);
  ctx.closePath();
  ctx.fillStyle = crystalPayload.status === "CRITICAL"
    ? "#ff8da1"
    : crystalPayload.status === "WOBBLING"
    ? "#ffe58f"
    : "#9cf0ff";
  ctx.fill();
  ctx.strokeStyle = "#ffffff";
  ctx.lineWidth = 1.5;
  ctx.stroke();
  ctx.restore();

  // Subtle unstable warning ring around beam when wobbling/critical
  if (crystalPayload.status !== "STABLE") {
    ctx.beginPath();
    ctx.arc(0, 0, 30, 0, Math.PI * 2);
    ctx.strokeStyle = crystalPayload.status === "CRITICAL"
      ? "rgba(255, 92, 120, 0.75)"
      : "rgba(245, 207, 112, 0.55)";
    ctx.lineWidth = 1.8;
    ctx.stroke();
  }

  ctx.restore();
  void beamDeg;
}

/**
 * Draws the Level 4 Beam Balance Meter & Beam Angle on the HUD.
 */
function drawBalanceMeter(panelY = 136) {
  const px = 22;
  const py = panelY;
  const pw = 326;
  const ph = 54;
  drawHudPanel(px, py, pw, ph);

  const beamDeg = Math.round(crystalPayload.tilt * 32);
  const sign = beamDeg > 0 ? "+" : "";

  ctx.save();
  ctx.font = "bold 12px Georgia, serif";
  ctx.textBaseline = "middle";
  ctx.textAlign = "left";
  ctx.fillStyle = "#f4dfac";
  ctx.fillText(`BEAM BALANCE (Z/C)  |  ${sign}${beamDeg}°`, px + 16, py + 17);

  ctx.textAlign = "right";
  ctx.fillStyle = crystalPayload.status === "STABLE"
    ? "#8ce8ff"
    : crystalPayload.status === "WOBBLING"
    ? "#f3cf72"
    : "#ff8da1";
  ctx.fillText(crystalPayload.status, px + pw - 16, py + 17);

  // Meter bar
  const bx = px + 16;
  const by = py + 31;
  const bw = pw - 32;
  const bh = 12;

  ctx.fillStyle = "rgba(18, 14, 34, 0.9)";
  ctx.beginPath();
  ctx.roundRect(bx, by, bw, bh, 4);
  ctx.fill();

  // Safe centered balance zone [-0.55..0.55] -> [0.225..0.775]
  ctx.fillStyle = "rgba(94, 230, 208, 0.30)";
  ctx.fillRect(bx + bw * 0.225, by + 1, bw * 0.55, bh - 2);

  ctx.strokeStyle = "rgba(216, 178, 86, 0.5)";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.roundRect(bx, by, bw, bh, 4);
  ctx.stroke();

  // Moving tilt needle
  const norm = (crystalPayload.tilt + 1) / 2; // 0..1
  const nx = bx + norm * bw;
  ctx.fillStyle = crystalPayload.status === "CRITICAL"
    ? "#ff8da1"
    : crystalPayload.status === "WOBBLING"
    ? "#ffe58f"
    : "#8ce8ff";
  ctx.beginPath();
  ctx.roundRect(nx - 4, by - 2, 8, bh + 4, 3);
  ctx.fill();

  ctx.restore();
}

// --- 7. Render & Main Game Loop ---------------------------------------------
function render() {
  ctx.clearRect(0, 0, LOGICAL_WIDTH, LOGICAL_HEIGHT);

  drawStainedGlassBackground();
  drawParticles();
  drawMusicalDecorations();
  drawRacingTrack();
  drawSymmetryAxes();
  drawDualTargets();
  drawFinishLine();
  drawAcousticGate();
  drawObstacles();
  drawSymmetryShards();
  drawCentralCrystal();
  drawCrystalPayload();
  drawPlayerCar();
  drawHUD();
  drawEndScreen();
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
