// World simulation: the turkey, Farmer Bram, obstacles and corn.
// Pure state updates with no drawing, so the main loop can step the
// world at a fixed rate and the screenshot states can freeze it.

import { LANES, RUN, FARMER, OBSTACLES, TURKEY, VIEW } from "./config.js";
import { makeRng, range, intRange, pick } from "./random.js";

export function createWorld(seed) {
  return {
    seed,
    rng: makeRng(seed),
    time: 0,
    distance: 0, // metres travelled
    score: 0,
    lives: RUN.startLives,
    speed: RUN.startSpeed,
    scroll: 0, // total pixels scrolled, drives the background
    turkey: {
      lane: 1,
      lanePos: 1, // eased lane position for smooth switching
      jumpY: 0,
      jumpV: 0,
      duckTimer: 0,
      stumbleTimer: 0,
      invincibleTimer: 0,
      runPhase: 0,
    },
    farmerGap: FARMER.startGap,
    obstacles: [], // {kind: 'oven'|'knife', lane, x, spin, counted}
    corn: [], // {lane, x, taken}
    nextSpawnAt: OBSTACLES.firstSpawnMetres,
    events: [], // drained by the main loop for sounds and flashes
    finished: false,
    outcome: null, // 'escaped' | 'caught' | 'stuffed'
  };
}

function spawnObstacle(world) {
  const rng = world.rng;
  const kind = pick(rng, ["oven", "oven", "knife"]);
  const lane = intRange(rng, 0, LANES.count - 1);
  const x = VIEW.width + 120;
  world.obstacles.push({ kind, lane, x, spin: 0, counted: false, hit: false });
  // sometimes a second obstacle in a different lane, never all three
  if (rng() < 0.38) {
    let other = intRange(rng, 0, LANES.count - 1);
    if (other === lane) other = (other + 1) % LANES.count;
    world.obstacles.push({
      kind: pick(rng, ["oven", "knife"]),
      lane: other,
      x: x + intRange(rng, 0, 30),
      spin: 0,
      counted: false,
      hit: false,
    });
  }
  // corn often trails an obstacle as a reward for a clean dodge
  if (rng() < 0.55) {
    world.corn.push({
      lane: intRange(rng, 0, LANES.count - 1),
      x: x + intRange(rng, 150, 260),
      taken: false,
    });
  }
  world.nextSpawnAt =
    world.distance + range(rng, OBSTACLES.minGapMetres, OBSTACLES.maxGapMetres);
}

export function turkeyBox(world) {
  const t = world.turkey;
  const groundY = laneY(t.lanePos);
  const ducking = t.duckTimer > 0;
  const h = ducking ? TURKEY.height * 0.62 : TURKEY.height;
  // a forgiving box: a few pixels shaved off every side so a lane
  // switch that visually clears an obstacle also clears it here
  return {
    x: LANES.turkeyX - TURKEY.width / 2 + 10,
    y: groundY - t.jumpY - h + 6,
    w: TURKEY.width - 20,
    h: h - 10,
  };
}

export function laneY(lanePos) {
  const lo = Math.floor(lanePos);
  const hi = Math.min(lo + 1, LANES.count - 1);
  const frac = lanePos - lo;
  return LANES.groundY[lo] * (1 - frac) + LANES.groundY[hi] * frac;
}

function obstacleBox(ob) {
  const groundY = LANES.groundY[ob.lane];
  if (ob.kind === "oven") {
    return {
      x: ob.x,
      y: groundY - OBSTACLES.ovenHeight,
      w: OBSTACLES.ovenWidth,
      h: OBSTACLES.ovenHeight,
    };
  }
  // knives fly at head height: duck or change lane to survive
  return {
    x: ob.x - OBSTACLES.knifeWidth / 2,
    y: groundY - 78,
    w: OBSTACLES.knifeWidth,
    h: OBSTACLES.knifeHeight,
  };
}

function boxesOverlap(a, b) {
  return (
    a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y
  );
}

