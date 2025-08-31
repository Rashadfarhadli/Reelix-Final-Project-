const mongoose = require("mongoose");
const Movie = require("../models/Movie");
const Reservation = require("../models/Reservation");
const User = require("../models/User");

exports.createMovie = async (req, res) => {
  try {
    const {
      title,
      year,
      genre,
      rating,
      time,
      publish,
      price,
      poster,
      trailerUrl,
      invest,
      description,
      director,
      age,
    } = req.body;

    if (!title) {
      return res.status(400).json({ message: "Film adı mütləqdir" });
    }

   
    const chairs = ["A", "B", "C"].map((name) => ({
      name,
      seats: Array.from({ length: 10 }, (_, i) => ({
        seatNumber: i + 1,
        isBooked: false,
        bookedByUserId: null,
      })),
    }));

    const movie = new Movie({
      title,
      year,
      genre,
      rating,
      time,
      publish,
      price,
      poster,
      trailerUrl,
      invest,
      description,
      director,
      age,
      chairs,
    });

    const savedMovie = await movie.save();
    res.status(201).json(savedMovie);
  } catch (err) {
    console.error("CreateMovie Error:", err);
    res.status(500).json({
      message: "Film yaratmaqda xəta",
      error: err.message,
    });
  }
};

exports.getAllMovies = async (req, res) => {
  try {
    const movies = await Movie.find().populate({
      path: "chairs.seats.bookedByUserId",
      select: "gmail",
    });
    res.json(movies);
  } catch (err) {
    res.status(500).json({
      message: "Filmləri gətirməkdə xəta",
      error: err.message,
    });
  }
};

exports.getMovieById = async (req, res) => {
  try {
    const movie = await Movie.findById(req.params.id).populate({
      path: "chairs.seats.bookedByUserId",
      select: "gmail",
    });

    if (!movie) return res.status(404).json({ message: "Film tapılmadı" });

    res.json(movie);
  } catch (err) {
    res.status(500).json({
      message: "Server xətası",
      error: err.message,
    });
  }
};

exports.bookSeat = async (req, res) => {
  try {
    const { movieId } = req.params;
    const { row, seatNumber, userId } = req.body;

    if (!mongoose.Types.ObjectId.isValid(userId)) {
      return res.status(400).json({ message: "Yanlış userId formatı" });
    }

    const movie = await Movie.findById(movieId);
    if (!movie) return res.status(404).json({ message: "Film tapılmadı" });

    const chair = movie.chairs.find((c) => c.name === row);
    if (!chair) return res.status(400).json({ message: "Yanlış stul adı" });

    const seat = chair.seats.find((s) => s.seatNumber === seatNumber);
    if (!seat) return res.status(400).json({ message: "Yanlış oturacaq nömrəsi" });

    if (seat.isBooked) return res.status(400).json({ message: "Bu oturacaq artıq seçilib" });

    seat.isBooked = true;
    seat.bookedByUserId = new mongoose.Types.ObjectId(userId);

    movie.markModified("chairs");
    await movie.save();

    const user = await User.findById(userId);
    if (!user) return res.status(404).json({ message: "İstifadəçi tapılmadı" });

    const newReservation = new Reservation({
      movieTitle: movie.title,
      moviePrice: movie.price,
      seatRow: row,
      seatNumber,
      userId: user._id,
      userGmail: user.gmail,
      publish: movie.publish,
    });

    await newReservation.save();

    res.status(200).json({
      message: "Oturacaq uğurla seçildi və rezervasiya yaradıldı",
      updatedSeat: {
        row,
        seatNumber,
        userId: user._id,
      },
    });
  } catch (err) {
    console.error("Rezervasiya xətası:", err);
    res.status(500).json({
      message: "Oturacaq seçməkdə xəta",
      error: err.message,
    });
  }
};

exports.updateMovie = async (req, res) => {
  try {
    const updatedMovie = await Movie.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    );

    if (!updatedMovie) {
      return res.status(404).json({ message: "Movie tapılmadı" });
    }

    res.json(updatedMovie);
  } catch (err) {
    res.status(500).json({ message: "Film yenilənmədi", error: err.message });
  }
};

exports.deleteMovie = async (req, res) => {
  try {
    const deletedMovie = await Movie.findByIdAndDelete(req.params.id);
    if (!deletedMovie) {
      return res.status(404).json({ message: "Film tapılmadı" });
    }
    res.json({ message: "Film uğurla silindi ✅" });
  } catch (err) {
    res.status(500).json({ message: "Film silinmədi", error: err.message });
  }
};
