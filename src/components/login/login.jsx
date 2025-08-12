import React, { useState, useEffect } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { motion } from "framer-motion";
import { FiSmartphone, FiLock, FiArrowLeft } from "react-icons/fi";

const LoginPage = () => {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState("");
  const [step, setStep] = useState(1);
  const [message, setMessage] = useState("");
  const [timeLeft, setTimeLeft] = useState(0);
  const [loading, setLoading] = useState(false);
  const [countdownActive, setCountdownActive] = useState(false);
  const [originalPhone, setOriginalPhone] = useState("");
  const domain = "datop.ir";

  useEffect(() => {
    let timer;
    if (timeLeft > 0 && countdownActive) {
      timer = setTimeout(() => setTimeLeft(timeLeft - 1), 1000);
    } else if (timeLeft === 0) {
      setCountdownActive(false);
    }
    return () => clearTimeout(timer);
  }, [timeLeft, countdownActive]);

  const handleSendOtp = async () => {
    if (!/^(9\d{9})$/.test(phone)) {
      setMessage("شماره موبایل معتبر نیست. (مثال: 9123456789)");
      return;
    }
    setLoading(true);
    setMessage("");
    try {
      const response = await fetch("https://m8w.ir/api/v1/datop.ir/login/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone: phone }), // ارسال بدون صفر
      });
      const data = await response.json();
      
      if (response.ok && data.Message) {
        setMessage(data.Message);
        setStep(2);
        setTimeLeft(data.time || 120);
        setCountdownActive(true);
        setOriginalPhone(phone); // ذخیره شماره بدون صفر برای ارسال در مرحله بعد
      } else {
        setMessage(data.Message || "خطا در ارسال کد");
      }
    } catch (error) {
      setMessage("خطا در ارتباط با سرور");
    } finally {
      setLoading(false);
    }
  };

  // در تابع handleVerifyOtp
  const handleVerifyOtp = async () => {
    if (!/^\d{4,6}$/.test(otp)) {
      setMessage("کد وارد شده معتبر نیست");
      return;
    }
    setLoading(true);
    setMessage("");
    try {
      const response = await fetch("https://m8w.ir/api/v1/datop.ir/otp/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          code: otp,
          phone: originalPhone,
          domain,
        }),
      });
      const data = await response.json();
      console.log(data);
      
      if (response.ok && data.Status) {
        // استخراج توکن JWT از بخش cookie
        const token = data.cookie?.value;

        if (!token) {
          setMessage("خطا در دریافت توکن احراز هویت");
          return;
        }

        // ذخیره توکن و اطلاعات کاربر
        login(data.user, token);
        setMessage("ورود با موفقیت انجام شد.");
        setTimeout(() => navigate("/dashboard", { replace: true }), 1500);
      } else {
        setMessage(data.Message || "کد وارد شده نادرست است");
      }
    } catch (error) {
      setMessage("خطا در تأیید کد");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-indigo-50 to-purple-50 p-2">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className="bg-white rounded-2xl shadow-2xl w-full max-w-5xl max-h-5xl   overflow-hidden">
        <div className="flex flex-col md:flex-row">
          <div className="w-full md:w-1/2 bg-gradient-to-br from-indigo-500 to-purple-600 p-10 text-white flex flex-col justify-center">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.3 }}>
              <h2 className="text-4xl font-bold mb-4">به دیتاپ خوش آمدید</h2>
              <p className="mb-8 text-2xl opacity-90">
                با ورود به حساب کاربری خود از تمامی امکانات بهره مند شوید
              </p>
            </motion.div>
          </div>
          <div className="w-full md:w-1/2 p-10">
            <div className="text-center mb-8">
              <motion.h1
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.1 }}
                className="text-3xl font-bold text-gray-800 mb-2">
                {step === 1 ? "ورود / ثبت نام" : "تایید هویت"}
              </motion.h1>
              <motion.p
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.2 }}
                className="text-gray-500">
                {step === 1
                  ? "برای ادامه لطفا شماره موبایل خود را وارد کنید"
                  : "کد تایید ارسال شده به شماره موبایل را وارد نمایید"}
              </motion.p>
            </div>
            {step === 2 && (
              <button
                onClick={() => setStep(1)}
                className="flex items-center text-sm text-indigo-500 hover:text-indigo-600 mb-6 transition-colors">
                <FiArrowLeft className="ml-1" />
                تغییر شماره موبایل
              </button>
            )}
            <motion.div
              key={step}
              initial={{ opacity: 0, x: step === 1 ? -20 : 20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.3 }}>
              {step === 1 ? (
                <div className="space-y-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      شماره موبایل
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none text-gray-400">
                        <FiSmartphone className="text-xl" />
                      </div>
                      <input
                        type="tel"
                        className="w-full px-4 py-4 rounded-lg border border-gray-200 focus:ring-2 focus:ring-indigo-200 focus:border-indigo-400 transition-all text-lg"
                        placeholder="مثال: 9123456789"
                        value={phone}
                        onChange={(e) => {
                          // فقط اجازه ورود اعداد را بده
                          const value = e.target.value.replace(/\D/g, "");
                          // حداکثر 10 رقم بگیر
                          if (value.length <= 10) {
                            setPhone(value);
                          }
                        }}
                        dir="ltr"
                        maxLength={10}
                      />
                    </div>
                    <p className="text-xs text-gray-500 mt-1">
                      لطفاً شماره موبایل را بدون صفر وارد کنید
                    </p>
                  </div>
                  <button
                    onClick={handleSendOtp}
                    disabled={loading || phone.length !== 10}
                    className={`w-full py-4 rounded-lg text-white font-medium flex items-center justify-center ${
                      loading || phone.length !== 10
                        ? "bg-indigo-400 cursor-not-allowed"
                        : "bg-indigo-500 hover:bg-indigo-600"
                    } transition-colors shadow-md hover:shadow-indigo-100 text-lg`}>
                    {loading ? (
                      <>
                        <svg
                          className="animate-spin -ml-1 mr-2 h-5 w-5 text-white"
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
                        در حال ارسال...
                      </>
                    ) : (
                      "دریافت کد تایید"
                    )}
                  </button>
                </div>
              ) : (
                <div className="space-y-6">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                      کد تایید
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 right-0 flex items-center pr-3 pointer-events-none text-gray-400">
                        <FiLock className="text-xl" />
                      </div>
                      <input
                        type="text"
                        className="w-full px-4 py-4 pl-14 rounded-lg border border-gray-200 focus:ring-2 focus:ring-indigo-200 focus:border-indigo-400 transition-all text-lg"
                        placeholder="کد ۴-۶ رقمی"
                        value={otp}
                        onChange={(e) => {
                          // فقط اجازه ورود اعداد را بده
                          const value = e.target.value.replace(/\D/g, "");
                          setOtp(value);
                        }}
                        dir="ltr"
                        maxLength={6}
                      />
                    </div>
                    {timeLeft > 0 ? (
                      <p className="text-sm text-gray-500 mt-2">
                        کد تا {timeLeft} ثانیه دیگر معتبر است
                      </p>
                    ) : (
                      <button
                        onClick={handleSendOtp}
                        className="text-sm text-indigo-500 hover:text-indigo-600 mt-2 transition-colors">
                        ارسال مجدد کد
                      </button>
                    )}
                  </div>
                  <button
                    onClick={handleVerifyOtp}
                    disabled={loading || otp.length < 4}
                    className={`w-full py-4 rounded-lg text-white font-medium flex items-center justify-center ${
                      loading || otp.length < 4
                        ? "bg-indigo-400 cursor-not-allowed"
                        : "bg-indigo-500 hover:bg-indigo-600"
                    } transition-colors shadow-md hover:shadow-indigo-100 text-lg`}>
                    {loading ? (
                      <>
                        <svg
                          className="animate-spin -ml-1 mr-2 h-5 w-5 text-white"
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
                        در حال بررسی...
                      </>
                    ) : (
                      "تایید و ورود"
                    )}
                  </button>
                  <div className="bg-blue-50 p-4 rounded-lg border border-blue-100">
                    <h3 className="font-medium text-blue-800 mb-2">
                      راهنمای کد تایید
                    </h3>
                    <p className="text-sm text-blue-600">
                      کد تایید به شماره {phone} ارسال شده است. لطفا آن را در
                      فیلد بالا وارد کنید. در صورت عدم دریافت کد، گزینه ارسال
                      مجدد را انتخاب کنید.
                    </p>
                  </div>
                </div>
              )}
            </motion.div>
            {message && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className={`mt-6 p-4 rounded-lg text-center text-sm ${
                  message.includes("موفقیت")
                    ? "bg-green-50 text-green-600 border border-green-100"
                    : "bg-red-50 text-red-600 border border-red-100"
                }`}>
                {message}
              </motion.div>
            )}
            <div className="mt-8 pt-6 border-t border-gray-100 text-center text-sm text-gray-500">
              <p>
                {/* با ورود یا ثبت نام، با{" "}
                <a href="#" className="text-indigo-500 hover:underline">
                  شرایط و قوانین
                </a>{" "}
                موافقت می‌کنید */}
              </p>
            </div>
          </div>
        </div>
      </motion.div>
    </div>
  );
};

export default LoginPage;
