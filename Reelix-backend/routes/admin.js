const express = require("express");
const router = express.Router();
const Admin = require("../models/Admin");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");


const authMiddleware = (req, res, next) => {
  const token = req.cookies.token || "";
  if (!token) return res.status(401).json({ message: "Token tapılmadı, giriş tələb olunur" });

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded;
    next();
  } catch (err) {
    return res.status(401).json({ message: "Token etibarsızdır" });
  }
};


router.post("/register", async (req, res) => {
  const { AdminUsername, AdminPassword, AdminImage } = req.body;
  try {
    const existingAdmin = await Admin.findOne({ AdminUsername });
    if (existingAdmin) return res.status(400).json({ message: "Admin artıq mövcuddur" });

    const hashedPassword = await bcrypt.hash(AdminPassword, 10);
    const newAdmin = new Admin({ AdminUsername, AdminPassword: hashedPassword, AdminImage });
    await newAdmin.save();

    res.status(201).json({ message: "Admin yaradıldı", admin: newAdmin });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});


router.post("/login", async (req, res) => {
  const { AdminUsername, AdminPassword } = req.body;
  try {
    const admin = await Admin.findOne({ AdminUsername });
    if (!admin) return res.status(400).json({ message: "Admin tapılmadı" });

    const isMatch = await bcrypt.compare(AdminPassword, admin.AdminPassword);
    if (!isMatch) return res.status(400).json({ message: "Şifrə səhvdir" });

    const token = jwt.sign({ id: admin._id }, process.env.JWT_SECRET, { expiresIn: "1d" });
    res.cookie("token", token, { httpOnly: true, maxAge: 24 * 60 * 60 * 1000 });

    res.json({ message: "Giriş uğurlu", admin: { AdminUsername: admin.AdminUsername, AdminImage: admin.AdminImage, _id: admin._id } });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});


router.get("/me", authMiddleware, async (req, res) => {
  try {
    const admin = await Admin.findById(req.user.id).select("-AdminPassword");
    if (!admin) return res.status(404).json({ message: "Admin tapılmadı" });
    res.json(admin);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});


router.post("/logout", (req, res) => {
  res.clearCookie("token");
  res.json({ message: "Çıxış edildi" });
});


router.get("/", authMiddleware, async (req, res) => {
  try {
    const admins = await Admin.find().select("-AdminPassword"); 
    res.json(admins);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});


router.delete("/:id", authMiddleware, async (req, res) => {
  try {
    const admin = await Admin.findByIdAndDelete(req.params.id);
    if (!admin) return res.status(404).json({ message: "Admin tapılmadı" });

    res.json({ message: "Admin silindi" });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
