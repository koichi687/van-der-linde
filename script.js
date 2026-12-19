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

/* =========================================================
   CRUD Dokumentasi (localStorage)
   ========================================================= */
const DOKUM_STORAGE_KEY = "vanderlinde_dokum_v1";

const dokumForm = document.getElementById("dokum-form");
const btnToggleForm = document.getElementById("btn-toggle-form");
const btnBatal = document.getElementById("btn-batal-dokum");
const btnSubmit = document.getElementById("btn-submit-dokum");
const formTitle = document.getElementById("form-title");

const inputId = document.getElementById("dokum-id");
const inputJudul = document.getElementById("dokum-judul");
const inputTanggal = document.getElementById("dokum-tanggal");
const inputFotoFile = document.getElementById("dokum-foto");
const inputFotoUrl = document.getElementById("dokum-foto-url");
const inputDeskripsi = document.getElementById("dokum-deskripsi");

const previewWrap = document.getElementById("dokum-preview-wrap");
const previewImg = document.getElementById("dokum-preview");
const btnHapusFoto = document.getElementById("btn-hapus-foto");
const errorEl = document.getElementById("dokum-error");

const dokumList = document.getElementById("dokum-list");
const dokumEmpty = document.getElementById("dokum-empty");

let currentImageData = "";

function loadDokum() {
  const raw = localStorage.getItem(DOKUM_STORAGE_KEY);
  if (raw === null) {
    const initial = [
      {
        id: "sample-1",
        judul: "Kumpul Perdana Van Der Linde",
        tanggal: new Date().toISOString().slice(0, 10),
        foto: "img/miaww.png",
        deskripsi: "Contoh dokumentasi awal. Kamu bisa edit, hapus, atau tambah dokum baru di sini."
      }
    ];
    localStorage.setItem(DOKUM_STORAGE_KEY, JSON.stringify(initial));
    return initial;
  }
  try {
    return JSON.parse(raw);
  } catch {
    return [];
  }
}

function saveDokum(items) {
  try {
    localStorage.setItem(DOKUM_STORAGE_KEY, JSON.stringify(items));
    return true;
  } catch {
    showError("Penyimpanan browser penuh. Coba hapus dokum lama atau gunakan gambar yang lebih kecil.");
    return false;
  }
}

function showError(msg) {
  if (!msg) {
    errorEl.hidden = true;
    errorEl.textContent = "";
    return;
  }
  errorEl.textContent = msg;
  errorEl.hidden = false;
}

function setPreview(src) {
  currentImageData = src || "";
  if (currentImageData) {
    previewImg.src = currentImageData;
    previewWrap.hidden = false;
  } else {
    previewImg.removeAttribute("src");
    previewWrap.hidden = true;
  }
}

function formatTanggal(dateStr) {
  if (!dateStr) return "";
  const d = new Date(`${dateStr}T00:00:00`);
  if (Number.isNaN(d.getTime())) return dateStr;
  return d.toLocaleDateString("id-ID", {
    day: "numeric",
    month: "short",
    year: "numeric"
  });
}

function compressImage(file, maxWidth = 900, quality = 0.78) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const scale = Math.min(1, maxWidth / img.width);
        const canvas = document.createElement("canvas");
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL("image/jpeg", quality));
      };
      img.onerror = () => reject(new Error("Gagal membaca file gambar."));
      img.src = reader.result;
    };
    reader.onerror = () => reject(new Error("Gagal membuka file."));
    reader.readAsDataURL(file);
  });
}

function resetForm() {
  dokumForm.reset();
  inputId.value = "";
  inputTanggal.value = new Date().toISOString().slice(0, 10);
  setPreview("");
  showError("");
  formTitle.textContent = "Tambah Dokumentasi Baru";
  btnSubmit.textContent = "Simpan Dokum";
}

function openForm(item = null) {
  resetForm();
  if (item) {
    inputId.value = item.id;
    inputJudul.value = item.judul;
    inputTanggal.value = item.tanggal;
    inputDeskripsi.value = item.deskripsi;
    if (item.foto && !item.foto.startsWith("data:")) {
      inputFotoUrl.value = item.foto;
    }
    setPreview(item.foto || "");
    formTitle.textContent = "Edit Dokumentasi";
    btnSubmit.textContent = "Update Dokum";
  }
  dokumForm.hidden = false;
  btnToggleForm.textContent = "Tutup Form";
  inputJudul.focus();
  scheduleUpdate();
}

