const { pool } = require("../config/db");

// GET ALL ORDERS / DELIVERIES
const getOrders = async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT * FROM deliveries ORDER BY created_at DESC`
    );

    res.json({
      orders: result.rows
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
};

// GET ONE ORDER (CONNECTS WITH RESTAURANT SERVICE)
const getOrderById = async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT * FROM deliveries WHERE id = $1`,
      [req.params.id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Order not found" });
    }

    const order = result.rows[0];

    // Connect with Restaurant Service to get restaurant details (name, address)
    let restaurant = null;
    try {
      const restResponse = await fetch(
        `http://localhost:5002/api/restaurants/${order.restaurant_id}`
      );
      if (restResponse.ok) {
        restaurant = await restResponse.json();
      }
    } catch (err) {
      console.log("Restaurant service not reachable:", err.message);
    }

    res.json({
      order,
      restaurant
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
};

// ACCEPT ORDER (Rider accepts delivery)
const acceptOrder = async (req, res) => {
  try {
    const result = await pool.query(
      `
      UPDATE deliveries
      SET rider_id = $1, status = 'ASSIGNED'
      WHERE id = $2
      RETURNING *
      `,
      [req.user.id, req.params.id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: "Order not found" });
    }

    // Update rider status to BUSY
    await pool.query(
      `UPDATE riders SET status = 'BUSY' WHERE id = $1`,
      [req.user.id]
    );

    res.json({
      message: "Order accepted by rider",
      order: result.rows[0]
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
};

// DELIVER ORDER (Rider marks order as delivered)
const deliverOrder = async (req, res) => {
  try {
    const result = await pool.query(
      `
      UPDATE deliveries
      SET status = 'DELIVERED'
      WHERE id = $1 AND rider_id = $2
      RETURNING *
      `,
      [req.params.id, req.user.id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({
        message: "Order not found or not assigned to you"
      });
    }

    // Set rider status back to AVAILABLE
    await pool.query(
      `UPDATE riders SET status = 'AVAILABLE' WHERE id = $1`,
      [req.user.id]
    );

    res.json({
      message: "Order delivered successfully",
      order: result.rows[0]
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server error" });
  }
};

module.exports = {
  getOrders,
  getOrderById,
  acceptOrder,
  deliverOrder
};
