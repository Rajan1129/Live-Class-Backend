function registerSignalingHandlers(io, socket, classrooms) {
  socket.on('sendSignalToStudent', ({ studentId, signal }) => {
    io.to(studentId).emit('teacherSignal', { signal, from: socket.id });
  });

  socket.on('sendAnswerToTeacher', ({ teacherId, signal }) => {
    io.to(teacherId).emit('studentAnswer', { signal, from: socket.id });
  });

  socket.on('sendIceCandidateToStudent', ({ studentId, candidate }) => {
    io.to(studentId).emit('iceCandidateFromTeacher', { candidate });
  });

  socket.on('sendIceCandidateToTeacher', ({ teacherId, candidate }) => {
    io.to(teacherId).emit('iceCandidateFromStudent', { candidate, from: socket.id });
  });
}

module.exports = { registerSignalingHandlers };