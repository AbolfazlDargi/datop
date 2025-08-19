import React, { useState, useEffect } from "react";
import { useParams, Link } from "react-router-dom";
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
  FaBox,
  FaMoneyBillWave,
  FaWarehouse,
  FaShoppingCart,
  FaCheck,
  FaTimes,
} from "react-icons/fa";
import api from "../../api/axiosInstance"; // تغییر این خط

const ProductDetail = () => {
  const { id } = useParams();
  const [product, setProduct] = useState(null);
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
  const [quantity, setQuantity] = useState(1);
  const [selectedOptions, setSelectedOptions] = useState({});

  useEffect(() => {
    const fetchData = async () => {
      try {
        // استفاده از نمونه api به جای axios مستقیم
        const [productResponse, siteResponse] = await Promise.all([
          api.get(`/datop.ir/articles/`),
          api.post("/datop.ir/"),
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

        if (productResponse.data?.Status) {
          const productData = productResponse.data.result;
          const price = parseFloat(productData.price) || 0;
          const offer = parseFloat(productData.offer) || 0;
          const calculatedFinalPrice =
            offer > 0 && price > 0
              ? Math.round(price * (1 - offer / 100))
              : price;
          let productOptions =
            parseJsonString(productData.product_options) || {};
          productOptions.title = productOptions.title || productData.title;
          productOptions.price = price;
          productOptions.offer = offer;
          productOptions.final_price = calculatedFinalPrice;
          setProduct({
            ...productData,
            images_url: Array.isArray(productData.images_url)
              ? productData.images_url
              : parseJsonString(productData.images_url) || [],
            tags_list:
              parseJsonString(productData.tags_list) ||
              parseJsonString(productData.tags) ||
              [],
            customSettings: parseJsonString(productData.customSettings) || [],
            product_options: productOptions,
            files: parseJsonString(productData.files) || [],
            types: parseJsonString(productData.types) || [],
            comments: parseJsonString(productData.comments) || [],
          });
        } else {
          setError("محصولی یافت نشد");
        }
      } catch (err) {
        setError("خطا در دریافت اطلاعات محصول");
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

  const formatPrice = (price) => {
    return new Intl.NumberFormat("fa-IR").format(price) + " تومان";
  };

  const handleShare = () => {
    if (navigator.share) {
      navigator.share({
        title: product.title,
        text: product.body.substring(0, 100) + "...",
        url: window.location.href,
      });
    } else {
      navigator.clipboard.writeText(window.location.href);
      alert("لینک محصول به کلیپ‌بورد کپی شد!");
    }
  };

  const handleAddToCart = () => {
    // منطق افزودن به سبد خرید
    alert(`${quantity} عدد از محصول "${product.title}" به سبد خرید اضافه شد!`);
  };

  const handleOptionChange = (key, value) => {
    setSelectedOptions((prev) => ({
      ...prev,
      [key]: value,
    }));
  };

  const incrementQuantity = () => {
    if (quantity < (product.InStock || product.stock || 10)) {
      setQuantity((prev) => prev + 1);
    }
  };

  const decrementQuantity = () => {
    if (quantity > 1) {
      setQuantity((prev) => prev - 1);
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
            خطا در بارگذاری محصول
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
            بازگشت به صفحه اصلی
          </Link>
        </div>
      </div>
    );

  if (!product)
    return (
      <div
        className="flex flex-col justify-center items-center h-screen p-4"
        style={{ backgroundColor: colors.backgrounds }}>
        <div className="text-center">
          <div className="text-5xl mb-4">📦</div>
          <h2
            className="text-2xl font-bold mb-2"
            style={{ color: colors.headings }}>
            محصولی یافت نشد
          </h2>
          <p className="mb-6" style={{ color: colors.textPrimary }}>
            محصول مورد نظر شما وجود ندارد یا حذف شده است.
          </p>
          <Link
            to="/"
            className="px-6 py-3 rounded-lg font-medium transition-all hover:opacity-90"
            style={{
              backgroundColor: colors.primaryButton,
              color: colors.buttonTextPrimary,
            }}>
            بازگشت به صفحه اصلی
          </Link>
        </div>
      </div>
    );

  const productOptions = product.product_options || {};
  const finalPrice = productOptions.final_price;
  const price = productOptions.price;
  const offer = productOptions.offer;

  return (
    <div
      className="min-h-screen transition-colors duration-300"
      style={{ backgroundColor: colors.backgrounds }}>
      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* دکمه بازگشت */}
        <div className="mb-6">
          <Link
            to="/products"
            className="inline-flex items-center px-4 py-2 rounded-lg transition-all duration-300 hover:opacity-80"
            style={{
              backgroundColor: `${colors.primaryButton}10`,
              color: colors.primaryButton,
            }}>
            <FaArrowRight className="ml-2" />
            بازگشت به لیست محصولات
          </Link>
        </div>
        <div
          className="bg-white rounded-2xl overflow-hidden shadow-xl transition-all duration-300 hover:shadow-2xl"
          style={{ backgroundColor: colors.cardBg }}>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* بخش تصاویر محصول */}
            <div className="p-6">
              {product.images_url?.length > 0 ? (
                <div className="space-y-4">
                  <div className="h-96 overflow-hidden rounded-xl">
                    <img
                      src={product.images_url[0]}
                      alt={product.title}
                      className="w-full h-full object-cover transition-transform duration-700 hover:scale-105"
                      onError={(e) => {
                        e.target.onerror = null;
                        e.target.src = `data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100' fill='%23${colors.borders.substring(
                          1
                        )}'%3E%3Crect width='100' height='100'/%3E%3C/svg%3E`;
                      }}
                    />
                  </div>
                  {product.images_url.length > 1 && (
                    <div className="grid grid-cols-4 gap-2">
                      {product.images_url.slice(1, 5).map((image, index) => (
                        <div
                          key={index}
                          className="h-24 overflow-hidden rounded-lg">
                          <img
                            src={image}
                            alt={`${product.title} ${index + 2}`}
                            className="w-full h-full object-cover transition-transform duration-300 hover:scale-110"
                          />
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ) : (
                <div
                  className="h-96 flex items-center justify-center rounded-xl"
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
                          d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
                        />
                      </svg>
                    </div>
                    <p
                      className="text-lg"
                      style={{ color: colors.textPrimary }}>
                      تصویری برای این محصول وجود ندارد
                    </p>
                  </div>
                </div>
              )}
              {/* دکمه‌های عملیات */}
              <div className="flex justify-center space-x-4 mt-6">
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
              </div>
            </div>
            {/* بخش اطلاعات محصول */}
            <div className="p-6">
              {/* بخش عنوان و وضعیت محصول */}
              <div className="mb-6">
                <div className="flex justify-between items-start mb-4">
                  <h1
                    className="text-3xl font-bold leading-tight"
                    style={{ color: colors.headings }}>
                    {product.title}
                  </h1>
                  {product.draft === 1 && (
                    <span
                      className="px-3 py-1 text-sm font-semibold rounded-full"
                      style={{ backgroundColor: "#FEF3C7", color: "#92400E" }}>
                      پیش‌نویس
                    </span>
                  )}
                </div>
                {/* بخش اطلاعات متا */}
                <div
                  className="flex flex-wrap gap-4 text-sm mb-6"
                  style={{ color: colors.textPrimary }}>
                  <div className="flex items-center">
                    <FaCalendarAlt
                      className="ml-2"
                      style={{ color: colors.primaryButton }}
                    />
                    <span>{formatDate(product.publish_date)}</span>
                  </div>
                  <div className="flex items-center">
                    <FaFolder
                      className="ml-2"
                      style={{ color: colors.primaryButton }}
                    />
                    <span>دسته: {product.main_cat_slug}</span>
                  </div>
                  {product.domain && (
                    <div className="flex items-center">
                      <FaGlobe
                        className="ml-2"
                        style={{ color: colors.primaryButton }}
                      />
                      <span>منبع: {product.domain}</span>
                    </div>
                  )}
                  {product.view_count && (
                    <div className="flex items-center">
                      <FaEye
                        className="ml-2"
                        style={{ color: colors.primaryButton }}
                      />
                      <span>{product.view_count} بازدید</span>
                    </div>
                  )}
                </div>
              </div>
              {/* بخش قیمت و موجودی */}
              <div
                className="mb-8 p-6 rounded-xl"
                style={{ backgroundColor: `${colors.borders}20` }}>
                <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
                  <div>
                    <div className="flex items-center mb-2">
                      <FaMoneyBillWave
                        className="ml-2"
                        style={{ color: colors.success }}
                      />
                      <h3
                        className="font-semibold"
                        style={{ color: colors.headings }}>
                        قیمت:
                      </h3>
                    </div>
                    <div className="flex items-center">
                      {offer > 0 && (
                        <span
                          className="ml-3 text-lg line-through"
                          style={{ color: colors.error }}>
                          {formatPrice(price)}
                        </span>
                      )}
                      <span
                        className="text-2xl font-bold"
                        style={{ color: colors.success }}>
                        {formatPrice(finalPrice)}
                      </span>
                      {offer > 0 && (
                        <span
                          className="mr-2 px-2 py-1 text-xs font-bold rounded-full"
                          style={{
                            backgroundColor: colors.error,
                            color: colors.buttonTextPrimary,
                          }}>
                          {offer}% تخفیف
                        </span>
                      )}
                    </div>
                  </div>
                  {(product.InStock !== undefined ||
                    product.stock !== undefined) && (
                    <div>
                      <div className="flex items-center mb-2">
                        <FaWarehouse
                          className="ml-2"
                          style={{ color: colors.primaryButton }}
                        />
                        <h3
                          className="font-semibold"
                          style={{ color: colors.headings }}>
                          موجودی:
                        </h3>
                      </div>
                      <span
                        className="text-xl font-medium"
                        style={{
                          color:
                            (product.InStock || product.stock) > 0
                              ? colors.success
                              : colors.error,
                        }}>
                        {(product.InStock || product.stock) > 0
                          ? `${product.InStock || product.stock} عدد در انبار`
                          : "ناموجود"}
                      </span>
                    </div>
                  )}
                </div>
                {/* بخش انتخاب گزینه‌ها */}
                {Object.keys(productOptions).length > 0 && (
                  <div className="mb-6">
                    <h3
                      className="font-semibold mb-3"
                      style={{ color: colors.headings }}>
                      گزینه‌های محصول:
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      {Object.entries(productOptions).map(([key, value]) => {
                        if (
                          key === "title" ||
                          key === "price" ||
                          key === "offer" ||
                          key === "final_price"
                        )
                          return null;
                        if (Array.isArray(value)) {
                          return (
                            <div key={key} className="mb-3">
                              <label
                                className="block text-sm font-medium mb-2"
                                style={{ color: colors.textPrimary }}>
                                {key}:
                              </label>
                              <div className="flex flex-wrap gap-2">
                                {value.map((option, idx) => (
                                  <button
                                    key={idx}
                                    onClick={() =>
                                      handleOptionChange(key, option)
                                    }
                                    className={`px-3 py-1.5 rounded-lg text-sm transition-all duration-300 ${
                                      selectedOptions[key] === option
                                        ? "font-medium"
                                        : "opacity-70 hover:opacity-100"
                                    }`}
                                    style={{
                                      backgroundColor:
                                        selectedOptions[key] === option
                                          ? colors.primaryButton
                                          : colors.borders,
                                      color:
                                        selectedOptions[key] === option
                                          ? colors.buttonTextPrimary
                                          : colors.textPrimary,
                                    }}>
                                    {option}
                                  </button>
                                ))}
                              </div>
                            </div>
                          );
                        } else if (
                          typeof value === "string" ||
                          typeof value === "number"
                        ) {
                          return (
                            <div key={key} className="mb-3">
                              <label
                                className="block text-sm font-medium mb-2"
                                style={{ color: colors.textPrimary }}>
                                {key}:
                              </label>
                              <input
                                type="text"
                                value={value}
                                readOnly
                                className="w-full px-3 py-2 rounded-lg"
                                style={{
                                  backgroundColor: colors.borders,
                                  color: colors.textPrimary,
                                  border: `1px solid ${colors.borders}`,
                                }}
                              />
                            </div>
                          );
                        }
                        return null;
                      })}
                    </div>
                  </div>
                )}
                {/* بخش تعداد و دکمه افزودن به سبد خرید */}
                <div className="flex flex-wrap items-center justify-between gap-4">
                  <div className="flex items-center">
                    <span
                      className="ml-3 font-medium"
                      style={{ color: colors.textPrimary }}>
                      تعداد:
                    </span>
                    <div
                      className="flex items-center border rounded-lg"
                      style={{ borderColor: colors.borders }}>
                      <button
                        onClick={decrementQuantity}
                        className="px-3 py-2 text-lg"
                        style={{ color: colors.textPrimary }}
                        disabled={quantity <= 1}>
                        -
                      </button>
                      <span
                        className="px-4 py-2 font-medium"
                        style={{ color: colors.textPrimary }}>
                        {quantity}
                      </span>
                      <button
                        onClick={incrementQuantity}
                        className="px-3 py-2 text-lg"
                        style={{ color: colors.textPrimary }}
                        disabled={
                          quantity >= (product.InStock || product.stock || 10)
                        }>
                        +
                      </button>
                    </div>
                  </div>
                  <button
                    onClick={handleAddToCart}
                    disabled={(product.InStock || product.stock) <= 0}
                    className="px-6 py-3 rounded-lg font-medium flex items-center transition-all duration-300 hover:opacity-90"
                    style={{
                      backgroundColor:
                        (product.InStock || product.stock) <= 0
                          ? colors.secondaryButton
                          : colors.primaryButton,
                      color: colors.buttonTextPrimary,
                      cursor:
                        (product.InStock || product.stock) <= 0
                          ? "not-allowed"
                          : "pointer",
                      opacity:
                        (product.InStock || product.stock) <= 0 ? 0.7 : 1,
                    }}>
                    <FaShoppingCart className="ml-2" />
                    {(product.InStock || product.stock) <= 0
                      ? "ناموجود"
                      : "افزودن به سبد خرید"}
                  </button>
                </div>
              </div>
              {/* بخش نوع محصول */}
              {product.product_type && (
                <div className="mb-8">
                  <div className="flex items-center mb-3">
                    <FaBox
                      className="ml-2"
                      style={{ color: colors.primaryButton }}
                    />
                    <h3
                      className="font-semibold"
                      style={{ color: colors.headings }}>
                      نوع محصول:
                    </h3>
                  </div>
                  <span
                    className="px-4 py-2 rounded-full text-sm font-medium inline-block"
                    style={{
                      backgroundColor: `${colors.primaryButton}20`,
                      color: colors.primaryButton,
                    }}>
                    {product.product_type === 1
                      ? "فیزیکی"
                      : product.product_type === 2
                      ? "دیجیتال"
                      : product.product_type}
                  </span>
                </div>
              )}
              {/* بخش محتوای محصول */}
              <div
                className="prose max-w-none mb-10"
                style={{ color: colors.textPrimary }}>
                <div
                  className="leading-relaxed text-justify"
                  dangerouslySetInnerHTML={{ __html: product.body }}
                />
              </div>
              {/* بخش برچسب‌ها */}
              {product.tags_list?.length > 0 && (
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
                    {product.tags_list.map((tag, index) => (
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
              {/* بخش تنظیمات سفارشی */}
              {product.customSettings && product.customSettings.length > 0 && (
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
                    {product.customSettings.map((setting, index) => (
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
              {/* بخش فایل‌ها */}
              {product.files && product.files.length > 0 && (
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
                    {product.files.map((file, index) => (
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
              {/* بخش انواع */}
              {product.types && product.types.length > 0 && (
                <div className="mb-10">
                  <div className="flex items-center mb-4">
                    <FaBox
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
                    {product.types.map((type, index) => (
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
              {/* بخش نظرات */}
              {product.comments && product.comments.length > 0 && (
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
                    {product.comments.map((comment, index) => (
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
              {/* بخش امتیاز و دکمه بازگشت */}
              <div
                className="pt-6 mt-8 border-t flex flex-col sm:flex-row justify-between items-center gap-4"
                style={{ borderColor: colors.borders }}>
                <div className="flex items-center">
                  <div className="flex" style={{ color: colors.primaryButton }}>
                    {Array.from({ length: product.stars || 0 }).map((_, i) => (
                      <FaStar key={i} className="ml-1" />
                    ))}
                  </div>
                  <span
                    className="mr-3 text-sm"
                    style={{ color: colors.textPrimary }}>
                    {product.stars || 0} از 5
                  </span>
                </div>
                <div className="flex space-x-3 space-x-reverse">
                  <button
                    onClick={handleShare}
                    className="px-5 py-2.5 rounded-lg font-medium flex items-center transition-all duration-300 hover:opacity-90"
                    style={{
                      backgroundColor: `${colors.primaryButton}20`,
                      color: colors.primaryButton,
                    }}>
                    <FaShareAlt className="ml-2" />
                    اشتراک‌گذاری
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
    </div>
  );
};

export default ProductDetail;
