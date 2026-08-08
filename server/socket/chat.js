function registerChatHandlers(io, socket, classrooms) {
  socket.on('sendChatMessage', ({ roomId, sender, message }) => {
    if (!classrooms[roomId]) return;

    const chatPacket = {
      sender,
      message,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };

    classrooms[roomId].chatHistory.push(chatPacket);
    io.to(roomId).emit('receiveChatMessage', chatPacket);
  });
}

module.exports = { registerChatHandlers };