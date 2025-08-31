const router = require("express").Router();
const movieController = require("../controllers/movie.controller");


router.post("/", movieController.createMovie);


router.get("/", movieController.getAllMovies);


router.get("/:id", movieController.getMovieById);


router.post("/:movieId/book-seat", movieController.bookSeat);


router.put("/:id", movieController.updateMovie); 

router.delete("/:id", movieController.deleteMovie);


module.exports = router;
