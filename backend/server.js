
const express = require("express");
const http = require("http");
const cors = require("cors");
const { Server } = require("socket.io");

const app = express();
const server = http.createServer(app);

// Middleware
app.use(cors());
app.use(express.json());

// Socket.IO
const io = new Server(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"],
  },
});

// Store alerts in memory
let alerts = [];

// Test API
app.get("/", (req, res) => {
  res.send("SmartHand Backend is Running!");
});

// Get previous alerts
app.get("/api/alerts", (req, res) => {
  res.json(alerts);
});

// Receive ESP32 data
app.post("/api/alerts", (req, res) => {

  const { patientId, gesture, message, sensorValue, device } = req.body;

  if (!patientId || !gesture || !message) {
    return res.status(400).json({
      success: false,
      message: "Missing required alert information",
    });
  }

  const newAlert = {
    id: Date.now().toString() + Math.random().toString(36).slice(2, 7),
    patientId,
    gesture,
    message,
    sensorValue,
    device,
    timestamp: new Date().toISOString(),
  };

  // Add newest alert first
  alerts.unshift(newAlert);

  // Keep latest 100 alerts
  alerts = alerts.slice(0, 100);

  console.log("New SmartHand Alert:", newAlert);

  // Send alert to connected React dashboards
  io.emit("new-alert", newAlert);

  res.status(201).json({
    success: true,
    message: "Alert received successfully",
    alert: newAlert,
  });
});

// Socket connection
io.on("connection", (socket) => {
  console.log("React Dashboard Connected:", socket.id);

  socket.on("disconnect", () => {
    console.log("Dashboard Disconnected:", socket.id);
  });
});

// Start server
const PORT = 6500;

server.listen(PORT, "0.0.0.0", () => {
  console.log("--------------------------------");
  console.log("SmartHand Backend Started");
  console.log(`Port: ${PORT}`);
  console.log("--------------------------------");
});
