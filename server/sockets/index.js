export const initSocket = (io) => {
  io.on('connection', (socket) => {
    console.log(`User connected: ${socket.id}`);

    socket.on('join', (userId) => {
      socket.join(userId);
      console.log(`User ${userId} joined room`);
    });

    socket.on('join_request', (requestId) => {
      socket.join(requestId);
      console.log(`User joined request room: ${requestId}`);
    });

    socket.on('update_location', ({ requestId, latitude, longitude }) => {
      io.to(requestId).emit('location_updated', { latitude, longitude, requestId });
    });

    socket.on('disconnect', () => {
      console.log(`User disconnected: ${socket.id}`);
    });
  });
};
