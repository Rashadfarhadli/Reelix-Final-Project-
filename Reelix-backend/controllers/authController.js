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
    if (existUser)
      return res.status(400).json({ message: "İstifadəçi artıq mövcuddur" });

   
    const hashedPassword = await bcrypt.hash(password, 10);
    const verificationToken = crypto.randomBytes(32).toString("hex");

   
    const newUser = new User({
      name,
      gmail,
      password: hashedPassword,
      age,
      profilImage,
      verificationToken,
      isVerified: false,
    });

    await newUser.save();

    
    const verifyUrl = `http://localhost:5000/api/auth/verify/${verificationToken}`;
    const html = `
      <h3>Salam əziz ${name}!</h3>
      <p>Hesabınızı təsdiqləmək üçün bu linkə klikləyin:</p>
      <a href="${verifyUrl}" style="padding: 10px 20px; background-color: #1A73E8; color: white; border-radius: 5px; text-decoration: none;">Hesabımı Təsdiqlə</a>
    `;

    await sendMail(gmail, "Hesabınızı təsdiqləyin", html);

    res
      .status(201)
      .json({ message: "Qeydiyyat uğurla tamamlandı. Email-i təsdiqləyin." });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};


exports.verifyUser = async (req, res) => {
  try {
    const token = req.params.token;
    const user = await User.findOne({ verificationToken: token });

    if (!user)
      return res.status(400).json({ message: "Token etibarsız və ya vaxtı keçmişdir" });

    user.isVerified = true;
    user.verificationToken = null;
    await user.save();


    res.redirect("http://localhost:5173/account-verified");
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};


exports.login = async (req, res) => {
  try {
    const { gmail, password } = req.body;
    const user = await User.findOne({ gmail });
    if (!user) return res.status(404).json({ message: "İstifadəçi tapılmadı" });
    if (!user.isVerified)
      return res.status(401).json({ message: "Zəhmət olmasa email-i təsdiqləyin" });

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(400).json({ message: "Şifrə yanlışdır" });

    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, {
      expiresIn: process.env.JWT_EXPIRE || "1d",
    });

    res
      .cookie("token", token, {
        httpOnly: true,
        secure: false,
        sameSite: "Lax",
        maxAge: 24 * 60 * 60 * 1000,
        path: "/",
      })
      .cookie(
        "user",
        JSON.stringify({
          id: user._id,
          name: user.name,
          gmail: user.gmail,
          age: user.age,
          profilImage: user.profilImage,
        }),
        {
          httpOnly: false,
          maxAge: 24 * 60 * 60 * 1000,
          path: "/",
        }
      )
      .status(200)
      .json({ message: "Giriş uğurla tamamlandı" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};


exports.logout = async (req, res) => {
  res
    .clearCookie("token", { path: "/", httpOnly: true, sameSite: "Lax" })
    .clearCookie("user", { path: "/" })
    .clearCookie("movieFavorites", { path: "/" })
    .status(200)
    .json({ message: "Çıxış uğurla tamamlandı" });
};


exports.requestPasswordReset = async (req, res) => {
  try {
    const { gmail } = req.body;
    if (!gmail) {
      return res.status(400).json({ message: "E-poçt ünvanı mütləqdir" });
    }

    const user = await User.findOne({ gmail });
    if (!user) {
      return res.status(404).json({ message: "İstifadəçi tapılmadı" });
    }

   
    const resetToken = crypto.randomBytes(32).toString("hex");
    user.resetPasswordToken = resetToken;
    user.resetPasswordExpire = Date.now() + 60 * 60 * 1000; 

    await user.save();

   
   const resetUrl = `http://localhost:5173/password-reset?token=${resetToken}&email=${gmail}`;


    const html = `
      <h3>Şifrə sıfırlama</h3>
      <p>Şifrəni sıfırlamaq üçün aşağıdakı linkə klikləyin (link 1 saat keçərlidir):</p>
      <a href="${resetUrl}" style="padding: 10px 20px; background-color: #f97316; color: white; border-radius: 5px; text-decoration: none;">Şifrəni sıfırla</a>
    `;

    await sendMail(gmail, "Şifrə sıfırlama linki", html);

    res.status(200).json({ success: true, message: "Şifrə sıfırlama linki göndərildi." });
  } catch (err) {
    console.error("requestPasswordReset error:", err);
    res.status(500).json({ message: "Xəta baş verdi" });
  }
};


exports.setNewPassword = async (req, res) => {
  try {
    const { gmail, token, newPassword } = req.body;
    if (!gmail || !token || !newPassword) {
      return res.status(400).json({ message: "Email, token və yeni şifrə mütləqdir" });
    }

   
    const user = await User.findOne({
      gmail,
      resetPasswordToken: token,
      resetPasswordExpire: { $gt: Date.now() },
    });

    if (!user) {
      return res.status(400).json({ message: "Token etibarsız və ya vaxtı keçmişdir" });
    }

    const hashedPassword = await bcrypt.hash(newPassword, 10);
    user.password = hashedPassword;
    user.resetPasswordToken = null;
    user.resetPasswordExpire = null;
    await user.save();

    res.status(200).json({ success: true, message: "Şifrə uğurla dəyişdirildi" });
  } catch (err) {
    console.error("setNewPassword error:", err);
    res.status(500).json({ message: "Xəta baş verdi" });
  }
};


exports.getAllUsers = async (req, res) => {
  try {
    const users = await User.find().select("-password -verificationToken -resetPasswordToken -resetPasswordExpire");
    res.status(200).json(users);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};


exports.getUserById = async (req, res) => {
  try {
    const user = await User.findById(req.params.id).select("-password -verificationToken -resetPasswordToken -resetPasswordExpire");
    if (!user) return res.status(404).json({ message: "İstifadəçi tapılmadı" });
    res.status(200).json(user);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};


exports.updateUser = async (req, res) => {
  try {
    const { name, age } = req.body;
    const updateData = { name, age };
    if (req.file) updateData.profilImage = req.file.path;

    const user = await User.findByIdAndUpdate(req.params.id, updateData, {
      new: true,
    }).select("-password -verificationToken -resetPasswordToken -resetPasswordExpire");

    if (!user) return res.status(404).json({ message: "İstifadəçi tapılmadı" });

    res.status(200).json({ message: "İstifadəçi yeniləndi", user });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};


exports.deleteUser = async (req, res) => {
  try {
    const user = await User.findByIdAndDelete(req.params.id);
    if (!user) return res.status(404).json({ message: "İstifadəçi tapılmadı" });

    res.status(200).json({ message: "İstifadəçi silindi" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
