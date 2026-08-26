import { useRef, useState, useEffect, useCallback } from "react";
import { useAuth } from "../context/AuthContext";
import { joinRoom, leaveRoom, turnOffRemoteMicrophone, turnOffRemoteCamera, setParticipantStatusListener } from "../../service/zego";

export const useZego = () => {
    const [isJoined, setIsJoined] = useState(false);
    const [userHasJoined, setUserHasJoined] = useState(false);
    const [error, setError] = useState(null);
    const [loading, setLoading] = useState(false);
    const [participantStatuses, setParticipantStatuses] = useState({});

    const containerRef = useRef(null);
    const joinedRoomIdRef = useRef(null);
    const isJoiningRef = useRef(false);
    const isLeavingRef = useRef(false);

    const { user } = useAuth();

    useEffect(() => {
        setParticipantStatusListener((statusMap) => {
            setParticipantStatuses({ ...statusMap });
        });
    }, []);

    const joinZegoRoom = useCallback(async (roomId, isHost = false) => {
        if (
            joinedRoomIdRef.current === roomId ||
            isJoiningRef.current
        ) {
            return {
                success: false,
                error: "Join room already in process"
            };
        }

        if (!roomId) {
            const errorMessage = "Room Id is required";
            setError(errorMessage);
            return {
                success: false,
                error: errorMessage
            };
        }

        const userId = user?.id || user?._id;
        if (!userId) {
            const errorMessage = "User information is not available";
            setError(errorMessage);
            return {
                success: false,
                error: errorMessage
            };
        }

        isJoiningRef.current = true;
        setLoading(true);
        setError(null);

        try {
            let retries = 0;
            const maxRetries = 30;

            while (!containerRef.current && retries < maxRetries) {
                await new Promise(resolve => setTimeout(resolve, 100));
                retries++;
            }

            if (!containerRef.current) {
                throw new Error("Video container not ready after waiting");
            }

            const container = containerRef.current;

            await joinRoom(
                roomId,
                userId,
                user.name || user.username,
                container,
                () => {
                    setUserHasJoined(true);
                },
                () => {
                    setUserHasJoined(false);
                },
                isHost
            );

            setIsJoined(true);
            joinedRoomIdRef.current = roomId;

            return {
                success: true
            };

        } catch (error) {
            console.error("Failed to join Zego room", error);
            const errorMessage = error?.message || "Failed to join room";
            setError(errorMessage);
            setIsJoined(false);
            setUserHasJoined(false);
            joinedRoomIdRef.current = null;

            return {
                success: false,
                error: errorMessage
            };

        } finally {
            setLoading(false);
            isJoiningRef.current = false;
        }

    }, [user]);

    const leaveZegoRoom = useCallback(async () => {
        if (
            isLeavingRef.current ||
            !joinedRoomIdRef.current
        ) {
            return;
        }

        isLeavingRef.current = true;

        try {
            leaveRoom(() => {
                setUserHasJoined(false);
            });

            setIsJoined(false);
            setUserHasJoined(false);
            joinedRoomIdRef.current = null;

        } catch (error) {
            console.error("Error leaving Zego room", error);
            setIsJoined(false);
            setUserHasJoined(false);
            joinedRoomIdRef.current = null;

        } finally {
            isLeavingRef.current = false;
        }

    }, []);

    const turnOffParticipantMic = useCallback((userId) => {
        turnOffRemoteMicrophone(userId);
    }, []);

    const turnOffParticipantCamera = useCallback((userId) => {
        turnOffRemoteCamera(userId);
    }, []);

    useEffect(() => {
        return () => {
            if (
                joinedRoomIdRef.current &&
                !isLeavingRef.current
            ) {
                try {
                    leaveRoom();
                } catch (error) {
                    console.error("Error in cleanup leave room", error);
                }

                joinedRoomIdRef.current = null;
                isJoiningRef.current = false;
                isLeavingRef.current = false;
            }
        };
    }, []);

    return {
        isJoined,
        userHasJoined,
        error,
        loading,
        containerRef,
        joinZegoRoom,
        leaveZegoRoom,
        turnOffParticipantMic,
        turnOffParticipantCamera,
        participantStatuses,
    };
};