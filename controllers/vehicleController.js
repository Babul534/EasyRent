// -----------------------------------------------
// controllers/vehicleController.js
// Full CRUD for vehicles + image upload handling.
// Also handles the review/rating system.
// -----------------------------------------------

const path    = require("path");
const fs      = require("fs");
const Vehicle = require("../models/Vehicle");
const Booking = require("../models/Booking");

// @route   POST /api/vehicles
// @access  Private - Owners only
const addVehicle = async (req, res) => {
  const { name, type, brand, pricePerDay, description, location, imageUrl } = req.body;
  try {
    if (!name || !type || !brand || !pricePerDay || !location)
      return res.status(400).json({ message: "Please fill in all required fields" });

    // Use uploaded file path OR the imageUrl text field
    let finalImg = imageUrl || "";
    if (req.file) finalImg = `/uploads/${req.file.filename}`;

    const vehicle = await Vehicle.create({
      name, type, brand, pricePerDay, description, location,
      imageUrl: finalImg,
      owner: req.user._id,
    });

    res.status(201).json({ message: "Vehicle listed successfully", vehicle });
  } catch (err) {
    console.error("Add vehicle error:", err.message);
    res.status(500).json({ message: "Server error" });
  }
};

// @route   GET /api/vehicles
// @access  Public
const getAllVehicles = async (req, res) => {
  try {
    const { type, location, minPrice, maxPrice, search, sort } = req.query;
    const filter = {};

    if (type)     filter.type = type;
    if (location) filter.location = { $regex: location, $options: "i" };
    if (search)   filter.$or = [
      { name:  { $regex: search, $options: "i" } },
      { brand: { $regex: search, $options: "i" } },
    ];
    if (minPrice || maxPrice) {
      filter.pricePerDay = {};
      if (minPrice) filter.pricePerDay.$gte = Number(minPrice);
      if (maxPrice) filter.pricePerDay.$lte = Number(maxPrice);
    }

    let sortOpt = { createdAt: -1 };
    if (sort === "price_asc")   sortOpt = { pricePerDay: 1 };
    if (sort === "price_desc")  sortOpt = { pricePerDay: -1 };
    if (sort === "rating_desc") sortOpt = { rating: -1 };

    const vehicles = await Vehicle.find(filter).populate("owner", "name email").sort(sortOpt);
    res.status(200).json({ count: vehicles.length, vehicles });
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
};

// @route   GET /api/vehicles/:id
// @access  Public
const getVehicleById = async (req, res) => {
  try {
    const vehicle = await Vehicle.findById(req.params.id).populate("owner", "name email");
    if (!vehicle) return res.status(404).json({ message: "Vehicle not found" });
    res.status(200).json({ vehicle });
  } catch (err) {
    if (err.name === "CastError") return res.status(400).json({ message: "Invalid vehicle ID" });
    res.status(500).json({ message: "Server error" });
  }
};

// @route   PUT /api/vehicles/:id
// @access  Private - Owner only
const updateVehicle = async (req, res) => {
  try {
    const vehicle = await Vehicle.findById(req.params.id);
    if (!vehicle) return res.status(404).json({ message: "Vehicle not found" });

    if (vehicle.owner.toString() !== req.user._id.toString())
      return res.status(403).json({ message: "Not authorized to update this vehicle" });

    if (req.file) {
      // Delete old uploaded image if it exists
      if (vehicle.imageUrl && vehicle.imageUrl.startsWith("/uploads/")) {
        const old = path.join(__dirname, "../public", vehicle.imageUrl);
        if (fs.existsSync(old)) fs.unlinkSync(old);
      }
      req.body.imageUrl = `/uploads/${req.file.filename}`;
    }

    const updated = await Vehicle.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
    res.status(200).json({ message: "Vehicle updated", vehicle: updated });
  } catch (err) {
    if (err.name === "CastError") return res.status(400).json({ message: "Invalid vehicle ID" });
    res.status(500).json({ message: "Server error" });
  }
};

// @route   DELETE /api/vehicles/:id
// @access  Private - Owner only
const deleteVehicle = async (req, res) => {
  try {
    const vehicle = await Vehicle.findById(req.params.id);
    if (!vehicle) return res.status(404).json({ message: "Vehicle not found" });

    if (vehicle.owner.toString() !== req.user._id.toString())
      return res.status(403).json({ message: "Not authorized to delete this vehicle" });

    // Remove image file from disk
    if (vehicle.imageUrl && vehicle.imageUrl.startsWith("/uploads/")) {
      const imgPath = path.join(__dirname, "../public", vehicle.imageUrl);
      if (fs.existsSync(imgPath)) fs.unlinkSync(imgPath);
    }

    await Vehicle.findByIdAndDelete(req.params.id);
    res.status(200).json({ message: "Vehicle deleted" });
  } catch (err) {
    if (err.name === "CastError") return res.status(400).json({ message: "Invalid vehicle ID" });
    res.status(500).json({ message: "Server error" });
  }
};

// @route   GET /api/vehicles/owner/my-vehicles
// @access  Private - Owner only
const getMyVehicles = async (req, res) => {
  try {
    const vehicles = await Vehicle.find({ owner: req.user._id }).sort({ createdAt: -1 });
    res.status(200).json({ count: vehicles.length, vehicles });
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
};

// @route   POST /api/vehicles/:id/review
// @access  Private - User with completed booking
const addReview = async (req, res) => {
  const { rating, comment, bookingId } = req.body;
  const vehicleId = req.params.id;

  try {
    if (!rating || rating < 1 || rating > 5)
      return res.status(400).json({ message: "Rating must be between 1 and 5" });

    // Verify the user actually completed a booking for this vehicle
    const booking = await Booking.findOne({
      _id: bookingId, user: req.user._id, vehicle: vehicleId, status: "completed",
    });
    if (!booking) return res.status(403).json({ message: "You can only review after completing a booking" });
    if (booking.reviewed) return res.status(400).json({ message: "You have already reviewed this booking" });

    // Update vehicle's average rating
    const vehicle = await Vehicle.findById(vehicleId);
    if (!vehicle) return res.status(404).json({ message: "Vehicle not found" });

    const newTotal   = vehicle.rating * vehicle.numberOfReviews + Number(rating);
    const newCount   = vehicle.numberOfReviews + 1;
    vehicle.rating          = Math.round((newTotal / newCount) * 10) / 10;
    vehicle.numberOfReviews = newCount;
    await vehicle.save();

    // Mark the booking as reviewed so they can't rate again
    booking.reviewed = true;
    await booking.save();

    res.status(201).json({ message: "Review submitted!", rating: vehicle.rating, numberOfReviews: vehicle.numberOfReviews });
  } catch (err) {
    console.error("Review error:", err.message);
    res.status(500).json({ message: "Server error" });
  }
};

module.exports = { addVehicle, getAllVehicles, getVehicleById, updateVehicle, deleteVehicle, getMyVehicles, addReview };
