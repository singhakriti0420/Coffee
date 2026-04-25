const API_BASE = window.location.hostname === 'localhost' 
  ? 'http://localhost:3000/api'
  : `${window.location.origin}/api`;

const API = API_BASE;
const ADMIN_EMAIL = "admin@coffee.com";

function getCurrentUser() {
  return localStorage.getItem("user");
}

function isAdmin() {
  return getCurrentUser() === ADMIN_EMAIL;
}

function updateNav() {
  const navAuth = document.getElementById("nav-auth");
  if (!navAuth) return;
  const user = getCurrentUser();
  if (user) {
    navAuth.textContent = "Logout";
    navAuth.href = "#";
    navAuth.onclick = function (event) {
      event.preventDefault();
      logout();
    };
  } else {
    navAuth.textContent = "Login";
    navAuth.href = "login.html";
    navAuth.onclick = null;
  }
}

function logout() {
  localStorage.removeItem("user");
  localStorage.removeItem("coffeeCart");
  localStorage.removeItem("pendingOrder");
  window.location.href = "login.html";
}

async function signup(event) {
  event.preventDefault();
  const email = document.getElementById("email").value.trim();
  const password = document.getElementById("password").value.trim();
  const confirmPassword = document.getElementById("confirmPassword").value.trim();

  if (!email || !password) {
    return alert("Email and password are required.");
  }
  if (password !== confirmPassword) {
    return alert("Passwords do not match.");
  }

  const response = await fetch(API + "/signup", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password })
  });

  if (!response.ok) {
    const error = await response.json();
    return alert(error.error || "Signup failed.");
  }

  alert("Signup successful.");
  window.location.href = "login.html";
}

async function login(event) {
  event.preventDefault();
  const email = document.getElementById("email").value.trim();
  const password = document.getElementById("password").value.trim();

  if (!email || !password) {
    return alert("Email and password are required.");
  }

  const response = await fetch(API + "/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password })
  });

  const data = await response.json();
  if (data.success) {
    localStorage.setItem("user", email);
    window.location.href = email === ADMIN_EMAIL ? "admin.html" : "menu.html";
  } else {
    alert(data.error || "Invalid credentials.");
  }
}

function getCart() {
  try {
    return JSON.parse(localStorage.getItem("coffeeCart") || "[]");
  } catch (error) {
    return [];
  }
}

function saveCart(cart) {
  localStorage.setItem("coffeeCart", JSON.stringify(cart));
}

function protectPage(options = {}) {
  const user = getCurrentUser();
  if (!user) {
    window.location.href = "login.html";
    return false;
  }
  if (options.admin && !isAdmin()) {
    alert("Admin access only.");
    window.location.href = "login.html";
    return false;
  }
  return true;
}

function updateCartCount() {
  const badge = document.getElementById("cart-count");
  if (!badge) return;
  badge.textContent = getCart().reduce((sum, item) => sum + item.quantity, 0);
}

async function fetchProducts() {
  try {
    const response = await fetch(API + "/products");
    if (!response.ok) throw new Error("Product load failed");
    return await response.json();
  } catch (error) {
    return [
      { name: "Espresso", price: 150, image: "images/brew3.jpg", description: "Strong and rich shot of coffee." },
      { name: "Latte", price: 200, image: "images/latte.jpg", description: "Creamy blend of espresso and steamed milk." },
      { name: "Cappuccino", price: 180, image: "images/cappuccino.jpg", description: "Smooth espresso topped with milk foam." },
      { name: "Mocha", price: 220, image: "images/mocha.jpg", description: "Chocolate-flavored espresso drink." },
      { name: "Cold Brew", price: 240, image: "images/coldbrew.jpg", description: "Chilled slow-brewed coffee with smooth flavor." },
      { name: "Americano", price: 170, image: "images/americano-9.webp", description: "Espresso diluted with hot water for a bold taste." }
    ];
  }
}

