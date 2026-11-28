// Gobble Run — shared tuning constants for the whole game.
// Everything the other modules need to agree on lives here so the
// playfield, the HUD and the screenshot states stay in sync.

export const VIEW = {
  width: 960,
  height: 540,
};

export const LANES = {
  count: 3,
  // y of the ground line for each lane, top lane first.
  groundY: [300, 386, 472],
  turkeyX: 300,
};

export const RUN = {
  goalDistance: 1200, // metres to the Freedom Forest gate
  startSpeed: 210, // pixels per second of world scroll
  maxSpeed: 430,
  speedGainPerMetre: 0.16,
  pixelsPerMetre: 14,
  startLives: 3,
  cornScore: 25,
  metreScore: 1,
  nearMissScore: 10,
};

export const FARMER = {
  startGap: 170, // pixels behind the turkey at the start
  minGap: 54, // closer than this and Bram grabs the turkey
  maxGap: 300,
  catchUpPerSecond: 4.0, // Bram slowly gains while you run clean
  stumblePush: 46, // how much gap a stumble costs you
  cornPushBack: 24, // corn gives the turkey a burst of speed
};

export const OBSTACLES = {
  firstSpawnMetres: 26,
  minGapMetres: 15,
  maxGapMetres: 30,
  knifeSpeedBonus: 120, // thrown knives fly toward the turkey
  ovenWidth: 76,
  ovenHeight: 80,
  knifeWidth: 54,
  knifeHeight: 22,
  cornWidth: 30,
  cornHeight: 40,
};

export const TURKEY = {
  width: 84,
  height: 74,
  jumpVelocity: 780,
  gravity: 1500,
  laneSwitchSpeed: 12, // lanes per second, eased
  duckTime: 0.42, // seconds a duck lasts
  stumbleTime: 0.55, // seconds of stumble after a hit
  invincibleTime: 1.1, // seconds of grace after a hit
};

export const COLORS = {
  skyTop: "#ffd98a",
  skyBottom: "#f7a94b",
  hillFar: "#d97b2f",
  hillNear: "#b85a1e",
  laneA: "#8a4b16",
  laneB: "#7a3f11",
  laneLine: "#f3cf96",
  ink: "#3a1c05",
  paper: "#fff3d6",
  accent: "#c62828",
  leaf: "#2e7d32",
};