function closeForm() {
  dokumForm.hidden = true;
  btnToggleForm.textContent = "+ Tambah Dokum";
  resetForm();
  scheduleUpdate();
}

function renderDokum() {
  const items = loadDokum();
  dokumList.innerHTML = "";

  if (items.length === 0) {
    dokumEmpty.hidden = false;
    scheduleUpdate();
    return;
  }

  dokumEmpty.hidden = true;

  for (const item of items) {
    const card = document.createElement("article");
    card.className = "dokum-card";

    if (item.foto) {
      const img = document.createElement("img");
      img.className = "dokum-card-img";
      img.src = item.foto;
      img.alt = item.judul;
      img.loading = "lazy";
      card.appendChild(img);
    } else {
      const placeholder = document.createElement("div");
      placeholder.className = "dokum-card-placeholder";
      placeholder.textContent = "Tanpa Foto";
      card.appendChild(placeholder);
    }

    const body = document.createElement("div");
    body.className = "dokum-card-body";

    const dateEl = document.createElement("span");
    dateEl.className = "dokum-card-date";
    dateEl.textContent = formatTanggal(item.tanggal);

    const titleEl = document.createElement("h3");
    titleEl.className = "dokum-card-title";
    titleEl.textContent = item.judul;

    const descEl = document.createElement("p");
    descEl.className = "dokum-card-desc";
    descEl.textContent = item.deskripsi;

    const actions = document.createElement("div");
    actions.className = "dokum-card-actions";

    const btnEdit = document.createElement("button");
    btnEdit.type = "button";
    btnEdit.className = "btn-ghost btn-sm";
    btnEdit.textContent = "Edit";
    btnEdit.addEventListener("click", () => openForm(item));

    const btnDelete = document.createElement("button");
    btnDelete.type = "button";
    btnDelete.className = "btn-danger btn-sm";
    btnDelete.textContent = "Hapus";
    btnDelete.addEventListener("click", () => {
      if (!confirm(`Hapus dokumentasi "${item.judul}"?`)) return;
      const updated = loadDokum().filter((d) => d.id !== item.id);
      if (saveDokum(updated)) renderDokum();
    });

    actions.append(btnEdit, btnDelete);
    body.append(dateEl, titleEl, descEl, actions);
    card.appendChild(body);
    dokumList.appendChild(card);
  }

  scheduleUpdate();
}

btnToggleForm.addEventListener("click", () => {
  if (dokumForm.hidden) {
    openForm();
  } else {
    closeForm();
  }
});

btnBatal.addEventListener("click", closeForm);

inputFotoFile.addEventListener("change", async () => {
  const file = inputFotoFile.files?.[0];
  if (!file) return;
  showError("");
  try {
    const compressed = await compressImage(file);
    inputFotoUrl.value = "";
    setPreview(compressed);
  } catch (err) {
    showError(err.message);
  }
});

inputFotoUrl.addEventListener("change", () => {
  const url = inputFotoUrl.value.trim();
  if (url) {
    inputFotoFile.value = "";
    setPreview(url);
  } else if (!inputFotoFile.files?.length) {
    setPreview("");
  }
});

btnHapusFoto.addEventListener("click", () => {
  inputFotoFile.value = "";
  inputFotoUrl.value = "";
  setPreview("");
});

dokumForm.addEventListener("submit", (e) => {
  e.preventDefault();
  showError("");

  const judul = inputJudul.value.trim();
  const tanggal = inputTanggal.value;
  const deskripsi = inputDeskripsi.value.trim();

  if (!judul || !tanggal || !deskripsi) {
    showError("Judul, tanggal, dan deskripsi wajib diisi.");
    return;
  }

  const items = loadDokum();
  const editId = inputId.value;

  if (editId) {
    const idx = items.findIndex((d) => d.id === editId);
    if (idx !== -1) {
      items[idx] = {
        ...items[idx],
        judul,
        tanggal,
        foto: currentImageData,
        deskripsi
      };
    }
  } else {
    items.unshift({
      id: `dokum-${Date.now()}`,
      judul,
      tanggal,
      foto: currentImageData,
      deskripsi
    });
  }

  if (saveDokum(items)) {
    renderDokum();
    closeForm();
  }
});

renderDokum();