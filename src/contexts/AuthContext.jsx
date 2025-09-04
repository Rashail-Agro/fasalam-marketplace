import React, { createContext, useContext, useState, useEffect } from 'react';
import { sendOtp, verifyOtp } from '../services/login';

const AuthContext = createContext();

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(localStorage.getItem('token'));
  const [loading, setLoading] = useState(true);
  const [isAuthenticated, setIsAuthenticated] = useState(false);

  useEffect(() => {
    if (token) {
      setIsAuthenticated(true);
      const userData = localStorage.getItem('user');
      if (userData) {
        setUser(JSON.parse(userData));
      }
    }
    setLoading(false);
  }, [token]);

  const login = async (phoneNumber) => {
    try {
      const response = await sendOtp({ phoneNumber: phoneNumber });

      await new Promise(resolve => setTimeout(resolve, 1000));

      const responseData = response.data;

      if (responseData.status === 200) {
        return {
          success: true,
          message: responseData.message,
          userType: responseData.user_type,
          userStatus: responseData.user_status,
          otp: responseData.otp
        };
      } else {
        return {
          success: false,
          message: 'Failed to send OTP'
        };
      }
    } catch (error) {
      return {
        success: false,
        message: 'Failed to send OTP. Please try again.'
      };
    }
  };

  const verifyOTP = async (otp) => {
    try {
      const response = await verifyOtp({ otp: otp });

      await new Promise(resolve => setTimeout(resolve, 1000));

      const responseData = response.data;

      if (responseData.status === 200) {
        const { token: authToken, user: userData } = responseData;

        localStorage.setItem('token', authToken);
        localStorage.setItem('user', JSON.stringify(userData));

        setToken(authToken);
        setUser(userData);
        setIsAuthenticated(true);
        window.location.reload();

        return {
          success: true,
          message: 'Login successful',
          user: userData
        };
      } else {
        return {
          success: false,
          message: 'Invalid OTP. Please try again.'
        };
      }
    } catch (error) {
      return {
        success: false,
        message: 'Invalid OTP. Please try again.'
      };
    }
  };

  const logout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setToken(null);
    setUser(null);
    setIsAuthenticated(false);
    window.location.reload();
  };

  const value = {
    user,
    token,
    isAuthenticated,
    loading,
    login,
    verifyOTP,
    logout
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};
