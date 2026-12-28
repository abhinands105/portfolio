const g = $("#map").getContext("2d");
const landmarks = [
  "Falls",
  "Lighthouse",
  "Cavern",
  "Monument",
  "Village",
  "Ruins",
  "Observatory",
  "Sanctuary",
  "Bridge",
  "Fort",
  "Market",
  "Camp",
];
const relics = ["🌊", "🗼", "🪨", "🗿", "🏘️", "🏛️", "🔭", "⛩️", "🌉", "🏰", "🎪", "⛺"];
const vehicles = ["🧑‍🌾", "🥷", "⛸️", "🚀", "⛵", "🤿", "🚜", "🧙", "🪂", "🤖", "🧗"];
const objects = ["🌱", "🏺", "🏁", "📦", "🏴‍☠️", "⚓", "💎", "?", "🗼", "⚡", "🆘"];
const decor = ["🌲", "🌋", "🧊", "🪐", "🏝️", "🪸", "🌵", "🌸", "☁️", "⚙️", "🏔️"];
const floors = [
  "#347453",
  "#492d32",
  "#5396b8",
  "#242447",
  "#126c86",
  "#114566",
  "#92502f",
  "#4f345d",
  "#529667",
  "#704235",
  "#4d6548",
];
function rect(x, y, w, h, c, r = 0) {
  g.fillStyle = c;
  g.beginPath();
  g.roundRect(x, y, w, h, r);
  g.fill();
}
function text(t, x, y, n, c = "#fff") {
  g.fillStyle = c;
  g.font = "bold " + n + 'px "Segoe UI",system-ui';
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.fillText(t, x, y);
}
function marker(p) {
  let j = s.targets.indexOf(p),
    a = "#" + worlds[id][2];
  if (p === origin) return [id === 0 ? "💧" : id === 10 ? "⛺" : "⌂", id === 0 ? "#6fcdff" : "#98f297"];
  if (j < 0) return id === 0 ? ["💧", "#6fcdff"] : id === 10 ? ["⛺", "#98f297"] : ["⚑", a];
  if (s.cleared.has(j) || (id === 3 && s.cleared.has(j % 4))) return [id === 0 ? "🌻" : "✓", "#8bf0ab"];
  if (id === 2) return [j + 1, j === s.cleared.size ? "#fcdb70" : "#9bd3ff"];
  if (id === 3) return [(j % 4) + 1, j < 4 ? "#ba98ff" : "#ffdf69"];
  if (id === 5 && !s.revealed.has(j)) return ["?", "#79cfff"];
  if (id === 7) return [s.first === j || s.miss.includes(j) ? s.symbols[j] : "?", "#ff99e8"];
  if (id === 9) return [j + 1, s.lights[j] ? "#abff74" : "#ff8d75"];
  return [objects[id], "#ffdb78"];
}
function region(j) {
  return prefixes[s.level][j] + " " + places[id];
}
function draw() {
  let a = "#" + worlds[id][2],
    d = "#" + worlds[id][3],
    atlas = s.atlas,
    size = atlas ? 10 : 40;
  let ox = atlas ? 80 : Math.max(800 - W * size, Math.min(0, 380 - X(s.pos) * size));
  let oy = atlas ? 32 : Math.max(544 - H * size, Math.min(0, 252 - Y(s.pos) * size));
  view = { x: ox, y: oy, size };
  let px = (p) => ox + X(p) * size + size / 2,
    py = (p) => oy + Y(p) * size + size / 2;
  g.fillStyle = "#0c1620";
  g.fillRect(0, 0, 800, 544);
  for (let y = Math.max(0, Math.floor(-oy / size)); y < Math.min(H, (544 - oy) / size); y++)
    for (let x = Math.max(0, Math.floor(-ox / size)); x < Math.min(W, (800 - ox) / size); x++) {
      let p = x + W * y,
        l = ox + x * size,
        t = oy + y * size,
        h = rng(p * 113 + s.seed),
        walk = s.land.has(p);
      let water = [4, 5].includes(id),
        voids = id === 8;
      g.fillStyle = walk
        ? floors[id]
        : voids
          ? "#93c9e1"
          : water
            ? "#28757a"
            : id === 3
              ? "#10162e"
              : "#172f33";
      g.fillRect(l, t, size, size);
      if (!atlas) {
        tile(l, t, p, walk, h);
      } else if (!s.visited.has(zone(p))) {
        g.fillStyle = "#0005";
        g.fillRect(l, t, size, size);
      }
    }
  if (atlas) {
    for (let j = 0; j < 12; j++) {
      let p = centers[j],
        x = px(p) - 5,
        y = py(p) - 5;
      g.strokeStyle = s.visited.has(j) ? a : "#ffffff44";
      g.strokeRect(x - 80, y - 80, 160, 160);
      rect(x - 73, y - 73, 146, 24, "#081621db", 7);
      text(region(j), x, y - 61, 14);
    }
  } else {
    let shadow = g.createRadialGradient(px(s.pos), py(s.pos), 75, px(s.pos), py(s.pos), id === 5 ? 285 : 520);
    shadow.addColorStop(0, "#07121a00");
    shadow.addColorStop(1, "#03091b88");
    g.fillStyle = shadow;
    g.fillRect(0, 0, 800, 544);
  }
  s.secrets.forEach((p, j) => {
    let x = px(p),
      y = py(p);
    if (atlas) {
      rect(x - 12, y - 12, 24, 24, "#142132", 11);
      text(s.finds.has(j) ? "✓" : "✦", x, y, 20, s.finds.has(j) ? "#a4ed87" : "#ffdf84");
    } else if (x > 0 && x < 800 && y > 0 && y < 544 && p !== s.pos) {
      rect(x - 20, y - 18, 40, 38, "#11192799", 12);
      text(relics[j], x, y, 29);
      text(s.finds.has(j) ? "✓" : "✦", x + 15, y - 15, 18, "#ffdf84");
    }
  });
  for (let p of centers) {
    let x = px(p),
      y = py(p),
      [icon, col] = marker(p),
      j = s.targets.indexOf(p);
    if (x < 0 || x > 800 || y < 0 || y > 544) continue;
    if (p === s.pos && !atlas) y -= 36;
    rect(x - 18, y - 18, 36, 36, col, 11);
    rect(x - 15, y - 15, 30, 30, "#101c2e", 9);
    text(icon, x, y - 1, 20, col);
    if (id === 4 && j >= 0 && s.hp[j]) text("♥".repeat(s.hp[j]), x, y + 26, 15, "#ffb7a2");
    if (!atlas && p !== s.pos) {
      rect(x - 67, y - 45, 134, 23, "#0d1725e8", 6);
      text(region(zone(p)), x, y - 34, 13);
    }
  }
  let x = px(s.pos),
    y = py(s.pos);
  if (atlas) {
    g.strokeStyle = "#fff";
    g.lineWidth = 3;
    g.beginPath();
    g.arc(x, y, 21, 0, 7);
    g.stroke();
    g.lineWidth = 1;
  } else {
    rect(x - 19, y - 18, 38, 38, s.cloak ? "#a6cfff" : "#fff6c5", 16);
    text(vehicles[id], x, y - 1, 27);
  }
  if (s.paused || s.done) {
    rect(0, 0, 800, 544, "#0a111bd9");
    text(s.done ? "Expedition complete" : "Paused", 400, 260, 36, a);
    text(
      s.done ? s.steps + " moves · " + s.visited.size + " regions visited" : "Press Escape or Resume",
      400,
      306,
      19,
    );
  }
  let n = id === 9 ? s.lights.reduce((a, b) => a + b, 0) : s.cleared.size;
  $("#location").textContent =
    (atlas ? "World atlas" : region(zone(s.pos))) +
    "   ·   " +
    s.visited.size +
    "/12 regions   ·   ✦ " +
    s.finds.size +
    "/12   ·   " +
    s.steps +
    " moves";
  $("#stats").textContent =
    genres[id] + " · " + n + "/" + (id === 3 ? 4 : s.targets.length) + (id === 0 ? " · 💧" + s.water : "");
  $("#msg").textContent =
    s.msg || (centers.includes(s.pos) ? "At " + region(zone(s.pos)) : "Explore or open the atlas.");
  $("#look").textContent = atlas ? "＋" : "◎";
  $("#look").title = atlas ? "Close atlas" : "Open atlas";
  $("#action").textContent = label();
  $("#pause").textContent = s.paused ? "Resume" : "Pause";
  $("#pause").disabled = s.done;
  document
    .querySelectorAll("#pad button,#action")
    .forEach((b) => (b.disabled = s.paused || (s.done && b.id !== "action")));
}
restore();
