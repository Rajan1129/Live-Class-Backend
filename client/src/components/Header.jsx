import React from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { ROUTES, APP_CONFIG } from '../utils/constants';
import { useAuth } from '../context/AuthContext';
import { FaVideo } from 'react-icons/fa';

const Header = () => {
  const { isAuthenticated, user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate(ROUTES.HOME, { replace: true });
  };

  return (
    <header className="fixed top-0 left-0 right-0 bg-white z-50 shadow-sm border-b border-gray-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <Link
            to={'/'}
            className="flex items-center space-x-3"
          >
            <div className="w-10 h-10 bg-blue-600 rounded-lg flex items-center justify-center shadow-md">
              <FaVideo className="w-5 h-5 text-white" />
            </div>
            <span className="text-xl font-bold text-gray-900 bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent" >
              {APP_CONFIG.APP_NAME}
            </span>
          </Link>

          <nav className="flex items-center space-x-4">
            {isAuthenticated ? (
              <>
                <Link
                  to={ROUTES.DASHBOARD}
                  className="text-gray-700 hover:text-blue-600 font-medium px-3 py-2 rounded-md transition-colors"
                >
                  Dashboard
                </Link>
                <div className='flex items-center space-x-2 px-3 py-2 bg-gray-50 rounded-lg'>
                <div className="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center">
                  <span className='text-white text-sm font-semibold'>
                    {user?.name?.charAt(0).toUpperCase()}
                  </span>
                </div>
              <span className='text-gray-700 font-medium text-sm hidden sm:inline'>
                {user?.name}
              </span>
                </div>
                <button 
                onClick={handleLogout}
                className='px-4 py-2 text-sm font-medium text-white bg-red-500 rounded-lg hover:bg-red-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 transition-colors shadow-sm'
                >
                  Logout
                </button>
                </>
                
            ) : (
              <>
              <Link to={ROUTES.LOGIN}
                
                className='text-gray-700 hover:text-blue-600 font-medium transition-colors'
                >
                  Sign In
                </Link>

              <Link 
                to={ROUTES.REGISTER}
                className='px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-colors shadow-sm'
                >
                  Sign Up
                </Link>
              </>
            )}
          </nav>
        </div>
      </div>
    </header>
  );
};

export default Header;
