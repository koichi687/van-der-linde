/* Mobile Navigation Toggle */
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

/* 3D Isometric Wireframe Background */
const canvas = document.getElementById("bg-canvas");
const ctx = canvas.getContext("2d");

let width = 0;
let height = 0;
let cubes = [];

class IsometricCube {
  constructor(x, y, size, vx, vy) {
    this.x = x;
    this.y = y;
    this.size = size;
    this.angle = Math.random() * Math.PI;
    this.rotSpeed = 0.003 + Math.random() * 0.004;
    this.vx = vx;
    this.vy = vy;
    this.alpha = 0.14 + Math.random() * 0.22;
  }

  update() {
    this.x += this.vx;
    this.y += this.vy;
    this.angle += this.rotSpeed;

    if (this.x < -100) this.x = width + 100;
    if (this.x > width + 100) this.x = -100;
    if (this.y < -100) this.y = height + 100;
    if (this.y > height + 100) this.y = -100;
  }

  draw(context) {
    context.save();
    context.translate(this.x, this.y);
    context.rotate(this.angle);
    context.strokeStyle = `rgba(0, 230, 118, ${this.alpha})`;
    context.lineWidth = 1;

    const s = this.size;
    const vertices = [
      [-s, -s, -s], [s, -s, -s], [s, s, -s], [-s, s, -s],
      [-s, -s, s], [s, -s, s], [s, s, s], [-s, s, s]
    ];

    const cos = Math.cos(this.angle * 0.5);
    const sin = Math.sin(this.angle * 0.5);
    const isoCos = Math.cos(Math.PI / 6);
    const isoSin = Math.sin(Math.PI / 6);

    const projected = vertices.map(([vx, vy, vz]) => {
      const x1 = vx * cos - vz * sin;
      const z1 = vx * sin + vz * cos;
      return [(x1 - z1) * isoCos, vy + (x1 + z1) * isoSin];
    });

    const edges = [
      [0, 1], [1, 2], [2, 3], [3, 0],
      [4, 5], [5, 6], [6, 7], [7, 4],
      [0, 4], [1, 5], [2, 6], [3, 7]
    ];

    edges.forEach(([i, j]) => {
      context.beginPath();
      context.moveTo(projected[i][0], projected[i][1]);
      context.lineTo(projected[j][0], projected[j][1]);
      context.stroke();
    });

    context.restore();
  }
}

function initCanvas() {
  width = canvas.width = window.innerWidth;
  height = canvas.height = window.innerHeight;

  const cubeCount = width < 768 ? 6 : 12;
  cubes = Array.from({ length: cubeCount }, () =>
    new IsometricCube(
      Math.random() * width,
      Math.random() * height,
      26 + Math.random() * 40,
      (Math.random() - 0.5) * 0.35,
      (Math.random() - 0.5) * 0.35
    )
  );
}

function animateCanvas() {
  ctx.clearRect(0, 0, width, height);

  ctx.fillStyle = "rgba(0, 230, 118, 0.1)";
  for (let x = 0; x < width; x += 80) {
    for (let y = 0; y < height; y += 80) {
      if ((x + y) % 160 === 0) ctx.fillRect(x, y, 1.5, 1.5);
    }
  }

  for (const cube of cubes) {
    cube.update();
    cube.draw(ctx);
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