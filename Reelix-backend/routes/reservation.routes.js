const router = require("express").Router();
const Reservation = require("../models/Reservation");
const Movie = require("../models/Movie");
const User = require("../models/User");
const { sendReservationEmail } = require("../controllers/emailService");

router.get("/", async (req, res) => {
  try {
    const reservations = await Reservation.find().populate("userId", "gmail");
    res.json(reservations);
  } catch (err) {
    console.error("GET /api/reservations xətası:", err);
    res.status(500).json({ message: "Rezervasiyaları gətirə bilmədim", error: err.message });
  }
});


router.get("/movie/:movieId", async (req, res) => {
  try {
    const { movieId } = req.params;
    const reservations = await Reservation.find({ movieId }).populate("userId", "gmail");
    res.json(reservations);
  } catch (err) {
    console.error(`GET /api/reservations/movie/${req.params.movieId} xətası:`, err);
    res.status(500).json({ message: "Filmin rezervasiyalarını gətirə bilmədim", error: err.message });
  }
});


router.post("/", async (req, res) => {
  console.log("Rezervasiya üçün gələn məlumatlar:", req.body);

  try {
    const { movieId, userId, seats } = req.body;

    if (!movieId || !userId || !seats || seats.length === 0) {
      return res.status(400).json({ message: "Bütün məlumatları daxil edin" });
    }

    const movie = await Movie.findById(movieId);
    if (!movie) {
      return res.status(404).json({ message: "Film tapılmadı" });
    }

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ message: "İstifadəçi tapılmadı" });
    }


    for (const seat of seats) {
      const existingReservation = await Reservation.findOne({
        movieId: movie._id,
        seatRow: seat.row,
        seatNumber: seat.seatNumber,
      });

      if (existingReservation) {
        return res.status(409).json({
          message: `Oturacaq (${seat.row}-${seat.seatNumber}) artıq rezerv olunub. Zəhmət olmasa başqa oturacaq seçin.`,
        });
      }

      const chair = movie.chairs.find(c => c.name === seat.row);
      if (!chair) {
        return res.status(400).json({ message: `Sıra tapılmadı: ${seat.row}` });
      }

      const seatToBook = chair.seats.find(s => s.seatNumber === seat.seatNumber);
      if (!seatToBook || seatToBook.isBooked) {
        return res.status(409).json({
          message: `Oturacaq artıq Movie-də rezerv olunub: ${seat.row}-${seat.seatNumber}`,
        });
      }
    }

    for (const seat of seats) {
      const chair = movie.chairs.find(c => c.name === seat.row);
      const seatToBook = chair.seats.find(s => s.seatNumber === seat.seatNumber);

      seatToBook.isBooked = true;
      seatToBook.bookedByUserId = user._id;

      const newReservation = new Reservation({
        movieId: movie._id,
        userId: user._id,
        userGmail: user.gmail,
        moviePrice: movie.price,
        movieTitle: movie.title,
        seatRow: seat.row,
        seatNumber: seat.seatNumber,
        publish: movie.publish,
      });

      await newReservation.save();

      await sendReservationEmail(
        user.gmail,
        movie.title,
        seat.row,
        seat.seatNumber,
        movie.publish
      );
    }

    movie.markModified("chairs");
    await movie.save();

    res.status(201).json({ message: "Bütün oturacaqlar uğurla rezerv olundu!" });

  } catch (err) {
    console.error("POST /api/reservations xətası:", err);
    res.status(500).json({ message: "Rezervasiya zamanı daxili xəta", error: err.message });
  }
});


module.exports = router;
