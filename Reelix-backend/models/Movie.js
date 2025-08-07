const mongoose = require("mongoose");

const seatSchema = new mongoose.Schema({
  seatNumber: { type: Number, required: true },
  isBooked: { type: Boolean, default: false },
  bookedByUserId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "User",
    default: null,
  },
});


const chairSchema = new mongoose.Schema({
  name: { type: String, required: true }, 
  seats: [seatSchema],
});

const movieSchema = new mongoose.Schema({
  title: { type: String, required: true },
  year: Number,
  genre: String,
  rating: Number,
  time: String,
  publish: String,
  price: Number,
  poster: String,
  trailerUrl: String,
  invest: String,
  description: String,
  director: String,
  age: Number,
  chairs: [chairSchema],
});

module.exports = mongoose.model("Movie", movieSchema);
