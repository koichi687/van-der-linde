/* Mobile Navigation */
const navToggle = document.getElementById("nav-toggle");
const navMenu = document.getElementById("nav-menu");

if (navToggle && navMenu) {
  navToggle.addEventListener("click", () => {
    const isOpen = navMenu.classList.toggle("is-open");
    navToggle.setAttribute("aria-expanded", String(isOpen));
  });

  navMenu.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      navMenu.classList.remove("is-open");
      navToggle.setAttribute("aria-expanded", "false");
    });
  });
}

/* Typed.js Hero Running Text */
if (typeof Typed !== "undefined" && document.getElementById("typed-text")) {
  new Typed("#typed-text", {
    strings: [
      "berkumpul dan berbagi pengalaman.",
      "belajar bareng tanpa batas.",
      "membangun relasi bersama.",
      "bebas bersuara di satu meja."
    ],
    typeSpeed: 48,
    backSpeed: 28,
    backDelay: 1800,
    loop: true
  });
}

/* Animate.css Scroll Trigger */
/* Fade In / Fade Out on Scroll */
const animatedEls = document.querySelectorAll("[data-animate]");
const animObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((entry) => {
      entry.target.classList.toggle("is-visible", entry.isIntersecting);
    });
  },
  {
    threshold: 0.12,
    rootMargin: "0px 0px -30px 0px"
  }
);

animatedEls.forEach((el) => animObserver.observe(el));

/* Multi-Shape 3D Wireframe Background (Cube, Pyramid, Octahedron, HexRing) */
const canvas = document.getElementById("bg-canvas");
const ctx = canvas.getContext("2d");

let width = 0;
let height = 0;
let shapes = [];

const SHAPE_COLORS = [
  "102, 211, 199",
  "133, 224, 214",
  "70, 143, 175",
  "88, 178, 176"
];

const GEOMETRIES = {
  cube: {
    vertices: [
      [-1, -1, -1], [1, -1, -1], [1, 1, -1], [-1, 1, -1],
      [-1, -1, 1], [1, -1, 1], [1, 1, 1], [-1, 1, 1]
    ],
    edges: [
      [0, 1], [1, 2], [2, 3], [3, 0],
      [4, 5], [5, 6], [6, 7], [7, 4],
      [0, 4], [1, 5], [2, 6], [3, 7]
    ]
  },
  pyramid: {
    vertices: [
      [0, -1.3, 0], [-1, 0.9, -1], [1, 0.9, -1], [1, 0.9, 1], [-1, 0.9, 1]
    ],
    edges: [
      [0, 1], [0, 2], [0, 3], [0, 4],
      [1, 2], [2, 3], [3, 4], [4, 1]
    ]
  },
  octahedron: {
    vertices: [
      [0, -1.35, 0], [1.1, 0, 0], [0, 0, 1.1],
      [-1.1, 0, 0], [0, 0, -1.1], [0, 1.35, 0]
    ],
    edges: [
      [0, 1], [0, 2], [0, 3], [0, 4],
      [5, 1], [5, 2], [5, 3], [5, 4],
      [1, 2], [2, 3], [3, 4], [4, 1]
    ]
  },
  hexring: {
    vertices: Array.from({ length: 6 }, (_, i) => {
      const a = (i * Math.PI) / 3;
      return [Math.cos(a) * 1.25, Math.sin(a) * 1.25, 0];
    }),
    edges: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5], [5, 0]]
  }
};

class WireframeShape {
  constructor() {
    const types = Object.keys(GEOMETRIES);
    this.type = types[Math.floor(Math.random() * types.length)];
    this.x = Math.random() * width;
    this.y = Math.random() * height;
    this.size = 24 + Math.random() * 38;
    this.angleX = Math.random() * Math.PI * 2;
    this.angleY = Math.random() * Math.PI * 2;
    this.rotX = 0.002 + Math.random() * 0.004;
    this.rotY = 0.003 + Math.random() * 0.005;
    this.vx = (Math.random() - 0.5) * 0.35;
    this.vy = (Math.random() - 0.5) * 0.35;
    this.color = SHAPE_COLORS[Math.floor(Math.random() * SHAPE_COLORS.length)];
    this.alpha = 0.16 + Math.random() * 0.22;
  }

