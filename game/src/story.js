// story.js — hotspot definitions, dialogue lines and the 8-step puzzle chain.
const HOTSPOTS = [
  { id: 'mailbox', label: 'Brass Mailbox', x: 438, y: 282, w: 58, h: 92, walkX: 467, chipY: 258 },
  { id: 'bell', label: 'Rope Bell', x: 618, y: 168, w: 52, h: 96, walkX: 644, chipY: 140 },
  { id: 'lamp', label: 'Oil Lamp', x: 520, y: 176, w: 48, h: 78, walkX: 544, chipY: 148 },
  { id: 'parcel', label: 'Parcel Shelf', x: 318, y: 214, w: 92, h: 84, walkX: 364, chipY: 188 },
  { id: 'frog', label: 'Old Frog', x: 700, y: 272, w: 104, h: 104, walkX: 688, chipY: 246 },
  { id: 'boat', label: 'Rowboat', x: 792, y: 352, w: 140, h: 72, walkX: 788, chipY: 326 },
];

function hotspotById(id) {
  return HOTSPOTS.find((spot) => spot.id === id);
}

function openMailbox(state) {
  if (state.flags.mailboxLooted) {
    say(state, 'WREN', 'Empty now, except for a moth asleep on the brass flap. It earned the rest.');
    return;
  }
  state.flags.mailboxLooted = true;
  giveItem(state, 'stamp');
  giveItem(state, 'sealed');
  awardScore(state, 100);
  say(state, 'WREN', 'A stamp, and a sealed letter with no name on it. Steam from the oil lamp could lift this flap.');
}

function steamLetterOpen(state) {
  state.flags.letterOpened = true;
  replaceItem(state, 'sealed', 'open');
  awardScore(state, 150);
  say(state, 'WREN', 'The address blooms in the steam: “For Old Frog, who waited forty years.” That is letter one.');
}

function giveLetterToFrog(state) {
  state.flags.frogHelped = true;
  state.letters = Math.max(state.letters, 1);
  removeItem(state, 'open');
  giveItem(state, 'key');
  awardScore(state, 250);
  say(state, 'OLD FROG', 'Forty years I waited, Wren. I will remember this. Take my brass key — the parcel shelf is yours.');
}

function openParcelShelf(state) {
  state.flags.parcelOpen = true;
  giveItem(state, 'moonseed');
  giveItem(state, 'second');
  awardScore(state, 200);
  say(state, 'WREN', 'Inside: a glowing moonseed and a second letter. The seed wants soil — the pot in the rowboat.');
}

function plantMoonseed(state) {
  state.flags.moonPlanted = true;
  state.letters = Math.max(state.letters, 2);
  removeItem(state, 'moonseed');
  awardScore(state, 250);
  say(state, 'WREN', 'The moonseed opens into a lit flower. Letter two was for the flower all along. Two of three.');
}

function ringRopeBell(state) {
  if (state.flags.bellRung) {
    say(state, 'WREN', 'The fireflies are already holding their lanterns over the dock. No need to wake the swamp twice.');
    return;
  }
  state.flags.bellRung = true;
  awardScore(state, 150);
  say(state, 'WREN', 'The bell calls every firefly home. Now the dock is lit bright enough to row by.');
}

function deliverFinalLetter(state) {
  state.flags.won = true;
  state.letters = 3;
  removeItem(state, 'second');
  awardScore(state, 400);
  say(state, 'OLD FROG', 'Three letters before dawn, Wren. The moths will sing about this route. Final score ' + state.score + '.');
}

function talkToFrog(state) {
  if (hasItem(state, 'open')) {
    giveLetterToFrog(state);
    return;
  }
  const choices = [
    { id: 'letters', label: 'Ask about the letters' },
    { id: 'dawn', label: 'Ask about dawn' },
    { id: 'bye', label: 'Goodbye, postmaster' },
  ];
  if (state.flags.frogHelped) {
    say(state, 'OLD FROG', 'You brought my letter, Wren — I remember. The shelf, the seed, then ring for the fireflies.', choices);
  } else {
    say(state, 'OLD FROG', 'Evening, Wren. One of tonight’s letters has my name on it, though the envelope hides it.', choices);
  }
}

