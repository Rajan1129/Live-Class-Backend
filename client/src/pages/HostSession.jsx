import React, { useState } from 'react'

const HostSession = () => {
  const [sessionInfo, setSessionInfo] = useState(null);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false)
  const{currentSession, getSession,clearSession}=useSession();
  const {user} = useAuth();
  const navigate = useNavigate();
  const [searchParams] = userSearchParams();
  const zegoJoinedRef = useRef(false);

  const roomId = searchParams.get('roomId') || currentSession?.roomId;
  const {isJoined, userHasJoined, error:zegoError, loading:zegoLoading, containerRef, joinZegoRoom, leaveRoom} = useZego();

  const handleFullScreen = () =>{
    const videoContainer = containerRef.current;
    if(!videoContainer) return;
    if(document.fullscreenElement){
      document.exitFullscreen?.()
    }else{
      videoContainer.requestFullscreen?.().catch(()=>{})
    }
  }


  //load session
  return (
    <div>
      HotSession
    </div>
  )
}

export default HostSession
