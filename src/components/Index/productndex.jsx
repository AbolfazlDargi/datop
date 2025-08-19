import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  FaShoppingCart,
  FaArrowLeft,
  FaArrowRight,
  FaBox,
  FaEye,
  FaTag,
  FaFolder,
  FaStar,
} from "react-icons/fa";
import api from "../../api/axiosInstance"; // ✅ استفاده از instance

const ProductList = () => {
  const [products, setProducts] = useState([]);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 12,
    total: 0,
    next_page: null,
    prev_page: null,
  });
  const [colors, setColors] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const parseJsonString = (str) => {
    if (
      !str ||
      typeof str !== "string" ||
      str === "None" ||
      str === "[]" ||
      str === "{}"
    )
      return null;
    try {
      let fixedStr = str
        .replace(/'/g, '"')
        .replace(/^"|"$/g, "")
        .replace(/\\"/g, '"')
        .replace(/None/g, "null")
        .replace(/\\u([\d\w]{4})/gi, (match, grp) =>
          String.fromCharCode(parseInt(grp, 16))
        );
      return JSON.parse(fixedStr);
    } catch (e) {
      console.error("Error parsing JSON:", e, "String:", str);
      return null;
    }
  };

  const formatPrice = (price) => {
    return new Intl.NumberFormat("fa-IR").format(price) + " تومان";
  };

  const handlePageChange = (page) => {
    setPagination((prev) => ({ ...prev, page }));
  };

  const handleAddToCart = (e, product) => {
    e.stopPropagation();
    alert(`محصول "${product.title}" به سبد خرید اضافه شد!`);
  };

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        setError(null);

        // ✅ اطلاعات سایت و رنگ‌ها
        const siteResponse = await api.post("/");
        const siteData = siteResponse.data;

        if (siteData?.site_colors) {
          const parsedColors = parseJsonString(siteData.site_colors);
          if (parsedColors) {
            setColors({
              backgrounds: parsedColors.Backgrounds,
              textPrimary: parsedColors.TextPrimary,
              headings: parsedColors.Headings,
              links: parsedColors.Links,
              primaryButton: parsedColors.PrimaryButton,
              secondaryButton: parsedColors.SecondaryButton,
              buttonTextPrimary: parsedColors.ButtonTextPrimary,
              borders: parsedColors.Borders,
              success: parsedColors.Success,
              error: parsedColors.Error,
              cardBg: parsedColors.CardBackground,
              shadow: parsedColors.Shadows,
              categoryBg: parsedColors.CategoryBackground,
              categoryText: parsedColors.CategoryText,
              categoryImageBg: parsedColors.CategoryImageBackground,
            });
          }
        }

        // ✅ دریافت محصولات
        const productsResponse = await api.get(
          `/articles/?type=product&limit=${pagination.limit}&page=${pagination.page}`
        );

        if (productsResponse.data?.Status) {
          const processedProducts = productsResponse.data.result
            .map((product) => {
              if (!product.title || product.title.includes("نمونه آزمایشی"))
                return null;

              const price = parseFloat(product.price) || 0;
              const offer = parseFloat(product.offer) || 0;
              const finalPrice =
                offer > 0 && price > 0
                  ? Math.round(price * (1 - offer / 100))
                  : price;

              const productOptions =
                parseJsonString(product.product_options) || {};
              productOptions.title = productOptions.title || product.title;
              productOptions.price = price;
              productOptions.offer = offer;
              productOptions.final_price = finalPrice;

              return {
                ...product,
                images_url: Array.isArray(product.images_url)
                  ? product.images_url
                  : parseJsonString(product.images_url) || [],
                tags_list: parseJsonString(product.tags_list) || [],
                customSettings: parseJsonString(product.customSettings) || [],
                product_options: productOptions,
              };
            })
            .filter(Boolean);

          setProducts(processedProducts);
          setPagination({
            page: productsResponse.data.pagination.page,
            limit: productsResponse.data.pagination.limit,
            total: productsResponse.data.total,
            next_page: productsResponse.data.pagination.next_page,
            prev_page: productsResponse.data.pagination.prev_page,
          });
        } else {
          throw new Error("فرمت داده‌های محصولات نامعتبر است");
        }
      } catch (err) {
        console.error("Error fetching data:", err);
        setError("خطا در دریافت اطلاعات محصولات. لطفاً دوباره تلاش کنید.");
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [pagination.page, pagination.limit]);

  if (loading)
    return (
      <div
        className="text-center py-12 flex justify-center items-center min-h-screen"
        style={{ backgroundColor: colors?.backgrounds || "#FAFAFA" }}>
        <div className="animate-pulse">
          <div className="h-8 w-64 bg-gray-300 rounded mx-auto mb-4"></div>
          <div className="h-4 w-48 bg-gray-300 rounded mx-auto"></div>
        </div>
      </div>
    );

  if (error)
    return (
      <div
        className="text-center py-12 min-h-screen flex flex-col justify-center items-center"
        style={{ backgroundColor: colors?.backgrounds || "#FAFAFA" }}>
        <div
          className="max-w-md p-6 rounded-lg shadow-lg"
          style={{
            backgroundColor: colors?.cardBg,
            border: `1px solid ${colors?.error}`,
          }}>
          <svg
            className="w-16 h-16 mx-auto mb-4"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
            style={{ color: colors?.error }}>
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
            />
          </svg>
          <h3
            className="text-xl font-bold mb-2"
            style={{ color: colors?.textPrimary }}>
            خطا در دریافت اطلاعات
          </h3>
          <p style={{ color: colors?.textPrimary }}>{error}</p>
          <button
            onClick={() => window.location.reload()}
            className="mt-4 px-4 py-2 rounded-lg font-medium"
            style={{
              backgroundColor: colors?.primaryButton,
              color: colors?.buttonTextPrimary,
            }}>
            تلاش مجدد
          </button>
        </div>
      </div>
    );

  if (!colors) return null;

  return (
    <div
      className="min-h-screen py-12 px-4 sm:px-6 lg:px-8"
      style={{ backgroundColor: colors.backgrounds }}>
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-16">
          <h1
            className="text-4xl md:text-5xl font-extrabold mb-4"
            style={{ color: colors.textPrimary }}>
            محصولات
          </h1>
          <p
            className="text-lg max-w-2xl mx-auto"
            style={{ color: colors.textPrimary }}>
            جدیدترین و بروزترین محصولات با بهترین کیفیت و قیمت
          </p>
        </div>

        {products.length === 0 ? (
          <div className="text-center py-16">
            <div
              className="w-24 h-24 mx-auto mb-6 rounded-full flex items-center justify-center"
              style={{ backgroundColor: `${colors.primaryButton}20` }}>
              <FaBox
                className="w-12 h-12"
                style={{ color: colors.primaryButton }}
              />
            </div>
            <h3
              className="text-2xl font-bold mb-3"
              style={{ color: colors.textPrimary }}>
              محصولی یافت نشد
            </h3>
            <p className="text-lg" style={{ color: colors.textPrimary }}>
              در حال حاضر هیچ محصولی در این دسته بندی وجود ندارد
            </p>
          </div>
        ) : (
          <>
            {/* محصولات */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
              {products.map((product) => {
                const productOptions = product.product_options || {};
                const finalPrice = productOptions.final_price;
                const price = productOptions.price;
                return (
                  <Link
                    key={product.id}
                    to={`/product/${product.id}`}
                    className="block h-full group">
                    <div
                      className="rounded-2xl overflow-hidden flex flex-col h-full transition-all duration-300 relative"
                      style={{
                        backgroundColor: colors.cardBg,
                        boxShadow: `0 4px 6px ${colors.shadow}`,
                        border: `1px solid ${colors.borders}`,
                      }}>
                      <div className="relative h-60 overflow-hidden">
                        {product.images_url?.length > 0 ? (
                          <>
                            {product.offer > 0 && (
                              <div className="absolute top-3 right-3 z-10">
                                <span className="bg-red-500 text-white px-3 py-1 rounded-full text-sm font-bold shadow-lg">
                                  {product.offer}% تخفیف
                                </span>
                              </div>
                            )}
                            <img
                              src={product.images_url[0]}
                              alt={product.title}
                              className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                              onError={(e) => {
                                e.target.onerror = null;
                                e.target.src = `data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100' fill='%23${colors.borders.substring(
                                  1
                                )}'%3E%3Crect width='100' height='100'/%3E%3C/svg%3E`;
                              }}
                            />
                            <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end p-4">
                              <div className="text-white">
                                <div className="text-sm opacity-80">
                                  مشاهده جزئیات
                                </div>
                                <div className="text-lg font-bold">
                                  {product.title}
                                </div>
                              </div>
                            </div>
                          </>
                        ) : (
                          <div
                            className="w-full h-full flex items-center justify-center"
                            style={{ backgroundColor: colors.categoryImageBg }}>
                            <FaBox
                              className="w-16 h-16"
                              style={{ color: colors.categoryText }}
                            />
                          </div>
                        )}
                      </div>
                      <div className="p-6 flex-grow flex flex-col">
                        <div className="mb-3">
                          <h2
                            className="text-xl font-bold mb-2 line-clamp-2"
                            style={{ color: colors.textPrimary }}>
                            {product.title}
                          </h2>
                          <div
                            className="flex items-center text-sm mb-3"
                            style={{ color: colors.textPrimary }}>
                            <FaFolder
                              className="ml-2"
                              style={{ color: colors.primaryButton }}
                            />
                            <span>{product.main_cat_slug}</span>
                          </div>
                        </div>
                        <div className="mt-auto">
                          {product.price > 0 && (
                            <div className="flex items-center mb-4">
                              {product.offer > 0 && (
                                <span
                                  className="line-through text-sm ml-2"
                                  style={{ color: colors.textPrimary }}>
                                  {formatPrice(price)}
                                </span>
                              )}
                              <span
                                className="text-xl font-bold"
                                style={{ color: colors.success }}>
                                {formatPrice(finalPrice)}
                              </span>
                            </div>
                          )}
                          <div className="flex items-center justify-between mb-4">
                            <div
                              className="flex items-center text-sm"
                              style={{ color: colors.textPrimary }}>
                              <FaEye
                                className="ml-2"
                                style={{ color: colors.primaryButton }}
                              />
                              {product.InStock > 0
                                ? `${product.InStock} عدد در انبار`
                                : "ناموجود"}
                            </div>
                            <div
                              className="flex"
                              style={{ color: colors.primaryButton }}>
                              {Array.from({ length: product.stars || 0 }).map(
                                (_, i) => (
                                  <FaStar key={i} className="ml-1" />
                                )
                              )}
                            </div>
                          </div>
                          {product.tags_list?.length > 0 && (
                            <div className="flex flex-wrap gap-2 mb-4">
                              {product.tags_list
                                .slice(0, 2)
                                .map((tag, index) => (
                                  <span
                                    key={index}
                                    className="text-xs px-2 py-1 rounded-full flex items-center"
                                    style={{
                                      backgroundColor: `${colors.primaryButton}20`,
                                      color: colors.primaryButton,
                                    }}>
                                    <FaTag className="ml-1 text-xs" />
                                    {tag}
                                  </span>
                                ))}
                              {product.tags_list.length > 2 && (
                                <span
                                  className="text-xs px-2 py-1 rounded-full"
                                  style={{
                                    backgroundColor: `${colors.borders}50`,
                                    color: colors.textPrimary,
                                  }}>
                                  +{product.tags_list.length - 2}
                                </span>
                              )}
                            </div>
                          )}
                          <button
                            onClick={(e) => handleAddToCart(e, product)}
                            disabled={product.InStock <= 0}
                            className="w-full py-3 rounded-lg font-medium flex items-center justify-center transition-all duration-300"
                            style={{
                              backgroundColor:
                                product.InStock <= 0
                                  ? colors.secondaryButton
                                  : colors.primaryButton,
                              color: colors.buttonTextPrimary,
                              cursor:
                                product.InStock <= 0
                                  ? "not-allowed"
                                  : "pointer",
                              opacity: product.InStock <= 0 ? 0.7 : 1,
                            }}>
                            <FaShoppingCart className="ml-2" />
                            {product.InStock <= 0
                              ? "ناموجود"
                              : "افزودن به سبد خرید"}
                          </button>
                        </div>
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>

            {/* صفحه‌بندی */}
            {pagination.total > pagination.limit && (
              <div className="flex justify-center mt-16">
                <nav className="flex items-center gap-2">
                  {pagination.prev_page && (
                    <button
                      onClick={() => handlePageChange(pagination.prev_page)}
                      className="px-4 py-2 rounded-lg transition-colors duration-200 flex items-center"
                      style={{
                        border: `1px solid ${colors.borders}`,
                        color: colors.textPrimary,
                      }}>
                      <FaArrowRight className="ml-2" />
                      قبلی
                    </button>
                  )}
                  {Array.from(
                    { length: Math.ceil(pagination.total / pagination.limit) },
                    (_, i) => i + 1
                  ).map((page) => (
                    <button
                      key={page}
                      onClick={() => handlePageChange(page)}
                      className={`w-10 h-10 rounded-lg transition-colors duration-200 flex items-center justify-center ${
                        pagination.page === page
                          ? "font-bold shadow-md"
                          : "border border-gray-200 hover:bg-gray-50"
                      }`}
                      style={{
                        backgroundColor:
                          pagination.page === page
                            ? colors.primaryButton
                            : colors.cardBg,
                        color:
                          pagination.page === page
                            ? colors.buttonTextPrimary
                            : colors.textPrimary,
                        border: `1px solid ${colors.borders}`,
                      }}>
                      {page}
                    </button>
                  ))}
                  {pagination.next_page && (
                    <button
                      onClick={() => handlePageChange(pagination.next_page)}
                      className="px-4 py-2 rounded-lg transition-colors duration-200 flex items-center"
                      style={{
                        border: `1px solid ${colors.borders}`,
                        color: colors.textPrimary,
                      }}>
                      بعدی
                      <FaArrowLeft className="mr-2" />
                    </button>
                  )}
                </nav>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
};

export default ProductList;
