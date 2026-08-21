import React from "react";
import {
  FaVideo,
  FaUserPlus,
  FaExclamationCircle,
  FaUser,
  FaEnvelope,
  FaShieldAlt,
  FaLock,
  FaSpinner,
} from "react-icons/fa";

import { Link } from "react-router-dom";

import { APP_CONFIG, ROUTES } from "../utils/constants";

const AuthForm = ({
  mode,
  formData,
  onChange,
  onSubmit,
  loading,
  error,
  localError,
}) => {
  const isLogin = mode === "login";

  return (
    <div
      className={`min-h-screen flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8 ${
        isLogin
          ? "bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50"
          : "bg-gradient-to-br from-purple-50 via-pink-50 to-red-50"
      }`}
    >
      <div className="max-w-md w-full">

        {/* Header */}
        <div className="text-center mb-8">

          {/* Icon */}
          <div
            className={`inline-flex items-center justify-center w-16 h-16 rounded-2xl shadow-lg mb-4 ${
              isLogin
                ? "bg-gradient-to-br from-blue-600 to-indigo-600"
                : "bg-gradient-to-br from-purple-600 to-pink-600"
            }`}
          >
            {isLogin ? (
              <FaVideo className="w-8 h-8 text-white" />
            ) : (
              <FaUserPlus className="w-8 h-8 text-white" />
            )}
          </div>

          {/* Heading */}
          <h1 className="text-4xl font-bold text-gray-900 mb-2">
            {isLogin
              ? APP_CONFIG.APP_NAME
              : `Join ${APP_CONFIG.APP_NAME}`}
          </h1>

          {/* Tagline */}
          <p className="text-gray-600">
            {isLogin
              ? APP_CONFIG.APP_TAGLINE
              : "Start your learning journey today"}
          </p>
        </div>

        {/* Form Card */}
        <div className="bg-white rounded-2xl shadow-xl p-8 border border-gray-100">

          {/* Form Header */}
          <div className="mb-6">
            <h2 className="text-2xl font-bold text-gray-900 text-center">
              {isLogin
                ? APP_CONFIG.AUTH_CONTENT.LOGIN.HEADING
                : APP_CONFIG.AUTH_CONTENT.REGISTER.HEADING}
            </h2>

            <p className="mt-2 text-center text-sm text-gray-600">
              {isLogin
                ? APP_CONFIG.AUTH_CONTENT.LOGIN.DESCRIPTION
                : APP_CONFIG.AUTH_CONTENT.REGISTER.DESCRIPTION}
            </p>
          </div>

          <form
            className={isLogin ? "space-y-5" : "space-y-4"}
            onSubmit={onSubmit}
          >

            {/* Error */}
            {(error || localError) && (
              <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-lg flex items-start">
                <FaExclamationCircle className="w-5 h-5 mr-2 mt-0.5 flex-shrink-0" />

                <span className="text-sm">
                  {localError || error}
                </span>
              </div>
            )}

            {/* Full Name - REGISTER ONLY */}
            {!isLogin && (
              <div>
                <label
                  htmlFor="name"
                  className="block text-sm font-medium text-gray-700 mb-2"
                >
                  Full Name
                </label>

                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <FaUser className="h-5 w-5 text-gray-400" />
                  </div>

                  <input
                    id="name"
                    name="name"
                    type="text"
                    autoComplete="name"
                    required
                    placeholder="Rajan Nautiyal"
                    value={formData.name || ""}
                    onChange={onChange}
                    className={`block w-full py-3 pl-10 pr-3 border border-gray-300 rounded-lg focus:ring-2 transition-colors ${
                      isLogin
                        ? "focus:ring-blue-500 focus:border-blue-500"
                        : "focus:ring-purple-500 focus:border-purple-500"
                    }`}
                  />
                </div>
              </div>
            )}

            {/* Email */}
            <div>
              <label
                htmlFor="email"
                className="block text-sm font-medium text-gray-700 mb-2"
              >
                Email Address
              </label>

              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <FaEnvelope className="h-5 w-5 text-gray-400" />
                </div>

                <input
                  id="email"
                  name="email"
                  type="email"
                  autoComplete="email"
                  required
                  value={formData.email || ""}
                  onChange={onChange}
                  placeholder="you@gmail.com"
                  className={`block w-full py-3 pl-10 pr-3 border border-gray-300 rounded-lg focus:ring-2 transition-colors ${
                    isLogin
                      ? "focus:ring-blue-500 focus:border-blue-500"
                      : "focus:ring-purple-500 focus:border-purple-500"
                  }`}
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <label
                htmlFor="password"
                className="block text-sm font-medium text-gray-700 mb-2"
              >
                Password
              </label>

              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <FaLock className="h-5 w-5 text-gray-400" />
                </div>

                <input
                  id="password"
                  name="password"
                  type="password"
                  autoComplete={
                    isLogin ? "current-password" : "new-password"
                  }
                  required
                  placeholder={
                    isLogin
                      ? "Enter your password"
                      : "Minimum 6 characters"
                  }
                  value={formData.password || ""}
                  onChange={onChange}
                  className={`block w-full py-3 pl-10 pr-3 border border-gray-300 rounded-lg focus:ring-2 transition-colors ${
                    isLogin
                      ? "focus:ring-blue-500 focus:border-blue-500"
                      : "focus:ring-purple-500 focus:border-purple-500"
                  }`}
                />
              </div>
            </div>

            {/* Confirm Password - REGISTER ONLY */}
            {!isLogin && (
              <div>
                <label
                  htmlFor="confirmPassword"
                  className="block text-sm font-medium text-gray-700 mb-2"
                >
                  Confirm Password
                </label>

                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <FaShieldAlt className="h-5 w-5 text-gray-400" />
                  </div>

                  <input
                    id="confirmPassword"
                    name="confirmPassword"
                    type="password"
                    autoComplete="new-password"
                    required
                    placeholder="Re-enter your password"
                    value={formData.confirmPassword || ""}
                    onChange={onChange}
                    className="block w-full py-3 pl-10 pr-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-purple-500 transition-colors"
                  />
                </div>
              </div>
            )}

            {/* Submit Button */}
            <button
              type="submit"
              disabled={loading}
              className={`w-full py-3 px-4 rounded-lg text-white font-semibold transition-all flex items-center justify-center ${
                isLogin
                  ? "bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700"
                  : "bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700"
              } ${
                loading
                  ? "opacity-50 cursor-not-allowed"
                  : ""
              }`}
            >
              {loading
                ? (
                    <>
                    <FaSpinner className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" />
                    {isLogin ? 'Signing...': 'Creating account...'}
                    </>
                ):(
                    
                isLogin ? 'Sign In' : 'Create Account'
                )}
            </button>
          </form>
          <div className='mt-6 text-center'> 
                <p className="text-sm text-gray-600">
                    {isLogin ? (
                        <>
                        Don't have an accunt ? {' '}
                        <Link to={ROUTES.REGISTER} className="font-medium text-blue-600 hover:text-blue-500 transition-colors">
                        Create a account
                        </Link>
                        </>
                    ): (
                        <>
                        Already have an accunt ? {' '}
                        <Link to={ROUTES.LOGIN} className="font-medium text-purple-600 hover:text-purple-500 transition-colors">
                        Sign in
                        </Link>
                        </>
                    )}

                </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AuthForm;