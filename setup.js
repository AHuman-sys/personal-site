const setupItems = {
  desk: "Height-adjustable desk · Temu",
  lamp: "IKEA FORSA lamp",
  phone: "CMF Phone 2 Pro · Orange",
  earbuds: "CMF Buds 2 · Orange",
  mat: "World map mousepad · Amazon",
  keyboard: "Akko 5070B\nGateron Milky switches · AliExpress keycaps",
  mouse: "Razer DeathAdder Essential",
  monitor: "LG 24-inch 144 Hz monitor",
  pc: "Dell OptiPlex 7060\nCPU · Intel Core i5-8500\nGPU · Intel UHD Graphics 630 (integrated)\nRAM · 32 GB DDR4",
  chair: "Gaming chair · JYSK"
};

function setupSection() {
  const item = (id, drawing) => `<g class="setup-item" data-item="${id}" tabindex="0" role="img" aria-label="${escapeHTML(setupItems[id].replace(/\n/g, ". "))}">${drawing}</g>`;
  // Project each key onto the same plane as the keyboard top.
  function keyPoint(u, v) {
    return [355 - 13 * v + u * (184 + 32 * v), 294 + 32 * v];
  }
  const keys = Array.from({ length: 4 }, (_, row) =>
    Array.from({ length: 12 }, (_, col) => {
      const u = col / 12 + .009, v = row / 4 + .035;
      const corners = [[u,v],[u+.062,v],[u+.062,v+.16],[u,v+.16]]
        .map(([x,y]) => keyPoint(x,y).map(n => n.toFixed(1)).join(",")).join(" ");
      return `<polygon points="${corners}"/>`;
    }).join("")
  ).join("");
  return `<section class="setup-section" id="desk-setup" aria-labelledby="setup-title">
    <div class="setup-content">
      <h2 id="setup-title">Desk setup</h2>
      <div class="setup-figure">
        <svg class="desk-drawing" viewBox="0 0 800 520" aria-label="Outlined illustration of Felix’s desk setup">
          ${item("desk", `
            <path class="surface" d="M92 263H699L751 339H48Z"/>
            <path class="surface" d="M78 452l24-40h20l-24 40Z M695 452l-24-40h20l24 40Z"/>
            <path class="surface" d="M78 452v5h20l24-40v-5 M715 452v5h-20l-24-40v-5"/>
            <path class="surface" d="M95 349h10v83H95Z M688 349h10v83h-10Z"/>
            <path class="fine" d="M102 349v79 M691 349v79"/>
            <path class="surface" d="M48 339v10h703v-10"/>
          `)}
          ${item("mat", `
            <path class="surface" d="M304 283h292l35 48H282Z"/>
            <g class="fine"><path d="m307 295 17-6 22 3 10 5-9 5-11 1-8 9-9-5-4-7Z M350 309l11-3 9 5-8 12-6 3-1-9Z M392 296l18-7 19 3 13-3 24 6 14-1 16 6-13 6-17-2-12 9-13-7-10-7-13 4-10-4Z M493 312l16-5 14 5-4 8-18 2Z"/></g>
          `)}
          ${item("lamp", `
            <path class="surface" d="M109 275v5a30 7 0 0 0 60 0v-5Z"/>
            <ellipse class="surface" cx="139" cy="275" rx="30" ry="7"/>
            <path class="surface" d="m135 272 19-64-32-53 5-3 34 55-20 66Z"/>
            <circle class="surface" cx="157" cy="208" r="5"/>
            <path class="surface" d="M109 146q14-13 27 1l14 22-38 15-12-24q-2-8 9-14Z"/>
            <path d="m112 184 38-15"/>
          `)}
          ${item("monitor", `
            <path class="surface" d="M410 232h21v29l28 5v5h-77v-5l28-5Z"/>
            <rect class="surface" x="283" y="80" width="270" height="155" rx="5"/>
            <rect x="290" y="87" width="256" height="137" rx="2"/>
            <path d="M412 229h12"/>
          `)}
          ${item("pc", `<g transform="translate(-10 38)">
            <path class="surface" d="M698 139l-18-12h-57v130l18 13h57Z"/>
            <path d="M698 139h-57l-18-12 M641 139v131"/>
            <rect x="650" y="149" width="38" height="10" rx="2"/>
            <circle cx="680" cy="169" r="3"/>
            <path class="fine" d="M651 188h37 M651 203h37 M651 218h37 M651 233h37"/>
          </g>`)}
          ${item("phone", `
            <path class="surface" d="m188 282 23-8 27 32-24 11q-3 1-6-3l-22-27q-2-3 2-5Z"/>
            <path class="fine" d="m193 285 16-6 22 26-18 7Z"/>
          `)}
          ${item("earbuds", `
            <path class="surface" d="M247 278q16-10 33 0l4 10q0 11-21 12-21-1-21-12Z"/>
            <path d="M244 284q19 8 38 0"/>
          `)}
          ${item("keyboard", `
            <path class="surface" d="M355 294h184l16 32v7H342v-7Z"/>
            <path d="M342 326h213 M539 294v5l16 27"/>
            <g class="fine">${keys}</g>
          `)}
          ${item("mouse", `
            <path class="surface" d="M568 295q12-8 21 3 10 12 9 21-4 8-18 6-9-5-15-17-3-8 3-13Z"/>
            <path d="m574 294 9 13"/>
          `)}
          ${item("chair", `
            <path class="surface" d="M395 465h10v25h-10Z"/>
            <path class="surface" d="M400 486l-38 15 2 5 36-12 36 12 3-5-39-15Z"/>
            <path d="M400 494v15 M359 507h10 M432 507h10 M395 512h10"/>
            <path class="surface" d="M363 433q-8 9-5 20 2 9 14 13l28 8 34-10q13-4 12-15l-5-14Z"/>
            <path class="surface" d="M370 446l-8-66q-2-21 17-28 21-8 42 0 19 7 17 28l-8 66q-2 14-17 17h-28q-13-2-15-17Z"/>
            <path class="fine" d="M376 434l-7-53q-2-17 14-23 17-6 34 0 16 6 14 23l-7 53q-2 13-15 15h-18q-12-2-15-15Z"/>
            <path class="surface" d="M363 437l-13-15q-4-4-8-1l-2 3 13 22q4 5 14 5Z M437 437l13-15q4-4 8-1l2 3-13 22q-4 5-14 5Z"/>
          `)}
        </svg>
        <div class="setup-tooltip" role="status" hidden></div>
      </div>
    </div>
  </section>`;
}
function initSetup() {
  const figure = document.querySelector(".setup-figure");
  if (!figure) return;
  const tip = figure.querySelector(".setup-tooltip");
  let active = null;
  function showTip(el) {
    active?.classList.remove("active");
    active = el;
    el.classList.add("active");
    const bounds = el.getBoundingClientRect(), parent = figure.getBoundingClientRect();
    tip.textContent = setupItems[el.dataset.item];
    tip.hidden = false;
    const center = bounds.left + bounds.width / 2 - parent.left;
    tip.style.left = Math.max(8, Math.min(center - tip.offsetWidth / 2, parent.width - tip.offsetWidth - 8)) + "px";
    tip.style.top = Math.max(4, bounds.top - parent.top - tip.offsetHeight - 8) + "px";
  }
  function hideTip(el) {
    if (active !== el) return;
    el.classList.remove("active");
    active = null;
    tip.hidden = true;
  }
  figure.querySelectorAll(".setup-item").forEach(el => {
    el.addEventListener("pointerenter", () => showTip(el));
    el.addEventListener("pointerleave", () => hideTip(el));
    el.addEventListener("focus", () => showTip(el));
    el.addEventListener("blur", () => hideTip(el));
    el.addEventListener("click", () => showTip(el));
    el.addEventListener("keydown", event => { if (event.key === "Escape") hideTip(el); });
  });
  figure.addEventListener("pointerleave", () => { if (active) hideTip(active); });
}
