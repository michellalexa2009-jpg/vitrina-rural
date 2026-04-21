import { catalog } from "../data/catalog.js";

// 1. Selección de elementos del DOM
const cardsGrid = document.getElementById("cardsGrid");
const searchInput = document.getElementById("searchInput");
const categoryFilter = document.getElementById("categoryFilter");
const chipContainer = document.getElementById("chipContainer");
const emptyState = document.getElementById("emptyState");
const detailModal = document.getElementById("detailModal");
const modalContent = document.getElementById("modalContent");
const closeModal = document.getElementById("closeModal");

let activeCategory = "all";
let searchTerm = "";

/**
 * Inicialización
 */
function init() {
  renderFilters();
  renderCards(catalog);
  setupEvents();
  animateCounters();
}

/**
 * Renderiza los filtros de categorías
 */
function renderFilters() {
  const categories = ["all", ...new Set(catalog.map((item) => item.category))];

  if (categoryFilter) {
    categoryFilter.innerHTML = categories
      .map((cat) => `<option value="${cat}">${cat === "all" ? "Todo el menú" : capitalize(cat)}</option>`)
      .join("");
  }

  if (chipContainer) {
    chipContainer.innerHTML = categories
      .map((cat) => `<button class="chip ${cat === "all" ? "active" : ""}" data-category="${cat}">${cat === "all" ? "Todo" : capitalize(cat)}</button>`)
      .join("");
  }
}

/**
 * Renderiza las tarjetas con la acción de "Ver plato" configurada
 */
function renderCards(items) {
  if (!cardsGrid) return;

  if (!items.length) {
    cardsGrid.innerHTML = "";
    if (emptyState) emptyState.classList.remove("hidden");
    return;
  }

  if (emptyState) emptyState.classList.add("hidden");

  cardsGrid.innerHTML = items
    .map((item) => `
        <article class="card">
          <img class="card__image" src="${item.image}" alt="${item.title}">
          <div class="card__body">
            <div class="card__meta">
              <span class="card__meta-tag">${capitalize(item.category)}</span>
              <span>${item.location || ''}</span>
            </div>
            <h3>${item.title}</h3>
            <p>${item.description}</p>
            <div class="btn-container">
              <button class="btn-view" data-action="details" data-id="${item.id}">Ver plato</button>
              ${item.recomendado ? `<span class="badge-promo">★ Recomendado</span>` : ''}
            </div>
          </div>
        </article>
      `).join("");
}

/**
 * Lógica de filtrado
 */
function applyFilters() {
  const filtered = catalog.filter((item) => {
    const matchesCategory = activeCategory === "all" || item.category === activeCategory;
    const matchesSearch = `${item.title} ${item.category}`.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesCategory && matchesSearch;
  });
  renderCards(filtered);
}

/**
 * Configuración de eventos y ACCIONES
 */
function setupEvents() {
  // Acción del buscador
  searchInput?.addEventListener("input", (e) => {
    searchTerm = e.target.value.trim();
    applyFilters();
  });

  // Acción de los Chips
  chipContainer?.addEventListener("click", (e) => {
    const chip = e.target.closest("[data-category]");
    if (!chip) return;
    activeCategory = chip.dataset.category;
    syncChips();
    applyFilters();
  });

  // ACCIÓN PRINCIPAL: Clic en "Ver plato"
  cardsGrid?.addEventListener("click", (e) => {
    const button = e.target.closest('button[data-action="details"]');
    if (!button) return;

    const id = Number(button.dataset.id);
    const item = catalog.find((p) => p.id === id);
    if (item) openDetails(item);
  });

  closeModal?.addEventListener("click", () => detailModal.close());
}

/**
 * Acción de abrir el Modal detallado
 */
function openDetails(item) {
  modalContent.innerHTML = `
    <div style="display: flex; flex-wrap: wrap; gap: 20px; padding: 20px;">
      <img src="${item.image}" style="width: 100%; max-width: 450px; border-radius: 15px; object-fit: cover;">
      <div style="flex: 1; min-width: 280px;">
        <span style="color: #d4a373; font-weight: bold;">${item.category.toUpperCase()}</span>
        <h2 style="font-size: 2.5rem; color: #fff; margin: 10px 0;">${item.title}</h2>
        <p style="color: #94a3b8; line-height: 1.6; margin-bottom: 20px;">${item.description}</p>
        <div style="background: rgba(255,255,255,0.05); padding: 20px; border-radius: 12px; display: flex; justify-content: space-between; align-items: center;">
          <span style="font-size: 2rem; font-weight: 800; color: #fff;">$${item.price || '---'}</span>
          <button class="btn-view" onclick="detailModal.close()">Regresar</button>
        </div>
      </div>
    </div>
  `;
  detailModal.showModal();
}

function syncChips() {
  document.querySelectorAll(".chip").forEach((c) => c.classList.toggle("active", c.dataset.category === activeCategory));
}

function animateCounters() {
  document.querySelectorAll("[data-counter]").forEach((counter) => {
    const target = Number(counter.dataset.counter);
    let current = 0;
    const timer = setInterval(() => {
      current += Math.max(1, Math.ceil(target / 50));
      if (current >= target) {
        counter.textContent = target;
        clearInterval(timer);
      } else {
        counter.textContent = current;
      }
    }, 30);
  });
}

function capitalize(val) { return val.charAt(0).toUpperCase() + val.slice(1); }

init();