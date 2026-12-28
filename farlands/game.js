const $ = (s) => document.querySelector(s);
const genres = [
  "Gardening",
  "Stealth",
  "Ice racing",
  "Space freight",
  "Naval combat",
  "Underwater survey",
  "Mining",
  "Memory pairs",
  "Platform hopping",
  "Circuit puzzle",
  "Mountain rescue",
];
const worlds = [
  [
    "Fern Hollow",
    "Plant six gardens on flags. Refill your two water flasks at any blue spring.",
    "98ed89",
    "265e44",
  ],
  [
    "Ember Vault",
    "Steal four relics, then return home. Avoid red patrol zones or cloak before crossing.",
    "ff936e",
    "8c4036",
  ],
  [
    "Glacier Run",
    "Race through eight numbered checkpoints in order. Boost along straight ice roads to save turns.",
    "98eaff",
    "366395",
  ],
  [
    "Moon Relay",
    "Pick up a parcel at each violet depot and deliver it to its numbered yellow moon. Carry one at a time.",
    "c6a2ff",
    "574790",
  ],
  [
    "Coral Circuit",
    "Sink five pirate ships. Fire within four tiles, then move to reload. Each ship takes two hits.",
    "62f4df",
    "126283",
  ],
  [
    "Sunken City",
    "Ping within five tiles of each wreck, then dive on the revealed wreck to recover its log.",
    "5abfff",
    "1e4165",
  ],
  [
    "Dust Frontier",
    "Excavate six buried crystals. Drill into rock with movement. Sell your haul at home.",
    "ffc879",
    "965035",
  ],
  [
    "Night Orchard",
    "Flip two shrine tiles to match their hidden symbols. Clear four pairs. Remember mismatches.",
    "e99ee3",
    "57386c",
  ],
  [
    "Sky Islands",
    "Light four high towers. Jump one gap at a time across the floating islands.",
    "b9efff",
    "477c97",
  ],
  [
    "Copper Canyon",
    "Light all six relays. Pressing a relay flips it and its immediate numbered neighbors.",
    "ffaf76",
    "814548",
  ],
  [
    "Echo Summit",
    "Rope in a stranded hiker, then lead them to any green shelter. Rescue four, one at a time.",
    "dcf38b",
    "51674a",
  ],
];
const W = 64,
  H = 48,
  N = W * H,
  D = [1, W, -1, -W],
  X = (p) => p % W,
  Y = (p) => Math.floor(p / W),
  zone = (p) => Math.floor(X(p) / 16) + 4 * Math.floor(Y(p) / 16);
const centers = Array.from({ length: 12 }, (_, j) => 8 + 16 * (j % 4) + W * (8 + 16 * Math.floor(j / 4)));
const names = [
  "Whisper",
  "Amber",
  "Mirror",
  "Silver",
  "Wild",
  "Hollow",
  "Lost",
  "Silent",
  "Crystal",
  "Storm",
  "Twin",
  "Last",
];
const prefixes = [
  names,
  ...[
    "Rose Salt Moss Raven Sun Cedar Mist High Blue Fox Oak Pearl",
    "Golden Pine Snow Fern Jade Flint Coral Star Bright Ivory Red Cloud",
    "Dark Iron Green Rosewood Lunar Glass Royal Wolf Lotus Ash Dawn Onyx",
    "Crown Ruby Ghost Violet Ancient North Hidden East West South Fire Wind",
  ].map((row) => row.split(" ")),
];
const places = [
  "Grove",
  "Keep",
  "Pass",
  "Station",
  "Reef",
  "Ruins",
  "Mine",
  "Shrine",
  "Isle",
  "Grid",
  "Peak",
];
const origin = centers[0],
  dist = (a, b) => Math.abs(X(a) - X(b)) + Math.abs(Y(a) - Y(b));
