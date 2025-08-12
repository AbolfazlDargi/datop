import React, { useState, useEffect, useRef } from "react";
import axios from "axios";
import { useAuth } from "../context/AuthContext";

const parseApiData = (str) => {
  if (!str || str === "None" || str === "[]") return null;
  try {
    const fixedStr = str.replace(/'/g, '"').replace(/^"|"$/g, "");
    return JSON.parse(fixedStr);
  } catch (err) {
    console.error("Parsing error:", str);
    return null;
  }
};

const DynamicSlider = () => {
  const { token, isAuthenticated } = useAuth();
  const [slides, setSlides] = useState([]);
  const [currentSlide, setCurrentSlide] = useState(0);
  const [loading, setLoading] = useState(true);
  const [lastUpdated, setLastUpdated] = useState(null);
  const [authError, setAuthError] = useState(false);
  const pollingInterval = useRef(null);
  const prevSlidesRef = useRef([]);

  // تابع برای دریافت داده‌های اسلایدر
  const fetchSliderData = async () => {
    // اگر کاربر احراز هویت نشده یا توکن وجود ندارد، درخواست ارسال نکن
    if (!isAuthenticated || !token) {
      setAuthError(true);
      setLoading(false);
      return;
    }

    try {
      const response = await axios.post(
        "https://m8w.ir/api/v1/datop.ir/",
        {},
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
            Accept: "application/json",
          },
        }
      );

      const sliderData = parseApiData(response.data.slider);

      if (sliderData) {
        const formattedSlides = Object.entries(sliderData).map(
          ([key, value]) => ({
            id: key,
            imageUrl: `https://m8w.ir/files/${value[0]}`,
            altText: value[1] || `اسلاید ${key}`,
          })
        );

        // بررسی آیا داده‌ها تغییر کرده‌اند
        const slidesChanged =
          JSON.stringify(prevSlidesRef.current) !==
          JSON.stringify(formattedSlides);

        if (slidesChanged) {
          prevSlidesRef.current = formattedSlides;
          setSlides(formattedSlides);
          setLastUpdated(new Date());

          // اگر اسلاید فعلی از محدوده خارج شده، به اولین اسلاید برگرد
          if (currentSlide >= formattedSlides.length) {
            setCurrentSlide(0);
          }
        }
      }
    } catch (err) {
      console.error("API Error:", err);

      // بررسی خطای احراز هویت
      if (err.response && err.response.status === 401) {
        setAuthError(true);
      }
    } finally {
      setLoading(false);
    }
  };

  // دریافت اولیه داده‌ها
  useEffect(() => {
    fetchSliderData();
  }, [isAuthenticated, token]); // وابستگی به isAuthenticated و token

  // راه‌اندازی پولینگ برای بررسی تغییرات
  useEffect(() => {
    // فقط اگر کاربر احراز هویت شده باشد، پولینگ را فعال کن
    if (isAuthenticated && token) {
      // هر 10 ثانیه یکبار داده‌ها را بررسی کن
      pollingInterval.current = setInterval(() => {
        fetchSliderData();
      }, 10000);
    }

    return () => {
      if (pollingInterval.current) {
        clearInterval(pollingInterval.current);
      }
    };
  }, [isAuthenticated, token]); // وابستگی به isAuthenticated و token

  // مدیریت اسلایدهای خودکار
  useEffect(() => {
    if (slides.length > 1) {
      const interval = setInterval(() => {
        setCurrentSlide((prev) => (prev + 1) % slides.length);
      }, 5000);
      return () => clearInterval(interval);
    }
  }, [slides.length]);

  const goToSlide = (index) => {
    setCurrentSlide(index);
  };

  const goToPrevSlide = () => {
    setCurrentSlide((prev) => (prev === 0 ? slides.length - 1 : prev - 1));
  };

  const goToNextSlide = () => {
    setCurrentSlide((prev) => (prev + 1) % slides.length);
  };

  // تابع برای به‌روزرسانی دستی اسلایدرها
  const refreshSlides = () => {
    setLoading(true);
    fetchSliderData();
  };

  // تابع برای ورود مجدد کاربر
  const handleLogin = () => {
    // هدایت کاربر به صفحه لاگین
    window.location.href = "/login";
  };

  if (authError || !isAuthenticated) {
    return (
      <div className="relative w-full h-96 md:h-[500px] overflow-hidden rounded-lg shadow-lg flex items-center justify-center bg-gray-100">
        <div className="text-center p-6 bg-white rounded-lg shadow-md max-w-md">
          <div className="text-red-500 mb-4">
            <svg
              className="w-16 h-16 mx-auto"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z"
              />
            </svg>
          </div>
          <h3 className="text-xl font-bold text-gray-800 mb-2">
            خطای احراز هویت
          </h3>
          <p className="text-gray-600 mb-4">
            برای مشاهده اسلایدرها، لطفاً وارد حساب کاربری خود شوید.
          </p>
          <button
            onClick={handleLogin}
            className="px-4 py-2 bg-blue-500 text-white rounded-md hover:bg-blue-600 transition-colors">
            ورود به حساب کاربری
          </button>
        </div>
      </div>
    );
  }

  if (loading && slides.length === 0) {
    return (
      <div className="relative w-full h-96 md:h-[500px] overflow-hidden rounded-lg shadow-lg flex items-center justify-center bg-gray-100">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto"></div>
          <p className="mt-4 text-gray-600">در حال بارگذاری اسلایدرها...</p>
        </div>
      </div>
    );
  }

  if (slides.length === 0) {
    return (
      <div className="relative w-full h-96 md:h-[500px] overflow-hidden rounded-lg shadow-lg flex items-center justify-center bg-gray-100">
        <div className="text-center">
          <div className="text-gray-400 mb-4">
            <svg
              className="w-16 h-16 mx-auto"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
              />
            </svg>
          </div>
          <p className="text-gray-600">هیچ اسلایدی برای نمایش وجود ندارد</p>
          <button
            onClick={refreshSlides}
            className="mt-4 px-4 py-2 bg-blue-500 text-white rounded-md hover:bg-blue-600 transition-colors">
            تلاش مجدد
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="relative w-full h-96 md:h-[500px] overflow-hidden rounded-lg shadow-lg">
      <div className="relative h-full">
        {slides.map((slide, index) => (
          <div
            key={`${slide.id}-${index}`}
            className={`absolute inset-0 transition-opacity duration-700 ease-in-out ${
              index === currentSlide ? "opacity-100" : "opacity-0"
            }`}>
            <img
              src={slide.imageUrl}
              alt={slide.altText}
              className="w-full h-full object-cover"
              onError={(e) => {
                e.target.src =
                  "https://via.placeholder.com/1200x500?text=تصویر+موجود+نیست";
                e.target.className = "w-full h-full object-contain bg-gray-200";
              }}
              loading="lazy"
            />
          </div>
        ))}
      </div>

      {slides.length > 1 && (
        <>
          <button
            onClick={goToPrevSlide}
            className="absolute left-4 top-1/2 -translate-y-1/2 bg-white/80 hover:bg-white text-gray-800 p-2 rounded-full shadow-md transition-all"
            aria-label="اسلاید قبلی">
            <svg
              className="w-5 h-5"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M15 19l-7-7 7-7"
              />
            </svg>
          </button>
          <button
            onClick={goToNextSlide}
            className="absolute right-4 top-1/2 -translate-y-1/2 bg-white/80 hover:bg-white text-gray-800 p-2 rounded-full shadow-md transition-all"
            aria-label="اسلاید بعدی">
            <svg
              className="w-5 h-5"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor">
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M9 5l7 7-7 7"
              />
            </svg>
          </button>
        </>
      )}

      {slides.length > 1 && (
        <div className="absolute bottom-4 left-0 right-0 flex justify-center space-x-2">
          {slides.map((_, index) => (
            <button
              key={index}
              onClick={() => goToSlide(index)}
              className={`w-3 h-3 rounded-full transition-all ${
                index === currentSlide
                  ? "bg-white scale-125"
                  : "bg-white/50 hover:bg-white/70"
              }`}
              aria-label={`رفتن به اسلاید ${index + 1}`}
            />
          ))}
        </div>
      )}

      {lastUpdated && (
        <div className="absolute top-4 left-4 bg-black/50 text-white text-xs px-2 py-1 rounded">
          آخرین به‌روزرسانی: {lastUpdated.toLocaleTimeString("fa-IR")}
        </div>
      )}

      <button
        onClick={refreshSlides}
        className="absolute top-4 right-4 bg-white/80 hover:bg-white text-gray-800 p-2 rounded-full shadow-md transition-all"
        aria-label="به‌روزرسانی اسلایدرها"
        title="به‌روزرسانی اسلایدرها">
        <svg
          className="w-5 h-5"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor">
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15"
          />
        </svg>
      </button>
    </div>
  );
};

export default DynamicSlider;
