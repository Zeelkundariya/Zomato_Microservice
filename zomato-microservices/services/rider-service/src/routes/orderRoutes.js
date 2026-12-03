const express = require("express");

const auth = require("../middleware/auth");

const {
  getOrders,
  getOrderById,
  acceptOrder,
  deliverOrder
} = require("../controllers/orderController");

const router = express.Router();

router.use(auth);

router.get("/", getOrders);
router.get("/:id", getOrderById);
router.patch("/:id/accept", acceptOrder);
router.patch("/:id/deliver", deliverOrder);

module.exports = router;
