const express = require("express");
const router = express.Router();

const upload = require("../middleware/upload");

const {
  register,
  verifyUser,
  login,
  getAllUsers,
  getUserById,
  updateUser,
  deleteUser,
} = require("../controllers/authController");


router.post("/register", upload.single("profilImage"), register);


router.get("/verify/:token", verifyUser);


router.post("/login", login);


router.get("/users", getAllUsers);


router.get("/users/:id", getUserById);


router.put("/users/:id", upload.single("profilImage"), updateUser);


router.delete("/users/:id", deleteUser);

module.exports = router;
