import React, { useState } from 'react';
import { Menu, X, User, ShoppingCart, Phone, LogIn, UserCircle, FileText } from 'lucide-react';
import fullLogo from "../assets/icons/full-logo.png";
import { Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import LoginModal from './LoginModal';
import UserProfile from './UserProfile';
import { confirmDialog } from '../utils/confirmDialog';

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [showLoginModal, setShowLoginModal] = useState(false);
  const { isAuthenticated, user, logout } = useAuth();

  const handleMobileLogout = async () => {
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

  return (
    <nav className="bg-white fixed w-full z-50 shadow-lg">
      {/* Top Bar */}
      <div className="bg-gradient-to-r from-green-600 to-green-700 px-4 py-2">
        <div className="">
          <ul className='flex flex-row justify-end gap-4 items-center text-[1vh] sm:text-sm'>
            <li className="text-white hover:text-green-200 transition-colors">
              <a target='_blank' href="https://bazaar.rashailagro.in/" className="flex items-center gap-1">
                <ShoppingCart className="h-3 w-3" />
                Explore Bazaar
              </a>
            </li>
            <li className="text-white/60">|</li>
            <li className="text-white hover:text-green-200 transition-colors">
              <a target='_blank' href="https://rashailagro.in/" className="flex items-center gap-1">
                <User className="h-3 w-3" />
                Corporate Site
              </a>
            </li>
            <li className="text-white/60">|</li>
            <li className="bg-red-600 hover:bg-red-700 rounded-lg px-3 py-1 transition-colors">
              <a
                className='flex flex-row items-center gap-1 text-white text-xs font-medium'
                href="tel:+918349503619"
                alt="rashail-agro-mobilenumber"
              >
                <Phone className="h-3 w-3" />
                <span className='hidden sm:inline'>+91 83495 03619</span>
                <span className='sm:hidden'>Call Us</span>
              </a>
            </li>
          </ul>
        </div>
      </div>

      {/* Main Navigation */}
      <div className="px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <div className="flex items-center gap-3">
                <Link to="/">
                  <img src={fullLogo} alt="Fasalam Marketplace" className="h-12" />
                </Link>
              </div>
            </div>
          </div>

          {/* Right Side Actions */}
          <div className="hidden md:flex items-center space-x-4">
            {/* Authentication */}
            {isAuthenticated ? (
              <UserProfile />
            ) : (
              <button
                onClick={() => setShowLoginModal(true)}
                className="bg-green-600 hover:bg-green-700 text-white px-6 py-2 rounded-lg font-medium transition-colors duration-200 flex items-center gap-2"
              >
                <LogIn className="h-4 w-4" />
                Login
              </button>
            )}
          </div>

          {/* Mobile Menu Button */}
          <div className="md:hidden">
            <button
              onClick={() => setIsOpen(!isOpen)}
              className="text-gray-700 hover:text-green-600 p-2 rounded-lg hover:bg-green-50 transition-all duration-200"
            >
              {isOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      {isOpen && (
        <div className="md:hidden bg-white border-t border-gray-200 shadow-lg">
          <div className="px-4 py-6 space-y-4">
            {/* Mobile Navigation Links */}
            {isAuthenticated && (
              <div className="space-y-2">
                <Link
                  to="/profile"
                  onClick={() => setIsOpen(false)}
                  className="flex items-center gap-3 p-3 text-gray-700 hover:bg-green-50 hover:text-green-600 rounded-lg transition-colors duration-200"
                >
                  <UserCircle className="h-5 w-5" />
                  <span className="font-medium">Profile</span>
                </Link>
                <Link
                  to="/enquiries"
                  onClick={() => setIsOpen(false)}
                  className="flex items-center gap-3 p-3 text-gray-700 hover:bg-green-50 hover:text-green-600 rounded-lg transition-colors duration-200"
                >
                  <FileText className="h-5 w-5" />
                  <span className="font-medium">My Enquiries</span>
                </Link>
              </div>
            )}

            {/* Mobile Authentication */}
            <div className="pt-4 border-t border-gray-200">
              {isAuthenticated ? (
                <div className="space-y-2">
                  <div className="flex items-center gap-3 p-3 bg-gray-50 rounded-lg">
                    {user?.image ? (
                      <img
                        src={user.image}
                        alt={user.first_name || user.username}
                        className="w-8 h-8 rounded-full object-cover"
                      />
                    ) : (
                      <div className="w-8 h-8 bg-green-600 rounded-full flex items-center justify-center text-white font-semibold text-sm">
                        {user?.first_name ? user.first_name.charAt(0).toUpperCase() : user?.username?.charAt(0).toUpperCase()}
                      </div>
                    )}
                    <div className="flex-1">
                      <p className="text-sm font-medium text-gray-800">
                        {user?.first_name ? `${user.first_name} ${user.last_name || ''}` : user?.username}
                      </p>
                      <p className="text-xs text-gray-500 capitalize">
                        {user?.farmer_type || user?.role}
                      </p>
                    </div>
                  </div>
                  <button
                    onClick={handleMobileLogout}
                    className="w-full bg-red-600 hover:bg-red-700 text-white px-4 py-3 rounded-lg font-medium transition-colors duration-200"
                  >
                    Logout
                  </button>
                </div>
              ) : (
                <button
                  onClick={() => {
                    setShowLoginModal(true);
                    setIsOpen(false);
                  }}
                  className="w-full bg-green-600 hover:bg-green-700 text-white px-4 py-3 rounded-lg font-medium transition-colors duration-200"
                >
                  Login
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Login Modal */}
      <LoginModal
        isOpen={showLoginModal}
        onClose={() => setShowLoginModal(false)}
      />
    </nav>
  );
};

export default Navbar;