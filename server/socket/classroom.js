function registerClassroomHandlers(io, socket, classrooms) {
  socket.on('joinClassroom', ({ roomId, role }) => {
    socket.join(roomId);
    socket.roomId = roomId;
    socket.role = role;

    if (!classrooms[roomId]) {
      classrooms[roomId] = { teacherId: null, students: [], chatHistory: [] };
    }

    if (role === 'teacher') {
      classrooms[roomId].teacherId = socket.id;
      socket.to(roomId).emit('teacherAvailable', { teacherId: socket.id });
    } else {
      if (!classrooms[roomId].students.includes(socket.id)) {
        classrooms[roomId].students.push(socket.id);
      }
      
      const teacherId = classrooms[roomId].teacherId;
      if (teacherId) {
        io.to(teacherId).emit('studentJoined', { studentId: socket.id });
      }
    }

    socket.emit('loadChatHistory', classrooms[roomId].chatHistory);
  });

  socket.on('disconnect', () => {
    const { roomId, role } = socket;
    if (!roomId || !classrooms[roomId]) return;

    if (role === 'teacher') {
      classrooms[roomId].teacherId = null;
      socket.to(roomId).emit('teacherLeft');
    } else {
      classrooms[roomId].students = classrooms[roomId].students.filter(id => id !== socket.id);
      const teacherId = classrooms[roomId].teacherId;
      if (teacherId) {
        io.to(teacherId).emit('studentLeft', { studentId: socket.id });
      }
    }
  });
}

module.exports = { registerClassroomHandlers };