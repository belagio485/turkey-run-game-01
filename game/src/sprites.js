// All artwork is drawn with canvas vector shapes at run time.
// No image files: the turkey, Farmer Bram, the oven, the carving
// knife and the corn are original drawings made of arcs and paths.

function ellipse(ctx, x, y, rx, ry, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

function roundRect(ctx, x, y, w, h, r, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.roundRect(x, y, w, h, r);
  ctx.fill();
}

export function drawTurkey(ctx, x, y, opts) {
  const { runPhase, ducking, jumping, stumbling, facing } = opts;
  ctx.save();
  ctx.translate(x, y);
  if (facing < 0) ctx.scale(-1, 1);
  if (stumbling) ctx.rotate(-0.18);
  const squash = ducking ? 0.72 : 1;
  ctx.scale(1, squash);

  // tail feathers, fanned behind the body
  const featherColors = ["#6d3b12", "#8a4b16", "#a85e1e", "#8a4b16", "#6d3b12"];
  for (let i = 0; i < 5; i++) {
    const angle = -2.35 + i * 0.34;
    const fx = Math.cos(angle) * 30 - 14;
    const fy = Math.sin(angle) * 30 - 22;
    ctx.save();
    ctx.translate(fx, fy);
    ctx.rotate(angle + Math.PI / 2);
    ellipse(ctx, 0, -12, 7, 18, featherColors[i]);
    ellipse(ctx, 0, -22, 4, 8, "#f3cf96");
    ctx.restore();
  }

  // legs with a running cycle
  ctx.strokeStyle = "#e08a1e";
  ctx.lineWidth = 4;
  ctx.lineCap = "round";
  const legSwing = jumping ? 4 : Math.sin(runPhase * 14) * 9;
  ctx.beginPath();
  ctx.moveTo(-4, -6);
  ctx.lineTo(-4 + legSwing, 4);
  ctx.moveTo(8, -6);
  ctx.lineTo(8 - legSwing, 4);
  ctx.stroke();

  // body
  ellipse(ctx, 0, -26, 34, 24, "#9c5a24");
  ellipse(ctx, 6, -20, 24, 16, "#b56f2e");

  // wing, flapping while running
  const wingLift = jumping ? -8 : Math.sin(runPhase * 14) * 4;
  ctx.save();
  ctx.translate(-2, -30);
  ctx.rotate(0.5 + wingLift * 0.03);
  ellipse(ctx, 0, 8, 10, 18, "#7a4416");
  ctx.restore();

  // neck and head
  ctx.strokeStyle = "#c0392b";
  ctx.lineWidth = 9;
  ctx.beginPath();
  ctx.moveTo(24, -38);
  ctx.quadraticCurveTo(34, -52, 36, -62);
  ctx.stroke();
  ellipse(ctx, 38, -64, 11, 10, "#d64541");
  // beak
  ctx.fillStyle = "#f5b041";
  ctx.beginPath();
  ctx.moveTo(46, -66);
  ctx.lineTo(58, -61);
  ctx.lineTo(46, -58);
  ctx.closePath();
  ctx.fill();
  // wattle
  ellipse(ctx, 40, -52, 5, 9, "#e74c3c");
  // eye, wide with panic
  ellipse(ctx, 40, -66, 4.5, 4.5, "#ffffff");
  ellipse(ctx, 41.5, -66, 2.2, 2.2, "#1a1a1a");
  ctx.restore();
}

export function drawFarmer(ctx, x, y, opts) {
  const { runPhase, reaching } = opts;
  ctx.save();
  ctx.translate(x, y);

  // legs
  ctx.strokeStyle = "#2e4a7a";
  ctx.lineWidth = 9;
  ctx.lineCap = "round";
  const swing = Math.sin(runPhase * 11) * 12;
  ctx.beginPath();
  ctx.moveTo(-4, -34);
  ctx.lineTo(-4 + swing, -2);
  ctx.moveTo(8, -34);
  ctx.lineTo(8 - swing, -2);
  ctx.stroke();

  // boots
  ctx.fillStyle = "#4a2c0a";
  ctx.fillRect(-10 + swing, -6, 14, 6);
  ctx.fillRect(2 - swing, -6, 14, 6);

  // overalls and shirt
  roundRect(ctx, -16, -78, 34, 46, 6, "#2e4a7a");
  roundRect(ctx, -16, -96, 34, 26, 6, "#b03a2e");
  ctx.fillStyle = "#f3cf96";
  ctx.fillRect(-4, -78, 10, 20);

  // arms: one reaches for the turkey, the other pumps
  ctx.strokeStyle = "#b03a2e";
  ctx.lineWidth = 8;
  ctx.beginPath();
  if (reaching) {
    ctx.moveTo(14, -84);
    ctx.lineTo(44, -70);
  } else {
    ctx.moveTo(14, -84);
    ctx.lineTo(28, -60 + Math.sin(runPhase * 11) * 6);
  }
  ctx.stroke();
  ctx.strokeStyle = "#e8b08a";
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(-14, -84);
  ctx.lineTo(-26, -62 - Math.sin(runPhase * 11) * 6);
  ctx.stroke();

  // head
  ellipse(ctx, 1, -108, 13, 14, "#e8b08a");
  // straw hat
  ctx.fillStyle = "#e8c85a";
  ctx.fillRect(-22, -118, 46, 6);
  roundRect(ctx, -12, -134, 26, 18, 5, "#e8c85a");
  ctx.fillStyle = "#b03a2e";
  ctx.fillRect(-12, -120, 26, 5);
  // determined face
  ellipse(ctx, 6, -109, 2.2, 2.6, "#1a1a1a");
  ctx.strokeStyle = "#7a4416";
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(1, -114);
  ctx.lineTo(10, -112);
  ctx.stroke();
  // moustache
  ctx.strokeStyle = "#5d3a1a";
  ctx.lineWidth = 3.4;
  ctx.beginPath();
  ctx.moveTo(-2, -99);
  ctx.quadraticCurveTo(4, -96, 10, -99);
  ctx.stroke();
  ctx.restore();
}

export function drawOven(ctx, x, y, w, h, heatPhase) {
  ctx.save();
  ctx.translate(x, y);
  // body
  roundRect(ctx, 0, -h, w, h, 8, "#5d6d7e");
  roundRect(ctx, 4, -h + 4, w - 8, h - 8, 6, "#85929e");
  // door window with fire glow
  const flicker = 0.75 + Math.sin(heatPhase * 9) * 0.25;
  roundRect(ctx, 12, -h + 34, w - 24, h - 58, 6, "#2b1608");
  ctx.fillStyle = `rgba(255, ${Math.floor(120 + flicker * 60)}, 30, ${0.55 + flicker * 0.3})`;
  ctx.beginPath();
  ctx.roundRect(16, -h + 38, w - 32, h - 66, 5);
  ctx.fill();
  // knobs
  for (let i = 0; i < 3; i++) {
    ellipse(ctx, 20 + i * 22, -h + 20, 6, 6, "#2b2b2b");
    ellipse(ctx, 20 + i * 22, -h + 20, 2.4, 2.4, "#d5d8dc");
  }
  // handle
  ctx.strokeStyle = "#2b2b2b";
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(10, -h + 30);
  ctx.lineTo(w - 10, -h + 30);
  ctx.stroke();
  // heat shimmer lines
  ctx.strokeStyle = "rgba(255, 220, 160, 0.7)";
  ctx.lineWidth = 2;
  for (let i = 0; i < 3; i++) {
    const sx = 18 + i * 24;
    const lift = (heatPhase * 26 + i * 9) % 22;
    ctx.beginPath();
    ctx.moveTo(sx, -h - 4 - lift);
    ctx.quadraticCurveTo(sx + 4, -h - 10 - lift, sx, -h - 16 - lift);
    ctx.stroke();
  }
  ctx.restore();
}

export function drawKnife(ctx, x, y, spin) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(spin);
  // blade
  ctx.fillStyle = "#d6dbdf";
  ctx.beginPath();
  ctx.moveTo(-26, 0);
  ctx.lineTo(14, -6);
  ctx.quadraticCurveTo(28, -2, 28, 3);
  ctx.lineTo(-26, 6);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = "#aeb6bf";
  ctx.fillRect(-26, 2, 52, 3);
  // handle
  roundRect(ctx, -44, -4, 20, 9, 4, "#6d3b12");
  ellipse(ctx, -36, 0.5, 2, 2, "#d5d8dc");
  ctx.restore();
}

