const express = require("express");
const router = express.Router();
const Room = require("../models/Room");
const Booking = require("../models/Booking");

router.get("/", async (req, res) => {
  try {
    const rooms = await Room.find().sort({ roomNumber: 1 });
    res.json(rooms);
  } catch (error) {
    res.status(500).json({ message: "Could not fetch rooms", error: error.message });
  }
});

router.get("/:id", async (req, res) => {
  try {
    const room = await Room.findById(req.params.id);

    if (!room) {
      return res.status(404).json({ message: "Room not found" });
    }

    res.json(room);
  } catch (error) {
    res.status(400).json({ message: "Invalid room id", error: error.message });
  }
});

router.post("/", async (req, res) => {
  try {
    const room = await Room.create(req.body);
    res.status(201).json(room);
  } catch (error) {
    res.status(400).json({ message: "Could not create room", error: error.message });
  }
});

router.put("/:id", async (req, res) => {
  try {
    const room = await Room.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    });

    if (!room) {
      return res.status(404).json({ message: "Room not found" });
    }

    res.json(room);
  } catch (error) {
    res.status(400).json({ message: "Could not update room", error: error.message });
  }
});

router.delete("/:id", async (req, res) => {
  try {
    const hasBookings = await Booking.exists({ roomId: req.params.id });
    if (hasBookings) {
      return res.status(400).json({ message: "This room has booking records and cannot be deleted" });
    }
    const room = await Room.findByIdAndDelete(req.params.id);

    if (!room) {
      return res.status(404).json({ message: "Room not found" });
    }

    res.json({ message: "Room deleted", room });
  } catch (error) {
    res.status(400).json({ message: "Could not delete room", error: error.message });
  }
});

module.exports = router;
