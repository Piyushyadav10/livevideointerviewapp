const Room = require('../models/Room');

module.exports = function setupSockets(io) {
  const roomUsers = new Map(); // roomId -> Map<socketId, { userId, userName }>

  io.on('connection', (socket) => {
    console.log(`Socket connected: ${socket.id}`);

    // Join room
    socket.on('join-room', async ({ roomId, userId, userName }) => {
      socket.join(roomId);
      
      if (!roomUsers.has(roomId)) {
        roomUsers.set(roomId, new Map());
      }
      roomUsers.get(roomId).set(socket.id, { userId, userName });

      // Send current room state
      try {
        const room = await Room.findOne({ roomId });
        if (room) {
          socket.emit('room-state', {
            code: room.code,
            language: room.language,
            chat: room.chat,
          });
        }
      } catch (err) {
        console.error('Error fetching room state:', err);
      }

      // Notify others
      socket.to(roomId).emit('user-joined', { userId, userName, socketId: socket.id });

      // Send list of current users
      const users = Array.from(roomUsers.get(roomId).entries()).map(([sid, u]) => ({
        socketId: sid,
        ...u,
      }));
      io.in(roomId).emit('room-users', users);
    });

    // Code change
    socket.on('code-change', async ({ roomId, code }) => {
      socket.to(roomId).emit('code-update', code);
      try {
        await Room.updateOne({ roomId }, { code });
      } catch {}
    });

    // Language change
    socket.on('language-change', async ({ roomId, language }) => {
      socket.to(roomId).emit('language-update', language);
      try {
        await Room.updateOne({ roomId }, { language });
      } catch {}
    });

    // Chat message
    socket.on('chat-message', async ({ roomId, sender, senderName, text }) => {
      const msg = { sender, senderName, text, timestamp: new Date() };
      io.in(roomId).emit('new-message', msg);
      try {
        await Room.updateOne({ roomId }, { $push: { chat: msg } });
      } catch {}
    });

    // WebRTC signaling
    socket.on('webrtc-offer', ({ roomId, offer, to }) => {
      socket.to(to).emit('webrtc-offer', { offer, from: socket.id });
    });

    socket.on('webrtc-answer', ({ roomId, answer, to }) => {
      socket.to(to).emit('webrtc-answer', { answer, from: socket.id });
    });

    socket.on('ice-candidate', ({ roomId, candidate, to }) => {
      socket.to(to).emit('ice-candidate', { candidate, from: socket.id });
    });

    // End session
    socket.on('end-session', ({ roomId }) => {
      io.in(roomId).emit('session-ended');
    });

    // Mute candidate
    socket.on('mute-candidate', ({ roomId, targetSocketId }) => {
      io.to(targetSocketId).emit('force-mute');
    });

    // Disconnect
    socket.on('disconnect', () => {
      for (const [roomId, users] of roomUsers.entries()) {
        if (users.has(socket.id)) {
          const user = users.get(socket.id);
          users.delete(socket.id);
          socket.to(roomId).emit('user-left', { userId: user.userId, userName: user.userName });
          
          const remaining = Array.from(users.entries()).map(([sid, u]) => ({
            socketId: sid,
            ...u,
          }));
          io.in(roomId).emit('room-users', remaining);

          if (users.size === 0) roomUsers.delete(roomId);
        }
      }
      console.log(`Socket disconnected: ${socket.id}`);
    });
  });
};
