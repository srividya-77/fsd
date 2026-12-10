const http = require("http");
const fs   = require("fs");
const path = require("path");
const { restaurant, menuItems } = require("./data/menu");

const PORT = 3000;

// ─── In-memory order store ────────────────────────────────────────────────────
const orders = [];
let nextOrderId = 1000;

// ─── MIME types for static files ─────────────────────────────────────────────
const MIME = {
  ".html": "text/html",
  ".css":  "text/css",
  ".js":   "application/javascript",
  ".json": "application/json",
  ".ico":  "image/x-icon",
};

// ─── Helpers ──────────────────────────────────────────────────────────────────
function serveStatic(res, filePath) {
  const ext = path.extname(filePath);
  const contentType = MIME[ext] || "text/plain";
  fs.readFile(filePath, (err, data) => {
    if (err) {
      res.writeHead(404, { "Content-Type": "text/plain" });
      res.end("404 – File not found");
    } else {
      res.writeHead(200, { "Content-Type": contentType });
      res.end(data);
    }
  });
}

function sendJSON(res, statusCode, payload) {
  const body = JSON.stringify(payload);
  res.writeHead(statusCode, {
    "Content-Type": "application/json",
    "Content-Length": Buffer.byteLength(body),
  });
  res.end(body);
}

function readBody(req) {
  return new Promise((resolve, reject) => {
    let raw = "";
    req.on("data", (chunk) => { raw += chunk; });
    req.on("end",  () => {
      try { resolve(JSON.parse(raw)); }
      catch { reject(new Error("Invalid JSON")); }
    });
    req.on("error", reject);
  });
}

function validateOrder(body) {
  const errors = [];
  if (!body.customerName || typeof body.customerName !== "string" || !body.customerName.trim())
    errors.push("customerName is required.");
  if (!body.address || typeof body.address !== "string" || !body.address.trim())
    errors.push("address is required.");
  if (!Array.isArray(body.items) || body.items.length === 0)
    errors.push("items must be a non-empty array.");
  else {
    body.items.forEach((item, i) => {
      if (!Number.isInteger(item.id))       errors.push(`items[${i}].id must be an integer.`);
      if (!Number.isInteger(item.quantity) || item.quantity < 1)
        errors.push(`items[${i}].quantity must be a positive integer.`);
    });
  }
  return errors;
}

// ─── Router ───────────────────────────────────────────────────────────────────
async function router(req, res) {
  const url    = new URL(req.url, `http://localhost:${PORT}`);
  const method = req.method.toUpperCase();
  const route  = url.pathname.replace(/\/$/, "") || "/";

  console.log(`${new Date().toISOString()}  ${method}  ${route}`);

  // ── GET /  →  serve homepage ───────────────────────────────────────────────
  if (method === "GET" && route === "/") {
    return serveStatic(res, path.join(__dirname, "public", "index.html"));
  }

  // ── GET /public/* static files ─────────────────────────────────────────────
  if (method === "GET" && route.startsWith("/public/")) {
    const filePath = path.join(__dirname, route);
    // prevent path traversal
    if (!filePath.startsWith(path.join(__dirname, "public"))) {
      res.writeHead(403); res.end("Forbidden"); return;
    }
    return serveStatic(res, filePath);
  }

  // ── GET /api/restaurant ────────────────────────────────────────────────────
  if (method === "GET" && route === "/api/restaurant") {
    return sendJSON(res, 200, restaurant);
  }

  // ── GET /api/menu  (optional ?category=Mains) ─────────────────────────────
  if (method === "GET" && route === "/api/menu") {
    const cat = url.searchParams.get("category");
    const items = cat
      ? menuItems.filter((i) => i.category.toLowerCase() === cat.toLowerCase())
      : menuItems;
    return sendJSON(res, 200, { restaurant, items });
  }

  // ── POST /api/orders  –  place an order ───────────────────────────────────
  if (method === "POST" && route === "/api/orders") {
    let body;
    try { body = await readBody(req); }
    catch { return sendJSON(res, 400, { error: "Request body must be valid JSON." }); }

    const errors = validateOrder(body);
    if (errors.length) return sendJSON(res, 422, { errors });

    // Resolve each item against the menu
    const resolvedItems = [];
    for (const { id, quantity } of body.items) {
      const menuItem = menuItems.find((m) => m.id === id);
      if (!menuItem)
        return sendJSON(res, 404, { error: `Menu item with id ${id} not found.` });
      resolvedItems.push({ ...menuItem, quantity, subtotal: +(menuItem.price * quantity).toFixed(2) });
    }

    const total = +resolvedItems.reduce((s, i) => s + i.subtotal, 0).toFixed(2);
    const order = {
      orderId:      nextOrderId++,
      customerName: body.customerName.trim(),
      address:      body.address.trim(),
      phone:        body.phone ? body.phone.trim() : "",
      items:        resolvedItems,
      total,
      status:       "Received",
      placedAt:     new Date().toISOString(),
    };
    orders.push(order);

    console.log(`  ↳ Order #${order.orderId} placed  total=$${total}`);
    return sendJSON(res, 201, { message: "Order placed successfully!", order });
  }

  // ── GET /api/orders  –  list all orders (admin/demo) ──────────────────────
  if (method === "GET" && route === "/api/orders") {
    return sendJSON(res, 200, { count: orders.length, orders });
  }

  // ── GET /api/orders/:id ────────────────────────────────────────────────────
  if (method === "GET" && route.startsWith("/api/orders/")) {
    const id    = parseInt(route.split("/").pop(), 10);
    const order = orders.find((o) => o.orderId === id);
    if (!order) return sendJSON(res, 404, { error: `Order #${id} not found.` });
    return sendJSON(res, 200, order);
  }

  // ── 404 fallback ───────────────────────────────────────────────────────────
  sendJSON(res, 404, { error: `Route ${method} ${route} not found.` });
}

// ─── Start server ─────────────────────────────────────────────────────────────
const server = http.createServer((req, res) => {
  router(req, res).catch((err) => {
    console.error("Unhandled error:", err);
    if (!res.headersSent) sendJSON(res, 500, { error: "Internal server error." });
  });
});

server.listen(PORT, () => {
  console.log(`\n🍴  The Golden Fork – Food Delivery Server`);
  console.log(`   Listening on http://localhost:${PORT}\n`);
  console.log("   Routes:");
  console.log("   GET  /                  → Homepage");
  console.log("   GET  /api/restaurant    → Restaurant info");
  console.log("   GET  /api/menu          → Full menu");
  console.log("   GET  /api/menu?category=Mains");
  console.log("   POST /api/orders        → Place an order");
  console.log("   GET  /api/orders        → List all orders");
  console.log("   GET  /api/orders/:id    → Single order\n");
});
