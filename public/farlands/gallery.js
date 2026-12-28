let won = [];
try {
  won = JSON.parse(localStorage.farlands || "[]");
} catch {}
function rng(seed) {
  return () => (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296;
}
function menu() {
  delete document.body.dataset.world;
  $("#home").hidden = false;
  $("#play").hidden = true;
  $("#grid").replaceChildren();
  $("#score").textContent = medals.length + " / 55 LEVELS";
  worlds.forEach(([name, rule], i) => {
    let card = document.createElement("button");
    card.className = "card";
    card.innerHTML =
      "<canvas></canvas><div><b>" +
      (genres[i].toUpperCase() + " · " + medals.filter((m) => Math.floor(m / 5) === i).length + "/5") +
      "</b><strong>" +
      name +
      "</strong><span>" +
      rule +
      "</span></div>";
    art(card.firstChild, i);
    card.onclick = () => openWorld(i);
    $("#grid").append(card);
  });
  scrollTo(0, 0);
}
