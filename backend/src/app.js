require("./mqtt/mqttClient");  // Import the MQTT client to establish a connection and subscribe to topics
const express = require('express');
const app = express();
const PORT = 5000;

app.get('/health', (req, res) => {
  res.json({
    status: "ok",
    message: "AquaSync backend is running"
  });
});

app.listen(PORT, () => {
  console.log(`AquaSync backend running on port ${PORT}`);
});