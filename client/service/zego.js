import { ZegoUIKitPrebuilt } from '@zegocloud/zego-uikit-prebuilt'
import { ZEGO_CONFIG } from '../src/utils/constants'

let zegoInstance = null;
let userHasJoined = false;
let isDestroying = false;
let currentUserId = null;
let roomContainer = null;
let participantStatusMap = {}; // { [userId]: { micOn: boolean, cameraOn: boolean } }
let statusChangeCallback = null;

export const generateKitToken = (roomId, userId, userName) => {
    const appId = Number(ZEGO_CONFIG.APP_ID);
    const serverSecret = ZEGO_CONFIG.SERVER_SECRET;

    const finalRoomId = String(roomId || "").trim();
    const finalUserId = String(userId || "").trim();
    const finalUserName =
        String(userName || "").trim() ||
        `User_${finalUserId.slice(-6)}`;

    if (!appId || Number.isNaN(appId)) {
        throw new Error("Invalid or missing ZEGOCLOUD App ID");
    }

    if (!serverSecret) {
        throw new Error("Missing ZEGOCLOUD Server Secret");
    }

    if (!finalRoomId) {
        throw new Error("ZEGO roomId is required");
    }

    if (!finalUserId) {
        throw new Error("ZEGO userId is required");
    }

    if (!finalUserName) {
        throw new Error("ZEGO userName is required");
    }

    try {
        const token = ZegoUIKitPrebuilt.generateKitTokenForTest(
            appId,
            serverSecret,
            finalRoomId,
            finalUserId,
            finalUserName
        );

        if (typeof token !== "string" || token.length === 0) {
            throw new Error("ZEGO SDK returned an empty token");
        }

        return token;

    } catch (error) {
        console.error("ZEGO token generation failed:", error);
        throw new Error(`ZEGO token generation failed: ${error.message}`);
    }
};

const requestMediaPermission = async () => {
    try {
        const stream = await navigator.mediaDevices.getUserMedia({
            video: true,
            audio: true
        });
        stream.getTracks().forEach(track => track.stop());
        return true;
    } catch (error) {
        return false;
    }
};

export const setParticipantStatusListener = (callback) => {
    statusChangeCallback = callback;
    if (callback) {
        callback({ ...participantStatusMap });
    }
};

const updateParticipantStatus = (userId, updates) => {
    if (!userId) return;
    const strId = String(userId);
    participantStatusMap[strId] = {
        micOn: true,
        cameraOn: true,
        ...participantStatusMap[strId],
        ...updates,
    };
    if (statusChangeCallback) {
        statusChangeCallback({ ...participantStatusMap });
    }
};

const broadcastStatus = (micOn, cameraOn) => {
    if (!currentUserId || !zegoInstance) return;
    updateParticipantStatus(currentUserId, { micOn, cameraOn });
    try {
        if (typeof zegoInstance.sendInRoomCommand === 'function') {
            zegoInstance.sendInRoomCommand(
                JSON.stringify({
                    action: 'STATUS_UPDATE',
                    userId: currentUserId,
                    micOn,
                    cameraOn,
                }),
                [] // Broadcast to all users in the room
            );
        }
    } catch (err) {
        console.error('Failed to broadcast status update:', err);
    }
};

const turnOffLocalMicInZegoUI = (container) => {
    if (!container) return;

    // Dispatch DOM click to toggle button in ZEGO toolbar
    const clickElement = (el) => {
        if (!el) return;
        el.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, view: window }));
        if (typeof el.click === 'function') el.click();
    };

    // 1. Search for microphone button element inside container
    const candidates = Array.from(container.querySelectorAll('button, div[role="button"], div[class*="button"], div[class*="icon"], div[class*="mic"], div[class*="Audio"]'));

    let micBtn = candidates.find(btn => {
        const attr = (btn.getAttribute('aria-label') || btn.getAttribute('title') || btn.className || btn.innerHTML || '').toLowerCase();
        return attr.includes('mic') || attr.includes('audio') || attr.includes('speak');
    });

    // 2. Fallback to bottom bar toolbar items (index 0 is microphone in ZEGO bottom bar)
    if (!micBtn) {
        const footers = container.querySelectorAll('footer, div[class*="footer"], div[class*="bottom"], div[class*="control"]');
        for (const footer of footers) {
            const btns = footer.querySelectorAll('button, div[role="button"], div[class*="btn"]');
            if (btns.length >= 1) {
                micBtn = btns[0];
                break;
            }
        }
    }

    if (micBtn) {
        clickElement(micBtn);
        // Also click children svg/path
        const innerSvg = micBtn.querySelector('svg, path');
        if (innerSvg) clickElement(innerSvg);
    }
};

