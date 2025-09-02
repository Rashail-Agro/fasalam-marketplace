import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Banner from './components/Banner';
import CommodityCard from './components/CommodityCard';
import { toast } from 'react-toastify';
import { Search, TrendingUp, Shield, Truck, Users, Award, Star, CheckCircle, Filter, Grid3X3, List, Clock, Zap } from 'lucide-react';
import { getAllCommoditiesMaster, getAllCommoditiesMandiRates } from './services/commodities';

function Home() {
  const navigate = useNavigate();
  const [activeCategory, setActiveCategory] = useState('all');
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [commodities, setCommodities] = useState([]);
  const [mandiRates, setMandiRates] = useState([]);
  const [combinedData, setCombinedData] = useState([]);
  const [viewMode, setViewMode] = useState('grid');

  const filteredProducts = combinedData.filter(
    product => {
      const matchesCategory = activeCategory === 'all' || product.type === activeCategory;
      const matchesSearch = product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        product.type.toLowerCase().includes(searchTerm.toLowerCase());
      return matchesCategory && matchesSearch;
    }
  );

  const fetchCommodities = async () => {
    try {
      const response = await getAllCommoditiesMaster();
      if (response.status === 200) {
        setCommodities(response.data);
      } else {
        toast.error('Error fetching commodities');
      }
    } catch (error) {
      toast.error('Error fetching commodities');
    }
  };

  const fetchCommoditiesMandiRates = async () => {
    try {
      const response = await getAllCommoditiesMandiRates();
      if (response.status === 200) {
        setMandiRates(response.data);
      } else {
        toast.error('Error fetching commodities mandi rates');
      }
    } catch (error) {
      toast.error('Error fetching commodities mandi rates');
    }
  };

  const combineData = () => {
    if (commodities.length > 0 && mandiRates.length > 0) {
      const combined = commodities.map(commodity => {
        // Find matching mandi rate by commodity name
        const matchingRate = mandiRates.find(rate => 
          rate.commodity.toLowerCase() === commodity.name.toLowerCase()
        );
        
        return {
          ...commodity,
          mandiRate: matchingRate ? {
            rate: matchingRate.rate,
            change: matchingRate.change,
            trend: matchingRate.trend,
            location: matchingRate.location,
            date: matchingRate.date
          } : null
        };
      });
      
      setCombinedData(combined);
      setLoading(false);
    }
  };

  useEffect(() => {
    window.scrollTo(0, 0);
    setLoading(true);
    fetchCommodities();
    fetchCommoditiesMandiRates();
  }, []);

  useEffect(() => {
    combineData();
  }, [commodities, mandiRates]);

  const handleCommoditySelect = (commodity) => {
    navigate(`/commodity/${commodity.id}`);
  };

  const handleStartTradingClick = () => {
    // Scroll to the commodities section
    const commoditiesSection = document.getElementById('commodities-section');
    if (commoditiesSection) {
      commoditiesSection.scrollIntoView({ behavior: 'smooth' });
    }
    toast.success('Welcome! Browse our commodities below to start trading.');
  };

  const handleLearnMoreClick = () => {
    // Scroll to the features section
    const featuresSection = document.getElementById('features-section');
    if (featuresSection) {
      featuresSection.scrollIntoView({ behavior: 'smooth' });
    }
    toast.info('Learn more about our platform features below.');
  };

  const categories = Array.from(new Set(combinedData.map(product => product.type)));

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 to-green-50">
      <main className="pt-16">
        <Banner />

        {/* Enhanced Commodities Section */}
        <section id="commodities-section" className="max-w-7xl mx-auto px-4 py-12 sm:px-6 lg:px-8">
          {/* Section Header */}
          <div className="text-center mb-12">
            <div className="inline-flex items-center gap-2 bg-green-100 text-green-700 px-4 py-2 rounded-full text-sm font-medium mb-6">
              <Zap className="h-4 w-4" />
              Fresh from the Farm
            </div>
            <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-6 leading-tight">
              Discover Premium{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-green-600 to-blue-600">
                Agricultural Products
              </span>
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto leading-relaxed">
              Browse our extensive collection of fresh, high-quality agricultural commodities from verified farmers across the region.
            </p>
          </div>

          {/* Enhanced Statistics Cards */}
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-8">
            <div className="group bg-white rounded-2xl p-4 shadow-lg hover:shadow-xl border border-gray-100 text-center transform hover:-translate-y-1 transition-all duration-300 cursor-pointer">
              <div className="bg-gradient-to-br from-green-100 to-green-200 w-12 h-12 rounded-2xl flex items-center justify-center mx-auto mb-3 group-hover:scale-105 transition-transform duration-300">
                <TrendingUp className="h-6 w-6 text-green-600" />
              </div>
              <div className="text-2xl font-bold text-gray-900 mb-1">{combinedData.length}</div>
              <div className="text-xs text-gray-600 font-medium">Total Products</div>
              <div className="w-full bg-green-100 rounded-full h-1 mt-2">
                <div className="bg-gradient-to-r from-green-500 to-green-600 h-1 rounded-full w-3/4"></div>
              </div>
            </div>
            <div className="group bg-white rounded-2xl p-4 shadow-lg hover:shadow-xl border border-gray-100 text-center transform hover:-translate-y-1 transition-all duration-300 cursor-pointer">
              <div className="bg-gradient-to-br from-blue-100 to-blue-200 w-12 h-12 rounded-2xl flex items-center justify-center mx-auto mb-3 group-hover:scale-105 transition-transform duration-300">
                <Star className="h-6 w-6 text-blue-600" />
              </div>
              <div className="text-2xl font-bold text-gray-900 mb-1">{categories.length}</div>
              <div className="text-xs text-gray-600 font-medium">Categories</div>
              <div className="w-full bg-blue-100 rounded-full h-1 mt-2">
                <div className="bg-gradient-to-r from-blue-500 to-blue-600 h-1 rounded-full w-2/3"></div>
              </div>
            </div>
            <div className="group bg-white rounded-2xl p-4 shadow-lg hover:shadow-xl border border-gray-100 text-center transform hover:-translate-y-1 transition-all duration-300 cursor-pointer">
              <div className="bg-gradient-to-br from-orange-100 to-orange-200 w-12 h-12 rounded-2xl flex items-center justify-center mx-auto mb-3 group-hover:scale-105 transition-transform duration-300">
                <Users className="h-6 w-6 text-orange-600" />
              </div>
              <div className="text-2xl font-bold text-gray-900 mb-1">500+</div>
              <div className="text-xs text-gray-600 font-medium">Active Farmers</div>
              <div className="w-full bg-orange-100 rounded-full h-1 mt-2">
                <div className="bg-gradient-to-r from-orange-500 to-orange-600 h-1 rounded-full w-4/5"></div>
              </div>
            </div>
            <div className="group bg-white rounded-2xl p-4 shadow-lg hover:shadow-xl border border-gray-100 text-center transform hover:-translate-y-1 transition-all duration-300 cursor-pointer">
              <div className="bg-gradient-to-br from-purple-100 to-purple-200 w-12 h-12 rounded-2xl flex items-center justify-center mx-auto mb-3 group-hover:scale-105 transition-transform duration-300">
                <Clock className="h-6 w-6 text-purple-600" />
              </div>
              <div className="text-2xl font-bold text-gray-900 mb-1">24/7</div>
              <div className="text-xs text-gray-600 font-medium">Available</div>
              <div className="w-full bg-purple-100 rounded-full h-1 mt-2">
                <div className="bg-gradient-to-r from-purple-500 to-purple-600 h-1 rounded-full w-full"></div>
              </div>
            </div>
            <div className="group bg-white rounded-2xl p-4 shadow-lg hover:shadow-xl border border-gray-100 text-center transform hover:-translate-y-1 transition-all duration-300 cursor-pointer">
              <div className="bg-gradient-to-br from-indigo-100 to-indigo-200 w-12 h-12 rounded-2xl flex items-center justify-center mx-auto mb-3 group-hover:scale-105 transition-transform duration-300">
                <TrendingUp className="h-6 w-6 text-indigo-600" />
              </div>
              <div className="text-2xl font-bold text-gray-900 mb-1">{combinedData.filter(item => item.mandiRate).length}</div>
              <div className="text-xs text-gray-600 font-medium">Live Rates</div>
              <div className="w-full bg-indigo-100 rounded-full h-1 mt-2">
                <div className="bg-gradient-to-r from-indigo-500 to-indigo-600 h-1 rounded-full w-4/5"></div>
              </div>
            </div>
          </div>

          {/* Enhanced Search and Filter Section */}
          <div className="bg-gradient-to-br from-white to-gray-50 rounded-3xl shadow-2xl border border-gray-100 p-8 mb-8 relative overflow-hidden">
            {/* Background Pattern */}
            <div className="absolute inset-0 opacity-5">
              <div className="absolute top-0 left-0 w-32 h-32 bg-green-500 rounded-full -translate-x-16 -translate-y-16"></div>
              <div className="absolute bottom-0 right-0 w-24 h-24 bg-blue-500 rounded-full translate-x-12 translate-y-12"></div>
              <div className="absolute top-1/2 left-1/2 w-16 h-16 bg-purple-500 rounded-full -translate-x-8 -translate-y-8"></div>
            </div>

            <div className="relative z-10">
              <div className="flex flex-col xl:flex-row gap-6 items-center">
              {/* Search Bar */}
                <div className="flex-1 w-full xl:w-auto">
                  <div className="relative group">
                    <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 h-6 w-6 group-focus-within:text-green-500 transition-colors duration-200" />
                  <input
                    type="text"
                      placeholder="Search products, categories, or farmers..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                      className="w-full pl-14 pr-4 py-4 border-2 border-gray-200 rounded-2xl focus:outline-none focus:ring-4 focus:ring-green-100 focus:border-green-500 transition-all duration-300 text-lg bg-white/80 backdrop-blur-sm shadow-lg hover:shadow-xl"
                    />
                    {searchTerm && (
                      <button
                        onClick={() => setSearchTerm('')}
                        className="absolute right-4 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors duration-200"
                      >
                        <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                        </svg>
                      </button>
                    )}
                  </div>
                </div>

                {/* View Toggle - Hidden on mobile, visible on larger screens */}
                <div className="hidden lg:flex items-center gap-2 bg-gray-100 rounded-2xl p-1 shadow-inner">
                  <button
                    onClick={() => setViewMode('grid')}
                    className={`p-3 rounded-xl transition-all duration-300 ${viewMode === 'grid'
                      ? 'bg-white shadow-lg text-green-600 transform scale-105'
                      : 'text-gray-500 hover:text-gray-700 hover:bg-gray-200'}`}
                  >
                    <Grid3X3 className="h-5 w-5" />
                  </button>
                  <button
                    onClick={() => setViewMode('list')}
                    className={`p-3 rounded-xl transition-all duration-300 ${viewMode === 'list'
                      ? 'bg-white shadow-lg text-green-600 transform scale-105'
                      : 'text-gray-500 hover:text-gray-700 hover:bg-gray-200'}`}
                  >
                    <List className="h-5 w-5" />
                  </button>
                </div>
                </div>
              </div>

              {/* Category Filters */}
            <div className="mt-8 pt-6 border-t border-gray-200">
              <div className="flex items-center gap-3 mb-6">
                <div className="bg-gradient-to-r from-green-100 to-green-200 p-2 rounded-xl">
                  <Filter className="h-5 w-5 text-green-600" />
                </div>
                <span className="font-semibold text-gray-800 text-lg">Filter by Category</span>
              </div>
              <div className="flex flex-wrap gap-3">
                <button
                  onClick={() => setActiveCategory('all')}
                  className={`px-6 py-3 rounded-2xl font-semibold transition-all duration-300 transform hover:scale-105 ${activeCategory === 'all'
                    ? 'bg-gradient-to-r from-green-600 to-green-700 text-white shadow-xl shadow-green-200 border-2 border-green-500'
                    : 'bg-white text-gray-700 hover:bg-gray-50 shadow-lg hover:shadow-xl border-2 border-gray-200 hover:border-green-300'
                    }`}
                >
                  All Products
                </button>
                {categories.map((category) => (
                  <button
                    key={category}
                    onClick={() => setActiveCategory(category)}
                    className={`px-6 py-3 rounded-2xl font-semibold transition-all duration-300 transform hover:scale-105 ${activeCategory === category
                      ? 'bg-gradient-to-r from-green-600 to-green-700 text-white shadow-xl shadow-green-200 border-2 border-green-500'
                      : 'bg-white text-gray-700 hover:bg-gray-50 shadow-lg hover:shadow-xl border-2 border-gray-200 hover:border-green-300'
                      }`}
                  >
                    {category}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Enhanced Results Summary */}
          <div className="text-center mb-8">
            <div className="inline-flex items-center gap-2 bg-gradient-to-r from-green-50 to-blue-50 px-6 py-3 rounded-2xl border border-green-200 shadow-lg">
              <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
              <span className="text-gray-700 font-medium">
                Showing <span className="font-bold text-green-600 text-lg">{filteredProducts.length}</span> products
                {activeCategory !== 'all' && (
                  <> in <span className="font-bold text-green-600">{activeCategory}</span></>
                )}
                {searchTerm && (
                  <> matching "<span className="font-bold text-green-600">{searchTerm}</span>"</>
                )}
                {filteredProducts.filter(item => item.mandiRate).length > 0 && (
                  <> • <span className="font-bold text-blue-600">{filteredProducts.filter(item => item.mandiRate).length}</span> with live mandi rates</>
                )}
            </span>
            </div>
          </div>

          {/* Products Display */}
          {loading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {/* Enhanced Skeleton Loading */}
              {[...Array(8)].map((_, index) => (
                <div key={index} className="bg-white rounded-3xl shadow-lg border border-gray-100 overflow-hidden animate-pulse">
                  <div className="h-56 bg-gradient-to-br from-gray-200 to-gray-300 relative">
                    <div className="absolute top-4 left-4 w-20 h-6 bg-gray-300 rounded-2xl"></div>
                  </div>
                  <div className="p-6">
                    <div className="h-6 bg-gray-200 rounded w-3/4 mb-3"></div>
                    <div className="h-4 bg-gray-200 rounded w-1/2 mb-4"></div>
                    <div className="h-12 bg-gray-200 rounded-2xl"></div>
                  </div>
                </div>
              ))}
            </div>
          ) : filteredProducts.length === 0 ? (
            <div className="text-center py-20">
              <div className="relative">
                <div className="bg-gradient-to-br from-gray-100 to-gray-200 w-32 h-32 rounded-full flex items-center justify-center mx-auto mb-8 shadow-lg">
                  <Search className="h-16 w-16 text-gray-400" />
                </div>
                <div className="absolute -top-2 -right-2 w-8 h-8 bg-green-500 rounded-full animate-ping"></div>
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-3">No products found</h3>
              <p className="text-gray-600 mb-8 max-w-md mx-auto">Try adjusting your search criteria or browse all categories to discover amazing agricultural products.</p>
              <button
                onClick={() => {
                  setSearchTerm('');
                  setActiveCategory('all');
                }}
                className="bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 text-white px-8 py-4 rounded-2xl font-semibold transition-all duration-300 transform hover:scale-105 shadow-xl hover:shadow-2xl"
              >
                Clear Filters
              </button>
            </div>
          ) : (
            <div className={`grid grid-cols-1 md:grid-cols-2 gap-6 lg:${viewMode === 'list' ? 'space-y-4' : 'grid-cols-3 xl:grid-cols-4'}`}>
            {filteredProducts.map((product) => (
              <CommodityCard
                key={product.id}
                product={product}
                  onSelect={handleCommoditySelect}
                  viewMode={viewMode}
              />
            ))}
            </div>
          )}
        </section>

        {/* Features Section */}
        <section id="features-section" className="max-w-7xl mx-auto px-4 py-20 sm:px-6 lg:px-8 bg-gradient-to-br from-gray-50 to-white">
          <div className="text-center mb-16">
            <div className="inline-flex items-center gap-2 bg-green-100 text-green-700 px-4 py-2 rounded-full text-sm font-medium mb-6">
              <CheckCircle className="h-4 w-4" />
              Trusted by 500+ Farmers
            </div>
            <h2 className="text-4xl md:text-5xl font-bold text-gray-900 mb-6 leading-tight">
              Why Choose{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-green-600 to-blue-600">
                Fasalam Marketplace?
              </span>
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto leading-relaxed">
              We connect farmers directly with buyers, ensuring quality products and fair prices for everyone.
              Experience the future of agricultural commerce.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {/* Market-Driven Pricing */}
            <div className="group bg-white rounded-3xl p-8 shadow-lg hover:shadow-2xl transition-all duration-500 transform hover:-translate-y-2 border border-gray-100">
              <div className="bg-gradient-to-br from-green-100 to-green-200 w-20 h-20 rounded-3xl flex items-center justify-center mx-auto mb-6 group-hover:scale-110 transition-transform duration-300">
                <TrendingUp className="h-10 w-10 text-green-700" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-4 text-center group-hover:text-green-700 transition-colors duration-300">
                Market-Driven Pricing
              </h3>
              <p className="text-gray-600 text-center leading-relaxed">
                Get real-time market prices and make informed decisions with our transparent pricing system.
                Stay ahead of market trends and maximize your profits.
              </p>
            </div>

            {/* Quality Assurance */}
            <div className="group bg-white rounded-3xl p-8 shadow-lg hover:shadow-2xl transition-all duration-500 transform hover:-translate-y-2 border border-gray-100">
              <div className="bg-gradient-to-br from-blue-100 to-blue-200 w-20 h-20 rounded-3xl flex items-center justify-center mx-auto mb-6 group-hover:scale-110 transition-transform duration-300">
                <Shield className="h-10 w-10 text-blue-700" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-4 text-center group-hover:text-blue-700 transition-colors duration-300">
                Quality Assurance
              </h3>
              <p className="text-gray-600 text-center leading-relaxed">
                Every product is verified for quality and authenticity before reaching your doorstep.
                Our rigorous quality checks ensure you receive only the best.
              </p>
            </div>

            {/* Fast & Reliable Delivery */}
            <div className="group bg-white rounded-3xl p-8 shadow-lg hover:shadow-2xl transition-all duration-500 transform hover:-translate-y-2 border border-gray-100">
              <div className="bg-gradient-to-br from-orange-100 to-orange-200 w-20 h-20 rounded-3xl flex items-center justify-center mx-auto mb-6 group-hover:scale-110 transition-transform duration-300">
                <Truck className="h-10 w-10 text-orange-700" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-4 text-center group-hover:text-orange-700 transition-colors duration-300">
                Fast & Reliable Delivery
              </h3>
              <p className="text-gray-600 text-center leading-relaxed">
                Efficient logistics network ensures your products reach you fresh and on time.
                Track your delivery in real-time with our advanced system.
              </p>
            </div>

            {/* Direct Farm Connection */}
            <div className="group bg-white rounded-3xl p-8 shadow-lg hover:shadow-2xl transition-all duration-500 transform hover:-translate-y-2 border border-gray-100">
              <div className="bg-gradient-to-br from-purple-100 to-purple-200 w-20 h-20 rounded-3xl flex items-center justify-center mx-auto mb-6 group-hover:scale-110 transition-transform duration-300">
                <Users className="h-10 w-10 text-purple-700" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-4 text-center group-hover:text-purple-700 transition-colors duration-300">
                Direct Farm Connection
              </h3>
              <p className="text-gray-600 text-center leading-relaxed">
                Connect directly with farmers, eliminating middlemen and ensuring better prices.
                Build lasting relationships with trusted agricultural partners.
              </p>
            </div>

            {/* Sustainable Practices */}
            <div className="group bg-white rounded-3xl p-8 shadow-lg hover:shadow-2xl transition-all duration-500 transform hover:-translate-y-2 border border-gray-100">
              <div className="bg-gradient-to-br from-red-100 to-red-200 w-20 h-20 rounded-3xl flex items-center justify-center mx-auto mb-6 group-hover:scale-110 transition-transform duration-300">
                <Award className="h-10 w-10 text-red-700" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-4 text-center group-hover:text-red-700 transition-colors duration-300">
                Sustainable Practices
              </h3>
              <p className="text-gray-600 text-center leading-relaxed">
                Support eco-friendly farming methods and contribute to a sustainable future.
                Every purchase helps promote responsible agriculture.
              </p>
            </div>

            {/* Growth Opportunities */}
            <div className="group bg-white rounded-3xl p-8 shadow-lg hover:shadow-2xl transition-all duration-500 transform hover:-translate-y-2 border border-gray-100">
              <div className="bg-gradient-to-br from-yellow-100 to-yellow-200 w-20 h-20 rounded-3xl flex items-center justify-center mx-auto mb-6 group-hover:scale-110 transition-transform duration-300">
                <TrendingUp className="h-10 w-10 text-yellow-700" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-4 text-center group-hover:text-yellow-700 transition-colors duration-300">
                Growth Opportunities
              </h3>
              <p className="text-gray-600 text-center leading-relaxed">
                Expand your business with our comprehensive marketplace solutions and support.
                Access new markets and scale your agricultural enterprise.
              </p>
            </div>
          </div>

          {/* Call to Action */}
          <div className="text-center mt-16">
            <div className="bg-gradient-to-r from-green-600 to-blue-600 rounded-3xl p-8 text-white">
              <h3 className="text-2xl font-bold mb-4">Ready to Experience the Difference?</h3>
              <p className="text-green-100 mb-6 max-w-2xl mx-auto">
                Join thousands of farmers and buyers who trust Fasalam Marketplace for quality agricultural products and fair trade.
              </p>
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <button
                  onClick={handleStartTradingClick}
                  className="bg-white text-green-700 hover:bg-gray-100 px-8 py-3 rounded-xl font-semibold transition-colors duration-200"
                >
                  Start Trading Now
                </button>
                <button
                  onClick={handleLearnMoreClick}
                  className="border-2 border-white/30 text-white hover:bg-white/10 px-8 py-3 rounded-xl font-semibold transition-colors duration-200"
                >
                  Learn More
                </button>
              </div>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}

export default Home;