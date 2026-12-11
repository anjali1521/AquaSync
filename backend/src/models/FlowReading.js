
const mongoose = require("mongoose");

const flowReadingSchema = new mongoose.Schema({
  flowRate: {
    type: Number,
    default: 0
  },
  totalLitres: {
    type: Number,
    default: 0
  },
  pumpStatus: {
    type: String,
    default: "OFF"
  },
  timestamp: {
    type: Date,
    default: Date.now
  },
  deviceId: {
    type: String,
    default: "aquasync-01"
  }
});

module.exports = mongoose.model(
  "FlowReading",
  flowReadingSchema,
  "flowReadings"
);
