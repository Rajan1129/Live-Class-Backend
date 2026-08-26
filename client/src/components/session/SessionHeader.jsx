import React from "react";
import { APP_CONFIG } from "../../utils/constants";
import { FaArrowLeft } from "react-icons/fa";

const SessionHeader = ({
  title,
  roomId,
  userName,
  onBack,
  showEndButton,
  onEndSession,
}) => {
  const userInitial =
    userName?.charAt(0).toUpperCase() || "U";

  return (
    <header className="bg-white shadow-sm border-b border-gray-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
        
        <div className="flex items-center justify-between gap-4">
          
          {/* Left Section */}
          <div className="flex items-center space-x-4 min-w-0">
            {/* Back Button */}
            <button
              type="button"
              onClick={onBack}
              className="p-2 text-gray-600 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
              aria-label="Go back"
            >
              <FaArrowLeft className="w-5 h-5" />
            </button>

            {/* Session Information */}
            <div className="min-w-0">
              <h1 className="text-xl font-bold text-gray-900 truncate">
                {title}
              </h1>

              <p className="text-sm text-gray-500">
                Room ID:{" "}
                <span className="font-medium text-gray-700">
                  {roomId || "N/A"}
                </span>
              </p>
            </div>
          </div>

          {/* Right Section */}
          <div className="flex items-center space-x-4 flex-shrink-0">
            
            {/* User Information */}
            {userName && (
              <div className="hidden sm:flex items-center space-x-2 px-3 py-2 bg-gray-50 rounded-lg">
                
                {/* Avatar */}
                <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-indigo-500 rounded-full flex items-center justify-center">
                  <span className="text-white text-xs font-semibold">
                    {userInitial}
                  </span>
                </div>

                {/* Username */}
                <span className="text-gray-700 font-medium text-sm max-w-[150px] truncate">
                  {userName}
                </span>
              </div>
            )}

            {/* End / Leave Session Button */}
            {(showEndButton || onEndSession) && (
              <button
                type="button"
                onClick={onEndSession}
                className={`px-4 py-2 text-sm font-medium text-white rounded-lg transition-colors shadow-sm focus:outline-none focus:ring-2 focus:ring-offset-2 ${
                  showEndButton
                    ? "bg-red-600 hover:bg-red-700 focus:ring-red-500"
                    : "bg-gray-700 hover:bg-gray-800 focus:ring-gray-600"
                }`}
              >
                {showEndButton
                  ? (APP_CONFIG?.SESSION_CONTENT?.HEADER?.END_SESSION_BUTTON || "End Session")
                  : "Leave Session"}
              </button>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};

export default SessionHeader;