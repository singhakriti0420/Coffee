const { createOrder, getOrders, getOrdersByUser } = require("../models/quaryes");

function placeOrder(req, res) {
  const { user, items, total } = req.body;

  if (!user || !items || !Array.isArray(items) || items.length === 0 || typeof total !== "number") {
    return res.status(400).json({ error: "Order must include a user, items, and a numeric total." });
  }

  const order = {
    id: Date.now(),
    user,
    items,
    total,
    createdAt: new Date().toISOString()
  };

  createOrder(order);
  return res.status(201).json({ message: "Order placed.", order });
}

function getAllOrders(req, res) {
  const { user } = req.query;
  if (user) {
    return res.json(getOrdersByUser(user));
  }

  return res.json(getOrders());
}

module.exports = { placeOrder, getAllOrders };
