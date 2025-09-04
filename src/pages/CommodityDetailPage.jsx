import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, MapPin, DollarSign, Package, Users, Plus, TrendingUp, X, TrendingDown, Minus, Search, CheckCircle, Calendar, Info, AlertCircle, FileText } from 'lucide-react';
import { Formik, Form, Field, ErrorMessage } from 'formik';
import * as Yup from 'yup';
import { toast } from 'react-toastify';
import { getAllCommoditiesMaster, getCommodityMandiRates } from '../services/commodities';
import { confirmSuccess } from '../utils/confirmDialog';
import { generateNewEnquiry, generateNewFullfillment, getEnquiriesByCommodity } from '../services/enquiryOperations';
import { LocalStorage } from '../helpers/local_storage';
import { useAuth } from '../contexts/AuthContext';
import LoginModal from '../components/LoginModal';

// Mandi Rates Search Component
const MandiRatesSearch = ({ searchTerm, setSearchTerm, filteredCount, totalCount }) => (
  <div className="bg-white rounded-xl p-3 border border-gray-200 shadow-sm">
    <div className="flex items-center gap-2">
      <div className="flex-1 relative">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
        <input
          type="text"
          placeholder="Search by location or rate..."
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          className="w-full pl-9 pr-3 py-2 text-sm border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200"
        />
      </div>
      {searchTerm && (
        <button
          onClick={() => setSearchTerm('')}
          className="p-2 text-gray-400 hover:text-gray-600 transition-colors duration-200"
        >
          <X className="h-4 w-4" />
        </button>
      )}
    </div>
    {searchTerm && (
      <div className="mt-2 text-xs text-gray-500">
        Showing {filteredCount} of {totalCount} results
      </div>
    )}
  </div>
);

