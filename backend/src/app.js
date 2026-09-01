require("dotenv").config(); 
require("./mqtt/mqttClient");  // Import the MQTT client to establish a connection and subscribe to topics

const connectDB = require("./config/db");//imprted from db.js to connect to mongodb
const express = require('express');

const app = express();
const PORT = 5000;

connectDB();  // Connect to MongoDB

app.get('/health', (req, res) => {
  res.json({
    status: "ok",
    message: "AquaSync backend is running"
  });
});

app.listen(PORT, () => {
  console.log(`AquaSync backend running on port ${PORT}`);
});