const chapters = [
  "Willowbank|Honey Fields|Mosswood|Rain Gardens|Elderwood",
  "Cinder Gate|Black Kiln|Ash Barracks|Crimson Hall|Inferno Citadel",
  "Frost Lake|Polar Loop|Icefall|Aurora Circuit|Whiteout",
  "Luna Port|Orion Belt|Nova Junction|Pulsar Bay|Event Horizon",
  "Palm Bay|Sapphire Strait|Corsair Cove|Squall Sound|Skull Atoll",
  "Blue Lagoon|Kelp Forest|Temple Shelf|Midnight Trench|The Abyss",
  "Red Mesa|Opal Flats|Silver Gulch|Diamond Basin|Magma Core",
  "Petal Path|Lilac Court|Twilight Pond|Lantern Hill|Dream Palace",
  "Cloudbank|Zephyr Rise|Nimbus Chain|Thunderhead|Heaven Spire",
  "Power Yard|Coil Works|Signal Hub|Flux Engine|Reactor Nine",
  "Pine Camp|Boulder Ridge|Snowline|Wind Gap|North Crown",
].map((row) => row.split("|"));
let medals = [];
try {
  medals = JSON.parse(localStorage.farlandsLevels || "[]");
} catch {}
const levelSeed = (i, l) => 100 + i + 997 * l;
function levels() {
  let bar = $("#levels");
  bar.replaceChildren();
  chapters[id].forEach((name, k) => {
    let b = document.createElement("button");
    b.textContent = (medals.includes(id * 5 + k) ? "✓ " : "") + (k + 1) + " · " + name;
    b.setAttribute("aria-pressed", k === s.level);
    b.onclick = () => init(id, levelSeed(id, k), history.state.token, k);
    bar.append(b);
  });
}
let id,
  s,
  timer,
  view,
  serial = 0;