export function stepWorld(world, dt, actions) {
  if (world.finished) return;
  const t = world.turkey;
  world.time += dt;

  // --- input actions ---
  for (const action of actions) {
    if (action === "lane-up" && t.lane > 0) {
      t.lane -= 1;
      world.events.push("lane");
    } else if (action === "lane-down" && t.lane < LANES.count - 1) {
      t.lane += 1;
      world.events.push("lane");
    } else if (action === "jump" && t.jumpY <= 0) {
      t.jumpV = TURKEY.jumpVelocity;
      t.duckTimer = 0;
      world.events.push("jump");
    } else if (action === "duck" && t.jumpY <= 0) {
      t.duckTimer = TURKEY.duckTime;
      world.events.push("duck");
    }
  }

  // --- turkey physics ---
  const laneDelta = t.lane - t.lanePos;
  const maxMove = TURKEY.laneSwitchSpeed * dt;
  t.lanePos += Math.max(-maxMove, Math.min(maxMove, laneDelta));
  if (t.jumpY > 0 || t.jumpV > 0) {
    t.jumpY += t.jumpV * dt;
    t.jumpV -= TURKEY.gravity * dt;
    if (t.jumpY <= 0) {
      t.jumpY = 0;
      t.jumpV = 0;
    }
  }
  t.duckTimer = Math.max(0, t.duckTimer - dt);
  t.stumbleTimer = Math.max(0, t.stumbleTimer - dt);
  t.invincibleTimer = Math.max(0, t.invincibleTimer - dt);
  t.runPhase += dt * (world.speed / 210);

  // --- forward motion ---
  world.speed = Math.min(
    RUN.maxSpeed,
    RUN.startSpeed + world.distance * RUN.speedGainPerMetre
  );
  const movePx = world.speed * dt;
  world.scroll += movePx;
  const metres = movePx / RUN.pixelsPerMetre;
  world.distance += metres;
  world.score += metres * RUN.metreScore;

  // --- Farmer Bram gains slowly; stumbles help him, corn helps you ---
  world.farmerGap -= FARMER.catchUpPerSecond * dt;
  if (t.stumbleTimer > 0) world.farmerGap -= 26 * dt;
  world.farmerGap = Math.min(FARMER.maxGap, world.farmerGap);
  if (world.farmerGap <= FARMER.minGap) {
    world.finished = true;
    world.outcome = "caught";
    world.events.push("caught");
    return;
  }

  // --- spawning ---
  if (world.distance >= world.nextSpawnAt && world.distance < RUN.goalDistance - 30) {
    spawnObstacle(world);
  }

  // --- obstacles ---
  const tBox = turkeyBox(world);
  for (const ob of world.obstacles) {
    ob.x -= movePx;
    if (ob.kind === "knife") {
      ob.x -= OBSTACLES.knifeSpeedBonus * dt;
      ob.spin += dt * 14;
    }
    if (!ob.counted && ob.x + 60 < LANES.turkeyX) {
      ob.counted = true;
      world.score += RUN.nearMissScore;
    }
    if (!ob.hit && t.invincibleTimer <= 0 && boxesOverlap(tBox, obstacleBox(ob))) {
      ob.hit = true;
      world.lives -= 1;
      t.stumbleTimer = TURKEY.stumbleTime;
      t.invincibleTimer = TURKEY.invincibleTime;
      world.farmerGap -= FARMER.stumblePush;
      world.events.push(ob.kind === "oven" ? "hit-oven" : "hit-knife");
      if (world.lives <= 0) {
        world.finished = true;
        world.outcome = "stuffed";
        world.events.push("stuffed");
        return;
      }
    }
  }
  world.obstacles = world.obstacles.filter((ob) => ob.x > -220);

  // --- corn ---
  for (const c of world.corn) {
    c.x -= movePx;
    if (c.taken) continue;
    const groundY = LANES.groundY[c.lane];
    const cBox = {
      x: c.x - OBSTACLES.cornWidth / 2,
      y: groundY - 64,
      w: OBSTACLES.cornWidth,
      h: OBSTACLES.cornHeight,
    };
    if (boxesOverlap(tBox, cBox)) {
      c.taken = true;
      world.score += RUN.cornScore;
      world.farmerGap = Math.min(FARMER.maxGap, world.farmerGap + FARMER.cornPushBack);
      world.events.push("corn");
    }
  }
  world.corn = world.corn.filter((c) => c.x > -80 && !c.taken);

  // --- the Freedom Forest gate ---
  if (world.distance >= RUN.goalDistance) {
    world.finished = true;
    world.outcome = "escaped";
    world.events.push("escaped");
  }
}

export function gateX(world) {
  const remainingPx = (RUN.goalDistance - world.distance) * RUN.pixelsPerMetre;
  return LANES.turkeyX + remainingPx;
}

export function drainEvents(world) {
  const out = world.events.slice();
  world.events.length = 0;
  return out;
}
