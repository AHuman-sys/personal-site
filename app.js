const main = document.querySelector("#main");
const overlay = document.querySelector(".transition");
const reducedMotion = matchMedia("(prefers-reduced-motion: reduce)");
const escapeHTML = value => String(value).replace(/[&<>"']/g, c => ({
  "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
})[c]);
const posts = [...siteContent.posts].sort((a, b) => b.date.localeCompare(a.date));
const dateLabel = date => new Intl.DateTimeFormat("en", {
  month: "short", day: "2-digit", year: "numeric", timeZone: "UTC"
}).format(new Date(date + "T12:00:00Z"));

function setTheme(theme) {
  document.documentElement.dataset.theme = theme;
  document.querySelector("#site-icon").href = "assets/tab-" + theme + ".png";
  document.querySelectorAll("[data-theme-choice]").forEach(button => {
    button.setAttribute("aria-pressed", String(button.dataset.themeChoice === theme));
  });
  document.querySelector('meta[name="theme-color"]').content = theme === "dark" ? "#202020" : "#F2F0E9";
  try { localStorage.setItem("theme", theme); } catch {}
}
document.querySelectorAll("[data-theme-choice]").forEach(button => {
  button.addEventListener("click", () => setTheme(button.dataset.themeChoice));
});
setTheme(document.documentElement.dataset.theme === "dark" ? "dark" : "light");

