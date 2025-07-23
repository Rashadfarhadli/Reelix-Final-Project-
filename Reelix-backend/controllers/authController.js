const User = require("../models/User");
const bcrypt = require("bcrypt");
const crypto = require("crypto");
const jwt = require("jsonwebtoken");
const sendMail = require("../utils/sendMail");


exports.register = async (req, res) => {
  try {
    const { name, gmail, password, age } = req.body;
    const profilImage = req.file ? req.file.path : null;

    const existUser = await User.findOne({ gmail });
    if (existUser) return res.status(400).json({ message: "User already exists" });

    const hashedPassword = await bcrypt.hash(password, 10);
    const verificationToken = crypto.randomBytes(32).toString("hex");

    const newUser = new User({
      name,
      gmail,
      password: hashedPassword,
      age,
      profilImage,
      verificationToken,
    });

    await newUser.save();

    const verifyUrl = `http://localhost:5000/api/auth/verify/${verificationToken}`;
    const html = `
      <h3>Salam əziz tamaşaçı, ${name}!</h3>
<p>Səni görmək xoş oldu!</p>
<p>Hesabınızı təsdiqləmək üçün aşağıdakı linkə klikləyin:</p>
<a href="${verifyUrl}" style="
  display: inline-block;
  background-color: #1A73E8; /* Mavi rəngi daha müasir bir tonla əvəz etdim */
  color: white;
  padding: 12px 25px; /* Daha böyük padding */
  text-decoration: none;
  border-radius: 8px; /* Daha çox yuvarlaq künclər */
  font-weight: bold;
  font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; /* Daha geniş istifadə olunan şrift */
  font-size: 16px; /* Şrift ölçüsü */
  line-height: 1.5;
  text-align: center;
  box-shadow: 0 4px 10px rgba(0, 0, 0, 0.1); /* Zərif kölgə */
  -webkit-transition: all 0.3s ease; /* Keçid effekti */
  -moz-transition: all 0.3s ease;
  -ms-transition: all 0.3s ease;
  -o-transition: all 0.3s ease;
  transition: all 0.3s ease;
">
  Hesabımı Təsdiqlə
</a>
<p style="margin-top: 20px; color: #666666; font-size: 14px;">
  Əgər siz qeydiyyatdan keçməmisinizsə, bu emaili nəzərə almayın.
</p>
    `;

    await sendMail(gmail, "Hesabınızı təsdiqləyin", html);

    res.status(201).json({ message: "Qeydiyyat uğurludur. Email adresinizi təsdiqləyin." });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};


exports.verifyUser = async (req, res) => {
  try {
    const token = req.params.token;
    const user = await User.findOne({ verificationToken: token });

    if (!user) return res.status(400).json({ message: "Invalid or expired token" });

    user.isVerified = true;
    user.verificationToken = null;
    await user.save();

    res.status(200).json({ message: "Email verified successfully. You can login now." });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};


exports.login = async (req, res) => {
  try {
    const { gmail, password } = req.body;
    const user = await User.findOne({ gmail });
    if (!user) return res.status(404).json({ message: "istifadəçi Tapılmadı" });
    if (!user.isVerified) return res.status(401).json({ message: "Please verify your email first" });

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(400).json({ message: "Şifrə yanlışdır" });

    const token = jwt.sign({ id: user._id, gmail: user.gmail }, process.env.JWT_SECRET, {
      expiresIn: process.env.JWT_EXPIRE || "1d",
    });

    res.status(200).json({
      message: "Login successful",
      token,
      user: {
        id: user._id,
        name: user.name,
        gmail: user.gmail,
        age: user.age,
        profilImage: user.profilImage,
      },
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};


exports.getAllUsers = async (req, res) => {
  try {
    const users = await User.find().select("-password -verificationToken");
    res.status(200).json(users);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};


exports.getUserById = async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select("-password -verificationToken");
    if (!user) return res.status(404).json({ message: "User not found" });
    res.status(200).json(user);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};


exports.updateUser = async (req, res) => {
  try {
    const { name, age, profilImage } = req.body;
    const updateData = { name, age };
    if (req.file) updateData.profilImage = req.file.path;

    const user = await User.findByIdAndUpdate(req.params.id, updateData, { new: true }).select("-password -verificationToken");
    if (!user) return res.status(404).json({ message: "User not found" });

    res.status(200).json({ message: "User updated", user });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};


exports.deleteUser = async (req, res) => {
  try {
    const user = await User.findByIdAndDelete(req.params.id);
    if (!user) return res.status(404).json({ message: "User not found" });

    res.status(200).json({ message: "User deleted" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