  update() {
    this.x += this.vx;
    this.y += this.vy;
    this.angleX += this.rotX;
    this.angleY += this.rotY;

    if (this.x < -100) this.x = width + 100;
    if (this.x > width + 100) this.x = -100;
    if (this.y < -100) this.y = height + 100;
    if (this.y > height + 100) this.y = -100;
  }

  draw(context) {
    const { vertices, edges } = GEOMETRIES[this.type];
    const cosX = Math.cos(this.angleX);
    const sinX = Math.sin(this.angleX);
    const cosY = Math.cos(this.angleY);
    const sinY = Math.sin(this.angleY);

    const projected = vertices.map(([x, y, z]) => {
      const y1 = y * cosX - z * sinX;
      const z1 = y * sinX + z * cosX;
      const x2 = x * cosY - z1 * sinY;
      return [this.x + x2 * this.size, this.y + y1 * this.size];
    });

    context.strokeStyle = `rgba(${this.color}, ${this.alpha})`;
    context.lineWidth = 1.1;

    edges.forEach(([i, j]) => {
      context.beginPath();
      context.moveTo(projected[i][0], projected[i][1]);
      context.lineTo(projected[j][0], projected[j][1]);
      context.stroke();
    });
  }
}

function initCanvas() {
  width = canvas.width = window.innerWidth;
  height = canvas.height = window.innerHeight;
  const count = width < 768 ? 8 : 16;
  shapes = Array.from({ length: count }, () => new WireframeShape());
}

function animateCanvas() {
  ctx.clearRect(0, 0, width, height);

  ctx.fillStyle = "rgba(0, 212, 220, 0.12)";
  for (let x = 0; x < width; x += 84) {
    for (let y = 0; y < height; y += 84) {
      if ((x + y) % 168 === 0) ctx.fillRect(x, y, 1.5, 1.5);
    }
  }

  for (const shape of shapes) {
    shape.update();
    shape.draw(ctx);
  }

  requestAnimationFrame(animateCanvas);
}

initCanvas();
animateCanvas();

/* Active Section Scroll Focus */
const sections = [...document.querySelectorAll("main section")];
const dividers = [...document.querySelectorAll("main hr")];
let ticking = false;

function getActiveSection() {
  const scrollTop = window.scrollY;
  const viewHeight = window.innerHeight;
  const maxScroll = document.documentElement.scrollHeight - viewHeight;

  if (scrollTop <= 10) return sections[0];
  if (scrollTop >= maxScroll - 10) return sections[sections.length - 1];

  const viewportCenter = viewHeight / 2;
  let closest = sections[0];
  let minDistance = Infinity;

  for (const section of sections) {
    const rect = section.getBoundingClientRect();
    const distance = Math.abs(rect.top + rect.height / 2 - viewportCenter);
    if (distance < minDistance) {
      minDistance = distance;
      closest = section;
    }
  }

  return closest;
}

function updateFocus() {
  if (!sections.length) return;
  const active = getActiveSection();

  sections.forEach((sec) => sec.classList.toggle("is-focused", sec === active));
  dividers.forEach((hr) => hr.classList.remove("is-focused"));

  if (active.previousElementSibling?.tagName === "HR") {
    active.previousElementSibling.classList.add("is-focused");
  }
  if (active.nextElementSibling?.tagName === "HR") {
    active.nextElementSibling.classList.add("is-focused");
  }
}

function scheduleUpdate() {
  if (ticking) return;
  ticking = true;
  requestAnimationFrame(() => {
    updateFocus();
    ticking = false;
  });
}

window.addEventListener("scroll", scheduleUpdate, { passive: true });
window.addEventListener("resize", () => {
  initCanvas();
  scheduleUpdate();
});
updateFocus();