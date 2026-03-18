// -----------------------------------------------
// models/Booking.js
// A booking is created when a user picks a vehicle
// and selects start/end dates. Price is calculated
// automatically and stored so it doesn't change later.
// -----------------------------------------------

const mongoose = require("mongoose");

const bookingSchema = new mongoose.Schema(
  {
    user:    { type: mongoose.Schema.Types.ObjectId, ref: "User",    required: true },
    vehicle: { type: mongoose.Schema.Types.ObjectId, ref: "Vehicle", required: true },
    startDate:  { type: Date,   required: true },
    endDate:    { type: Date,   required: true },
    totalDays:  { type: Number, required: true, min: 1 },
    // Store price at time of booking so it doesn't change if owner updates price later
    totalPrice: { type: Number, required: true },
    // Booking lifecycle: pending -> confirmed -> completed (or cancelled)
    status: {
      type: String,
      enum: ["pending", "confirmed", "completed", "cancelled"],
      default: "pending",
    },
    note: { type: String, default: "" },
    // Track if user has already left a review for this booking
    reviewed: { type: Boolean, default: false },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Booking", bookingSchema);