export function drawCorn(ctx, x, y, bobPhase) {
  ctx.save();
  ctx.translate(x, y + Math.sin(bobPhase * 4) * 3);
  // husk
  ctx.fillStyle = "#43a047";
  ctx.beginPath();
  ctx.moveTo(0, 16);
  ctx.quadraticCurveTo(-16, 2, -12, -14);
  ctx.quadraticCurveTo(-4, -6, 0, 2);
  ctx.quadraticCurveTo(4, -6, 12, -14);
  ctx.quadraticCurveTo(16, 2, 0, 16);
  ctx.fill();
  // cob
  roundRect(ctx, -8, -20, 16, 30, 7, "#ffd54f");
  ctx.fillStyle = "#f9a825";
  for (let r = 0; r < 4; r++) {
    for (let c = 0; c < 3; c++) {
      ellipse(ctx, -4 + c * 4, -14 + r * 7, 1.6, 2.4, "#f9a825");
    }
  }
  ctx.restore();
}

export function drawHeart(ctx, x, y, filled) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = filled ? "#e74c3c" : "rgba(120, 70, 40, 0.35)";
  ctx.beginPath();
  ctx.moveTo(0, 8);
  ctx.bezierCurveTo(-13, -3, -8, -13, 0, -6);
  ctx.bezierCurveTo(8, -13, 13, -3, 0, 8);
  ctx.fill();
  ctx.restore();
}

export function drawTree(ctx, x, y, scale) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.fillStyle = "#5d3a1a";
  ctx.fillRect(-5, -34, 10, 34);
  ellipse(ctx, 0, -52, 26, 24, "#2e7d32");
  ellipse(ctx, -18, -40, 17, 15, "#388e3c");
  ellipse(ctx, 18, -40, 17, 15, "#388e3c");
  ellipse(ctx, -8, -58, 5, 5, "#e67e22");
  ellipse(ctx, 10, -46, 5, 5, "#e67e22");
  ctx.restore();
}
