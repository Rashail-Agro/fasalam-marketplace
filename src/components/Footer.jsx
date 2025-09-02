import React from 'react';
import { Phone, Mail, MapPin, Facebook, Twitter, Instagram, Linkedin, Youtube, ArrowRight, Shield, Truck, Users, Award, Download, Smartphone } from 'lucide-react';
import fullLogo from "../assets/icons/full-logo.png";

const Footer = () => {
  return (
    <footer className="bg-gray-900 text-white">
      {/* Main Footer Content */}
      <div className="max-w-7xl mx-auto px-4 py-16 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
          {/* Company Info */}
          <div className="lg:col-span-1">
            <h3 className="text-lg font-semibold mb-6 text-white">Company</h3>
            <div className="flex items-center gap-3 mb-6">
              <img src={fullLogo} alt="Fasalam Marketplace" className="h-10" />
            </div>
            <p className="text-gray-400 mb-6 leading-relaxed">
              Connecting farmers directly with buyers for quality agricultural products.
              Supporting sustainable farming and fair trade practices.
            </p>
            <div className="flex space-x-4">
              <a href="https://www.facebook.com/rashailagro/" target='_blank' className="bg-gray-800 hover:bg-green-600 p-2 rounded-lg transition-colors duration-200">
                <Facebook className="h-5 w-5" />
              </a>
              <a href="https://twitter.com/RashailAgro" target='_blank' className="bg-gray-800 hover:bg-green-600 p-2 rounded-lg transition-colors duration-200">
                <Twitter className="h-5 w-5" />
              </a>
              <a href="https://www.instagram.com/rashailagro/" target='_blank' className="bg-gray-800 hover:bg-green-600 p-2 rounded-lg transition-colors duration-200">
                <Instagram className="h-5 w-5" />
              </a>
              <a href="https://www.linkedin.com/showcase/rashail-agro/" target='_blank' className="bg-gray-800 hover:bg-green-600 p-2 rounded-lg transition-colors duration-200">
                <Linkedin className="h-5 w-5" />
              </a>
              <a href="https://www.youtube.com/channel/UCiyVvtJtp-MPyYWgDBHXKRw" target='_blank' className="bg-gray-800 hover:bg-green-600 p-2 rounded-lg transition-colors duration-200">
                <Youtube className="h-5 w-5" />
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-lg font-semibold mb-6 text-white">Quick Links</h3>
            <ul className="space-y-3">
              <li>
                <a href="https://rashailagro.in/about-us/" target='_blank' className="text-gray-400 hover:text-green-400 transition-colors duration-200 flex items-center gap-2 group">
                  <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform duration-200" />
                  About Us
                </a>
              </li>
              <li>
                <a href="https://rashailagro.in/blog/all-blogs/" target='_blank' className="text-gray-400 hover:text-green-400 transition-colors duration-200 flex items-center gap-2 group">
                  <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform duration-200" />
                  Blog & News
                </a>
              </li>
              <li>
                <a href="https://ai.rashailagro.in/" target='_blank' className="text-gray-400 hover:text-green-400 transition-colors duration-200 flex items-center gap-2 group">
                  <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform duration-200" />
                  Fasalam AI
                </a>
              </li>
              <li>
                <a href="https://bazaar.rashailagro.in/" target='_blank' className="text-gray-400 hover:text-green-400 transition-colors duration-200 flex items-center gap-2 group">
                  <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform duration-200" />
                  Fasalam Bazaar
                </a>
              </li>
              <li>
                <a href="https://rashailagro.in/" target='_blank' className="text-gray-400 hover:text-green-400 transition-colors duration-200 flex items-center gap-2 group">
                  <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform duration-200" />
                  Rashail Agro
                </a>
              </li>
            </ul>
          </div>

          {/* Download Section */}
          <div>
            <h3 className="text-lg font-semibold mb-6 text-white flex items-center gap-2">
              <Download className="h-5 w-5 text-green-400" />
              Download App
            </h3>
            <div className="bg-gray-800 p-4 rounded-lg hover:bg-gray-700 transition-colors duration-200">
              <div className="flex items-center gap-3 mb-3">
                <Smartphone className="h-5 w-5 text-green-400" />
                <span className="text-white font-medium">Fasalam Super App</span>
              </div>
              <p className="text-gray-400 text-sm mb-4 leading-relaxed">
                AI-powered IoT platform for smart farming with real-time monitoring and expert advice.
              </p>
              <div className="space-y-3">
                <a
                  href="https://play.google.com/store/apps/details?id=com.rashailagro.fasalam"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 bg-green-600 hover:bg-green-700 text-white px-4 py-3 rounded-lg text-sm font-medium transition-colors duration-200 w-full justify-center"
                >
                  <Download className="h-4 w-4" />
                  Download on Play Store
                </a>
                <a
                  href="https://play.google.com/store/apps/details?id=com.rashailagro.fasalam"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 bg-gray-600 hover:bg-gray-700 text-white px-4 py-3 rounded-lg text-sm font-medium transition-colors duration-200 w-full justify-center"
                >
                  <Download className="h-4 w-4" />
                  Download on App Store
                </a>
              </div>
            </div>
          </div>

          {/* Contact Info */}
          <div>
            <h3 className="text-lg font-semibold mb-6 text-white">Contact Us</h3>
            <div className="space-y-4">
              <div className="flex items-start gap-3">
                <Phone className="h-5 w-5 text-green-400 mt-0.5 flex-shrink-0" />
                <div>
                  <p className="text-gray-400 text-sm">Phone</p>
                  <a href="tel:+918349503619" className="text-white hover:text-green-400 transition-colors duration-200">
                    +91 83495 03619
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <Mail className="h-5 w-5 text-green-400 mt-0.5 flex-shrink-0" />
                <div>
                  <p className="text-gray-400 text-sm">Email</p>
                  <a href="mailto:rashailagro@gmail.com" className="text-white hover:text-green-400 transition-colors duration-200">
                    rashailagro@gmail.com
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-3">
                <MapPin className="h-5 w-5 text-green-400 mt-0.5 flex-shrink-0" />
                <div>
                  <p className="text-gray-400 text-sm">Address</p>
                  <p className="text-white text-sm">
                    S1, 2nd Floor, Malwa Tower, Ashok Nagar, Indore, Madhya Pradesh, India
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="border-t border-gray-800">
        <div className="max-w-7xl mx-auto px-4 py-6 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row justify-between items-center gap-4">
            <div className="flex items-center gap-6 text-sm text-gray-400">
              <span>© {new Date().getFullYear()} RashailAgro. All rights reserved.</span>
              <a href="https://bazaar.rashailagro.in/consumer-policies/privacy-policies/" target='_blank' className="hover:text-green-400 transition-colors duration-200">Privacy Policy</a>
              <a href="https://bazaar.rashailagro.in/consumer-policies/terms-of-service/" target='_blank' className="hover:text-green-400 transition-colors duration-200">Terms of Service</a>
            </div>

            <div className="flex items-center gap-6 text-sm text-gray-400">
              <span className="flex items-center gap-2">
                <Shield className="h-4 w-4 text-green-400" />
                Secure Payments
              </span>
              <span className="flex items-center gap-2">
                <Truck className="h-4 w-4 text-green-400" />
                Fast Delivery
              </span>
              <span className="flex items-center gap-2">
                <Users className="h-4 w-4 text-green-400" />
                Trusted Platform
              </span>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;