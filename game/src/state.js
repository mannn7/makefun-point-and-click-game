// state.js — game state, inventory helpers and puzzle flags for Mothlight Post Office.

const ITEM_NAMES = {
  stamp: 'Stamp',
  sealed: 'Sealed Letter',
  open: 'Open Letter',
  key: 'Brass Key',
  moonseed: 'Moonseed',
  second: 'Second Letter',
};

function createGameState() {
  return {
    letters: 0,
    score: 0,
    moves: 0,
    dawnSeconds: 300,
    inventory: [],
    selectedItem: null,
    flags: {
      mailboxLooted: false,
      letterOpened: false,
      frogHelped: false,
      parcelOpen: false,
      moonPlanted: false,
      bellRung: false,
      won: false,
    },
    dialogue: {
      speaker: 'WREN',
      text: 'Three letters before dawn. The mailbox first — Old Frog is waiting on the dock.',
      choices: null,
    },
    wren: { x: 500, y: 382, targetX: 500, facing: 1, walking: false, stepPhase: 0 },
    hoverHotspot: null,
    frozenClock: false,
  };
}

function hasItem(state, itemId) {
  return state.inventory.includes(itemId);
}

function giveItem(state, itemId) {
  if (!hasItem(state, itemId)) state.inventory.push(itemId);
}

function removeItem(state, itemId) {
  state.inventory = state.inventory.filter((id) => id !== itemId);
  if (state.selectedItem === itemId) state.selectedItem = null;
}

function replaceItem(state, fromId, toId) {
  const at = state.inventory.indexOf(fromId);
  if (at >= 0) state.inventory[at] = toId;
  else giveItem(state, toId);
  if (state.selectedItem === fromId) state.selectedItem = toId;
}

function say(state, speaker, text, choices = null) {
  state.dialogue = { speaker, text, choices };
}

function awardScore(state, points) {
  state.score += points;
}

function formatDawnClock(totalSeconds) {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const minutes = String(Math.floor(safe / 60)).padStart(2, '0');
  const seconds = String(safe % 60).padStart(2, '0');
  return minutes + ':' + seconds;
}
