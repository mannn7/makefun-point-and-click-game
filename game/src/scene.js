// scene.js — procedural painting: night swamp, post office, Wren, Old Frog, HUD.
const VIEW = { width: 960, height: 600 };
const INVENTORY_Y = 528;
const PLAY_AGAIN_RECT = { x: 400, y: 168, w: 160, h: 42 };

function seeded(index, salt) {
  const value = Math.sin(index * 127.1 + salt * 311.7) * 43758.5453;
  return value - Math.floor(value);
}

function roundedRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function ellipse(ctx, x, y, rx, ry, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

function polygon(ctx, points, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i < points.length; i++) ctx.lineTo(points[i][0], points[i][1]);
  ctx.closePath();
  ctx.fill();
}

function glow(ctx, x, y, radius, color) {
  const gradient = ctx.createRadialGradient(x, y, 2, x, y, radius);
  gradient.addColorStop(0, color);
  gradient.addColorStop(1, 'rgba(255,190,80,0)');
  ctx.fillStyle = gradient;
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.fill();
}

function paintNightSwamp(ctx, state, timeMs) {
  const dawn = state.flags.won;
  const sky = ctx.createLinearGradient(0, 40, 0, 430);
  if (dawn) {
    sky.addColorStop(0, '#3a4a8a'); sky.addColorStop(0.55, '#c96f7d'); sky.addColorStop(1, '#ffb36b');
  } else {
    sky.addColorStop(0, '#101a4a'); sky.addColorStop(0.55, '#173a63'); sky.addColorStop(1, '#14586b');
  }
  ctx.fillStyle = sky;
  ctx.fillRect(0, 40, 960, 392);
  if (!dawn) {
    ctx.fillStyle = '#e8f2ff';
    for (let i = 0; i < 90; i++) {
      const sx = seeded(i, 1) * 960;
      const sy = 48 + seeded(i, 2) * 210;
      ctx.globalAlpha = 0.35 + seeded(i, 3) * 0.65;
      ctx.fillRect(sx, sy, seeded(i, 4) > 0.85 ? 3 : 2, 2);
    }
    ctx.globalAlpha = 1;
  }
  // Moon (or rising sun at dawn) with halo — the scene's focal light.
  glow(ctx, 828, 118, 118, dawn ? 'rgba(255,170,90,0.55)' : 'rgba(220,235,255,0.42)');
  ellipse(ctx, 828, 118, 46, 46, dawn ? '#ffd9a0' : '#f4ecd2');
  if (!dawn) {
    ellipse(ctx, 812, 104, 8, 8, '#ddd2ae');
    ellipse(ctx, 842, 132, 6, 6, '#ddd2ae');
    ellipse(ctx, 830, 96, 5, 5, '#e6dbba');
  }
  drawFloodedClockTower(ctx, dawn);
  drawDistantTrees(ctx, dawn);
  // Glowing swamp water.
  const water = ctx.createLinearGradient(0, 372, 0, 432);
  water.addColorStop(0, dawn ? '#7d6a8a' : '#0e4a5e');
  water.addColorStop(1, dawn ? '#4a4a7d' : '#082f47');
  ctx.fillStyle = water;
  ctx.fillRect(0, 372, 960, 60);
  ctx.strokeStyle = dawn ? 'rgba(255,190,130,0.55)' : 'rgba(150,230,220,0.4)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 26; i++) {
    const rx = seeded(i, 7) * 940;
    const ry = 382 + seeded(i, 8) * 42;
    const len = 14 + seeded(i, 9) * 42;
    ctx.beginPath(); ctx.moveTo(rx, ry); ctx.lineTo(rx + len, ry); ctx.stroke();
  }
  // Moon path reflection.
  ctx.fillStyle = dawn ? 'rgba(255,200,140,0.35)' : 'rgba(240,240,210,0.28)';
  for (let i = 0; i < 7; i++) ctx.fillRect(796 + seeded(i, 11) * 56, 380 + i * 7, 26 - i * 2, 3);
  drawLilyPads(ctx);
}

