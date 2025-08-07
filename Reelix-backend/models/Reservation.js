const mongoose = require("mongoose");

const reservationSchema = new mongoose.Schema({
  movieTitle: { type: String, required: true },
  moviePrice: { type: Number, required: true },
  seatRow: { type: String, required: true },
  seatNumber: { type: Number, required: true },
  userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  userGmail: { type: String, required: true },
    publish: { type: String, required: true },
}, { timestamps: true });

module.exports = mongoose.model("Reservation", reservationSchema);
