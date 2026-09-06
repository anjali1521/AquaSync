const express = require("express");
const FlowReading = require("../models/FlowReading");
const router = express.Router();

router.get("/", async (req, res) => {
  try {
    const readings = await FlowReading.find().sort({ timestamp: -1 });
    res.json(readings);
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch flow readings" });
  }
});

router.get("/latest", async (req, res) => {
  try {
    const reading = await FlowReading.findOne().sort({ timestamp: -1 });
    res.json(reading);
  } catch (error) {
    res.status(500).json({ message: "Failed to fetch latest reading" });
  }
});

module.exports = router;