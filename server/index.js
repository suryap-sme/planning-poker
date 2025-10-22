const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');

const app = express();
app.use(cors());

const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: "http://localhost:5173",
    methods: ["GET", "POST"]
  }
});

const votes = {};
let timer = null;

io.on('connection', (socket) => {
  console.log('User connected:', socket.id);

  socket.on('join', ({ username, role }) => {
    console.log(`${username} joined as ${role}`);
    socket.username = username;
    socket.role = role;
  });

  socket.on('vote', ({ username, point }) => {
    votes[username] = point;
    io.emit('updateVotes', votes);
  });

  socket.on('reveal', () => {
    io.emit('reveal');
  });

  socket.on('reset', () => {
    Object.keys(votes).forEach(key => delete votes[key]);
    io.emit('reset');
  });

  socket.on('startTimer', () => {
    io.emit('startTimer');
  });

  socket.on('disconnect', () => {
    if (socket.username) {
      delete votes[socket.username];
      io.emit('updateVotes', votes);
    }
    console.log('User disconnected:', socket.id);
  });
});

const PORT = process.env.PORT || 3001;
server.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
