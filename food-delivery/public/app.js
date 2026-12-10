// ─── State ────────────────────────────────────────────────────────────────────
const cart = {}; // { itemId: { item, quantity } }

// ─── DOM refs ─────────────────────────────────────────────────────────────────
const menuGrid      = document.getElementById("menu-grid");
const cartItems     = document.getElementById("cart-items");
const cartCount     = document.getElementById("cart-count");
const cartTotal     = document.getElementById("cart-total");
const placeOrderBtn = document.getElementById("place-order-btn");
const filterBtns    = document.querySelectorAll(".filter-btn");
const toast         = document.getElementById("toast");
const modalOverlay  = document.getElementById("modal-overlay");
const modalContent  = document.getElementById("modal-content");
const modalClose    = document.getElementById("modal-close");

// ─── Toast ────────────────────────────────────────────────────────────────────
let toastTimer;
function showToast(msg, type = "info") {
  clearTimeout(toastTimer);
  toast.textContent = msg;
  toast.className = `show ${type}`;
  toastTimer = setTimeout(() => { toast.className = ""; }, 3000);
}

// ─── Render menu ──────────────────────────────────────────────────────────────
function renderMenu(items) {
  menuGrid.innerHTML = "";
  if (!items.length) {
    menuGrid.innerHTML = "<p style='color:var(--muted)'>No items in this category.</p>";
    return;
  }
  items.forEach((item) => {
    const card = document.createElement("div");
    card.className = "menu-card";
    card.dataset.id = item.id;
    card.innerHTML = `
      <div class="menu-card-emoji">${item.image}</div>
      <div class="menu-card-name">${item.name}</div>
      <div class="menu-card-desc">${item.description}</div>
      <div class="menu-card-footer">
        <span class="menu-card-price">$${item.price.toFixed(2)}</span>
        <button class="add-btn" aria-label="Add ${item.name} to cart" data-id="${item.id}">+</button>
      </div>`;
    menuGrid.appendChild(card);
  });
}

// ─── Cart helpers ─────────────────────────────────────────────────────────────
function totalItems() {
  return Object.values(cart).reduce((s, e) => s + e.quantity, 0);
}
function totalPrice() {
  return Object.values(cart).reduce((s, e) => s + e.item.price * e.quantity, 0);
}

function renderCart() {
  cartItems.innerHTML = "";
  const entries = Object.values(cart);
  if (!entries.length) {
    cartItems.innerHTML = '<li class="cart-empty">Your cart is empty.</li>';
    cartTotal.textContent = "$0.00";
    placeOrderBtn.disabled = true;
    cartCount.textContent = "0";
    return;
  }

  entries.forEach(({ item, quantity }) => {
    const li = document.createElement("li");
    li.className = "cart-item";
    li.innerHTML = `
      <span class="cart-item-name">${item.image} ${item.name}</span>
      <button class="qty-btn" data-action="dec" data-id="${item.id}">−</button>
      <span class="cart-item-qty">${quantity}</span>
      <button class="qty-btn" data-action="inc" data-id="${item.id}">+</button>
      <span class="cart-item-price">$${(item.price * quantity).toFixed(2)}</span>`;
    cartItems.appendChild(li);
  });

  cartTotal.textContent = `$${totalPrice().toFixed(2)}`;
  cartCount.textContent = totalItems();
  placeOrderBtn.disabled = false;
}

function addToCart(item) {
  if (cart[item.id]) cart[item.id].quantity++;
  else cart[item.id] = { item, quantity: 1 };
  renderCart();
  showToast(`${item.name} added to cart!`);
}

function changeQty(id, delta) {
  if (!cart[id]) return;
  cart[id].quantity += delta;
  if (cart[id].quantity <= 0) delete cart[id];
  renderCart();
}

// ─── Load menu from API ───────────────────────────────────────────────────────
let allItems = [];
let activeCategory = "All";

