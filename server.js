// -----------------------------------------------
// server.js - EasyRent Main Entry Point
// Sets up Express, connects to MongoDB,
// registers middleware and routes, starts server.
// -----------------------------------------------

require("dotenv").config(); // Load .env variables FIRST

const express = require("express");
const cors    = require("cors");
const path    = require("path");

const connectDB      = require("./config/db");
const authRoutes     = require("./routes/authRoutes");
const vehicleRoutes  = require("./routes/vehicleRoutes");
const bookingRoutes  = require("./routes/bookingRoutes");

// Connect to MongoDB
connectDB();

const app = express();

// ---- Middleware ----
app.use(cors());          // Allow requests from frontend
app.use(express.json());  // Parse JSON request bodies

// Serve static files (HTML, CSS, JS, uploads)
// This makes /uploads/filename.jpg accessible in the browser
app.use(express.static(path.join(__dirname, "public")));

// ---- API Routes ----
app.use("/api/auth",     authRoutes);
app.use("/api/vehicles", vehicleRoutes);
app.use("/api/bookings", bookingRoutes);

// ---- Default route (serve index.html) ----
app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "public", "index.html"));
});

// ---- 404 handler ----
app.use((req, res) => {
  res.status(404).json({ message: "Route not found" });
});

// ---- Global error handler ----
app.use((err, req, res, next) => {
  console.error("Server error:", err.message);
  if (err.code === "LIMIT_FILE_SIZE")
    return res.status(400).json({ message: "Image must be smaller than 5MB" });
  res.status(500).json({ message: err.message || "Something went wrong" });
});

// ---- Start server ----
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`\n🚗 EasyRent server running at http://localhost:${PORT}`);
  console.log(`📁 Open public/index.html or visit http://localhost:${PORT}/index.html\n`);
});