const sessions = new Map();
function openWorld(i, replace = false) {
  stopTravel();
  let token = ++serial;
  history[replace ? "replaceState" : "pushState"](
    { token, fromMenu: replace ? history.state?.fromMenu : true },
    "",
    "#world-" + (i + 1),
  );
  init(i, 100 + i, token);
}
function restore() {
  stopTravel();
  let i = Number(location.hash.split("-")[1]) - 1;
  if (!worlds[i]) return menu();
  let token = history.state?.token;
  if (!sessions.has(token)) {
    token = ++serial;
    history.replaceState({ token }, "", location.href);
    init(i, 100 + i, token);
  } else {
    id = i;
    s = sessions.get(token);
    show();
  }
}
onpopstate = restore;
function show() {
  levels();
  document.body.dataset.world = id;
  document.body.style.setProperty("--tone", "#" + worlds[id][3]);
  $("#map").style.filter = [
    "none",
    "saturate(1.24)",
    "hue-rotate(-10deg)",
    "contrast(1.13)",
    "saturate(1.4) contrast(1.1)",
  ][s.level];
  $("#home").hidden = true;
  $("#play").hidden = false;
  $("#title").textContent = worlds[id][0];
  $("#rule").textContent = worlds[id][1];
  if (s.required) $("#rule").textContent += " Discover " + s.required + " gold ✦ landmarks.";
  $("#play").style.setProperty("--accent", "#" + worlds[id][2]);
  $("#score").textContent = medals.length + " / 55 LEVELS";
  draw();
  scrollTo(0, 0);
}
function init(i, seed, token = history.state.token, level = 0) {
  stopTravel();
  id = i;
  let r = rng(seed),
    land = new Set(),
    order = centers.slice(1);
  for (let j = 10; j > 0; j--) {
    let k = Math.floor(r() * (j + 1));
    [order[k], order[j]] = [order[j], order[k]];
  }
  for (let p = 0; p < N; p++) {
    let x = X(p),
      y = Y(p),
      u = x % 16,
      v = y % 16;
    if (!x || !y || x === W - 1 || y === H - 1) continue;
    if (i === 8 && (!u || !v)) continue;
    let road = u === 8 || v === 8 || Math.hypot(u - 8, v - 8) < 3;
    let terrain =
      Math.sin(x * 0.49 + i + (seed % 17)) + Math.cos(y * 0.6) + Math.sin((x + y) * 0.32) + r() * 2;
    if (
      road ||
      (i === 2
        ? u === 3 + (seed % 4) || v === 10 + (seed % 4)
        : terrain > [0.5, 1.4, 0, 0.1, -0.25, 0.65, 2, 0.95, 0.55, 1.25, 1][i])
    )
      land.add(p);
  }
  const count = [6, 4, 8, 8, 5, 5, 6, 8, 4, 6, 4][i];
  let targets = order.slice(0, count),
    extra = order.slice(count);
  if (i === 2)
    targets = (
      seed === 102 ? [1, 2, 3, 7, 11, 10, 9, 8] : [...order.slice(0, 8).map((p) => centers.indexOf(p))]
    ).map((j) => centers[j]);
  if (i === 6) targets.forEach((p) => land.delete(p));
  let symbols = ["◆", "●", "▲", "✦", "◆", "●", "▲", "✦"];
  for (let j = 7; j > 0; j--) {
    let k = Math.floor(r() * (j + 1));
    [symbols[k], symbols[j]] = [symbols[j], symbols[k]];
  }
  s = {
    level,
    seed,
    land,
    targets,
    extra,
    symbols,
    pos: origin,
    seen: new Set(),
    visited: new Set([0]),
    trail: new Set(),
    cleared: new Set(),
    revealed: new Set(),
    hp: Array(5).fill(2),
    lights: [0, 0, 0, 0, 0, 0],
    steps: 0,
    water: 2,
    carry: -1,
    first: -1,
    miss: [],
    cloak: 0,
    boost: false,
    reload: false,
    jump: false,
    paused: false,
    done: false,
    atlas: false,
    msg: "Open ◎ for destinations.",
  };
  s.finds = new Set();
  s.required = level * 2;
  s.secrets = centers.map((p, j) => p + [4, -5, 5 * W, -4 * W][(j + seed) % 4]);
  sessions.set(token, s);
  show();
}
function stopTravel() {
  clearInterval(timer);
  timer = null;
}
const actionNames = [
  "Plant garden",
  "Cloak",
  "Boost",
  "Pick up",
  "Fire cannon",
  "Sonar ping",
  "Extract crystal",
  "Flip tile",
  "Arm jump",
  "Toggle relay",
  "Attach rope",
];
function label() {
  let j = s.targets.indexOf(s.pos);
  if (s.done) return s.level < 4 ? "Next level →" : "Next world →";
  return [
    s.extra.includes(s.pos) || s.pos === origin ? "Refill water" : "Plant garden",
    s.cloak ? "Cloaked · " + s.cloak : "Cloak",
    s.boost ? "Cancel boost" : "Boost",
    s.carry < 0 ? "Pick up" : "Deliver " + (s.carry + 1),
    s.reload ? "Move to reload" : "Fire cannon",
    s.revealed.has(j) ? "Dive" : "Sonar ping",
    s.pos === origin ? "Sell crystals" : "Extract crystal",
    "Flip tile",
    j >= 0 && !s.cleared.has(j) ? "Light tower" : s.jump ? "Cancel jump" : "Arm jump",
    "Toggle relay",
    s.carry < 0 ? "Attach rope" : "Drop off",
  ][id];
}
function guard(p) {
  return s.targets.some(
    (t, j) =>
      !s.cleared.has(j) && dist(p, t + [3, 2 * W, -3, -2 * W][(Math.floor(s.steps / 3) + j) % 4]) <= 1,
  );
}
function check() {
  let n = s.cleared.size;
  if (id === 9) n = s.lights.reduce((a, b) => a + b, 0);
  let goal = [6, 4, 8, 4, 5, 5, 6, 8, 4, 6, 4][id];
  if (n === goal) {
    if (s.finds.size < s.required) {
      s.msg = "Visit " + (s.required - s.finds.size) + " more gold landmarks on the atlas.";
      return;
    }
    if ((id === 1 || id === 6) && s.pos !== origin) s.msg = "Return to the home flag.";
    else if (id === 6 && !s.sold) s.msg = "Sell the crystals at home.";
    else {
      stopTravel();
      s.done = true;
      s.msg = "Expedition complete!";
      if (!medals.includes(id * 5 + s.level)) medals.push(id * 5 + s.level);
      try {
        localStorage.farlandsLevels = JSON.stringify(medals);
      } catch {}
      levels();
      if (!won.includes(id)) won.push(id);
      try {
        localStorage.farlands = JSON.stringify(won);
      } catch {}
      $("#score").textContent = medals.length + " / 55 LEVELS";
    }
  }
}
function move(dir, auto = false) {
  if (!auto) stopTravel();
  if (s.paused || s.done) return;
  let d = D[dir],
    n = s.pos + d;
  if (id === 8 && !s.land.has(n) && s.jump && s.land.has(n + d) && dist(s.pos, n + d) === 2) {
    n += d;
    s.jump = false;
  }
  if (id === 6 && n > W && n < N - W && X(n) > 0 && X(n) < W - 1) s.land.add(n);
  if (!s.land.has(n)) {
    stopTravel();
    s.msg = id === 8 ? "Arm jump beside the gap." : "Blocked terrain.";
    return draw();
  }
  s.msg = "";
  s.steps++;
  s.reload = false;
  let stride = id === 2 && s.boost ? 5 : 1;
  s.boost = false;
  for (let k = 0; k < stride && s.land.has(n); k++, n += d) {
    s.trail.add(s.pos);
    s.pos = n;
    s.visited.add(zone(n));
    if (id === 2 && n === s.targets[s.cleared.size]) {
      s.cleared.add(s.cleared.size);
      s.msg = "Checkpoint reached!";
      break;
    }
  }
  if (id === 1) {
    if (!s.cloak && guard(s.pos)) {
      stopTravel();
      s.pos = origin;
      s.msg = "Spotted! Back at camp. Relics kept.";
    }
    s.cloak = Math.max(0, s.cloak - 1);
    if (auto && !s.cloak && guard(s.pos + D[dir])) {
      stopTravel();
      s.msg = "Patrol nearby. Cloak to approach.";
    }
    let j = s.targets.indexOf(s.pos);
    if (j >= 0) {
      s.cleared.add(j);
      s.msg = "Relic secured.";
    }
  }
  let secret = s.secrets.indexOf(s.pos);
  if (secret >= 0 && !s.finds.has(secret)) {
    s.finds.add(secret);
    s.msg = "Discovered " + prefixes[s.level][secret] + " " + landmarks[secret] + "!";
  }
  check();
  draw();
}
function action() {
  stopTravel();
  if (s.paused) return;
  if (s.done && s.level < 4) return init(id, levelSeed(id, s.level + 1), history.state.token, s.level + 1);
  if (s.done) return openWorld((id + 1) % 11, true);
  let j = s.targets.indexOf(s.pos),
    valid = j >= 0 && !s.cleared.has(j),
    home = s.pos === origin;
  s.msg = "Move to an active flag first.";
  switch (id) {
    case 0:
      if (home || s.extra.includes(s.pos)) {
        s.water = 2;
        s.msg = "Water refilled.";
      } else if (valid && s.water) {
        s.water--;
        s.cleared.add(j);
        s.msg = "Garden planted.";
      } else if (!s.water) s.msg = "Refill at a blue spring.";
      break;
    case 1:
      s.cloak = 10;
      s.msg = "Invisible for ten moves.";
      break;
    case 2:
      s.boost = !s.boost;
      s.msg = s.boost ? "Choose a direction to dash up to five tiles." : "Boost off.";
      break;
    case 3:
      if (s.carry < 0 && valid && j < 4) {
        s.carry = j;
        s.msg = "Cargo loaded for moon " + (j + 1);
      } else if (s.carry >= 0 && j === s.carry + 4) {
        s.cleared.add(s.carry);
        s.carry = -1;
        s.msg = "Delivered!";
      } else s.msg = s.carry < 0 ? "Visit a violet depot." : "Fly to yellow moon " + (s.carry + 1);
      break;
    case 4: {
      let ship = s.targets.findIndex((p, k) => dist(p, s.pos) <= 4 && s.hp[k]);
      if (s.reload) s.msg = "Move one tile to reload.";
      else if (ship < 0) s.msg = "Get within four tiles of a ship.";
      else {
        s.reload = true;
        s.msg = "Direct hit!";
        if (!--s.hp[ship]) {
          s.cleared.add(ship);
          s.msg = "Ship sunk!";
        }
      }
      break;
    }
    case 5:
      if (valid && s.revealed.has(j)) {
        s.cleared.add(j);
        s.msg = "Log recovered.";
      } else {
        let k = s.targets.findIndex((p, l) => dist(p, s.pos) <= 5 && !s.cleared.has(l));
        if (k >= 0) {
          s.revealed.add(k);
          s.msg = "Wreck located. Dive at its flag.";
        } else s.msg = "No nearby wreck. Search a ? region.";
      }
      break;
    case 6:
      if (home && s.cleared.size === 6) s.sold = true;
      else if (valid) {
        s.cleared.add(j);
        s.msg = "Crystal mined.";
      } else s.msg = "Mine all six deposits before selling.";
      break;
    case 7:
      if (valid) {
        s.miss = [];
        if (s.first < 0) {
          s.first = j;
          s.msg = "Find another " + s.symbols[j];
        } else if (j === s.first) s.msg = "Choose another tile.";
        else {
          let a = s.first;
          s.first = -1;
          if (s.symbols[j] === s.symbols[a]) {
            s.cleared.add(a);
            s.cleared.add(j);
            s.msg = "Match!";
          } else {
            s.miss = [a, j];
            s.msg = s.symbols[a] + " and " + s.symbols[j] + " — try again.";
          }
        }
      }
      break;
    case 8:
      if (valid) {
        s.cleared.add(j);
        s.msg = "Tower lit.";
      } else {
        s.jump = !s.jump;
        s.msg = s.jump ? "Move across a one-tile gap." : "Jump cancelled.";
      }
      break;
    case 9:
      if (valid) {
        s.lights = s.lights.map((v, k) => (Math.abs(k - j) <= 1 ? 1 - v : v));
        s.msg = "Relay states: " + s.lights.join(" ");
      }
      break;
    case 10:
      if (s.carry < 0 && valid) {
        s.carry = j;
        s.msg = "Hiker secured. Head to a green shelter.";
      } else if (s.carry >= 0 && (home || s.extra.includes(s.pos))) {
        s.cleared.add(s.carry);
        s.carry = -1;
        s.msg = "Hiker safe.";
      } else s.msg = s.carry < 0 ? "Find a stranded hiker." : "Reach a green shelter.";
  }
  check();
  draw();
}
function route(to) {
  stopTravel();
  if (s.paused || s.done) return;
  let prev = new Map([[s.pos, null]]),
    queue = [s.pos];
  for (let p of queue) {
    if (p === to) break;
    for (let j = 0; j < 4; j++) {
      let n = p + D[j],
        jump = false;
      if (id === 8 && !s.land.has(n)) {
        n += D[j];
        jump = true;
      }
      if (
        prev.has(n) ||
        dist(p, n) > 2 ||
        (!s.land.has(n) && !(id === 6 && X(n) > 0 && X(n) < W - 1 && Y(n) > 0 && Y(n) < H - 1))
      )
        continue;
      prev.set(n, [p, j, jump]);
      queue.push(n);
    }
  }
  if (!prev.has(to)) {
    s.msg = "No path to that tile.";
    return draw();
  }
  let path = [];
  while (to !== s.pos) {
    let [p, j, jump] = prev.get(to);
    path.push([j, jump]);
    to = p;
  }
  s.atlas = false;
  s.boost = false;
  draw();
  if (!path.length) return;
  timer = setInterval(() => {
    let [j, jump] = path.pop();
    if (id === 1 && !s.cloak && guard(s.pos + D[j])) {
      stopTravel();
      s.msg = "Patrol ahead. Cloak and retry.";
      draw();
      return;
    }
    s.jump = jump;
    move(j, true);
    if (!path.length) stopTravel();
  }, 55);
}
$("#map").onclick = (e) => {
  let box = e.target.getBoundingClientRect(),
    x = (((e.clientX - box.left) * 800) / box.width - view.x) / view.size,
    y = (((e.clientY - box.top) * 544) / box.height - view.y) / view.size;
  if (x < 0 || x >= W || y < 0 || y >= H) return;
  let p = Math.floor(x) + Math.floor(y) * W;
  if (s.atlas) {
    let j = zone(p);
    p = dist(p, s.secrets[j]) <= 2 ? s.secrets[j] : centers[j];
  }
  route(p);
};
$("#back").onclick = () => {
  stopTravel();
  if (history.state?.fromMenu) history.back();
  else {
    history.replaceState(null, "", location.href.split("#")[0]);
    menu();
  }
};
$("#restart").onclick = () => init(id, s.seed, history.state.token, s.level);
$("#fresh").onclick = () => init(id, Date.now() >>> 0, history.state.token, s.level);
$("#look").onclick = () => {
  stopTravel();
  s.atlas = !s.atlas;
  draw();
};
$("#action").onclick = action;
$("#pause").onclick = () => {
  stopTravel();
  s.paused = !s.paused;
  draw();
};
document.querySelectorAll("[data-dir]").forEach((b) => (b.onclick = () => move(+b.dataset.dir)));
onkeydown = (e) => {
  if (!$("#home").hidden || e.altKey || e.ctrlKey || e.metaKey) return;
  let k = e.key.toLowerCase(),
    dir = ["arrowright", "arrowdown", "arrowleft", "arrowup", "d", "s", "a", "w"].indexOf(k);
  if (dir >= 0) {
    e.preventDefault();
    move(dir % 4);
  }
  if (k === " " && !e.target.matches("button:focus-visible")) {
    e.preventDefault();
    if (!e.repeat) action();
  }
  if (k === "escape" && !e.repeat) $("#pause").click();
};
