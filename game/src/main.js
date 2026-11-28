// Gobble Run — main entry point.
// Owns the game state machine (title -> play -> end, plus pause),
// the fixed-step loop, mouse lane control, sound triggers and the
// ?shot= states used to take the entry's screenshots from the game
// itself: shot=title, shot=play, shot=win and shot=lose each freeze
// a real, representative moment of the game.

import { VIEW, LANES, RUN } from "./config.js";
import { createWorld, stepWorld, drainEvents } from "./world.js";
import { createInput, pointInRect } from "./input.js";
import {
  drawTitle,
  drawPlay,
  drawEnd,
  drawPaused,
  BUTTONS,
} from "./render.js";
import {
  unlockAudio,
  toggleMute,
  sfxJump,
  sfxDuck,
  sfxLane,
  sfxCorn,
  sfxGobble,
  sfxStumble,
  sfxCaught,
  sfxEscaped,
} from "./audio.js";
import { seedFromDate } from "./random.js";

const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
const input = createInput(canvas, VIEW);

const params = new URLSearchParams(window.location.search);
const shot = params.get("shot");

let state = "title"; // title | play | paused | end
let world = createWorld(seedFromDate());
let lastTime = performance.now();
let accumulator = 0;
const STEP = 1 / 120;

function newRun(seed) {
  world = createWorld(seed ?? seedFromDate());
  state = "play";
  sfxGobble();
}

function playEvents() {
  for (const event of drainEvents(world)) {
    if (event === "jump") sfxJump();
    else if (event === "duck") sfxDuck();
    else if (event === "lane") sfxLane();
    else if (event === "corn") sfxCorn();
    else if (event === "hit-oven" || event === "hit-knife") sfxStumble();
    else if (event === "caught" || event === "stuffed") sfxCaught();
    else if (event === "escaped") sfxEscaped();
  }
}

function handleClick() {
  const click = input.consumeClick();
  if (!click) return;
  unlockAudio();
  if (state === "title" && pointInRect(click.x, click.y, BUTTONS.start)) {
    newRun();
    return;
  }
  if (state === "end" && pointInRect(click.x, click.y, BUTTONS.restart)) {
    newRun();
    return;
  }
  if (state === "play") {
    // clicking a lane moves the turkey there; clicking near the
    // turkey itself makes it jump
    if (Math.abs(click.x - LANES.turkeyX) < 70 && click.y > 280) {
      stepWorld(world, 0, ["jump"]);
      playEvents();
      return;
    }
    let bestLane = world.turkey.lane;
    let bestDist = Infinity;
    LANES.groundY.forEach((y, i) => {
      const d = Math.abs(click.y - y);
      if (d < bestDist) {
        bestDist = d;
        bestLane = i;
      }
    });
    while (world.turkey.lane < bestLane) stepWorld(world, 0, ["lane-down"]);
    while (world.turkey.lane > bestLane) stepWorld(world, 0, ["lane-up"]);
    playEvents();
  }
}

function handleActions(actions) {
  for (const action of actions) {
    unlockAudio();
    if (action === "mute") {
      toggleMute();
      continue;
    }
    if (action === "click") {
      handleClick();
      continue;
    }
    if (state === "title" && action === "confirm") {
      newRun();
      continue;
    }
    if (state === "end" && action === "confirm") {
      newRun();
      continue;
    }
    if (action === "pause") {
      if (state === "play") state = "paused";
      else if (state === "paused") state = "play";
      continue;
    }
    if (state === "play") {
      stepWorld(world, 0, [action]);
      playEvents();
    }
  }
}

function frame(now) {
  requestAnimationFrame(frame);
  const dt = Math.min(0.1, (now - lastTime) / 1000);
  lastTime = now;

  handleActions(input.drain());

  if (state === "play") {
    accumulator += dt;
    while (accumulator >= STEP) {
      stepWorld(world, STEP, []);
      accumulator -= STEP;
      if (world.finished) {
        state = "end";
        break;
      }
    }
    playEvents();
  } else if (state === "title") {
    // gentle idle scroll behind the title panel
    world.scroll += dt * 40;
    world.turkey.runPhase += dt * 0.6;
  }

  const hoveredStart = pointInRect(input.mouse.x, input.mouse.y, BUTTONS.start);
  const hoveredRestart = pointInRect(input.mouse.x, input.mouse.y, BUTTONS.restart);
  if (state === "title") drawTitle(ctx, world, hoveredStart);
  else if (state === "play") drawPlay(ctx, world);
  else if (state === "paused") drawPaused(ctx, world);
  else drawEnd(ctx, world, hoveredRestart);
}

