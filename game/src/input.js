// Keyboard and mouse input.
// Keys: ArrowUp/ArrowDown or W/S switch lanes, Space jumps,
// ArrowDown also ducks when already on the bottom lane is NOT used;
// instead S/ArrowDown ducks only with Shift held is confusing, so:
//   Up/W = lane up, Down/S = lane down, Space = jump, X or C = duck.
// Mouse: click a lane to move there, click the turkey to jump,
// on-screen buttons on the title and end screens are clickable.

export function createInput(canvas, view) {
  const pressed = new Set();
  const queue = [];
  let mouse = { x: -1, y: -1, clicked: false, clickX: 0, clickY: 0 };

  function push(action) {
    queue.push(action);
  }

  window.addEventListener("keydown", (event) => {
    const key = event.key;
    if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", " "].includes(key)) {
      event.preventDefault();
    }
    if (event.repeat) return;
    pressed.add(key.toLowerCase());
    if (key === "ArrowUp" || key === "w" || key === "W") push("lane-up");
    else if (key === "ArrowDown" || key === "s" || key === "S") push("lane-down");
    else if (key === " ") push("jump");
    else if (key === "x" || key === "X" || key === "c" || key === "C") push("duck");
    else if (key === "Enter") push("confirm");
    else if (key === "m" || key === "M") push("mute");
    else if (key === "p" || key === "P" || key === "Escape") push("pause");
  });

  window.addEventListener("keyup", (event) => {
    pressed.delete(event.key.toLowerCase());
  });

  function toCanvas(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * view.width,
      y: ((event.clientY - rect.top) / rect.height) * view.height,
    };
  }

  canvas.addEventListener("mousemove", (event) => {
    const p = toCanvas(event);
    mouse.x = p.x;
    mouse.y = p.y;
  });

  canvas.addEventListener("mousedown", (event) => {
    const p = toCanvas(event);
    mouse.clicked = true;
    mouse.clickX = p.x;
    mouse.clickY = p.y;
    push("click");
  });

  return {
    drain() {
      const out = queue.slice();
      queue.length = 0;
      return out;
    },
    isDown(key) {
      return pressed.has(key.toLowerCase());
    },
    mouse,
    consumeClick() {
      if (!mouse.clicked) return null;
      mouse.clicked = false;
      return { x: mouse.clickX, y: mouse.clickY };
    },
  };
}

export function pointInRect(x, y, rect) {
  return x >= rect.x && x <= rect.x + rect.w && y >= rect.y && y <= rect.y + rect.h;
}
