import React, { useState, useEffect, useContext } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { useTheme } from "../../context/ThemeContext";
import { FiSave, FiRefreshCw, FiArrowLeft } from "react-icons/fi";

const ThemeManagement = () => {
  const navigate = useNavigate();
  const { token } = useAuth();
  const { colors, setColors: setThemeColors } = useTheme();
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState(null);
  const [localColors, setLocalColors] = useState(colors);
  const [loading, setLoading] = useState(true);

  // دریافت رنگ‌های فعلی از API هنگام بارگذاری اولیه
  useEffect(() => {
    const fetchColors = async () => {
      if (!token) {
        setError("توکن احراز هویت یافت نشد. لطفاً دوباره وارد شوید.");
        setLoading(false);
        return;
      }

      setLoading(true);

      try {
        const response = await axios.post(
          "https://m8w.ir/api/v1/datop.ir/site-colors/",
          {},
          {
            headers: {
              Authorization: `Bearer ${token}`,
              "Content-Type": "application/json",
            },
          }
        );

        if (response.status === 200 && response.data.data) {
          setThemeColors(response.data.data);
          setLocalColors(response.data.data);
        } else {
          setError("خطا در دریافت رنگ‌ها از سرور");
        }
      } catch (err) {
        if (err.response?.status === 401) {
          setError("توکن منقضی شده است. لطفاً دوباره وارد شوید.");
          setTimeout(() => navigate("/login"), 3000);
        } else {
          setError(err.response?.data?.message || "خطا در دریافت رنگ‌ها");
        }
      } finally {
        setLoading(false);
      }
    };

    fetchColors();
  }, [token, setThemeColors, navigate]);

  // همگام‌سازی رنگ‌های محلی با رنگ‌های اصلی
  useEffect(() => {
    setLocalColors(colors);
  }, [colors]);

  // مدیریت تغییر رنگ‌ها
  const handleColorChange = (name, value) => {
    setLocalColors((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // ارسال رنگ‌های جدید به API
 const handleSubmit = async (e) => {
   e.preventDefault();

   if (!token) {
     setError("توکن احراز هویت یافت نشد. لطفاً دوباره وارد شوید.");
     return;
   }

   setSaving(true);
   setError(null);

   try {
     const response = await axios.post(
       "https://m8w.ir/api/v1/datop.ir/site-colors/",
       localColors,
       {
         headers: {
           Authorization: `Bearer ${token}`,
           "Content-Type": "application/json",
         },
       }
     );

     if (response.status === 200) {
       setThemeColors(localColors);
       setSuccess(true);
       setTimeout(() => setSuccess(false), 3000);
     } else {
       setError("پاسخ سرور نامعتبر است");
     }
   } catch (err) {
     if (err.response?.status === 401) {
       setError("توکن منقضی شده است. لطفاً دوباره وارد شوید.");
       setTimeout(() => navigate("/login"), 3000);
     } else {
       setError(err.response?.data?.message || "خطا در ذخیره رنگ‌ها");
     }
   } finally {
     setSaving(false);
   }
 };

  // بازگشت به رنگ‌های پیش‌فرض
  const resetToDefaults = () => {
    const defaultColors = {
      Backgrounds: "#FFFFFF",
      TextPrimary: "#333333",
      Headings: "#000000",
      Links: "#0066CC",
      Hover: "#004499",
      PrimaryButton: "#0066CC",
      SecondaryButton: "#E6E6E6",
      ButtonTextPrimary: "#FFFFFF",
      ButtonTextSecondary: "#333333",
      Borders: "#CCCCCC",
      InputBackground: "#F9F9F9",
      InputText: "#333333",
      Placeholder: "#999999",
      Success: "#28A745",
      Error: "#DC3545",
      Warning: "#FFC107",
      Info: "#17A2B8",
      Shadows: "rgba(0, 0, 0, 0.1)",
    };
    setLocalColors(defaultColors);
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
          <p className="mt-4 text-gray-600">در حال بارگذاری رنگ‌ها...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        <div className="bg-white rounded-xl shadow-md overflow-hidden">
          <div className="p-6 border-b border-gray-200">
            <div className="flex items-center justify-between">
              <div className="flex items-center">
                <button
                  onClick={() => navigate("/dashboard")}
                  className="flex items-center text-gray-500 hover:text-gray-700 mr-4">
                  <FiArrowLeft className="ml-1" />
                  بازگشت
                </button>
                <h1 className="text-2xl font-bold text-gray-800">
                  مدیریت رنگ‌ها و ظاهر سایت
                </h1>
              </div>
              <button
                onClick={resetToDefaults}
                className="flex items-center px-4 py-2 bg-gray-100 text-gray-700 rounded-lg hover:bg-gray-200 transition-colors">
                <FiRefreshCw className="ml-2" />
                بازگشت به پیش‌فرض
              </button>
            </div>
          </div>
          {success && (
            <div className="m-6 p-4 bg-green-50 text-green-700 rounded-lg">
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
                <span>
                  رنگ‌ها با موفقیت ذخیره شدند و در تمام سایت اعمال شدند.
                </span>
              </div>
            </div>
          )}
          {error && (
            <div className="m-6 p-4 bg-red-50 text-red-700 rounded-lg">
              <div className="flex items-center justify-between">
                <div className="flex items-center">
                  <svg
                    className="w-5 h-5 mr-2"
                    fill="currentColor"
                    viewBox="0 0 20 20">
                    <path
                      fillRule="evenodd"
                      d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7 4a1 1 0 11-2 0 1 1 0 012 0zm-1-9a1 1 0 00-1 1v4a1 1 0 102 0V6a1 1 0 00-1-1z"
                      clipRule="evenodd"
                    />
                  </svg>
                  <span>{error}</span>
                </div>
                <button
                  onClick={() => setError(null)}
                  className="text-red-500 hover:text-red-700">
                  <svg
                    className="w-4 h-4"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24">
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      d="M6 18L18 6M6 6l12 12"
                    />
                  </svg>
                </button>
              </div>
            </div>
          )}
          <form onSubmit={handleSubmit} className="p-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {Object.entries(localColors).map(([key, value]) => (
                <div key={key} className="mb-4">
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    {key}
                  </label>
                  <div className="flex items-center">
                    <input
                      type="color"
                      value={value}
                      onChange={(e) => handleColorChange(key, e.target.value)}
                      className="w-10 h-10 border border-gray-300 rounded cursor-pointer"
                    />
                    <input
                      type="text"
                      value={value}
                      onChange={(e) => handleColorChange(key, e.target.value)}
                      className="ml-3 flex-1 px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                    />
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-8 flex justify-end">
              <button
                type="submit"
                disabled={saving}
                className="flex items-center px-6 py-3 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50">
                {saving ? (
                  <>
                    <svg
                      className="animate-spin -ml-1 mr-2 h-4 w-4 text-white"
                      xmlns="http://www.w3.org/2000/svg"
                      fill="none"
                      viewBox="0 0 24 24">
                      <circle
                        className="opacity-25"
                        cx="12"
                        cy="12"
                        r="10"
                        stroke="currentColor"
                        strokeWidth="4"></circle>
                      <path
                        className="opacity-75"
                        fill="currentColor"
                        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                    </svg>
                    در حال ذخیره...
                  </>
                ) : (
                  <>
                    <FiSave className="ml-2" />
                    ذخیره تغییرات
                  </>
                )}
              </button>
            </div>
          </form>
          <div className="p-6 bg-gray-50 border-t border-gray-200">
            <h3 className="text-lg font-medium text-gray-800 mb-3">نکات مهم</h3>
            <ul className="text-sm text-gray-600 space-y-2">
              <li>• تغییر رنگ‌ها بلافاصله در تمام سایت اعمال می‌شود.</li>
              <li>
                • برای مشاهده بهتر تغییرات، می‌توانید از دکمه "بازگشت به
                پیش‌فرض" استفاده کنید.
              </li>
              <li>
                • تغییر رنگ‌ها ممکن است بر تجربه کاربری تأثیر بگذارد، لطفاً با
                دقت انتخاب کنید.
              </li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ThemeManagement;
