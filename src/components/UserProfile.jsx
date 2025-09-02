import React, { useState, useRef, useEffect } from 'react';
import { User, LogOut, ChevronDown, UserCheck, MessageSquare } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import { confirmDialog } from '../utils/confirmDialog';

const UserProfile = () => {
  const { user, logout, isAuthenticated } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleLogout = async () => {
    const confirmed = await confirmDialog(
      "Are you sure you want to logout? You will need to login again to access your account.",
      "Confirm Logout",
      {
        type: "warning",
        confirmText: "Logout",
        cancelText: "Cancel"
      }
    );

    if (confirmed) {
      logout();
      setIsOpen(false);
    }
  };

  if (!isAuthenticated || !user) {
    return null;
  }

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-3 p-2 rounded-xl hover:bg-green-50 transition-all duration-200 group"
      >
        <div className="relative">
          {user.image ? (
            <img
              src={user.image}
              alt={user.first_name || user.username}
              className="w-10 h-10 rounded-full object-cover border-2 border-green-200 group-hover:border-green-300 transition-colors duration-200"
            />
          ) : (
            <div className="w-10 h-10 bg-green-600 rounded-full flex items-center justify-center text-white font-semibold text-lg">
              {user.first_name ? user.first_name.charAt(0).toUpperCase() : user.username.charAt(0).toUpperCase()}
            </div>
          )}
          <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-green-500 rounded-full border-2 border-white flex items-center justify-center">
            <UserCheck className="h-2.5 w-2.5 text-white" />
          </div>
        </div>

        <div className="hidden lg:block text-left">
          <p className="text-sm font-semibold text-gray-800">
            {user.first_name ? `${user.first_name} ${user.last_name || ''}` : user.username}
          </p>
          <p className="text-xs text-gray-500 capitalize">
            {user.farmer_type || user.role}
          </p>
        </div>

        <ChevronDown className={`h-4 w-4 text-gray-600 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`} />
      </button>

      {/* Dropdown Menu */}
      {isOpen && (
        <div className="absolute right-0 mt-2 w-64 bg-white rounded-2xl shadow-xl border border-gray-100 py-2 z-50">
          {/* User Info Header */}
          <div className="px-4 py-3 border-b border-gray-100">
            <div className="flex items-center gap-3">
              {user.image ? (
                <img
                  src={user.image}
                  alt={user.first_name || user.username}
                  className="w-12 h-12 rounded-full object-cover"
                />
              ) : (
                <div className="w-12 h-12 bg-green-600 rounded-full flex items-center justify-center text-white font-semibold text-xl">
                  {user.first_name ? user.first_name.charAt(0).toUpperCase() : user.username.charAt(0).toUpperCase()}
                </div>
              )}
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-gray-800 truncate">
                  {user.first_name ? `${user.first_name} ${user.last_name || ''}` : user.username}
                </p>
                <p className="text-xs text-gray-500 truncate">
                  {user.email}
                </p>
                <p className="text-xs text-green-600 font-medium capitalize">
                  {user.farmer_type || user.role}
                </p>
              </div>
            </div>
          </div>

          {/* Menu Items */}
          <div className="py-2">
            <button
              onClick={() => {
                navigate('/profile');
                setIsOpen(false);
              }}
              className="w-full px-4 py-3 text-left text-gray-700 hover:bg-green-50 transition-colors duration-200 flex items-center gap-3"
            >
              <User className="h-4 w-4 text-gray-500" />
              <span className="text-sm font-medium">Profile</span>
            </button>

            <button
              onClick={() => {
                navigate('/enquiries');
                setIsOpen(false);
              }}
              className="w-full px-4 py-3 text-left text-gray-700 hover:bg-green-50 transition-colors duration-200 flex items-center gap-3"
            >
              <MessageSquare className="h-4 w-4 text-gray-500" />
              <span className="text-sm font-medium">My Enquiries</span>
            </button>
          </div>

          {/* Logout */}
          <div className="border-t border-gray-100 pt-2">
            <button
              onClick={handleLogout}
              className="w-full px-4 py-3 text-left text-red-600 hover:bg-red-50 transition-colors duration-200 flex items-center gap-3"
            >
              <LogOut className="h-4 w-4" />
              <span className="text-sm font-medium">Logout</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default UserProfile;
