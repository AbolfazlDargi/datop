import React, { useState, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../../context/AuthContext";
import api from "../../../../api/axiosInstance"; 

const ProductForm = () => {
  const { token, isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    title: "",
    body: "",
    price: "",
    final_price: "",
    discount_percent: "",
    InStock: "",
    product_type: "1",
    main_cat_id: "",
    share_post: 1,
    draft: 0,
    offer: "",
  });
  const [mode, setMode] = useState("create");
  const [productId, setProductId] = useState(null);
  const [categories, setCategories] = useState([]);
  const [categoriesLoading, setCategoriesLoading] = useState(true);
  const [categoriesError, setCategoriesError] = useState(null);
  const [customSettings, setCustomSettings] = useState([
    { key: "", value: "" },
  ]);
  const [tags, setTags] = useState([]);
  const [tagInput, setTagInput] = useState("");
  const [types, setTypes] = useState([]);
  const [typeInput, setTypeInput] = useState("");
  const [images, setImages] = useState([]);
  const [files, setFiles] = useState([]);
  const [imagePreview, setImagePreview] = useState([]);
  const [uploadedImageUrls, setUploadedImageUrls] = useState([]);
  const [showModal, setShowModal] = useState(false);
  const [responseData, setResponseData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const imageInputRef = useRef(null);
  const fileInputRef = useRef(null);

  useEffect(() => {
    if (!isAuthenticated || !token) {
      navigate("/login");
      return;
    }
    const fetchCategories = async () => {
      try {
        setCategoriesLoading(true);
        const response = await api.post(
          "/category/",
          {},
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );
        const categoriesData = response.data.data;
        if (categoriesData && Array.isArray(categoriesData)) {
          setCategories(categoriesData);
          if (categoriesData.length > 0) {
            setFormData((prev) => ({
              ...prev,
              main_cat_id: categoriesData[0].id,
            }));
          }
        } else {
          setCategoriesError("دسته‌بندی‌ها به درستی دریافت نشدند");
        }
      } catch (err) {
        setCategoriesError(
          "خطا در دریافت دسته‌بندی‌ها: " +
            (err.response?.data?.message || err.message)
        );
      } finally {
        setCategoriesLoading(false);
      }
    };
    fetchCategories();
  }, [isAuthenticated, token, navigate]);

  useEffect(() => {
    if (formData.price && formData.final_price) {
      const price = parseFloat(formData.price);
      const finalPrice = parseFloat(formData.final_price);
      if (price > 0 && finalPrice >= 0 && price > finalPrice) {
        const discount = ((price - finalPrice) / price) * 100;
        setFormData((prev) => ({
          ...prev,
          discount_percent: discount.toFixed(0),
        }));
      } else {
        setFormData((prev) => ({ ...prev, discount_percent: "" }));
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

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleSettingChange = (index, field, value) => {
    const newSettings = [...customSettings];
    newSettings[index][field] = value;
    setCustomSettings(newSettings);
  };

  const addCustomSetting = () => {
    setCustomSettings([...customSettings, { key: "", value: "" }]);
  };

  const removeCustomSetting = (index) => {
    if (customSettings.length > 1) {
      const newSettings = [...customSettings];
      newSettings.splice(index, 1);
      setCustomSettings(newSettings);
    }
  };

  const addTag = () => {
    if (tagInput.trim() !== "" && !tags.includes(tagInput.trim())) {
      setTags([...tags, tagInput.trim()]);
      setTagInput("");
    }
  };

  const removeTag = (tagToRemove) => {
    setTags(tags.filter((tag) => tag !== tagToRemove));
  };

  const addType = () => {
    if (typeInput.trim() !== "" && !types.includes(typeInput.trim())) {
      setTypes([...types, typeInput.trim()]);
      setTypeInput("");
    }
  };

  const removeType = (typeToRemove) => {
    setTypes(types.filter((type) => type !== typeToRemove));
  };

  const handleImageChange = (e) => {
    const selectedFiles = Array.from(e.target.files);
    setImages(selectedFiles);
    const previews = selectedFiles.map((file) => URL.createObjectURL(file));
    setImagePreview(previews);
    uploadImages(selectedFiles);
  };

  const uploadImages = async (imageFiles) => {
    if (!imageFiles || imageFiles.length === 0) {
      setUploadedImageUrls([]);
      return;
    }
    setLoading(true);
    try {
      const uploadPromises = imageFiles.map((image) => {
        const formData = new FormData();
        formData.append("file", image);
        return api.post("/upload/", formData, {
          headers: {
            "Content-Type": "multipart/form-data",
            Authorization: `Bearer ${token}`,
          },
        });
      });
      const responses = await Promise.all(uploadPromises);
      const imageUrls = responses
        .map((response) => {
          if (
            response.status === 200 &&
            response.data &&
            response.data.status
          ) {
            return `${response.data.file}`;
          }
          return null;
        })
        .filter((url) => url !== null);
      setUploadedImageUrls(imageUrls);
    } catch (err) {
      setError("خطا در آپلود تصاویر: " + (err.message || ""));
    } finally {
      setLoading(false);
    }
  };

  const handleFileChange = (e) => {
    setFiles(Array.from(e.target.files));
  };

  const uploadFiles = async () => {
    if (files.length === 0) return [];
    try {
      const uploadPromises = files.map((file) => {
        const formData = new FormData();
        formData.append("file", file);
        return api.post("/upload/", formData, {
          headers: {
            "Content-Type": "multipart/form-data",
            Authorization: `Bearer ${token}`,
          },
        });
      });
      const responses = await Promise.all(uploadPromises);
      return responses
        .map((response) => {
          if (
            response.status === 200 &&
            response.data &&
            response.data.status
          ) {
            return `${response.data.file}`;
          }
          return null;
        })
        .filter((url) => url !== null);
    } catch (err) {
      console.error("خطا در آپلود فایل:", err);
      throw new Error("خطا در آپلود فایل");
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      let payload = {};
      let url = "/articles/";
      let method = "post";
      if (mode === "create") {
        const uploadedFileUrls = await uploadFiles();
        const selectedCategory = categories.find(
          (cat) => cat.id === parseInt(formData.main_cat_id)
        );
        payload = {
          price: parseFloat(formData.price),
          title: formData.title,
          images: uploadedImageUrls,
          customSettings: customSettings
            .filter((setting) => setting.key.trim() !== "")
            .map((setting) => setting.key),
          body: formData.body,
          product_options: {
            title: formData.title,
            price: parseFloat(formData.price),
            final_price:
              parseFloat(formData.final_price) || parseFloat(formData.price),
          },
          InStock: parseInt(formData.InStock, 10),
          product_type: parseInt(formData.product_type, 10),
          files: uploadedFileUrls,
          share_post: formData.share_post ? 1 : 0,
          tags: tags,
          draft: formData.draft ? 1 : 0,
          main_cat_slug: selectedCategory?.slug || "",
          tags_list: tags,
          stock: parseInt(formData.InStock, 10),
          offer: formData.offer
            ? parseInt(formData.discount_percent, 10) || 0
            : 0,
          types: types,
        };
      } else if (mode === "update") {
        if (!productId)
          throw new Error("شناسه محصول برای بروزرسانی الزامی است");
        payload = {
          id: productId,
          price: parseFloat(formData.price),
          title: formData.title,
          images: uploadedImageUrls,
          body: formData.body,
        };
      } else if (mode === "delete") {
        if (!productId) throw new Error("شناسه محصول برای حذف الزامی است");
        payload = {
          id: productId,
          delete: true,
        };
      }
      const response = await api({
        url,
        method,
        headers: {
          Authorization: `Bearer ${token}`,
        },
        data: payload,
      });
      setResponseData(response.data);
      setShowModal(true);
      if (mode === "create") resetForm();
    } catch (err) {
      setError(
        "خطا در ارسال فرم: " + (err.response?.data?.message || err.message)
      );
    } finally {
      setLoading(false);
    }
  };

  const resetForm = () => {
    setFormData({
      title: "",
      body: "",
      price: "",
      final_price: "",
      discount_percent: "",
      InStock: "",
      product_type: "1",
      main_cat_id: categories.length > 0 ? categories[0].id : "",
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
    setUploadedImageUrls([]);
  };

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
          {categoriesError && (
            <div className="mb-6 p-4 bg-yellow-50 text-yellow-700 rounded-md">
              {categoriesError}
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
                گزینه‌های انتشار
              </label>
              <div className="flex flex-wrap gap-4">
                <div className="flex items-center">
                  <input
                    type="checkbox"
                    id="share_post"
                    name="share_post"
                    checked={formData.share_post}
                    onChange={handleChange}
                    className="h-4 w-4 text-blue-600 rounded"
                  />
                  <label htmlFor="share_post" className="mr-2 text-gray-700">
                    اشتراک گذاری پست
                  </label>
                </div>
                <div className="flex items-center">
                  <input
                    type="checkbox"
                    id="draft"
                    name="draft"
                    checked={formData.draft}
                    onChange={handleChange}
                    className="h-4 w-4 text-blue-600 rounded"
                  />
                  <label htmlFor="draft" className="mr-2 text-gray-700">
                    ذخیره به عنوان پیش‌نویس
                  </label>
                </div>
                <div className="flex items-center">
                  <input
                    type="checkbox"
                    id="offer"
                    name="offer"
                    checked={formData.offer}
                    onChange={handleChange}
                    className="h-4 w-4 text-blue-600 rounded"
                  />
                  <label htmlFor="offer" className="mr-2 text-gray-700">
                    محصول ویژه (تخفیف دار)
                  </label>
                </div>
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
                  {loading && images.length > 0 && (
                    <p className="text-sm text-gray-600">
                      در حال آپلود تصاویر...
                    </p>
                  )}
                </div>
                {imagePreview.length > 0 && (
                  <div className="flex flex-wrap gap-4 mt-4">
                    {imagePreview.map((src, index) => (
                      <div key={index} className="relative">
                        <img
                          src={src}
                          alt={`Preview ${index}`}
                          className="w-24 h-24 object-cover rounded-md border border-gray-300"
                        />
                        {uploadedImageUrls[index] && (
                          <div className="absolute top-0 right-0 bg-green-500 text-white text-xs px-1 rounded-bl-md">
                            ✓
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
            <div className="mb-6">
              <label className="block text-gray-700 font-medium mb-2">
                فایل‌های مرتبط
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
                htmlFor="main_cat_id"
                className="block text-gray-700 font-medium mb-2">
                دسته‌بندی اصلی
              </label>
              {categoriesLoading ? (
                <div className="w-full px-4 py-2 border border-gray-300 rounded-md bg-gray-100">
                  در حال بارگذاری...
                </div>
              ) : (
                <select
                  id="main_cat_id"
                  name="main_cat_id"
                  value={formData.main_cat_id}
                  onChange={handleChange}
                  required
                  className="w-full px-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500">
                  {categories.map((category) => (
                    <option key={category.id} value={category.id}>
                      {category.title}
                    </option>
                  ))}
                </select>
              )}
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
                      className="px-3 py-2 bg-red-600 text-white rounded-md hover:bg-red-700">
                      <i className="fas fa-times"></i>
                    </button>
                  </div>
                ))}
                <button
                  type="button"
                  onClick={addCustomSetting}
                  className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700">
                  <i className="fas fa-plus ml-2"></i> افزودن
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
                  className="w-full px-4 py-2 border border-gray-300 rounded-md"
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
                  className="w-full px-4 py-2 border border-gray-300 rounded-md"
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
                disabled={loading || categoriesLoading}
                className="px-6 py-3 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50">
                {loading ? "در حال ارسال..." : "ثبت محصول"}
              </button>
              <button
                type="button"
                onClick={resetForm}
                className="px-6 py-3 bg-gray-600 text-white rounded-md hover:bg-gray-700">
                پاک کردن فرم
              </button>
            </div>
          </form>
        </div>
      </div>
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
              <pre className="bg-gray-100 p-4 rounded-md overflow-x-auto text-sm">
                {responseData && JSON.stringify(responseData, null, 2)}
              </pre>
            </div>
          </div>
        </div>
      )}
      <link
        rel="stylesheet"
        href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css"
      />
    </div>
  );
};

export default ProductForm;
