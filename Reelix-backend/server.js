const express = require("express");
const mongoose = require("mongoose");
const dotenv = require("dotenv");
const authRoutes = require("./routes/authRoutes");
const sliderRoutes = require("./routes/sliderRoutes");
const partnerRoutes = require("./routes/partnerRoutes");
const workersRoute = require("./routes/workersRoute");
const contactRoute = require("./routes/contactRoute");


dotenv.config();
const app = express();
app.use(express.json());

mongoose.connect(process.env.MONGO_URI)
  .then(() => console.log("MongoDB connected"))
  .catch(err => console.error("Mongo error", err));

app.use("/api/auth", authRoutes);
app.use("/api/sliders", sliderRoutes);
app.use("/api/partners", partnerRoutes);
app.use("/api/workers", workersRoute);
app.use("/api/contacts", contactRoute);

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server is running on port ${PORT}`));