async function loadMenu() {
  const menuElement = document.getElementById("menu");
  if (!menuElement) return;
  if (!protectPage()) return;
  updateNav();
  updateCartCount();

  const products = await fetchProducts();
  menuElement.innerHTML = products
    .map(
      coffee => `
      <article class="menu-card menu-item">
        <img src="${coffee.image}" alt="${coffee.name}" loading="lazy" />
        <div>
          <h3>${coffee.name}</h3>
          <p>${coffee.description}</p>
          <p><strong>Rs ${coffee.price.toFixed(2)}</strong></p>
        </div>
        <div class="menu-actions">
          <button class="btn btn-secondary" type="button" onclick="addToCart('${coffee.name}', ${coffee.price})">Add to Cart</button>
          <button class="btn" type="button" onclick="quickOrder('${coffee.name}', ${coffee.price})">Order Now</button>
        </div>
      </article>`
    )
    .join("");
}

function addToCart(name, price) {
  if (!protectPage()) return;
  const cart = getCart();
  const existing = cart.find(item => item.name === name);
  if (existing) {
    existing.quantity += 1;
  } else {
    cart.push({ id: Date.now() + Math.random(), name, price, quantity: 1 });
  }
  saveCart(cart);
  updateCartCount();
  alert(`${name} added to your cart.`);
}

function savePendingOrder(order) {
  localStorage.setItem("pendingOrder", JSON.stringify(order));
}

function loadPendingOrder() {
  try {
    return JSON.parse(localStorage.getItem("pendingOrder"));
  } catch {
    return null;
  }
}

function clearPendingOrder() {
  localStorage.removeItem("pendingOrder");
}

async function quickOrder(name, price) {
  if (!protectPage()) return;
  const order = {
    user: getCurrentUser(),
    items: [{ name, price, quantity: 1 }],
    total: price,
    createdAt: new Date().toISOString(),
    existing: false
  };
  savePendingOrder(order);
  window.location.href = "payment.html";
}

function renderCart() {
  const container = document.getElementById("cart-items");
  if (!container) return;
  if (!protectPage()) return;
  updateNav();
  updateCartCount();

  const cart = getCart();
  if (cart.length === 0) {
    container.innerHTML = `<div class="empty-state"><p>Your cart is empty.</p><a class="btn" href="menu.html">Browse menu</a></div>`;
    document.getElementById("cart-summary").innerHTML = "";
    return;
  }

  container.innerHTML = cart
    .map(item => `
      <div class="cart-item">
        <div>
          <strong>${item.name}</strong>
          <p>Rs ${item.price.toFixed(2)} x ${item.quantity}</p>
        </div>
        <div class="cart-item-actions">
          <button class="btn btn-secondary" type="button" onclick="updateQuantity(${item.id}, -1)">-</button>
          <span>${item.quantity}</span>
          <button class="btn btn-secondary" type="button" onclick="updateQuantity(${item.id}, 1)">+</button>
          <button class="btn" type="button" onclick="removeFromCart(${item.id})">Remove</button>
        </div>
      </div>`)
    .join("");

  const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  document.getElementById("cart-summary").innerHTML = `
    <div class="cart-summary-inner">
      <div>
        <p>Total</p>
        <strong>Rs ${total.toFixed(2)}</strong>
      </div>
      <button class="btn" type="button" onclick="placeCartOrder()">Proceed to Payment</button>
    </div>`;
}

function updateQuantity(itemId, delta) {
  const cart = getCart();
  const updated = cart.map(item => {
    if (item.id === itemId) {
      const quantity = item.quantity + delta;
      return { ...item, quantity: quantity > 0 ? quantity : 1 };
    }
    return item;
  });
  saveCart(updated);
  renderCart();
  updateCartCount();
}

function removeFromCart(itemId) {
  const cart = getCart().filter(item => item.id !== itemId);
  saveCart(cart);
  renderCart();
  updateCartCount();
}

