const mongoose = require("mongoose");

const AdminSchema = new mongoose.Schema({
    AdminUsername: { type: String, required: true, unique: true },
    AdminPassword: { type: String, required: true },
    AdminImage: { type: String, default: "" },
}, { timestamps: true });

module.exports = mongoose.model("Admin", AdminSchema);
