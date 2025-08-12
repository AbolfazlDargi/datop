import React, { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { FiUser, FiMapPin, FiLogOut, FiEdit } from "react-icons/fi";

const DashboardHome = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, logout } = useAuth();
  const [successMessage, setSuccessMessage] = useState(null);

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const handleEditProfile = () => {
    navigate("/dashboard/profile");
  };

  useEffect(() => {
    if (location.state?.successMessage) {
      setSuccessMessage(location.state.successMessage);
      const timer = setTimeout(() => {
        setSuccessMessage(null);
      }, 3000);
      return () => clearTimeout(timer);
    }
  }, [location.state]);

  return (
    <div className="max-w-4xl mx-auto p-6">
      {successMessage && (
        <div className="mb-6 p-4 bg-green-50 text-green-700 rounded-lg">
          <div className="flex items-center">
            <svg
              className="w-5 h-5 mr-2"
              fill="currentColor"
              viewBox="0 0 20 20">
              <path
                fillRule="evenodd"
                d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                clipRule="evenodd"
              />
            </svg>
            <span>{successMessage}</span>
          </div>
        </div>
      )}

      <div className="bg-white rounded-lg shadow-md p-6">
        <div className="flex justify-between items-center mb-6">
          <h1 className="text-2xl font-bold text-gray-800">داشبورد کاربری</h1>
          <div className="flex items-center space-x-2">
            <span className="text-gray-600">خوش آمدید،</span>
            <span className="font-semibold text-indigo-600">
              {user?.name || "کاربر گرامی"}
            </span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-blue-50 p-6 rounded-lg border border-blue-100">
            <div className="flex items-center mb-4">
              <FiUser className="text-blue-600 text-xl mr-2" />
              <h2 className="text-lg font-semibold text-blue-800">
                اطلاعات کاربری
              </h2>
            </div>

            <div className="space-y-3">
              <div className="flex">
                <span className="font-medium text-gray-700 w-24">
                  شماره تلفن:
                </span>
                <span className="text-gray-600">
                  {user?.phone || "ثبت نشده"}
                </span>
              </div>

              <div className="flex">
                <span className="font-medium text-gray-700 w-24">نام:</span>
                <span className="text-gray-600">
                  {user?.name || "ثبت نشده"}
                </span>
              </div>

              <div className="flex">
                <span className="font-medium text-gray-700 w-24">کشور:</span>
                <span className="text-gray-600">
                  {user?.country || "ثبت نشده"}
                </span>
              </div>

              <div className="flex">
                <span className="font-medium text-gray-700 w-24">استان:</span>
                <span className="text-gray-600">
                  {user?.province || "ثبت نشده"}
                </span>
              </div>

              <div className="flex">
                <span className="font-medium text-gray-700 w-24">شهر:</span>
                <span className="text-gray-600">
                  {user?.city || "ثبت نشده"}
                </span>
              </div>
            </div>
          </div>

          <div className="bg-green-50 p-6 rounded-lg border border-green-100">
            <div className="flex items-center mb-4">
              <FiMapPin className="text-green-600 text-xl mr-2" />
              <h2 className="text-lg font-semibold text-green-800">
                عملیات سریع
              </h2>
            </div>

            <div className="space-y-4">
              <button
                onClick={handleEditProfile}
                className="w-full flex items-center justify-center bg-indigo-600 hover:bg-indigo-700 text-white py-3 px-4 rounded-lg transition duration-300">
                <FiEdit className="ml-2" />
                ویرایش پروفایل
              </button>

              <button
                onClick={handleLogout}
                className="w-full flex items-center justify-center bg-red-600 hover:bg-red-700 text-white py-3 px-4 rounded-lg transition duration-300">
                <FiLogOut className="ml-2" />
                خروج از حساب کاربری
              </button>
            </div>
          </div>
        </div>

        <div className="mt-8 bg-yellow-50 p-6 rounded-lg border border-yellow-100">
          <h2 className="text-lg font-semibold text-yellow-800 mb-3">
            نکات مهم
          </h2>
          <ul className="list-disc list-inside text-gray-600 space-y-2">
            <li>برای حفظ امنیت حساب کاربری، اطلاعات خود را به‌روز نگه دارید</li>
            <li>
              در صورت مشاهده هرگونه فعالیت مشکوک، فوراً رمز عبور خود را تغییر
              دهید
            </li>
            <li>
              از اشتراک‌گذاری اطلاعات حساب کاربری خود با دیگران خودداری کنید
            </li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default DashboardHome;
