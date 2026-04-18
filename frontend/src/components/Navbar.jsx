import React, { useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { Link, useLocation } from 'react-router-dom';
import { CheckSquare, LogOut, List, Calendar } from 'lucide-react';

const Navbar = () => {
  const { logout } = useContext(AuthContext);
  const location = useLocation();

  const isActive = (path) => location.pathname === path;

  return (
    <nav className="bg-white shadow-sm fixed w-full top-0 z-50">
      <div className="container mx-auto px-4">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center space-x-2">
            <CheckSquare className="w-8 h-8 text-task-default" />
            <span className="text-xl font-bold text-gray-900 hidden sm:block">TaskMaster</span>
          </div>

          <div className="flex space-x-1 sm:space-x-4">
            <Link
              to="/"
              className={`flex items-center px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                isActive('/') ? 'bg-task-default text-white' : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
              }`}
            >
              <List className="w-4 h-4 mr-2" />
              <span className="hidden sm:inline">List View</span>
            </Link>
            <Link
              to="/calendar"
              className={`flex items-center px-3 py-2 rounded-md text-sm font-medium transition-colors ${
                isActive('/calendar') ? 'bg-task-default text-white' : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
              }`}
            >
              <Calendar className="w-4 h-4 mr-2" />
              <span className="hidden sm:inline">Calendar</span>
            </Link>
          </div>

          <button
            onClick={logout}
            className="flex items-center px-3 py-2 text-sm font-medium text-gray-600 hover:text-red-600 transition-colors"
          >
            <LogOut className="w-5 h-5 sm:mr-2" />
            <span className="hidden sm:inline">Logout</span>
          </button>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