function placeCartOrder() {
  if (!protectPage()) return;
  const cart = getCart();
  if (cart.length === 0) {
    return alert("Your cart is empty.");
  }

  const total = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const order = {
    user: getCurrentUser(),
    items: cart,
    total,
    createdAt: new Date().toISOString(),
    existing: false
  };

  savePendingOrder(order);
  window.location.href = "payment.html";
}

async function submitOrder(order) {
  if (order.existing) {
    clearPendingOrder();
    alert("Payment completed successfully.");
    window.location.href = "orders.html";
    return;
  }

  const response = await fetch(API + "/orders", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ user: order.user, items: order.items, total: order.total })
  });

  if (!response.ok) {
    const result = await response.json();
    return alert(result.error || "Unable to complete the payment.");
  }

  saveCart([]);
  updateCartCount();
  clearPendingOrder();
  alert("Payment completed successfully.");
  window.location.href = "orders.html";
}

async function loadUserOrders() {
  const list = document.getElementById("orders-list");
  const summaryContent = document.getElementById("summary-content");
  if (!list || !summaryContent) return;
  if (!protectPage()) return;
  updateNav();

  const response = await fetch(API + "/orders?user=" + encodeURIComponent(getCurrentUser()));
  if (!response.ok) return;
  const userOrders = await response.json();

  if (userOrders.length === 0) {
    list.innerHTML = `<div class="empty-state"><p>No orders found yet.</p><a class="btn" href="menu.html">Start ordering</a></div>`;
    summaryContent.innerHTML = "";
    return;
  }

  list.innerHTML = userOrders
    .flatMap(order =>
      order.items.map(item => `
        <div class="order-item-card">
          <div class="order-item-image">
            <img src="../images/cappuccino.jpg" alt="${item.name}" onerror="this.src='data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 width=%22120%22 height=%22120%22%3E%3Crect fill=%22%23f5f5f5%22 width=%22120%22 height=%22120%22/%3E%3Ctext x=%2250%25%22 y=%2250%25%22 dominant-baseline=%22middle%22 text-anchor=%22middle%22 font-family=%22Arial%22 font-size=%2214%22 fill=%22%23999%22%3ECoffee%3C/text%3E%3C/svg%3E'" />
          </div>
          <div class="order-item-content">
            <div class="order-item-header">
              <div>
                <div class="order-item-name">${item.name}</div>
                <div class="order-item-date">${new Date(order.createdAt).toLocaleDateString()}</div>
              </div>
            </div>
            <div class="order-item-details">
              <div class="order-item-price">Rs ${item.price.toFixed(2)}</div>
              <div class="quantity-selector">
                <div class="quantity-value">${item.quantity}</div>
              </div>
            </div>
          </div>
        </div>`)
    )
    .join("");

  const allItems = userOrders.flatMap(order => order.items);
  const subtotal = allItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
  const tax = Math.round(subtotal * 0.10 * 100) / 100;
  const total = subtotal + tax;

  const itemsSummary = allItems
    .map(item => `
      <div class="summary-item">
        <span class="summary-item-name">${item.name} x ${item.quantity}</span>
        <strong>Rs ${(item.price * item.quantity).toFixed(2)}</strong>
      </div>`)
    .join("");

  summaryContent.innerHTML = `
    ${itemsSummary}
    <div class="summary-item subtotal">
      <span>Subtotal</span>
      <strong>Rs ${subtotal.toFixed(2)}</strong>
    </div>
    <div class="summary-item">
      <span>Sales Tax</span>
      <strong>Rs ${tax.toFixed(2)}</strong>
    </div>
    <div class="summary-item">
      <span>Shipping</span>
      <strong>Free</strong>
    </div>
    <div class="summary-total">
      <span class="summary-total-label">Total</span>
      <span class="summary-total-amount">Rs ${total.toFixed(2)}</span>
    </div>
    <button class="summary-btn" type="button" onclick="goToPaymentFromOrders()">Proceed to Payment</button>
  `;
}

