require("dotenv").config();
require("./mqtt/mqttClient");
const connectDB = require("./config/db");
const express = require("express");
const cors = require("cors");
const flowRoutes = require("./routes/flowRoutes");

const app = express();
const PORT = 5000;

connectDB();

app.use(cors());
app.use(express.json());

app.get("/health", (req, res) => {
  res.json({
    status: "ok",
    message: "AquaSync backend is running"
  });
});

app.use("/api/flow", flowRoutes);

app.listen(PORT, () => {
  console.log("AquaSync backend running on port 5000");
});