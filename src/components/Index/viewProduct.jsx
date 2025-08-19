import axios from "axios";
import React, { useEffect, useState, useCallback } from "react";
import { useAuth } from "../context/AuthContext";
import { Swiper, SwiperSlide } from "swiper/react";
import { Navigation } from "swiper/modules";
import "swiper/css";
import "swiper/css/navigation";
import api from "../../api/axiosInstance";

// داینامیک کردن آدرس‌ها با متغیرهای محیطی و مقادیر پیش‌فرض

const formatPrice = (price) => {
  if (!price || price === 0) return "رایگان";
  return new Intl.NumberFormat("fa-IR").format(price) + " تومان";
};

const parseJsonString = (str) => {
  if (!str || typeof str !== "string") return null;
  try {
    return JSON.parse(str.replace(/'/g, '"'));
  } catch (e) {
    if (typeof str === "object") return str;
    console.error("Failed to parse JSON string:", str, e);
    return null;
  }
};

const DynamicSectionsRenderer = () => {
  const [sections, setSections] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const { token } = useAuth(); // استفاده از AuthContext برای دریافت توکن

  useEffect(() => {
    const fetchSectionsData = async () => {
      try {
        setLoading(true);
        setError(null);

        // تنظیم هدر Authorization با توکن
        const config = {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        };

        const siteInfoResponse = await api.post("/");
        const siteData = siteInfoResponse.data;

        let mainOptionsArray;
        if (typeof siteData.index_options === "string") {
          mainOptionsArray = JSON.parse(siteData.index_options);
        } else {
          mainOptionsArray = siteData.index_options;
        }

        if (!Array.isArray(mainOptionsArray)) {
          throw new Error("Initial data for sections is not an array.");
        }

        const processedSections = mainOptionsArray
          .map((section) => {
            const parsedColors = parseJsonString(section.colors);
            return {
              ...section,
              colors: parsedColors || {},
            };
          })
          .filter((section) => section.title !== "تخفیف‌های طلایی");

        setSections(processedSections);
      } catch (err) {
        console.error("Error processing section definitions:", err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchSectionsData();
  }, [token]); // اضافه کردن توکن به وابستگی‌ها

  if (loading) {
    return (
      <div className="flex justify-center items-center h-screen">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-gray-900"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 border-l-4 border-red-500 text-red-700 p-4 rounded max-w-2xl mx-auto my-10">
        <p className="font-bold">خطا در بارگذاری بخش‌های اصلی</p>
        <p>{error}</p>
      </div>
    );
  }

  return (
    <div>
      {sections.map((section, index) => (
        <ProductSectionSlider key={index} sectionData={section} />
      ))}
    </div>
  );
};

const ProductSectionSlider = ({ sectionData }) => {
  const { title: sectionTitle, query, colors } = sectionData;
  const [state, setState] = useState({
    products: [],
    loading: true,
    error: null,
  });
  const { token } = useAuth(); // استفاده از AuthContext برای دریافت توکن

  const processProductData = useCallback((product) => {
    const images_url = parseJsonString(product.images_url) || [];
    const images = parseJsonString(product.images) || [];
    return {
      ...product,
      id: product.id,
      title: product.title,
      price: product.price,
      offer: product.offer,
      displayImages:
        images_url.length > 0
          ? images_url
          : images.map((img) => `$/${img}`), // استفاده از FILES_BASE_URL داینامیک
      inStock: product.InStock || product.stock || 0,
    };
  }, []);

  useEffect(() => {
    const fetchProducts = async () => {
      if (!query) {
        setState({
          error: "کوئری برای دریافت محصولات مشخص نشده است.",
          loading: false,
          products: [],
        });
        return;
      }

      setState({ loading: true, error: null, products: [] });

      try {
        const [path, queryString] = query.split("?");
        const params = new URLSearchParams(queryString);
        const paramsObject = Object.fromEntries(params.entries());

        // تنظیم هدر Authorization با توکن
        const config = {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        };

        const productsResponse = await api.get(
          `/${path.substring(1)}`,
          { params: paramsObject },
          config
        );
         console.log(productsResponse);

        if (!productsResponse.data.Status) {
          throw new Error(`خطا در دریافت محصولات بخش «${sectionTitle}»`);
        }

        const processedProducts =
          productsResponse.data.result.map(processProductData);
        setState({ products: processedProducts, loading: false, error: null });
      } catch (err) {
        setState({ error: err.message, loading: false, products: [] });
      }
    };

    fetchProducts();
  }, [query, sectionTitle, processProductData, token]); // اضافه کردن توکن به وابستگی‌ها

  if (state.loading) {
    return <div className="text-center py-20">در حال بارگذاری محصولات...</div>;
  }

  if (state.error) {
    return (
      <div className="text-center py-20 text-red-500">خطا: {state.error}</div>
    );
  }

  if (state.products.length === 0) {
    return (
      <div className="text-center py-20">
        محصولی برای «{sectionTitle}» یافت نشد.
      </div>
    );
  }

  return (
    <div
      className="py-12 px-4 sm:px-6 lg:px-8"
      style={{ backgroundColor: colors.Backgrounds || "#ffffff" }}>
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-12">
          <h2
            className="text-3xl font-bold mb-2"
            style={{ color: colors.Headings }}>
            {sectionTitle}
          </h2>
        </div>
        <Swiper
          modules={[Navigation]}
          navigation
          spaceBetween={30}
          slidesPerView={1}
          breakpoints={{
            640: { slidesPerView: 2 },
            1024: { slidesPerView: 3 },
            1280: { slidesPerView: 4 },
          }}>
          {state.products.map((product) => (
            <SwiperSlide key={product.id}>
              <ProductCard product={product} colors={colors} />
            </SwiperSlide>
          ))}
        </Swiper>
      </div>
    </div>
  );
};

const ProductCard = ({ product, colors }) => {
  const hasOffer = product.offer && product.offer > 0;
  const originalPrice = product.price;
  const discountedPrice = hasOffer
    ? originalPrice - (originalPrice * product.offer) / 100
    : originalPrice;

  return (
    <div
      className="rounded-lg shadow-md overflow-hidden h-full flex flex-col relative"
      style={{
        backgroundColor: colors.InputBackground,
        border: `1px solid ${colors.Borders}`,
      }}>
      <ProductImage product={product} />
      {hasOffer && (
        <div className="absolute top-2 right-2 bg-red-500 text-white px-2 py-1 rounded-md text-sm font-bold z-10">
          {product.offer}% تخفیف
        </div>
      )}
      <div className="p-4 flex-grow flex flex-col">
        <h3
          className="text-lg font-semibold mb-2 flex-grow"
          style={{ color: colors.Headings }}>
          {product.title}
        </h3>
        <div className="mt-2">
          {hasOffer ? (
            <div className="flex flex-col items-start">
              <span
                className="text-sm line-through opacity-60"
                style={{ color: colors.TextSecondary || colors.TextPrimary }}>
                {formatPrice(originalPrice)}
              </span>
              <span className="text-lg font-bold text-red-500">
                {formatPrice(discountedPrice)}
              </span>
            </div>
          ) : (
            <span
              className="text-lg font-bold"
              style={{ color: colors.TextPrimary }}>
              {formatPrice(originalPrice)}
            </span>
          )}
        </div>
      </div>
      <div className="p-4 pt-0">
        <button
          className="w-full py-2 px-4 rounded font-medium transition-colors duration-300"
          style={{
            backgroundColor: colors.PrimaryButton,
            color: colors.ButtonTextPrimary,
          }}
          onMouseOver={(e) =>
            (e.currentTarget.style.backgroundColor = colors.Hover)
          }
          onMouseOut={(e) =>
            (e.currentTarget.style.backgroundColor = colors.PrimaryButton)
          }>
          افزودن به سبد خرید
        </button>
      </div>
    </div>
  );
};

const ProductImage = ({ product }) => (
  <div className="relative pt-[70%] overflow-hidden">
    {product.displayImages && product.displayImages.length > 0 ? (
      <img
        src={product.displayImages[0]}
        alt={product.title}
        className="absolute top-0 left-0 w-full h-full object-cover"
        onError={(e) => {
          e.target.onerror = null;
        }}
      />
    ) : (
      <div className="absolute top-0 left-0 w-full h-full flex items-center justify-center bg-gray-200">
        <span className="text-gray-500">بدون تصویر</span>
      </div>
    )}
  </div>
);

export default DynamicSectionsRenderer;
