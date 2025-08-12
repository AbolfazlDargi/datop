import { useState, useRef, useEffect } from "react";
import axios from "axios";

const ArticleForm = ({ article, onDelete }) => {
  const isEditMode = !!article;

  const [formData, setFormData] = useState({
    title: "",
    body: "",
    tags: [],
    main_cat_slug: "",
    draft: 0,
    images: [],
    share_post: 1,
    tags_list: [],
  });

  const [selectedImages, setSelectedImages] = useState([]);
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [tags, setTags] = useState([]);

  const [contentBlocks, setContentBlocks] = useState([
    { type: "featured-image", id: "featured-image" },
    { type: "text", id: "body", content: "" },
  ]);

  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [response, setResponse] = useState(null);
  const [error, setError] = useState(null);
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [showBlockSelector, setShowBlockSelector] = useState(false);

  const [categories, setCategories] = useState([]);
  const [loadingCategories, setLoadingCategories] = useState(true);

  // Ref برای دسترسی به عناصر DOM
  const fileInputRef = useRef(null);
  const imageInputRef = useRef(null);
  const tagsInputRef = useRef(null);

  // useEffect برای دریافت دسته‌بندی‌ها
  useEffect(() => {
    const fetchCategories = async () => {
      setLoadingCategories(true);
      try {
        const response = await axios.get(
          "https://m8w.ir/api/v1/datop.ir/category/"
        );
        console.log("Categories response:", response.data);

        if (
          response.data &&
          response.data.status &&
          Array.isArray(response.data.data)
        ) {
          setCategories(response.data.data);
        } else {
          console.error("Invalid categories response format");
          setCategories([
            { id: "backpacks", title: "کوله پشتی" },
            { id: "bags", title: "کیف" },
            { id: "wallets", title: "کیف پول" },
            { id: "accessories", title: "اکسسوری" },
          ]);
        }
      } catch (error) {
        console.error("Error fetching categories:", error);
        // در صورت خطا، دسته‌بندی‌های پیش‌فرض را تنظیم کنید
        setCategories([
          { id: "backpacks", title: "کوله پشتی" },
          { id: "bags", title: "کیف" },
          { id: "wallets", title: "کیف پول" },
          { id: "accessories", title: "اکسسوری" },
        ]);
      } finally {
        setLoadingCategories(false);
      }
    };

    fetchCategories();
  }, []);

  // پر کردن فرم با داده‌های مقاله در حالت ویرایش
  useEffect(() => {
    if (isEditMode && article) {
      setFormData({
        title: article.title || "",
        body: article.body || "",
        tags: article.tags || [],
        main_cat_slug: article.main_cat_slug || "",
        draft: article.draft || 0,
        images: article.images || [],
        share_post: article.share_post || 1,
        tags_list: article.tags_list || [],
      });
      if (article.tags_list) {
        setTags(article.tags_list);
      }
    }
  }, [isEditMode, article]);

  // مدیریت تغییرات فیلدهای فرم
  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? (checked ? 1 : 0) : value,
    }));
  };

  // تابع برای آپلود فایل به سرور
  const uploadFile = async (file) => {
    const formData = new FormData();
    formData.append("file", file);
    try {
      const response = await axios.post(
        "https://m8w.ir/api/v1/datop.ir/upload/",
        formData,
        {
          headers: {
            "Content-Type": "multipart/form-data",
          },
        }
      );
      // فرض می‌کنیم پاسخ شامل آدرس فایل آپلود شده است
      return response.data.url;
    } catch (error) {
      console.error("Error uploading file:", error);
      throw error;
    }
  };

  // مدیریت آپلود تصاویر
  const handleImageUpload = (e) => {
    const files = e.target.files;
    if (!files.length) return;
    const newImages = [];
    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      const fileId = Date.now() + "-" + Math.floor(Math.random() * 1000);
      newImages.push({
        id: fileId,
        file: file,
        preview: URL.createObjectURL(file),
        name: file.name,
        uploaded: false, // وضعیت آپلود
        url: null, // آدرس فایل پس از آپلود
      });
    }
    setSelectedImages((prev) => [...prev, ...newImages]);
    e.target.value = "";
  };

  // مدیریت آپلود فایل‌ها
  const handleFileUpload = (e) => {
    const files = e.target.files;
    if (!files.length) return;
    const newFiles = [];
    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      const fileId = Date.now() + "-" + Math.floor(Math.random() * 1000);
      newFiles.push({
        id: fileId,
        file: file,
        name: file.name,
        uploaded: false, // وضعیت آپلود
        url: null, // آدرس فایل پس از آپلود
      });
    }
    setSelectedFiles((prev) => [...prev, ...newFiles]);
    e.target.value = "";
  };

  // حذف تصویر آپلود شده
  const removeImage = (id) => {
    setSelectedImages((prev) => prev.filter((img) => img.id !== id));
  };

  // حذف فایل آپلود شده
  const removeFile = (id) => {
    setSelectedFiles((prev) => prev.filter((file) => file.id !== id));
  };

  // مدیریت افزودن تگ
  const handleTagsKeyDown = (e) => {
    if (e.key === "," || e.key === "Enter") {
      e.preventDefault();
      const tagText = e.target.value.trim().replace(",", "");
      if (tagText && !tags.includes(tagText)) {
        setTags((prev) => [...prev, tagText]);
        e.target.value = "";
      }
    }
  };

  // حذف تگ
  const removeTag = (tagText) => {
    setTags((prev) => prev.filter((tag) => tag !== tagText));
  };

  // افزودن بلوک محتوایی جدید
  const addContentBlock = (type) => {
    const newBlock = {
      type,
      id: Date.now().toString(),
    };
    if (type === "text") {
      newBlock.content = "";
    } else if (type === "image") {
      newBlock.image = null;
      newBlock.caption = "";
    } else if (type === "file") {
      newBlock.file = null;
      newBlock.caption = "";
    } else if (type === "button") {
      newBlock.text = "";
      newBlock.url = "";
      newBlock.caption = "";
    }
    setContentBlocks((prev) => [...prev, newBlock]);
    setShowBlockSelector(false);
  };

  // حذف بلوک محتوایی
  const removeContentBlock = (id) => {
    setContentBlocks((prev) => prev.filter((block) => block.id !== id));
  };

  // مدیریت تغییرات در بلوک‌های محتوایی
  const handleContentBlockChange = (id, field, value) => {
    setContentBlocks((prev) =>
      prev.map((block) =>
        block.id === id ? { ...block, [field]: value } : block
      )
    );
  };

  const handleBlockImageUpload = (e, blockId) => {
    const file = e.target.files[0];
    if (!file) return;
    const preview = URL.createObjectURL(file);
    handleContentBlockChange(blockId, "image", {
      file,
      preview,
      name: file.name,
      uploaded: false,
      url: null,
    });
  };

  // مدیریت آپلود فایل در بلوک محتوایی
  const handleBlockFileUpload = (e, blockId) => {
    const file = e.target.files[0];
    if (!file) return;
    handleContentBlockChange(blockId, "file", {
      file,
      name: file.name,
      uploaded: false,
      url: null,
    });
  };

  // حذف تصویر از بلوک محتوایی
  const removeBlockImage = (blockId) => {
    handleContentBlockChange(blockId, "image", null);
  };

  // حذف فایل از بلوک محتوایی
  const removeBlockFile = (blockId) => {
    handleContentBlockChange(blockId, "file", null);
  };

  // تابع برای قالب‌بندی متن در ویرایشگر
  const formatText = (command) => {
    document.execCommand(command, false, null);
    if (command === "createLink") {
      const url = prompt("لینک را وارد کنید:", "http://");
      if (url) {
        document.execCommand("createLink", false, url);
      }
    }
    if (command === "insertImage") {
      const url = prompt("آدرس تصویر را وارد کنید:", "http://");
      if (url) {
        document.execCommand("insertImage", false, url);
      }
    }
  };

  // مدیریت ارسال فرم
  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setUploading(true);
    setError(null);

    try {
      // مرحله 1: آپلود تصاویر اصلی مقاله (اسلایدر)
      const uploadedImages = [];
      for (const image of selectedImages) {
        if (!image.uploaded) {
          const url = await uploadFile(image.file);
          uploadedImages.push({
            ...image,
            uploaded: true,
            url,
          });
        } else {
          uploadedImages.push(image);
        }
      }
      setSelectedImages(uploadedImages);

      // مرحله 2: آپلود فایل‌های ضمیمه
      const uploadedFiles = [];
      for (const file of selectedFiles) {
        if (!file.uploaded) {
          const url = await uploadFile(file.file);
          uploadedFiles.push({
            ...file,
            uploaded: true,
            url,
          });
        } else {
          uploadedFiles.push(file);
        }
      }
      setSelectedFiles(uploadedFiles);

      // مرحله 3: آپلود تصاویر و فایل‌های داخل بلوک‌های محتوایی
      const updatedContentBlocks = [...contentBlocks];
      for (let i = 0; i < updatedContentBlocks.length; i++) {
        const block = updatedContentBlocks[i];

        // آپلود تصویر در بلوک‌های تصویری
        if (block.type === "image" && block.image && !block.image.uploaded) {
          const url = await uploadFile(block.image.file);
          updatedContentBlocks[i] = {
            ...block,
            image: {
              ...block.image,
              uploaded: true,
              url,
            },
          };
        }

        // آپلود فایل در بلوک‌های فایلی
        if (block.type === "file" && block.file && !block.file.uploaded) {
          const url = await uploadFile(block.file.file);
          updatedContentBlocks[i] = {
            ...block,
            file: {
              ...block.file,
              uploaded: true,
              url,
            },
          };
        }
      }
      setContentBlocks(updatedContentBlocks);

      // مرحله 4: آماده‌سازی محتوای HTML مقاله
      let htmlContent = "";

      // افزودن تصویر شاخص اگر وجود داشته باشد
      const featuredImageBlock = updatedContentBlocks.find(
        (block) => block.type === "featured-image"
      );
      if (featuredImageBlock && featuredImageBlock.image) {
        htmlContent += `<figure>
          <img src="${featuredImageBlock.image.url}" alt="${
          featuredImageBlock.caption || ""
        }" />
          ${
            featuredImageBlock.caption
              ? `<figcaption>${featuredImageBlock.caption}</figcaption>`
              : ""
          }
        </figure>`;
      }

      // افزودن محتوای متنی اصلی
      const textBlock = updatedContentBlocks.find(
        (block) => block.id === "body"
      );
      if (textBlock && textBlock.content) {
        htmlContent += `<div class="article-body">${textBlock.content}</div>`;
      }

      // افزودن بلوک‌های اضافی
      for (const block of updatedContentBlocks) {
        if (block.type === "featured-image" || block.id === "body") continue;

        switch (block.type) {
          case "image":
            if (block.image) {
              htmlContent += `<figure class="content-block-image">
                <img src="${block.image.url}" alt="${block.caption || ""}" />
                ${
                  block.caption
                    ? `<figcaption>${block.caption}</figcaption>`
                    : ""
                }
              </figure>`;
            }
            break;
          case "text":
            if (block.content) {
              htmlContent += `<div class="content-block-text">${block.content}</div>`;
            }
            break;
          case "file":
            if (block.file) {
              htmlContent += `<div class="content-block-file">
                <a href="${block.file.url}" target="_blank" download="${
                block.file.name
              }">
                  ${block.caption || block.file.name}
                </a>
              </div>`;
            }
            break;
          case "button":
            if (block.text && block.url) {
              htmlContent += `<div class="content-block-button">
                <a href="${block.url}" class="article-button" target="_blank">
                  ${block.text}
                </a>
                ${
                  block.caption
                    ? `<div class="button-caption">${block.caption}</div>`
                    : ""
                }
              </div>`;
            }
            break;
        }
      }

      // مرحله 5: آماده‌سازی داده‌های نهایی برای ارسال
      const payload = {
        title: formData.title,
        body: htmlContent, // محتوای HTML کامل مقاله
        main_cat_slug: formData.main_cat_slug,
        draft: formData.draft,
        share_post: formData.share_post,
        tags_list: tags,
        images: uploadedImages.map((img) => img.url), // آدرس‌های تصاویر آپلود شده
      };

      // در حالت ویرایش، شناسه مقاله را هم ارسال می‌کنیم
      if (isEditMode) {
        payload.id = article.id;
      }

      const res = await axios.post(
        "https://m8w.ir/api/v1/datop.ir/articles/",
        payload,
        {
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
          },
        }
      );

      setResponse(res.data);
    } catch (err) {
      console.error("Error submitting form:", err);
      setError(err.response?.data?.detail || "خطا در ارسال درخواست");
    } finally {
      setLoading(false);
      setUploading(false);
    }
  };

  // مدیریت حذف مقاله
  const handleDelete = async () => {
    if (!article || !article.id) return;

    setDeleteLoading(true);
    setError(null);

    try {
      const res = await axios.post(
        "https://m8w.ir/api/v1/datop.ir/articles/",
        { id: article.id, delete: true },
        {
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
          },
        }
      );

      if (res.data.status) {
        if (onDelete) {
          onDelete(article.id);
        }
        alert("مقاله با موفقیت حذف شد");
      }
    } catch (err) {
      setError(err.response?.data?.detail || "خطا در حذف مقاله");
    } finally {
      setDeleteLoading(false);
    }
  };

  return (
    <div
      className="min-h-screen bg-gray-50 py-8 px-4 sm:px-6 lg:px-8"
      dir="rtl">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-10">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            {isEditMode ? "ویرایش مقاله" : "فرم ایجاد مقاله جدید"}
          </h1>
          <p className="text-gray-600">
            {isEditMode
              ? "فرم زیر را برای ویرایش مقاله پر کنید"
              : "فرم زیر را برای ثبت مقاله جدید پر کنید"}
          </p>
        </div>

        <div className="bg-white rounded-xl shadow-lg overflow-hidden">
          <div className="p-6">
            <form onSubmit={handleSubmit} className="space-y-6">
              {/* عنوان مقاله */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  عنوان مقاله
                </label>
                <input
                  type="text"
                  name="title"
                  value={formData.title}
                  onChange={handleChange}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="عنوان مقاله را وارد کنید"
                  required
                />
              </div>

              {/* تصاویر مقاله (اسلایدر) */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  تصاویر اسلایدر مقاله
                </label>
                <p className="text-sm text-gray-500 mb-2">
                  این تصاویر در اسلایدر اصلی مقاله نمایش داده خواهند شد
                </p>
                <div className="space-y-3">
                  <button
                    type="button"
                    onClick={() => imageInputRef.current?.click()}
                    className="flex items-center gap-2 px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg transition-colors">
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      className="h-5 w-5"
                      viewBox="0 0 20 20"
                      fill="currentColor">
                      <path
                        fillRule="evenodd"
                        d="M4 5a2 2 0 00-2 2v8a2 2 0 002 2h12a2 2 0 002-2V7a2 2 0 00-2-2h-1.586a1 1 0 01-.707-.293l-1.121-1.121A2 2 0 0011.172 3H8.828a2 2 0 00-1.414.586L6.293 4.707A1 1 0 015.586 5H4zm6 9a3 3 0 100-6 3 3 0 000 6z"
                        clipRule="evenodd"
                      />
                    </svg>
                    انتخاب تصاویر اسلایدر
                  </button>

                  <input
                    type="file"
                    ref={imageInputRef}
                    onChange={handleImageUpload}
                    multiple
                    accept="image/*"
                    className="hidden"
                  />

                  {selectedImages.length > 0 && (
                    <div className="flex flex-wrap gap-3 mt-2">
                      {selectedImages.map((image) => (
                        <div
                          key={image.id}
                          className="relative w-24 h-24 border border-gray-300 rounded-lg overflow-hidden">
                          <img
                            src={image.preview}
                            alt="Preview"
                            className="w-full h-full object-cover"
                          />
                          {image.uploaded && (
                            <div className="absolute top-0 right-0 bg-green-500 text-white text-xs px-1">
                              ✓
                            </div>
                          )}
                          <button
                            type="button"
                            onClick={() => removeImage(image.id)}
                            className="absolute top-1 left-1 bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center hover:bg-red-600">
                            ×
                          </button>
                          <div className="text-xs text-center p-1 truncate">
                            {image.name}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* دسته‌بندی اصلی */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  دسته‌بندی اصلی
                </label>
                {loadingCategories ? (
                  <div className="w-full px-4 py-2 border border-gray-300 rounded-lg bg-gray-50 text-gray-500">
                    در حال بارگذاری دسته‌بندی‌ها...
                  </div>
                ) : (
                  <select
                    name="main_cat_slug"
                    value={formData.main_cat_slug}
                    onChange={handleChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    required>
                    <option value="">-- انتخاب کنید --</option>
                    {categories.map((category) => (
                      <option key={category.id} value={category.id}>
                        {category.title}
                      </option>
                    ))}
                  </select>
                )}
              </div>

              {/* محتوای مقاله */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  محتوای مقاله
                </label>
                <div className="space-y-4">
                  {contentBlocks.map((block) => (
                    <div
                      key={block.id}
                      className="border border-gray-300 rounded-lg p-4 relative">
                      {/* دکمه‌های عملیات بلوک */}
                      <div className="absolute top-2 left-2 flex gap-1">
                        <button
                          type="button"
                          onClick={() => removeContentBlock(block.id)}
                          className="w-8 h-8 flex items-center justify-center bg-gray-100 hover:bg-gray-200 rounded-full text-gray-600"
                          title="حذف">
                          <svg
                            xmlns="http://www.w3.org/2000/svg"
                            className="h-4 w-4"
                            viewBox="0 0 20 20"
                            fill="currentColor">
                            <path
                              fillRule="evenodd"
                              d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z"
                              clipRule="evenodd"
                            />
                          </svg>
                        </button>
                      </div>

                      {/* محتوای بلوک بر اساس نوع */}
                      {block.type === "featured-image" && (
                        <div className="space-y-3">
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => {
                                const input = document.createElement("input");
                                input.type = "file";
                                input.accept = "image/*";
                                input.onchange = (e) =>
                                  handleBlockImageUpload(e, block.id);
                                input.click();
                              }}
                              className="flex items-center gap-2 px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg transition-colors">
                              <svg
                                xmlns="http://www.w3.org/2000/svg"
                                className="h-5 w-5"
                                viewBox="0 0 20 20"
                                fill="currentColor">
                                <path
                                  fillRule="evenodd"
                                  d="M4 5a2 2 0 00-2 2v8a2 2 0 002 2h12a2 2 0 002-2V7a2 2 0 00-2-2h-1.586a1 1 0 01-.707-.293l-1.121-1.121A2 2 0 0011.172 3H8.828a2 2 0 00-1.414.586L6.293 4.707A1 1 0 015.586 5H4zm6 9a3 3 0 100-6 3 3 0 000 6z"
                                  clipRule="evenodd"
                                />
                              </svg>
                              انتخاب تصویر شاخص
                            </button>
                          </div>

                          {block.image && (
                            <div className="relative w-32 h-32 border border-gray-300 rounded-lg overflow-hidden">
                              <img
                                src={block.image.preview}
                                alt="Preview"
                                className="w-full h-full object-cover"
                              />
                              {block.image.uploaded && (
                                <div className="absolute top-0 right-0 bg-green-500 text-white text-xs px-1">
                                  ✓
                                </div>
                              )}
                              <button
                                type="button"
                                onClick={() => removeBlockImage(block.id)}
                                className="absolute top-1 left-1 bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center hover:bg-red-600">
                                ×
                              </button>
                              <div className="text-xs text-center p-1 truncate">
                                {block.image.name}
                              </div>
                            </div>
                          )}

                          <input
                            type="text"
                            value={block.caption || ""}
                            onChange={(e) =>
                              handleContentBlockChange(
                                block.id,
                                "caption",
                                e.target.value
                              )
                            }
                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                            placeholder="عنوان تصویر"
                          />
                        </div>
                      )}

                      {block.type === "text" && (
                        <div className="space-y-3">
                          {/* نوار ابزار ویرایشگر */}
                          <div className="flex flex-wrap gap-1 p-2 bg-gray-100 rounded-lg">
                            <button
                              type="button"
                              onClick={() => formatText("bold")}
                              className="w-8 h-8 flex items-center justify-center bg-white hover:bg-gray-200 rounded text-gray-700"
                              title="بولد">
                              <svg
                                xmlns="http://www.w3.org/2000/svg"
                                className="h-4 w-4"
                                viewBox="0 0 20 20"
                                fill="currentColor">
                                <path
                                  fillRule="evenodd"
                                  d="M8 4a4 4 0 00-4 4v4a5 5 0 0010 0V8a4 4 0 00-4-4H8zm3 6a1 1 0 10-2 0v1a1 1 0 102 0v-1z"
                                  clipRule="evenodd"
                                />
                              </svg>
                            </button>
                            <button
                              type="button"
                              onClick={() => formatText("italic")}
                              className="w-8 h-8 flex items-center justify-center bg-white hover:bg-gray-200 rounded text-gray-700"
                              title="ایتالیک">
                              <svg
                                xmlns="http://www.w3.org/2000/svg"
                                className="h-4 w-4"
                                viewBox="0 0 20 20"
                                fill="currentColor">
                                <path
                                  fillRule="evenodd"
                                  d="M10 18a8 8 0 100-16 8 8 0 000 16zM7 9a1 1 0 000 2h6a1 1 0 100-2H7z"
                                  clipRule="evenodd"
                                />
                              </svg>
                            </button>
                            <button
                              type="button"
                              onClick={() => formatText("underline")}
                              className="w-8 h-8 flex items-center justify-center bg-white hover:bg-gray-200 rounded text-gray-700"
                              title="زیرخط">
                              <svg
                                xmlns="http://www.w3.org/2000/svg"
                                className="h-4 w-4"
                                viewBox="0 0 20 20"
                                fill="currentColor">
                                <path
                                  fillRule="evenodd"
                                  d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z"
                                  clipRule="evenodd"
                                />
                              </svg>
                            </button>
                            <button
                              type="button"
                              onClick={() => formatText("insertUnorderedList")}
                              className="w-8 h-8 flex items-center justify-center bg-white hover:bg-gray-200 rounded text-gray-700"
                              title="لیست بدون شماره">
                              <svg
                                xmlns="http://www.w3.org/2000/svg"
                                className="h-4 w-4"
                                viewBox="0 0 20 20"
                                fill="currentColor">
                                <path
                                  fillRule="evenodd"
                                  d="M3 5a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 5a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 5a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1z"
                                  clipRule="evenodd"
                                />
                              </svg>
                            </button>
                            <button
                              type="button"
                              onClick={() => formatText("insertOrderedList")}
                              className="w-8 h-8 flex items-center justify-center bg-white hover:bg-gray-200 rounded text-gray-700"
                              title="لیست شماره‌دار">
                              <svg
                                xmlns="http://www.w3.org/2000/svg"
                                className="h-4 w-4"
                                viewBox="0 0 20 20"
                                fill="currentColor">
                                <path
                                  fillRule="evenodd"
                                  d="M3 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1z"
                                  clipRule="evenodd"
                                />
                              </svg>
                            </button>
                            <button
                              type="button"
                              onClick={() => formatText("createLink")}
                              className="w-8 h-8 flex items-center justify-center bg-white hover:bg-gray-200 rounded text-gray-700"
                              title="لینک">
                              <svg
                                xmlns="http://www.w3.org/2000/svg"
                                className="h-4 w-4"
                                viewBox="0 0 20 20"
                                fill="currentColor">
                                <path
                                  fillRule="evenodd"
                                  d="M12.586 4.586a2 2 0 112.828 2.828l-3 3a2 2 0 01-2.828 0 1 1 0 00-1.414 1.414 4 4 0 005.656 0l3-3a4 4 0 00-5.656-5.656l-1.5 1.5a1 1 0 101.414 1.414l1.5-1.5zm-5 5a2 2 0 012.828 0 1 1 0 101.414-1.414 4 4 0 00-5.656 0l-3 3a4 4 0 105.656 5.656l1.5-1.5a1 1 0 10-1.414-1.414l-1.5 1.5a2 2 0 11-2.828-2.828l3-3z"
                                  clipRule="evenodd"
                                />
                              </svg>
                            </button>
                            <button
                              type="button"
                              onClick={() => formatText("insertImage")}
                              className="w-8 h-8 flex items-center justify-center bg-white hover:bg-gray-200 rounded text-gray-700"
                              title="تصویر">
                              <svg
                                xmlns="http://www.w3.org/2000/svg"
                                className="h-4 w-4"
                                viewBox="0 0 20 20"
                                fill="currentColor">
                                <path
                                  fillRule="evenodd"
                                  d="M4 5a2 2 0 00-2 2v8a2 2 0 002 2h12a2 2 0 002-2V7a2 2 0 00-2-2h-1.586a1 1 0 01-.707-.293l-1.121-1.121A2 2 0 0011.172 3H8.828a2 2 0 00-1.414.586L6.293 4.707A1 1 0 015.586 5H4zm6 9a3 3 0 100-6 3 3 0 000 6z"
                                  clipRule="evenodd"
                                />
                              </svg>
                            </button>
                          </div>

                          {/* محتوای ویرایشگر */}
                          <div
                            contentEditable
                            suppressContentEditableWarning
                            onBlur={(e) =>
                              handleContentBlockChange(
                                block.id,
                                "content",
                                e.target.innerHTML
                              )
                            }
                            className="min-h-[150px] p-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                            data-placeholder="محتوای مقاله را اینجا بنویسید..."
                          />
                        </div>
                      )}

                      {block.type === "image" && (
                        <div className="space-y-3">
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => {
                                const input = document.createElement("input");
                                input.type = "file";
                                input.accept = "image/*";
                                input.onchange = (e) =>
                                  handleBlockImageUpload(e, block.id);
                                input.click();
                              }}
                              className="flex items-center gap-2 px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg transition-colors">
                              <svg
                                xmlns="http://www.w3.org/2000/svg"
                                className="h-5 w-5"
                                viewBox="0 0 20 20"
                                fill="currentColor">
                                <path
                                  fillRule="evenodd"
                                  d="M4 5a2 2 0 00-2 2v8a2 2 0 002 2h12a2 2 0 002-2V7a2 2 0 00-2-2h-1.586a1 1 0 01-.707-.293l-1.121-1.121A2 2 0 0011.172 3H8.828a2 2 0 00-1.414.586L6.293 4.707A1 1 0 015.586 5H4zm6 9a3 3 0 100-6 3 3 0 000 6z"
                                  clipRule="evenodd"
                                />
                              </svg>
                              انتخاب تصویر
                            </button>
                          </div>

                          {block.image && (
                            <div className="relative w-32 h-32 border border-gray-300 rounded-lg overflow-hidden">
                              <img
                                src={block.image.preview}
                                alt="Preview"
                                className="w-full h-full object-cover"
                              />
                              {block.image.uploaded && (
                                <div className="absolute top-0 right-0 bg-green-500 text-white text-xs px-1">
                                  ✓
                                </div>
                              )}
                              <button
                                type="button"
                                onClick={() => removeBlockImage(block.id)}
                                className="absolute top-1 left-1 bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center hover:bg-red-600">
                                ×
                              </button>
                              <div className="text-xs text-center p-1 truncate">
                                {block.image.name}
                              </div>
                            </div>
                          )}

                          <input
                            type="text"
                            value={block.caption || ""}
                            onChange={(e) =>
                              handleContentBlockChange(
                                block.id,
                                "caption",
                                e.target.value
                              )
                            }
                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                            placeholder="عنوان تصویر"
                          />
                        </div>
                      )}

                      {block.type === "file" && (
                        <div className="space-y-3">
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => {
                                const input = document.createElement("input");
                                input.type = "file";
                                input.onchange = (e) =>
                                  handleBlockFileUpload(e, block.id);
                                input.click();
                              }}
                              className="flex items-center gap-2 px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg transition-colors">
                              <svg
                                xmlns="http://www.w3.org/2000/svg"
                                className="h-5 w-5"
                                viewBox="0 0 20 20"
                                fill="currentColor">
                                <path
                                  fillRule="evenodd"
                                  d="M4 4a2 2 0 00-2 2v8a2 2 0 002 2h12a2 2 0 002-2V6a2 2 0 00-2-2h-5L9 2H4z"
                                  clipRule="evenodd"
                                />
                              </svg>
                              انتخاب فایل
                            </button>
                          </div>

                          {block.file && (
                            <div className="relative w-32 h-32 border border-gray-300 rounded-lg overflow-hidden flex flex-col items-center justify-center">
                              <svg
                                xmlns="http://www.w3.org/2000/svg"
                                className="h-8 w-8 text-gray-400"
                                viewBox="0 0 20 20"
                                fill="currentColor">
                                <path
                                  fillRule="evenodd"
                                  d="M4 4a2 2 0 00-2 2v8a2 2 0 002 2h12a2 2 0 002-2V6a2 2 0 00-2-2h-5L9 2H4z"
                                  clipRule="evenodd"
                                />
                              </svg>
                              {block.file.uploaded && (
                                <div className="absolute top-0 right-0 bg-green-500 text-white text-xs px-1">
                                  ✓
                                </div>
                              )}
                              <button
                                type="button"
                                onClick={() => removeBlockFile(block.id)}
                                className="absolute top-1 left-1 bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center hover:bg-red-600">
                                ×
                              </button>
                              <div className="text-xs text-center p-1 truncate">
                                {block.file.name}
                              </div>
                            </div>
                          )}

                          <input
                            type="text"
                            value={block.caption || ""}
                            onChange={(e) =>
                              handleContentBlockChange(
                                block.id,
                                "caption",
                                e.target.value
                              )
                            }
                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                            placeholder="توضیحات فایل"
                          />
                        </div>
                      )}

                      {block.type === "button" && (
                        <div className="space-y-3">
                          <input
                            type="text"
                            value={block.text || ""}
                            onChange={(e) =>
                              handleContentBlockChange(
                                block.id,
                                "text",
                                e.target.value
                              )
                            }
                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                            placeholder="متن دکمه"
                          />

                          <input
                            type="text"
                            value={block.url || ""}
                            onChange={(e) =>
                              handleContentBlockChange(
                                block.id,
                                "url",
                                e.target.value
                              )
                            }
                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                            placeholder="لینک دکمه (https://...)"
                          />

                          <div className="inline-block px-4 py-2 bg-blue-600 text-white rounded-lg">
                            {block.text || "پیش‌نمایش دکمه"}
                          </div>

                          <input
                            type="text"
                            value={block.caption || ""}
                            onChange={(e) =>
                              handleContentBlockChange(
                                block.id,
                                "caption",
                                e.target.value
                              )
                            }
                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                            placeholder="توضیحات دکمه"
                          />
                        </div>
                      )}
                    </div>
                  ))}

                  {/* دکمه افزودن بلوک جدید */}
                  <div className="flex justify-center relative">
                    <button
                      type="button"
                      onClick={() => setShowBlockSelector(!showBlockSelector)}
                      className="flex items-center gap-2 px-4 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg transition-colors">
                      <svg
                        xmlns="http://www.w3.org/2000/svg"
                        className="h-5 w-5"
                        viewBox="0 0 20 20"
                        fill="currentColor">
                        <path
                          fillRule="evenodd"
                          d="M10 18a8 8 0 100-16 8 8 0 000 16zm1-11a1 1 0 10-2 0v2H7a1 1 0 100 2h2v2a1 1 0 102 0v-2h2a1 1 0 100-2h-2V7z"
                          clipRule="evenodd"
                        />
                      </svg>
                      افزودن بلوک جدید
                    </button>

                    {showBlockSelector && (
                      <div className="absolute top-full mt-2 bg-white border border-gray-300 rounded-lg shadow-lg z-10 w-48">
                        <button
                          type="button"
                          onClick={() => addContentBlock("image")}
                          className="flex items-center gap-2 w-full px-4 py-2 hover:bg-gray-100 text-right">
                          <svg
                            xmlns="http://www.w3.org/2000/svg"
                            className="h-5 w-5"
                            viewBox="0 0 20 20"
                            fill="currentColor">
                            <path
                              fillRule="evenodd"
                              d="M4 5a2 2 0 00-2 2v8a2 2 0 002 2h12a2 2 0 002-2V7a2 2 0 00-2-2h-1.586a1 1 0 01-.707-.293l-1.121-1.121A2 2 0 0011.172 3H8.828a2 2 0 00-1.414.586L6.293 4.707A1 1 0 015.586 5H4zm6 9a3 3 0 100-6 3 3 0 000 6z"
                              clipRule="evenodd"
                            />
                          </svg>
                          تصویر
                        </button>
                        <button
                          type="button"
                          onClick={() => addContentBlock("text")}
                          className="flex items-center gap-2 w-full px-4 py-2 hover:bg-gray-100 text-right">
                          <svg
                            xmlns="http://www.w3.org/2000/svg"
                            className="h-5 w-5"
                            viewBox="0 0 20 20"
                            fill="currentColor">
                            <path
                              fillRule="evenodd"
                              d="M18 5v8a2 2 0 01-2 2h-5l-5 4v-4H4a2 2 0 01-2-2V5a2 2 0 012-2h12a2 2 0 012 2zM7 8H5v2h2V8zm2 0h2v2H9V8zm6 0h-2v2h2V8z"
                              clipRule="evenodd"
                            />
                          </svg>
                          متن
                        </button>
                        <button
                          type="button"
                          onClick={() => addContentBlock("file")}
                          className="flex items-center gap-2 w-full px-4 py-2 hover:bg-gray-100 text-right">
                          <svg
                            xmlns="http://www.w3.org/2000/svg"
                            className="h-5 w-5"
                            viewBox="0 0 20 20"
                            fill="currentColor">
                            <path
                              fillRule="evenodd"
                              d="M4 4a2 2 0 00-2 2v8a2 2 0 002 2h12a2 2 0 002-2V6a2 2 0 00-2-2h-5L9 2H4z"
                              clipRule="evenodd"
                            />
                          </svg>
                          فایل
                        </button>
                        <button
                          type="button"
                          onClick={() => addContentBlock("button")}
                          className="flex items-center gap-2 w-full px-4 py-2 hover:bg-gray-100 text-right">
                          <svg
                            xmlns="http://www.w3.org/2000/svg"
                            className="h-5 w-5"
                            viewBox="0 0 20 20"
                            fill="currentColor">
                            <path
                              fillRule="evenodd"
                              d="M10 18a8 8 0 100-16 8 8 0 000 16zM9.555 7.168A1 1 0 008 8v4a1 1 0 001.555.832l3-2a1 1 0 000-1.664l-3-2z"
                              clipRule="evenodd"
                            />
                          </svg>
                          دکمه
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* فایل‌های ضمیمه */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  فایل‌های ضمیمه
                </label>
                <div className="space-y-3">
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="flex items-center gap-2 px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg transition-colors">
                    <svg
                      xmlns="http://www.w3.org/2000/svg"
                      className="h-5 w-5"
                      viewBox="0 0 20 20"
                      fill="currentColor">
                      <path
                        fillRule="evenodd"
                        d="M4 4a2 2 0 00-2 2v8a2 2 0 002 2h12a2 2 0 002-2V6a2 2 0 00-2-2h-5L9 2H4z"
                        clipRule="evenodd"
                      />
                    </svg>
                    انتخاب فایل‌ها
                  </button>

                  <input
                    type="file"
                    ref={fileInputRef}
                    onChange={handleFileUpload}
                    multiple
                    className="hidden"
                  />

                  {selectedFiles.length > 0 && (
                    <div className="flex flex-wrap gap-3 mt-2">
                      {selectedFiles.map((file) => (
                        <div
                          key={file.id}
                          className="relative w-24 h-24 border border-gray-300 rounded-lg flex flex-col items-center justify-center">
                          <svg
                            xmlns="http://www.w3.org/2000/svg"
                            className="h-8 w-8 text-gray-400"
                            viewBox="0 0 20 20"
                            fill="currentColor">
                            <path
                              fillRule="evenodd"
                              d="M4 4a2 2 0 00-2 2v8a2 2 0 002 2h12a2 2 0 002-2V6a2 2 0 00-2-2h-5L9 2H4z"
                              clipRule="evenodd"
                            />
                          </svg>
                          {file.uploaded && (
                            <div className="absolute top-0 right-0 bg-green-500 text-white text-xs px-1">
                              ✓
                            </div>
                          )}
                          <button
                            type="button"
                            onClick={() => removeFile(file.id)}
                            className="absolute top-1 left-1 bg-red-500 text-white rounded-full w-6 h-6 flex items-center justify-center hover:bg-red-600">
                            ×
                          </button>
                          <div className="text-xs text-center p-1 truncate">
                            {file.name}
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {/* تگ‌ها */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  برچسب‌ها
                </label>
                <input
                  type="text"
                  ref={tagsInputRef}
                  onKeyDown={handleTagsKeyDown}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="برچسب‌ها را وارد کنید (با کاما جدا کنید)"
                />

                {tags.length > 0 && (
                  <div className="flex flex-wrap gap-2 mt-2">
                    {tags.map((tag, index) => (
                      <div
                        key={index}
                        className="flex items-center gap-1 bg-blue-100 text-blue-800 px-3 py-1 rounded-full">
                        <span>{tag}</span>
                        <button
                          type="button"
                          onClick={() => removeTag(tag)}
                          className="text-blue-600 hover:text-blue-800">
                          ×
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* دکمه‌های اقدام */}
              <div className="flex flex-wrap gap-3 pt-4">
                <button
                  type="submit"
                  disabled={loading || uploading || deleteLoading}
                  className={`flex-1 py-3 px-6 rounded-lg font-medium text-white ${
                    loading || uploading
                      ? "bg-blue-400"
                      : "bg-blue-600 hover:bg-blue-700"
                  } focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 transition-colors`}>
                  {uploading ? (
                    <span className="flex items-center justify-center">
                      <svg
                        className="animate-spin -ml-1 mr-3 h-5 w-5 text-white"
                        xmlns="http://www.w3.org/2000/svg"
                        fill="none"
                        viewBox="0 0 24 24">
                        <circle
                          className="opacity-25"
                          cx="12"
                          cy="12"
                          r="10"
                          stroke="currentColor"
                          strokeWidth="4"></circle>
                        <path
                          className="opacity-75"
                          fill="currentColor"
                          d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                      در حال آپلود فایل‌ها...
                    </span>
                  ) : loading ? (
                    <span className="flex items-center justify-center">
                      <svg
                        className="animate-spin -ml-1 mr-3 h-5 w-5 text-white"
                        xmlns="http://www.w3.org/2000/svg"
                        fill="none"
                        viewBox="0 0 24 24">
                        <circle
                          className="opacity-25"
                          cx="12"
                          cy="12"
                          r="10"
                          stroke="currentColor"
                          strokeWidth="4"></circle>
                        <path
                          className="opacity-75"
                          fill="currentColor"
                          d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                      در حال ارسال...
                    </span>
                  ) : isEditMode ? (
                    "ویرایش مقاله"
                  ) : (
                    "ذخیره مقاله"
                  )}
                </button>

                {isEditMode && (
                  <button
                    type="button"
                    onClick={handleDelete}
                    disabled={loading || uploading || deleteLoading}
                    className={`py-3 px-6 rounded-lg font-medium text-white ${
                      deleteLoading
                        ? "bg-red-400"
                        : "bg-red-600 hover:bg-red-700"
                    } focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 transition-colors`}>
                    {deleteLoading ? (
                      <span className="flex items-center justify-center">
                        <svg
                          className="animate-spin -ml-1 mr-3 h-5 w-5 text-white"
                          xmlns="http://www.w3.org/2000/svg"
                          fill="none"
                          viewBox="0 0 24 24">
                          <circle
                            className="opacity-25"
                            cx="12"
                            cy="12"
                            r="10"
                            stroke="currentColor"
                            strokeWidth="4"></circle>
                          <path
                            className="opacity-75"
                            fill="currentColor"
                            d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                        </svg>
                        در حال حذف...
                      </span>
                    ) : (
                      "حذف مقاله"
                    )}
                  </button>
                )}
              </div>
            </form>

            {/* نمایش پیام‌های موفقیت و خطا */}
            {response && (
              <div className="mt-8 p-4 bg-green-50 border border-green-200 rounded-lg">
                <h3 className="text-lg font-medium text-green-800 mb-2">
                  {isEditMode
                    ? "مقاله با موفقیت ویرایش شد!"
                    : "مقاله با موفقیت ثبت شد!"}
                </h3>
                <div className="text-sm text-green-700">
                  <p>شناسه مقاله: {response.article.id}</p>
                  <p>عنوان: {response.article.title}</p>
                  <p>
                    تاریخ انتشار:{" "}
                    {new Date(response.article.publish_date).toLocaleString(
                      "fa-IR"
                    )}
                  </p>
                </div>
              </div>
            )}

            {error && (
              <div className="mt-8 p-4 bg-red-50 border border-red-200 rounded-lg">
                <h3 className="text-lg font-medium text-red-800 mb-2">
                  خطا در {isEditMode ? "ویرایش" : "ثبت"} مقاله
                </h3>
                <p className="text-sm text-red-700">{error}</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ArticleForm;
