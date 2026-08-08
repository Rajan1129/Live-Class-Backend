export const rtcConfig = {
  iceServers: [
    {
      urls: [
        'stun:stun.l.google.com:19302',
        'stun:stun1.l.google.com:19302',
      ],
    },
  ],
};

// Generates an isolated RTCPeerConnection instance on demand
export const createPeerConnection = () => {
  return new RTCPeerConnection(rtcConfig);
};