const mqtt = require("mqtt");
require("dotenv").config();

const FlowReading = require("../models/FlowReading");

const client = mqtt.connect(process.env.MQTT_BROKER_URL, {
  username: process.env.MQTT_USERNAME,
  password: process.env.MQTT_PASSWORD,
});

client.on("connect", () => {
  console.log("Connected to HiveMQ");

  client.subscribe(process.env.MQTT_TOPIC_FLOW, { qos: 1 }, (error) => {
    if (error) {
      console.error("Subscription failed:", error.message);
      return;
    }

    console.log(`Subscribed to: ${process.env.MQTT_TOPIC_FLOW}`);
  });
});

client.on("message", async (topic, message) => {
  console.log(`Received message on ${topic}: ${message.toString()}`);

  try {
    const data = JSON.parse(message.toString());

    const reading = new FlowReading({
      flowRate: Number(data.flowRate) || 0,
      totalLitres: Number(data.totalLitres) || 0,
      pumpStatus: data.pumpStatus || "OFF",
      timestamp: data.timestamp
        ? new Date(data.timestamp)
        : new Date(),
      deviceId: data.deviceId || "aquasync-01",
    });

    await reading.save();

    console.log("Flow reading saved to MongoDB:", reading);
  } catch (error) {
    console.error("MongoDB save error:", error.message);
  }
});

client.on("error", (error) => {
  console.error("MQTT Error:", error.message);
});

module.exports = client;
