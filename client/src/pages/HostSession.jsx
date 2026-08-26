import React, { useEffect, useState, useRef } from "react";
import api from "../services/api";
import { useSession } from "../context/sessionContext";
import { useAuth } from "../context/AuthContext";
import {
  useNavigate,
  useSearchParams,
} from "react-router-dom";

import { useZego } from "../hooks/useZego";
import SessionHeader from "../components/session/SessionHeader";
import SessionInfoCard from "../components/session/SessionInfoCard";
import VideoContainer from "../components/session/VideoContainer";
import ParticipantsList from "../components/session/ParticipantsList";

import {
  ROUTES,
  APP_CONFIG,
  API_ENDPOINTS,
} from "../utils/constants";

import { toast } from "react-hot-toast";

const HostSession = () => {
  const [sessionInfo, setSessionInfo] = useState(null);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);

  const {
    currentSession,
    getSession,
    clearSession,
  } = useSession();

  const { user } = useAuth();

  const navigate = useNavigate();

  const [searchParams] = useSearchParams();

  const zegoJoinedRef = useRef(false);

  const roomId =
    searchParams.get("roomId") ||
    currentSession?.roomId;

  const {
    isJoined,
    userHasJoined,
    error: zegoError,
    loading: zegoLoading,
    containerRef,
    joinZegoRoom,
    leaveZegoRoom,
    turnOffParticipantMic,
    turnOffParticipantCamera,
    participantStatuses,
  } = useZego();


  const copyToClipboard = async (text) => {
    try {
      if (!text) {
        return false;
      }

      await navigator.clipboard.writeText(text);

      return true;
    } catch (error) {
      console.error(
        "Failed to copy to clipboard:",
        error
      );

      return false;
    }
  };


  const handleBack = () => {
    navigate(ROUTES.DASHBOARD);
  };


  const handleFullScreen = () => {
    const videoContainer = containerRef.current;

    if (!videoContainer) {
      return;
    }

    if (document.fullscreenElement) {
      document.exitFullscreen?.();
    } else {
      videoContainer
        .requestFullscreen?.()
        .catch((error) => {
          console.error(
            "Fullscreen error:",
            error
          );
        });
    }
  };



  useEffect(() => {
    let isMounted = true;

    const loadSession = async () => {
      if (!roomId) {
        navigate(ROUTES.DASHBOARD);
        return;
      }

      setLoading(true);

      try {
        const result = await getSession(roomId);

        if (!isMounted) {
          return;
        }

        if (
          result.success &&
          result.session
        ) {
          setSessionInfo(result.session);
        } else {
          navigate(ROUTES.DASHBOARD);
        }
      } catch (error) {
        console.error(
          "Failed to load session:",
          error
        );

        if (isMounted) {
          navigate(ROUTES.DASHBOARD);
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    loadSession();

    return () => {
      isMounted = false;
    };
  }, [roomId, getSession, navigate]);


  useEffect(() => {
    if (
      !sessionInfo ||
      !roomId ||
      zegoJoinedRef.current
    ) {
      return;
    }

    let isMounted = true;
    let retryTimeout = null;

    const joinZego = async () => {
      if (
        containerRef.current &&
        isMounted &&
        !zegoJoinedRef.current
      ) {
        zegoJoinedRef.current = true;

        try {
          const zegoResult =
            await joinZegoRoom(roomId, true);

          if (!isMounted) {
            return;
          }

          if (!zegoResult?.success) {
            console.error(
              "Failed to join ZEGO room:",
              zegoResult?.error
            );

            zegoJoinedRef.current = false;
          }
        } catch (error) {
          console.error(
            "ZEGO join error:",
            error
          );

          zegoJoinedRef.current = false;
        }
      } else if (
        isMounted &&
        !zegoJoinedRef.current
      ) {
        retryTimeout = setTimeout(
          joinZego,
          200
        );
      }
    };

    joinZego();

    return () => {
      isMounted = false;

      if (retryTimeout) {
        clearTimeout(retryTimeout);
      }

      if (zegoJoinedRef.current) {
        leaveZegoRoom();

        zegoJoinedRef.current = false;
      }
    };
  }, [
    Boolean(sessionInfo),
    roomId,
    containerRef,
    joinZegoRoom,
    leaveZegoRoom,
  ]);



  useEffect(() => {
    if (!roomId) {
      return;
    }

    const interval = setInterval(
      async () => {
        try {
          const res =
            await getSession(roomId);

          if (
            res.success &&
            res.session
          ) {
            setSessionInfo((prev) => {
              if (
                prev &&
                prev.participantCount ===
                  res.session
                    .participantCount &&
                prev.status ===
                  res.session.status &&
                prev.participants?.length ===
                  res.session
                    .participants?.length
              ) {
                return prev;
              }

              return res.session;
            });
          }
        } catch (error) {
          console.error(
            "Failed to refresh session:",
            error
          );
        }
      },
      5000
    );

    return () => {
      clearInterval(interval);
    };
  }, [roomId, getSession]);



  const handleCopyRoomId = async () => {
    if (!roomId) {
      return;
    }

    const success =
      await copyToClipboard(roomId);

    if (success) {
      setCopied(true);

      toast.success("Room ID copied!");

      setTimeout(() => {
        setCopied(false);
      }, 2000);
    } else {
      toast.error(
        "Failed to copy Room ID"
      );
    }
  };



  const getShareableLink = () => {
    const baseURL =
      window.location.origin;

    return `${baseURL}${ROUTES.JOIN}?roomId=${roomId}`;
  };



  const handleCopyLink = async () => {
    const link =
      getShareableLink();

    const success =
      await copyToClipboard(link);

    if (success) {
      setCopied(true);

      toast.success("Link copied!");

      setTimeout(() => {
        setCopied(false);
      }, 2000);
    } else {
      toast.error(
        "Failed to copy link"
      );
    }
  };



  const handleEndSession = async () => {
    if (
      !sessionInfo ||
      !sessionInfo.isHost
    ) {
      return;
    }

    try {
      if (zegoJoinedRef.current) {
        await leaveZegoRoom();

        zegoJoinedRef.current = false;
      }

      const targetSessionId =
        sessionInfo?.id ||
        sessionInfo?._id ||
        sessionInfo?.roomId ||
        roomId;

      await api.post(
        `${API_ENDPOINTS.SESSION.END}/${targetSessionId}`,
        { roomId: sessionInfo?.roomId || roomId }
      );

      clearSession();

      toast.success(
        "Session ended successfully"
      );

      navigate(ROUTES.DASHBOARD);
    } catch (error) {
      console.error(
        "Failed to end session:",
        error
      );

      toast.error(
        "Failed to end session. Please try again."
      );
    }
  };



  const handleLeave = async () => {
    // Host ends the session
    if (sessionInfo?.isHost) {
      await handleEndSession();
      return;
    }

    try {
      if (zegoJoinedRef.current) {
        await leaveZegoRoom();

        zegoJoinedRef.current = false;
      }

      await api.post(
        API_ENDPOINTS.SESSION.LEAVE,
        {
          roomId,
        }
      );

      clearSession();

      navigate(ROUTES.DASHBOARD);
    } catch (error) {
      console.error(
        "Failed to leave session:",
        error
      );

      toast.error(
        "Failed to leave session."
      );
    }
  };



  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto" />

          <p className="mt-4 text-gray-600">
            {APP_CONFIG.LOADING_MESSAGES.SESSION}
          </p>
        </div>
      </div>
    );
  }



  if (!sessionInfo) {
    return null;
  }



  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-gray-100">

      <SessionHeader
        title={
          APP_CONFIG.SESSION_CONTENT
            .HEADER.HOSTING_TITLE
        }
        roomId={roomId}
        userName={user?.name}
        onBack={handleBack}
        showEndButton={
          sessionInfo.isHost
        }
        onEndSession={
          handleEndSession
        }
      />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

          {/* LEFT */}
          <div className="lg:col-span-2 space-y-6">

            <SessionInfoCard
              roomId={roomId}
              shareableLink={
                getShareableLink()
              }
              status={
                sessionInfo.status
              }
              participantCount={
                sessionInfo.participantCount
              }
              copied={copied}
              onCopyRoomId={
                handleCopyRoomId
              }
              onCopyLink={
                handleCopyLink
              }
            />

            <VideoContainer
              containerRef={
                containerRef
              }
              isJoined={isJoined}
              userHasJoined={
                userHasJoined
              }
              zegoError={zegoError}
              zegoLoading={
                zegoLoading
              }
              onFullscreen={
                handleFullScreen
              }
              onLeave={handleLeave}
              leaveButtonText={
                sessionInfo.isHost
                  ? APP_CONFIG
                      .SESSION_CONTENT
                      .VIDEO.END_BUTTON
                  : APP_CONFIG
                      .SESSION_CONTENT
                      .VIDEO.LEAVE_BUTTON
              }
            />

          </div>

          {/* RIGHT */}
          <div className="lg:col-span-1">

            <ParticipantsList
              participants={
                sessionInfo.participants
              }
              hostName={
                sessionInfo.hostName
              }
              isHost={true}
              onTurnOffMic={turnOffParticipantMic}
              onTurnOffCamera={turnOffParticipantCamera}
              participantStatuses={participantStatuses}
            />

          </div>

        </div>

      </main>

    </div>
  );
};

export default HostSession;