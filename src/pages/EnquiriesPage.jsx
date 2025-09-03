import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Plus, Package, DollarSign, MapPin, Calendar, Users, CheckCircle, Clock, Eye, TrendingUp, TrendingDown, Star, X, ToggleLeft, ToggleRight, Info } from 'lucide-react';
import { confirmDialog, confirmSuccess, confirmDanger } from '../utils/confirmDialog';
import { useAuth } from '../contexts/AuthContext';
import { toast } from 'react-toastify';
import { getUserEnquiries } from '../services/enquiryResponses';
import { getUserResponses } from '../services/enquiryResponses';
import { patchEnquiry, patchFullfillment } from '../services/enquiryOperations';

const EnquiriesPage = () => {
  const navigate = useNavigate();
  const { isAuthenticated, loading } = useAuth();
  const [activeTab, setActiveTab] = useState('my-enquiries');
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  const [selectedEnquiry, setSelectedEnquiry] = useState(null);

  const [myEnquiries, setMyEnquiries] = useState([]);
  const [myFulfillments, setMyFulfillments] = useState([]);

  const getMyEnquiries = async () => {
    try {
      const response = await getUserEnquiries();
      setMyEnquiries(response.data);
    } catch (error) {
      console.error('Error getting my enquiries:', error);
      toast.error('Error getting my enquiries');
    }
  };

  const getMyFulfillments = async () => {
    try {
      const response = await getUserResponses();
      setMyFulfillments(response.data);
    } catch (error) {
      console.error('Error getting my fulfillments:', error);
      toast.error('Error getting my fulfillments');
    }
  };

  // Check authentication and redirect if not logged in
  useEffect(() => {
    if (!loading && !isAuthenticated) {
      toast.warning('Please login to access your enquiries');
      navigate('/');
      return;
    }
    if (!loading && isAuthenticated) {
      window.scrollTo(0, 0);
      getMyEnquiries();
      getMyFulfillments();
    }
  }, [isAuthenticated, loading, navigate]);

  const getStatusColor = (status) => {
    switch (status) {
      case 'Active':
        return 'bg-blue-100 text-blue-800 border-blue-200';
      case 'Completed':
        return 'bg-green-100 text-green-800 border-green-200';
      case 'Pending':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200';
      case 'Accepted':
        return 'bg-green-100 text-green-800 border-green-200';
      case 'Rejected':
        return 'bg-red-100 text-red-800 border-red-200';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200';
    }
  };

  const handleViewCommodity = (commodityId) => {
    navigate(`/commodity/${commodityId}`);
  };

  const handleAcceptFulfillment = async (response) => {
    const confirmed = await confirmSuccess(
      `Are you sure you want to accept the offer from ${response.user.first_name} ${response.user.last_name} for ${response.quantity} at ₹${response.rate}?`,
      "Accept Offer"
    );

    if (confirmed) {
      try {
        const resp = await patchFullfillment(response.id, { status: 'accepted' });
        if (resp.status === 200) {
          toast.success('Fulfillment accepted successfully!');
          getMyFulfillments();
          getMyEnquiries();
        } else {
          toast.error('Failed to accept fulfillment');
        }
      } catch (error) {
        toast.error('Failed to accept fulfillment');
      }
    }
  };

  const handleRejectFulfillment = async (response) => {
    const confirmed = await confirmDanger(
      `Are you sure you want to reject the offer from ${response.user.first_name} ${response.user.last_name}? This action cannot be undone.`,
      "Reject Offer"
    );

    if (confirmed) {
      try {
        const resp = await patchFullfillment(response.id, { status: 'rejected' });
        if (resp.status === 200) {
          toast.success('Fulfillment rejected successfully!');
          getMyFulfillments();
          getMyEnquiries();
        } else {
          toast.error('Failed to reject fulfillment');
        }
      } catch (error) {
        toast.error('Failed to reject fulfillment');
      }
    }
  };

  const handleToggleEnquiryStatus = async (enquiry) => {
    const newStatus = enquiry.is_active ? false : true;
    const action = newStatus ? 'activate' : 'deactivate';

    const confirmed = await confirmDialog(
      `Are you sure you want to ${action} this enquiry for ${enquiry.commodity.name}? ${!newStatus ? 'Sellers will no longer be able to respond to this enquiry.' : 'This will make the enquiry visible to sellers again.'}`,
      `${action.charAt(0).toUpperCase() + action.slice(1)} Enquiry`,
      {
        type: newStatus ? 'success' : 'warning',
        confirmText: action.charAt(0).toUpperCase() + action.slice(1),
        cancelText: 'Cancel'
      }
    );

    if (confirmed) {
      try {
        const response = await patchEnquiry(enquiry.id, { is_active: newStatus });
        if (response.status === 200) {
          toast.success('Enquiry status updated successfully!');
          getMyEnquiries();
          getMyFulfillments();
        } else {
          toast.error('Failed to update enquiry status');
        }
      } catch (error) {
        toast.error('Failed to update enquiry status');
      }
    }
  };

  const handleViewDetails = (enquiry) => {
    setSelectedEnquiry(enquiry);
    setShowDetailsModal(true);
  };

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
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-green-50 pt-24">
      {/* Header */}
      <div className="bg-gradient-to-r from-green-600 to-green-700 text-white py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <button
            onClick={() => navigate(-1)}
            className="flex items-center gap-2 text-green-100 hover:text-white transition-colors duration-200 mb-4"
          >
            <ArrowLeft className="h-5 w-5" />
            Back
          </button>
          <h1 className="text-3xl font-bold">My Enquiries</h1>
          <p className="text-green-100 mt-2">Manage your purchase requests and seller responses</p>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-8 sm:px-6 lg:px-8">
        {/* Tabs */}
        <div className="bg-white rounded-3xl shadow-xl border border-gray-100 mb-8 overflow-hidden">
          <div className="bg-gradient-to-r from-gray-50 to-white border-b border-gray-200">
            <nav className="flex space-x-1 px-6 py-2">
              {[
                { id: 'my-enquiries', label: 'My Enquiries', icon: Package, activeBg: 'bg-blue-600', inactiveIcon: 'text-blue-600' },
                { id: 'fulfillments', label: 'Applied Fulfillments', icon: CheckCircle, activeBg: 'bg-green-600', inactiveIcon: 'text-green-600' }
              ].map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`py-3 px-6 rounded-2xl font-semibold text-sm flex items-center gap-3 transition-all duration-200 ${activeTab === tab.id
                    ? `${tab.activeBg} text-white shadow-lg transform scale-105`
                    : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
                    }`}
                >
                  <tab.icon className={`h-5 w-5 ${activeTab === tab.id ? 'text-white' : tab.inactiveIcon}`} />
                  {tab.label}
                </button>
              ))}
            </nav>
          </div>

          <div className="p-3">
            {/* My Enquiries Tab */}
            {activeTab === 'my-enquiries' && (
              <div className="space-y-6">
                <div className="flex justify-between items-center">
                  <div>
                    <h3 className="text-2xl font-bold text-gray-900 mb-2">My Purchase Enquiries</h3>
                    <p className="text-gray-600">Track your purchase requests and seller responses</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-4">
                  {myEnquiries.map((enquiry) => (
                    <div key={enquiry.id} className="bg-white rounded-2xl border border-gray-200 hover:shadow-lg transition-all duration-200 overflow-hidden">
                      {/* Header */}
                      <div className="p-4 border-b border-gray-100">
                        <div className="flex justify-between items-start mb-3">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-blue-100 rounded-xl flex items-center justify-center">
                              <Package className="h-5 w-5 text-blue-600" />
                            </div>
                            <div>
                              <h4 className="font-bold text-gray-900 text-lg">{enquiry.commodity.name}</h4>
                              <p className="text-gray-500 text-xs">{new Date(enquiry.created_at).toLocaleDateString()}</p>
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className={`px-2 py-1 rounded-full text-xs font-semibold border ${getStatusColor(enquiry.is_active ? 'Active' : 'Inactive')}`}>
                              {enquiry.is_active ? 'Active' : 'Inactive'}
                            </span>
                            <button
                              onClick={() => handleToggleEnquiryStatus(enquiry)}
                              className="p-1.5 rounded-lg hover:bg-gray-100 transition-colors duration-200"
                              title={enquiry.is_active ? 'Deactivate' : 'Activate'}
                            >
                              {enquiry.is_active ? (
                                <ToggleRight className="h-4 w-4 text-green-600" />
                              ) : (
                                <ToggleLeft className="h-4 w-4 text-gray-400" />
                              )}
                            </button>
                          </div>
                        </div>
                      </div>

                      {/* Content */}
                      <div className="p-4">
                        {/* Key Info Grid */}
                        <div className="grid grid-cols-2 gap-3 mb-4">
                          <div className="bg-gray-50 rounded-lg p-3">
                            <div className="flex items-center gap-2 mb-1">
                              <Package className="h-3 w-3 text-orange-600" />
                              <p className="text-xs text-gray-500 font-medium">Quantity</p>
                            </div>
                            <p className="text-sm font-bold text-gray-900">{enquiry.quantity}</p>
                          </div>
                          <div className="bg-gray-50 rounded-lg p-3">
                            <div className="flex items-center gap-2 mb-1">
                              <DollarSign className="h-3 w-3 text-green-600" />
                              <p className="text-xs text-gray-500 font-medium">Max Rate</p>
                            </div>
                            <p className="text-sm font-bold text-gray-900">₹{enquiry.rate}</p>
                          </div>
                          <div className="bg-gray-50 rounded-lg p-3">
                            <div className="flex items-center gap-2 mb-1">
                              <MapPin className="h-3 w-3 text-blue-600" />
                              <p className="text-xs text-gray-500 font-medium">Location</p>
                            </div>
                            <p className="text-sm font-bold text-gray-900">{enquiry.location}</p>
                          </div>
                          <div className="bg-gray-50 rounded-lg p-3">
                            <div className="flex items-center gap-2 mb-1">
                              <Calendar className="h-3 w-3 text-purple-600" />
                              <p className="text-xs text-gray-500 font-medium">Delivery</p>
                            </div>
                            <p className="text-sm font-bold text-gray-900">{new Date(enquiry.delivery_date).toLocaleDateString()}</p>
                          </div>
                        </div>

                        {/* Fulfillments Summary */}
                        {enquiry.responses_received && enquiry.responses_received.length > 0 && (
                          <div className="bg-green-50 rounded-lg p-2 mb-4">
                            <div className="flex justify-between items-center mb-2">
                              <h5 className="text-xs font-semibold text-green-800">Responses ({enquiry.responses_received.length})</h5>
                              <div className="flex gap-1">
                                <span className="bg-blue-100 text-blue-800 text-xs px-2 py-1 rounded-full">
                                  {enquiry.responses_received.length} Received
                                </span>
                              </div>
                            </div>

                            {/* Responses */}
                            <div className="space-y-3">
                              {enquiry.responses_received.map((response) => (
                                <div key={response.id} className="bg-white rounded-xl p-4 border border-gray-200 hover:shadow-md transition-all duration-200">
                                  <div className="flex justify-between items-start mb-3">
                                    <div className="flex items-center gap-3">
                                      <div className="w-10 h-10 bg-gradient-to-br from-green-100 to-emerald-100 rounded-xl flex items-center justify-center shadow-sm">
                                        {response.user.image ? (
                                          <img src={response.user.image} alt="User" className="h-6 w-6 rounded-full object-cover" />
                                        ) : (
                                          <Users className="h-5 w-5 text-green-600" />
                                        )}
                                      </div>
                                      <div>
                                        <p className="text-sm font-semibold text-gray-900">
                                          {response.user.first_name} {response.user.last_name}
                                        </p>
                                        <div className="flex items-center gap-1">
                                          <span className="text-xs text-gray-500">@{response.user.username}</span>
                                        </div>
                                      </div>
                                    </div>
                                    <span className="px-3 py-1 rounded-full text-xs font-semibold border bg-gradient-to-r from-blue-100 to-indigo-100 text-blue-800 border-blue-200 shadow-sm">
                                      Response
                                    </span>
                                  </div>

                                  <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-4">
                                    <div className="bg-gray-50 rounded-lg p-3">
                                      <div className="flex items-center gap-2 mb-1">
                                        <div className="w-6 h-6 bg-orange-100 rounded-lg flex items-center justify-center">
                                          <Package className="h-3 w-3 text-orange-600" />
                                        </div>
                                        <p className="text-xs text-gray-500 font-medium">Quantity</p>
                                      </div>
                                      <p className="text-sm font-bold text-gray-900">{response.quantity?.toLocaleString()} kg</p>
                                    </div>
                                    <div className="bg-gray-50 rounded-lg p-3">
                                      <div className="flex items-center gap-2 mb-1">
                                        <div className="w-6 h-6 bg-green-100 rounded-lg flex items-center justify-center">
                                          <DollarSign className="h-3 w-3 text-green-600" />
                                        </div>
                                        <p className="text-xs text-gray-500 font-medium">Rate</p>
                                      </div>
                                      <p className="text-sm font-bold text-gray-900">₹{response.rate?.toLocaleString()}/kg</p>
                                    </div>
                                    <div className="bg-gray-50 rounded-lg p-3">
                                      <div className="flex items-center gap-2 mb-1">
                                        <div className="w-6 h-6 bg-blue-100 rounded-lg flex items-center justify-center">
                                          <Calendar className="h-3 w-3 text-blue-600" />
                                        </div>
                                        <p className="text-xs text-gray-500 font-medium">Delivery</p>
                                      </div>
                                      <p className="text-sm font-bold text-gray-900">
                                        {new Date(response.delivery_date).toLocaleDateString('en-IN', {
                                          month: 'short',
                                          day: 'numeric'
                                        })}
                                      </p>
                                    </div>
                                  </div>

                                  <div className="pt-2 border-t border-gray-100">
                                    {response.status === 'pending' ? (
                                      <div className="flex gap-2">
                                        <button
                                          onClick={() => handleAcceptFulfillment(response)}
                                          className="flex-1 bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 text-white px-4 py-2.5 rounded-lg text-sm font-semibold transition-all duration-200 shadow-sm hover:shadow-md transform hover:-translate-y-0.5"
                                        >
                                          Accept Offer
                                        </button>
                                        <button
                                          onClick={() => handleRejectFulfillment(response)}
                                          className="flex-1 bg-gradient-to-r from-red-600 to-red-700 hover:from-red-700 hover:to-red-800 text-white px-4 py-2.5 rounded-lg text-sm font-semibold transition-all duration-200 shadow-sm hover:shadow-md transform hover:-translate-y-0.5"
                                        >
                                          Reject Offer
                                        </button>
                                      </div>
                                    ) : (
                                      <div className="flex justify-center">
                                        <span className={`px-4 py-2 rounded-full text-sm font-semibold shadow-sm ${response.status === 'accepted'
                                          ? 'bg-gradient-to-r from-green-100 to-emerald-100 text-green-800 border border-green-200'
                                          : response.status === 'rejected'
                                            ? 'bg-gradient-to-r from-red-100 to-rose-100 text-red-800 border border-red-200'
                                            : 'bg-gradient-to-r from-gray-100 to-slate-100 text-gray-800 border border-gray-200'
                                          }`}>
                                          {response.status.charAt(0).toUpperCase() + response.status.slice(1)}
                                        </span>
                                      </div>
                                    )}
                                  </div>
                                </div>
                              ))}
                            </div>
                          </div>
                        )}

                        {(!enquiry.responses_received || enquiry.responses_received.length === 0) && (
                          <div className="bg-gray-50 rounded-lg p-3 mb-4">
                            <div className="text-center py-4">
                              <Users className="h-8 w-8 text-gray-400 mx-auto mb-2" />
                              <p className="text-xs text-gray-500">No responses yet</p>
                            </div>
                          </div>
                        )}

                        {/* Footer */}
                        <div className="flex justify-between items-center pt-3 border-t border-gray-100">
                          <div className="flex items-center gap-1 text-xs text-gray-500">
                            <Clock className="h-3 w-3" />
                            <span>{new Date(enquiry.created_at).toLocaleDateString()}</span>
                          </div>
                          <div className="flex gap-2">
                            <button
                              onClick={() => handleViewCommodity(enquiry.commodity.id)}
                              className="text-blue-600 hover:text-blue-700 text-xs font-semibold"
                            >
                              View Commodity
                            </button>
                            <button
                              onClick={() => handleViewDetails(enquiry)}
                              className="bg-blue-600 hover:bg-blue-700 text-white px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors duration-200 flex items-center gap-1"
                            >
                              <Eye className="h-3 w-3" />
                              Details
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Fulfillments Tab */}
            {activeTab === 'fulfillments' && (
              <div className="space-y-6">
                <div>
                  <h3 className="text-2xl font-bold text-gray-900 mb-2">Applied Fulfillment Requests</h3>
                  <p className="text-gray-600">Fulfillment requests you have applied for</p>
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-3 gap-4">
                  {myFulfillments.map((fulfillment) => (
                    <div key={fulfillment.id} className="bg-white rounded-2xl border border-gray-200 hover:shadow-lg transition-all duration-200 overflow-hidden">
                      {/* Header */}
                      <div className="p-4 border-b border-gray-100">
                        <div className="flex justify-between items-start mb-3">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-green-100 rounded-xl flex items-center justify-center">
                              <CheckCircle className="h-5 w-5 text-green-600" />
                            </div>
                            <div>
                              <h4 className="font-bold text-gray-900 text-lg">{fulfillment.enquiry.commodity.name}</h4>
                              <p className="text-gray-500 text-xs">From {fulfillment.enquiry.user.first_name} {fulfillment.enquiry.user.last_name}</p>
                            </div>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="px-2 py-1 rounded-full text-xs font-semibold border bg-blue-100 text-blue-800 border-blue-200">
                              Applied
                            </span>
                            <div className="flex items-center gap-1">
                              <Clock className="h-3 w-3 text-gray-500" />
                              <span className="text-xs text-gray-600">{new Date(fulfillment.created_at).toLocaleDateString()}</span>
                            </div>
                          </div>
                        </div>
                      </div>

                      {/* Content */}
                      <div className="p-4">
                        {/* Key Info Grid */}
                        <div className="grid grid-cols-2 gap-3 mb-4">
                          <div className="bg-gray-50 rounded-lg p-3">
                            <div className="flex items-center gap-2 mb-1">
                              <Package className="h-3 w-3 text-orange-600" />
                              <p className="text-xs text-gray-500 font-medium">Quantity</p>
                            </div>
                            <p className="text-sm font-bold text-gray-900">{fulfillment.quantity}</p>
                          </div>
                          <div className="bg-gray-50 rounded-lg p-3">
                            <div className="flex items-center gap-2 mb-1">
                              <DollarSign className="h-3 w-3 text-green-600" />
                              <p className="text-xs text-gray-500 font-medium">Rate</p>
                            </div>
                            <p className="text-sm font-bold text-gray-900">₹{fulfillment.rate}</p>
                          </div>
                          <div className="bg-gray-50 rounded-lg p-3">
                            <div className="flex items-center gap-2 mb-1">
                              <Calendar className="h-3 w-3 text-blue-600" />
                              <p className="text-xs text-gray-500 font-medium">Delivery</p>
                            </div>
                            <p className="text-sm font-bold text-gray-900">{new Date(fulfillment.delivery_date).toLocaleDateString()}</p>
                          </div>
                          <div className="bg-gray-50 rounded-lg p-3">
                            <div className="flex items-center gap-2 mb-1">
                              <Clock className="h-3 w-3 text-purple-600" />
                              <p className="text-xs text-gray-500 font-medium">Request Date</p>
                            </div>
                            <p className="text-sm font-bold text-gray-900">{new Date(fulfillment.created_at).toLocaleDateString()}</p>
                          </div>
                        </div>

                        {/* Footer */}
                        <div className="flex justify-between items-center pt-3 border-t border-gray-100">
                          <div className="flex items-center gap-1 text-xs text-gray-500">
                            <Clock className="h-3 w-3" />
                            <span>{new Date(fulfillment.created_at).toLocaleDateString()}</span>
                          </div>
                          <button
                            onClick={() => handleViewDetails(fulfillment)}
                            className="bg-blue-600 hover:bg-blue-700 text-white px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors duration-200 flex items-center gap-1"
                          >
                            <Eye className="h-3 w-3" />
                            Details
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Details Modal */}
      {showDetailsModal && selectedEnquiry && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50 animate-in fade-in duration-200">
          <div className="bg-white rounded-3xl shadow-2xl p-8 max-w-2xl w-full max-h-[90vh] overflow-y-auto relative animate-in zoom-in-95 duration-200 border border-gray-100">
            <button
              onClick={() => {
                setShowDetailsModal(false);
                setSelectedEnquiry(null);
              }}
              className="absolute top-4 right-4 p-2 hover:bg-gray-100 rounded-full transition-all duration-200 group"
            >
              <X className="h-5 w-5 text-gray-500 group-hover:text-gray-700" />
            </button>

            <div className="mb-8">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 bg-blue-100 rounded-xl flex items-center justify-center">
                  <Info className="h-5 w-5 text-blue-600" />
                </div>
                <h3 className="text-2xl font-bold text-gray-900">Enquiry Details</h3>
              </div>
            </div>

            <div className="space-y-6">
              {/* Basic Information */}
              <div className="bg-gradient-to-br from-blue-50 to-indigo-50 rounded-2xl p-6 border border-blue-200">
                <h4 className="text-lg font-semibold text-blue-900 mb-4">Basic Information</h4>
                <div className="grid md:grid-cols-2 gap-4">
                  <div>
                    <p className="text-sm text-blue-700 font-medium">Commodity</p>
                    <p className="text-blue-900 font-semibold">
                      {selectedEnquiry.commodity?.name || selectedEnquiry.enquiry?.commodity?.name || 'N/A'}
                    </p>
                  </div>
                  <div>
                    <p className="text-sm text-blue-700 font-medium">Status</p>
                    <span className={`px-3 py-1 rounded-full text-sm font-semibold border ${getStatusColor(selectedEnquiry?.status || "Pending")}`}>
                      {selectedEnquiry?.status || 'Pending'}
                    </span>
                  </div>
                  <div>
                    <p className="text-sm text-blue-700 font-medium">Quantity</p>
                    <p className="text-blue-900 font-semibold">{selectedEnquiry.quantity}</p>
                  </div>
                  <div>
                    <p className="text-sm text-blue-700 font-medium">Rate</p>
                    <p className="text-blue-900 font-semibold">₹{selectedEnquiry.rate}</p>
                  </div>
                  <div>
                    <p className="text-sm text-blue-700 font-medium">Delivery Date</p>
                    <p className="text-blue-900 font-semibold">{new Date(selectedEnquiry.delivery_date).toLocaleDateString()}</p>
                  </div>
                  <div>
                    <p className="text-sm text-blue-700 font-medium">Posted Date</p>
                    <p className="text-blue-900 font-semibold">{new Date(selectedEnquiry.created_at).toLocaleDateString()}</p>
                  </div>
                </div>
              </div>

              {/* Additional Details */}
              <div className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-2xl p-6 border border-green-200">
                <h4 className="text-lg font-semibold text-green-900 mb-4">Additional Information</h4>
                <div className="space-y-3">
                  <div>
                    <p className="text-sm text-green-700 font-medium">Description</p>
                    <p className="text-green-900">
                      {selectedEnquiry.note || 'No additional description provided for this enquiry.'}
                    </p>
                  </div>
                  {selectedEnquiry.location && (
                    <div>
                      <p className="text-sm text-green-700 font-medium">Location</p>
                      <p className="text-green-900">{selectedEnquiry.location}</p>
                    </div>
                  )}
                  {selectedEnquiry.buyerRating && (
                    <div>
                      <p className="text-sm text-green-700 font-medium">Buyer Rating</p>
                      <div className="flex items-center gap-2">
                        <Star className="h-4 w-4 text-yellow-500 fill-current" />
                        <span className="text-green-900 font-semibold">{selectedEnquiry.buyerRating}</span>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Actions */}
              <div className="flex gap-3 pt-6 border-t border-gray-200">
                <button
                  onClick={() => {
                    setShowDetailsModal(false);
                    setSelectedEnquiry(null);
                  }}
                  className="flex-1 px-6 py-3 border border-gray-300 text-gray-700 rounded-xl font-semibold hover:bg-gray-50 transition-all duration-200 flex items-center justify-center gap-2"
                >
                  <X className="h-4 w-4" />
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default EnquiriesPage;
