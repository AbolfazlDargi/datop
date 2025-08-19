import React, { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
import api from "../../api/axiosInstance";
import {
  FaArrowRight,
  FaCalendarAlt,
  FaFolder,
  FaGlobe,
  FaStar,
  FaEye,
  FaFileDownload,
  FaShareAlt,
  FaHeart,
  FaBookmark,
  FaComment,
  FaUser,
  FaTag,
  FaCog,
  FaClock,
} from "react-icons/fa";

const ArticleDetail = () => {
  const { id } = useParams();
  const [article, setArticle] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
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
  const [isBookmarked, setIsBookmarked] = useState(false);
  const [isLiked, setIsLiked] = useState(false);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [articleResponse, siteResponse] = await Promise.all([
          api.get(`/articles/`),
          api.post("/"),
        ]);

        if (siteResponse.data?.site_colors) {
          const parsedColors = parseJsonString(siteResponse.data.site_colors);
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

        if (articleResponse.data?.Status) {
          const articleData = articleResponse.data.result;
          const fileBaseUrl = process.env.REACT_APP_API_BASE_URL.replace(
            "/api/v1/datop.ir",
            ""
          );

          setArticle({
            ...articleData,
            images_url: Array.isArray(articleData.images_url)
              ? articleData.images_url.map((url) =>
                  url.startsWith("http") ? url : `${fileBaseUrl}${url}`
                )
              : parseJsonString(articleData.images_url)?.map((url) =>
                  url.startsWith("http") ? url : `${fileBaseUrl}${url}`
                ) || [],
            tags_list:
              parseJsonString(articleData.tags_list) ||
              parseJsonString(articleData.tags) ||
              [],
            customSettings: parseJsonString(articleData.customSettings) || [],
            product_options: parseJsonString(articleData.product_options) || {},
            files:
              parseJsonString(articleData.files)?.map((file) => ({
                ...file,
                url: file.url.startsWith("http")
                  ? file.url
                  : `${fileBaseUrl}${file.url}`,
              })) || [],
            types: parseJsonString(articleData.types) || [],
            comments: parseJsonString(articleData.comments) || [],
          });
        } else {
          setError("مقاله‌ای یافت نشد");
        }
      } catch (err) {
        setError("خطا در دریافت اطلاعات مقاله");
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [id]);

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

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title: article.title,
        text: article.body.substring(0, 100) + "...",
        url: window.location.href,
      });
    } else {
      navigator.clipboard.writeText(window.location.href);
      alert("لینک مقاله به کلیپ‌بورد کپی شد!");
    }
  };

  if (loading)
    return (
      <div
        className="flex justify-center items-center h-screen"
        style={{ backgroundColor: colors.backgrounds }}>
        <div
          className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2"
          style={{ borderColor: colors.primaryButton }}></div>
      </div>
    );

  if (error)
    return (
      <div
        className="flex flex-col justify-center items-center h-screen p-4"
        style={{ backgroundColor: colors.backgrounds }}>
        <div className="text-center">
          <div className="text-5xl mb-4">😢</div>
          <h2
            className="text-2xl font-bold mb-2"
            style={{ color: colors.error }}>
            خطا در بارگذاری مقاله
          </h2>
          <p className="mb-6" style={{ color: colors.textPrimary }}>
            {error}
          </p>
          <Link
            to="/"
            className="px-6 py-3 rounded-lg font-medium transition-all hover:opacity-90"
            style={{
              backgroundColor: colors.primaryButton,
              color: colors.buttonTextPrimary,
            }}>
            بازگشت به لیست مقالات
          </Link>
        </div>
      </div>
    );

  if (!article)
    return (
      <div
        className="flex flex-col justify-center items-center h-screen p-4"
        style={{ backgroundColor: colors.backgrounds }}>
        <div className="text-center">
          <div className="text-5xl mb-4">📄</div>
          <h2
            className="text-2xl font-bold mb-2"
            style={{ color: colors.headings }}>
            مقاله‌ای یافت نشد
          </h2>
          <p className="mb-6" style={{ color: colors.textPrimary }}>
            مقاله مورد نظر شما وجود ندارد یا حذف شده است.
          </p>
          <Link
            to="/"
            className="px-6 py-3 rounded-lg font-medium transition-all hover:opacity-90"
            style={{
              backgroundColor: colors.primaryButton,
              color: colors.buttonTextPrimary,
            }}>
            بازگشت به لیست مقالات
          </Link>
        </div>
      </div>
    );

  return (
    <div
      className="min-h-screen transition-colors duration-300"
      style={{ backgroundColor: colors.backgrounds }}>
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="mb-6">
          <Link
            to="/"
            className="inline-flex items-center px-4 py-2 rounded-lg transition-all duration-300 hover:opacity-80"
            style={{
              backgroundColor: `${colors.primaryButton}10`,
              color: colors.primaryButton,
            }}>
            <FaArrowRight className="ml-2" />
            بازگشت به لیست مقالات
          </Link>
        </div>
        <div
          className="bg-white rounded-2xl overflow-hidden shadow-xl transition-all duration-300 hover:shadow-2xl"
          style={{ backgroundColor: colors.cardBg }}>
          {article.images_url?.length > 0 ? (
            <div className="h-96 overflow-hidden">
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
              className="h-96 flex items-center justify-center"
              style={{ backgroundColor: colors.borders }}>
              <div className="text-center">
                <div
                  className="w-24 h-24 mx-auto mb-4 rounded-full flex items-center justify-center"
                  style={{ backgroundColor: `${colors.primaryButton}20` }}>
                  <svg
                    className="w-12 h-12"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                    style={{ color: colors.primaryButton }}>
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={1}
                      d="M19 20H5a2 2 0 01-2-2V6a2 2 0 012-2h10a2 2 0 012 2v1m2 13a2 2 0 01-2-2V7m2 13a2 2 0 002-2V9a2 2 0 00-2-2h-2m-4-3H9M7 16h6M7 8h6v4H7V8z"
                    />
                  </svg>
                </div>
                <p className="text-lg" style={{ color: colors.textPrimary }}>
                  تصویری برای این مقاله وجود ندارد
                </p>
              </div>
            </div>
          )}
          <div className="p-6">
            <div className="mb-6">
              <div className="flex justify-between items-start mb-4">
                <h1
                  className="text-3xl font-bold leading-tight"
                  style={{ color: colors.headings }}>
                  {article.title}
                </h1>
                {article.draft === 1 && (
                  <span
                    className="px-3 py-1 text-sm font-semibold rounded-full"
                    style={{ backgroundColor: "#FEF3C7", color: "#92400E" }}>
                    پیش‌نویس
                  </span>
                )}
              </div>
              <div
                className="flex flex-wrap gap-4 text-sm mb-6"
                style={{ color: colors.textPrimary }}>
                <div className="flex items-center">
                  <FaCalendarAlt
                    className="ml-2"
                    style={{ color: colors.primaryButton }}
                  />
                  <span>{formatDate(article.publish_date)}</span>
                </div>
                <div className="flex items-center">
                  <FaFolder
                    className="ml-2"
                    style={{ color: colors.primaryButton }}
                  />
                  <span>دسته: {article.main_cat_slug || "دسته‌بندی نشده"}</span>
                </div>
                {article.domain && (
                  <div className="flex items-center">
                    <FaGlobe
                      className="ml-2"
                      style={{ color: colors.primaryButton }}
                    />
                    <span>منبع: {article.domain}</span>
                  </div>
                )}
                {article.view_count && (
                  <div className="flex items-center">
                    <FaEye
                      className="ml-2"
                      style={{ color: colors.primaryButton }}
                    />
                    <span>{article.view_count} بازدید</span>
                  </div>
                )}
                {article.author && (
                  <div className="flex items-center">
                    <FaUser
                      className="ml-2"
                      style={{ color: colors.primaryButton }}
                    />
                    <span>نویسنده: {article.author}</span>
                  </div>
                )}
              </div>
            </div>
            <div
              className="prose max-w-none mb-10"
              style={{ color: colors.textPrimary }}>
              <div
                className="leading-relaxed text-justify"
                dangerouslySetInnerHTML={{ __html: article.body }}
              />
            </div>
            {article.tags_list?.length > 0 && (
              <div className="mb-10">
                <div className="flex items-center mb-4">
                  <FaTag
                    className="ml-2"
                    style={{ color: colors.primaryButton }}
                  />
                  <h3
                    className="text-xl font-semibold"
                    style={{ color: colors.headings }}>
                    برچسب‌ها:
                  </h3>
                </div>
                <div className="flex flex-wrap gap-2">
                  {article.tags_list.map((tag, index) => (
                    <span
                      key={index}
                      className="px-3 py-1.5 rounded-full text-sm transition-all duration-300 hover:opacity-80"
                      style={{
                        backgroundColor: `${colors.primaryButton}20`,
                        color: colors.primaryButton,
                      }}>
                      #{tag}
                    </span>
                  ))}
                </div>
              </div>
            )}
            {article.customSettings && article.customSettings.length > 0 && (
              <div className="mb-10">
                <div className="flex items-center mb-4">
                  <FaCog
                    className="ml-2"
                    style={{ color: colors.primaryButton }}
                  />
                  <h3
                    className="text-xl font-semibold"
                    style={{ color: colors.headings }}>
                    تنظیمات سفارشی:
                  </h3>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {article.customSettings.map((setting, index) => (
                    <div
                      key={index}
                      className="p-4 rounded-xl transition-all duration-300 hover:shadow-md"
                      style={{ backgroundColor: `${colors.borders}30` }}>
                      {Object.entries(setting).map(([key, value]) => (
                        <div key={key} className="mb-2">
                          <span
                            className="font-medium block mb-1"
                            style={{ color: colors.headings }}>
                            {key}:
                          </span>
                          <span style={{ color: colors.textPrimary }}>
                            {value}
                          </span>
                        </div>
                      ))}
                    </div>
                  ))}
                </div>
              </div>
            )}
            {article.files && article.files.length > 0 && (
              <div className="mb-10">
                <div className="flex items-center mb-4">
                  <FaFileDownload
                    className="ml-2"
                    style={{ color: colors.primaryButton }}
                  />
                  <h3
                    className="text-xl font-semibold"
                    style={{ color: colors.headings }}>
                    فایل‌های ضمیمه:
                  </h3>
                </div>
                <div className="space-y-3">
                  {article.files.map((file, index) => (
                    <div
                      key={index}
                      className="flex items-center p-4 rounded-xl transition-all duration-300 hover:shadow-md"
                      style={{ backgroundColor: `${colors.borders}30` }}>
                      <div className="flex items-center">
                        <div
                          className="w-10 h-10 rounded-lg flex items-center justify-center mr-3"
                          style={{
                            backgroundColor: `${colors.primaryButton}20`,
                          }}>
                          <FaFileDownload
                            style={{ color: colors.primaryButton }}
                          />
                        </div>
                        <span
                          className="font-medium"
                          style={{ color: colors.textPrimary }}>
                          {file.name || `فایل ${index + 1}`}
                        </span>
                      </div>
                      <a
                        href={file.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="mr-auto px-4 py-2 rounded-lg text-sm font-medium transition-all duration-300 hover:opacity-90"
                        style={{
                          backgroundColor: colors.primaryButton,
                          color: colors.buttonTextPrimary,
                        }}>
                        دانلود
                      </a>
                    </div>
                  ))}
                </div>
              </div>
            )}
            {article.types && article.types.length > 0 && (
              <div className="mb-10">
                <div className="flex items-center mb-4">
                  <FaTag
                    className="ml-2"
                    style={{ color: colors.primaryButton }}
                  />
                  <h3
                    className="text-xl font-semibold"
                    style={{ color: colors.headings }}>
                    انواع:
                  </h3>
                </div>
                <div className="flex flex-wrap gap-3">
                  {article.types.map((type, index) => (
                    <span
                      key={index}
                      className="px-4 py-2 rounded-full text-sm font-medium transition-all duration-300 hover:opacity-80"
                      style={{
                        backgroundColor: `${colors.secondaryButton}20`,
                        color: colors.secondaryButton,
                      }}>
                      {type}
                    </span>
                  ))}
                </div>
              </div>
            )}
            {article.comments && article.comments.length > 0 && (
              <div className="mb-10">
                <div className="flex items-center mb-6">
                  <FaComment
                    className="ml-2"
                    style={{ color: colors.primaryButton }}
                  />
                  <h3
                    className="text-xl font-semibold"
                    style={{ color: colors.headings }}>
                    نظرات کاربران:
                  </h3>
                </div>
                <div className="space-y-6">
                  {article.comments.map((comment, index) => (
                    <div
                      key={index}
                      className="p-5 rounded-xl transition-all duration-300 hover:shadow-md"
                      style={{ backgroundColor: `${colors.borders}30` }}>
                      <div className="flex justify-between items-start mb-3">
                        <div className="flex items-center">
                          <div
                            className="w-10 h-10 rounded-full flex items-center justify-center mr-3"
                            style={{
                              backgroundColor: `${colors.primaryButton}20`,
                            }}>
                            <FaUser style={{ color: colors.primaryButton }} />
                          </div>
                          <div>
                            <span
                              className="font-semibold block"
                              style={{ color: colors.headings }}>
                              {comment.author || "کاربر مهمان"}
                            </span>
                            {comment.date && (
                              <span
                                className="text-sm"
                                style={{ color: colors.textPrimary }}>
                                {formatDate(comment.date)}
                              </span>
                            )}
                          </div>
                        </div>
                        <div
                          className="flex"
                          style={{ color: colors.primaryButton }}>
                          {Array.from({ length: comment.stars || 0 }).map(
                            (_, i) => (
                              <FaStar key={i} className="ml-1" />
                            )
                          )}
                        </div>
                      </div>
                      <p
                        className="leading-relaxed"
                        style={{ color: colors.textPrimary }}>
                        {comment.text}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}
            <div
              className="pt-6 mt-8 border-t flex flex-col sm:flex-row justify-between items-center gap-4"
              style={{ borderColor: colors.borders }}>
              <div className="flex items-center">
                <div className="flex" style={{ color: colors.primaryButton }}>
                  {Array.from({ length: article.stars || 0 }).map((_, i) => (
                    <FaStar key={i} className="ml-1" />
                  ))}
                </div>
                <span
                  className="mr-3 text-sm"
                  style={{ color: colors.textPrimary }}>
                  {article.stars || 0} از 5
                </span>
              </div>
              <div className="flex space-x-3 space-x-reverse">
                <button
                  onClick={() => setIsBookmarked(!isBookmarked)}
                  className="w-12 h-12 rounded-full flex items-center justify-center transition-all duration-300"
                  style={{
                    backgroundColor: isBookmarked
                      ? colors.error
                      : `${colors.primaryButton}20`,
                    color: isBookmarked
                      ? colors.buttonTextPrimary
                      : colors.primaryButton,
                  }}>
                  <FaBookmark />
                </button>
                <button
                  onClick={() => setIsLiked(!isLiked)}
                  className="w-12 h-12 rounded-full flex items-center justify-center transition-all duration-300"
                  style={{
                    backgroundColor: isLiked
                      ? colors.error
                      : `${colors.primaryButton}20`,
                    color: isLiked
                      ? colors.buttonTextPrimary
                      : colors.primaryButton,
                  }}>
                  <FaHeart />
                </button>
                <button
                  onClick={handleShare}
                  className="w-12 h-12 rounded-full flex items-center justify-center transition-all duration-300"
                  style={{
                    backgroundColor: `${colors.primaryButton}20`,
                    color: colors.primaryButton,
                  }}>
                  <FaShareAlt />
                </button>
                <button
                  onClick={() => window.history.back()}
                  className="px-5 py-2.5 rounded-lg font-medium flex items-center transition-all duration-300 hover:opacity-90"
                  style={{
                    backgroundColor: colors.primaryButton,
                    color: colors.buttonTextPrimary,
                  }}>
                  <FaArrowRight className="ml-2" />
                  بازگشت
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ArticleDetail;
