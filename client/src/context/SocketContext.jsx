// import React, { createContext, useMemo } from 'react';
// import { io } from 'socket.io-client';

// export const SocketContext = createContext(null);

// export function SocketProvider({ children }) {
//   const socket = useMemo(() => io('http://localhost:3678', { autoConnect: true }), []);

//   return (
//     <SocketContext.Provider value={socket}>
//       {children}
//     </SocketContext.Provider>
//   );
// }