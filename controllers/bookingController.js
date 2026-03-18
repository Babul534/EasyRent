// -----------------------------------------------
// controllers/bookingController.js
// Create bookings, view history, update status,
// and cancel bookings.
// Price = pricePerDay × number of days
// -----------------------------------------------

const Booking = require("../models/Booking");
const Vehicle = require("../models/Vehicle");

// Helper: count days between two dates
const daysBetween = (start, end) =>
  Math.ceil((new Date(end) - new Date(start)) / (1000 * 60 * 60 * 24));

// @route   POST /api/bookings
// @access  Private - logged-in users
const createBooking = async (req, res) => {
  const { vehicleId, startDate, endDate, note } = req.body;
  try {
    if (!vehicleId || !startDate || !endDate)
      return res.status(400).json({ message: "Vehicle ID, start date, and end date are required" });

    const start = new Date(startDate);
    const end   = new Date(endDate);
    const today = new Date(); today.setHours(0,0,0,0);

    if (start < today) return res.status(400).json({ message: "Start date cannot be in the past" });
    if (end <= start)  return res.status(400).json({ message: "End date must be after start date" });

    const vehicle = await Vehicle.findById(vehicleId);
    if (!vehicle)            return res.status(404).json({ message: "Vehicle not found" });
    if (!vehicle.isAvailable) return res.status(400).json({ message: "Vehicle is not available" });

    if (vehicle.owner.toString() === req.user._id.toString())
      return res.status(400).json({ message: "You cannot book your own vehicle" });

    // Check for date conflicts with existing bookings
    const conflict = await Booking.findOne({
      vehicle: vehicleId,
      status:  { $in: ["pending", "confirmed"] },
      $or:     [{ startDate: { $lte: end }, endDate: { $gte: start } }],
    });
    if (conflict) return res.status(400).json({ message: "Vehicle is already booked for these dates" });

    const totalDays  = daysBetween(startDate, endDate);
    const totalPrice = totalDays * vehicle.pricePerDay;

    const booking = await Booking.create({
      user: req.user._id, vehicle: vehicleId,
      startDate: start, endDate: end,
      totalDays, totalPrice, note: note || "",
    });

    const populated = await Booking.findById(booking._id)
      .populate("vehicle", "name type brand location pricePerDay imageUrl")
      .populate("user", "name email");

    res.status(201).json({ message: "Booking created! Waiting for owner confirmation.", booking: populated });
  } catch (err) {
    console.error("Create booking error:", err.message);
    if (err.name === "CastError") return res.status(400).json({ message: "Invalid vehicle ID" });
    res.status(500).json({ message: "Server error" });
  }
};

// @route   GET /api/bookings/user
// @access  Private
const getUserBookings = async (req, res) => {
  try {
    const bookings = await Booking.find({ user: req.user._id })
      .populate({ path: "vehicle", populate: { path: "owner", select: "name email" } })
      .sort({ createdAt: -1 });
    res.status(200).json({ count: bookings.length, bookings });
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
};

// @route   GET /api/bookings/owner
// @access  Private - Owner
const getOwnerBookings = async (req, res) => {
  try {
    const myVehicles = await Vehicle.find({ owner: req.user._id }).select("_id");
    const ids = myVehicles.map(v => v._id);
    if (!ids.length) return res.status(200).json({ count: 0, bookings: [] });

    const bookings = await Booking.find({ vehicle: { $in: ids } })
      .populate("vehicle", "name type brand location pricePerDay imageUrl")
      .populate("user", "name email")
      .sort({ createdAt: -1 });
    res.status(200).json({ count: bookings.length, bookings });
  } catch (err) {
    res.status(500).json({ message: "Server error" });
  }
};

// @route   PUT /api/bookings/:id/status
// @access  Private - Owner
const updateBookingStatus = async (req, res) => {
  const { status } = req.body;
  const allowed = ["confirmed", "completed", "cancelled"];
  try {
    if (!allowed.includes(status))
      return res.status(400).json({ message: `Status must be: ${allowed.join(", ")}` });

    const booking = await Booking.findById(req.params.id).populate("vehicle");
    if (!booking) return res.status(404).json({ message: "Booking not found" });

    if (booking.vehicle.owner.toString() !== req.user._id.toString())
      return res.status(403).json({ message: "Not authorized" });

    if (["cancelled","completed"].includes(booking.status))
      return res.status(400).json({ message: `Cannot update a ${booking.status} booking` });

    booking.status = status;
    await booking.save();
    res.status(200).json({ message: `Status updated to ${status}`, booking });
  } catch (err) {
    if (err.name === "CastError") return res.status(400).json({ message: "Invalid booking ID" });
    res.status(500).json({ message: "Server error" });
  }
};

// @route   DELETE /api/bookings/:id
// @access  Private - booking owner (user)
const cancelBooking = async (req, res) => {
  try {
    const booking = await Booking.findById(req.params.id);
    if (!booking) return res.status(404).json({ message: "Booking not found" });

    if (booking.user.toString() !== req.user._id.toString())
      return res.status(403).json({ message: "Not authorized" });

    if (["completed","cancelled"].includes(booking.status))
      return res.status(400).json({ message: `Cannot cancel a ${booking.status} booking` });

    booking.status = "cancelled";
    await booking.save();
    res.status(200).json({ message: "Booking cancelled", booking });
  } catch (err) {
    if (err.name === "CastError") return res.status(400).json({ message: "Invalid booking ID" });
    res.status(500).json({ message: "Server error" });
  }
};

module.exports = { createBooking, getUserBookings, getOwnerBookings, updateBookingStatus, cancelBooking };
