const express = require('express');
const http = require('http');
const socketIo = require('socket.io');
const mongoose = require('mongoose');
const cors = require('cors');
const bodyParser = require('body-parser');
const path = require('path');
require('dotenv').config();

const { mongoUri, localMongoUri } = require('./config/vars');
const app = express();
const server = http.createServer(app);
const io = socketIo(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"]
  }
});

const routes = require('./api/routes');
const Meeting = require('./api/models/meeting.model');

// Middlewares
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// API Routes
app.use('/api/v1', routes);

// Serve static assets if needed
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

// DB Connection - With Local Fallback
const connectDB = async () => {
  try {
    await mongoose.connect(mongoUri, { serverSelectionTimeoutMS: 5000 });
    console.log('✅ Connected to MongoDB Atlas');
  } catch (err) {
    console.error('⚠️ Atlas Connection Failed, trying Local MongoDB...');
    try {
      await mongoose.connect(localMongoUri);
      console.log('✅ Connected to Local MongoDB');
    } catch (localErr) {
      console.error('❌ ALL Database connections failed:', localErr);
    }
  }
};

connectDB();

// In-memory tracking
const roomParticipants = {};

io.on('connection', (socket) => {
  console.log('📡 New Socket Connection:', socket.id);

  socket.on('join-room', async ({ roomId, userName, userId }) => {
    socket.join(roomId);
    socket.roomId = roomId;
    socket.userName = userName;
    socket.dbUserId = userId;

    if (!roomParticipants[roomId]) {
      roomParticipants[roomId] = [];
    }

    const existingParticipants = roomParticipants[roomId].filter(participant => participant.id !== socket.id);
    roomParticipants[roomId].push({ id: socket.id, name: userName });

    // --- SYNC WITH DATABASE ---
    try {
      const participantIdentity = (userId && mongoose.Types.ObjectId.isValid(userId)) ? userId : userName;

      await Meeting.findOneAndUpdate(
        { meetingCode: roomId },
        { $addToSet: { participants: participantIdentity } }
      );
      console.log(`✅ DB Updated: Added ${participantIdentity} to meeting ${roomId}`);
    } catch (err) {
      console.error('❌ DB Update Error (Join):', err);
    }

    socket.emit('existing-users', existingParticipants);
    socket.to(roomId).emit('user-joined', {
      socketId: socket.id,
      userId: userId || userName,
      userName
    });

    io.to(roomId).emit('update-participants', {
      count: roomParticipants[roomId].length,
      participants: roomParticipants[roomId]
    });
  });

  socket.on('offer', (data) => {
    io.to(data.targetId).emit('offer', {
      offer: data.offer,
      senderId: socket.id,
      userId: socket.dbUserId || socket.userName,
      senderName: data.senderName
    });
  });

  socket.on('answer', (data) => {
    io.to(data.targetId).emit('answer', {
      answer: data.answer,
      senderId: socket.id,
      userId: socket.dbUserId || socket.userName
    });
  });

  socket.on('candidate', (data) => {
    io.to(data.targetId).emit('candidate', {
      candidate: data.candidate,
      senderId: socket.id,
      userId: socket.dbUserId || socket.userName
    });
  });

  socket.on('send-message', (data) => {
    io.to(data.roomId).emit('receive-message', {
      sender: data.sender,
      text: data.text,
      timestamp: new Date()
    });
  });

  socket.on('disconnect', async () => {
    const roomId = socket.roomId;
    if (roomId && roomParticipants[roomId]) {
      roomParticipants[roomId] = roomParticipants[roomId].filter(p => p.id !== socket.id);

      // --- SYNC WITH DATABASE ---
      try {
        const participantIdentity = (socket.dbUserId && mongoose.Types.ObjectId.isValid(socket.dbUserId)) ? socket.dbUserId : socket.userName;

        await Meeting.findOneAndUpdate(
          { meetingCode: roomId },
          { $pull: { participants: participantIdentity } }
        );
        console.log(`✅ DB Updated: Removed ${participantIdentity} from meeting ${roomId}`);
      } catch (err) {
        console.error('❌ DB Update Error (Leave):', err);
      }

      socket.to(roomId).emit('user-left', socket.id);
      io.to(roomId).emit('update-participants', {
        count: roomParticipants[roomId].length,
        participants: roomParticipants[roomId]
      });
    }
  });
});

const os = require('os');
const networkInterfaces = os.networkInterfaces();
let localIp = 'localhost';

Object.keys(networkInterfaces).forEach((ifname) => {
  networkInterfaces[ifname].forEach((iface) => {
    if (iface.family === 'IPv4' && !iface.internal) {
      localIp = iface.address;
    }
  });
});

const PORT = process.env.PORT || 3000;
server.listen(PORT, '0.0.0.0', () => {
  console.log(`🚀 MiiCall Server is LIVE!`);
  console.log(`🔗 Local:   http://localhost:${PORT}`);
  console.log(`🔗 Network: http://${localIp}:${PORT}`);
});
