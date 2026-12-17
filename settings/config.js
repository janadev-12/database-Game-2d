export const GAME_CONFIG = {
  GAME_ID: "G0464",
  TITLE: "Database Rescue",
  VERSION: "1.0.0",
  TARGET_FPS: 60,
  PLAYER_MAX_HP: 100,
  PLAYER_SPEED: 290,
  PLAYER_JUMP_VELOCITY: -540,
  GRAVITY: 1350,
  DASH_SPEED: 660,
  DASH_DURATION: 0.16,
  DASH_COOLDOWN: 0.85,
  PULSE_RADIUS: 118,
  PULSE_COOLDOWN: 0.75,
  CORRUPTION_CONTACT_DAMAGE: 18,
  SENTRY_CONTACT_DAMAGE: 20,
  DIFFICULTY_PROFILES: {
    standard: { timeScale: 1.15, scoreScale: 0.9, enemySpeed: 0.85, spawnInterval: 5.2 },
    hard: { timeScale: 1.0, scoreScale: 1.15, enemySpeed: 1.05, spawnInterval: 4.1 },
    overclock: { timeScale: 0.85, scoreScale: 1.4, enemySpeed: 1.25, spawnInterval: 3.3 }
  }
};

export const ACHIEVEMENTS_LIST = [
  { id: "first_restore", title: "Data Archivist", desc: "Restore your first intact database record." },
  { id: "purge_virus", title: "Quarantine Sweep", desc: "Purge or eliminate a corrupted record / sentry." },
  { id: "lvl1_clear", title: "Vault Sector Cleared", desc: "Complete Level 1: Low-Hazard Archive Vault." },
  { id: "lvl2_clear", title: "Shifting Core Master", desc: "Complete Level 2: Shifting Geometry Countdown." },
  { id: "full_integrity", title: "Zero Bit-Rot", desc: "Finish any level with 100% Runner HP." },
  { id: "high_score", title: "Lead Systems Engineer", desc: "Score 3,000+ points in a single mission." }
];
