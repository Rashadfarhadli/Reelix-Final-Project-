const router = require("express").Router();
const Reservation = require("../models/Reservation");
const movieController = require("../controllers/movie.controller");


router.get("/", async (req, res) => {
  try {
    const reservations = await Reservation.find().populate("userId", "gmail");
    res.json(reservations);
  } catch (err) {
    res.status(500).json({ message: "Rezervasiyaları gətirə bilmədim", error: err.message });
  }
});


router.post("/:movieId/book-seat", movieController.bookSeat);

module.exports = router;