const turnOffLocalCameraInZegoUI = (container) => {
    if (!container) return;

    const clickElement = (el) => {
        if (!el) return;
        el.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, view: window }));
        if (typeof el.click === 'function') el.click();
    };

    const candidates = Array.from(container.querySelectorAll('button, div[role="button"], div[class*="button"], div[class*="icon"], div[class*="camera"], div[class*="Video"]'));

    let camBtn = candidates.find(btn => {
        const attr = (btn.getAttribute('aria-label') || btn.getAttribute('title') || btn.className || btn.innerHTML || '').toLowerCase();
        return attr.includes('camera') || attr.includes('video') || attr.includes('cam');
    });

    // Fallback to bottom bar toolbar items (index 1 is camera in ZEGO bottom bar)
    if (!camBtn) {
        const footers = container.querySelectorAll('footer, div[class*="footer"], div[class*="bottom"], div[class*="control"]');
        for (const footer of footers) {
            const btns = footer.querySelectorAll('button, div[role="button"], div[class*="btn"]');
            if (btns.length >= 2) {
                camBtn = btns[1];
                break;
            }
        }
    }

    if (camBtn) {
        clickElement(camBtn);
        const innerSvg = camBtn.querySelector('svg, path');
        if (innerSvg) clickElement(innerSvg);
    }
};

export const joinRoom = async (roomId, userId, userName, container, onJoinCallback, onleaveCallback, isHost = false) => {
    if (!container) {
        throw new Error('Container element is required');
    }

    if (!ZEGO_CONFIG.APP_ID) {
        throw new Error('Zegocloud App Id is not configured');
    }

    currentUserId = String(userId);
    roomContainer = container;

    if (zegoInstance && !isDestroying) {
        try {
            isDestroying = true;
            const instance = zegoInstance;
            zegoInstance = null;

            if (instance && typeof instance.destroy === 'function') {
                instance.destroy();
            }

            userHasJoined = false;
        } catch (error) {
        } finally {
            isDestroying = false;
        }
    }

    try {
        await requestMediaPermission();
    } catch (error) {
        console.warn('Could not pre-request permission, SDK will handle it', error);
    }

    let kitToken;
    try {
        kitToken = generateKitToken(roomId, userId, userName);
        if (!kitToken) {
            throw new Error("Failed to generate ZEGO token");
        }
    } catch (error) {
        throw new Error(`Failed to generate ZEGO token: ${error.message}`);
    }

    let zp;
    try {
        zp = ZegoUIKitPrebuilt.create(kitToken);
        if (!zp) {
            throw new Error('Failed to create zego UiKit Instance');
        }
    } catch (error) {
        console.error('ZEGO instance creation error', error);
        throw new Error(`Failed to create Zego instance: ${error.message}`);
    }

    await new Promise(resolve => setTimeout(resolve, 100));

    // Initialize local user status as ON
    updateParticipantStatus(currentUserId, { micOn: true, cameraOn: true });

    try {
        zp.joinRoom({
            container: container,
            scenario: {
                mode: ZegoUIKitPrebuilt.GroupCall,
                config: {
                    role: isHost ? ZegoUIKitPrebuilt.Host : ZegoUIKitPrebuilt.Audience
                }
            },
            showPreJoinView: false,
            turnOnCameraWhenJoining: true,
            turnOnMicrophoneWhenJoining: true,
            showMyCameraToggleButton: true,
            showMyMicrophoneToggleButton: true,
            showAudioVideoSettingsButton: true,
            showTextChat: true,
            showUserList: true,
            showTurnOffRemoteMicrophoneButton: Boolean(isHost),
            showTurnOffRemoteCameraButton: Boolean(isHost),
            showRemoveUserButton: Boolean(isHost),
            onMicrophoneStateUpdated: (state) => {
                const isMicOn = state === "ON";
                broadcastStatus(isMicOn, participantStatusMap[currentUserId]?.cameraOn ?? true);
            },
            onCameraStateUpdated: (state) => {
                const isCamOn = state === "ON";
                broadcastStatus(participantStatusMap[currentUserId]?.micOn ?? true, isCamOn);
            },
            onInRoomCommandReceived: (fromUser, command) => {
                try {
                    let data = command;
                    if (typeof command === 'string') {
                        data = JSON.parse(command);
                    }

                    // Handle status updates broadcast by any participant
                    if (data?.action === 'STATUS_UPDATE' && data?.userId) {
                        updateParticipantStatus(data.userId, {
                            micOn: Boolean(data.micOn),
                            cameraOn: Boolean(data.cameraOn),
                        });
                        return;
                    }

                    if (data?.action === 'TURN_OFF_MIC' || data?.action === 'MUTE_MIC') {

                        // 1. Disable Audio MediaStreamTracks
                        if (zegoInstance && zegoInstance.localStream) {
                            zegoInstance.localStream.getAudioTracks().forEach(track => {
                                track.enabled = false;
                            });
                        }

                        // 2. Disable Zego Express device capture
                        if (zegoInstance && zegoInstance.express) {
                            try {
                                if (typeof zegoInstance.express.enableAudioCaptureDevice === 'function') {
                                    zegoInstance.express.enableAudioCaptureDevice(false);
                                }
                                if (typeof zegoInstance.express.mutePublishStreamAudio === 'function' && zegoInstance.localStream) {
                                    zegoInstance.express.mutePublishStreamAudio(zegoInstance.localStream, true);
                                }
                            } catch (e) {
                                console.warn('Zego express mute error', e);
                            }
                        }

                        // 3. Trigger click on ZEGO UI mic button to update toolbar icon visually
                        turnOffLocalMicInZegoUI(roomContainer || container);

                        // 4. Broadcast status OFF to all room members
                        broadcastStatus(false, participantStatusMap[currentUserId]?.cameraOn ?? true);
                    }

                    if (data?.action === 'TURN_OFF_CAMERA' || data?.action === 'MUTE_CAMERA') {

                        // 1. Disable Video MediaStreamTracks
                        if (zegoInstance && zegoInstance.localStream) {
                            zegoInstance.localStream.getVideoTracks().forEach(track => {
                                track.enabled = false;
                            });
                        }

                        // 2. Disable Zego Express device capture
                        if (zegoInstance && zegoInstance.express) {
                            try {
                                if (typeof zegoInstance.express.enableVideoCaptureDevice === 'function') {
                                    zegoInstance.express.enableVideoCaptureDevice(false);
                                }
                                if (typeof zegoInstance.express.mutePublishStreamVideo === 'function' && zegoInstance.localStream) {
                                    zegoInstance.express.mutePublishStreamVideo(zegoInstance.localStream, true);
                                }
                            } catch (e) {
                                console.warn('Zego express camera off error', e);
                            }
                        }

                        // 3. Trigger click on ZEGO UI camera button to update toolbar icon visually
                        turnOffLocalCameraInZegoUI(roomContainer || container);

                        // 4. Broadcast status OFF to all room members
                        broadcastStatus(participantStatusMap[currentUserId]?.micOn ?? true, false);
                    }
                } catch (e) {
                    console.error('Error processing in-room command:', e);
                }
            },
            onJoinRoom: () => {
                userHasJoined = true;
                broadcastStatus(true, true);
                if (onJoinCallback && typeof onJoinCallback === 'function') {
                    onJoinCallback();
                }
            },
            onLeaveRoom: () => {
                userHasJoined = false;
                if (onleaveCallback && typeof onleaveCallback === 'function') {
                    onleaveCallback();
                }
            },
            onError: (error) => {
                console.error('ZEGO room error', error);
            },
        });
    } catch (error) {
        console.error('Error joining Zego room', error);
        if (zp && typeof zp.destroy === 'function' && !isDestroying) {
            try {
                isDestroying = false;
                zp.destroy();
            } catch (err) {
                console.error('Error destroying zego instance', err);
            } finally {
                isDestroying = false;
            }
        }
        zegoInstance = null;
        userHasJoined = false;
        throw new Error(`Failed to join room ${error.message}`);
    }

    zegoInstance = zp;
    return zp;
};

