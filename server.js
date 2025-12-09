// server.js
const express = require("express");
const path = require("path");
const http = require("http");
const WebSocket = require("ws");

const app = express();
const server = http.createServer(app);
const wss = new WebSocket.Server({ server });

const rooms = {}; // { roomId: { phone: ws, pc: ws } }

// Serve static files (the two HTML pages)
app.use(express.static(path.join(__dirname, "public")));

app.get("/", (req, res) => {
  res.send(`
    <h2>🎮 Catch Me If You Can</h2>
    <p><a href="/pc">Open PC game</a></p>
    <p><a href="/phone">Open phone controller</a></p>
  `);
});

app.get("/pc", (req, res) =>
  res.sendFile(path.join(__dirname, "public", "catch-me-pc-202500447.html"))
);

app.get("/pc-ai", (req, res) =>
  res.sendFile(path.join(__dirname, "public", "catch-me-pc-ai-202500447.html"))
);

app.get("/phone", (req, res) =>
  res.sendFile(path.join(__dirname, "public", "catch-me-phone-202500447.html"))
);

app.get("/phone-ai", (req, res) =>
  res.sendFile(
    path.join(__dirname, "public", "catch-me-phone-ai-202500447.html")
  )
);

wss.on("connection", (ws) => {
  ws.on("message", (msg) => {
    try {
      const data = JSON.parse(msg);

      if (data.type === "join") {
        rooms[data.room] = rooms[data.room] || {};
        rooms[data.room][data.role] = ws;
        ws.role = data.role;
        ws.room = data.room;
        console.log(`${data.role} joined room ${data.room}`);
      } else if (data.type === "control") {
        const room = rooms[ws.room];
        if (room && room.pc && ws.role === "phone") {
          room.pc.send(msg);
        }
      }
    } catch (err) {
      console.error("Error parsing message:", err);
    }
  });

  ws.on("close", () => {
    if (ws.room && rooms[ws.room]) {
      delete rooms[ws.room][ws.role];
      console.log(`${ws.role} disconnected from room ${ws.room}`);
    }
  });
});

const PORT = 8080;
server.listen(PORT, () =>
  console.log(`✅ Server running at http://localhost:${PORT}`)
);
