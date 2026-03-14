// src/components/layout/Footer.tsx
import { Link } from "react-router-dom";
import { Heart } from "lucide-react";

const Footer = () => {
  return (
    <footer className="bg-gray-900 text-white py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center">
          <div className="flex justify-center items-center mb-6">
            <div className="bg-gradient-to-r from-pink-500 to-rose-400 p-3 rounded-xl">
              <Heart className="h-8 w-8 text-white" />
            </div>
            <span className="ml-3 text-2xl font-bold">TenHours</span>
          </div>
          <p className="text-gray-400 mb-6">
            Empowering women with premium feminine care products since 2024
          </p>
          <div className="mt-8 flex justify-center space-x-6 text-gray-400">
                    <Link to="/about" className="hover:text-white">About Us</Link>
                    <Link to="/contact" className="hover:text-white">Contact</Link>
                    <Link to="/terms-of-service" className="hover:text-white">Terms of Service</Link>
                    <Link to="/privacy-policy" className="hover:text-white">Privacy Policy</Link>
                    <Link to="/refund-policy" className="hover:text-white">Refund Policy</Link>
                </div>
          <div className="border-t border-gray-800 pt-6">
            <p className="text-gray-500">
              © {new Date().getFullYear()} TenHours. All rights reserved. Made with ❤️ for women everywhere.
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;