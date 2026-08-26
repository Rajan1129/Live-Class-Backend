import React, { useMemo } from "react";
import { FaUser, FaUsers, FaMicrophone, FaMicrophoneSlash, FaVideo, FaVideoSlash } from "react-icons/fa";
import { APP_CONFIG } from "../../utils/constants";

const ParticipantsList = ({
  participants = [],
  hostName,
  isHost = false,
  onTurnOffMic,
  onTurnOffCamera,
  participantStatuses = {},
}) => {
  const getParticipantName = (participant) => {
    return (
      participant?.userName ||
      participant?.name ||
      participant?.username ||
      "Unknown User"
    );
  };

  const getParticipantId = (participant, index) => {
    return (
      participant?.userId?.toString() ||
      participant?._id?.toString() ||
      participant?.id?.toString() ||
      `participant-${index}`
    );
  };

  // Deduplicate participants by unique ID
  const uniqueParticipants = useMemo(() => {
    if (!Array.isArray(participants)) return [];
    const seen = new Set();
    return participants.filter((p) => {
      const id = p?.userId?.toString() || p?._id?.toString() || p?.id?.toString() || p?.userName || p?.name;
      if (!id || seen.has(id)) return false;
      seen.add(id);
      return true;
    });
  }, [participants]);

  const hostParticipants = uniqueParticipants.filter((participant) => {
    const participantName = getParticipantName(participant);
    return (
      hostName &&
      participantName.toLowerCase() === hostName.toLowerCase()
    );
  });

  const otherParticipants = uniqueParticipants.filter((participant) => {
    const participantName = getParticipantName(participant);
    return !(
      hostName &&
      participantName.toLowerCase() === hostName.toLowerCase()
    );
  });

  return (
    <div className="bg-white rounded-2xl shadow-lg border border-gray-100 sticky top-4 overflow-hidden">
      {/* HEADER */}
      <div className="px-6 py-5 border-b border-gray-100">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-indigo-100 flex items-center justify-center">
              <FaUsers className="w-5 h-5 text-indigo-600" />
            </div>
            <div>
              <h2 className="text-lg font-bold text-gray-900">
                {APP_CONFIG.SESSION_CONTENT.PARTICIPANTS.HEADING}
              </h2>
              <p className="text-xs text-gray-500 mt-1">
                {uniqueParticipants.length}{" "}
                {uniqueParticipants.length === 1
                  ? "participant"
                  : "participants"}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* CONTENT */}
      <div className="p-5">
        {/* EMPTY STATE */}
        {uniqueParticipants.length === 0 && (
          <div className="text-center py-8">
            <div className="w-12 h-12 mx-auto mb-3 rounded-full bg-gray-100 flex items-center justify-center">
              <FaUser className="w-5 h-5 text-gray-400" />
            </div>
            <p className="text-sm text-gray-500">
              {APP_CONFIG.SESSION_CONTENT.PARTICIPANTS.EMPTY_MESSAGE}
            </p>
          </div>
        )}

        {/* HOST */}
        {hostParticipants.length > 0 && (
          <div>
            <div className="flex items-center justify-between mb-3">
              <p className="text-xs font-semibold uppercase tracking-wider text-gray-400">
                {APP_CONFIG.SESSION_CONTENT.PARTICIPANTS.HOST_LABEL}
              </p>
              <span className="text-xs font-medium text-gray-400">
                {hostParticipants.length}
              </span>
            </div>

            <div className="space-y-3">
              {hostParticipants.map((participant, index) => {
                const name = getParticipantName(participant);
                const id = getParticipantId(participant, index);
                const status = participantStatuses[id];
                const isMicOn = status?.micOn !== false;
                const isCamOn = status?.cameraOn !== false;

                return (
                  <div
                    key={id}
                    className="flex flex-col gap-2 p-4 rounded-xl bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-100"
                  >
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 flex-shrink-0 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center text-white font-semibold">
                        {name.charAt(0).toUpperCase()}
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="font-semibold text-gray-900 truncate">
                          {name}
                        </p>
                        <p className="text-xs text-blue-600 font-medium mt-0.5">
                          {APP_CONFIG.SESSION_CONTENT.PARTICIPANTS.HOST_LABEL}
                        </p>
                      </div>
                      <span className="w-2.5 h-2.5 rounded-full bg-green-500 flex-shrink-0" />
                    </div>

                    {/* Host Status Indicators */}
                    <div className="flex items-center gap-2 pt-1">
                      <span
                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium ${
                          isMicOn
                            ? "bg-green-100 text-green-700 border border-green-200"
                            : "bg-red-100 text-red-700 border border-red-200"
                        }`}
                      >
                        {isMicOn ? (
                          <>
                            <FaMicrophone className="w-2.5 h-2.5" /> Mic ON
                          </>
                        ) : (
                          <>
                            <FaMicrophoneSlash className="w-2.5 h-2.5" /> Muted
                          </>
                        )}
                      </span>

                      <span
                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium ${
                          isCamOn
                            ? "bg-green-100 text-green-700 border border-green-200"
                            : "bg-amber-100 text-amber-800 border border-amber-200"
                        }`}
                      >
                        {isCamOn ? (
                          <>
                            <FaVideo className="w-2.5 h-2.5" /> Cam ON
                          </>
                        ) : (
                          <>
                            <FaVideoSlash className="w-2.5 h-2.5" /> Cam OFF
                          </>
                        )}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* OTHER PARTICIPANTS */}
        {otherParticipants.length > 0 && (
          <div className={hostParticipants.length > 0 ? "mt-6" : ""}>
            <div className="flex items-center justify-between mb-3">
              <p className="text-xs font-semibold uppercase tracking-wider text-gray-400">
                {APP_CONFIG.SESSION_CONTENT.PARTICIPANTS.JOINED_USERS_LABEL}
              </p>
              <span className="text-xs font-medium text-gray-400">
                {otherParticipants.length}
              </span>
            </div>

            <div className="space-y-3">
              {otherParticipants.map((participant, index) => {
                const name = getParticipantName(participant);
                const id = getParticipantId(participant, index);
                const status = participantStatuses[id];
                const isMicOn = status?.micOn !== false;
                const isCamOn = status?.cameraOn !== false;

                return (
                  <div
                    key={id}
                    className="flex flex-col gap-2 p-4 rounded-xl bg-gray-50 border border-gray-100 hover:bg-gray-100/80 transition-colors"
                  >
                    <div className="flex items-center gap-3 min-w-0 flex-1">
                      <div className="w-10 h-10 flex-shrink-0 rounded-full bg-gray-200 flex items-center justify-center text-gray-600 font-semibold">
                        {name.charAt(0).toUpperCase()}
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="font-medium text-gray-900 truncate">
                          {name}
                        </p>
                        <p className="text-xs text-gray-500 mt-0.5">
                          {APP_CONFIG.SESSION_CONTENT.PARTICIPANTS.PARTICIPANT_LABEL}
                        </p>
                      </div>
                      <span className="w-2.5 h-2.5 rounded-full bg-green-500 flex-shrink-0" />
                    </div>

                    {/* Live Mic & Video Status Badges */}
                    <div className="flex items-center justify-between pt-1 border-t border-gray-200/60">
                      <div className="flex items-center gap-1.5">
                        <span
                          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium ${
                            isMicOn
                              ? "bg-green-100 text-green-700 border border-green-200"
                              : "bg-red-100 text-red-700 border border-red-200"
                          }`}
                        >
                          {isMicOn ? (
                            <>
                              <FaMicrophone className="w-2.5 h-2.5" /> Mic ON
                            </>
                          ) : (
                            <>
                              <FaMicrophoneSlash className="w-2.5 h-2.5" /> Muted
                            </>
                          )}
                        </span>

                        <span
                          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-medium ${
                            isCamOn
                              ? "bg-green-100 text-green-700 border border-green-200"
                              : "bg-amber-100 text-amber-800 border border-amber-200"
                          }`}
                        >
                          {isCamOn ? (
                            <>
                              <FaVideo className="w-2.5 h-2.5" /> Cam ON
                            </>
                          ) : (
                            <>
                              <FaVideoSlash className="w-2.5 h-2.5" /> Cam OFF
                            </>
                          )}
                        </span>
                      </div>

                      {/* Host Actions: Turn Off Mic & Turn Off Camera Buttons */}
                      {isHost && (
                        <div className="flex items-center gap-1.5 shrink-0">
                          {isMicOn && (
                            <button
                              type="button"
                              onClick={() => onTurnOffMic && onTurnOffMic(id)}
                              title="Turn Off Mic"
                              className="flex items-center gap-1 px-2.5 py-1 bg-red-600 hover:bg-red-700 active:bg-red-800 text-white rounded-md text-[11px] font-semibold transition-all duration-150 shadow-sm active:scale-95"
                            >
                              <FaMicrophoneSlash className="w-3 h-3" />
                              <span>Turn Off Mic</span>
                            </button>
                          )}

                          {isCamOn && (
                            <button
                              type="button"
                              onClick={() => onTurnOffCamera && onTurnOffCamera(id)}
                              title="Turn Off Camera"
                              className="flex items-center gap-1 px-2.5 py-1 bg-amber-600 hover:bg-amber-700 active:bg-amber-800 text-white rounded-md text-[11px] font-semibold transition-all duration-150 shadow-sm active:scale-95"
                            >
                              <FaVideoSlash className="w-3 h-3" />
                              <span>Turn Off Cam</span>
                            </button>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default ParticipantsList;