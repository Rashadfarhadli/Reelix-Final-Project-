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
      try {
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

      } catch (saveError) {
        console.error(`Oturacaq (${seat.row}-${seat.seatNumber}) yaddaşa yazılanda xəta:`, saveError);
        return res.status(500).json({
          message: `Oturacaq (${seat.row}-${seat.seatNumber}) rezervasiyası zamanı daxili xəta`,
          error: saveError.message
        });
      }
    }

    res.status(201).json({ message: "Rezervasiya uğurla tamamlandı" });
  } catch (err) {
    console.error("POST /api/reservations xətası:", err);
    res.status(500).json({ message: "Rezervasiya zamanı daxili xəta", error: err.message });
  }
});


module.exports = router;
