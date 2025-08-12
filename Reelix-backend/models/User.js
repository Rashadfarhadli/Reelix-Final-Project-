const mongoose = require("mongoose");

const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  gmail: { type: String, required: true, unique: true },
  age: { type: Number, required: true },
  profilImage: { type: String },
  password: { type: String, required: true },
  isVerified: { type: Boolean, default: false },
  verificationToken: { type: String },
  resetPasswordToken: { type: String }, 
  resetPasswordExpire: { type: Date },    
});

module.exports = mongoose.model("User", userSchema);
