import React, { useState, useEffect, useRef } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../../context/AuthContext";

const ProductForm = () => {
  const { token, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  // State برای فیلدهای اصلی فرم
  const [formData, setFormData] = useState({
    title: "",
    body: "",
    price: "",
    final_price: "",
    discount_percent: "",
    InStock: "",
    product_type: "1",
    main_cat_slug: "backpacks",
    share_post: false,
    draft: false,
    offer: false,
  });

  // State برای تنظیمات سفارشی
  const [customSettings, setCustomSettings] = useState([
    { key: "", value: "" },
  ]);

  // State برای برچسب‌ها
  const [tags, setTags] = useState([]);
  const [tagInput, setTagInput] = useState("");

  // State برای انواع محصول
  const [types, setTypes] = useState([]);
  const [typeInput, setTypeInput] = useState("");

  // State برای فایل‌ها
  const [images, setImages] = useState([]);
  const [files, setFiles] = useState([]);
  const [imagePreview, setImagePreview] = useState([]);

  // State برای مدیریت مدال
  const [showModal, setShowModal] = useState(false);
  const [responseData, setResponseData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // Ref برای فایل‌ها
  const imageInputRef = useRef(null);
  const fileInputRef = useRef(null);

  // بررسی احراز هویت کاربر
  useEffect(() => {
    if (!isAuthenticated || !token) {
      navigate("/login");
    }
  }, [isAuthenticated, token, navigate]);

  // محاسبه خودکار تخفیف و قیمت نهایی
  useEffect(() => {
    if (formData.price && formData.final_price) {
      const price = parseFloat(formData.price);
      const finalPrice = parseFloat(formData.final_price);
      if (price > 0 && finalPrice > 0) {
        const discount = ((price - finalPrice) / price) * 100;
        setFormData((prev) => ({
          ...prev,
          discount_percent: discount.toFixed(0),
        }));
      }
    }
  }, [formData.price, formData.final_price]);

  useEffect(() => {
    if (formData.price && formData.discount_percent) {
      const price = parseFloat(formData.price);
      const discount = parseFloat(formData.discount_percent);
      if (price > 0 && discount >= 0 && discount <= 100) {
        const finalPrice = price - (price * discount) / 100;
        setFormData((prev) => ({
          ...prev,
          final_price: finalPrice.toFixed(0),
        }));
      }
    }
  }, [formData.price, formData.discount_percent]);

  // مدیریت تغییرات فیلدهای اصلی
  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  // مدیریت تغییرات تنظیمات سفارشی
  const handleSettingChange = (index, field, value) => {
    const newSettings = [...customSettings];
    newSettings[index][field] = value;
    setCustomSettings(newSettings);
  };

  // افزودن تنظیم سفارشی جدید
  const addCustomSetting = () => {
    setCustomSettings([...customSettings, { key: "", value: "" }]);
  };

  // حذف تنظیم سفارشی
  const removeCustomSetting = (index) => {
    if (customSettings.length > 1) {
      const newSettings = [...customSettings];
      newSettings.splice(index, 1);
      setCustomSettings(newSettings);
    }
  };

  // افزودن برچسب
  const addTag = () => {
    if (tagInput.trim() !== "" && !tags.includes(tagInput.trim())) {
      setTags([...tags, tagInput.trim()]);
      setTagInput("");
    }
  };

  // حذف برچسب
  const removeTag = (tagToRemove) => {
    setTags(tags.filter((tag) => tag !== tagToRemove));
  };

  // افزودن نوع محصول
  const addType = () => {
    if (typeInput.trim() !== "" && !types.includes(typeInput.trim())) {
      setTypes([...types, typeInput.trim()]);
      setTypeInput("");
    }
  };

  // حذف نوع محصول
  const removeType = (typeToRemove) => {
    setTypes(types.filter((type) => type !== typeToRemove));
  };

  // مدیریت تغییر تصاویر
  const handleImageChange = (e) => {
    const files = Array.from(e.target.files);
    setImages(files);
    // ایجاد پیش‌نمایش تصاویر
    const previews = [];
    files.forEach((file) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        previews.push(e.target.result);
        if (previews.length === files.length) {
          setImagePreview(previews);
        }
      };
      reader.readAsDataURL(file);
    });
  };

  // مدیریت تغییر فایل‌ها
  const handleFileChange = (e) => {
    setFiles(Array.from(e.target.files));
  };

  // آپلود تصاویر و دریافت URL
  const uploadImages = async () => {
    if (images.length === 0) return [];

    const imageUrls = [];

    for (const image of images) {
      const formData = new FormData();
      formData.append("image", image);
    }

    return imageUrls;
  };

  // آپلود فایل‌ها و دریافت URL
  const uploadFiles = async () => {
    if (files.length === 0) return [];

    const fileUrls = [];

    for (const file of files) {
      const formData = new FormData();
      formData.append("file", file);

      try {
        const response = await axios.post(
          "https://m8w.ir/api/v1/datop.ir/upload_file",
          formData,
          {
            headers: {
              "Content-Type": "multipart/form-data",
              Authorization: `Bearer ${token}`,
            },
          }
        );

        if (response.status === 200 && response.data) {
          const fileUrl = response.data.path || response.data.url;
          if (fileUrl) {
            fileUrls.push(fileUrl);
          }
        }
      } catch (err) {
        console.error("خطا در آپلود فایل:", err);
      }
    }

    return fileUrls;
  };

  // ارسال فرم
  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      // آپلود تصاویر و فایل‌ها
      const [uploadedImages, uploadedFiles] = await Promise.all([
        uploadImages(),
        uploadFiles(),
      ]);

      // آماده‌سازی داده‌ها برای ارسال به API
      const payload = {
        price: parseFloat(formData.price),
        title: formData.title,
        images:
          uploadedImages.length > 0
            ? uploadedImages
            : ["11223.jpg", "11234.jpeg"],
        customSettings: customSettings
          .filter(
            (setting) =>
              setting.key.trim() !== "" && setting.value.trim() !== ""
          )
          .map((setting) => ({ [setting.key]: setting.value })),
        images_url: [],
        body: formData.body,
        product_options: {
          title: formData.title,
          price: parseFloat(formData.price),
          final_price:
            parseFloat(formData.final_price) || parseFloat(formData.price),
          discount_percent: parseFloat(formData.discount_percent) || 0,
        },
        InStock: parseInt(formData.InStock),
        product_type: parseInt(formData.product_type),
        files:
          uploadedFiles.length > 0 ? uploadedFiles : ["manual_backpack.pdf"],
        share_post: formData.share_post ? 1 : 0,
        tags: tags,
        draft: formData.draft ? 1 : 0,
        main_cat_slug: formData.main_cat_slug,
        tags_list: tags,
        stock: parseInt(formData.InStock),
        offer: formData.offer ? 1 : 0,
        types: types,
      };

      // ارسال درخواست به API با Axios و توکن احراز هویت
      const response = await axios.post(
        "https://m8w.ir/api/v1/datop.ir/articles/",
        payload,
        {
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`, // ارسال توکن در هدر
          },
        }
      );

      // نمایش پاسخ موفقیت‌آمیز
      setResponseData(response.data);
      setShowModal(true);
      // ریست کردن فرم
      resetForm();
    } catch (err) {
      console.error("خطا در ارسال فرم:", err);
      setError(
        "خطا در ارسال فرم: " + (err.response?.data?.message || err.message)
      );
    } finally {
      setLoading(false);
    }
  };

  // ریست کردن فرم
  const resetForm = () => {
    setFormData({
      title: "",
      body: "",
      price: "",
      final_price: "",
      discount_percent: "",
      InStock: "",
      product_type: "1",
      main_cat_slug: "backpacks",
      share_post: false,
      draft: false,
      offer: false,
    });
    setCustomSettings([{ key: "", value: "" }]);
    setTags([]);
    setTagInput("");
    setTypes([]);
    setTypeInput("");
    setImages([]);
    setFiles([]);
    setImagePreview([]);
  };

  // بستن مدال
  const closeModal = () => {
    setShowModal(false);
    setResponseData(null);
  };

  return (
    <div className="min-h-screen bg-gray-100 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto bg-white rounded-lg shadow-md overflow-hidden">
        <div className="p-6">
          <h1 className="text-2xl font-bold text-center text-blue-600 mb-8">
            فرم ثبت محصول جدید
          </h1>
          {error && (
            <div className="mb-6 p-4 bg-red-50 text-red-700 rounded-md">
              {error}
            </div>
          )}
          <form onSubmit={handleSubmit}>
            <div className="mb-6">
              <label
                htmlFor="title"
                className="block text-gray-700 font-medium mb-2">
                عنوان محصول
              </label>
              <input
                type="text"
                id="title"
                name="title"
                value={formData.title}
                onChange={handleChange}
                required
                placeholder="مثال: کوله پشتی چرمی زنانه"
                className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div className="mb-6">
              <label
                htmlFor="body"
                className="block text-gray-700 font-medium mb-2">
                توضیحات محصول
              </label>
              <textarea
                id="body"
                name="body"
                value={formData.body}
                onChange={handleChange}
                rows="4"
                required
                placeholder="توضیحات کامل درباره محصول..."
                className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
              <div>
                <label
                  htmlFor="price"
                  className="block text-gray-700 font-medium mb-2">
                  قیمت اصلی (تومان)
                </label>
                <input
                  type="number"
                  id="price"
                  name="price"
                  value={formData.price}
                  onChange={handleChange}
                  required
                  className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label
                  htmlFor="final_price"
                  className="block text-gray-700 font-medium mb-2">
                  قیمت نهایی (تومان)
                </label>
                <input
                  type="number"
                  id="final_price"
                  name="final_price"
                  value={formData.final_price}
                  onChange={handleChange}
                  className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label
                  htmlFor="discount_percent"
                  className="block text-gray-700 font-medium mb-2">
                  درصد تخفیف
                </label>
                <input
                  type="number"
                  id="discount_percent"
                  name="discount_percent"
                  value={formData.discount_percent}
                  onChange={handleChange}
                  min="0"
                  max="100"
                  className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
              <div>
                <label
                  htmlFor="InStock"
                  className="block text-gray-700 font-medium mb-2">
                  تعداد موجودی
                </label>
                <input
                  type="number"
                  id="InStock"
                  name="InStock"
                  value={formData.InStock}
                  onChange={handleChange}
                  min="0"
                  required
                  className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
              <div>
                <label
                  htmlFor="product_type"
                  className="block text-gray-700 font-medium mb-2">
                  نوع محصول
                </label>
                <select
                  id="product_type"
                  name="product_type"
                  value={formData.product_type}
                  onChange={handleChange}
                  required
                  className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500">
                  <option value="1">کالای فیزیکی</option>
                  <option value="2">محصول دیجیتال</option>
                  <option value="3">خدمات</option>
                </select>
              </div>
            </div>
            <div className="mb-6">
              <label className="block text-gray-700 font-medium mb-2">
                تصاویر محصول
              </label>
              <div>
                <input
                  type="file"
                  id="images"
                  name="images"
                  ref={imageInputRef}
                  onChange={handleImageChange}
                  multiple
                  accept="image/*"
                  className="hidden"
                />
                <div className="flex items-center justify-center flex-col gap-2">
                  <label
                    htmlFor="images"
                    className="px-4 py-2 bg-blue-600 text-white rounded-md cursor-pointer hover:bg-blue-700 transition-colors">
                    <i className="fas fa-cloud-upload-alt ml-2"></i> انتخاب
                    تصاویر
                  </label>
                </div>
                {imagePreview.length > 0 && (
                  <div className="flex flex-wrap gap-4 mt-4">
                    {imagePreview.map((src, index) => (
                      <img
                        key={index}
                        src={src}
                        alt={`Preview ${index}`}
                        className="w-24 h-24 object-cover rounded-md border border-gray-300"
                      />
                    ))}
                  </div>
                )}
              </div>
            </div>
            <div className="mb-6">
              <label className="block text-gray-700 font-medium mb-2">
                فایل‌های مرتبط (مانند راهنما)
              </label>
              <div className="flex justify-center items-center flex-col gap-2">
                <input
                  type="file"
                  id="files"
                  name="files"
                  ref={fileInputRef}
                  onChange={handleFileChange}
                  multiple
                  className="hidden"
                />
                <label
                  htmlFor="files"
                  className="inline-block px-4 py-2 bg-blue-600 text-white rounded-md cursor-pointer hover:bg-blue-700 transition-colors">
                  <i className="fas fa-file-upload ml-2"></i> انتخاب فایل‌ها
                </label>
                {files.length > 0 && (
                  <ul className="mt-4 space-y-2">
                    {files.map((file, index) => (
                      <li
                        key={index}
                        className="flex items-center p-2 bg-gray-100 rounded-md">
                        <i className="fas fa-file text-blue-600 ml-2"></i>
                        {file.name}
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
            <div className="mb-6">
              <label
                htmlFor="main_cat_slug"
                className="block text-gray-700 font-medium mb-2">
                دسته‌بندی اصلی
              </label>
              <select
                id="main_cat_slug"
                name="main_cat_slug"
                value={formData.main_cat_slug}
                onChange={handleChange}
                required
                className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500">
                <option value="backpacks">کوله پشتی</option>
                <option value="bags">کیف</option>
                <option value="wallets">کیف پول</option>
                <option value="accessories">اکسسوری</option>
              </select>
            </div>
            <div className="mb-6">
              <label className="block text-gray-700 font-medium mb-2">
                تنظیمات سفارشی
              </label>
              <div>
                {customSettings.map((setting, index) => (
                  <div key={index} className="flex gap-4 mb-4">
                    <input
                      type="text"
                      placeholder="ویژگی (مثال: رنگ)"
                      value={setting.key}
                      onChange={(e) =>
                        handleSettingChange(index, "key", e.target.value)
                      }
                      className="flex-1 px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                    <input
                      type="text"
                      placeholder="مقدار (مثال: قهوه‌ای)"
                      value={setting.value}
                      onChange={(e) =>
                        handleSettingChange(index, "value", e.target.value)
                      }
                      className="flex-1 px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                    <button
                      type="button"
                      onClick={() => removeCustomSetting(index)}
                      className="px-3 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 transition-colors">
                      <i className="fas fa-times"></i>
                    </button>
                  </div>
                ))}
                <button
                  type="button"
                  onClick={addCustomSetting}
                  className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 transition-colors">
                  <i className="fas fa-plus ml-2"></i> افزودن تنظیم جدید
                </button>
              </div>
            </div>
            <div className="mb-6">
              <label className="block text-gray-700 font-medium mb-2">
                برچسب‌ها
              </label>
              <div>
                <input
                  type="text"
                  value={tagInput}
                  onChange={(e) => setTagInput(e.target.value)}
                  onKeyPress={(e) =>
                    e.key === "Enter" && (e.preventDefault(), addTag())
                  }
                  placeholder="برچسب را وارد و Enter بزنید"
                  className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                <div className="flex flex-wrap gap-2 mt-4">
                  {tags.map((tag, index) => (
                    <div
                      key={index}
                      className="flex items-center px-3 py-1 bg-blue-600 text-white rounded-full">
                      {tag}
                      <i
                        className="fas fa-times mr-2 cursor-pointer"
                        onClick={() => removeTag(tag)}></i>
                    </div>
                  ))}
                </div>
              </div>
            </div>
            <div className="mb-6">
              <label className="block text-gray-700 font-medium mb-2">
                انواع محصول
              </label>
              <div>
                <input
                  type="text"
                  value={typeInput}
                  onChange={(e) => setTypeInput(e.target.value)}
                  onKeyPress={(e) =>
                    e.key === "Enter" && (e.preventDefault(), addType())
                  }
                  placeholder="نوع را وارد و Enter بزنید"
                  className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                <div className="flex flex-wrap gap-2 mt-4">
                  {types.map((type, index) => (
                    <div
                      key={index}
                      className="flex items-center px-3 py-1 bg-blue-600 text-white rounded-full">
                      {type}
                      <i
                        className="fas fa-times mr-2 cursor-pointer"
                        onClick={() => removeType(type)}></i>
                    </div>
                  ))}
                </div>
              </div>
            </div>
            <div className="flex justify-center gap-6">
              <button
                type="submit"
                disabled={loading}
                className="px-6 py-3 bg-blue-600 text-white rounded-md hover:bg-blue-700 transition-colors disabled:opacity-50 disabled:cursor-not-allowed">
                {loading ? "در حال ارسال..." : "ثبت محصول"}
              </button>
              <button
                type="button"
                onClick={resetForm}
                className="px-6 py-3 bg-gray-600 text-white rounded-md hover:bg-gray-700 transition-colors">
                پاک کردن فرم
              </button>
            </div>
          </form>
        </div>
      </div>
      {/* Modal برای نمایش پاسخ موفقیت‌آمیز */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-bold text-green-600">
                  محصول با موفقیت ثبت شد!
                </h2>
                <button
                  onClick={closeModal}
                  className="text-gray-500 hover:text-gray-700">
                  <i className="fas fa-times text-xl"></i>
                </button>
              </div>
              <p className="mb-4">محصول با مشخصات زیر با موفقیت ثبت شد:</p>
              <pre className="bg-gray-100 p-4 rounded-md overflow-x-auto text-sm">
                {responseData && JSON.stringify(responseData, null, 2)}
              </pre>
            </div>
          </div>
        </div>
      )}
      {/* آیکون‌ها از Font Awesome */}
      <link
        rel="stylesheet"
        href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css"
      />
    </div>
  );
};

export default ProductForm;
