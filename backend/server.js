const express = require("express");
const cors = require("cors");
const path = require("path");
require("dotenv").config({ path: path.join(__dirname, ".env") });
const medicineRoutes = require("./routes/medicineRoutes");

const app = express();
const allowedOrigins = new Set(
  [
    "http://localhost:5173",
    "https://frontend-znil.vercel.app",
    ...(process.env.FRONTEND_ORIGINS || "").split(",")
  ]
    .map((origin) => origin.trim().replace(/\/+$/, ""))
    .filter(Boolean)
);

// Middleware
app.use(cors({
  origin: (origin, callback) => {
    callback(null, !origin || allowedOrigins.has(origin));
  },
  methods: ["GET", "POST"],
  credentials: true
}));

app.use(express.json({ limit: "10mb" }));
app.use(express.urlencoded({ extended: true }));

// Health check API
app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Welcome to MediScan AI Backend"
  });
});

app.use("/api/medicines", medicineRoutes);

// Server
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`MediScan AI Server running on port ${PORT}`);
});