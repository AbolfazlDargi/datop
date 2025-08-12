// src/components/dashboard/HeaderDashboard.js (اصلاح شده)
import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import HomeIcon from "../../svg/Home-02.svg"; // تغییر نام برای خوانایی بهتر
import MenuDashboard from "./MenuDashboard";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const HeaderDashboard = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const navigate = useNavigate();
  const { user, logout } = useAuth(); // استفاده از useAuth برای دسترسی به اطلاعات کاربر

  const toggleMenu = () => {
    setIsMenuOpen(!isMenuOpen);
  };

  const goToHome = () => {
    navigate("/");
  };

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  const backdropVariants = {
    hidden: { opacity: 0 },
    visible: { opacity: 0.6, transition: { duration: 0.3 } },
    exit: { opacity: 0, transition: { duration: 0.3 } },
  };

  const menuVariants = {
    hidden: {
      x: "100%",
      transition: { type: "spring", damping: 25, stiffness: 200 },
    },
    visible: {
      x: 0,
      transition: { type: "spring", damping: 25, stiffness: 200 },
    },
    exit: {
      x: "100%",
      transition: { type: "spring", damping: 25, stiffness: 200 },
    },
  };

  return (
    <div className="sticky top-0 z-40 bg-gradient-to-r from-indigo-600 to-purple-600 shadow-xl">
      <div className="max-w-full mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          <div className="flex-shrink-0 flex items-center">
            <button
              className="p-2 rounded-lg bg-white/10 hover:bg-white/20 transition-colors duration-300"
              onClick={goToHome}>
              <img src={HomeIcon} alt="home" className="h-6 w-6 text-white" />
            </button>
            <div className="mr-4">
              <h1 className="text-white text-xl font-bold ml-4">داشبورد</h1>
              {user && (
                <p className="text-white/80 text-sm ml-5">
                  خوش آمدی
                </p>
              )}
            </div>
          </div>
          <div className="flex items-center">
            <button
              onClick={toggleMenu}
              className="p-2 rounded-lg bg-white/10 hover:bg-white/20 transition-colors duration-300 focus:outline-none focus:ring-2 focus:ring-white focus:ring-opacity-50"
              aria-label="Toggle menu">
              <div className="relative w-6 h-6">
                <span
                  className={`absolute top-1 left-0 w-6 h-0.5 bg-white transition-all duration-300 ${
                    isMenuOpen ? "rotate-45 top-3" : ""
                  }`}></span>
                <span
                  className={`absolute top-3 left-0 w-6 h-0.5 bg-white transition-all duration-300 ${
                    isMenuOpen ? "opacity-0" : "opacity-100"
                  }`}></span>
                <span
                  className={`absolute top-5 left-0 w-6 h-0.5 bg-white transition-all duration-300 ${
                    isMenuOpen ? "-rotate-45 top-3" : ""
                  }`}></span>
              </div>
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu */}
      <AnimatePresence>
        {isMenuOpen && (
          <div className="fixed inset-0 z-50">
            {/* Backdrop */}
            <motion.div
              className="absolute inset-0 bg-black"
              initial="hidden"
              animate="visible"
              exit="exit"
              variants={backdropVariants}
              onClick={toggleMenu}
            />

            {/* Menu Panel */}
            <motion.div
              className="absolute right-0 top-0 h-full w-80 max-w-full bg-white shadow-2xl"
              initial="hidden"
              animate="visible"
              exit="exit"
              variants={menuVariants}>
              <div className="h-full flex flex-col">
                <div className="flex items-center justify-between p-4 border-b border-gray-200">
                  <h2 className="text-xl font-bold text-gray-800">منو</h2>
                  <button
                    onClick={toggleMenu}
                    className="p-2 rounded-full hover:bg-gray-100 transition-colors duration-300"
                    aria-label="Close menu">
                    <svg
                      className="h-6 w-6 text-gray-600"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor">
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M6 18L18 6M6 6l12 12"
                      />
                    </svg>
                  </button>
                </div>

                <div className="flex-1 overflow-y-auto">
                  <MenuDashboard onClose={toggleMenu} />
                </div>

                <div className="p-4 border-t border-gray-200">
                  <button
                    onClick={handleLogout}
                    className="w-full py-2 px-4 bg-red-500 hover:bg-red-600 text-white rounded-lg transition-colors duration-300">
                    خروج از حساب کاربری
                  </button>
                </div>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default HeaderDashboard;
