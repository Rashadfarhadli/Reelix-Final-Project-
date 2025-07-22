const express = require("express");
const router = express.Router();
const Partner = require("../models/Partner");


router.get("/", async (req, res) => {
  try {
    const partners = await Partner.find();
    res.json(partners);
  } catch (error) {
    res.status(500).json({ message: "Server xətası" });
  }
});


router.post("/", async (req, res) => {
  try {
    const { partnerImage } = req.body;

    if (!partnerImage) {
      return res.status(400).json({ message: "Şəkil linki boş ola bilməz" });
    }

    const newPartner = new Partner({ partnerImage });
    await newPartner.save();
    res.status(201).json(newPartner);
  } catch (error) {
    res.status(500).json({ message: "Server xətası" });
  }
});


router.delete("/:id", async (req, res) => {
  try {
    const { id } = req.params;
    await Partner.findByIdAndDelete(id);
    res.json({ message: "Partnyor silindi" });
  } catch (error) {
    res.status(500).json({ message: "Silinmə zamanı xəta baş verdi" });
  }
});

module.exports = router;
