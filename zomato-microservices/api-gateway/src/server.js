const path = require("path");
require("dotenv").config({ path: path.join(__dirname, "../.env") });

const express = require("express");
const cors = require("cors");

const {
  createProxyMiddleware
} = require("http-proxy-middleware");

const app = express();

app.use(cors());

app.get("/health", (req, res) => {
  res.json({
    service: "api-gateway",
    status: "OK"
  });
});

const USER_ORDER_SERVICE_URL = process.env.USER_ORDER_SERVICE_URL || "http://localhost:5001";
const RESTAURANT_SERVICE_URL = process.env.RESTAURANT_SERVICE_URL || "http://localhost:5002";
const RIDER_SERVICE_URL = process.env.RIDER_SERVICE_URL || "http://localhost:5003";

// User + Auth Service
app.use(
  "/api/auth",
  createProxyMiddleware({
    target: `${USER_ORDER_SERVICE_URL}/api/auth`,
    changeOrigin: true
  })
);

// Order Service
app.use(
  "/api/orders",
  createProxyMiddleware({
    target: `${USER_ORDER_SERVICE_URL}/api/orders`,
    changeOrigin: true
  })
);

// Restaurant Service
app.use(
  "/api/restaurants",
  createProxyMiddleware({
    target: `${RESTAURANT_SERVICE_URL}/api/restaurants`,
    changeOrigin: true
  })
);

// Rider Service
app.use(
  "/api/riders",
  createProxyMiddleware({
    target: `${RIDER_SERVICE_URL}/api/riders`,
    changeOrigin: true
  })
);

const PORT = process.env.PORT || 4000;

app.listen(PORT, () => {
  console.log(`API Gateway running on port ${PORT}`);
});