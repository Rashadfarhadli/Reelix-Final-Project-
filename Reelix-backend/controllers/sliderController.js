const Slider = require("../models/Slider");


exports.createSlider = async (req, res) => {
  try {
    const { sliderImage } = req.body;
    if (!sliderImage) return res.status(400).json({ message: "Şəkil linki boş ola bilməz" });

    const newSlider = new Slider({ sliderImage });
    await newSlider.save();
    res.status(201).json({ message: "Slider əlavə olundu", slider: newSlider });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};


exports.getAllSliders = async (req, res) => {
  try {
    const sliders = await Slider.find().sort({ createdAt: -1 });
    res.status(200).json(sliders);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};


exports.deleteSlider = async (req, res) => {
  try {
    const deleted = await Slider.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ message: "Slider tapılmadı" });
    res.status(200).json({ message: "Slider silindi" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
