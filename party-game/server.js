const express = require("express");
const app = express();
const http = require("http").createServer(app);
const io = require("socket.io")(http);

app.use(express.static("public"));

let rooms = {};

io.on("connection", (socket) => {
  console.log("Foydalanuvchi ulandi: " + socket.id);

  socket.on("joinRoom", (data) => {
    const { roomId, playerName } = data;
    socket.join(roomId);

    if (!rooms[roomId]) rooms[roomId] = [];
    rooms[roomId].push({ id: socket.id, name: playerName });

    // Xonadagilarga o'yinchilar ro'yxatini yangilab yuborish
    io.to(roomId).emit("updatePlayers", rooms[roomId]);
  });

  // O'yinni boshlash komandasi
  socket.on("requestStart", (data) => {
    io.to(data.roomId).emit("gameStarted");
  });

  socket.on("disconnect", () => {
    console.log("Foydalanuvchi chiqdi");
  });
});

const PORT = 3000;
http.listen(PORT, () => {
  console.log(`Server ishlamoqda: http://localhost:${PORT}`);
});
