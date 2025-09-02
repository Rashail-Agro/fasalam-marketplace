import { Eye, TrendingUp, TrendingDown, Minus, MapPin, Calendar, Star, Clock, ArrowRight, Sparkles, Package } from 'lucide-react';

const CommodityCard = ({ product, onSelect, viewMode = 'grid' }) => {

  if (viewMode === 'list') {
    return (
      <div
        className="group bg-white rounded-xl shadow-sm hover:shadow-md overflow-hidden transform hover:-translate-y-1 transition-all duration-300 cursor-pointer border border-gray-100"
        onClick={() => onSelect(product)}
      >
        <div className="flex flex-col md:flex-row">
          {/* Image Container */}
          <div className="relative md:w-48 h-40 md:h-auto overflow-hidden">
            <img
              src={product.image}
              alt={product.name}
              className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
            />

            {/* Category Badge */}
            <div className="absolute top-3 left-3">
              <span className="bg-white/90 backdrop-blur-sm text-gray-700 text-xs font-semibold px-3 py-1.5 rounded-lg shadow-sm">
                {product.type}
              </span>
            </div>
          </div>

          {/* Content */}
          <div className="flex-1 p-6">
            <div className="flex flex-col h-full">
              {/* Header */}
              <div className="mb-4">
                <h3 className="text-xl font-semibold text-gray-900 mb-2 group-hover:text-green-600 transition-colors duration-300">
                  {product.name}
                </h3>
                {product.variant && (
                  <div className="flex items-center gap-1.5 mb-3">
                    <Package className="h-3 w-3 text-gray-400" />
                    <span className="text-sm text-gray-600">{product.variant}</span>
                  </div>
                )}
              </div>

              {/* Rate Information */}
              {product.mandiRate ? (
                <div className="mb-4">
                  <div className="flex items-center gap-3 mb-2">
                    <span className="text-2xl font-bold text-gray-900">{product.mandiRate.rate}</span>
                    <div className={`flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium ${product.mandiRate.trend === 'up' ? 'bg-green-100 text-green-700' :
                      product.mandiRate.trend === 'down' ? 'bg-red-100 text-red-700' :
                        'bg-gray-100 text-gray-600'
                      }`}>
                      {product.mandiRate.trend === 'up' ? <TrendingUp className="h-3 w-3" /> :
                        product.mandiRate.trend === 'down' ? <TrendingDown className="h-3 w-3" /> :
                          <Minus className="h-3 w-3" />}
                      {product.mandiRate.change}
                    </div>
                  </div>
                  <div className="flex items-center gap-4 text-sm text-gray-500">
                    <div className="flex items-center gap-1">
                      <MapPin className="h-4 w-4" />
                      {product.mandiRate.location}
                    </div>
                    <div className="flex items-center gap-1">
                      <Calendar className="h-4 w-4" />
                      {product.mandiRate.date}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="mb-4 p-3 bg-gray-50 rounded-lg">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-gray-600">Rate Information</span>
                    <Clock className="h-4 w-4 text-gray-400" />
                  </div>
                  <p className="text-xs text-gray-500 mt-1">Market rates coming soon</p>
                </div>
              )}

              {/* Action Button */}
              <div className="mt-auto">
                <button
                  className="bg-green-600 hover:bg-green-700 text-white py-3 px-6 rounded-lg font-medium transition-colors duration-200 flex items-center gap-2"
                >
                  <Eye className="h-4 w-4" />
                  View Details
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Grid view (default) - Clean Modern Design
  return (
    <div
      className="group bg-white rounded-2xl shadow-sm hover:shadow-lg overflow-hidden transform hover:-translate-y-1 transition-all duration-300 cursor-pointer border border-gray-100 relative"
      onClick={() => onSelect(product)}
    >
      {/* Image Container */}
      <div className="relative h-48 overflow-hidden">
        <img
          src={product.image}
          alt={product.name}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
        />

        {/* Category Badge */}
        <div className="absolute top-3 left-3">
          <span className="bg-white/90 backdrop-blur-sm text-gray-700 text-xs font-semibold px-3 py-1.5 rounded-lg shadow-sm">
            {product.type}
          </span>
        </div>

        {/* Rate Badge */}
        {product.mandiRate && (
          <div className="absolute top-3 right-3">
            <div className="bg-white/90 backdrop-blur-sm rounded-lg px-2 py-1 shadow-sm flex items-center gap-2">
              <span className="text-sm font-bold text-green-600">{product.mandiRate.rate}</span>
              {
                product.mandiRate.change !== "₹0" &&
                <div className={`flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium ${product.mandiRate.trend === 'up' ? 'bg-green-100 text-green-700' :
                  product.mandiRate.trend === 'down' ? 'bg-red-100 text-red-700' :
                    'bg-gray-100 text-gray-600'
                  }`}>
                  {product.mandiRate.trend === 'up' ? <TrendingUp className="h-3 w-3" /> :
                    product.mandiRate.trend === 'down' ? <TrendingDown className="h-3 w-3" /> :
                      <Minus className="h-3 w-3" />}
                </div>
              }
            </div>
          </div>
        )}
      </div>

      {/* Content */}
      <div className="p-4">
        {/* Product Name */}
        <h3 className="text-lg font-semibold text-gray-900 mb-2 line-clamp-2 group-hover:text-green-600 transition-colors duration-300">
          {product.name}
        </h3>

        {/* Variant */}
        {product.variant && (
          <div className="flex items-center gap-1.5 mb-3">
            <Package className="h-3 w-3 text-gray-400" />
            <span className="text-sm text-gray-600">{product.variant}</span>
          </div>
        )}

        {/* Rate Information */}
        {product.mandiRate ? (
          <div className="mb-4">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <span className="text-lg font-bold text-gray-900">{product.mandiRate.rate}</span>
                <div className={`flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium ${
                  product.mandiRate.trend === 'up' ? 'bg-green-100 text-green-700' :
                  product.mandiRate.trend === 'down' ? 'bg-red-100 text-red-700' :
                  'bg-gray-100 text-gray-600'
                }`}>
                  {product.mandiRate.trend === 'up' ? <TrendingUp className="h-3 w-3" /> :
                   product.mandiRate.trend === 'down' ? <TrendingDown className="h-3 w-3" /> :
                   <Minus className="h-3 w-3" />}
                  {product.mandiRate.change}
                </div>
              </div>
            </div>
            <div className="flex items-center gap-3 text-xs text-gray-500">
              <div className="flex items-center gap-1">
                <MapPin className="h-3 w-3" />
                {product.mandiRate.location}
              </div>
              <div className="flex items-center gap-1">
                <Calendar className="h-3 w-3" />
                {product.mandiRate.date}
              </div>
            </div>
          </div>
        ) : (
          <div className="mb-4 p-3 bg-gray-50 rounded-lg">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium text-gray-600">Rate Information</span>
              <Clock className="h-4 w-4 text-gray-400" />
            </div>
            <p className="text-xs text-gray-500 mt-1">Market rates coming soon</p>
          </div>
        )}

        {/* Action Button */}
        <button
          className="w-full bg-green-600 hover:bg-green-700 text-white py-3 px-4 rounded-lg font-medium transition-colors duration-200 flex items-center justify-center gap-2"
        >
          <Eye className="h-4 w-4" />
          View Details
        </button>
      </div>
    </div>
  );
};

export default CommodityCard;