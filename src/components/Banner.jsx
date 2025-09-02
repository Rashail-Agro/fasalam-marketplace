import React, { useState, useEffect } from 'react';
import { ArrowRight, Play, Star, Shield, Truck } from 'lucide-react';

const bannerImages = [
  'https://images.unsplash.com/photo-1523348837708-15d4a09cfac2?auto=format&fit=crop&w=2400&q=80',
  'https://images.unsplash.com/photo-1500937386664-56d1dfef3854?auto=format&fit=crop&w=2400&q=80',
  'https://images.unsplash.com/photo-1464226184884-fa280b87c399?auto=format&fit=crop&w=2400&q=80',
];

const Banner = () => {
  const [currentImage, setCurrentImage] = useState(0);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentImage((prev) => (prev + 1) % bannerImages.length);
    }, 5000);

    return () => clearInterval(timer);
  }, []);

  return (
    <div className="relative h-[70vh] w-full overflow-hidden">
      {/* Background Images */}
      {bannerImages.map((image, index) => (
        <div
          key={image}
          className={`absolute inset-0 transition-opacity duration-1000 ${index === currentImage ? 'opacity-100' : 'opacity-0'
            }`}
        >
          <img
            src={image}
            alt={`Banner ${index + 1}`}
            className="w-full h-full object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-black/60 via-black/40 to-transparent"></div>
        </div>
      ))}

      {/* Content */}
      <div className="absolute inset-0 flex items-center">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 w-full">
          <div className="max-w-4xl">
            {/* Badge */}
            <div className="inline-flex items-center gap-2 bg-white/20 backdrop-blur-sm text-white px-4 py-2 rounded-full mb-4">
              <Star className="h-4 w-4 text-yellow-400 fill-current" />
              <span className="text-sm font-medium">Trusted by 500+ Farmers</span>
            </div>

            {/* Main Heading */}
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-white mb-4 leading-tight">
              Fresh From{' '}
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-green-400 to-yellow-400">
                Farm
              </span>{' '}
              to Table
            </h1>

            {/* Subtitle */}
            <p className="text-lg md:text-xl text-gray-200 mb-6 max-w-2xl leading-relaxed">
              Discover premium quality agricultural products sourced directly from farmers.
              Supporting sustainable farming practices and local communities.
            </p>

            {/* CTA Buttons */}
            <div className="flex flex-col sm:flex-row gap-4 mb-8">
              <button className="bg-green-600 hover:bg-green-700 text-white px-6 py-3 rounded-xl font-semibold text-base transition-all duration-200 transform hover:scale-105 hover:shadow-xl flex items-center gap-2">
                Explore Products
                <ArrowRight className="h-4 w-4" />
              </button>
              <button onClick={() => { window.open('https://www.youtube.com/@RashailAgro', '_blank') }} className="bg-white/20 backdrop-blur-sm hover:bg-white/30 text-white px-6 py-3 rounded-xl font-semibold text-base transition-all duration-200 border border-white/30 flex items-center gap-2">
                <Play className="h-4 w-4" />
                Watch Video
              </button>
            </div>

            {/* Features */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="flex items-center gap-3 text-white">
                <div className="bg-green-600 p-2 rounded-lg">
                  <Shield className="h-4 w-4" />
                </div>
                <span className="font-medium text-sm">Quality Assured</span>
              </div>
              <div className="flex items-center gap-3 text-white">
                <div className="bg-green-600 p-2 rounded-lg">
                  <Truck className="h-4 w-4" />
                </div>
                <span className="font-medium text-sm">Fast Delivery</span>
              </div>
              <div className="flex items-center gap-3 text-white">
                <div className="bg-green-600 p-2 rounded-lg">
                  <Star className="h-4 w-4" />
                </div>
                <span className="font-medium text-sm">Best Prices</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Image Indicators */}
      <div className="absolute bottom-6 left-1/2 transform -translate-x-1/2">
        <div className="flex gap-2">
          {bannerImages.map((_, index) => (
            <button
              key={index}
              onClick={() => setCurrentImage(index)}
              className={`w-3 h-3 rounded-full transition-all duration-200 ${index === currentImage
                  ? 'bg-white w-8'
                  : 'bg-white/50 hover:bg-white/75'
                }`}
            />
          ))}
        </div>
      </div>

      {/* Scroll Indicator */}
      <div className="absolute bottom-2 left-1/2 transform -translate-x-1/2 animate-bounce">
        <div className="w-5 h-8 border-2 border-white/30 rounded-full flex justify-center">
          <div className="w-1 h-2 bg-white/60 rounded-full mt-1 animate-pulse"></div>
        </div>
      </div>
    </div>
  );
};

export default Banner;