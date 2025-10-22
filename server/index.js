const express = require('express');
const http = require('http');
const { Server } = require('socket.io');
const cors = require('cors');

const app = express();
app.use(cors());

const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: [
      "http://localhost:5173",
      "https://suryap-sme.github.io"
    ],
    methods: ["GET", "POST"]
  }
});

// Store votes and connected users
const votes = {};
const users = {};

io.on('connection', (socket) => {
  console.log('✅ User connected:', socket.id);

  socket.on('join', ({ username, role }) => {
    console.log(`👤 ${username} joined as ${role}`);
    socket.username = username;
    socket.role = role;
    users[socket.id] = { username, role };
    
    // Broadcast updated user list to all clients
    io.emit('updateUsers', users);
    // Send current votes to the new user
    socket.emit('updateVotes', votes);
  });

  socket.on('vote', ({ username, point }) => {
    console.log(`🗳️  ${username} voted: ${point}`);
    votes[username] = point;
    io.emit('updateVotes', votes);
  });

  socket.on('reveal', () => {
    console.log('👁️  Cards revealed');
    io.emit('reveal');
  });

  socket.on('reset', () => {
    console.log('🔄 Board reset');
    Object.keys(votes).forEach(key => delete votes[key]);
    io.emit('reset');
  });

  socket.on('startTimer', ({ duration }) => {
    const minutes = duration || 2;
    console.log(`⏱️  Timer started: ${minutes} minutes`);
    io.emit('startTimer', { duration: minutes });
  });

  socket.on('disconnect', () => {
    if (socket.username) {
      console.log(`❌ ${socket.username} disconnected`);
      delete votes[socket.username];
      delete users[socket.id];
      io.emit('updateVotes', votes);
      io.emit('updateUsers', users);
    }
  });
});

const PORT = process.env.PORT || 3001;
server.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});
