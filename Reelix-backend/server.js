const cors = require("cors");
const express = require("express");
const cookieParser = require("cookie-parser");
const mongoose = require("mongoose");
const dotenv = require("dotenv");
const path = require("path");


const authRoutes = require("./routes/authRoutes");
const sliderRoutes = require("./routes/sliderRoutes");
const partnerRoutes = require("./routes/partnerRoutes");
const workersRoute = require("./routes/workersRoute");
const contactRoute = require("./routes/contactRoute");
const movieRoutes = require("./routes/movie.routes");
const reservationRoutes = require("./routes/reservation.routes");
const paymentRoutes = require("./routes/stripe.routes");
const adminRoutes = require("./routes/admin");


const authController = require('./controllers/authController');

dotenv.config();
const app = express();


const corsOptions = {
  origin: "http://localhost:5173", 
  credentials: true,
};

app.use(cors(corsOptions));
app.use(cookieParser());
app.use(express.json());
app.use("/uploads", express.static(path.join(__dirname, "uploads")));


mongoose
  .connect(process.env.MONGO_URI)
  .then(() => console.log("✅ MongoDB connected"))
  .catch((err) => console.error("❌ Mongo error:", err));


app.use("/api/auth", authRoutes);
app.use("/api/sliders", sliderRoutes);
app.use("/api/partners", partnerRoutes);
app.use("/api/workers", workersRoute);
app.use("/api/contacts", contactRoute);
app.use("/api/movies", movieRoutes);
app.use("/api/reservations", reservationRoutes);
app.use("/api/payments", paymentRoutes);
app.use("/api/admin", adminRoutes);





const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`🚀 Server is running on port ${PORT}`));