// Overall Stats Component
const OverallStatsCard = ({ overallStats }) => {
  if (!overallStats) return null;

  return (
    <div className="bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl p-4 border border-blue-100">
      <div className="grid grid-cols-2 gap-4">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
            <DollarSign className="h-4 w-4 text-blue-600" />
          </div>
          <div>
            <p className="text-xs text-gray-600 font-medium">Avg Rate</p>
            <p className="text-lg font-bold text-blue-600">
              {overallStats.average_rate ? `₹${overallStats.average_rate.toLocaleString()}` : 'N/A'}
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 bg-purple-100 rounded-lg flex items-center justify-center">
            {overallStats.percentage_change !== null ? (
              overallStats.percentage_change >= 0 ? (
                <TrendingUp className="h-4 w-4 text-purple-600" />
              ) : (
                <TrendingDown className="h-4 w-4 text-red-600" />
              )
            ) : (
              <Minus className="h-4 w-4 text-gray-600" />
            )}
          </div>
          <div>
            <p className="text-xs text-gray-600 font-medium">Change</p>
            <p className={`text-lg font-bold ${overallStats.percentage_change !== null && overallStats.percentage_change >= 0 ? 'text-purple-600' : overallStats.percentage_change !== null ? 'text-red-600' : 'text-gray-600'}`}>
              {overallStats.percentage_change !== null ? `${overallStats.percentage_change >= 0 ? '+' : ''}${overallStats.percentage_change}%` : 'N/A'}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

// Mandi Rate Card Component
const MandiRateCard = ({ rate, index }) => (
  <div key={index} className="bg-white rounded-lg border border-gray-200 p-4 hover:shadow-md transition-all duration-200">
    <div className="flex items-start justify-between mb-3">
      <div className="flex items-center gap-2">
        <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
          <MapPin className="h-4 w-4 text-blue-600" />
        </div>
        <div>
          <h4 className="font-semibold text-gray-900 text-sm">{rate.location}</h4>
        </div>
      </div>
      <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium ${rate.trend === 'up' ? 'bg-green-100 text-green-800' :
        rate.trend === 'down' ? 'bg-red-100 text-red-800' :
          'bg-gray-100 text-gray-800'
        }`}>
        {rate.trend === 'up' ? (
          <>
            <TrendingUp className="h-3 w-3" />
            Rising
          </>
        ) : rate.trend === 'down' ? (
          <>
            <TrendingDown className="h-3 w-3" />
            Falling
          </>
        ) : (
          <>
            <Minus className="h-3 w-3" />
            Stable
          </>
        )}
      </span>
    </div>

    <div className="space-y-2">
      <div className="flex items-center justify-between">
        <span className="text-sm text-gray-600">Rate</span>
        <span className="text-xl font-bold text-gray-900">{rate.rate}</span>
      </div>

      <div className="flex items-center justify-between">
        <span className="text-sm text-gray-600">Change</span>
        <div className="text-right">
          <span className={`font-semibold text-sm ${rate.trend === 'up' ? 'text-green-600' : rate.trend === 'down' ? 'text-red-600' : 'text-gray-600'}`}>
            {rate.change}
          </span>
          {rate.stats && rate.stats.percentage_change !== null && (
            <div className="text-xs text-gray-500">
              {rate.stats.percentage_change >= 0 ? '+' : ''}{rate.stats.percentage_change}%
            </div>
          )}
        </div>
      </div>
    </div>
  </div>
);

// Empty State Component
const MandiRatesEmptyState = ({ searchTerm, setSearchTerm }) => (
  <div className="bg-white rounded-xl border border-gray-200 p-8 text-center">
    <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-3">
      <Search className="h-6 w-6 text-gray-400" />
    </div>
    <h3 className="text-lg font-semibold text-gray-900 mb-2">No Results Found</h3>
    <p className="text-gray-600 mb-4 text-sm">
      No mandi rates found matching "{searchTerm}". Try different keywords.
    </p>
    <button
      onClick={() => setSearchTerm('')}
      className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-medium transition-colors duration-200 text-sm"
    >
      Clear Search
    </button>
  </div>
);

// Main Mandi Rates Section Component
const MandiRatesSection = ({ mandiRates, filteredMandiRates, overallStats, searchTerm, setSearchTerm }) => (
  <div className="space-y-4">
    {/* Header */}
    <div className="flex items-center justify-between">
      <div>
        <h3 className="text-xl font-bold text-gray-900">Mandi Rates</h3>
        <p className="text-gray-600 text-sm">Real-time market rates</p>
      </div>
      <div className="bg-green-100 text-green-800 px-3 py-1 rounded-full text-xs font-medium">
        Live Data
      </div>
    </div>

    {/* Search and Stats */}
    <div className="space-y-3">
      <MandiRatesSearch
        searchTerm={searchTerm}
        setSearchTerm={setSearchTerm}
        filteredCount={filteredMandiRates.length}
        totalCount={mandiRates.length}
      />
      <OverallStatsCard overallStats={overallStats} />
    </div>

    {/* Rates Cards */}
    {filteredMandiRates.length > 0 ? (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredMandiRates.map((rate, index) => (
          <MandiRateCard key={index} rate={rate} index={index} />
        ))}
      </div>
    ) : (
      <MandiRatesEmptyState searchTerm={searchTerm} setSearchTerm={setSearchTerm} />
    )}
  </div>
);

const CommodityDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuth();
  const [commodity, setCommodity] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('enquiries');
  const [showFulfillForm, setShowFulfillForm] = useState(false);
  const [showNewEnquiryForm, setShowNewEnquiryForm] = useState(false);
  const [showEnquiryDetails, setShowEnquiryDetails] = useState(false);
  const [selectedEnquiry, setSelectedEnquiry] = useState(null);
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [userLocation, setUserLocation] = useState('');

  // Scroll to top when component mounts
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  // Get user location permission
  const getUserLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const { latitude, longitude } = position.coords;
          // Reverse geocoding to get address
          fetch(`https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${latitude}&longitude=${longitude}&localityLanguage=en`)
            .then(response => response.json())
            .then(data => {
              const locationString = `${data.city || data.locality || ''}, ${data.principalSubdivision || ''}, ${data.countryName || ''}`.replace(/^,\s*|,\s*$/g, '');
              setUserLocation(locationString);
            })
            .catch(error => {
              console.log('Error getting location details:', error);
            });
        },
        (error) => {
          console.log('Error getting location:', error);
        }
      );
    }
  };

  // Get location when component mounts
  useEffect(() => {
    getUserLocation();
  }, []);

  // Helper function to get date 1 week from now
  const getDefaultRequirementDate = () => {
    const date = new Date();
    date.setDate(date.getDate() + 7); // Add 1 week
    return date.toISOString().split('T')[0];
  };

  // Helper function to get delivery date from enquiry
  const getDeliveryDateFromEnquiry = (enquiry) => {
    if (enquiry?.delivery_date) {
      return new Date(enquiry.delivery_date).toISOString().split('T')[0];
    }
    return '';
  };

  // Helper function to calculate total quantity from all enquiries
  const getTotalEnquiryQuantity = () => {
    return enquiries.reduce((total, enquiry) => {
      return total + (enquiry.quantity || 0);
    }, 0);
  };

  // Mock data - replace with actual API calls
  const [mandiRates, setMandiRates] = useState([]);
  const [overallStats, setOverallStats] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');

  // Filter mandi rates based on search term
  const filteredMandiRates = mandiRates.filter(rate => {
    if (!searchTerm) return true;

    const searchLower = searchTerm.toLowerCase();
    const locationMatch = rate.location.toLowerCase().includes(searchLower);
    const rateMatch = rate.rate.toLowerCase().includes(searchLower);

    return locationMatch || rateMatch;
  });

  const getMandiRates = async (name) => {
    try {
      const response = await getCommodityMandiRates(name);
      // Handle new JSON structure with results array and overall_stats
      if (response.data && response.data.results) {
        setMandiRates(response.data.results);
        setOverallStats(response.data.overall_stats);
      } else {
        // Fallback for old structure
        setMandiRates(response.data);
        setOverallStats(null);
      }
    } catch (error) {
      console.error('Error getting mandi rates:', error);
      toast.error('Error getting mandi rates');
    }
  };

  const [enquiries, setEnquiries] = useState([]);

  const getEnquiries = async (id) => {
    try {
      const response = await getEnquiriesByCommodity(id);
      setEnquiries(response.data);
    } catch (error) {
      console.error('Error getting enquiries:', error);
      toast.error('Error getting enquiries');
    }
  };

  // Check login status before opening forms
  const handleNewEnquiryClick = () => {
    if (!isAuthenticated) {
      setShowLoginModal(true);
      return;
    }
    setShowNewEnquiryForm(true);
  };

  const handleFulfillEnquiryClick = (enquiry) => {
    if (!isAuthenticated) {
      setShowLoginModal(true);
      return;
    }
    setSelectedEnquiry(enquiry);
    setShowFulfillForm(true);
  };

  const fulfillEnquirySchema = Yup.object().shape({
    quantity: Yup.number()
      .required('Quantity is required')
      .positive('Quantity must be positive'),
    rate: Yup.number()
      .required('Rate is required')
      .positive('Rate must be positive'),
    delivery_date: Yup.date()
      .required('Delivery date is required')
      .min(new Date(), 'Delivery date cannot be in the past'),
    note: Yup.string()
      .max(500, 'Notes cannot exceed 500 characters')
  });

  const newEnquirySchema = Yup.object().shape({
    quantity: Yup.number()
      .required('Quantity is required')
      .positive('Quantity must be positive'),
    rate: Yup.number()
      .required('Maximum rate is required')
      .positive('Rate must be positive'),
    location: Yup.string()
      .required('Location is required')
      .min(2, 'Location must be at least 2 characters'),
    delivery_date: Yup.date()
      .required('Delivery date is required')
      .min(new Date(), 'Delivery date cannot be in the past'),
    note: Yup.string()
      .max(500, 'Description cannot exceed 500 characters')
  });

  useEffect(() => {
    fetchCommodity();
    getEnquiries(id);
  }, [id]);

  // Handle ESC key to close modals
  useEffect(() => {
    const handleEscKey = (event) => {
      if (event.key === 'Escape') {
        if (showFulfillForm) {
          setShowFulfillForm(false);
          setSelectedEnquiry(null);
        } else if (showNewEnquiryForm) {
          setShowNewEnquiryForm(false);
        }
      }
    };

    if (showFulfillForm || showNewEnquiryForm) {
      document.addEventListener('keydown', handleEscKey);
      // Prevent body scroll when modal is open
      document.body.style.overflow = 'hidden';

      return () => {
        document.removeEventListener('keydown', handleEscKey);
        document.body.style.overflow = 'unset';
      };
    }
  }, [showFulfillForm, showNewEnquiryForm]);

  const fetchCommodity = async () => {
    try {
      const response = await getAllCommoditiesMaster();
      if (response.status === 200) {
        const foundCommodity = response.data.find(item => item.id.toString() === id);
        if (foundCommodity) {
          setCommodity(foundCommodity);
          getMandiRates(foundCommodity.name);
        } else {
          toast.error('Commodity not found');
          navigate('/');
        }
      } else {
        toast.error('Error fetching commodity');
        navigate('/');
      }
    } catch (error) {
      toast.error('Error fetching commodity');
      navigate('/');
    } finally {
      setLoading(false);
    }
  };

  const handleFulfillEnquiry = async (values, { setSubmitting, resetForm }) => {
    const confirmed = await confirmSuccess(
      `Are you sure you want to fulfill this enquiry with ${values.quantity} at ₹${values.rate}/kg?`,
      "Confirm Fulfillment"
    );

    if (!confirmed) {
      setSubmitting(false);
      return;
    }

    try {
      const response = await generateNewFullfillment({ enquiry: selectedEnquiry.id, ...values, user: LocalStorage.getUser()?.id ?? "" });
      if (response.status === 200) {
        toast.success('Enquiry fulfilled successfully!');
        setShowFulfillForm(false);
        setSelectedEnquiry(null);
        resetForm();
      } else {
        toast.error('Failed to fulfill enquiry');
      }
    } catch (error) {
      toast.error('Failed to fulfill enquiry');
    } finally {
      setSubmitting(false);
      toast.success('Enquiry fulfilled successfully!');
    }
  };

  const handleNewEnquiry = async (values, { setSubmitting, resetForm }) => {
    const confirmed = await confirmSuccess(
      `Are you sure you want to raise a new enquiry for ${values.quantity} of ${commodity?.name} at ₹${values.rate}/kg?`,
      "Confirm New Enquiry"
    );

    if (!confirmed) {
      setSubmitting(false);
      return;
    }

    try {
      const response = await generateNewEnquiry({ ...values, commodity: commodity.id, user: LocalStorage.getUser()?.id ?? "" });
      if (response.status === 201) {
        toast.success('Enquiry created successfully!');
        setShowNewEnquiryForm(false);
        resetForm();
        getEnquiries(commodity.id);
        toast.success('Enquiry created successfully!');
        setShowNewEnquiryForm(false);
        resetForm();
      } else {
        toast.error('Failed to create enquiry');
      }
    } catch (error) {
      toast.error('Failed to create enquiry');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-green-50">
        <div className="flex items-center justify-center min-h-screen">
          <div className="text-center">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-green-600 mb-4"></div>
            <p className="text-gray-600 text-lg">Loading commodity details...</p>
          </div>
        </div>
      </div>
    );
  }

  if (!commodity) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-gray-50 to-green-50">
        <div className="flex items-center justify-center min-h-screen">
          <div className="text-center">
            <p className="text-gray-600 text-lg mb-4">Commodity not found</p>
            <button
              onClick={() => navigate('/')}
              className="bg-green-600 hover:bg-green-700 text-white px-6 py-3 rounded-xl font-medium transition-colors duration-200"
            >
              Back to Home
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-green-50">
      {/* Header */}
      <div className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 py-4 sm:px-6 lg:px-8">
          <button
            onClick={() => navigate('/')}
            className="flex items-center gap-2 text-gray-600 hover:text-green-600 transition-colors duration-200"
          >
            <ArrowLeft className="h-5 w-5" />
            Back to Products
          </button>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-4 sm:py-8 sm:px-6 lg:px-8">
        {/* Commodity Header */}
        <div className="bg-gradient-to-br from-white to-gray-50 rounded-2xl sm:rounded-3xl shadow-lg sm:shadow-xl border border-gray-100 p-4 sm:p-6 lg:p-8 mb-6 sm:mb-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-8 items-center">
            {/* Image */}
            <div className="relative group order-1 lg:order-1">
              <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent rounded-xl sm:rounded-2xl opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
              <img
                src={commodity.image}
                alt={commodity.name}
                className="w-full h-48 sm:h-64 lg:h-80 object-cover rounded-xl sm:rounded-2xl shadow-lg group-hover:shadow-xl transition-all duration-300"
              />
              <div className="absolute top-3 left-3 sm:top-4 sm:left-4">
                <span className="bg-gradient-to-r from-green-600 to-green-700 text-white text-xs sm:text-sm font-semibold px-3 py-1.5 sm:px-4 sm:py-2 rounded-full shadow-lg">
                  {commodity.type}
                </span>
              </div>
              <div className="absolute bottom-3 right-3 sm:bottom-4 sm:right-4">
                <div className="bg-white/90 backdrop-blur-sm rounded-full p-1.5 sm:p-2 shadow-lg">
                  <Package className="h-4 w-4 sm:h-5 sm:w-5 text-green-600" />
                </div>
              </div>
            </div>

            {/* Details */}
            <div className="space-y-4 sm:space-y-6 order-2 lg:order-2">
              <div>
                <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-gray-900 mb-2 sm:mb-3 leading-tight">{commodity.name}</h1>
                <p className="text-gray-600 text-sm sm:text-base lg:text-lg leading-relaxed">
                  {commodity.description || 'High-quality agricultural product sourced directly from trusted farmers.'}
                </p>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 sm:gap-4">
                <div className="bg-white rounded-xl sm:rounded-2xl p-3 sm:p-4 shadow-sm border border-gray-100">
                  <div className="flex items-center gap-2 sm:gap-3">
                    <div className="w-8 h-8 sm:w-10 sm:h-10 bg-green-100 rounded-lg sm:rounded-xl flex items-center justify-center">
                      <Package className="h-4 w-4 sm:h-5 sm:w-5 text-green-600" />
                    </div>
                    <div>
                      <p className="text-xs sm:text-sm text-gray-500 font-medium">Total Demand</p>
                      <p className="text-base sm:text-lg font-bold text-gray-900">{getTotalEnquiryQuantity().toLocaleString()} kg</p>
                    </div>
                  </div>
                </div>
                <div className="bg-white rounded-xl sm:rounded-2xl p-3 sm:p-4 shadow-sm border border-gray-100">
                  <div className="flex items-center gap-2 sm:gap-3">
                    <div className="w-8 h-8 sm:w-10 sm:h-10 bg-blue-100 rounded-lg sm:rounded-xl flex items-center justify-center">
                      <DollarSign className="h-4 w-4 sm:h-5 sm:w-5 text-blue-600" />
                    </div>
                    <div>
                      <p className="text-xs sm:text-sm text-gray-500 font-medium">Base Rate</p>
                      <p className="text-base sm:text-lg font-bold text-gray-900">
                        {mandiRates && mandiRates.length > 0
                          ? `₹${Math.min(...mandiRates.map(rate => parseFloat(rate.rate.replace(/[₹,]/g, '')))).toLocaleString()}/kg`
                          : 'N/A'
                        }
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-3 sm:gap-4">
                <button
                  onClick={handleNewEnquiryClick}
                  className="bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 text-white px-6 sm:px-8 py-3 sm:py-4 rounded-xl sm:rounded-2xl font-semibold transition-all duration-200 flex items-center justify-center gap-2 sm:gap-3 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 text-sm sm:text-base"
                >
                  <Plus className="h-4 w-4 sm:h-5 sm:w-5" />
                  Raise New Enquiry
                </button>
                <button
                  onClick={() => setActiveTab('enquiries')}
                  className="border-2 border-gray-200 hover:border-green-300 text-gray-700 hover:text-green-700 px-6 sm:px-8 py-3 sm:py-4 rounded-xl sm:rounded-2xl font-semibold transition-all duration-200 flex items-center justify-center gap-2 sm:gap-3 hover:bg-green-50 text-sm sm:text-base"
                >
                  <Users className="h-4 w-4 sm:h-5 sm:w-5" />
                  View Sellers
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="bg-white rounded-2xl sm:rounded-3xl shadow-lg sm:shadow-xl border border-gray-100 mb-6 sm:mb-8 overflow-hidden">
          <div className="bg-gradient-to-r from-gray-50 to-white border-b border-gray-200">
            <nav className="flex flex-wrap sm:flex-nowrap space-x-1 px-3 sm:px-6 py-2">
              {[
                { id: 'overview', label: 'Overview', icon: Package, activeBg: 'bg-blue-600', inactiveIcon: 'text-blue-600' },
                { id: 'rates', label: 'Mandi Rates', icon: DollarSign, activeBg: 'bg-green-600', inactiveIcon: 'text-green-600' },
                { id: 'enquiries', label: 'Buy Enquiries', icon: Package, activeBg: 'bg-purple-600', inactiveIcon: 'text-purple-600' },
                { id: 'sell-enquiries', label: 'Sell Enquiries', icon: CheckCircle, activeBg: 'bg-green-600', inactiveIcon: 'text-green-600' },
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`py-2 sm:py-3 px-3 sm:px-6 rounded-xl sm:rounded-2xl font-semibold text-xs sm:text-sm flex items-center gap-2 sm:gap-3 transition-all duration-200 flex-1 sm:flex-none ${activeTab === tab.id
                    ? `${tab.activeBg} text-white shadow-lg transform scale-105`
                    : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
                    }`}
                >
                  <tab.icon className={`h-4 w-4 sm:h-5 sm:w-5 ${activeTab === tab.id ? 'text-white' : tab.inactiveIcon}`} />
                  <span className="hidden sm:inline">{tab.label}</span>
                  <span className="sm:hidden">{tab.label.split(' ')[0]}</span>
                </button>
              ))}
            </nav>
          </div>

          <div className="p-4 sm:p-6 lg:p-8">
            {/* Overview Tab */}
            {activeTab === 'overview' && (
              <div className="space-y-6 sm:space-y-8">
                {/* Stats Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
                  <div className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-2xl sm:rounded-3xl p-4 sm:p-6 border border-green-100 hover:shadow-lg transition-all duration-200">
                    <div className="flex items-center justify-between mb-3 sm:mb-4">
                      <div className="w-10 h-10 sm:w-12 sm:h-12 bg-green-100 rounded-xl sm:rounded-2xl flex items-center justify-center">
                        <DollarSign className="h-5 w-5 sm:h-6 sm:w-6 text-green-600" />
                      </div>
                      <div className="text-right">
                        <p className="text-2xl sm:text-3xl font-bold text-green-600">
                          {overallStats && overallStats.average_rate ? `₹${overallStats.average_rate.toLocaleString()}` : 'N/A'}
                        </p>
                        <p className="text-xs sm:text-sm text-green-700 font-medium">Average Market</p>
                      </div>
                    </div>
                    <p className="text-xs sm:text-sm text-gray-600">Average market price per kg</p>
                  </div>

                  <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-2xl sm:rounded-3xl p-4 sm:p-6 border border-blue-100 hover:shadow-lg transition-all duration-200">
                    <div className="flex items-center justify-between mb-3 sm:mb-4">
                      <div className="w-10 h-10 sm:w-12 sm:h-12 bg-blue-100 rounded-xl sm:rounded-2xl flex items-center justify-center">
                        <Users className="h-5 w-5 sm:h-6 sm:w-6 text-blue-600" />
                      </div>
                      <div className="text-right">
                        <p className="text-2xl sm:text-3xl font-bold text-blue-600">{enquiries.length}</p>
                        <p className="text-xs sm:text-sm text-blue-700 font-medium">Active Enquiries</p>
                      </div>
                    </div>
                    <p className="text-xs sm:text-sm text-gray-600">Open for bidding</p>
                  </div>

                  <div className="bg-gradient-to-br from-purple-50 to-violet-50 rounded-2xl sm:rounded-3xl p-4 sm:p-6 border border-purple-100 hover:shadow-lg transition-all duration-200 sm:col-span-2 lg:col-span-1">
                    <div className="flex items-center justify-between mb-3 sm:mb-4">
                      <div className="w-10 h-10 sm:w-12 sm:h-12 bg-purple-100 rounded-xl sm:rounded-2xl flex items-center justify-center">
                        <TrendingUp className="h-5 w-5 sm:h-6 sm:w-6 text-purple-600" />
                      </div>
                      <div className="text-right">
                        <div className="flex items-center gap-2">
                          {overallStats && overallStats.percentage_change !== null ? (
                            overallStats.percentage_change >= 0 ? (
                              <TrendingUp className="h-5 w-5 sm:h-6 sm:w-6 text-purple-600" />
                            ) : (
                              <TrendingDown className="h-5 w-5 sm:h-6 sm:w-6 text-red-600" />
                            )
                          ) : (
                            <Minus className="h-5 w-5 sm:h-6 sm:w-6 text-gray-600" />
                          )}
                          <p className={`text-2xl sm:text-3xl font-bold ${overallStats && overallStats.percentage_change !== null && overallStats.percentage_change >= 0 ? 'text-purple-600' : overallStats && overallStats.percentage_change !== null ? 'text-red-600' : 'text-gray-600'}`}>
                            {overallStats && overallStats.percentage_change !== null ? `${overallStats.percentage_change >= 0 ? '+' : ''}${overallStats.percentage_change}%` : 'N/A'}
                          </p>
                        </div>
                        <p className="text-xs sm:text-sm text-purple-700 font-medium">Market Trend</p>
                      </div>
                    </div>
                    <p className="text-xs sm:text-sm text-gray-600">Overall market change</p>
                  </div>
                </div>
              </div>
            )}

            {/* Mandi Rates Tab */}
            {activeTab === 'rates' && (
              <MandiRatesSection
                mandiRates={mandiRates}
                filteredMandiRates={filteredMandiRates}
                overallStats={overallStats}
                searchTerm={searchTerm}
                setSearchTerm={setSearchTerm}
              />
            )}

            {/* Enquiries Tab */}
            {(activeTab === 'enquiries' || activeTab === 'sell-enquiries') && (
              <div className="space-y-6">
                <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                  <div>
                    <h3 className="text-2xl font-bold text-gray-900 mb-2">Active Enquiries</h3>
                    <p className="text-gray-600">Current purchase requests from buyers</p>
                  </div>
                  <button
                    onClick={handleNewEnquiryClick}
                    className="bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 text-white px-6 py-3 rounded-2xl font-semibold transition-all duration-200 flex items-center gap-3 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
                  >
                    <Plus className="h-5 w-5" />
                    New Enquiry
                  </button>
                </div>

                <div className="grid gap-6">
                  {(enquiries || [])
                    .filter((enquiry) => {
                      const currentUserId = LocalStorage.getUser()?.id;
                      if (activeTab === 'enquiries') {
                        return enquiry.user?.id !== currentUserId;
                      }
                      if (activeTab === 'sell-enquiries') {
                        return enquiry.user?.id === currentUserId;
                      }
                      return true;
                    })
                    .map((enquiry) => (
                      <div key={enquiry.id} className={`bg-gradient-to-br from-white to-gray-50 rounded-2xl sm:rounded-3xl p-4 sm:p-6 border border-gray-200 hover:shadow-lg transition-all duration-200`}>
                        <div className="flex justify-between items-start mb-4 sm:mb-6">
                          <div className="flex items-center gap-3 sm:gap-4">
                            <div className="w-10 h-10 sm:w-12 sm:h-12 bg-blue-100 rounded-xl sm:rounded-2xl flex items-center justify-center">
                              {
                                enquiry.user.image ? (
                                  <img src={enquiry.user.image} alt="User" className="h-5 w-5 sm:h-6 sm:w-6 rounded-full" />
                                ) : (
                                  <Users className="h-5 w-5 sm:h-6 sm:w-6 text-blue-600" />
                                )
                              }
                            </div>
                            <div>
                              <h4 className="text-lg sm:text-xl font-bold text-gray-900">{enquiry.user.first_name + " " + enquiry.user.last_name || "No User Name"}</h4>
                              <p className="text-gray-600 text-xs sm:text-sm">
                                Posted on {new Date(enquiry.created_at).toLocaleDateString('en-IN', {
                                  year: 'numeric',
                                  month: 'short',
                                  day: 'numeric',
                                  hour: '2-digit',
                                  minute: '2-digit'
                                })}
                              </p>
                            </div>
                          </div>
                          <span className={`text-xs sm:text-sm font-semibold px-3 py-1.5 sm:px-4 sm:py-2 rounded-full border ${enquiry.is_active
                            ? 'bg-gradient-to-r from-green-100 to-emerald-100 text-green-800 border-green-200'
                            : 'bg-gradient-to-r from-gray-100 to-gray-200 text-gray-800 border-gray-300'
                            }`}>
                            {enquiry.is_active ? 'Active' : 'Inactive'}
                          </span>
                        </div>

                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mb-4 sm:mb-6">
                          <div className="bg-white rounded-xl sm:rounded-2xl p-3 sm:p-4 border border-gray-100">
                            <div className="flex items-center gap-2 sm:gap-3">
                              <div className="w-8 h-8 bg-orange-100 rounded-lg flex items-center justify-center">
                                <Package className="h-4 w-4 text-orange-600" />
                              </div>
                              <div>
                                <p className="text-xs sm:text-sm text-gray-500 font-medium">Quantity</p>
                                <p className="text-base sm:text-lg font-bold text-gray-900">{enquiry.quantity?.toLocaleString()} kg</p>
                              </div>
                            </div>
                          </div>
                          <div className="bg-white rounded-xl sm:rounded-2xl p-3 sm:p-4 border border-gray-100">
                            <div className="flex items-center gap-2 sm:gap-3">
                              <div className="w-8 h-8 bg-green-100 rounded-lg flex items-center justify-center">
                                <DollarSign className="h-4 w-4 text-green-600" />
                              </div>
                              <div>
                                <p className="text-xs sm:text-sm text-gray-500 font-medium">Rate</p>
                                <p className="text-base sm:text-lg font-bold text-gray-900">₹{enquiry.rate?.toLocaleString()}/kg</p>
                              </div>
                            </div>
                          </div>
                          <div className="bg-white rounded-xl sm:rounded-2xl p-3 sm:p-4 border border-gray-100">
                            <div className="flex items-center gap-2 sm:gap-3">
                              <div className="w-8 h-8 bg-purple-100 rounded-lg flex items-center justify-center">
                                <MapPin className="h-4 w-4 text-purple-600" />
                              </div>
                              <div>
                                <p className="text-xs sm:text-sm text-gray-500 font-medium">Location</p>
                                <p className="text-base sm:text-lg font-bold text-gray-900">{enquiry.location}</p>
                              </div>
                            </div>
                          </div>
                          <div className="bg-white rounded-xl sm:rounded-2xl p-3 sm:p-4 border border-gray-100">
                            <div className="flex items-center gap-2 sm:gap-3">
                              <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
                                <Calendar className="h-4 w-4 text-blue-600" />
                              </div>
                              <div>
                                <p className="text-xs sm:text-sm text-gray-500 font-medium">Delivery Date</p>
                                <p className="text-base sm:text-lg font-bold text-gray-900">
                                  {new Date(enquiry.delivery_date).toLocaleDateString('en-IN', {
                                    month: 'short',
                                    day: 'numeric',
                                    year: 'numeric'
                                  })}
                                </p>
                              </div>
                            </div>
                          </div>
                        </div>

                        {enquiry.note && (
                          <div className="bg-gray-50 rounded-xl sm:rounded-2xl p-3 sm:p-4 mb-4 sm:mb-6">
                            <p className="text-xs sm:text-sm text-gray-600">
                              <span className="font-medium">Note:</span> {enquiry.note}
                            </p>
                          </div>
                        )}

                        <div className="flex flex-col sm:flex-row gap-3">
                          {
                            (enquiry.is_active && LocalStorage.getUser()?.id !== enquiry.user.id) && (
                              <button
                                onClick={() => handleFulfillEnquiryClick(enquiry)}
                                className="bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white px-4 sm:px-6 py-2.5 sm:py-3 rounded-xl sm:rounded-2xl font-semibold transition-all duration-200 flex items-center justify-center gap-2 sm:gap-3 shadow-lg hover:shadow-xl transform hover:-translate-y-0.5 text-sm sm:text-base"
                              >
                                <CheckCircle className="h-4 w-4 sm:h-5 sm:w-5" />
                                Fulfill Enquiry
                              </button>
                            )
                          }
                          <button
                            onClick={() => {
                              setSelectedEnquiry(enquiry);
                              setShowEnquiryDetails(true);
                            }}
                            className="border-2 border-gray-200 hover:border-blue-300 text-gray-700 hover:text-blue-700 px-4 sm:px-6 py-2.5 sm:py-3 rounded-xl sm:rounded-2xl font-semibold transition-all duration-200 flex items-center justify-center gap-2 sm:gap-3 hover:bg-blue-50 text-sm sm:text-base"
                          >
                            <Users className="h-4 w-4 sm:h-5 sm:w-5" />
                            View Details
                          </button>
                        </div>
                      </div>
                    ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Fulfill Enquiry Modal */}
      {showFulfillForm && selectedEnquiry && (
        <div
          className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-in fade-in duration-200"
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              setShowFulfillForm(false);
              setSelectedEnquiry(null);
            }
          }}
        >
          <div className="bg-white rounded-3xl shadow-2xl p-8 max-w-lg w-full max-h-[90vh] overflow-y-auto relative animate-in zoom-in-95 duration-200 border border-gray-100">
            <button
              onClick={() => {
                setShowFulfillForm(false);
                setSelectedEnquiry(null);
              }}
              className="absolute top-4 right-4 p-2 hover:bg-gray-100 rounded-full transition-all duration-200 group"
            >
              <X className="h-5 w-5 text-gray-500 group-hover:text-gray-700" />
            </button>

            <div className="mb-8">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 bg-blue-100 rounded-xl flex items-center justify-center">
                  <CheckCircle className="h-5 w-5 text-blue-600" />
                </div>
                <h3 className="text-2xl font-bold text-gray-900">Fulfill Enquiry</h3>
              </div>
              <div className="bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 rounded-2xl p-5">
                <div className="flex items-start gap-3">
                  <Info className="h-5 w-5 text-blue-600 mt-0.5 flex-shrink-0" />
                  <div>
                    <p className="text-blue-800 font-semibold mb-2">Enquiry Details</p>
                    <p className="text-blue-700 text-sm leading-relaxed">
                      <strong>{selectedEnquiry.buyer}</strong> is looking for <strong>{selectedEnquiry.quantity} </strong>
                      at maximum rate of <strong>{selectedEnquiry.rate}</strong> in <strong>{selectedEnquiry.location}</strong>
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <Formik
              enableReinitialize={true}
              initialValues={{
                quantity: selectedEnquiry?.quantity || '',
                rate: selectedEnquiry?.rate || '',
                delivery_date: getDeliveryDateFromEnquiry(selectedEnquiry),
                note: ''
              }}
              validationSchema={fulfillEnquirySchema}
              onSubmit={handleFulfillEnquiry}
            >
              {({ isSubmitting, values }) => (
                <Form className="space-y-6">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      <Package className="inline h-4 w-4 mr-2" />
                      Quantity Available (kg)
                    </label>
                    <Field
                      type="number"
                      name="quantity"
                      className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 hover:border-gray-400"
                      placeholder="Enter quantity you can provide"
                    />
                    <ErrorMessage name="quantity" component="div" className="text-red-500 text-sm mt-1 flex items-center gap-1">
                      <AlertCircle className="h-4 w-4" />
                    </ErrorMessage>
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      <DollarSign className="inline h-4 w-4 mr-2" />
                      Your Rate (₹/kg)
                    </label>
                    <Field
                      type="number"
                      name="rate"
                      className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 hover:border-gray-400"
                      placeholder="Enter your rate per kg"
                    />
                    <ErrorMessage name="rate" component="div" className="text-red-500 text-sm mt-1 flex items-center gap-1">
                      <AlertCircle className="h-4 w-4" />
                    </ErrorMessage>
                    {values.rate && selectedEnquiry.maxRate && (
                      <div className={`text-sm mt-2 p-2 rounded-lg flex items-center gap-2 ${parseFloat(values.rate) <= parseFloat(selectedEnquiry.maxRate.replace(/[₹,]/g, ''))
                        ? 'bg-green-50 text-green-700 border border-green-200'
                        : 'bg-red-50 text-red-700 border border-red-200'
                        }`}>
                        {parseFloat(values.rate) <= parseFloat(selectedEnquiry.maxRate.replace(/[₹,]/g, ''))
                          ? (
                            <>
                              <CheckCircle className="h-4 w-4" />
                              Within buyer's budget
                            </>
                          ) : (
                            <>
                              <AlertCircle className="h-4 w-4" />
                              Above buyer's maximum rate
                            </>
                          )
                        }
                      </div>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      <Calendar className="inline h-4 w-4 mr-2" />
                      Delivery Date
                    </label>
                    <Field
                      type="date"
                      name="delivery_date"
                      className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 hover:border-gray-400"
                    />
                    <ErrorMessage name="delivery_date" component="div" className="text-red-500 text-sm mt-1 flex items-center gap-1">
                      <AlertCircle className="h-4 w-4" />
                    </ErrorMessage>
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      <FileText className="inline h-4 w-4 mr-2" />
                      Additional Notes
                    </label>
                    <Field
                      as="textarea"
                      name="note"
                      rows="4"
                      className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all duration-200 resize-none hover:border-gray-400"
                      placeholder="Any additional information, quality details, or special requirements..."
                    />
                    <ErrorMessage name="note" component="div" className="text-red-500 text-sm mt-1 flex items-center gap-1">
                      <AlertCircle className="h-4 w-4" />
                    </ErrorMessage>
                    <p className="text-gray-500 text-xs mt-1">Optional: Help the buyer understand your offer better</p>
                  </div>

                  <div className="flex gap-3 pt-6 border-t border-gray-200">
                    <button
                      type="button"
                      onClick={() => {
                        setShowFulfillForm(false);
                        setSelectedEnquiry(null);
                      }}
                      className="flex-1 px-6 py-3 border border-gray-300 text-gray-700 rounded-xl font-semibold hover:bg-gray-50 transition-all duration-200 flex items-center justify-center gap-2"
                    >
                      <X className="h-4 w-4" />
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="flex-1 bg-green-600 hover:bg-green-700 text-white px-6 py-3 rounded-xl font-semibold transition-all duration-200 disabled:opacity-50 flex items-center justify-center gap-2 shadow-lg hover:shadow-xl"
                    >
                      {isSubmitting ? (
                        <>
                          <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                          Submitting...
                        </>
                      ) : (
                        <>
                          <CheckCircle className="h-4 w-4" />
                          Submit Offer
                        </>
                      )}
                    </button>
                  </div>
                </Form>
              )}
            </Formik>
          </div>
        </div>
      )}

      {/* New Enquiry Modal */}
      {showNewEnquiryForm && (
        <div
          className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-in fade-in duration-200"
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              setShowNewEnquiryForm(false);
            }
          }}
        >
          <div className="bg-white rounded-3xl shadow-2xl p-8 max-w-lg w-full max-h-[90vh] overflow-y-auto relative animate-in zoom-in-95 duration-200 border border-gray-100">
            <button
              onClick={() => setShowNewEnquiryForm(false)}
              className="absolute top-4 right-4 p-2 hover:bg-gray-100 rounded-full transition-all duration-200 group"
            >
              <X className="h-5 w-5 text-gray-500 group-hover:text-gray-700" />
            </button>

            <div className="mb-8">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 bg-green-100 rounded-xl flex items-center justify-center">
                  <Plus className="h-5 w-5 text-green-600" />
                </div>
                <h3 className="text-2xl font-bold text-gray-900">Raise New Enquiry</h3>
              </div>
              <div className="bg-gradient-to-r from-green-50 to-emerald-50 border border-green-200 rounded-2xl p-5">
                <div className="flex items-start gap-3">
                  <Info className="h-5 w-5 text-green-600 mt-0.5 flex-shrink-0" />
                  <div>
                    <p className="text-green-800 font-semibold mb-2">Create Your Enquiry</p>
                    <p className="text-green-700 text-sm leading-relaxed">
                      Fill in the details below to create a new enquiry for <strong>{commodity.name}</strong>.
                      Sellers will be able to respond with their offers.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <Formik
              enableReinitialize={true}
              initialValues={{
                quantity: '',
                rate: overallStats?.average_rate || '',
                location: userLocation,
                delivery_date: getDefaultRequirementDate(),
                note: ''
              }}
              validationSchema={newEnquirySchema}
              onSubmit={handleNewEnquiry}
            >
              {({ isSubmitting, values }) => (
                <Form className="space-y-6">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      <Package className="inline h-4 w-4 mr-2" />
                      Quantity Required (kg)
                    </label>
                    <Field
                      type="number"
                      name="quantity"
                      className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-all duration-200 hover:border-gray-400"
                      placeholder="Enter quantity you need"
                    />
                    <ErrorMessage name="quantity" component="div" className="text-red-500 text-sm mt-1 flex items-center gap-1">
                      <AlertCircle className="h-4 w-4" />
                    </ErrorMessage>
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      <DollarSign className="inline h-4 w-4 mr-2" />
                      Maximum Rate (₹/kg)
                    </label>
                    <Field
                      type="number"
                      name="rate"
                      className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-all duration-200 hover:border-gray-400"
                      placeholder="Enter maximum rate you can pay"
                    />
                    <ErrorMessage name="rate" component="div" className="text-red-500 text-sm mt-1 flex items-center gap-1">
                      <AlertCircle className="h-4 w-4" />
                    </ErrorMessage>
                    {values.rate && overallStats && (
                      <div className="text-sm mt-2 p-2 rounded-lg bg-blue-50 text-blue-700 border border-blue-200 flex items-center gap-2">
                        <Info className="h-4 w-4" />
                        Current market rate: {overallStats && overallStats.average_rate ? `₹${overallStats.average_rate.toLocaleString()}` : 'N/A'}/kg (average)
                      </div>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      <MapPin className="inline h-4 w-4 mr-2" />
                      Delivery Location
                    </label>
                    <Field
                      type="text"
                      name="location"
                      className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-all duration-200 hover:border-gray-400"
                      placeholder="Enter your location for delivery"
                    />
                    <ErrorMessage name="location" component="div" className="text-red-500 text-sm mt-1 flex items-center gap-1">
                      <AlertCircle className="h-4 w-4" />
                    </ErrorMessage>
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      <Calendar className="inline h-4 w-4 mr-2" />
                      Required Delivery Date
                    </label>
                    <Field
                      type="date"
                      name="delivery_date"
                      className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-all duration-200 hover:border-gray-400"
                    />
                    <ErrorMessage name="delivery_date" component="div" className="text-red-500 text-sm mt-1 flex items-center gap-1">
                      <AlertCircle className="h-4 w-4" />
                    </ErrorMessage>
                  </div>

                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      <FileText className="inline h-4 w-4 mr-2" />
                      Additional Requirements
                    </label>
                    <Field
                      as="textarea"
                      name="note"
                      rows="4"
                      className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500 transition-all duration-200 resize-none hover:border-gray-400"
                      placeholder="Quality specifications, packaging requirements, or any special conditions..."
                    />
                    <ErrorMessage name="description" component="div" className="text-red-500 text-sm mt-1 flex items-center gap-1">
                      <AlertCircle className="h-4 w-4" />
                    </ErrorMessage>
                    <p className="text-gray-500 text-xs mt-1">Optional: Help sellers understand your specific needs</p>
                  </div>

                  <div className="flex gap-3 pt-6 border-t border-gray-200">
                    <button
                      type="button"
                      onClick={() => setShowNewEnquiryForm(false)}
                      className="flex-1 px-6 py-3 border border-gray-300 text-gray-700 rounded-xl font-semibold hover:bg-gray-50 transition-all duration-200 flex items-center justify-center gap-2"
                    >
                      <X className="h-4 w-4" />
                      Cancel
                    </button>
                    <button
                      type="submit"
                      disabled={isSubmitting}
                      className="flex-1 bg-green-600 hover:bg-green-700 text-white px-6 py-3 rounded-xl font-semibold transition-all duration-200 disabled:opacity-50 flex items-center justify-center gap-2 shadow-lg hover:shadow-xl"
                    >
                      {isSubmitting ? (
                        <>
                          <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                          Creating...
                        </>
                      ) : (
                        <>
                          <Plus className="h-4 w-4" />
                          Create Enquiry
                        </>
                      )}
                    </button>
                  </div>
                </Form>
              )}
            </Formik>
          </div>
        </div>
      )}

      {/* Enquiry Details Modal */}
      {showEnquiryDetails && selectedEnquiry && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto shadow-2xl">
            <div className="sticky top-0 bg-white border-b border-gray-200 px-6 py-4 rounded-t-2xl">
              <div className="flex items-center justify-between">
                <h2 className="text-2xl font-bold text-gray-900">Enquiry Details</h2>
                <button
                  onClick={() => {
                    setShowEnquiryDetails(false);
                    setSelectedEnquiry(null);
                  }}
                  className="p-2 hover:bg-gray-100 rounded-lg transition-colors duration-200"
                >
                  <X className="h-6 w-6 text-gray-500" />
                </button>
              </div>
            </div>

            <div className="p-6 space-y-6">
              {/* Enquiry Header */}
              <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-xl p-6 border border-blue-100">
                <div className="flex items-center gap-4 mb-4">
                  <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
                    <FileText className="h-6 w-6 text-blue-600" />
                  </div>
                  <div>
                    <h3 className="text-xl font-bold text-gray-900">Enquiry #{selectedEnquiry.id.slice(-8)}</h3>
                    <p className="text-gray-600">
                      Created on {new Date(selectedEnquiry.created_at).toLocaleDateString('en-IN', {
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric',
                        hour: '2-digit',
                        minute: '2-digit'
                      })}
                    </p>
                  </div>
                </div>
                <div className="flex justify-end">
                  <span className={`px-4 py-2 rounded-full text-sm font-semibold ${selectedEnquiry.is_active
                    ? 'bg-green-100 text-green-800 border border-green-200'
                    : 'bg-gray-100 text-gray-800 border border-gray-200'
                    }`}>
                    {selectedEnquiry.is_active ? 'Active' : 'Inactive'}
                  </span>
                </div>
              </div>

              {/* Enquiry Details Grid */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="bg-white rounded-xl p-6 border border-gray-200 shadow-sm">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-10 h-10 bg-orange-100 rounded-xl flex items-center justify-center">
                      <Package className="h-5 w-5 text-orange-600" />
                    </div>
                    <h4 className="text-lg font-semibold text-gray-900">Quantity Details</h4>
                  </div>
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span className="text-gray-600">Requested Quantity:</span>
                      <span className="font-semibold text-gray-900">{selectedEnquiry.quantity?.toLocaleString()} kg</span>
                    </div>
                  </div>
                </div>

                <div className="bg-white rounded-xl p-6 border border-gray-200 shadow-sm">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-10 h-10 bg-green-100 rounded-xl flex items-center justify-center">
                      <DollarSign className="h-5 w-5 text-green-600" />
                    </div>
                    <h4 className="text-lg font-semibold text-gray-900">Rate Details</h4>
                  </div>
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span className="text-gray-600">Offered Rate:</span>
                      <span className="font-semibold text-gray-900">₹{selectedEnquiry.rate?.toLocaleString()}/kg</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Total Value:</span>
                      <span className="font-semibold text-gray-900">₹{((selectedEnquiry.quantity || 0) * (selectedEnquiry.rate || 0)).toLocaleString()}</span>
                    </div>
                  </div>
                </div>

                <div className="bg-white rounded-xl p-6 border border-gray-200 shadow-sm">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-10 h-10 bg-purple-100 rounded-xl flex items-center justify-center">
                      <MapPin className="h-5 w-5 text-purple-600" />
                    </div>
                    <h4 className="text-lg font-semibold text-gray-900">Location Details</h4>
                  </div>
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span className="text-gray-600">Delivery Location:</span>
                      <span className="font-semibold text-gray-900">{selectedEnquiry.location}</span>
                    </div>
                  </div>
                </div>

                <div className="bg-white rounded-xl p-6 border border-gray-200 shadow-sm">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-10 h-10 bg-blue-100 rounded-xl flex items-center justify-center">
                      <Calendar className="h-5 w-5 text-blue-600" />
                    </div>
                    <h4 className="text-lg font-semibold text-gray-900">Delivery Details</h4>
                  </div>
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span className="text-gray-600">Delivery Date:</span>
                      <span className="font-semibold text-gray-900">
                        {new Date(selectedEnquiry.delivery_date).toLocaleDateString('en-IN', {
                          year: 'numeric',
                          month: 'long',
                          day: 'numeric'
                        })}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-gray-600">Days from now:</span>
                      <span className="font-semibold text-gray-900">
                        {Math.ceil((new Date(selectedEnquiry.delivery_date) - new Date()) / (1000 * 60 * 60 * 24))} days
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Notes Section */}
              {selectedEnquiry.note && (
                <div className="bg-gray-50 rounded-xl p-6 border border-gray-200">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="w-8 h-8 bg-gray-100 rounded-lg flex items-center justify-center">
                      <Info className="h-4 w-4 text-gray-600" />
                    </div>
                    <h4 className="text-lg font-semibold text-gray-900">Additional Notes</h4>
                  </div>
                  <p className="text-gray-700 leading-relaxed">{selectedEnquiry.note}</p>
                </div>
              )}

              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row gap-3 pt-4 border-t border-gray-200">
                <button
                  onClick={() => {
                    setShowEnquiryDetails(false);
                    setSelectedEnquiry(null);
                  }}
                  className="flex-1 px-6 py-3 border border-gray-300 text-gray-700 rounded-xl font-semibold hover:bg-gray-50 transition-all duration-200 flex items-center justify-center gap-2"
                >
                  <X className="h-4 w-4" />
                  Close
                </button>
                {(selectedEnquiry.is_active && LocalStorage.getUser()?.id !== selectedEnquiry.user.id) && (
                  <button
                    onClick={() => {
                      setShowEnquiryDetails(false);
                      handleFulfillEnquiryClick(selectedEnquiry);
                    }}
                    className="flex-1 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 text-white px-6 py-3 rounded-xl font-semibold transition-all duration-200 flex items-center justify-center gap-2 shadow-lg hover:shadow-xl"
                  >
                    <CheckCircle className="h-4 w-4" />
                    Fulfill This Enquiry
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Login Modal */}
      <LoginModal
        isOpen={showLoginModal}
        onClose={() => setShowLoginModal(false)}
      />
    </div>
  );
};

export default CommodityDetailPage;