export const leaveRoom = (onleaveCallback) => {
    if (!zegoInstance || isDestroying) {
        if (onleaveCallback && typeof onleaveCallback === 'function') {
            onleaveCallback();
        }
        return;
    }

    isDestroying = true;
    const instance = zegoInstance;
    zegoInstance = null;
    userHasJoined = false;

    if (onleaveCallback && typeof onleaveCallback === 'function') {
        try {
            onleaveCallback();
        } catch (error) {
            console.error('Error in leaveRoom callback', error);
        }
    }

    try {
        if (instance && typeof instance.destroy === 'function') {
            instance.destroy();
        } else if (instance && typeof instance.leaveRoom === 'function') {
            instance.leaveRoom();
        }
    } catch (error) {
        console.error('Error leaving zego room', error);
    } finally {
        isDestroying = false;
    }
};

export const turnOffRemoteMicrophone = async (targetUserId) => {
    if (zegoInstance && typeof zegoInstance.sendInRoomCommand === 'function') {
        try {
            await zegoInstance.sendInRoomCommand(
                JSON.stringify({ action: 'TURN_OFF_MIC' }),
                [String(targetUserId)]
            );
        } catch (error) {
            console.error('Failed to send turn off mic command:', error);
        }
    }
};

export const turnOffRemoteCamera = async (targetUserId) => {
    if (zegoInstance && typeof zegoInstance.sendInRoomCommand === 'function') {
        try {
            await zegoInstance.sendInRoomCommand(
                JSON.stringify({ action: 'TURN_OFF_CAMERA' }),
                [String(targetUserId)]
            );
        } catch (error) {
            console.error('Failed to send turn off camera command:', error);
        }
    }
};

export const getZegoInstance = () => {
    return zegoInstance;
};

export const hasUserJoined = () => {
    return userHasJoined;
};