async function loadMenu() {
  try {
    const res  = await fetch("/api/menu");
    const data = await res.json();
    allItems = data.items;
    renderMenu(allItems);
  } catch {
    menuGrid.innerHTML = "<p style='color:red'>Failed to load menu. Is the server running?</p>";
  }
}

// ─── Category filter ──────────────────────────────────────────────────────────
filterBtns.forEach((btn) => {
  btn.addEventListener("click", () => {
    filterBtns.forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
    activeCategory = btn.dataset.category;
    const filtered = activeCategory === "All"
      ? allItems
      : allItems.filter((i) => i.category === activeCategory);
    renderMenu(filtered);
  });
});

// ─── Event delegation: add to cart ───────────────────────────────────────────
menuGrid.addEventListener("click", (e) => {
  const btn = e.target.closest(".add-btn");
  if (!btn) return;
  const id   = parseInt(btn.dataset.id, 10);
  const item = allItems.find((i) => i.id === id);
  if (item) addToCart(item);
});

// ─── Event delegation: cart qty buttons ──────────────────────────────────────
cartItems.addEventListener("click", (e) => {
  const btn = e.target.closest(".qty-btn");
  if (!btn) return;
  const id     = parseInt(btn.dataset.id, 10);
  const action = btn.dataset.action;
  changeQty(id, action === "inc" ? 1 : -1);
});

// ─── Place order ──────────────────────────────────────────────────────────────
placeOrderBtn.addEventListener("click", async () => {
  const name    = document.getElementById("customer-name").value.trim();
  const address = document.getElementById("customer-address").value.trim();
  const phone   = document.getElementById("customer-phone").value.trim();

  if (!name)    { showToast("Please enter your name.", "error"); return; }
  if (!address) { showToast("Please enter your delivery address.", "error"); return; }
  if (!Object.keys(cart).length) { showToast("Your cart is empty.", "error"); return; }

  const payload = {
    customerName: name,
    address,
    phone,
    items: Object.values(cart).map(({ item, quantity }) => ({ id: item.id, quantity })),
  };

  placeOrderBtn.disabled = true;
  placeOrderBtn.textContent = "Placing order…";

  try {
    const res  = await fetch("/api/orders", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = await res.json();

    if (res.ok) {
      showOrderModal(data.order);
      // clear cart + form
      Object.keys(cart).forEach((k) => delete cart[k]);
      renderCart();
      document.getElementById("customer-name").value    = "";
      document.getElementById("customer-address").value = "";
      document.getElementById("customer-phone").value   = "";
    } else {
      const msg = data.errors ? data.errors.join(" ") : (data.error || "Order failed.");
      showToast(msg, "error");
    }
  } catch {
    showToast("Network error. Please try again.", "error");
  } finally {
    placeOrderBtn.disabled = false;
    placeOrderBtn.textContent = "Place Order";
  }
});

// ─── Order confirmation modal ─────────────────────────────────────────────────
function showOrderModal(order) {
  const itemLines = order.items
    .map((i) => `<div>${i.image} ${i.name} × ${i.quantity} — $${i.subtotal.toFixed(2)}</div>`)
    .join("");

  modalContent.innerHTML = `
    <h2>🎉 Order Confirmed!</h2>
    <p>Your food is being prepared and will be delivered soon.</p>
    <div class="modal-details">
      <strong>Order #${order.orderId}</strong>
      ${itemLines}
      <hr style="margin:.5rem 0;border-color:#ddd">
      <div style="font-weight:700">Total: $${order.total.toFixed(2)}</div>
      <div style="margin-top:.4rem;color:#555">📍 ${order.address}</div>
    </div>`;
  modalOverlay.classList.add("open");
}

modalClose.addEventListener("click", () => modalOverlay.classList.remove("open"));
modalOverlay.addEventListener("click", (e) => {
  if (e.target === modalOverlay) modalOverlay.classList.remove("open");
});

// ─── Init ─────────────────────────────────────────────────────────────────────
loadMenu();
renderCart();
