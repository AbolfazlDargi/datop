import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import api from "../../api";
import axios from "axios";

const UserProfile = () => {
  const [userData, setUserData] = useState({
    phone: "",
    name: "",
    country: "",
    province: "",
    city: "",
    image: "",
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [imagePreview, setImagePreview] = useState(null);
  const navigate = useNavigate();
  const { user, token, logout, isAuthenticated, updateUser } = useAuth();

  useEffect(() => {
    console.log("وضعیت احراز هویت:", isAuthenticated);
    console.log("توکن:", token);
    console.log("اطلاعات کاربر:", user);

    if (!isAuthenticated || !token) {
      setError("توکن احراز هویت یافت نشد. لطفاً وارد شوید.");
      setLoading(false);
      setTimeout(() => {
        navigate("/login");
      }, 2000);
      return;
    }

    if (user) {
      setUserData({
        phone: user.phone || "",
        name: user.name || "",
        country: user.country || "",
        province: user.province || "",
        city: user.city || "",
        image: user.image || "",
      });
      if (user.image) {
        setImagePreview(user.image);
      }
      setLoading(false);
    } else {
      setError("اطلاعات کاربر یافت نشد.");
      setLoading(false);
    }
  }, [user, isAuthenticated, token, navigate]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setUserData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      // Check file size (limit to 5MB)
      if (file.size > 5 * 1024 * 1024) {
        setError("حجم تصویر نباید بیشتر از 5 مگابایت باشد");
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result);
        setUserData((prev) => ({
          ...prev,
          image: reader.result,
        }));
      };
      reader.readAsDataURL(file);
    }
  };

  const validateForm = () => {
    if (!userData.name.trim()) {
      setError("نام و نام خانوادگی را وارد کنید");
      return false;
    }
    if (!userData.country.trim()) {
      setError("کشور را وارد کنید");
      return false;
    }
    if (!userData.province.trim()) {
      setError("استان را وارد کنید");
      return false;
    }
    if (!userData.city.trim()) {
      setError("شهر را وارد کنید");
      return false;
    }
    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) {
      return;
    }

    // Check token validity
    if (!token || !isAuthenticated) {
      setError("توکن احراز هویت نامعتبر است. لطفاً مجدداً وارد شوید.");
      setTimeout(() => {
        logout();
        navigate("/login");
      }, 2000);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      // آماده‌سازی داده‌های ارسالی به صورت JSON (مثل curl موفق)
      const updateData = {
        phone: userData.phone,
        name: userData.name,
        country: userData.country,
        province: userData.province,
        city: userData.city,
        image: userData.image || user.image || "user-default.png",
      };

      console.log("داده‌های ارسالی:", updateData);
      console.log("توکن ارسالی:", token);

      // استفاده از api instance به جای axios مستقیم
      const response = await axios.post(
        "https://m8w.ir/api/v1/datop.ir/user_update ",
        updateData,
        {
          headers: {
            accept: "application/json",
            "Content-Type": "application/json",
          },
          timeout: 30000,
        }
      );

      console.log("پاسخ سرور:", response.data);

      if (response.status === 200 && response.data.message) {
        const updatedUser = {
          ...user,
          name: userData.name,
          country: userData.country,
          province: userData.province,
          city: userData.city,
          image: imagePreview || user.image,
        };

        updateUser(updatedUser);
        setUserData(updatedUser);
        setSuccess(true);
        setIsEditing(false);
        setTimeout(() => setSuccess(false), 3000);
      } else {
        setError("پاسخ سرور نامعتبر است");
      }
    } catch (err) {
      console.error("خطا در به‌روزرسانی:", err);
      console.error("جزئیات خطا:", err.response?.data);

      if (err.code === "ECONNABORTED" && err.message.includes("timeout")) {
        setError(
          "زمان درخواست به پایان رسید. لطفاً اتصال اینترنت خود را بررسی کرده و دوباره تلاش کنید."
        );
      } else if (err.response?.status === 401) {
        setError(
          "توکن منقضی شده است. لطفاً صفحه را رفرش کرده و دوباره وارد شوید."
        );
        setTimeout(() => {
          logout();
          navigate("/login");
        }, 3000);
      } else if (err.response?.status === 413) {
        setError("حجم تصویر بسیار بزرگ است. لطفاً تصویر کوچکتری انتخاب کنید.");
      } else if (err.response?.data?.message) {
        setError(err.response.data.message);
      } else if (err.response?.data?.detail) {
        setError(err.response.data.detail);
      } else if (err.message) {
        setError(err.message);
      } else {
        setError("خطا در به‌روزرسانی اطلاعات");
      }
    } finally {
      setLoading(false);
    }
  };

  // بقیه کد بدون تغییر...

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-md mx-auto bg-white rounded-xl shadow-md overflow-hidden md:max-w-2xl">
        <div className="p-8">
          <div className="text-center mb-8">
            <h2 className="text-2xl font-bold text-gray-800">پروفایل کاربری</h2>
            <p className="mt-2 text-gray-600">اطلاعات خود را مدیریت کنید</p>
          </div>

          {error && (
            <div className="mb-6 p-4 bg-red-50 text-red-700 rounded-lg">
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

          {success && (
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
                <span>اطلاعات با موفقیت به‌روزرسانی شد!</span>
              </div>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="flex justify-center">
              <div className="relative">
                {imagePreview ? (
                  <img
                    src={imagePreview}
                    alt="پروفایل"
                    className="w-24 h-24 rounded-full object-cover border-4 border-white shadow-md"
                  />
                ) : (
                  <div className="w-24 h-24 rounded-full bg-gray-200 flex items-center justify-center border-4 border-white shadow-md">
                    <span className="text-gray-500 text-2xl">
                      {userData.name ? userData.name.charAt(0) : "?"}
                    </span>
                  </div>
                )}
                {isEditing && (
                  <label className="absolute bottom-0 right-0 bg-indigo-600 rounded-full p-2 cursor-pointer shadow-md hover:bg-indigo-700 transition-colors">
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      className="h-4 w-4 text-white"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor">
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z"
                      />
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M15 13a3 3 0 11-6 0 3 3 0 016 0z"
                      />
                    </svg>
                    <input
                      type="file"
                      className="hidden"
                      accept="image/*"
                      onChange={handleImageChange}
                    />
                  </label>
                )}
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  شماره تلفن
                </label>
                <div className="w-full px-4 py-2 bg-gray-50 border border-gray-200 rounded-lg">
                  {userData.phone || "ثبت نشده"}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  نام و نام خانوادگی
                </label>
                {isEditing ? (
                  <input
                    type="text"
                    name="name"
                    value={userData.name || ""}
                    onChange={handleChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition"
                    required
                  />
                ) : (
                  <div className="w-full px-4 py-2 bg-gray-50 border border-gray-200 rounded-lg">
                    {userData.name || "ثبت نشده"}
                  </div>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  کشور
                </label>
                {isEditing ? (
                  <input
                    type="text"
                    name="country"
                    value={userData.country || ""}
                    onChange={handleChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition"
                    required
                  />
                ) : (
                  <div className="w-full px-4 py-2 bg-gray-50 border border-gray-200 rounded-lg">
                    {userData.country || "ثبت نشده"}
                  </div>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  استان
                </label>
                {isEditing ? (
                  <input
                    type="text"
                    name="province"
                    value={userData.province || ""}
                    onChange={handleChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition"
                    required
                  />
                ) : (
                  <div className="w-full px-4 py-2 bg-gray-50 border border-gray-200 rounded-lg">
                    {userData.province || "ثبت نشده"}
                  </div>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  شهر
                </label>
                {isEditing ? (
                  <input
                    type="text"
                    name="city"
                    value={userData.city || ""}
                    onChange={handleChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition"
                    required
                  />
                ) : (
                  <div className="w-full px-4 py-2 bg-gray-50 border border-gray-200 rounded-lg">
                    {userData.city || "ثبت نشده"}
                  </div>
                )}
              </div>
            </div>

            <div className="flex space-x-4 pt-4">
              {isEditing ? (
                <>
                  <button
                    type="submit"
                    disabled={loading}
                    className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-4 rounded-lg transition duration-300 disabled:opacity-50">
                    {loading ? "در حال ذخیره..." : "ذخیره تغییرات"}
                  </button>
                  <button
                    type="button"
                    onClick={() => setIsEditing(false)}
                    className="flex-1 bg-gray-200 hover:bg-gray-300 text-gray-800 font-medium py-2 px-4 rounded-lg transition duration-300">
                    انصراف
                  </button>
                </>
              ) : (
                <button
                  type="button"
                  onClick={() => setIsEditing(true)}
                  className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-2 px-4 rounded-lg transition duration-300">
                  ویرایش پروفایل
                </button>
              )}
            </div>
          </form>

          <div className="mt-8 pt-6 border-t border-gray-200">
            <div className="bg-blue-50 p-4 rounded-lg">
              <h3 className="font-medium text-blue-800 mb-2">نکات امنیتی</h3>
              <ul className="text-sm text-blue-600 space-y-1">
                <li>• اطلاعات شما به صورت امن ذخیره می‌شود</li>
                <li>
                  • در صورت مشاهده هرگونه فعالیت مشکوک، فوراً رمز عبور خود را
                  تغییر دهید
                </li>
                <li>
                  • از اشتراک‌گذاری اطلاعات حساب کاربری خود با دیگران خودداری
                  کنید
                </li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default UserProfile;
