// main.js — input, walk animation, render loop and deterministic screenshot states.
const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

let state = createGameState();
let pendingHotspotId = null;
let lastFrameMs = performance.now();
let dawnWarned = false;

function applyShotState(shotName) {
  if (!shotName) return;
  state.frozenClock = true;
  const helpedFlags = () => {
    state.flags.mailboxLooted = true;
    state.flags.letterOpened = true;
    state.flags.frogHelped = true;
    state.letters = 1;
    state.score = 500;
    giveItem(state, 'stamp');
    giveItem(state, 'key');
  };
  if (shotName === 'cover') {
    helpedFlags();
    state.moves = 5;
    state.dawnSeconds = 252;
    state.wren.x = 670;
    state.wren.targetX = 670;
    state.wren.facing = 1;
    say(state, 'OLD FROG', 'You brought my letter, Wren — I remember, and I always will. My brass key opens the parcel shelf; two letters still ride before dawn.');
  } else if (shotName === 'dialogue') {
    helpedFlags();
    state.moves = 6;
    state.dawnSeconds = 246;
    state.wren.x = 670;
    state.wren.targetX = 670;
    state.wren.facing = 1;
    talkToFrog(state);
  } else if (shotName === 'parcel') {
    helpedFlags();
    state.flags.parcelOpen = true;
    state.score = 700;
    state.moves = 8;
    state.dawnSeconds = 218;
    giveItem(state, 'moonseed');
    giveItem(state, 'second');
    state.selectedItem = 'moonseed';
    state.wren.x = 364;
    state.wren.targetX = 364;
    state.wren.facing = 1;
    say(state, 'WREN', 'The shelf is open: a glowing moonseed and the second letter. Plant the seed in the rowboat pot.');
  } else if (shotName === 'dawn') {
    helpedFlags();
    state.flags.parcelOpen = true;
    state.flags.moonPlanted = true;
    state.flags.bellRung = true;
    state.flags.won = true;
    state.letters = 3;
    state.score = 1500;
    state.moves = 11;
    state.dawnSeconds = 47;
    state.wren.x = 856;
    state.wren.targetX = 856;
    state.wren.facing = -1;
    say(state, 'OLD FROG', 'Three letters before dawn, Wren. The moths will sing about this route.');
  }
}

const shotName = new URLSearchParams(window.location.search).get('shot');
applyShotState(shotName);

function restartGame() {
  state = createGameState();
  pendingHotspotId = null;
  dawnWarned = false;
}

function pointInRect(x, y, rect) {
  return x >= rect.x && x <= rect.x + rect.w && y >= rect.y && y <= rect.y + rect.h;
}

function canvasPoint(event) {
  const bounds = canvas.getBoundingClientRect();
  return {
    x: (event.clientX - bounds.left) * (canvas.width / bounds.width),
    y: (event.clientY - bounds.top) * (canvas.height / bounds.height),
  };
}

function walkToHotspot(hotspotId) {
  const spot = hotspotById(hotspotId);
  if (!spot) return;
  state.wren.targetX = spot.walkX;
  state.wren.facing = spot.walkX >= state.wren.x ? 1 : -1;
  if (Math.abs(spot.walkX - state.wren.x) < 6) {
    interactWithHotspot(state, hotspotId);
    pendingHotspotId = null;
  } else {
    pendingHotspotId = hotspotId;
  }
}

canvas.addEventListener('mousemove', (event) => {
  const point = canvasPoint(event);
  const hovered = HOTSPOTS.find((spot) => pointInRect(point.x, point.y, spot));
  state.hoverHotspot = hovered ? hovered.id : null;
  const overInventory = state.inventory.some((itemId, i) => pointInRect(point.x, point.y, inventorySlotRect(i)));
  const overChoice = dialogueLayout(state).choiceRects.some((rect) => pointInRect(point.x, point.y, rect));
  const overPlayAgain = state.flags.won && pointInRect(point.x, point.y, PLAY_AGAIN_RECT);
  canvas.style.cursor = hovered || overInventory || overChoice || overPlayAgain ? 'pointer' : 'default';
});

canvas.addEventListener('click', (event) => {
  const point = canvasPoint(event);
  if (state.flags.won && pointInRect(point.x, point.y, PLAY_AGAIN_RECT)) {
    restartGame();
    return;
  }
  const choice = dialogueLayout(state).choiceRects.find((rect) => pointInRect(point.x, point.y, rect));
  if (choice) {
    chooseDialogue(state, choice.id);
    return;
  }
  for (let i = 0; i < state.inventory.length; i++) {
    if (pointInRect(point.x, point.y, inventorySlotRect(i))) {
      const itemId = state.inventory[i];
      state.selectedItem = state.selectedItem === itemId ? null : itemId;
      return;
    }
  }
  const spot = HOTSPOTS.find((candidate) => pointInRect(point.x, point.y, candidate));
  if (spot) walkToHotspot(spot.id);
});

window.addEventListener('keydown', (event) => {
  if (event.key === 'r' || event.key === 'R') {
    restartGame();
    return;
  }
  const index = Number(event.key) - 1;
  if (index >= 0 && index < HOTSPOTS.length) walkToHotspot(HOTSPOTS[index].id);
});

function updateWalk(dtSeconds) {
  const wren = state.wren;
  const distance = wren.targetX - wren.x;
  if (Math.abs(distance) < 3) {
    wren.walking = false;
    if (pendingHotspotId) {
      const hotspotId = pendingHotspotId;
      pendingHotspotId = null;
      interactWithHotspot(state, hotspotId);
    }
    return;
  }
  wren.walking = true;
  wren.facing = distance > 0 ? 1 : -1;
  const step = Math.sign(distance) * Math.min(Math.abs(distance), 270 * dtSeconds);
  wren.x += step;
  wren.stepPhase += dtSeconds * 11;
}

function updateDawnClock(dtSeconds) {
  if (state.frozenClock || state.flags.won) return;
  state.dawnSeconds = Math.max(0, state.dawnSeconds - dtSeconds);
  if (state.dawnSeconds === 0 && !dawnWarned) {
    dawnWarned = true;
    say(state, 'OLD FROG', 'Dawn is here, Wren, but the moths will wait. Finish the route — no letter left behind.');
  }
}

function frame(nowMs) {
  const dtSeconds = Math.min(0.05, (nowMs - lastFrameMs) / 1000);
  lastFrameMs = nowMs;
  updateWalk(dtSeconds);
  updateDawnClock(dtSeconds);
  renderScene(ctx, state, state.frozenClock ? 1200 : nowMs);
  requestAnimationFrame(frame);
}

requestAnimationFrame(frame);
