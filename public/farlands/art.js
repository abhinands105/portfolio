// World illustrations use a shared set of vector brushes.
function brushes(c) {
  function oval(x, y, w, h, color, angle = 0) {
    c.fillStyle = color;
    c.beginPath();
    c.ellipse(x, y, w, h, angle, 0, Math.PI * 2);
    c.fill();
  }
  function path(color, ...p) {
    c.beginPath();
    c.moveTo(p[0], p[1]);
    for (let j = 2; j < p.length; j += 2) c.lineTo(p[j], p[j + 1]);
    c.fillStyle = color;
    c.fill();
  }
  function bar(x, y, w, h, color) {
    c.fillStyle = color;
    c.fillRect(x, y, w, h);
  }
  function line(color, width, ...p) {
    c.beginPath();
    c.moveTo(p[0], p[1]);
    for (let j = 2; j < p.length; j += 2) c.lineTo(p[j], p[j + 1]);
    c.strokeStyle = color;
    c.lineWidth = width;
    c.stroke();
  }
  return [oval, path, bar, line];
}
function art(canvas, i) {
  canvas.width = 720;
  canvas.height = 324;
  const c = canvas.getContext("2d"),
    [o, p, b, l] = brushes(c),
    r = rng(i + 13);
  c.scale(2, 2);
  const sky = [
    "#34a998",
    "#251329",
    "#1163a7",
    "#0c092b",
    "#158cce",
    "#1badcf",
    "#ad413d",
    "#261557",
    "#489ae7",
    "#161d27",
    "#395870",
  ][i];
  const sun = [
    "#fff5b4",
    "#ff5837",
    "#cffaff",
    "#6b4194",
    "#ffdf91",
    "#021a42",
    "#ffbb54",
    "#f485aa",
    "#ffe2bb",
    "#743834",
    "#ffbd89",
  ][i];
  const grad = c.createLinearGradient(0, 0, 0, 155);
  grad.addColorStop(0, sky);
  grad.addColorStop(1, sun);
  b(0, 0, 360, 162, grad);
  const dark = "#151d32",
    white = "#ffefbf";
  if ([1, 3, 7, 9].includes(i)) for (let j = 0; j < 100; j++) o(r() * 360, r() * 162, r() * 1.2, 1, "#fff9");
  if (![3, 5, 9].includes(i)) o(241, 55, 32, 32, white);
  function pine(x, y, h, color) {
    p(color, x - h * 0.25, y, x, y - h, x + h * 0.25, y);
  }
  function cloud(x, y) {
    for (let j = 0; j < 5; j++) o(x + 15 * j, y, 18, 7 + 12 * Math.sin(j * 0.8), "#fff9");
  }
  switch (i) {
    case 0:
      for (let j = 0; j < 3; j++) o(j * 152, 165, 160, 85 + j * 8, ["#419965", "#7bc35b", "#389260"][j]);
      b(122, 70, 68, 50, "#ffe198");
      p("#c04739", 110, 75, 155, 38, 202, 75);
      b(147, 92, 16, 28, "#5a3441");
      for (let x of [26, 69, 298, 333]) {
        b(x, 61, 8, 80, "#6b4037");
        o(x, 65, 32, 42, "#176153");
        o(x + 6, 52, 24, 27, "#59aa52");
      }
      for (let j = 0; j < 55; j++) o(r() * 360, 131 + r() * 32, 3, 3, j % 2 ? white : "#f08a62");
      break;
    case 1:
      for (let j = 0; j < 15; j++) {
        let x = j * 27,
          y = 65 + r() * 65;
        b(x, y, 30, 160, dark);
        p(dark, x, y, x + 12, y - 35, x + 30, y);
        b(x + 12, y + 5, 4, 16, "#ff7b36");
      }
      b(125, 43, 101, 124, "#211727");
      o(176, 114, 24, 43, "#ff6c28");
      b(152, 114, 48, 50, "#ff6c28");
      p("#ffca56", 174, 98, 184, 129, 168, 161, 155, 161);
      break;
    case 2:
    case 10:
      for (let j = 0; j < 6; j++) {
        let x = 80 * j - 30,
          y = 15 + r() * 54;
        p("#345377", x - 95, 143, x, y, x + 100, 143);
        p("#edfaff", x - 46, y + 57, x, y, x + 44, y + 52, x + 11, y + 39, x - 4, y + 52, x - 7, y + 33);
        p("#a6cbe9", x, y, x + 100, 143, x + 40, 143);
      }
      if (i === 2) {
        b(0, 120, 360, 44, "#c9f4fb");
        p("#367cbb", 126, 162, 200, 115, 232, 115, 272, 162);
        for (let x of [125, 260]) {
          b(x, 86, 3, 60, dark);
          b(x, 86, 24, 14, "#fd513c");
        }
      } else {
        for (let j = 0; j < 30; j++) pine(j * 13, 164, 22 + r() * 60, "#173943");
        l("#242735", 2, 0, 15, 360, 82);
        b(168, 48, 3, 15, dark);
        b(151, 61, 38, 25, "#dc4935");
        b(155, 65, 30, 12, "#ffe2b3");
      }
      break;
    case 3:
      o(255, 61, 57, 57, "#ee977f");
      o(244, 54, 52, 52, "#bd6599");
      o(255, 61, 95, 14, "#ffe7aeaa", -0.3);
      o(55, 139, 78, 69, "#4b4395");
      p("#fdf8ed", 77, 92, 168, 46, 124, 94, 92, 101);
      p("#726bca", 101, 89, 168, 46, 119, 103);
      p("#ff9f4d", 81, 95, 35, 119, 92, 100);
      break;
    case 4:
      b(0, 94, 360, 70, "#138a97");
      for (let j = 0; j < 56; j++) b(r() * 360, 94 + r() * 67, 20, 2, "#b4f2d5aa");
      p("#562f38", 94, 111, 234, 111, 209, 135, 119, 135);
      b(158, 25, 4, 92, dark);
      p(white, 152, 34, 152, 104, 96, 104);
      p("#ff7550", 167, 47, 219, 103, 167, 103);
      for (let j = 0; j < 6; j++) o(34, 44, 44, 8, "#174c49", j * 0.55);
      l("#174c49", 8, 12, 151, 38, 44);
      break;
    case 5:
      for (let x = 30; x < 355; x += 75) p("#bdfefe22", x, 0, x + 23, 0, x - 12, 162, x - 84, 162);
      for (let x of [52, 94, 134, 286]) {
        b(x, 76, 24, 93, "#163c59");
        b(x - 6, 65, 36, 14, "#265877");
      }
      o(202, 73, 41, 19, "#ffb937");
      o(221, 71, 12, 12, dark);
      o(224, 69, 7, 7, "#8de9fa");
      b(192, 45, 6, 14, "#ffb937");
      for (let j = 0; j < 25; j++) o(r() * 360, r() * 162, 3, 3, "#b6faff66");
      break;
    case 6:
      for (let j = 0; j < 5; j++) {
        let x = j * 89 - 20,
          y = 30 + r() * 65;
        p("#a04630", x - 33, 160, x, y, x + 42, y, x + 79, 160);
        b(x, y, 42, 9, "#f78b42");
      }
      p("#512936", 0, 85, 130, 150, 260, 138, 360, 98, 360, 162, 0, 162);
      for (let x of [67, 90, 112]) p("#56ece8", x, 144, x - 12, 110, x + 3, 77 + r() * 26, x + 13, 116);
      break;
    case 7:
      for (let j = 0; j < 28; j++) {
        let x = r() * 360,
          y = r() * 110;
        if (x > 118 && x < 284) continue;
        b(x, y, 7, 170, dark);
        o(x, y, 42, 26, j % 2 ? "#713374" : "#b85088");
      }
      for (let x of [134, 220]) b(x, 78, 8, 88, dark);
      b(110, 67, 144, 12, dark);
      b(122, 90, 118, 6, dark);
      for (let j = 0; j < 60; j++) o(r() * 360, r() * 162, 3, 1.5, "#ffc3dc", j);
      break;
    case 8:
      for (let j = 0; j < 9; j++) cloud(r() * 350, r() * 160);
      for (let [x, y] of [
        [65, 96],
        [184, 62],
        [300, 114],
      ]) {
        p("#655978", x - 47, y, x + 47, y, x - 7, y + 56);
        o(x, y, 48, 11, "#89cb64");
        b(x - 8, y - 30, 16, 30, white);
        p("#cb5743", x - 15, y - 29, x, y - 48, x + 15, y - 29);
      }
      break;
    case 9:
      for (let j = 0; j < 13; j++) {
        let x = r() * 360,
          y = 12 + r() * 140;
        l("#f58841", 2, x, y, x + 40, y, x + 62, y + 22, x + 120, y + 22);
        o(x, y, 5, 5, "#ffe291");
      }
      b(136, 36, 88, 88, "#fba24a");
      b(141, 41, 78, 78, dark);
      p("#ffd360", 190, 47, 156, 84, 178, 84, 165, 111, 204, 74, 182, 74);
  }
}
const [ellipse, poly, box, stroke] = brushes(gPlaceholder());
function gPlaceholder() {
  return document.querySelector("#map").getContext("2d");
}
function tile(x, y, p, walk, r) {
  const u = X(p) % 16,
    v = Y(p) % 16,
    road = u === 8 || v === 8;
  g.save();
  g.translate(x, y);
  if (walk) {
    if (id === 0 || id === 7 || id === 10) {
      if (road) box(0, 0, 40, 40, ["#bf965d", "#8e598a", "#998469"][id === 0 ? 0 : id === 7 ? 1 : 2]);
      for (let k = 0; k < 5; k++)
        ellipse(r() * 40, r() * 40, 2, 1.1, road ? "#ffeda444" : id === 7 ? "#ffadeb" : "#b0e87577", r() * 3);
    } else if (id === 1) {
      box(1, 1, 38, 38, "#804346");
      box(3, 4, 34, 34, "#4e343b");
      if (guard(p)) box(0, 0, 40, 40, "#ff2727bb");
    } else if (id === 2) {
      box(0, 0, 40, 40, "#4386ac");
      if (road) box(0, 0, 40, 40, "#92d6ec");
      if (u === 8) box(18, 8, 4, 24, "#fff9");
      if (v === 8) box(8, 18, 24, 4, "#fff9");
    } else if (id === 3) {
      box(0, 0, 40, 40, "#191637");
      ellipse(40 * r(), 40 * r(), 1.2, 1.2, "#fff");
      if (road) ellipse(20, 20, 2, 2, "#ae8aff");
    } else if (id === 4 || id === 5) {
      if (id === 4) stroke("#93fbf988", 1.5, 7, 22, 14, 19, 23, 22, 31, 19);
      else {
        ellipse(r() * 40, r() * 40, 3, 3, "#93fafa55");
        if (road) box(0, 0, 40, 40, "#5ce4f019");
      }
    } else if (id === 6) {
      for (let k = 0; k < 4; k++) box(33 * r(), 39 * r(), 7, 2, "#f9bc6e66");
    } else if (id === 8) {
      if (!s.land.has(p + W)) {
        box(0, 28, 40, 12, "#574c72");
        box(0, 25, 40, 5, "#b2d96d");
      }
      if (road) ellipse(20, 20, 12, 7, "#b6dc87");
    } else {
      box(0, 0, 40, 40, "#19252d");
      if (u === 8) box(17, 0, 6, 40, "#d08b46");
      if (v === 8) box(0, 17, 40, 6, "#d08b46");
      if (!road) stroke("#38626a", 2, 0, 10, 12, 10, 22, 20, 40, 20);
    }
    if (s.trail.has(p)) ellipse(20, 20, 3, 3, "#fff9");
  } else {
    switch (id) {
      case 0:
      case 7:
        for (let k = 0; k < 4; k++) {
          let a = 11 + (k % 2) * 18,
            b = 12 + Math.floor(k / 2) * 16;
          ellipse(a, b, 13, 12, id ? "#702f71" : "#164d39");
          ellipse(a - 2, b - 4, 11, 9, id ? "#cb65a3" : "#559b49");
          ellipse(a - 4, b - 7, 6, 4, id ? "#ffb0cf" : "#94ce59");
        }
        break;
      case 1:
        box(0, 0, 40, 40, "#230f1a");
        stroke("#d74922", 6, 0, 5, 22, 18, 13, 30, 40, 39);
        stroke("#ffbe4a", 2, 0, 5, 22, 18, 13, 30, 40, 39);
        break;
      case 2:
      case 10:
        poly(id === 2 ? "#cfeefa" : "#63758b", 0, 40, 4, 17, 19, 0, 40, 32, 40, 40);
        poly("#fff", 4, 17, 19, 0, 31, 19, 17, 13, 14, 19);
        poly(id === 2 ? "#85bddf" : "#38465b", 19, 0, 40, 32, 40, 40, 24, 40);
        break;
      case 3:
        ellipse(20, 20, 19, 18, "#655481");
        ellipse(18, 17, 16, 14, "#9780ae");
        ellipse(12, 12, 6, 4, "#544667");
        ellipse(23, 23, 4, 5, "#63507d");
        break;
      case 4:
        ellipse(20, 20, 23, 21, "#ffd67d");
        ellipse(19, 18, 16, 14, "#52ae59");
        for (let k = 0; k < 5; k++) ellipse(18, 15, 16, 3, "#175d45", k * 0.7);
        break;
      case 5:
        box(0, 0, 40, 40, "#09283d");
        for (let k = 0; k < 4; k++)
          stroke(k % 2 ? "#ea6581" : "#ed955b", 4, 19, 40, 20, 26, 7 + k * 8, 17, 5 + k * 9, 4 + r() * 10);
        break;
      case 6:
        box(0, 0, 40, 40, "#593338");
        poly("#c46c3b", 0, 26, 3, 6, 31, 0, 40, 13, 34, 29, 9, 34);
        poly("#ffab5b", 3, 6, 31, 0, 40, 13, 14, 16);
        break;
      case 8:
        box(0, 0, 40, 40, "#66aedb");
        if (r() < 0.32) ellipse(18, 19, 22, 10, "#ffffffaa");
        break;
      case 9:
        box(1, 1, 38, 38, "#8a5430");
        box(4, 4, 32, 32, "#302a31");
        for (let k = 0; k < 4; k++) box(9, 8 + k * 7, 22, 3, "#eaa461");
    }
  }
  g.restore();
}