// Six equal square faces form the outlined cube.
const cubeFaces = [
  { n: [0, 0, 1], u: [1, 0, 0], v: [0, 1, 0] },
  { n: [0, 0, -1], u: [-1, 0, 0], v: [0, 1, 0] },
  { n: [1, 0, 0], u: [0, 0, -1], v: [0, 1, 0] },
  { n: [-1, 0, 0], u: [0, 0, 1], v: [0, 1, 0] },
  { n: [0, -1, 0], u: [1, 0, 0], v: [0, 0, 1] },
  { n: [0, 1, 0], u: [1, 0, 0], v: [0, 0, -1] }
];
function cubeGeometry(time = 0) {
  const yaw = .65 + time * .48;
  const pitch = -.28 + .62 * Math.sin(time * .48);
  const cx = 90 + 5 * Math.sin(time * .7);
  const cy = 80 + 3 * Math.cos(time * .85);
  function rotate([x, y, z]) {
    const rx = x * Math.cos(yaw) + z * Math.sin(yaw);
    const rz = -x * Math.sin(yaw) + z * Math.cos(yaw);
    return [rx, y * Math.cos(pitch) - rz * Math.sin(pitch),
      y * Math.sin(pitch) + rz * Math.cos(pitch)];
  }
  return cubeFaces.map(face => {
    const corners = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([u, v]) => {
      const p = rotate(face.n.map((n, i) => n + u * face.u[i] + v * face.v[i]));
      return [cx + 30 * p[0], cy + 30 * p[1]];
    });
    const path = corners.map(([x, y], i) => (i ? "L" : "M") + x.toFixed(2) + " " + y.toFixed(2)).join(" ") + " Z";
    return { path, visible: rotate(face.n)[2] > 0 };
  });
}
function cubeDrawing() {
  return cubeGeometry().map(({ path, visible }) =>
    `<path class="die-edge" d="${path}" visibility="${visible ? "visible" : "hidden"}"/>`
  ).join("");
}
function cubeGraphic() {
  const traces = [
    "M-9 68 V39 L23 7 H67 L82 -8 H135 L174 31 V51 L155 70 H137 L117 50 H37 L15 72 Z",
    "M188 77 V112 L157 143 H118 L101 160 H51 L12 121 V102 L30 84 H47 L68 105 H147 L169 83 Z",
    "M1 83 L21 63 H40 L57 80 L39 98 H19 L1 83 Z",
    "M-12 108 L20 140 H44 L62 160 H117 L134 143 H159 L190 112 V91 L162 118 H140 L119 140 H68 L49 121 H25 L0 96 Z",
    "M10 54 L33 31 H57 L74 14 H117 L138 35 H155 L182 62 L166 78 H147 L124 55 H55 L34 76 H21 Z"
  ];
  return `<svg class="cube-art" viewBox="-20 -18 220 196" aria-hidden="true">
    <g class="cube-traces">${traces.map((d, i) => `<path class="trace trace-${i}" pathLength="100" d="${d}"/>`).join("")}</g>
    <g class="cube-body">${cubeDrawing()}</g>
  </svg>`;
}
function postRows(items) {
  return `<div class="post-list">${items.map(post => `
    <a class="post-row" href="#/blog/${encodeURIComponent(post.slug)}">
      <time class="post-date" datetime="${escapeHTML(post.date)}">${dateLabel(post.date)}</time>
      <div><div class="post-title">${escapeHTML(post.title)}</div>
      <p class="post-description">${escapeHTML(post.description)}</p></div>
    </a>`).join("")}</div>`;
}
function footer() {
  return `<footer class="footer"><span>© ${new Date().getFullYear()} ${escapeHTML(siteContent.name)}</span></footer>`;
}
// A small batch of traces appears every two seconds on the landing page.
const landingRoutes = [
  "M8 58 H34 L53 39 H87 L104 22 H148",
  "M8 24 H42 L62 44 H98 L119 65 H150",
  "M8 48 H27 L44 31 H72 L88 47 H116 L136 27 H152",
  "M10 60 H40 L57 43 H92 L109 26 H139 L151 14",
  "M8 35 H27 L42 50 H63 L84 29 H117 L131 15 H151",
  "M9 65 H36 L54 47 H78 L95 64 H123 L149 38"
];
let landingTraceTimer = 0;
function landingTraces() {
  return `<div class="landing-traces" aria-hidden="true"></div>`;
}
function stopLandingTraces() {
  clearInterval(landingTraceTimer);
  landingTraceTimer = 0;
}
function startLandingTraces() {
  const layer = document.querySelector(".landing-traces");
  if (!layer || reducedMotion.matches) return;
  function addBatch() {
    if (!layer.isConnected) { stopLandingTraces(); return; }
    const bounds = layer.getBoundingClientRect();
    const top = Math.max(0, -bounds.top);
    const bottom = Math.min(bounds.height, innerHeight - bounds.top);
    if (bottom <= top) return;
    for (let i = 0; i < 3; i++) {
      const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
      const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
      svg.setAttribute("viewBox", "0 0 160 80");
      svg.classList.add("landing-trace");
      const side = i === 0 ? 8 + Math.random() * 18 : i === 1 ? 74 + Math.random() * 18 : 8 + Math.random() * 84;
      svg.style.setProperty("--x", side + "%");
      svg.style.setProperty("--y", (top + (i + .2 + Math.random() * .6) / 3 * (bottom - top)) + "px");
      svg.style.setProperty("--flip", Math.random() < .5 ? "-1" : "1");
      path.setAttribute("pathLength", "100");
      path.setAttribute("d", landingRoutes[Math.floor(Math.random() * landingRoutes.length)]);
      svg.appendChild(path);
      layer.appendChild(svg);
      path.addEventListener("animationend", () => svg.remove(), { once: true });
    }
  }
  addBatch();
  landingTraceTimer = setInterval(addBatch, 2000);
}
function glowingName() {
  return Array.from(siteContent.name, letter => letter === " " ? " " :
    `<span class="name-letter" aria-hidden="true">${escapeHTML(letter)}</span>`
  ).join("");
}
function homePage() {
  return `<div class="landing-page">${landingTraces()}<section class="hero" aria-labelledby="home-title">
    <a class="side-link left" aria-label="Blog" href="#/blog"><span class="side-title">Blog</span></a>
    <div class="hero-center">
      <h1 id="home-title" tabindex="-1" aria-label="${escapeHTML(siteContent.name)}">${glowingName()}</h1>
      <div class="cube-wrap">${cubeGraphic()}</div>
    </div>
    <a class="side-link right" aria-label="About" href="#/about"><span class="side-title">About</span></a>
    <button class="scroll-cue" type="button" id="scroll-cue" aria-label="Scroll to About"><span aria-hidden="true">↓</span></button>
  </section>
  <div class="home-sections"><div class="content">
    <section class="home-section" id="home-about">
      <h2>About</h2>
      <p class="about-copy">${escapeHTML(siteContent.aboutIntro)}</p>
      <a class="text-link" href="#/about">Read more</a>
    </section>
    <section class="home-section">
      <div class="section-heading"><h2>Recent posts</h2><a class="text-link" href="#/blog">All posts</a></div>
      ${postRows(posts.slice(0, 3))}
    </section>
  </div>${footer()}</div></div>`;
}
function innerPage(label, title, body, back = "#/", backText = "Home", homeSide = "") {
  const edgeLink = homeSide
    ? `<a class="side-link ${homeSide}" aria-label="Home" href="#/"><span class="side-title">Home</span></a>`
    : "";
  const backLink = homeSide ? "" : `<a class="back-link" href="${back}">← ${escapeHTML(backText)}</a>`;
  return `<article class="inner-page">${edgeLink}<div class="content">
    ${backLink}
    ${label ? `<div class="section-index">${escapeHTML(label)}</div>` : ""}
    <h1 class="page-title" tabindex="-1">${escapeHTML(title)}</h1>
    ${body}</div></article>${footer()}`;
}
function render() {
  stopLandingTraces();
  const route = location.hash.slice(1) || "/";
  let title = "Personal site";
  if (route === "/") {
    main.innerHTML = homePage();
    startLandingTraces();
    document.querySelector("#scroll-cue").addEventListener("click", () => {
      document.querySelector("#home-about").scrollIntoView({ behavior: reducedMotion.matches ? "instant" : "smooth" });
    });
  } else if (route === "/about") {
    title = "About";
    main.innerHTML = innerPage("", "About", `<div class="prose">${siteContent.about.map(p => "<p>" + escapeHTML(p) + "</p>").join("")}</div>
      <button class="scroll-cue about-scroll" type="button" aria-label="Scroll to desk setup">↓</button>`, "#/", "Home", "left");
    const article = main.querySelector(".inner-page");
    article.classList.add("about-intro");
    article.insertAdjacentHTML("afterend", setupSection());
    initSetup();
    main.querySelector(".about-scroll").addEventListener("click", () => {
      snapHomeTo(document.querySelector("#desk-setup").offsetTop);
    });
  } else if (route === "/blog") {
    title = "Blog";
    main.innerHTML = innerPage("", "Blog", postRows(posts), "#/", "Home", "right");
  } else {
    let slug = "";
    try { slug = decodeURIComponent(route.replace(/^\/blog\//, "")); } catch {}
    const post = route.startsWith("/blog/") && posts.find(p => p.slug === slug);
    if (post) {
      title = post.title;
      main.innerHTML = innerPage(dateLabel(post.date), post.title,
        `<div class="prose">${post.paragraphs.map(p => "<p>" + escapeHTML(p) + "</p>").join("")}</div>`, "#/blog", "Blog");
    } else {
      title = "Page not found";
      main.innerHTML = innerPage("404", "Page not found", "<p>This page doesn’t exist.</p>");
    }
  }
  document.title = title + " — " + siteContent.name;
}
// Staggered screen bands create a short, directional digital transition.
const svgNS = "http://www.w3.org/2000/svg";
const bandGroup = document.querySelector("#glitch-bands");
const detailGroup = document.querySelector("#glitch-details");
const bandCount = 14;
const glitchBands = Array.from({ length: bandCount }, (_, i) => {
  const band = document.createElementNS(svgNS, "rect");
  const fragment = document.createElementNS(svgNS, "rect");
  const scan = document.createElementNS(svgNS, "rect");
  const y = i * 1000 / bandCount;
  band.setAttribute("class", "glitch-band");
  band.setAttribute("y", y);
  band.setAttribute("height", 1000 / bandCount + 1);
  fragment.setAttribute("class", i % 3 === 0 ? "glitch-orange" : "glitch-silver");
  fragment.setAttribute("y", y + 9 + (i * 13 % 34));
  fragment.setAttribute("height", i % 3 === 0 ? 4 : 2);
  scan.setAttribute("class", i % 4 === 0 ? "glitch-scan glitch-scan-accent" : "glitch-scan");
  scan.setAttribute("y", y + 1000 / bandCount - 6);
  scan.setAttribute("height", i % 4 === 0 ? 4 : 2);
  bandGroup.appendChild(band);
  detailGroup.append(fragment, scan);
  return { band, fragment, scan };
});
let transitionFrame = 0;
let pendingSideRoute = false;
function stopSideTransition() {
  cancelAnimationFrame(transitionFrame);
  transitionFrame = 0;
  overlay.style.visibility = "hidden";
  overlay.style.opacity = "";
}
function animateSideTransition(direction) {
  stopSideTransition();
  overlay.style.visibility = "visible";
  const start = performance.now();
  // Choose a new arrangement per navigation, then keep it stable during the pass.
  const variations = glitchBands.map(() => ({
    delay: Math.random() * .24,
    y: Math.random() * 48 + 8,
    length: 60 + Math.random() * 220,
    strength: .25 + Math.random() * .35,
    accent: Math.random() < .28
  }));
  glitchBands.forEach(({ scan }, i) => {
    scan.setAttribute("y", i * 1000 / bandCount + variations[i].y);
    scan.setAttribute("height", i % 3 === 0 ? 2 : 1);
    scan.setAttribute("class", variations[i].accent ? "glitch-scan glitch-scan-accent" : "glitch-scan");
  });
  const duration = reducedMotion.matches ? 180 : 680;
  function frame(now) {
    const t = Math.min(1, Math.max(0, (now - start) / duration));
    if (t >= .5 && pendingSideRoute) {
      pendingSideRoute = false;
      showRoute();
    }
    const entering = t < .5;
    const phase = entering ? t * 2 : (t - .5) * 2;
    glitchBands.forEach(({ band, fragment, scan }, i) => {
      const variation = variations[i];
      const delay = variation.delay;
      const p = Math.max(0, Math.min(1, (phase - delay) / (1 - delay)));
      const eased = p * p * (3 - 2 * p);
      const width = 1000 * (entering ? eased : 1 - eased);
      const rightward = direction === "right";
      const anchorLeft = entering ? rightward : !rightward;
      const x = anchorLeft ? 0 : 1000 - width;
      band.setAttribute("x", reducedMotion.matches ? 0 : x);
      band.setAttribute("width", reducedMotion.matches ? 1000 : width + (width > 0 ? 1 : 0));
      const length = Math.min(width, variation.length);
      const edgeX = anchorLeft ? x + width - length : x;
      fragment.setAttribute("x", edgeX);
      fragment.setAttribute("width", reducedMotion.matches ? 0 : length);
      // Hairline streaks span the screen throughout the pass.
      scan.setAttribute("x", 0);
      scan.setAttribute("width", reducedMotion.matches ? 0 : 1000);
      scan.setAttribute("opacity", Math.sin(Math.PI * t) * variation.strength);
    });
    overlay.style.opacity = reducedMotion.matches ? String(Math.sin(Math.PI * t)) : "1";
    if (t < 1) transitionFrame = requestAnimationFrame(frame);
    else stopSideTransition();
  }
  transitionFrame = requestAnimationFrame(frame);
}
function showRoute() {
  cancelAnimationFrame(snapFrame);
  snapFrame = 0;
  snapDirection = 0;
  render();
  window.scrollTo({ top: 0, behavior: "instant" });
  main.querySelector("h1")?.focus({ preventScroll: true });
}
document.addEventListener("click", event => {
  const link = event.target instanceof Element ? event.target.closest(".side-link") : null;
  if (!link || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
  event.preventDefault();
  const target = link.getAttribute("href");
  const direction = link.classList.contains("right") ? "right" : "left";
  stopSideTransition();
  if (location.hash !== target) history.pushState(null, "", target);
  pendingSideRoute = true;
  animateSideTransition(direction);
});
function finishSideTransition() {
  stopSideTransition();
  if (pendingSideRoute) {
    pendingSideRoute = false;
    showRoute();
  }
}
window.addEventListener("pagehide", finishSideTransition);
document.addEventListener("visibilitychange", () => { if (document.hidden) finishSideTransition(); });
// All other links and browser history navigate immediately.
window.addEventListener("hashchange", () => { stopSideTransition(); pendingSideRoute = false; showRoute(); });
render();

// Track the pointer against the rotating faces, including when it stays still.
let cubePointer = null;
function updateCubeHighlight() {
  const body = document.querySelector(".cube-body");
  if (!body) return;
  const hit = cubePointer ? document.elementFromPoint(cubePointer.x, cubePointer.y) : null;
  body.querySelectorAll(".die-edge").forEach(face => {
    face.classList.toggle("is-lit", face === hit);
  });
}
window.addEventListener("pointermove", event => {
  if (event.pointerType === "touch") return;
  cubePointer = { x: event.clientX, y: event.clientY };
  updateCubeHighlight();
}, { passive: true });
function clearCubeHighlight() {
  cubePointer = null;
  updateCubeHighlight();
}
document.addEventListener("pointerout", event => {
  if (!event.relatedTarget) clearCubeHighlight();
});
window.addEventListener("blur", clearCubeHighlight);

// Rotate and gently drift the cube, respecting reduced-motion settings.
let lastCubeFrame = 0;
function animateLanding(now) {
  if (!reducedMotion.matches && now - lastCubeFrame >= 32 && window.scrollY < window.innerHeight) {
    const die = document.querySelector(".cube-body");
    if (die) {
      const geometry = cubeGeometry(now / 1000);
      die.querySelectorAll(".die-edge").forEach((face, i) => {
        face.setAttribute("d", geometry[i].path);
        face.setAttribute("visibility", geometry[i].visible ? "visible" : "hidden");
      });
      updateCubeHighlight();
    }
    lastCubeFrame = now;
  }
  requestAnimationFrame(animateLanding);
}
requestAnimationFrame(animateLanding);

// Snap between the two home sections while allowing longer content to scroll.
let snapFrame = 0;
let snapDirection = 0;
function snapHomeTo(destination) {
  cancelAnimationFrame(snapFrame);
  const start = window.scrollY;
  const target = Math.max(0, Math.min(destination, document.documentElement.scrollHeight - innerHeight));
  snapDirection = Math.sign(target - start);
  const duration = reducedMotion.matches ? 0 : 260;
  const began = performance.now();
  function frame(now) {
    const t = duration ? Math.min(1, (now - began) / duration) : 1;
    const eased = 1 - (1 - t) ** 3;
    window.scrollTo({ top: start + (target - start) * eased, behavior: "instant" });
    if (t < 1) snapFrame = requestAnimationFrame(frame);
    else {
      window.scrollTo({ top: target, behavior: "instant" });
      snapFrame = 0;
      snapDirection = 0;
    }
  }
  snapFrame = requestAnimationFrame(frame);
}
window.addEventListener("wheel", event => {
  const hero = document.querySelector(".hero, .about-intro");
  if (!hero || event.ctrlKey || !event.deltaY || Math.abs(event.deltaX) > Math.abs(event.deltaY)) return;
  const direction = Math.sign(event.deltaY);
  const boundary = hero.offsetHeight;
  const y = window.scrollY;
  if (snapFrame) {
    event.preventDefault();
    if (direction !== snapDirection) snapHomeTo(direction > 0 ? boundary : 0);
    return;
  }
  if ((direction > 0 && y < boundary - 2) ||
      (direction < 0 && y > 0 && y <= boundary + 3)) {
    event.preventDefault();
    snapHomeTo(direction > 0 ? boundary : 0);
  }
}, { passive: false });
let touchStartY = 0;
window.addEventListener("touchstart", event => { touchStartY = event.touches[0].clientY; }, { passive: true });
window.addEventListener("touchend", event => {
  const hero = document.querySelector(".hero, .about-intro");
  if (!hero) return;
  const delta = touchStartY - event.changedTouches[0].clientY;
  const y = window.scrollY, boundary = hero.offsetHeight;
  if (Math.abs(delta) < 35 || y > boundary + 4) return;
  if (delta > 0 && y > 0 && y < boundary) snapHomeTo(boundary);
  if (delta < 0 && y > 0 && y < boundary) snapHomeTo(0);
}, { passive: true });
