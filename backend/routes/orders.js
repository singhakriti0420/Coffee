const express = require("express");
const router = express.Router();
const { placeOrder, getAllOrders } = require("../controllers/orderController");

router.post("/api/orders", placeOrder);
router.get("/api/orders", getAllOrders);

module.exports = router;
