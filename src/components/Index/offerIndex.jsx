import React, { useEffect, useState, useCallback } from "react";
import { Swiper, SwiperSlide } from "swiper/react";
import { Navigation } from "swiper/modules";
import "swiper/css";
import "swiper/css/navigation";
import api from "../../api/axiosInstance"; // ✅ استفاده از instance داینامیک

const DEFAULT_COLORS = {
  Backgrounds: "#FFF8E1",
  TextPrimary: "#4E342E",
  Headings: "#F57C00",
  Links: "#FB8C00",
  Hover: "#EF6C00",
  PrimaryButton: "#F4511E",
  SecondaryButton: "#FFE0B2",
  ButtonTextPrimary: "#FFFFFF",
  ButtonTextSecondary: "#BF360C",
  Borders: "#FFCC80",
  InputBackground: "#FFF3E0",
  InputText: "#4E342E",
  Placeholder: "#A1887F",
  Success: "#43A047",
  Error: "#D32F2F",
  Warning: "#FFA000",
  Shadows: "rgba(0,0,0,0.05)",
  offer: "#E65100",
};

// ---------------- Parse API Data ----------------
const parseApiData = (str) => {
  if (!str || str === "None" || str === "[]" || str === "{}") return null;
  if (typeof str === "object") return str;

  if (typeof str === "string") {
    try {
      return JSON.parse(str);
    } catch {
      try {
        const jsonString = str
          .replace(/'/g, '"')
          .replace(/\\"/g, '"')
          .replace(/None/g, "null")
          .replace(/True/g, "true")
          .replace(/False/g, "false");

        return JSON.parse(jsonString);
      } catch (err) {
        console.error("Error parsing data:", str, err);
        return null;
      }
    }
  }

  return null;
};

// ---------------- Process Product ----------------
const processProduct = (product) => {
  const productOptions = parseApiData(product.product_options);
  const discountPercent =
    productOptions?.discount_percent || product.offer || 0;

  if (product.product_type !== 1 || discountPercent <= 0) return null;

  const discountDecimal = discountPercent / 100;
  const calculatedFinalPrice = (1 - discountDecimal) * product.price;

  return {
    id: product.id,
    title: product.title,
    price: product.price,
    final_price: calculatedFinalPrice,
    discount_percent: discountPercent,
    images_url: product.images_url || [],
    inStock: product.InStock || product.stock || 0,
    offer: discountPercent,
  };
};

// ---------------- Component ----------------
const DiscountedProductsSlider = () => {
  const [products, setProducts] = useState([]);
  const [colors, setColors] = useState(DEFAULT_COLORS);
  const [sectionTitle, setSectionTitle] = useState("پر تخفیف‌ترین‌ها");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);

      const OPTIONS_API_URL = `/`; // ✅ داینامیک
      const PRODUCTS_API_URL = `/articles/?type=product&filter_most_offer=true&limit=12&page=1`; // ✅ داینامیک

      // Fetch options and products
      const [optionsResponse, productsResponse] = await Promise.all([
        api.post(OPTIONS_API_URL),
        api.get(PRODUCTS_API_URL),
      ]);

      // ----- Process Options -----
      try {
        const indexOptions = parseApiData(optionsResponse.data.index_options);
        const discountSection = indexOptions?.find(
          (item) => item.title && item.title.includes("تخفیف")
        );

        if (discountSection?.colors) {
          const apiColors = parseApiData(discountSection.colors);
          setColors((prev) => ({ ...DEFAULT_COLORS, ...apiColors }));
        }
        if (discountSection?.title) setSectionTitle(discountSection.title);
      } catch (colorsError) {
        console.warn(
          "Could not parse component options. Using defaults.",
          colorsError
        );
      }

      // ----- Process Products -----
      if (productsResponse.data?.Status && productsResponse.data?.result) {
        const processedProducts = productsResponse.data.result
          .map(processProduct)
          .filter(Boolean);

        if (processedProducts.length === 0) {
          throw new Error("محصول تخفیف‌داری برای نمایش یافت نشد");
        }
        setProducts(processedProducts);
      } else {
        throw new Error("پاسخ API برای محصولات معتبر نبود");
      }
    } catch (err) {
      console.error("Fetch error:", err);
      setError(err.message || "خطا در دریافت اطلاعات از سرور");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const formatPrice = (price) =>
    typeof price === "number" && price > 0
      ? `${new Intl.NumberFormat("fa-IR").format(price)} تومان`
      : "رایگان";

  if (loading)
    return <div className="text-center py-12">در حال بارگذاری محصولات...</div>;
  if (error)
    return <div className="text-center py-12 text-red-500">{error}</div>;
  if (products.length === 0)
    return <div className="text-center py-12">محصول تخفیف‌داری موجود نیست</div>;

  return (
    <div style={{ backgroundColor: colors.Backgrounds }} className="py-12 px-4">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-12">
          <h2 style={{ color: colors.Headings }} className="text-3xl font-bold">
            {sectionTitle}
          </h2>
        </div>

        <Swiper
          modules={[Navigation]}
          navigation={{
            nextEl: ".swiper-button-next-custom",
            prevEl: ".swiper-button-prev-custom",
          }}
          spaceBetween={30}
          slidesPerView={1}
          breakpoints={{
            640: { slidesPerView: 2 },
            768: { slidesPerView: 3 },
            1280: { slidesPerView: 4 },
          }}>
          {products.map((product) => (
            <SwiperSlide key={product.id}>
              <div
                style={{
                  backgroundColor: colors.Backgrounds,
                  border: `1px solid ${colors.Borders}`,
                  boxShadow: `0 4px 6px ${colors.Shadows}`,
                }}
                className="rounded-lg overflow-hidden h-full flex flex-col group">
                <div className="relative pt-[70%] overflow-hidden">
                  {product.images_url?.[0] ? (
                    <img
                      src={product.images_url[0]}
                      alt={product.title}
                      className="absolute top-0 left-0 w-full h-full object-cover transition-transform duration-300 group-hover:scale-110"
                      loading="lazy"
                    />
                  ) : (
                    <div
                      style={{ backgroundColor: colors.InputBackground }}
                      className="absolute top-0 left-0 w-full h-full flex items-center justify-center">
                      <span style={{ color: colors.Placeholder }}>
                        بدون تصویر
                      </span>
                    </div>
                  )}
                  <div
                    style={{
                      backgroundColor: colors.offer,
                      color: colors.ButtonTextPrimary,
                    }}
                    className="absolute top-2 left-2 px-3 py-1 rounded-full text-sm font-bold shadow-lg">
                    {`%${product.offer}`}
                  </div>
                </div>

                <div className="p-4 flex-grow flex flex-col">
                  <h3
                    style={{ color: colors.Headings }}
                    className="text-lg font-semibold mb-2 flex-grow">
                    {product.title}
                  </h3>

                  <div className="mt-auto">
                    <div className="flex justify-between items-center mb-2">
                      <span
                        style={{ color: colors.TextPrimary }}
                        className="text-sm line-through opacity-70">
                        {formatPrice(product.price)}
                      </span>
                    </div>
                    <div className="flex justify-between items-center mb-4">
                      <span
                        style={{ color: colors.Success }}
                        className="font-bold text-xl">
                        {formatPrice(product.final_price)}
                      </span>
                    </div>

                    <div
                      style={{ color: colors.TextPrimary }}
                      className="text-sm">
                      موجودی:{" "}
                      <span
                        style={{
                          color:
                            product.inStock > 0 ? colors.Success : colors.Error,
                        }}>
                        {product.inStock > 0
                          ? `${product.inStock} عدد`
                          : "ناموجود"}
                      </span>
                    </div>
                  </div>
                </div>

                <div
                  style={{ borderColor: colors.Borders }}
                  className="border-t p-4 hover:opacity-90">
                  <button
                    style={{
                      backgroundColor:
                        product.inStock > 0
                          ? colors.PrimaryButton
                          : colors.Error,
                      color: colors.ButtonTextPrimary,
                      opacity: product.inStock > 0 ? 1 : 0.6,
                    }}
                    className="w-full py-2 rounded-lg font-medium transition-colors hover:bg-opacity-90"
                    disabled={product.inStock === 0}>
                    {product.inStock > 0 ? " خرید افزودن به سبد " : "ناموجود"}
                  </button>
                </div>
              </div>
            </SwiperSlide>
          ))}
        </Swiper>
      </div>
    </div>
  );
};

export default DiscountedProductsSlider;
