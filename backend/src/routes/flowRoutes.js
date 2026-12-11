
const express = require("express");
const FlowReading = require("../models/FlowReading");
const mqttClient = require("../mqtt/mqttClient");

const router = express.Router();

// Get latest 100 readings (History page)
router.get("/", async (req, res) => {
  try {
    const readings = await FlowReading.find()
      .sort({ timestamp: -1 })
      .limit(100);

    res.json(readings);
  } catch (error) {
    console.error("History error:", error);
    res.status(500).json({
      message: "Failed to fetch flow readings"
    });
  }
});

// Get only the latest reading (Dashboard page)
router.get("/latest", async (req, res) => {
  try {
    const reading = await FlowReading.findOne()
      .sort({ timestamp: -1 });

    res.json(reading);
  } catch (error) {
    console.error("Latest reading error:", error);
    res.status(500).json({
      message: "Failed to fetch latest reading"
    });
  }
});

// Control pump through MQTT
router.post("/pump", (req, res) => {
  const { status } = req.body;

  if (!["ON", "OFF"].includes(status)) {
    return res.status(400).json({
      message: "Status must be ON or OFF"
    });
  }

  if (!mqttClient.connected) {
    return res.status(503).json({
      message: "MQTT is not connected"
    });
  }

  const topic =
    process.env.MQTT_TOPIC_PUMP || "aquasync/pump/control";

  mqttClient.publish(topic, status, { qos: 1 }, (error) => {
    if (error) {
      console.error("Pump command failed:", error.message);

      return res.status(500).json({
        message: "Failed to send pump command"
      });
    }

    console.log(`Pump command sent: ${status}`);

    res.json({
      success: true,
      message: `Pump ${status} command sent`,
      status
    });
  });
});

module.exports = router;
