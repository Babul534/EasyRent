// -----------------------------------------------
// models/Vehicle.js
// Defines the structure for a Vehicle listing.
// Each vehicle belongs to one owner (User).
// Rating fields are updated by the Review logic.
// -----------------------------------------------

const mongoose = require("mongoose");

const vehicleSchema = new mongoose.Schema(
  {
    name:        { type: String, required: [true, "Vehicle name is required"], trim: true },
    type:        { type: String, enum: ["car", "bike", "scooter"], required: true },
    brand:       { type: String, required: [true, "Brand is required"], trim: true },
    pricePerDay: { type: Number, required: [true, "Price is required"], min: 1 },
    description: { type: String, default: "" },
    // imageUrl stores the path to the uploaded image: /uploads/filename.jpg
    imageUrl:    { type: String, default: "" },
    location:    { type: String, required: [true, "Location is required"], trim: true },
    // Reference to the owner User document
    owner:       { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    isAvailable: { type: Boolean, default: true },
    // Rating stats - auto-updated when reviews are added
    rating:          { type: Number, default: 0, min: 0, max: 5 },
    numberOfReviews: { type: Number, default: 0 },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Vehicle", vehicleSchema);
