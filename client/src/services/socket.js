// import { io } from 'socket.io-client';

// const SOCKET_URL = 'http://localhost:3678';

// // Reusable configurations for socket initializations
// export const createSocketConnection = () => {
//   return io(SOCKET_URL, {
//     autoConnect: false, // Turned off by default so hooks can manage connection lifecycles explicitly
//     transports: ['websocket'],
//   });
// };