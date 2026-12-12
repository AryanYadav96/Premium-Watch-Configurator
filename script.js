// Watch finish presets using CSS filters
const finishes = {
  obsidian: {
    name: "Obsidian Steel",
    priceDelta: 0,
    filter: "contrast(1.06) brightness(0.95)",
    glow: "rgba(0, 212, 255, 0.16)"
  },
  gold: {
    name: "Royal Gold",
    priceDelta: 80,
    filter: "sepia(0.65) saturate(1.9) hue-rotate(-10deg) brightness(1.02)",
    glow: "rgba(201, 162, 75, 0.24)"
  },
  ocean: {
    name: "Midnight Blue",
    priceDelta: 30,
    filter: "sepia(0.35) saturate(2.1) hue-rotate(175deg) brightness(0.95)",
    glow: "rgba(31, 78, 121, 0.32)"
  },
  emerald: {
    name: "Emerald Edition",
    priceDelta: 50,
    filter: "sepia(0.45) saturate(1.8) hue-rotate(95deg) brightness(0.94)",
    glow: "rgba(30, 107, 82, 0.28)"
  },
  rose: {
    name: "Rose Copper",
    priceDelta: 70,
    filter: "sepia(0.55) saturate(1.6) hue-rotate(305deg) brightness(1.0)",
    glow: "rgba(183, 110, 121, 0.26)"
  },
  silver: {
    name: "Arctic Silver",
    priceDelta: 20,
    filter: "grayscale(0.85) brightness(1.18) contrast(1.08)",
    glow: "rgba(203, 213, 225, 0.2)"
  }
};

const BASE_PRICE = 499;

const state = {
  finishKey: "obsidian",
  size: "42mm",
  sizePrice: 0,
  scale: 1,
  strap: "Brushed Steel",
  strapPrice: 0,
  engraving: "",
  bag: []
};

// DOM elements
const watchImage = document.getElementById("watchImage");
const stageGlow = document.getElementById("stageGlow");
const totalPriceEl = document.getElementById("totalPrice");
const finishNameEl = document.getElementById("finishName");
const activeFinishLabel = document.getElementById("activeFinishLabel");
const activeSizeLabel = document.getElementById("activeSizeLabel");
const activeStrapLabel = document.getElementById("activeStrapLabel");
const sizeNoteEl = document.getElementById("sizeNote");
const engravingInput = document.getElementById("engravingInput");
const engravingPreview = document.getElementById("engravingPreview");
const charCountEl = document.getElementById("charCount");
const bagCountEl = document.getElementById("bagCount");
const toastEl = document.getElementById("toast");

// Bag drawer elements
const bagBtn = document.getElementById("bagBtn");
const bagDrawer = document.getElementById("bagDrawer");
const bagOverlay = document.getElementById("bagOverlay");
const closeBagBtn = document.getElementById("closeBagBtn");
const bagItemsEl = document.getElementById("bagItems");
const bagTotalEl = document.getElementById("bagTotal");
const checkoutBtn = document.getElementById("checkoutBtn");

let toastTimer;

function showToast(message) {
  toastEl.textContent = message;
  toastEl.classList.add("show");
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => {
    toastEl.classList.remove("show");
  }, 2600);
}

function getCurrentPrice() {
  return BASE_PRICE + finishes[state.finishKey].priceDelta + state.sizePrice + state.strapPrice;
}

function renderWatch() {
  const currentFinish = finishes[state.finishKey];

  watchImage.style.filter = currentFinish.filter;
  watchImage.style.transform = `scale(${state.scale})`;
  stageGlow.style.background = `radial-gradient(circle, ${currentFinish.glow}, transparent 70%)`;

  totalPriceEl.textContent = `$${getCurrentPrice()}`;
  finishNameEl.textContent = currentFinish.name;
  activeFinishLabel.textContent = currentFinish.name;
  activeSizeLabel.textContent = state.size;
  activeStrapLabel.textContent = state.strap;

  if (state.engraving.trim().length > 0) {
    engravingPreview.textContent = `Engraving: ${state.engraving.trim()}`;
    engravingPreview.classList.add("visible");
  } else {
    engravingPreview.classList.remove("visible");
  }
}