async function goToPaymentFromOrders() {
  if (!protectPage()) return;

  const response = await fetch(API + "/orders?user=" + encodeURIComponent(getCurrentUser()));
  if (!response.ok) return alert("Unable to load your orders.");

  const orders = await response.json();
  const items = orders.flatMap(order => order.items);
  if (items.length === 0) {
    return alert("No completed orders available for payment.");
  }

  const total = items.reduce((sum, item) => sum + item.price * item.quantity, 0);
  savePendingOrder({ user: getCurrentUser(), items, total, existing: true });
  window.location.href = "payment.html";
}

async function loadAllOrders() {
  const list = document.getElementById("orders-list");
  if (!list) return;
  if (!protectPage({ admin: true })) return;
  updateNav();

  const response = await fetch(API + "/orders");
  if (!response.ok) return;
  const orders = await response.json();

  if (orders.length === 0) {
    list.innerHTML = `<div class="empty-state"><p>No orders have been placed yet.</p></div>`;
    return;
  }

  list.innerHTML = orders
    .map(order => `
      <article class="order-card">
        <div class="order-header">
          <span>${order.user}</span>
          <span>${new Date(order.createdAt).toLocaleString()}</span>
        </div>
        <div class="order-items">
          ${order.items.map(item => `<div>${item.name} x ${item.quantity} - Rs ${item.price.toFixed(2)}</div>`).join("")}
        </div>
        <div class="order-total">Total: Rs ${order.total.toFixed(2)}</div>
      </article>`)
    .join("");
}

function loadPaymentPage() {
  const form = document.getElementById("payment-form");
  const details = document.getElementById("payment-order-details");
  if (!form || !details) return;
  if (!protectPage()) return;
  updateNav();
  updateCartCount();

  const pending = loadPendingOrder();
  if (!pending) {
    details.innerHTML = `<div class="empty-state"><p>No payment data found.</p><a class="btn" href="menu.html">Back to menu</a></div>`;
    return;
  }

  details.innerHTML = `
    <div class="payment-summary-card">
      <h2>Order details</h2>
      ${pending.items
        .map(item => `
          <div class="summary-item">
            <span>${item.name} x ${item.quantity}</span>
            <strong>Rs ${(item.price * item.quantity).toFixed(2)}</strong>
          </div>`)
        .join("")}
      <div class="summary-item subtotal">
        <span>Total</span>
        <strong>Rs ${pending.total.toFixed(2)}</strong>
      </div>
    </div>`;
}

async function completePayment(event) {
  event.preventDefault();
  const form = event.target;
  const cardName = form.querySelector("#card-name").value.trim();
  const cardNumber = form.querySelector("#card-number").value.trim();
  const expiry = form.querySelector("#card-expiry").value.trim();
  const cvc = form.querySelector("#card-cvc").value.trim();

  if (!cardName || !cardNumber || !expiry || !cvc) {
    return alert("Please fill in all payment details.");
  }
  if (!/^[0-9]{13,19}$/.test(cardNumber.replace(/\s+/g, ""))) {
    return alert("Enter a valid card number.");
  }

  const pending = loadPendingOrder();
  if (!pending) {
    return alert("No order is ready for payment.");
  }

  await submitOrder(pending);
}

function initPage() {
  updateNav();

  if (document.getElementById("menu")) {
    loadMenu();
    return;
  }
  if (document.getElementById("cart-items")) {
    renderCart();
    return;
  }
  if (document.getElementById("orders-list") && window.location.pathname.endsWith("orders.html")) {
    loadUserOrders();
    return;
  }
  if (document.getElementById("orders-list") && window.location.pathname.endsWith("admin.html")) {
    loadAllOrders();
    return;
  }
  if (document.getElementById("payment-form")) {
    loadPaymentPage();
    return;
  }
}

document.addEventListener("DOMContentLoaded", initPage);