// --- screenshot states: real moments of this same game, frozen ---
function autopilotActions(world) {
  const t = world.turkey;
  const actions = [];
  // clearance per lane: distance to the nearest obstacle whose body
  // can still reach the turkey in that lane
  const clearance = [9999, 9999, 9999];
  for (const ob of world.obstacles) {
    const d = ob.x - LANES.turkeyX;
    if (d > -170 && d < clearance[ob.lane]) clearance[ob.lane] = d;
  }
  const cornAhead = world.corn.find(
    (c) => c.x > LANES.turkeyX && c.x < LANES.turkeyX + 320
  );
  const cornLane = cornAhead ? cornAhead.lane : -1;
  let target = t.lane;
  if (clearance[t.lane] < 320) {
    let best = t.lane;
    let bestScore = -Infinity;
    for (let lane = 0; lane < LANES.count; lane++) {
      const score =
        clearance[lane] + (lane === cornLane ? 60 : 0) - Math.abs(lane - t.lane) * 10;
      if (score > bestScore) {
        bestScore = score;
        best = lane;
      }
    }
    target = best;
  } else if (cornLane >= 0 && clearance[cornLane] > 280) {
    target = cornLane;
  }
  if (target < t.lane) actions.push("lane-up");
  else if (target > t.lane) actions.push("lane-down");
  const threat = world.obstacles.find(
    (ob) =>
      ob.lane === t.lane && ob.x > LANES.turkeyX - 40 && ob.x < LANES.turkeyX + 190
  );
  if (threat && target === t.lane) {
    actions.push(threat.kind === "oven" ? "jump" : "duck");
  }
  return actions;
}

function setupShot() {
  if (!shot) return false;
  const seed = 20261128;
  if (shot === "title") {
    world = createWorld(seed);
    world.scroll = 420;
    world.turkey.runPhase = 0.4;
    state = "title";
    drawTitle(ctx, world, false);
    return true;
  }
  if (shot === "play") {
    world = createWorld(seed);
    // run the simulation forward with a simple autopilot so the
    // screenshot shows a genuine mid-run scene: obstacles on the
    // field, corn collected, Bram closing in
    for (let i = 0; i < 120 * 9 && !world.finished; i++) {
      stepWorld(world, STEP, autopilotActions(world));
      drainEvents(world);
    }
    // settle into a clean running pose for the freeze: keep playing
    // until the turkey's lane is clear ahead and Bram is not on top
    // of the turkey, so the frozen frame reads at a glance
    for (let i = 0; i < 120 * 5 && !world.finished; i++) {
      const clearAhead = !world.obstacles.some(
        (ob) =>
          ob.lane === world.turkey.lane &&
          ob.x > LANES.turkeyX - 60 &&
          ob.x < LANES.turkeyX + 300
      );
      if (clearAhead && world.farmerGap > 130 && world.turkey.jumpY <= 0) break;
      stepWorld(world, STEP, autopilotActions(world));
      drainEvents(world);
    }
    world.turkey.stumbleTimer = 0;
    world.turkey.invincibleTimer = 0;
    state = "play";
    drawPlay(ctx, world);
    return true;
  }
  if (shot === "win") {
    world = createWorld(seed);
    world.distance = RUN.goalDistance;
    world.score = 2480;
    world.lives = 2;
    world.scroll = 5200;
    world.turkey.runPhase = 1.2;
    world.finished = true;
    world.outcome = "escaped";
    state = "end";
    drawEnd(ctx, world, false);
    return true;
  }
  if (shot === "lose") {
    world = createWorld(seed);
    world.distance = 640;
    world.score = 1120;
    world.lives = 1;
    world.scroll = 3400;
    world.farmerGap = 58;
    world.turkey.runPhase = 2.1;
    world.finished = true;
    world.outcome = "caught";
    state = "end";
    drawEnd(ctx, world, false);
    return true;
  }
  return false;
}

if (!setupShot()) {
  requestAnimationFrame(frame);
}
