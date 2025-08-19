import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import api from "../../api/axiosInstance";

const ArticleList = () => {
  const [articles, setArticles] = useState([]);
  const [colors, setColors] = useState({
    backgrounds: "#FFFFFF",
    textPrimary: "#212121",
    headings: "#111111",
    links: "#1E88E5",
    primaryButton: "#1976D2",
    secondaryButton: "#64B5F6",
    buttonTextPrimary: "#FFFFFF",
    borders: "#E0E0E0",
    success: "#4CAF50",
    error: "#F44336",
    cardBg: "#FFFFFF",
    shadow: "rgba(0, 0, 0, 0.1)",
  });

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

  const formatDate = (dateString) => {
    const options = { year: "numeric", month: "long", day: "numeric" };
    return new Date(dateString).toLocaleDateString("fa-IR", options);
  };

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [articlesRes, siteRes] = await Promise.all([
          api.get("/articles/?type=article&limit=3&page=1"),
          api.post("/"),
        ]);

        if (siteRes.data?.site_colors) {
          const parsedColors = parseJsonString(siteRes.data.site_colors);
          if (parsedColors) {
            setColors((prev) => ({
              ...prev,
              backgrounds: parsedColors.Backgrounds || prev.backgrounds,
              textPrimary: parsedColors.TextPrimary || prev.textPrimary,
              headings: parsedColors.Headings || prev.headings,
              links: parsedColors.Links || prev.links,
              primaryButton: parsedColors.PrimaryButton || prev.primaryButton,
              secondaryButton:
                parsedColors.SecondaryButton || prev.secondaryButton,
              buttonTextPrimary:
                parsedColors.ButtonTextPrimary || prev.buttonTextPrimary,
              borders: parsedColors.Borders || prev.borders,
              success: parsedColors.Success || prev.success,
              error: parsedColors.Error || prev.error,
              cardBg: parsedColors.CardBackground || prev.cardBg,
              shadow: parsedColors.Shadows || prev.shadow,
            }));
          }
        }

        if (articlesRes.data?.Status) {
          setArticles(
            articlesRes.data.result.map((article) => ({
              ...article,
              images_url: Array.isArray(article.images_url)
                ? article.images_url
                : parseJsonString(article.images_url) || [],
              tags_list: parseJsonString(article.tags_list) || [],
              customSettings: parseJsonString(article.customSettings) || [],
              product_options: parseJsonString(article.product_options) || {},
            }))
          );
        } else {
          throw new Error("Invalid articles data format");
        }
      } catch (err) {
        console.error("Error fetching data:", err);
      }
    };

    fetchData();
  }, []);

  return (
    <div
      className="w-full px-4 py-8"
      style={{ backgroundColor: colors.backgrounds }}>
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-row-reverse justify-between sm:flex-row-reverse sm:justify-between items-center mb-8 gap-4">
          <h1
            className="text-3xl font-bold"
            style={{ color: colors.textPrimary }}>
            مطالب
          </h1>
          <Link
            to="/"
            className="text-lg font-medium"
            style={{ color: colors.error }}>
            نمایش بیشتر
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {articles.map((article) => (
            <Link
              key={article.id}
              to={`/article/${article.id}`}
              className="block h-full">
              <div
                className="rounded-lg overflow-hidden hover:shadow-lg transition-shadow duration-300 h-full flex flex-col"
                style={{
                  backgroundColor: colors.cardBg,
                  boxShadow: `0 4px 6px ${colors.shadow}`,
                  border: `1px solid ${colors.borders}`,
                }}>
                {article.images_url?.length > 0 ? (
                  <div className="h-48 overflow-hidden">
                    <img
                      src={article.images_url[0]}
                      alt={article.title}
                      className="w-full h-full object-cover"
                      onError={(e) => {
                        e.target.onerror = null;
                        e.target.src = `data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100' fill='%23${colors.borders.substring(
                          1
                        )}'%3E%3Crect width='100' height='100'/%3E%3C/svg%3E`;
                      }}
                    />
                  </div>
                ) : (
                  <div
                    className="h-48 flex items-center justify-center"
                    style={{ backgroundColor: colors.borders }}>
                    <svg
                      className="w-12 h-12"
                      fill="none"
                      stroke="currentColor"
                      viewBox="0 0 24 24"
                      style={{ color: colors.textPrimary }}>
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={1}
                        d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
                      />
                    </svg>
                  </div>
                )}

                <div className="p-6 flex-grow flex flex-col">
                  <div className="flex-grow">
                    <h2
                      className="text-xl font-bold mb-2"
                      style={{ color: colors.headings }}>
                      {article.title}
                    </h2>
                    <div
                      className="flex flex-wrap gap-2 text-sm mb-4"
                      style={{ color: colors.textPrimary }}>
                      <span className="flex items-center">
                        {formatDate(article.publish_date)}
                      </span>
                      <span className="flex items-center">
                        {article.main_cat_slug}
                      </span>
                    </div>

                    <div
                      className="mb-4 line-clamp-3"
                      style={{ color: colors.textPrimary }}
                      dangerouslySetInnerHTML={{ __html: article.body }}
                    />

                    {article.tags_list?.length > 0 && (
                      <div className="flex flex-wrap gap-2 mb-4">
                        {article.tags_list.map((tag, index) => (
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
                </div>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
};

export default ArticleList;