function renderBag() {
  bagCountEl.textContent = state.bag.length;

  if (state.bag.length === 0) {
    bagItemsEl.innerHTML = `<p class="empty-bag">Your bag is empty.</p>`;
    bagTotalEl.textContent = "$0";
    return;
  }

  let total = 0;
  bagItemsEl.innerHTML = state.bag.map((item, index) => {
    total += item.price;
    const engravingLine = item.engraving ? `<p>Engraving: "${item.engraving}"</p>` : "";
    return `
      <div class="bag-item">
        <div>
          <h4>Aether Chrono - ${item.finish}</h4>
          <p>${item.size} • ${item.strap}</p>
          ${engravingLine}
        </div>
        <div class="bag-item-right">
          <span class="bag-item-price">$${item.price}</span>
          <button class="remove-btn" data-index="${index}">Remove</button>
        </div>
      </div>
    `;
  }).join("");

  bagTotalEl.textContent = `$${total}`;
}

function openBag() {
  bagDrawer.classList.add("open");
  bagOverlay.classList.add("open");
}

function closeBag() {
  bagDrawer.classList.remove("open");
  bagOverlay.classList.remove("open");
}

// Bag drawer events
bagBtn.addEventListener("click", openBag);
closeBagBtn.addEventListener("click", closeBag);
bagOverlay.addEventListener("click", closeBag);

// Remove item from bag
bagItemsEl.addEventListener("click", (e) => {
  if (e.target.classList.contains("remove-btn")) {
    const index = Number(e.target.dataset.index);
    state.bag.splice(index, 1);
    renderBag();
  }
});

checkoutBtn.addEventListener("click", () => {
  if (state.bag.length === 0) {
    showToast("Your bag is empty.");
    return;
  }
  state.bag = [];
  renderBag();
  closeBag();
  showToast("Order placed! Thank you for customizing.");
});

// Finish swatch clicks
document.querySelectorAll("#finishSwatches .swatch").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelector("#finishSwatches .swatch.active").classList.remove("active");
    btn.classList.add("active");
    state.finishKey = btn.dataset.finish;
    renderWatch();
  });
});

// Case size clicks
document.querySelectorAll("#sizeOptions .pill").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelector("#sizeOptions .pill.active").classList.remove("active");
    btn.classList.add("active");

    state.size = btn.dataset.size;
    state.sizePrice = Number(btn.dataset.price);
    state.scale = Number(btn.dataset.scale);

    const fitNotes = { "40mm": "Compact fit", "42mm": "Standard fit", "44mm": "Bold fit" };
    sizeNoteEl.textContent = fitNotes[state.size];

    renderWatch();
  });
});

// Strap material clicks
document.querySelectorAll("#strapOptions .pill").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelector("#strapOptions .pill.active").classList.remove("active");
    btn.classList.add("active");

    state.strap = btn.dataset.strap;
    state.strapPrice = Number(btn.dataset.price);
    renderWatch();
  });
});

// Live engraving input
engravingInput.addEventListener("input", (e) => {
  state.engraving = e.target.value;
  charCountEl.textContent = `${state.engraving.length} / 16`;
  renderWatch();
});

// Add to bag
document.getElementById("addToBagBtn").addEventListener("click", () => {
  const finishName = finishes[state.finishKey].name;
  state.bag.push({
    finish: finishName,
    size: state.size,
    strap: state.strap,
    engraving: state.engraving.trim(),
    price: getCurrentPrice()
  });

  renderBag();
  showToast(`Added ${finishName} (${state.size}) to your bag.`);
});

// Reset everything to defaults
document.getElementById("resetBtn").addEventListener("click", () => {
  state.finishKey = "obsidian";
  state.size = "42mm";
  state.sizePrice = 0;
  state.scale = 1;
  state.strap = "Brushed Steel";
  state.strapPrice = 0;
  state.engraving = "";

  engravingInput.value = "";
  charCountEl.textContent = "0 / 16";
  sizeNoteEl.textContent = "Standard fit";

  document.querySelector("#finishSwatches .swatch.active").classList.remove("active");
  document.querySelector('#finishSwatches .swatch[data-finish="obsidian"]').classList.add("active");

  document.querySelector("#sizeOptions .pill.active").classList.remove("active");
  document.querySelector('#sizeOptions .pill[data-size="42mm"]').classList.add("active");

  document.querySelector("#strapOptions .pill.active").classList.remove("active");
  document.querySelector('#strapOptions .pill[data-strap="Brushed Steel"]').classList.add("active");

  renderWatch();
  showToast("Configuration reset to default.");
});

// Initial render
renderWatch();
renderBag();