const fs = require("fs");
const path = require("path");

const DB_PATH = path.join(__dirname, "../db.json");

function loadDB() {
  try {
    const file = fs.readFileSync(DB_PATH, "utf-8");
    return JSON.parse(file);
  } catch (error) {
    return { users: [], orders: [] };
  }
}

function saveDB(data) {
  fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2), "utf-8");
}

module.exports = { loadDB, saveDB };
