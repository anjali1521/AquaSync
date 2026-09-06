const mqtt = require("mqtt");
require("dotenv").config();

const client = mqtt.connect(process.env.MQTT_BROKER_URL, {
  username: process.env.MQTT_USERNAME,
  password: process.env.MQTT_PASSWORD,
});

const topic = process.env.MQTT_TOPIC_FLOW;

let pumpStatus = "OFF";
let flowRate = 0;

client.on("connect", () => {
  console.log("Simulator connected to HiveMQ");

  // Start with pump OFF
  console.log("Pump is OFF");
  publishData();

  // Change pump state every 10 seconds for demonstration
  setInterval(() => {
    pumpStatus = pumpStatus === "OFF" ? "ON" : "OFF";
  }, 10000);

  // Send sensor reading every 5 seconds
  setInterval(() => {
    updateFlowRate();
    publishData();
  }, 5000);
});

function updateFlowRate() {
  if (pumpStatus === "OFF") {
    flowRate = 0;
  } else {
    // Simulate normal household water flow
    flowRate = Number((Math.random() * 3 + 4).toFixed(2));
  }
}

function publishData() {
  const data = {
  flowRate: flowRate,
  pumpStatus: pumpStatus,
  timestamp: new Date().toISOString(),
  deviceId: "simulator-01"
};

  client.publish(topic, JSON.stringify(data), { qos: 1 }, (error) => {
    if (error) {
      console.error("Publish failed:", error.message);
      return;
    }

    console.log("Published:", data);
  });
}

client.on("error", (error) => {
  console.error("MQTT Error:", error.message);
});