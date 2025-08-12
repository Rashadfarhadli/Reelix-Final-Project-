const express = require("express");
const router = express.Router();

const upload = require("../middleware/upload");
const authMiddleware = require("../middleware/authMiddleware");

const {
  register,
  verifyUser,
  login,
  logout,
  getAllUsers,
  getUserById,
  updateUser,
  deleteUser,
  requestPasswordReset,
  setNewPassword,
} = require("../controllers/authController");


router.post("/register", upload.single("profilImage"), register);


router.get("/verify/:token", verifyUser);


router.post("/login", login);


router.get("/logout", logout);


router.post("/request-password-reset", requestPasswordReset);
router.post("/set-new-password", setNewPassword);


router.get("/users", getAllUsers);
router.get("/users/:id", getUserById);
router.put("/users/:id", upload.single("profilImage"), updateUser);
router.delete("/users/:id", deleteUser);

module.exports = router;
