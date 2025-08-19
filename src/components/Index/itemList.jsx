import React, { useEffect, useState } from "react";
import api from "../../api/axiosInstance"; // ✅ instance داینامیک

const CategoryDisplay = () => {
  const [categories, setCategories] = useState([]);
  const [colors, setColors] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const parseJsonString = (str) => {
    if (!str || str === "None" || str === "[]" || str === "{}") return null;
    try {
      let fixedStr = str
        .replace(/'/g, '"')
        .replace(/^"|"$/g, "")
        .replace(/\\"/g, '"')
        .replace(/None/g, "null");
      return JSON.parse(fixedStr);
    } catch (e) {
      console.error("Error parsing JSON:", e);
      return null;
    }
  };

  const makeApiRequest = async (url, data = {}) => {
    try {
      const response = await api.post(url, data); // ✅ استفاده از instance
      return response.data;
    } catch (err) {
      if (err.response) {
        console.error(
          `API Error (${url}):`,
          err.response.status,
          err.response.data
        );
        throw new Error(
          `دریافت اطلاعات با مشکل مواجه شد (کد ${err.response.status})`
        );
      } else if (err.request) {
        console.error(`API No Response (${url}):`, err.request);
        throw new Error("سرور پاسخ نمی‌دهد");
      } else {
        console.error(`API Config Error (${url}):`, err.message);
        throw new Error("خطا در تنظیمات درخواست");
      }
    }
  };

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        setError(null);

        // ✅ URL ها به صورت داینامیک نسبت به BASE_URL
        const SITE_API_URL = `/`;
        const CATEGORY_API_URL = `/category/`;

        const [siteData, categoriesData] = await Promise.all([
          makeApiRequest(SITE_API_URL),
          makeApiRequest(CATEGORY_API_URL),
        ]);

        // ----- Colors -----
        if (siteData?.Status && siteData.site_colors) {
          const parsedColors = parseJsonString(siteData.site_colors);
          if (parsedColors) {
            setColors({
              Backgrounds: parsedColors.Backgrounds,
              textPrimary: parsedColors.TextPrimary,
              headings: parsedColors.Headings,
              links: parsedColors.Links,
              hover: parsedColors.Hover,
              primaryButton: parsedColors.PrimaryButton,
              secondaryButton: parsedColors.SecondaryButton,
              buttonTextPrimary: parsedColors.ButtonTextPrimary,
              buttonTextSecondary: parsedColors.ButtonTextSecondary,
              borders: parsedColors.Borders,
              inputBackground: parsedColors.InputBackground,
              inputText: parsedColors.InputText,
              placeholder: parsedColors.Placeholder,
              success: parsedColors.Success,
              error: parsedColors.Error,
              warning: parsedColors.Warning,
              info: parsedColors.Info,
              shadow: parsedColors.Shadows,
              cardBg: parsedColors.CardBackground,
              categoryBg: parsedColors.CategoryBackground,
              categoryText: parsedColors.CategoryText,
              categoryImageBg: parsedColors.CategoryImageBackground,
            });
          }
        }

        // ----- Categories -----
        if (categoriesData?.status) {
          const catsToShow = siteData?.cats_show
            ? parseJsonString(siteData.cats_show)
            : [];
          const allCategories = categoriesData.data.map((cat) => ({
            id: cat.id,
            title: cat.title,
            subset: cat.subset,
            image: cat.image
              ? `${process.env.REACT_APP_API_BASE_URL}/files/${cat.image}`
              : null,
          }));
          const filteredCategories = catsToShow.length
            ? allCategories.filter((cat) => catsToShow.includes(cat.title))
            : allCategories;

          setCategories(filteredCategories);
        } else {
          throw new Error("فرمت داده‌های دسته‌بندی‌ها نامعتبر است");
        }
      } catch (err) {
        console.error("Error in fetchData:", err);
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-8 text-red-500">
        خطا در دریافت اطلاعات: {error}
      </div>
    );
  }

  if (!colors) return null;

  return (
    <div
      className="w-full mx-auto flex flex-col justify-center px-2 sm:px-4 md:px-6 lg:px-8 py-6 sm:py-8 md:py-12"
      style={{ backgroundColor: colors.Backgrounds }}>
      {/* Header Section */}
      <div className="text-center mb-6 sm:mb-8 md:mb-12">
        <h1
          className="text-xl sm:text-2xl md:text-3xl font-bold mb-2"
          style={{ color: colors.textPrimary }}>
          دسته‌بندی‌های فروشگاه
        </h1>
        <p
          className="text-sm sm:text-base px-4"
          style={{ color: colors.textPrimary }}>
          محصولات بر اساس دسته‌بندی‌های زیر نمایش داده می‌شوند
        </p>
      </div>

      {/* Categories Grid */}
      <div className="mb-6 sm:mb-8 md:mb-10 flex flex-col items-center">
        {categories.length === 0 ? (
          <div
            className="text-center py-8"
            style={{ color: colors.textPrimary }}>
            هیچ دسته‌بندی‌ای یافت نشد
          </div>
        ) : (
          <div className="w-full max-w-6xl">
            <div className="flex flex-col justify-center">
              <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 ml-[10rem] rounded-full gap-3 sm:gap-4 md:gap-6">
                {categories.map((category) => (
                  <div
                    key={category.id}
                    className="flex flex-col items-center p-2 sm:p-3 md:p-4 rounded-full shadow-sm border transition-all duration-200 hover:shadow-md hover:scale-105 cursor-pointer"
                    style={{
                      backgroundColor: colors.categoryBg,
                      borderColor: colors.borders,
                    }}>
                    {/* Image Container */}
                    <div
                      className="w-12 h-12 sm:w-16 sm:h-16 md:w-20 md:h-20 mb-2 sm:mb-3 rounded-full overflow-hidden flex items-center justify-center"
                      style={{ backgroundColor: colors.categoryImageBg }}>
                      {category.image ? (
                        <img
                          src={category.image}
                          alt={category.title}
                          className="w-full h-full object-cover"
                          onError={(e) => {
                            e.target.onerror = null;
                            e.target.src = `data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100' fill='%23${colors.borders.substring(
                              1
                            )}'%3E%3Crect width='100' height='100'/%3E%3C/svg%3E`;
                          }}
                        />
                      ) : (
                        <svg
                          className="w-6 h-6 sm:w-8 sm:h-8 md:w-10 md:h-10"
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
                      )}
                    </div>

                    {/* Category Title */}
                    <span
                      className="text-xs sm:text-sm text-center font-medium leading-tight px-1"
                      style={{ color: colors.categoryText }}>
                      {category.title}
                    </span>

                    {/* Subset Badge */}
                    {category.subset && category.subset !== "main" && (
                      <span
                        className="text-xs mt-1 px-1.5 sm:px-2 py-0.5 sm:py-1 rounded-full hidden sm:block"
                        style={{
                          backgroundColor: `${colors.primaryButton}20`,
                          color: colors.primaryButton,
                        }}>
                        {category.subset}
                      </span>
                    )}
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default CategoryDisplay;
