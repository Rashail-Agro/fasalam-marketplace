import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { User, Mail, Phone, MapPin, Calendar, Package, DollarSign, TrendingUp, Award, Star, Image as ImageIcon, Activity, Target, Clock, CheckCircle, Edit3, Settings, BarChart3, Trophy, Zap, Globe, Shield, Heart } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { toast } from 'react-toastify';
import { getProfileStats } from '../services/profileStats';

const ProfilePage = () => {
  const navigate = useNavigate();
  const { user, isAuthenticated, loading } = useAuth();
  const [profile, setProfile] = useState({
    name: '',
    email: '',
    phone: '',
    location: '',
    joinDate: '',
    totalEnquiries: 0,
    totalFulfillments: 0,
    rating: 4.5,
    verified: true,
    bio: '',
    specialties: [],
    image: '',
    farmerType: '',
    farmingType: '',
    role: '',
    address: {},
    enquiries: { total: 0, active: 0 },
    responses: { given: 0, received: 0 }
  });

  // get user stats
  const getUserStats = async () => {
    try {
      const response = await getProfileStats();
      setProfile(prev => ({
        ...prev,
        ...response.data
      }));
    } catch (error) {
      console.error('Error getting user stats:', error);
      toast.error('Error getting user stats');
    }
  }

  // Check authentication and redirect if not logged in
  useEffect(() => {
    if (!loading && !isAuthenticated) {
      toast.warning('Please login to access your profile');
      navigate('/');
      return;
    }
    if (!loading && isAuthenticated) {
      window.scrollTo(0, 0);
      getUserStats();
    }
  }, [isAuthenticated, loading, navigate]);

  // Load profile data from localStorage on component mount
  useEffect(() => {
    const loadProfileData = () => {
      try {
        // Get user data from localStorage
        const userData = localStorage.getItem('user');
        const profileData = localStorage.getItem('profileData');

        if (userData) {
          const parsedUser = JSON.parse(userData);
          setProfile(prev => ({
            ...prev,
            name: `${parsedUser.first_name || ''} ${parsedUser.last_name || ''}`.trim() || 'User',
            email: parsedUser.email || '',
            phone: parsedUser.phone || '',
            location: parsedUser.address ? `${parsedUser.address.city}, ${parsedUser.address.state}` : '',
            joinDate: parsedUser.joinDate || new Date().toISOString().split('T')[0],
            verified: parsedUser.verified || false,
            image: parsedUser.image || '',
            farmerType: parsedUser.farmer_type || '',
            farmingType: parsedUser.farming_type || '',
            role: parsedUser.role || '',
            address: parsedUser.address || {}
          }));
        }

        if (profileData) {
          const parsedProfile = JSON.parse(profileData);
          setProfile(prev => ({
            ...prev,
            ...parsedProfile,
            rating: 4.5 // Always set rating to 4.5
          }));
        } else {
          // Set default profile data if none exists
          const defaultProfile = {
            totalEnquiries: 0,
            totalFulfillments: 0,
            rating: 4.5,
            bio: 'Tell us about yourself and your farming experience.',
            specialties: ['General Farming']
          };
          setProfile(prev => ({ ...prev, ...defaultProfile }));
          localStorage.setItem('profileData', JSON.stringify(defaultProfile));
        }
      } catch (error) {
        console.error('Error loading profile data:', error);
      }
    };

    loadProfileData();
  }, [user]);

  // Show loading or redirect if not authenticated
  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-green-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-green-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading...</p>
        </div>
      </div>
    );
  }

  if (!isAuthenticated) {
    return null; // Will redirect in useEffect
  }

  return (
    <>
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-green-50">
        {/* Header */}
        <div className="bg-gradient-to-r from-green-600 to-green-700 text-white py-2">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-24">
            <h1 className="text-3xl font-bold">My Profile</h1>
            <p className="text-green-100 mt-2">Manage your account information and preferences</p>
          </div>
        </div>

        <div className="max-w-7xl mx-auto px-4 py-8 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-3 gap-8">
            {/* Profile Card */}
            <div className="lg:col-span-1">
              <div className="bg-white rounded-3xl shadow-xl border border-gray-100 p-8 sticky top-8">
                <div className="text-center">
                  <div className="w-32 h-32 rounded-full mx-auto mb-6 flex items-center justify-center relative overflow-hidden">
                    {profile.image ? (
                      <img
                        src={profile.image}
                        alt={profile.name}
                        className="w-full h-full object-cover rounded-full"
                      />
                    ) : (
                      <div className="w-full h-full bg-gradient-to-br from-green-400 to-green-600 rounded-full flex items-center justify-center">
                        <User className="h-16 w-16 text-white" />
                      </div>
                    )}
                    {profile.verified && (
                      <div className="absolute -bottom-2 -right-2 w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center">
                        <Award className="h-4 w-4 text-white" />
                      </div>
                    )}
                  </div>

                  <h2 className="text-2xl font-bold text-gray-900 mb-2">{profile.name}</h2>
                  <p className="text-gray-600 mb-4">{profile.location}</p>

                  <div className="flex items-center justify-center gap-2 mb-6">
                    <div className="flex items-center gap-1">
                      <Star className="h-4 w-4 text-yellow-500 fill-current" />
                      <span className="font-semibold text-gray-900">{profile.rating}</span>
                    </div>
                    <span className="text-gray-500">•</span>
                    <span className="text-sm text-gray-600">Verified Seller</span>
                  </div>

                  {profile.farmerType && (
                    <div className="bg-gradient-to-r from-green-100 to-emerald-100 text-green-800 px-4 py-2 rounded-full text-sm font-semibold border border-green-200 mb-4">
                      {profile.farmerType.charAt(0).toUpperCase() + profile.farmerType.slice(1)}
                    </div>
                  )}


                </div>
              </div>

              {/* Quick Actions */}
              <div className="bg-white rounded-3xl shadow-xl border border-gray-100 p-6 mt-6">
                <h3 className="text-lg font-bold text-gray-900 mb-4">Quick Actions</h3>
                <div className="flex justify-center">
                  <button
                    onClick={() => navigate('/enquiries')}
                    className="flex items-center gap-2 p-3 bg-green-50 hover:bg-green-100 rounded-xl transition-colors duration-200 border border-green-200"
                  >
                    <Activity className="h-4 w-4 text-green-600" />
                    <span className="text-sm font-medium text-green-700">My Enquiries</span>
                  </button>
                </div>
              </div>
            </div>

            {/* Profile Details */}
            <div className="lg:col-span-2 space-y-8">
              {/* Basic Information */}
              <div className="bg-white rounded-3xl shadow-xl border border-gray-100 p-8">
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-2xl font-bold text-gray-900">Basic Information</h3>
                </div>

                <div className="grid md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      <User className="inline h-4 w-4 mr-2" />
                      Full Name
                    </label>
                    <p className="text-gray-900 font-medium">{profile.name}</p>
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      <Mail className="inline h-4 w-4 mr-2" />
                      Email Address
                    </label>
                    <p className="text-gray-900 font-medium">{profile.email || 'Not provided'}</p>
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      <Phone className="inline h-4 w-4 mr-2" />
                      Phone Number
                    </label>
                    <p className="text-gray-900 font-medium">{profile.phone || 'Not provided'}</p>
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      <MapPin className="inline h-4 w-4 mr-2" />
                      Location
                    </label>
                    <p className="text-gray-900 font-medium">{profile.location || 'Not provided'}</p>
                  </div>

                  {profile.farmingType && (
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">
                        <Package className="inline h-4 w-4 mr-2" />
                        Farming Type
                      </label>
                      <p className="text-gray-900 font-medium">{profile.farmingType}</p>
                    </div>
                  )}

                  {profile.role && (
                    <div>
                      <label className="block text-sm font-semibold text-gray-700 mb-2">
                        <Award className="inline h-4 w-4 mr-2" />
                        Role
                      </label>
                      <p className="text-gray-900 font-medium">{profile.role.charAt(0).toUpperCase() + profile.role.slice(1)}</p>
                    </div>
                  )}
                </div>

                {profile.address && Object.keys(profile.address).length > 0 && (
                  <div className="mt-6">
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      <MapPin className="inline h-4 w-4 mr-2" />
                      Complete Address
                    </label>
                    <div className="bg-gray-50 rounded-xl p-4">
                      <p className="text-gray-700">
                        {profile.address.line1 && <span>{profile.address.line1}<br /></span>}
                        {profile.address.city && <span>{profile.address.city}, </span>}
                        {profile.address.district && <span>{profile.address.district}, </span>}
                        {profile.address.state && <span>{profile.address.state}<br /></span>}
                        {profile.address.country && <span>{profile.address.country} </span>}
                        {profile.address.zipcode && <span>- {profile.address.zipcode}</span>}
                      </p>
                    </div>
                  </div>
                )}

                <div className="mt-6">
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    Bio
                  </label>
                  <p className="text-gray-700 leading-relaxed">{profile.bio}</p>
                </div>
              </div>

              {/* Statistics */}
              <div className="bg-white rounded-3xl shadow-xl border border-gray-100 p-8">
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-2xl font-bold text-gray-900">Your Statistics</h3>
                  <div className="flex items-center gap-2 text-sm text-gray-500">
                    <BarChart3 className="h-4 w-4" />
                    <span>Last 30 days</span>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
                  <div className="group bg-white rounded-2xl p-5 shadow-lg hover:shadow-xl border border-gray-100 transform hover:-translate-y-1 transition-all duration-300 relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-20 h-20 bg-gradient-to-br from-blue-500/10 to-blue-600/10 rounded-full -translate-y-10 translate-x-10"></div>
                    <div className="relative z-10">
                      <div className="flex items-center justify-between mb-3">
                        <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-blue-600 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform duration-300 shadow-lg">
                          <Package className="h-5 w-5 text-white" />
                        </div>
                        <div className="text-right">
                          <p className="text-2xl font-bold text-gray-900">{profile.enquiries?.total || 0}</p>
                          <p className="text-xs text-gray-600 font-medium">Total</p>
                        </div>
                      </div>
                      <h4 className="text-sm font-semibold text-gray-800 mb-1">Enquiries Raised</h4>
                      <p className="text-xs text-gray-500 mb-2">Your total enquiries</p>
                      <div className="flex items-center gap-1">
                        <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                        <span className="text-xs text-green-600 font-medium">{profile.enquiries?.active || 0} active</span>
                      </div>
                    </div>
                  </div>

                  <div className="group bg-white rounded-2xl p-5 shadow-lg hover:shadow-xl border border-gray-100 transform hover:-translate-y-1 transition-all duration-300 relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-20 h-20 bg-gradient-to-br from-green-500/10 to-green-600/10 rounded-full -translate-y-10 translate-x-10"></div>
                    <div className="relative z-10">
                      <div className="flex items-center justify-between mb-3">
                        <div className="w-10 h-10 bg-gradient-to-br from-green-500 to-green-600 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform duration-300 shadow-lg">
                          <CheckCircle className="h-5 w-5 text-white" />
                        </div>
                        <div className="text-right">
                          <p className="text-2xl font-bold text-gray-900">{profile.enquiries?.active || 0}</p>
                          <p className="text-xs text-gray-600 font-medium">Active</p>
                        </div>
                      </div>
                      <h4 className="text-sm font-semibold text-gray-800 mb-1">Active Enquiries</h4>
                      <p className="text-xs text-gray-500 mb-2">Currently live</p>
                      <div className="flex items-center gap-1">
                        <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                        <span className="text-xs text-green-600 font-medium">Live status</span>
                      </div>
                    </div>
                  </div>

                  <div className="group bg-white rounded-2xl p-5 shadow-lg hover:shadow-xl border border-gray-100 transform hover:-translate-y-1 transition-all duration-300 relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-20 h-20 bg-gradient-to-br from-orange-500/10 to-orange-600/10 rounded-full -translate-y-10 translate-x-10"></div>
                    <div className="relative z-10">
                      <div className="flex items-center justify-between mb-3">
                        <div className="w-10 h-10 bg-gradient-to-br from-orange-500 to-orange-600 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform duration-300 shadow-lg">
                          <Activity className="h-5 w-5 text-white" />
                        </div>
                        <div className="text-right">
                          <p className="text-2xl font-bold text-gray-900">{profile.responses?.given || 0}</p>
                          <p className="text-xs text-gray-600 font-medium">Given</p>
                        </div>
                      </div>
                      <h4 className="text-sm font-semibold text-gray-800 mb-1">Responses Given</h4>
                      <p className="text-xs text-gray-500 mb-2">Your contributions</p>
                      <div className="flex items-center gap-1">
                        <TrendingUp className="h-3 w-3 text-orange-500" />
                        <span className="text-xs text-orange-600 font-medium">Helping others</span>
                      </div>
                    </div>
                  </div>

                  <div className="group bg-white rounded-2xl p-5 shadow-lg hover:shadow-xl border border-gray-100 transform hover:-translate-y-1 transition-all duration-300 relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-20 h-20 bg-gradient-to-br from-purple-500/10 to-purple-600/10 rounded-full -translate-y-10 translate-x-10"></div>
                    <div className="relative z-10">
                      <div className="flex items-center justify-between mb-3">
                        <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-purple-600 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform duration-300 shadow-lg">
                          <Star className="h-5 w-5 text-white" />
                        </div>
                        <div className="text-right">
                          <p className="text-2xl font-bold text-gray-900">{profile.rating}</p>
                          <p className="text-xs text-gray-600 font-medium">Rating</p>
                        </div>
                      </div>
                      <h4 className="text-sm font-semibold text-gray-800 mb-1">User Rating</h4>
                      <p className="text-xs text-gray-500 mb-2">Average rating</p>
                      <div className="flex items-center gap-1">
                        {[1, 2, 3, 4, 5].map((star) => (
                          <Star
                            key={star}
                            className={`h-3 w-3 ${star <= Math.floor(profile.rating) ? 'text-yellow-500 fill-current' : 'text-gray-300'}`}
                          />
                        ))}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Additional Stats */}
                <div className="grid md:grid-cols-2 gap-4">
                  <div className="group bg-white rounded-2xl p-4 shadow-lg hover:shadow-xl border border-gray-100 transform hover:-translate-y-1 transition-all duration-300 relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-16 h-16 bg-gradient-to-br from-teal-500/10 to-teal-600/10 rounded-full -translate-y-8 translate-x-8"></div>
                    <div className="relative z-10">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-gradient-to-br from-teal-500 to-teal-600 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform duration-300 shadow-lg">
                          <Activity className="h-5 w-5 text-white" />
                        </div>
                        <div>
                          <p className="text-xl font-bold text-gray-900">{profile.responses?.received || 0}</p>
                          <p className="text-xs text-gray-600 font-medium">Responses Received</p>
                        </div>
                      </div>
                    </div>
                  </div>
                  <div className="group bg-white rounded-2xl p-4 shadow-lg hover:shadow-xl border border-gray-100 transform hover:-translate-y-1 transition-all duration-300 relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-16 h-16 bg-gradient-to-br from-orange-500/10 to-orange-600/10 rounded-full -translate-y-8 translate-x-8"></div>
                    <div className="relative z-10">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-gradient-to-br from-orange-500 to-orange-600 rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform duration-300 shadow-lg">
                          <Target className="h-5 w-5 text-white" />
                        </div>
                        <div>
                          <p className="text-xl font-bold text-gray-900">
                            {profile.enquiries?.total > 0 ? Math.round((profile.enquiries?.active / profile.enquiries?.total) * 100) : 0}%
                          </p>
                          <p className="text-xs text-gray-600 font-medium">Active Rate</p>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Specialties */}
              <div className="bg-white rounded-3xl shadow-xl border border-gray-100 p-8">
                <h3 className="text-2xl font-bold text-gray-900 mb-6">Specialties</h3>
                <div className="flex flex-wrap gap-3">
                  {profile.specialties.map((specialty, index) => (
                    <span
                      key={index}
                      className="bg-gradient-to-r from-green-100 to-emerald-100 text-green-800 px-4 py-2 rounded-full text-sm font-semibold border border-green-200"
                    >
                      {specialty}
                    </span>
                  ))}
                </div>
              </div>

              {/* Achievements & Badges */}
              <div className="bg-white rounded-3xl shadow-xl border border-gray-100 p-8">
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-2xl font-bold text-gray-900">Achievements & Badges</h3>
                  <Trophy className="h-6 w-6 text-yellow-500" />
                </div>

                <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
                  <div className="bg-gradient-to-br from-yellow-50 to-amber-50 rounded-2xl p-4 border border-yellow-200 flex items-center gap-3">
                    <div className="w-10 h-10 bg-yellow-100 rounded-full flex items-center justify-center">
                      <Star className="h-5 w-5 text-yellow-600" />
                    </div>
                    <div>
                      <p className="font-semibold text-yellow-800">Top Seller</p>
                      <p className="text-xs text-yellow-600">High rating achieved</p>
                    </div>
                  </div>

                  <div className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-2xl p-4 border border-green-200 flex items-center gap-3">
                    <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center">
                      <CheckCircle className="h-5 w-5 text-green-600" />
                    </div>
                    <div>
                      <p className="font-semibold text-green-800">Verified</p>
                      <p className="text-xs text-green-600">Account verified</p>
                    </div>
                  </div>

                  <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-2xl p-4 border border-blue-200 flex items-center gap-3">
                    <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                      <Zap className="h-5 w-5 text-blue-600" />
                    </div>
                    <div>
                      <p className="font-semibold text-blue-800">Fast Responder</p>
                      <p className="text-xs text-blue-600">Quick response time</p>
                    </div>
                  </div>

                  <div className="bg-gradient-to-br from-purple-50 to-violet-50 rounded-2xl p-4 border border-purple-200 flex items-center gap-3">
                    <div className="w-10 h-10 bg-purple-100 rounded-full flex items-center justify-center">
                      <Heart className="h-5 w-5 text-purple-600" />
                    </div>
                    <div>
                      <p className="font-semibold text-purple-800">Trusted</p>
                      <p className="text-xs text-purple-600">Community favorite</p>
                    </div>
                  </div>

                  <div className="bg-gradient-to-br from-orange-50 to-red-50 rounded-2xl p-4 border border-orange-200 flex items-center gap-3">
                    <div className="w-10 h-10 bg-orange-100 rounded-full flex items-center justify-center">
                      <Globe className="h-5 w-5 text-orange-600" />
                    </div>
                    <div>
                      <p className="font-semibold text-orange-800">Global Reach</p>
                      <p className="text-xs text-orange-600">Wide market presence</p>
                    </div>
                  </div>

                  <div className="bg-gradient-to-br from-teal-50 to-cyan-50 rounded-2xl p-4 border border-teal-200 flex items-center gap-3">
                    <div className="w-10 h-10 bg-teal-100 rounded-full flex items-center justify-center">
                      <Shield className="h-5 w-5 text-teal-600" />
                    </div>
                    <div>
                      <p className="font-semibold text-teal-800">Secure</p>
                      <p className="text-xs text-teal-600">Safe transactions</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Account Information */}
              <div className="bg-white rounded-3xl shadow-xl border border-gray-100 p-8">
                <h3 className="text-2xl font-bold text-gray-900 mb-6">Account Information</h3>
                <div className="grid md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      <Calendar className="inline h-4 w-4 mr-2" />
                      Member Since
                    </label>
                    <p className="text-gray-900 font-medium">{new Date(profile.joinDate).toLocaleDateString('en-US', {
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric'
                    })}</p>
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      <Award className="inline h-4 w-4 mr-2" />
                      Verification Status
                    </label>
                    <div className="flex items-center gap-2">
                      <span className={`px-3 py-1 rounded-full text-sm font-semibold bg-green-100 text-green-800 border border-green-200`}>
                        {'Verified'}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default ProfilePage;
