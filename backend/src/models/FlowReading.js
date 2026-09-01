const mongoose = require("mongoose");

const flowReadingSchema = new mongoose.Schema({
  flowRate: Number,
  pumpStatus: String,
  timestamp: Date,
  deviceId: String
});

module.exports = mongoose.model(
  "FlowReading",
  flowReadingSchema,
  "flowReadings"
);