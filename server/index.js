const express = require("express");
const http = require("http");
const cors = require("cors");
const { Server } = require("socket.io");

const app = express();
const server = http.createServer(app);

const io = new Server(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"]
  }
});

app.use(cors());
app.use(express.json());

// Temporary alert storage
let alerts = [];

app.get("/", (req, res) => {
  res.send("Smart Hand Server is Running!");
});

// ESP32 sends patient messages here
app.post("/api/alerts", (req, res) => {

  const { patientId, gesture, message, device } = req.body;

  if (!patientId || !gesture || !message) {
    return res.status(400).json({
      success: false,
      message: "Missing alert information"
    });
  }

  const alert = {
    id: Date.now(),
    patientId,
    gesture,
    message,
    device: device || "SMART_HAND",
    timestamp: new Date()
  };

  alerts.unshift(alert);
  alerts = alerts.slice(0, 100);

  console.log("New Patient Alert:", alert);

  // Send instantly to connected website clients
  io.emit("new-alert", alert);

  res.status(201).json({
    success: true,
    message: "Alert received",
    data: alert
  });
});

// Get previous alerts
app.get("/api/alerts", (req, res) => {
  res.json(alerts);
});

io.on("connection", (socket) => {
  console.log("Website connected:", socket.id);
});

const PORT = 6500;

server.listen(PORT, "0.0.0.0", () => {
  console.log(`Smart Hand server running on port ${PORT}`);
});
