// routes/bookingRoutes.js
const express = require("express");
const router  = express.Router();
const {
  createBooking, getUserBookings, getOwnerBookings,
  updateBookingStatus, cancelBooking,
} = require("../controllers/bookingController");
const { protect, isOwner } = require("../middleware/authMiddleware");

// NOTE: /user and /owner must come BEFORE /:id to avoid being treated as IDs
router.post("/",           protect, createBooking);
router.get("/user",        protect, getUserBookings);
router.get("/owner",       protect, isOwner, getOwnerBookings);
router.put("/:id/status",  protect, isOwner, updateBookingStatus);
router.delete("/:id",      protect, cancelBooking);

module.exports = router;
