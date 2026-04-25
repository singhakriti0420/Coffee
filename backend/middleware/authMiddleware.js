const ADMIN_EMAIL = "admin@coffee.com";

function requireLogin(req, res, next) {
  const user = req.body.user || req.query.user;
  if (!user) {
    return res.status(401).json({ error: "Authentication required." });
  }
  next();
}

function requireAdmin(req, res, next) {
  const user = req.body.user || req.query.user;
  if (user !== ADMIN_EMAIL) {
    return res.status(403).json({ error: "Admin access required." });
  }
  next();
}

module.exports = { requireLogin, requireAdmin };
