const main = document.querySelector("#main");
const overlay = document.querySelector(".transition");
const transitionPath = document.querySelector("#transition-path");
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

function waveLines(phase = 0) {
  const paths = [];
  for (let j = 0; j < 31; j++) {
    const u = (j / 30) * 2 - 1;
    const points = [];
    for (let i = 0; i <= 100; i++) {
      const t = i / 100;
      const envelope = Math.sin(Math.PI * t);
      const peak = Math.exp(-Math.pow((t - .51 - u * .105) / .205, 2));
      const x = 26 + 668 * t + 21 * envelope * u;
      const y = 131 + u * (26 + 38 * envelope) - 78 * peak
        + 17 * Math.sin(2 * Math.PI * 1.35 * t + u * .9 - phase) * envelope;
      points.push((i === 0 ? "M" : "L") + x.toFixed(2) + " " + y.toFixed(2));
    }
    paths.push(points.join(" "));
  }
  return paths;
}
function waveGraphic() {
  return `<svg class="wave" viewBox="0 0 720 240" role="presentation" aria-hidden="true">
    <defs><linearGradient id="fade"><stop offset="0" stop-color="white" stop-opacity="0"/>
    <stop offset=".14" stop-color="white"/><stop offset=".86" stop-color="white"/>
    <stop offset="1" stop-color="white" stop-opacity="0"/></linearGradient>
    <mask id="wave-fade" maskUnits="userSpaceOnUse" x="0" y="-80" width="720" height="400"><rect x="0" y="-80" width="720" height="400" fill="url(#fade)"/></mask></defs>
    <g mask="url(#wave-fade)">${waveLines().map(d => `<path d="${d}"/>`).join("")}</g></svg>`;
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
function homePage() {
  return `<section class="hero" aria-labelledby="home-title">
    <a class="side-link left" aria-label="Blog" href="#/blog"><span class="side-title">Blog</span></a>
    <div class="hero-center">
      <h1 id="home-title" tabindex="-1">${escapeHTML(siteContent.name)}</h1>
      <div class="wave-wrap">${waveGraphic()}</div>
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
  </div>${footer()}</div>`;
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
  const route = location.hash.slice(1) || "/";
  let title = "Personal site";
  if (route === "/") {
    main.innerHTML = homePage();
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
// The wave edge and its colored trails move together across the screen.
const palette = [
  [255, 90, 0], [242, 240, 233], [176, 176, 176], [69, 69, 69], [32, 32, 32]
];
const gradient = document.querySelector("#transition-colors");
const colorStops = Array.from({ length: 11 }, (_, i) => {
  const stop = document.createElementNS("http://www.w3.org/2000/svg", "stop");
  stop.setAttribute("offset", i / 10);
  gradient.appendChild(stop);
  return stop;
});
const rim = document.querySelector(".wave-rim");
const nearEcho = document.querySelector(".echo-near");
const farEcho = document.querySelector(".echo-far");
function cyclePalette(phase) {
  colorStops.forEach((stop, i) => {
    const position = (i / 10 * palette.length + phase) % palette.length;
    const index = Math.floor(position);
    const mix = position - index;
    const from = palette[index], to = palette[(index + 1) % palette.length];
    const rgb = from.map((value, channel) => Math.round(value + (to[channel] - value) * mix));
    stop.setAttribute("stop-color", `rgb(${rgb.join(",")})`);
  });
}
function horizontalWave(progress, direction, entering, time) {
  // Smootherstep eases acceleration at both ends.
  const eased = progress ** 3 * (progress * (progress * 6 - 15) + 10);
  const x = direction === "right" ? -180 + 1360 * eased : 1180 - 1360 * eased;
  const amplitude = 95 * Math.sin(Math.PI * progress);
  const points = [];
  for (let i = 0; i <= 20; i++) {
    const y = i * 50;
    const bend = amplitude * (Math.sin(y / 1000 * Math.PI * 2 - time * 5)
      + .28 * Math.sin(y / 1000 * Math.PI * 4 + time * 3));
    points.push([x + bend, y]);
  }
  // Cubic interpolation keeps the edge smooth between samples.
  let edge = `M${points[0][0]} 0`;
  for (let i = 0; i < points.length - 1; i++) {
    const p0 = points[Math.max(0, i - 1)], p1 = points[i];
    const p2 = points[i + 1], p3 = points[Math.min(points.length - 1, i + 2)];
    edge += ` C${p1[0] + (p2[0] - p0[0]) / 6} ${p1[1] + (p2[1] - p0[1]) / 6}`;
    edge += ` ${p2[0] - (p3[0] - p1[0]) / 6} ${p2[1] - (p3[1] - p1[1]) / 6} ${p2[0]} ${p2[1]}`;
  }
  const filledLeft = (direction === "right") === entering;
  return { edge, shape: edge + (filledLeft ? " L0 1000 L0 0 Z" : " L1000 1000 L1000 0 Z") };
}
let waveFrame = 0;
let pendingSideRoute = false;
function stopSideWave() {
  cancelAnimationFrame(waveFrame);
  waveFrame = 0;
  overlay.style.visibility = "hidden";
  overlay.style.opacity = "";
}
function animateSideWave(direction) {
  stopSideWave();
  overlay.style.visibility = "visible";
  const start = performance.now();
  const duration = reducedMotion.matches ? 200 : 850;
  function frame(now) {
    const t = Math.min(1, Math.max(0, (now - start) / duration));
    if (t >= .5 && pendingSideRoute) {
      pendingSideRoute = false;
      showRoute();
    }
    const entering = t < .5;
    const progress = entering ? t * 2 : (t - .5) * 2;
    const { edge, shape } = horizontalWave(reducedMotion.matches ? .5 : progress, direction, entering, t);
    transitionPath.setAttribute("d", shape);
    if (reducedMotion.matches) {
      transitionPath.setAttribute("d", "M0 0 H1000 V1000 H0 Z");
      overlay.style.opacity = String(Math.sin(Math.PI * t));
    }
    [rim, nearEcho, farEcho].forEach(path => path.setAttribute("d", edge));
    const trail = direction === "right" ? -1 : 1;
    nearEcho.setAttribute("transform", `translate(${trail * 18} 0)`);
    farEcho.setAttribute("transform", `translate(${trail * 36} 0)`);
    cyclePalette(t * palette.length * 2);
    if (t < 1) waveFrame = requestAnimationFrame(frame);
    else stopSideWave();
  }
  waveFrame = requestAnimationFrame(frame);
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
  stopSideWave();
  if (location.hash !== target) history.pushState(null, "", target);
  pendingSideRoute = true;
  animateSideWave(direction);
});
function finishSideWave() {
  stopSideWave();
  if (pendingSideRoute) {
    pendingSideRoute = false;
    showRoute();
  }
}
window.addEventListener("pagehide", finishSideWave);
document.addEventListener("visibilitychange", () => { if (document.hidden) finishSideWave(); });
// All other links and browser history navigate immediately.
window.addEventListener("hashchange", () => { stopSideWave(); pendingSideRoute = false; showRoute(); });
render();

// Animate the landing illustration gently, at a capped frame rate.
let lastWaveFrame = 0;
function animateLanding(now) {
  if (!reducedMotion.matches && now - lastWaveFrame >= 40 && window.scrollY < window.innerHeight) {
    const lines = document.querySelectorAll(".wave g path");
    if (lines.length) {
      const values = waveLines(now / 1400);
      lines.forEach((line, i) => line.setAttribute("d", values[i]));
    }
    lastWaveFrame = now;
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
