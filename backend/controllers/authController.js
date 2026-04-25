const { findUserByEmail, authenticateUser, createUser } = require("../models/quaryes");

const ADMIN_EMAIL = "admin@coffee.com";

function signup(req, res) {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ error: "Email and password are required." });
  }

  if (findUserByEmail(email)) {
    return res.status(409).json({ error: "Email already exists." });
  }

  createUser({ email, password });
  return res.status(201).json({ message: "Signup successful." });
}

function login(req, res) {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ success: false, error: "Email and password are required." });
  }

  const user = authenticateUser(email, password);
  if (!user) {
    return res.status(401).json({ success: false, error: "Invalid credentials." });
  }

  return res.json({ success: true, isAdmin: email === ADMIN_EMAIL });
}

module.exports = { signup, login };
