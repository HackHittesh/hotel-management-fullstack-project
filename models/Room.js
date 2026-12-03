const mongoose = require("mongoose");

const roomSchema = new mongoose.Schema({
  roomNumber: {
    type: String,
    required: true,
    unique: true,
    trim: true
  },
  name: {
    type: String,
    required: true,
    trim: true
  },
  type: {
    type: String,
    required: true,
    enum: ["Standard", "Deluxe", "Suite", "Family"]
  },
  price: {
    type: Number,
    required: true,
    min: 0
  },
  capacity: {
    type: Number,
    required: true,
    min: 1
  },
  description: {
    type: String,
    default: ""
  },
  amenities: {
    type: [String],
    default: []
  },
  image: {
    type: String,
    default: ""
  },
  status: {
    type: String,
    enum: ["available", "occupied", "maintenance"],
    default: "available"
  }
});

module.exports = mongoose.model("Room", roomSchema);
