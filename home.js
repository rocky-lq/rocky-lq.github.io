const root = document.documentElement;
const theme = document.querySelector(".theme");
const menu = document.querySelector(".menu");
const nav = document.querySelector("nav");
const navLinks = [...nav.querySelectorAll("a")];
const sections = navLinks.map(a => document.querySelector(a.hash));

theme.hidden = menu.hidden = false;
theme.setAttribute("aria-pressed", root.dataset.theme === "dark");
theme.addEventListener("click", () => {
  root.dataset.theme = root.dataset.theme === "dark" ? "light" : "dark";
  theme.setAttribute("aria-pressed", root.dataset.theme === "dark");
  try { localStorage.setItem("theme", root.dataset.theme); } catch {}
  drawWaves();
});

function showMenu(open) {
  menu.setAttribute("aria-expanded", open);
  nav.classList.toggle("open", open);
}
menu.addEventListener("click", () => showMenu(!nav.classList.contains("open")));
document.addEventListener("click", event => {
  if (!menu.contains(event.target)) showMenu(false);
});
document.addEventListener("keydown", event => {
  if (event.key === "Escape" && nav.classList.contains("open")) {
    showMenu(false);
    menu.focus();
  }
});

function markSection() {
  const atBottom = window.scrollY + window.innerHeight >= root.scrollHeight - 2;
  let active = 0;
  for (let i = 1; i < sections.length; i++) {
    if (atBottom || sections[i].getBoundingClientRect().top <= 120) active = i;
  }
  if (navLinks[active].hasAttribute("aria-current")) return;
  navLinks.forEach((link, index) => {
    if (index === active) link.setAttribute("aria-current", "location");
    else link.removeAttribute("aria-current");
  });
}
window.addEventListener("scroll", markSection, { passive: true });
markSection();

// Sample a folded surface as a field of points. Only redraw on resize or theme change.
const canvas = document.querySelector("canvas");
function drawWaves() {
  const w = canvas.clientWidth, h = canvas.clientHeight;
  if (!w || !h) return;
  const dpr = Math.min(devicePixelRatio, 2);
  canvas.width = Math.round(w * dpr);
  canvas.height = Math.round(h * dpr);
  const ctx = canvas.getContext("2d");
  ctx.scale(dpr, dpr);
  ctx.fillStyle = root.dataset.theme === "dark" ? "#84baff" : "#2265de";
  const rows = Math.round(h / 6);
  const count = Math.ceil(w / 5);
  const tau = Math.PI * 2;
  for (let j = 0; j < rows; j++) {
    const t = j / (rows - 1);
    for (let i = -count / 4; i <= count * 1.25; i++) {
      const u = i / count;
      const x = u + .16 * t + .045 * Math.sin(tau * (u + t * .5));
      const crest = Math.sin(tau * (x * 1.32 - t * .32 - .06));
      const curl = Math.cos(tau * (x * 1.77 + t * .34));
      const y = .47 + .18 * t + .21 * crest + .114 * curl;
      ctx.globalAlpha = .17 + .54 * Math.sin(t * Math.PI);
      ctx.beginPath();
      ctx.arc(x * w, y * h, .65 + .46 * (1 - t), 0, tau);
      ctx.fill();
    }
  }
}
if ("ResizeObserver" in window) new ResizeObserver(drawWaves).observe(canvas);
else drawWaves();

fetch("https://api.github.com/repos/albertan017/LLM4Decompile")
  .then(r => r.json())
  .then(d => {
    if (typeof d.stargazers_count === "number")
      document.getElementById("star-count").textContent = (d.stargazers_count / 1000).toFixed(1) + "k";
  })
  .catch(() => {});
