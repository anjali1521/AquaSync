const mongoose = require("mongoose");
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

    console.log(
      `Subscribed to: ${process.env.MQTT_TOPIC_FLOW}`
    );
  });
});

client.on("message", async (topic, message) => {
  console.log(`Received message on ${topic}: ${message.toString()}`);

  try {
    const data = JSON.parse(message.toString());

    const reading = new FlowReading({
      flowRate: data.flowRate,
      pumpStatus: data.pumpStatus,
      timestamp: data.timestamp,
      deviceId: data.deviceId,
    });

    await reading.save();
    console.log("Database:", mongoose.connection.db.databaseName);
    console.log("Collection:", FlowReading.collection.name);
    console.log("Saved ID:", reading._id);

    console.log("Flow reading saved to MongoDB");
  } catch (error) {
    console.error("MongoDB save error:", error.message);
  }
});

client.on("error", (error) => {
  console.error("MQTT Error:", error.message);
});

module.exports = client;