function drawFloodedClockTower(ctx, dawn) {
  ctx.fillStyle = dawn ? '#4a4470' : '#1c2c58';
  ctx.fillRect(56, 150, 54, 230);
  polygon(ctx, [[48, 152], [83, 104], [118, 152]], dawn ? '#5a4a72' : '#24366b');
  ellipse(ctx, 83, 188, 21, 21, '#f2e3b8');
  ctx.strokeStyle = '#5a4632'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(83, 188, 21, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(83, 188); ctx.lineTo(83, 174); ctx.moveTo(83, 188); ctx.lineTo(95, 194); ctx.stroke();
  ctx.fillStyle = 'rgba(255,214,140,0.9)';
  ctx.fillRect(74, 238, 18, 26);
  ctx.fillRect(74, 292, 18, 26);
}

function drawDistantTrees(ctx, dawn) {
  ctx.fillStyle = dawn ? '#3d3a63' : '#12294d';
  for (let i = 0; i < 14; i++) {
    const tx = 120 + i * 62 + seeded(i, 5) * 22;
    const th = 66 + seeded(i, 6) * 58;
    polygon(ctx, [[tx, 376], [tx + 16, 376 - th], [tx + 32, 376]], ctx.fillStyle);
  }
  ctx.fillRect(0, 366, 960, 10);
}

function drawLilyPads(ctx) {
  for (let i = 0; i < 12; i++) {
    const lx = 30 + seeded(i, 13) * 900;
    const ly = 398 + seeded(i, 14) * 26;
    ellipse(ctx, lx, ly, 15, 5, '#1d6b52');
    if (i % 4 === 0) ellipse(ctx, lx + 6, ly - 3, 4, 4, '#ffb7d5');
  }
}

function drawPostOffice(ctx, state, timeMs) {
  // Stilts into the swamp.
  ctx.fillStyle = '#4a3320';
  for (const sx of [150, 220, 300, 392]) ctx.fillRect(sx, 330, 12, 74);
  // Warm wooden walls with plank lines.
  ctx.fillStyle = '#8a5a34';
  ctx.fillRect(128, 196, 292, 142);
  ctx.strokeStyle = 'rgba(70,40,18,0.55)'; ctx.lineWidth = 2;
  for (let px = 150; px < 420; px += 24) {
    ctx.beginPath(); ctx.moveTo(px, 198); ctx.lineTo(px, 336); ctx.stroke();
  }
  // Teal shingle roof.
  polygon(ctx, [[104, 202], [274, 118], [444, 202]], '#155e63');
  polygon(ctx, [[104, 202], [274, 118], [444, 202], [428, 202], [274, 132], [120, 202]], '#1b7a7d');
  ctx.strokeStyle = 'rgba(8,50,54,0.6)';
  for (let i = 0; i < 5; i++) {
    ctx.beginPath(); ctx.moveTo(140 + i * 8, 190 - i * 13); ctx.lineTo(408 - i * 8, 190 - i * 13); ctx.stroke();
  }
  // Chimney with drifting smoke puffs.
  ctx.fillStyle = '#6b4a3a'; ctx.fillRect(368, 116, 26, 48);
  ctx.fillStyle = 'rgba(230,238,255,0.5)';
  for (let i = 0; i < 3; i++) {
    const drift = ((timeMs / 900 + i * 0.33) % 1) * 26;
    ellipse(ctx, 382 + drift, 104 - drift * 0.8, 9 + drift * 0.35, 7 + drift * 0.25, 'rgba(230,238,255,0.4)');
  }
  // Round glowing window + door.
  glow(ctx, 196, 252, 52, 'rgba(255,190,90,0.5)');
  ellipse(ctx, 196, 252, 30, 30, '#ffd98a');
  ctx.strokeStyle = '#5a3a1e'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.arc(196, 252, 30, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(166, 252); ctx.lineTo(226, 252); ctx.moveTo(196, 222); ctx.lineTo(196, 282); ctx.stroke();
  ctx.fillStyle = '#5f3d22'; roundedRect(ctx, 248, 246, 52, 92, 8); ctx.fill();
  ellipse(ctx, 290, 294, 4, 4, '#ffcf6e');
  ctx.fillStyle = '#ffe9b0'; ctx.fillRect(260, 258, 28, 24);
  // Painted sign board.
  ctx.fillStyle = '#3d2a16'; roundedRect(ctx, 158, 300, 232, 34, 6); ctx.fill();
  ctx.strokeStyle = '#ffcf6e'; ctx.lineWidth = 2; roundedRect(ctx, 162, 304, 224, 26, 5); ctx.stroke();
  ctx.fillStyle = '#ffe9b0';
  ctx.font = 'bold 21px Georgia, serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('MOTHLIGHT POST', 274, 318);
  drawParcelShelf(ctx, state);
  // Hanging porch lanterns.
  for (const lx of [140, 408]) {
    glow(ctx, lx, 232, 34, 'rgba(255,190,90,0.55)');
    ctx.fillStyle = '#2c2c34'; ctx.fillRect(lx - 7, 220, 14, 22);
    ctx.fillStyle = '#ffd98a'; ctx.fillRect(lx - 4, 224, 8, 14);
  }
}

function drawParcelShelf(ctx, state) {
  const open = state.flags.parcelOpen;
  ctx.fillStyle = '#4a3018';
  roundedRect(ctx, 320, 216, 88, 80, 5); ctx.fill();
  ctx.fillStyle = open ? '#ffe2a0' : '#6b4a2a';
  ctx.fillRect(328, 224, 72, 64);
  if (open) {
    glow(ctx, 364, 256, 56, 'rgba(255,210,120,0.6)');
    ctx.fillStyle = '#8a5a34';
    polygon(ctx, [[320, 216], [296, 228], [296, 288], [320, 296]], '#7a4e2c');
    polygon(ctx, [[408, 216], [432, 228], [432, 288], [408, 296]], '#7a4e2c');
    ctx.fillStyle = '#c98d54'; ctx.fillRect(340, 262, 22, 18); ctx.fillRect(368, 240, 20, 16);
    ctx.strokeStyle = '#7a4e2c'; ctx.lineWidth = 2;
    ctx.strokeRect(340, 262, 22, 18); ctx.strokeRect(368, 240, 20, 16);
  } else {
    ctx.strokeStyle = '#3d2a16'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(364, 224); ctx.lineTo(364, 288); ctx.stroke();
    ctx.fillStyle = '#c9a24a'; roundedRect(ctx, 354, 248, 20, 18, 4); ctx.fill();
    ellipse(ctx, 364, 256, 4, 4, '#3d2a16');
    ctx.fillRect(362, 256, 4, 7);
  }
}

function drawDockAndHotspotProps(ctx, state, timeMs) {
  // Wooden dock across the scene.
  ctx.fillStyle = '#6e4a2a';
  ctx.fillRect(96, 374, 740, 16);
  ctx.strokeStyle = 'rgba(50,30,12,0.7)'; ctx.lineWidth = 2;
  for (let px = 110; px < 836; px += 34) {
    ctx.beginPath(); ctx.moveTo(px, 375); ctx.lineTo(px, 389); ctx.stroke();
  }
  ctx.fillStyle = '#4a3320';
  for (const px of [130, 300, 470, 640, 800]) ctx.fillRect(px, 390, 12, 34);
  drawBrassMailbox(ctx, state);
  drawOilLamp(ctx, timeMs);
  drawRopeBell(ctx, state);
  drawRowboat(ctx, state, timeMs);
}

function drawBrassMailbox(ctx, state) {
  ctx.fillStyle = '#4a3320'; ctx.fillRect(461, 330, 10, 46);
  const brass = ctx.createLinearGradient(438, 286, 496, 336);
  brass.addColorStop(0, '#e8bc62'); brass.addColorStop(1, '#a87c2e');
  ctx.fillStyle = brass;
  roundedRect(ctx, 438, 292, 58, 44, 10); ctx.fill();
  ctx.beginPath(); ctx.arc(467, 292, 29, Math.PI, 0); ctx.fill();
  ctx.fillStyle = '#3d2a10'; ctx.fillRect(450, 300, 34, 6);
  ctx.fillStyle = '#d64541';
  ctx.fillRect(492, 282, 5, 26);
  polygon(ctx, [[497, 282], [514, 288], [497, 294]], '#d64541');
  if (!state.flags.mailboxLooted) {
    ctx.fillStyle = '#fff6e0'; ctx.fillRect(456, 288, 22, 12);
    ctx.strokeStyle = '#b09a70'; ctx.lineWidth = 1; ctx.strokeRect(456, 288, 22, 12);
  }
}

function drawOilLamp(ctx, timeMs) {
  ctx.fillStyle = '#3d2a16';
  ctx.fillRect(540, 214, 8, 162);
  ctx.fillRect(516, 210, 56, 8);
  ctx.strokeStyle = '#2c2c34'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(544, 218); ctx.lineTo(544, 232); ctx.stroke();
  const flicker = 1 + Math.sin(timeMs / 140) * 0.06;
  glow(ctx, 544, 252, 62 * flicker, 'rgba(255,190,90,0.6)');
  ctx.fillStyle = '#2c2c34';
  polygon(ctx, [[528, 234], [560, 234], [554, 276], [534, 276]], '#2c2c34');
  ctx.fillStyle = '#ffd98a';
  polygon(ctx, [[534, 240], [554, 240], [550, 270], [538, 270]], '#ffd98a');
  ellipse(ctx, 544, 256, 6, 10, '#fff3c4');
}

function drawRopeBell(ctx, state) {
  ctx.fillStyle = '#3d2a16';
  ctx.fillRect(640, 196, 9, 180);
  ctx.fillRect(612, 192, 64, 9);
  ctx.strokeStyle = '#c9a876'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(644, 201); ctx.lineTo(644, 224); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(644, 262); ctx.quadraticCurveTo(650, 300, 642, 332); ctx.stroke();
  const brass = ctx.createLinearGradient(620, 224, 668, 266);
  brass.addColorStop(0, '#f0c96a'); brass.addColorStop(1, '#a87c2e');
  ctx.fillStyle = brass;
  polygon(ctx, [[632, 226], [656, 226], [664, 256], [624, 256]], brass);
  ctx.fillRect(620, 256, 48, 7);
  ellipse(ctx, 644, 270, 6, 6, '#8a6420');
  if (state.flags.bellRung) glow(ctx, 644, 246, 54, 'rgba(255,220,140,0.45)');
}

function drawRowboat(ctx, state, timeMs) {
  const bob = Math.sin(timeMs / 700) * 2;
  ctx.save();
  ctx.translate(0, bob);
  polygon(ctx, [[794, 392], [926, 392], [902, 424], [818, 424]], '#7a4e2c');
  polygon(ctx, [[794, 392], [926, 392], [918, 404], [802, 404]], '#96683c');
  ctx.fillStyle = '#5f3d22'; ctx.fillRect(832, 394, 52, 8);
  ctx.strokeStyle = '#c9a876'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(880, 388); ctx.lineTo(920, 360); ctx.stroke();
  // Soil pot in the bow; the moonflower blooms here once planted.
  polygon(ctx, [[804, 374], [830, 374], [825, 394], [809, 394]], '#b05a3a');
  ctx.fillStyle = '#3d2a16'; ctx.fillRect(804, 370, 26, 7);
  if (state.flags.moonPlanted) {
    glow(ctx, 817, 344, 48, 'rgba(190,240,255,0.65)');
    ctx.strokeStyle = '#2e8a5a'; ctx.lineWidth = 4;
    ctx.beginPath(); ctx.moveTo(817, 372); ctx.quadraticCurveTo(812, 356, 817, 346); ctx.stroke();
    for (let i = 0; i < 6; i++) {
      const angle = (i / 6) * Math.PI * 2;
      ellipse(ctx, 817 + Math.cos(angle) * 13, 340 + Math.sin(angle) * 11, 9, 7, '#cfeaff');
    }
    ellipse(ctx, 817, 340, 8, 8, '#ffe98a');
  }
  ctx.restore();
}

function drawOldFrog(ctx, state, timeMs) {
  const breathe = Math.sin(timeMs / 800) * 2;
  ellipse(ctx, 752, 378, 58, 10, 'rgba(0,0,0,0.3)');
  // Big seated body with pale belly and a postmaster's vest.
  ellipse(ctx, 752, 336 + breathe * 0.3, 52, 44, '#3f9e5f');
  ellipse(ctx, 752, 348, 34, 32, '#e8f2c8');
  polygon(ctx, [[712, 306], [742, 336], [724, 374], [706, 340]], '#6b3a6e');
  polygon(ctx, [[792, 306], [762, 336], [780, 374], [798, 340]], '#6b3a6e');
  ellipse(ctx, 706, 376, 22, 9, '#358550');
  ellipse(ctx, 798, 376, 22, 9, '#358550');
  // Head, eye stalks and round spectacles.
  ellipse(ctx, 752, 292 + breathe * 0.3, 42, 32, '#4cb56e');
  ellipse(ctx, 728, 262, 13, 13, '#4cb56e');
  ellipse(ctx, 776, 262, 13, 13, '#4cb56e');
  ellipse(ctx, 728, 262, 8, 8, '#ffffff');
  ellipse(ctx, 776, 262, 8, 8, '#ffffff');
  ellipse(ctx, 728, 263, 4, 4, '#14202a');
  ellipse(ctx, 776, 263, 4, 4, '#14202a');
  ctx.strokeStyle = '#d8b45a'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(728, 262, 15, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.arc(776, 262, 15, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(743, 262); ctx.lineTo(761, 262); ctx.stroke();
  // Gentle smile and rosy cheeks.
  ctx.strokeStyle = '#1e5a34'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(752, 300, 18, 0.25, Math.PI - 0.25); ctx.stroke();
  ellipse(ctx, 716, 302, 8, 5, 'rgba(255,150,150,0.55)');
  ellipse(ctx, 788, 302, 8, 5, 'rgba(255,150,150,0.55)');
  // Arms; after his letter arrives he holds it to his chest.
  ctx.strokeStyle = '#3f9e5f'; ctx.lineWidth = 13; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(710, 330); ctx.lineTo(736, 356); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(794, 330); ctx.lineTo(768, 356); ctx.stroke();
  if (state.flags.frogHelped) {
    ctx.fillStyle = '#fff6e0'; roundedRect(ctx, 734, 338, 36, 24, 3); ctx.fill();
    ctx.strokeStyle = '#b09a70'; ctx.lineWidth = 2; roundedRect(ctx, 734, 338, 36, 24, 3); ctx.stroke();
    ellipse(ctx, 752, 350, 5, 5, '#d64541');
  }
}

function drawWren(ctx, state, timeMs) {
  const wren = state.wren;
  const bob = wren.walking ? Math.abs(Math.sin(wren.stepPhase)) * 4 : Math.sin(timeMs / 600) * 1.2;
  const x = wren.x;
  const y = wren.y - bob;
  ellipse(ctx, x, wren.y + 4, 24, 6, 'rgba(0,0,0,0.35)');
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(wren.facing, 1);
  // Legs with a simple step cycle.
  const swing = wren.walking ? Math.sin(wren.stepPhase) * 11 : 0;
  ctx.strokeStyle = '#2c3550'; ctx.lineWidth = 8; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(-4, -26); ctx.lineTo(-4 + swing, -2); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(6, -26); ctx.lineTo(6 - swing, -2); ctx.stroke();
  ctx.fillStyle = '#5a3320';
  ellipse(ctx, -2 + swing, -1, 8, 4, '#5a3320');
  ellipse(ctx, 8 - swing, -1, 8, 4, '#5a3320');
  // Bright yellow hooded cape — Wren's readable silhouette.
  polygon(ctx, [[-20, -24], [-14, -72], [4, -88], [20, -70], [22, -24], [8, -18], [-8, -18]], '#ffc93c');
  polygon(ctx, [[-20, -24], [-14, -72], [-4, -80], [-6, -20]], '#f0a92e');
  // Teal scarf trailing behind.
  polygon(ctx, [[-10, -74], [-34, -64 + Math.sin(timeMs / 300) * 3], [-30, -54], [-8, -62]], '#1b9aaa');
  // Hood and face.
  ellipse(ctx, 4, -84, 17, 18, '#ffc93c');
  ellipse(ctx, 8, -82, 11, 12, '#ffd9b3');
  ellipse(ctx, 12, -84, 2.4, 3, '#20242e');
  ellipse(ctx, 15, -76, 4, 2.6, 'rgba(255,140,140,0.7)');
  ctx.strokeStyle = '#8a5a34'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(11, -78, 5, 0.3, 2.2); ctx.stroke();
  // Mail satchel with a letter peeking out.
  ctx.fillStyle = '#8a5a34'; roundedRect(ctx, -24, -52, 26, 24, 5); ctx.fill();
  ctx.fillStyle = '#fff6e0'; ctx.fillRect(-18, -60, 16, 12);
  ctx.fillStyle = '#6e4525'; roundedRect(ctx, -24, -52, 26, 9, 4); ctx.fill();
  ellipse(ctx, -11, -40, 3.4, 3.4, '#ffcf6e');
  // Arm swinging as she walks.
  ctx.strokeStyle = '#f0a92e'; ctx.lineWidth = 9;
  ctx.beginPath(); ctx.moveTo(14, -64); ctx.lineTo(22 - swing * 0.5, -40); ctx.stroke();
  ellipse(ctx, 22 - swing * 0.5, -38, 5, 5, '#ffd9b3');
  ctx.restore();
}

function drawFirefliesAndFog(ctx, state, timeMs) {
  const count = state.flags.bellRung ? 42 : 18;
  for (let i = 0; i < count; i++) {
    const fx = 90 + seeded(i, 21) * 820 + Math.sin(timeMs / 900 + i * 1.7) * 16;
    const fy = 210 + seeded(i, 22) * 170 + Math.cos(timeMs / 1100 + i * 2.3) * 10;
    const twinkle = 0.45 + 0.55 * Math.abs(Math.sin(timeMs / 500 + i));
    ctx.globalAlpha = twinkle;
    ellipse(ctx, fx, fy, 3, 3, '#ffe98a');
    ctx.globalAlpha = twinkle * 0.35;
    ellipse(ctx, fx, fy, 6, 6, '#ffe98a');
  }
  ctx.globalAlpha = 1;
  ctx.fillStyle = 'rgba(200,225,240,0.13)';
  for (let i = 0; i < 4; i++) {
    const fogX = ((timeMs / 90 + i * 260) % 1150) - 120;
    ellipse(ctx, fogX, 404 + i * 7, 150, 13, 'rgba(200,225,240,0.12)');
  }
  // Foreground reeds framing the scene.
  ctx.strokeStyle = '#14503e'; ctx.lineWidth = 5; ctx.lineCap = 'round';
  for (let i = 0; i < 9; i++) {
    const rx = 14 + i * 9;
    ctx.beginPath(); ctx.moveTo(rx, 432); ctx.quadraticCurveTo(rx + 6, 384, rx + 14, 348 + seeded(i, 31) * 30); ctx.stroke();
    const lx = 952 - i * 5;
    ctx.beginPath(); ctx.moveTo(lx, 432); ctx.quadraticCurveTo(lx - 4, 402, lx - 9, 382 + seeded(i, 32) * 20); ctx.stroke();
  }
}

function drawHotspotChips(ctx, state) {
  ctx.font = 'bold 13px Verdana, sans-serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  for (const spot of HOTSPOTS) {
    const hovered = state.hoverHotspot === spot.id;
    const labelWidth = ctx.measureText(spot.label).width + 20;
    const chipX = spot.x + spot.w / 2 - labelWidth / 2;
    if (hovered) {
      ctx.strokeStyle = '#ffe98a'; ctx.lineWidth = 3;
      ctx.setLineDash([7, 5]);
      roundedRect(ctx, spot.x - 4, spot.y - 4, spot.w + 8, spot.h + 8, 12); ctx.stroke();
      ctx.setLineDash([]);
      ellipse(ctx, spot.x + spot.w / 2, spot.y + spot.h + 8, 16, 5, 'rgba(255,233,138,0.8)');
    }
    ctx.fillStyle = hovered ? '#ffcf6e' : 'rgba(16,24,52,0.88)';
    roundedRect(ctx, chipX, spot.chipY, labelWidth, 22, 11); ctx.fill();
    ctx.strokeStyle = hovered ? '#fff3c4' : 'rgba(255,233,176,0.75)';
    ctx.lineWidth = 1.6;
    roundedRect(ctx, chipX, spot.chipY, labelWidth, 22, 11); ctx.stroke();
    ctx.fillStyle = hovered ? '#3d2a10' : '#ffe9b0';
    ctx.fillText(spot.label, spot.x + spot.w / 2, spot.chipY + 11.5);
  }
}

function drawHud(ctx, state) {
  ctx.fillStyle = '#0d1430';
  ctx.fillRect(0, 0, 960, 42);
  ctx.fillStyle = '#ffcf6e';
  ctx.font = 'bold 16px Georgia, serif';
  ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
  ctx.fillText('✉ MOTHLIGHT POST', 16, 22);
  const stats = [
    ['LETTERS', state.letters + '/3', 226, 308],
    ['SCORE', String(state.score), 386, 448],
    ['DAWN', formatDawnClock(state.dawnSeconds), 536, 590],
    ['MOVES', String(state.moves), 686, 752],
  ];
  for (const [label, value, labelX, valueX] of stats) {
    ctx.font = 'bold 13px Verdana, sans-serif';
    ctx.fillStyle = '#9fc6e8';
    ctx.fillText(label, labelX, 22);
    ctx.font = 'bold 23px Verdana, sans-serif';
    ctx.fillStyle = '#ffffff';
    ctx.fillText(value, valueX, 22);
  }
  ctx.font = '11px Verdana, sans-serif';
  ctx.fillStyle = '#8fa8c8';
  ctx.textAlign = 'right';
  ctx.fillText('Keys 1–6 · R restart', 946, 22);
}

function wrapText(ctx, text, maxWidth) {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const trial = line ? line + ' ' + word : word;
    if (ctx.measureText(trial).width > maxWidth && line) {
      lines.push(line);
      line = word;
    } else line = trial;
  }
  if (line) lines.push(line);
  return lines.slice(0, 3);
}

function dialogueLayout(state) {
  const hasChoices = Boolean(state.dialogue.choices && state.dialogue.choices.length);
  const box = hasChoices ? { x: 24, y: 420, w: 912, h: 100 } : { x: 24, y: 438, w: 912, h: 82 };
  const choiceRects = [];
  if (hasChoices) {
    let cx = box.x + 150;
    for (const choice of state.dialogue.choices) {
      const w = 16 + choice.label.length * 8.2;
      choiceRects.push({ id: choice.id, label: choice.label, x: cx, y: box.y + 62, w, h: 30 });
      cx += w + 14;
    }
  }
  return { box, choiceRects };
}

function drawDialogueBox(ctx, state) {
  const { box, choiceRects } = dialogueLayout(state);
  ctx.fillStyle = 'rgba(13,20,48,0.94)';
  roundedRect(ctx, box.x, box.y, box.w, box.h, 14); ctx.fill();
  ctx.strokeStyle = '#ffcf6e'; ctx.lineWidth = 2.4;
  roundedRect(ctx, box.x, box.y, box.w, box.h, 14); ctx.stroke();
  // Speaker name plate.
  ctx.font = 'bold 15px Verdana, sans-serif';
  const nameWidth = ctx.measureText(state.dialogue.speaker).width + 26;
  ctx.fillStyle = state.dialogue.speaker === 'OLD FROG' ? '#3f9e5f' : '#ffc93c';
  roundedRect(ctx, box.x + 16, box.y + 12, nameWidth, 26, 8); ctx.fill();
  ctx.fillStyle = '#14202a';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(state.dialogue.speaker, box.x + 16 + nameWidth / 2, box.y + 25.5);
  ctx.font = '19px Georgia, serif';
  ctx.fillStyle = '#fdf6e0';
  ctx.textAlign = 'left';
  const lines = wrapText(ctx, state.dialogue.text, box.w - nameWidth - 64);
  lines.forEach((line, i) => {
    ctx.fillText(line, box.x + 30 + nameWidth, box.y + 26 + i * 23);
  });
  for (const rect of choiceRects) {
    ctx.fillStyle = '#1d2c5e';
    roundedRect(ctx, rect.x, rect.y, rect.w, rect.h, 15); ctx.fill();
    ctx.strokeStyle = '#9fc6e8'; ctx.lineWidth = 1.8;
    roundedRect(ctx, rect.x, rect.y, rect.w, rect.h, 15); ctx.stroke();
    ctx.font = 'bold 14px Verdana, sans-serif';
    ctx.fillStyle = '#ffe9b0';
    ctx.textAlign = 'center';
    ctx.fillText(rect.label, rect.x + rect.w / 2, rect.y + 15.5);
  }
}

function drawItemIcon(ctx, itemId, cx, cy) {
  if (itemId === 'stamp') {
    ctx.fillStyle = '#fdf6e0'; ctx.fillRect(cx - 15, cy - 17, 30, 34);
    ctx.fillStyle = '#7a4e9e'; ctx.fillRect(cx - 11, cy - 13, 22, 26);
    ellipse(ctx, cx, cy - 3, 7, 7, '#ffe98a');
    ctx.fillStyle = '#ffffff'; ctx.font = 'bold 8px Verdana, sans-serif';
    ctx.textAlign = 'center'; ctx.fillText('POST', cx, cy + 10);
  } else if (itemId === 'sealed' || itemId === 'open' || itemId === 'second') {
    ctx.fillStyle = itemId === 'second' ? '#ffe2ec' : '#fff6e0';
    roundedRect(ctx, cx - 22, cy - 14, 44, 28, 3); ctx.fill();
    ctx.strokeStyle = '#b09a70'; ctx.lineWidth = 2;
    roundedRect(ctx, cx - 22, cy - 14, 44, 28, 3); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(cx - 22, cy - 14); ctx.lineTo(cx, cy + 4); ctx.lineTo(cx + 22, cy - 14); ctx.stroke();
    if (itemId === 'sealed') ellipse(ctx, cx, cy + 5, 6, 6, '#d64541');
    if (itemId === 'open') { ctx.fillStyle = '#fdf6e0'; ctx.fillRect(cx - 13, cy - 24, 26, 14); }
    if (itemId === 'second') ellipse(ctx, cx + 14, cy - 7, 5, 5, '#7a4e9e');
  } else if (itemId === 'key') {
    ctx.strokeStyle = '#e8bc62'; ctx.lineWidth = 6; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.arc(cx - 12, cy, 10, 0, Math.PI * 2); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(cx - 3, cy); ctx.lineTo(cx + 20, cy); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(cx + 13, cy); ctx.lineTo(cx + 13, cy + 10); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(cx + 20, cy); ctx.lineTo(cx + 20, cy + 13); ctx.stroke();
  } else if (itemId === 'moonseed') {
    glow(ctx, cx, cy, 26, 'rgba(190,240,255,0.7)');
    ellipse(ctx, cx, cy + 2, 11, 14, '#bfeaff');
    ctx.strokeStyle = '#2e8a5a'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(cx, cy - 10); ctx.quadraticCurveTo(cx + 8, cy - 18, cx + 13, cy - 15); ctx.stroke();
    ellipse(ctx, cx - 3, cy - 2, 3.4, 5, '#ffffff');
  }
}

function inventorySlotRect(index) {
  return { x: 24 + index * 152, y: INVENTORY_Y, w: 144, h: 62 };
}

function drawInventoryStrip(ctx, state) {
  ctx.fillStyle = '#0d1430';
  ctx.fillRect(0, 520, 960, 80);
  for (let i = 0; i < 6; i++) {
    const rect = inventorySlotRect(i);
    const itemId = state.inventory[i];
    const selected = itemId && state.selectedItem === itemId;
    ctx.fillStyle = selected ? '#3a2c10' : '#18224a';
    roundedRect(ctx, rect.x, rect.y, rect.w, rect.h, 10); ctx.fill();
    ctx.strokeStyle = selected ? '#ffe98a' : 'rgba(159,198,232,0.5)';
    ctx.lineWidth = selected ? 3.4 : 1.6;
    if (!itemId) ctx.setLineDash([6, 5]);
    roundedRect(ctx, rect.x, rect.y, rect.w, rect.h, 10); ctx.stroke();
    ctx.setLineDash([]);
    if (itemId) {
      drawItemIcon(ctx, itemId, rect.x + 34, rect.y + 31);
      ctx.font = 'bold 14px Verdana, sans-serif';
      ctx.fillStyle = '#fdf6e0';
      ctx.textAlign = 'left'; ctx.textBaseline = 'middle';
      const words = ITEM_NAMES[itemId].split(' ');
      words.forEach((word, wi) => {
        ctx.fillText(word, rect.x + 64, rect.y + 31 + (wi - (words.length - 1) / 2) * 17);
      });
    } else {
      ctx.font = '13px Verdana, sans-serif';
      ctx.fillStyle = 'rgba(159,198,232,0.55)';
      ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.fillText('empty', rect.x + rect.w / 2, rect.y + 31);
    }
  }
}

function drawWinBanner(ctx, state) {
  if (!state.flags.won) return;
  ctx.fillStyle = 'rgba(13,20,48,0.88)';
  roundedRect(ctx, 238, 64, 484, 92, 16); ctx.fill();
  ctx.strokeStyle = '#ffe98a'; ctx.lineWidth = 3;
  roundedRect(ctx, 238, 64, 484, 92, 16); ctx.stroke();
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.font = 'bold 30px Georgia, serif';
  ctx.fillStyle = '#ffe98a';
  ctx.fillText('ALL 3 LETTERS DELIVERED!', 480, 94);
  ctx.font = 'bold 19px Verdana, sans-serif';
  ctx.fillStyle = '#ffffff';
  ctx.fillText('Final score ' + state.score + ' · Moves ' + state.moves, 480, 128);
  ctx.fillStyle = '#ffc93c';
  roundedRect(ctx, PLAY_AGAIN_RECT.x, PLAY_AGAIN_RECT.y, PLAY_AGAIN_RECT.w, PLAY_AGAIN_RECT.h, 21); ctx.fill();
  ctx.font = 'bold 18px Verdana, sans-serif';
  ctx.fillStyle = '#3d2a10';
  ctx.fillText('▶ Play Again', 480, PLAY_AGAIN_RECT.y + 21.5);
}

function renderScene(ctx, state, timeMs) {
  paintNightSwamp(ctx, state, timeMs);
  drawPostOffice(ctx, state, timeMs);
  drawDockAndHotspotProps(ctx, state, timeMs);
  drawOldFrog(ctx, state, timeMs);
  drawWren(ctx, state, timeMs);
  drawFirefliesAndFog(ctx, state, timeMs);
  drawHotspotChips(ctx, state);
  drawHud(ctx, state);
  drawDialogueBox(ctx, state);
  drawInventoryStrip(ctx, state);
  drawWinBanner(ctx, state);
}
