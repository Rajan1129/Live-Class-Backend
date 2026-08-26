import React, { useState, useEffect } from "react";
import { APP_CONFIG } from "../../utils/constants";
import { FaExclamationCircle, FaSpinner, FaExpand, FaCompress } from "react-icons/fa";

const VideoContainer = ({
  containerRef,
  isJoined,
  userHasJoined,
  zegoError,
  zegoLoading,
  onFullscreen,
  onLeave,
  leaveButtonText,
}) => {
  const [isFullscreen, setIsFullscreen] = useState(false);

  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(!!document.fullscreenElement);
    };

    document.addEventListener("fullscreenchange", handleFullscreenChange);
    return () => {
      document.removeEventListener("fullscreenchange", handleFullscreenChange);
    };
  }, []);

  return (
    <div className="w-full flex flex-col items-center gap-6">
      {/* Error Alert */}
      {zegoError && (
        <div className="w-full flex items-start gap-3 p-4 bg-red-50 border border-red-200 rounded-xl text-red-700 text-sm">
          <FaExclamationCircle className="w-5 h-5 text-red-500 shrink-0 mt-0.5" />
          <div className="flex-1 font-medium">{String(zegoError)}</div>
        </div>
      )}

      {/* Dark Main Panel Holding ZEGO Prebuilt UI */}
      <div className="relative w-full h-[620px] rounded-2xl overflow-hidden bg-[#0f172a] border border-gray-800 shadow-xl group">
        {/* Loading Overlay */}
        {zegoLoading && (
          <div className="absolute inset-0 z-20 flex flex-col items-center justify-center bg-[#0f172a] text-white">
            <FaSpinner className="w-8 h-8 text-blue-500 animate-spin mb-3" />
            <p className="text-sm font-medium text-gray-300">
              {APP_CONFIG?.SESSION_CONTENT?.VIDEO?.CONNECTING || "Loading Video Room..."}
            </p>
          </div>
        )}

        {/* Floating Top-Right Fullscreen Overlay Button */}
        {onFullscreen && (
          <button
            type="button"
            onClick={onFullscreen}
            title={isFullscreen ? "Exit Fullscreen" : "Fullscreen"}
            className="absolute top-4 right-4 z-30 flex items-center gap-2 px-3.5 py-2 bg-slate-900/80 hover:bg-slate-800 text-white rounded-lg text-xs font-semibold backdrop-blur-md border border-slate-700/60 shadow-lg transition-all duration-150 transform hover:scale-105 active:scale-95"
          >
            {isFullscreen ? (
              <>
                <FaCompress className="w-3.5 h-3.5 text-gray-300" />
                <span>Exit Fullscreen</span>
              </>
            ) : (
              <>
                <FaExpand className="w-3.5 h-3.5 text-gray-300" />
                <span>{APP_CONFIG?.SESSION_CONTENT?.VIDEO?.FULLSCREEN || "Fullscreen"}</span>
              </>
            )}
          </button>
        )}

        {/* ZEGO Container (Isolated DOM Target) */}
        <div ref={containerRef} className="w-full h-full" />
      </div>

      {/* Bottom Action Controls */}
      {(onLeave || onFullscreen) && (
        <div className="flex justify-center items-center gap-4 w-full mt-2">
          {onFullscreen && (
            <button
              type="button"
              onClick={onFullscreen}
              className="flex items-center gap-2 px-6 py-3 bg-slate-800 hover:bg-slate-700 active:bg-slate-900 text-white font-semibold text-sm rounded-xl shadow-lg border border-slate-700 transition-all duration-150 transform hover:scale-[1.02] active:scale-[0.98] focus:outline-none focus:ring-2 focus:ring-slate-500/50"
            >
              {isFullscreen ? (
                <>
                  <FaCompress className="w-4 h-4 text-gray-300" />
                  <span>Exit Fullscreen</span>
                </>
              ) : (
                <>
                  <FaExpand className="w-4 h-4 text-gray-300" />
                  <span>{APP_CONFIG?.SESSION_CONTENT?.VIDEO?.FULLSCREEN || "Fullscreen"}</span>
                </>
              )}
            </button>
          )}

          {onLeave && (
            <button
              type="button"
              onClick={onLeave}
              className="px-8 py-3 bg-red-600 hover:bg-red-700 active:bg-red-800 text-white font-semibold text-sm rounded-xl shadow-lg transition-all duration-150 transform hover:scale-[1.02] active:scale-[0.98] focus:outline-none focus:ring-2 focus:ring-red-500/50"
            >
              {leaveButtonText || "End Session"}
            </button>
          )}
        </div>
      )}
    </div>
  );
};

export default VideoContainer;