const express = require("express");
const router = express.Router();
const {
  createSlider,
  getAllSliders,
  deleteSlider
} = require("../controllers/sliderController");

router.post("/", createSlider);         
router.get("/", getAllSliders);        
router.delete("/:id", deleteSlider);   

module.exports = router;