function chooseDialogue(state, choiceId) {
  if (choiceId === 'letters') {
    say(state, 'OLD FROG', state.flags.frogHelped
      ? 'Mine is read and safe. Yours now: plant the moonseed, ring the bell, row the last letter out.'
      : 'Mailbox, then steam the flap over the oil lamp. Read the name before you hand anything over.');
  } else if (choiceId === 'dawn') {
    say(state, 'OLD FROG', 'Dawn is when the swamp forgets the way home. Finish the route while the moths still glow.');
  } else {
    say(state, 'OLD FROG', 'Mind the dock boards, Wren. They remember every postman since 1893.');
  }
}

function useItemOnHotspot(state, itemId, hotspotId) {
  if (itemId === 'sealed' && hotspotId === 'lamp') { steamLetterOpen(state); return true; }
  if (itemId === 'open' && hotspotId === 'frog') { giveLetterToFrog(state); return true; }
  if (itemId === 'key' && hotspotId === 'parcel' && !state.flags.parcelOpen) { openParcelShelf(state); return true; }
  if (itemId === 'moonseed' && hotspotId === 'boat' && !state.flags.moonPlanted) { plantMoonseed(state); return true; }
  if (itemId === 'second' && hotspotId === 'boat') return tryFinalDelivery(state);
  const hints = {
    stamp: 'The stamp is for a letter that has somewhere to go. Tonight, the letters already know their way.',
    sealed: 'A sealed letter opens with steam, not force. The oil lamp is breathing warm air right there.',
    open: 'This letter is addressed to Old Frog himself. Hand it to the postmaster on the dock.',
    key: 'The brass key is stamped with a parcel mark. It belongs to the parcel shelf lock.',
    moonseed: 'The moonseed pulses like a tiny heart. It needs the soil pot waiting in the rowboat.',
    second: 'The second letter rides the rowboat — but only once the flower blooms and the fireflies light the way.',
  };
  say(state, 'WREN', hints[itemId] || 'That does not belong there tonight.');
  return false;
}

function tryFinalDelivery(state) {
  if (!state.flags.moonPlanted) {
    say(state, 'WREN', 'Not yet. The moonseed must bloom first — letter two comes before the last crossing.');
    return false;
  }
  if (!state.flags.bellRung) {
    say(state, 'WREN', 'Too dark to row. Ring the rope bell and the fireflies will light the dock.');
    return false;
  }
  deliverFinalLetter(state);
  return true;
}

function interactWithHotspot(state, hotspotId) {
  state.moves += 1;
  if (state.flags.won) {
    say(state, 'OLD FROG', 'Route complete, Wren. Press R, or the Play Again button, for another night shift.');
    return;
  }
  if (state.selectedItem) {
    const itemId = state.selectedItem;
    const used = useItemOnHotspot(state, itemId, hotspotId);
    if (used) state.selectedItem = null;
    return;
  }
  if (hotspotId === 'mailbox') openMailbox(state);
  else if (hotspotId === 'lamp') {
    if (hasItem(state, 'sealed')) steamLetterOpen(state);
    else say(state, 'WREN', 'The oil lamp steams gently. Perfect for lifting a stubborn envelope flap.');
  } else if (hotspotId === 'frog') talkToFrog(state);
  else if (hotspotId === 'parcel') {
    if (state.flags.parcelOpen) say(state, 'WREN', 'The shelf is open and empty, smelling of cedar and moonlight.');
    else if (hasItem(state, 'key')) openParcelShelf(state);
    else say(state, 'WREN', 'Locked. A brass keyhole, parcel-shaped. Old Frog keeps every key in this swamp.');
  } else if (hotspotId === 'bell') ringRopeBell(state);
  else if (hotspotId === 'boat') {
    if (hasItem(state, 'moonseed') && !state.flags.moonPlanted) plantMoonseed(state);
    else if (hasItem(state, 'second')) tryFinalDelivery(state);
    else say(state, 'WREN', 'The rowboat waits, pot of soil in the bow. It is ready when the letters are.');
  }
}
