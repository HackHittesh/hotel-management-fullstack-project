const express = require("express");
const router = express.Router();
const Booking = require("../models/Booking");
const Room = require("../models/Room");

// GET /api/bookings - used by the admin dashboard
router.get("/", async (req, res) => {
  try {
    const bookings = await Booking.find()
      .populate("roomId", "name roomNumber price")
      .sort({ createdAt: -1 });
    res.json(bookings);
  } catch (error) {
    res.status(500).json({ message: "Could not fetch bookings", error: error.message });
  }
});

// GET /api/bookings/stats - small dashboard summary, calculated from live data
router.get("/stats", async (req, res) => {
  try {
    const [totalRooms, availableRooms, totalBookings, revenue] = await Promise.all([
      Room.countDocuments(),
      Room.countDocuments({ status: "available" }),
      Booking.countDocuments(),
      Booking.aggregate([
        { $match: { status: { $in: ["confirmed", "completed"] } } },
        { $group: { _id: null, total: { $sum: "$totalAmount" } } }
      ])
    ]);
    res.json({
      totalRooms,
      availableRooms,
      totalBookings,
      revenue: revenue[0] ? revenue[0].total : 0
    });
  } catch (error) {
    res.status(500).json({ message: "Could not calculate statistics", error: error.message });
  }
});

// POST /api/bookings - price and availability are checked on the server
router.post("/", async (req, res) => {
  try {
    const { guestName, email, phone, roomId, checkIn, checkOut, guests } = req.body;
    const room = await Room.findById(roomId);
    if (!room) return res.status(404).json({ message: "Selected room was not found" });
    if (room.status !== "available") {
      return res.status(400).json({ message: "This room is not currently available" });
    }

    const checkInDate = new Date(checkIn);
    const checkOutDate = new Date(checkOut);
    const nights = Math.ceil((checkOutDate - checkInDate) / 86400000);
    if (!Number.isFinite(nights) || nights < 1) {
      return res.status(400).json({ message: "Check-out must be at least one day after check-in" });
    }
    if (Number(guests) > room.capacity) {
      return res.status(400).json({ message: `This room allows up to ${room.capacity} guest(s)` });
    }

    const overlap = await Booking.exists({
      roomId,
      status: { $in: ["pending", "confirmed"] },
      checkIn: { $lt: checkOutDate },
      checkOut: { $gt: checkInDate }
    });
    if (overlap) {
      return res.status(409).json({ message: "This room is already booked for the selected dates" });
    }

    const booking = await Booking.create({
      guestName, email, phone, roomId, checkIn: checkInDate, checkOut: checkOutDate,
      guests: Number(guests), totalAmount: room.price * nights, status: "pending"
    });
    const result = await booking.populate("roomId", "name roomNumber price");
    res.status(201).json(result);
  } catch (error) {
    res.status(400).json({ message: "Could not create booking", error: error.message });
  }
});

// PATCH /api/bookings/:id/status - staff confirmation/cancellation control
router.patch("/:id/status", async (req, res) => {
  const allowed = ["pending", "confirmed", "cancelled", "completed"];
  if (!allowed.includes(req.body.status)) {
    return res.status(400).json({ message: "Invalid booking status" });
  }
  try {
    const booking = await Booking.findByIdAndUpdate(
      req.params.id,
      { status: req.body.status },
      { new: true, runValidators: true }
    ).populate("roomId", "name roomNumber price");
    if (!booking) return res.status(404).json({ message: "Booking not found" });
    res.json(booking);
  } catch (error) {
    res.status(400).json({ message: "Could not update booking", error: error.message });
  }
});

module.exports = router;
