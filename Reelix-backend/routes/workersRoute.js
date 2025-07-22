const router = require("express").Router();
const Workers = require("../models/Workers");


router.post("/", async (req, res) => {
  try {
    const newWorker = new Workers(req.body);
    const saved = await newWorker.save();
    res.status(201).json(saved);
  } catch (err) {
    res.status(500).json(err);
  }
});


router.get("/", async (req, res) => {
  try {
    const allWorkers = await Workers.find();
    res.status(200).json(allWorkers);
  } catch (err) {
    res.status(500).json(err);
  }
});


router.get("/:id", async (req, res) => {
  try {
    const worker = await Workers.findById(req.params.id);
    res.status(200).json(worker);
  } catch (err) {
    res.status(500).json(err);
  }
});


router.put("/:id", async (req, res) => {
  try {
    const updated = await Workers.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    );
    res.status(200).json(updated);
  } catch (err) {
    res.status(500).json(err);
  }
});


router.delete("/:id", async (req, res) => {
  try {
    await Workers.findByIdAndDelete(req.params.id);
    res.status(200).json("Worker silindi");
  } catch (err) {
    res.status(500).json(err);
  }
});

module.exports = router;
