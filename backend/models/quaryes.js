const { loadDB, saveDB } = require("../config/db");

function getUsers() {
  const db = loadDB();
  return db.users || [];
}

function getOrders() {
  const db = loadDB();
  return db.orders || [];
}

function findUserByEmail(email) {
  return getUsers().find(user => user.email === email);
}

function authenticateUser(email, password) {
  return getUsers().find(user => user.email === email && user.password === password);
}

function createUser(user) {
  const db = loadDB();
  db.users = db.users || [];
  db.users.push(user);
  saveDB(db);
  return user;
}

function createOrder(order) {
  const db = loadDB();
  db.orders = db.orders || [];
  db.orders.push(order);
  saveDB(db);
  return order;
}

function getOrdersByUser(userEmail) {
  return getOrders().filter(order => order.user === userEmail);
}

module.exports = {
  getUsers,
  getOrders,
  findUserByEmail,
  authenticateUser,
  createUser,
  createOrder,
  getOrdersByUser
};
