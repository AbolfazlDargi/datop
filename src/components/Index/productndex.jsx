import axios from "axios";
import React, { useEffect, useState } from "react";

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

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        setError(null);

        const siteResponse = await axios.post(
          "https://m8w.ir/api/v1/datop.ir/"
        );
        const siteData = siteResponse.data;

        if (siteData.site_colors) {
          const parsedColors = parseJsonString(siteData.site_colors);
          if (parsedColors) {
            setColors({
              backgrounds: parsedColors.Backgrounds || "#FAFAFA",
              textPrimary: parsedColors.TextPrimary || "#333333",
              headings: parsedColors.Headings || "#1976D2",
              links: parsedColors.Links || "#1E88E5",
              primaryButton: parsedColors.PrimaryButton || "#1976D2",
              secondaryButton: parsedColors.SecondaryButton || "#EEEEEE",
              buttonTextPrimary: parsedColors.ButtonTextPrimary || "#FFFFFF",
              borders: parsedColors.Borders || "#E0E0E0",
              success: parsedColors.Success || "#4CAF50",
              error: parsedColors.Error || "#F44336",
              cardBg: parsedColors.CardBackground || "#FFFFFF",
              shadow: parsedColors.Shadows || "rgba(0, 0, 0, 0.1)",
              categoryBg: parsedColors.CategoryBackground || "#EFEBE9",
              categoryText: parsedColors.CategoryText || "#5D4037",
              categoryImageBg: parsedColors.CategoryImageBg || "#D7CCC8",
            });
          }
        }

        const productsResponse = await axios.get(
          `https://m8w.ir/api/v1/datop.ir/articles/?type=product&limit=${pagination.limit}&page=${pagination.page}`
        );

        if (productsResponse.data?.Status) {
          const processedProducts = productsResponse.data.result
            .map((product) => {
              if (!product.title || product.title.includes("نمونه آزمایشی")) {
                return null;
              }

              const price = parseFloat(product.price) || 0;
              const offer = parseFloat(product.offer) || 0;
              const calculatedFinalPrice =
                offer > 0 && price > 0
                  ? Math.round(price * (1 - offer / 100))
                  : price;

              let productOptions =
                parseJsonString(product.product_options) || {};

              productOptions.title = productOptions.title || product.title;
              productOptions.price = price;
              productOptions.offer = offer;
              productOptions.final_price = calculatedFinalPrice; 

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
          throw new Error("Invalid products data format");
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

  const parseJsonString = (str) => {
    if (
      !str ||
      typeof str !== "string" ||
      str === "None" ||
      str === "[]" ||
      str === "{}" ||
      str === "'[]'"
    )
      return null;
    try {
      // Handle cases where the string might be double-ncoded
      let fixedStr = str
        .replace(/'/g, '"')
        .replace(/^"|"$/g, "")
        .replace(/\\"/g, '"')
        .replace(/None/g, "null")
        .replace(/\\u([\d\w]{4})/gi, (match, grp) =>
          String.fromCharCode(parseInt(grp, 16))
        );

      // Try to parse directly first
      try {
        return JSON.parse(fixedStr);
      } catch (e) {
        // If direct parse fails, try wrapping in array or object
        if (fixedStr.startsWith("[") || fixedStr.startsWith("{")) {
          return JSON.parse(fixedStr);
        } else {
          return JSON.parse(`[${fixedStr}]`)[0] || fixedStr;
        }
      }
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

  const renderProductOptions = (options) => {
    if (!options || typeof options !== "object") return null;

    return (
      <div className="mt-2">
        {options.color && (
          <div className="flex items-center text-sm mb-1">
            <span style={{ color: colors.textPrimary }}>رنگ: </span>
            <span style={{ color: colors.links }}>{options.color}</span>
          </div>
        )}
        {options.size && (
          <div className="flex items-center text-sm mb-1">
            <span style={{ color: colors.textPrimary }}>سایز: </span>
            <span style={{ color: colors.links }}>{options.size}</span>
          </div>
        )}
        {options.material && (
          <div className="flex items-center text-sm mb-1">
            <span style={{ color: colors.textPrimary }}>جنس: </span>
            <span style={{ color: colors.links }}>{options.material}</span>
          </div>
        )}
      </div>
    );
  };

  if (loading) {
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
  }

  if (error) {
    return (
      <div
        className="text-center py-12 min-h-screen flex flex-col justify-center items-center"
        style={{ backgroundColor: colors?.backgrounds || "#FAFAFA" }}>
        <div
          className="max-w-md p-6 rounded-lg shadow-lg"
          style={{
            backgroundColor: colors?.cardBg || "#FFFFFF",
            border: `1px solid ${colors?.error || "#F44336"}`,
          }}>
          <svg
            className="w-16 h-16 mx-auto mb-4"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
            style={{ color: colors?.error || "#F44336" }}>
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
            />
          </svg>
          <h3
            className="text-xl font-bold mb-2"
            style={{ color: colors?.textPrimary || "#333333" }}>
            خطا در دریافت اطلاعات
          </h3>
          <p style={{ color: colors?.textPrimary || "#333333" }}>{error}</p>
          <button
            onClick={() => window.location.reload()}
            className="mt-4 px-4 py-2 rounded-lg font-medium"
            style={{
              backgroundColor: colors?.primaryButton || "#1976D2",
              color: colors?.buttonTextPrimary || "#FFFFFF",
            }}>
            تلاش مجدد
          </button>
        </div>
      </div>
    );
  }

  if (!colors) {
    return (
      <div
        className="text-center py-12 min-h-screen flex justify-center items-center"
        style={{ backgroundColor: "#FAFAFA" }}>
        <div className="max-w-md">
          <svg
            className="w-16 h-16 mx-auto mb-4 text-gray-500"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24">
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M7 21a4 4 0 01-4-4V5a2 2 0 012-2h4a2 2 0 012 2v12a4 4 0 01-4 4zm0 0h12a2 2 0 002-2v-4a2 2 0 00-2-2h-2.343M11 7.343l1.657-1.657a2 2 0 012.828 0l2.829 2.829a2 2 0 010 2.828l-8.486 8.485M7 17h.01"
            />
          </svg>
          <h3 className="text-xl font-bold mb-2 text-gray-700">
            پیکربندی رنگ‌ها یافت نشد
          </h3>
          <p className="text-gray-600">لطفاً با پشتیبانی تماس بگیرید</p>
        </div>
      </div>
    );
  }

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
            <svg
              className="w-16 h-16 mx-auto mb-4"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              style={{ color: colors.textPrimary }}>
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={1}
                d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4"
              />
            </svg>
            <h3
              className="text-xl font-bold mb-2"
              style={{ color: colors.textPrimary }}>
              محصولی یافت نشد
            </h3>
            <p style={{ color: colors.textPrimary }}>
              در حال حاضر هیچ محصولی در این دسته بندی وجود ندارد
            </p>
          </div>
        ) : (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-8">
              {products.map((product) => {
                const productOptions = product.product_options || {};
                const finalPrice = productOptions.final_price;
                const price = productOptions.price;

                return (
                  <div
                    key={product.id}
                    className="rounded-2xl overflow-hidden flex flex-col h-full transition-all duration-300 group relative"
                    style={{
                      backgroundColor: colors.cardBg,
                      boxShadow: `0 4px 6px ${colors.shadow}`,
                      border: `1px solid ${colors.borders}`,
                    }}>
                    <div className="relative h-60 overflow-hidden">
                      {product.images_url?.length > 0 ? (
                        <>
                          <div className="absolute top-2 right-2 bg-red-500 text-white px-2 py-1 rounded-md text-sm font-bold z-10">
                            {product.offer}% تخفیف
                          </div>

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
                          <div className="absolute inset-0 bg-gradient-to-t from-black/30 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end p-4">
                            <button
                              className="px-4 py-2 rounded-full text-sm font-medium transform translate-y-4 group-hover:translate-y-0 transition-transform duration-300"
                              style={{
                                backgroundColor: colors.cardBg,
                                color: colors.primaryButton,
                              }}>
                              مشاهده جزئیات
                            </button>
                          </div>
                        </>
                      ) : (
                        <div
                          className="w-full h-full flex items-center justify-center"
                          style={{ backgroundColor: colors.categoryImageBg }}>
                          <svg
                            className="w-12 h-12"
                            fill="none"
                            stroke="currentColor"
                            viewBox="0 0 24 24"
                            style={{ color: colors.categoryText }}>
                            <path
                              strokeLinecap="round"
                              strokeLinejoin="round"
                              strokeWidth={1}
                              d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
                            />
                          </svg>
                        </div>
                      )}
                    </div>

                    <div className="p-6 flex-grow">
                      <h2
                        className="text-xl font-bold mb-2 transition-colors duration-300 hover:text-blue-600"
                        style={{
                          color: colors.textPrimary,
                        }}>
                        {product.title}
                      </h2>

                      <div className="flex items-center justify-between mb-3">
                        {product.price > 0 && (
                          <div className="flex flex-col ml-20 ">
                            <span
                              className="line-through decoration-red-600"
                              style={{ color: colors.textPrimary }}>
                              {formatPrice(price)}
                            </span>
                            <span
                              className="text-lg font-bold"
                              style={{ color: colors.textPrimary }}>
                              {formatPrice(finalPrice)}
                            </span>
                          </div>
                        )}
                      </div>

                      {/* Render product options */}
                      {product.customSettings &&
                        product.customSettings.length > 0 && (
                          <div className="mb-3">
                            {product.customSettings.map((option, index) => (
                              <div key={index} className="text-sm">
                                {Object.entries(option).map(([key, value]) => (
                                  <div key={key} className="flex mb-1">
                                    <span style={{ color: colors.textPrimary }}>
                                      {key}:{" "}
                                    </span>
                                    <span
                                      className="font-medium mr-1"
                                      style={{ color: colors.links }}>
                                      {value}
                                    </span>
                                  </div>
                                ))}
                              </div>
                            ))}
                          </div>
                        )}

                      {product.main_cat_slug && (
                        <div className="text-sm mb-3">
                          <span style={{ color: colors.textPrimary }}>
                            دسته:{" "}
                          </span>
                          <span
                            className="font-medium"
                            style={{ color: colors.links }}>
                            {product.main_cat_slug}
                          </span>
                        </div>
                      )}

                      <div className="text-sm mb-4">
                        <span style={{ color: colors.textPrimary }}>
                          موجودی:{" "}
                        </span>
                        <span
                          className="font-medium"
                          style={{
                            color:
                              product.InStock > 0
                                ? colors.success
                                : colors.error,
                          }}>
                          {product.InStock > 0
                            ? `${product.InStock} عدد در انبار`
                            : "ناموجود"}
                        </span>
                      </div>

                      {product.tags_list?.length > 0 && (
                        <div className="flex flex-wrap gap-2 mb-4">
                          {product.tags_list.map((tag, index) => (
                            <span
                              key={index}
                              className="text-xs px-2 py-1 rounded-full"
                              style={{
                                backgroundColor: `${colors.primaryButton}20`,
                                color: colors.primaryButton,
                              }}>
                              #{tag}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>

                    <div className="px-6 pb-6 hover:opacity-75">
                      <button
                        className="w-full py-3 px-6 rounded-lg transition-all duration-300 shadow hover:shadow-md font-medium hover:opacity-90"
                        disabled={product.InStock <= 0}
                        style={{
                          backgroundColor:
                            product.InStock <= 0
                              ? colors.secondaryButton
                              : colors.primaryButton,
                          color: colors.buttonTextPrimary,
                          cursor:
                            product.InStock <= 0 ? "not-allowed" : "pointer",
                          opacity: product.InStock <= 0 ? 0.7 : 1,
                        }}>
                        {product.InStock <= 0
                          ? "ناموجود"
                          : "افزودن به سبد خرید"}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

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
                      <svg
                        className="w-5 h-5 ml-1"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                        style={{ color: colors.textPrimary }}>
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M15 19l-7-7 7-7"
                        />
                      </svg>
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
                      className={`px-4 py-2 rounded-lg transition-colors duration-200 ${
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
                      <svg
                        className="w-5 h-5 mr-1"
                        fill="none"
                        stroke="currentColor"
                        viewBox="0 0 24 24"
                        style={{ color: colors.textPrimary }}>
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M9 5l7 7-7 7"
                        />
                      </svg>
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
