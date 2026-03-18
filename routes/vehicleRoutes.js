// routes/vehicleRoutes.js - Maps vehicle endpoints to controller functions
const express  = require("express");
const router   = express.Router();
const { addVehicle, getAllVehicles, getVehicleById, updateVehicle, deleteVehicle, getMyVehicles, addReview } = require("../controllers/vehicleController");
const { protect, isOwner } = require("../middleware/authMiddleware");
const upload               = require("../middleware/uploadMiddleware");

// Public
router.get("/",                   getAllVehicles);
router.get("/owner/my-vehicles",  protect, isOwner, getMyVehicles);
router.get("/:id",                getVehicleById);

// Owner-protected with optional image upload
router.post("/",       protect, isOwner, upload.single("image"), addVehicle);
router.put("/:id",     protect, isOwner, upload.single("image"), updateVehicle);
router.delete("/:id",  protect, isOwner, deleteVehicle);

// Review (user with completed booking)
router.post("/:id/review", protect, addReview);

module.exports = router;
