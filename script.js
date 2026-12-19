const sections = [...document.querySelectorAll("main section")];
const dividers = [...document.querySelectorAll("main hr")];

function getActiveSection() {
  const scrollTop = window.scrollY;
  const viewHeight = window.innerHeight;
  const maxScroll = document.documentElement.scrollHeight - viewHeight;

  // Mentok paling atas -> fokus Hero
  if (scrollTop <= 10) return sections[0];

  // Mentok paling bawah -> fokus Contact
  if (scrollTop >= maxScroll - 10) return sections[sections.length - 1];

  // Selain itu -> pilih section yang titik tengahnya paling dekat ke tengah layar
  const viewportCenter = viewHeight / 2;
  let closest = sections[0];
  let minDistance = Infinity;

  for (const section of sections) {
    const rect = section.getBoundingClientRect();
    const sectionCenter = rect.top + rect.height / 2;
    const distance = Math.abs(sectionCenter - viewportCenter);

    if (distance < minDistance) {
      minDistance = distance;
      closest = section;
    }
  }

  return closest;
}

function updateFocus() {
  if (sections.length === 0) return;

  const active = getActiveSection();

  for (const section of sections) {
    section.classList.toggle("is-focused", section === active);
  }

  // Nyalakan <hr> tepat di atas & bawah section aktif
  for (const hr of dividers) {
    hr.classList.remove("is-focused");
  }

  if (active.previousElementSibling?.tagName === "HR") {
    active.previousElementSibling.classList.add("is-focused");
  }

  if (active.nextElementSibling?.tagName === "HR") {
    active.nextElementSibling.classList.add("is-focused");
  }
}

let ticking = false;

function scheduleUpdate() {
  if (ticking) return;
  ticking = true;
  requestAnimationFrame(() => {
    updateFocus();
    ticking = false;
  });
}

window.addEventListener("scroll", scheduleUpdate, { passive: true });
window.addEventListener("resize", scheduleUpdate);
updateFocus();