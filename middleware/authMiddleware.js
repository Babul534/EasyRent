// -----------------------------------------------
// middleware/authMiddleware.js
// Protects routes that require a logged-in user.
// Reads the JWT from the Authorization header,
// verifies it, and attaches the user to req.user.
// -----------------------------------------------

const jwt  = require("jsonwebtoken");
const User = require("../models/User");

// protect: verifies the JWT token on any protected route
const protect = async (req, res, next) => {
  let token;
  if (req.headers.authorization && req.headers.authorization.startsWith("Bearer")) {
    try {
      token = req.headers.authorization.split(" ")[1];
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      req.user = await User.findById(decoded.id).select("-password");
      if (!req.user) return res.status(401).json({ message: "User not found" });
      next();
    } catch (error) {
      return res.status(401).json({ message: "Not authorized, token invalid" });
    }
  }
  if (!token) return res.status(401).json({ message: "Not authorized, no token" });
};

// isOwner: only allows users with role = "owner"
const isOwner = (req, res, next) => {
  if (req.user && req.user.role === "owner") return next();
  res.status(403).json({ message: "Access denied. Owners only." });
};

module.exports = { protect, isOwner };
