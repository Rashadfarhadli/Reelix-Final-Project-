const mongoose = require("mongoose");

const WorkersSchema = new mongoose.Schema(
  {
    workersImage: {
      type: String,
      required: true,
    },
    workersname: {
      type: String,
      required: true,
    },
    workersdesc: {
      type: String,
      required: true,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Workers", WorkersSchema);
