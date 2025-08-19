import { useState, useRef, useEffect } from "react";
import { useAuth } from "../../../context/AuthContext";
import api from "../../../../api/axiosInstance";

const ArticleForm = ({ article, onDelete }) => {
  const isEditMode = !!article;
  const [formData, setFormData] = useState({
    title: "",
    body: "",
    main_cat_slug: "",
    draft: 0,
    images: [],
    files: [],
    share_post: 1,
    tags: [],
    tags_list: [],
  });
  const [selectedImages, setSelectedImages] = useState([]);
  const [selectedFiles, setSelectedFiles] = useState([]);
  const [tags, setTags] = useState([]);
  const { token, isAuthenticated } = useAuth();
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

  const fileInputRef = useRef(null);
  const imageInputRef = useRef(null);
  const tagsInputRef = useRef(null);

  useEffect(() => {
    const requestInterceptor = api.interceptors.request.use(
      (config) => {
        if (token && isAuthenticated) {
          config.headers.Authorization = `Bearer ${token}`;
        }
        return config;
      },
      (error) => {
        return Promise.reject(error);
      }
    );
    const responseInterceptor = api.interceptors.response.use(
      (response) => response,
      (error) => {
        if (error.response?.status === 401) {
          localStorage.removeItem("authToken");
          localStorage.removeItem("userData");
          window.location.href = "/login";
        }
        return Promise.reject(error);
      }
    );
    return () => {
      api.interceptors.request.eject(requestInterceptor);
      api.interceptors.response.eject(responseInterceptor);
    };
  }, [token, isAuthenticated]);

  useEffect(() => {
    const fetchCategories = async () => {
      if (!isAuthenticated) {
        console.log("کاربر احراز هویت نشده است");
        return;
      }
      setLoadingCategories(true);
      try {
        const response = await api.post(
          "/category/",
          {}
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
            { id: "main", title: "اصلی" },
            { id: "sub", title: "فرعی" },
          ]);
        }
      } catch (error) {
        console.error("Error fetching categories:", error);
        setCategories([
          { id: "main", title: "اصلی" },
          { id: "sub", title: "فرعی" },
        ]);
      } finally {
        setLoadingCategories(false);
      }
    };
    if (isAuthenticated) {
      fetchCategories();
    }
  }, [isAuthenticated, token]);

  useEffect(() => {
    if (isEditMode && article) {
      setFormData({
        title: article.title || "",
        body: article.body || "",
        main_cat_slug: article.main_cat_slug || "",
        draft: article.draft || 0,
        images: article.images || [],
        files: article.files || [],
        share_post: article.share_post || 1,
        tags: article.tags || [],
        tags_list: article.tags_list || [],
      });
      if (article.tags_list) {
        setTags(article.tags_list);
      }
    }
  }, [isEditMode, article]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? (checked ? 1 : 0) : value,
    }));
  };

  const uploadFile = async (file) => {
    if (!isAuthenticated) {
      throw new Error("کاربر احراز هویت نشده است");
    }
    const formData = new FormData();
    formData.append("file", file);
    try {
      const response = await api.post("/upload/", formData, {
        headers: {
          "Content-Type": "multipart/form-data",
        },
      });
      console.log("Upload response:", response.data);
      if (response.data && response.data.status) {
        const fileUrl = `${response.data.file}`;
        if (fileUrl) {
          return fileUrl;
        } else {
          console.error(
            "Complete response data:",
            JSON.stringify(response.data)
          );
          throw new Error("URL فایل آپلود شده در پاسخ سرور یافت نشد");
        }
      } else {
        throw new Error("پاسخ سرور نامعتبر است");
      }
    } catch (error) {
      console.error("Error uploading file:", error);
      throw error;
    }
  };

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
        uploaded: false,
        url: null,
      });
    }
    setSelectedImages((prev) => [...prev, ...newImages]);
    e.target.value = "";
  };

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
        uploaded: false,
        url: null,
      });
    }
    setSelectedFiles((prev) => [...prev, ...newFiles]);
    e.target.value = "";
  };

  const removeImage = (id) => {
    setSelectedImages((prev) => prev.filter((img) => img.id !== id));
  };

  const removeFile = (id) => {
    setSelectedFiles((prev) => prev.filter((file) => file.id !== id));
  };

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

  const removeTag = (tagText) => {
    setTags((prev) => prev.filter((tag) => tag !== tagText));
  };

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
    } else if (type === "gallery") {
      newBlock.images = [];
      newBlock.caption = "";
    } else if (type === "video") {
      newBlock.url = "";
      newBlock.caption = "";
    } else if (type === "table") {
      newBlock.headers = [];
      newBlock.rows = [];
      newBlock.caption = "";
    } else if (type === "testimonial") {
      newBlock.content = "";
      newBlock.author = "";
    } else if (type === "map") {
      newBlock.url = "";
      newBlock.caption = "";
    }
    setContentBlocks((prev) => [...prev, newBlock]);
    setShowBlockSelector(false);
  };

  const removeContentBlock = (id) => {
    setContentBlocks((prev) => prev.filter((block) => block.id !== id));
  };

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

  const handleGalleryImagesUpload = (e, blockId) => {
    const files = e.target.files;
    if (!files.length) return;
    const block = contentBlocks.find((b) => b.id === blockId);
    const existingImages = block.images || [];
    const newImages = [];
    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      const imageId = Date.now() + "-" + Math.floor(Math.random() * 1000);
      newImages.push({
        id: imageId,
        file: file,
        preview: URL.createObjectURL(file),
        name: file.name,
        uploaded: false,
        url: null,
      });
    }
    handleContentBlockChange(blockId, "images", [
      ...existingImages,
      ...newImages,
    ]);
    e.target.value = "";
  };

  const removeBlockImage = (blockId) => {
    handleContentBlockChange(blockId, "image", null);
  };

  const removeBlockFile = (blockId) => {
    handleContentBlockChange(blockId, "file", null);
  };

  const removeGalleryImage = (blockId, imageId) => {
    const block = contentBlocks.find((b) => b.id === blockId);
    if (!block || !block.images) return;
    const updatedImages = block.images.filter((img) => img.id !== imageId);
    handleContentBlockChange(blockId, "images", updatedImages);
  };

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

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!isAuthenticated) {
      setError("لطفاً ابتدا وارد سیستم شوید");
      return;
    }
    setLoading(true);
    setUploading(true);
    setError(null);
    try {
      const uploadedImages = [];
      for (const image of selectedImages) {
        if (!image.uploaded) {
          try {
            const url = await uploadFile(image.file);
            uploadedImages.push({
              ...image,
              uploaded: true,
              url,
            });
          } catch (error) {
            console.error("Error uploading image:", error);
            throw new Error(
              `خطا در آپلود تصویر ${image.name}: ${error.message}`
            );
          }
        } else {
          uploadedImages.push(image);
        }
      }
      setSelectedImages(uploadedImages);

      const uploadedFiles = [];
      for (const file of selectedFiles) {
        if (!file.uploaded) {
          try {
            const url = await uploadFile(file.file);
            uploadedFiles.push({
              ...file,
              uploaded: true,
              url,
            });
          } catch (error) {
            console.error("Error uploading file:", error);
            throw new Error(`خطا در آپلود فایل ${file.name}: ${error.message}`);
          }
        } else {
          uploadedFiles.push(file);
        }
      }
      setSelectedFiles(uploadedFiles);

      const updatedContentBlocks = [...contentBlocks];
      for (let i = 0; i < updatedContentBlocks.length; i++) {
        const block = updatedContentBlocks[i];
        if (block.type === "image" && block.image && !block.image.uploaded) {
          try {
            const url = await uploadFile(block.image.file);
            updatedContentBlocks[i] = {
              ...block,
              image: {
                ...block.image,
                uploaded: true,
                url,
              },
            };
          } catch (error) {
            console.error("Error uploading block image:", error);
            throw new Error(`خطا در آپلود تصویر بلوک: ${error.message}`);
          }
        }
        if (
          block.type === "featured-image" &&
          block.image &&
          !block.image.uploaded
        ) {
          try {
            const url = await uploadFile(block.image.file);
            updatedContentBlocks[i] = {
              ...block,
              image: {
                ...block.image,
                uploaded: true,
                url,
              },
            };
          } catch (error) {
            console.error("Error uploading featured image:", error);
            throw new Error(`خطا در آپلود تصویر شاخص: ${error.message}`);
          }
        }
        if (block.type === "file" && block.file && !block.file.uploaded) {
          try {
            const url = await uploadFile(block.file.file);
            updatedContentBlocks[i] = {
              ...block,
              file: {
                ...block.file,
                uploaded: true,
                url,
              },
            };
          } catch (error) {
            console.error("Error uploading block file:", error);
            throw new Error(`خطا در آپلود فایل بلوک: ${error.message}`);
          }
        }
        if (block.type === "gallery" && block.images) {
          const updatedImages = [];
          for (const image of block.images) {
            if (!image.uploaded) {
              try {
                const url = await uploadFile(image.file);
                updatedImages.push({
                  ...image,
                  uploaded: true,
                  url,
                });
              } catch (error) {
                console.error("Error uploading gallery image:", error);
                throw new Error(`خطا در آپلود تصویر گالری: ${error.message}`);
              }
            } else {
              updatedImages.push(image);
            }
          }
          updatedContentBlocks[i] = {
            ...block,
            images: updatedImages,
          };
        }
      }
      setContentBlocks(updatedContentBlocks);

      let htmlContent = '<div class="article-container">';
      for (const block of updatedContentBlocks) {
        switch (block.type) {
          case "featured-image":
            if (block.image) {
              htmlContent += `
              <section class="featured-image-block">
                <figure class="main-featured-image">
                  <img src="${block.image.url}" alt="${
                block.caption || ""
              }" class="img-responsive">
                  ${
                    block.caption
                      ? `<figcaption>${block.caption}</figcaption>`
                      : ""
                  }
                </figure>
              </section>
            `;
            }
            break;
          case "text":
            if (block.content) {
              htmlContent += `
              <section class="text-block">
                <div class="text-content">
                  ${block.content}
                </div>
              </section>
            `;
            }
            break;
          case "image":
            if (block.image) {
              htmlContent += `
              <section class="image-block">
                <figure>
                  <img src="${block.image.url}" alt="${
                block.caption || ""
              }" class="img-responsive">
                  ${
                    block.caption
                      ? `<figcaption>${block.caption}</figcaption>`
                      : ""
                  }
                </figure>
              </section>
            `;
            }
            break;
          case "gallery":
            if (block.images && block.images.length > 0) {
              htmlContent += `
              <section class="gallery-block">
                <div class="gallery-grid">
            `;
              for (const image of block.images) {
                htmlContent += `
                <div class="gallery-item">
                  <img src="${image.url}" alt="${image.name}" class="img-responsive">
                  <p>${image.name}</p>
                </div>
              `;
              }
              htmlContent += `
                </div>
                ${
                  block.caption
                    ? `<p class="gallery-caption">${block.caption}</p>`
                    : ""
                }
              </section>
            `;
            }
            break;
          case "file":
            if (block.file) {
              htmlContent += `
              <section class="download-block">
                <div class="download-card">
                  <i class="fas fa-file"></i>
                  <h4>${block.caption || block.file.name}</h4>
                  <a href="${
                    block.file.url
                  }" class="download-btn" target="_blank" download="${
                block.file.name
              }">دانلود فایل</a>
                </div>
              </section>
            `;
            }
            break;
          case "button":
            if (block.text && block.url) {
              htmlContent += `
              <section class="cta-buttons-block">
                <div class="cta-button-group">
                  <a href="${
                    block.url
                  }" class="btn btn-primary" target="_blank">${block.text}</a>
                  ${
                    block.caption
                      ? `<p class="button-caption">${block.caption}</p>`
                      : ""
                  }
                </div>
              </section>
            `;
            }
            break;
          case "video":
            if (block.url) {
              const youtubeMatch = block.url.match(
                /(?:youtube\.com\/watch\?v=|youtu\.be\/)([^&\n?#]+)/
              );
              const videoId = youtubeMatch ? youtubeMatch[1] : "";
              if (videoId) {
                htmlContent += `
                <section class="video-block">
                  <div class="video-wrapper">
                    <iframe width="560" height="315" src="https://www.youtube.com/embed/${videoId}" frameborder="0" allowfullscreen></iframe>
                    ${block.caption ? `<p>${block.caption}</p>` : ""}
                  </div>
                </section>
              `;
              }
            }
            break;
          case "table":
            if (
              block.headers &&
              block.headers.length > 0 &&
              block.rows &&
              block.rows.length > 0
            ) {
              htmlContent += `
              <section class="comparison-block">
                <table class="product-comparison">
                  <thead>
                    <tr>
            `;
              for (const header of block.headers) {
                htmlContent += `<th>${header}</th>`;
              }
              htmlContent += `
                    </tr>
                  </thead>
                  <tbody>
            `;
              for (const row of block.rows) {
                htmlContent += `<tr>`;
                for (const cell of row) {
                  htmlContent += `<td>${cell}</td>`;
                }
                htmlContent += `</tr>`;
              }
              htmlContent += `
                  </tbody>
                </table>
                ${
                  block.caption
                    ? `<p class="table-caption">${block.caption}</p>`
                    : ""
                }
              </section>
            `;
            }
            break;
          case "testimonial":
            if (block.content) {
              htmlContent += `
              <section class="testimonials-block">
                <div class="testimonial">
                  <blockquote>
                    <p>${block.content}</p>
                    ${block.author ? `<footer>- ${block.author}</footer>` : ""}
                  </blockquote>
                </div>
              </section>
            `;
            }
            break;
          case "map":
            if (block.url) {
              htmlContent += `
              <section class="map-block">
                <div class="map-container">
                  <iframe src="${
                    block.url
                  }" width="100%" height="300" frameborder="0"></iframe>
                  ${block.caption ? `<p>${block.caption}</p>` : ""}
                </div>
              </section>
            `;
            }
            break;
        }
      }
      htmlContent += "</div>";

      const payload = {
        title: formData.title,
        body: htmlContent,
        main_cat_slug: formData.main_cat_slug,
        draft: formData.draft,
        images: uploadedImages.map((img) => img.url),
        files: uploadedFiles.map((file) => file.url),
        share_post: formData.share_post,
        tags: tags,
        tags_list: tags,
        price: 0, 
        InStock: 100, 
        stock: 100, 
        offer: 0, 
        product_type: 1, 
        customSettings: [], 
        types: [], 
      };

      if (isEditMode) {
        payload.id = article.id;
      }

      console.log("Sending payload:", payload);
      const res = await api.post("articles/", payload);
      console.log("Response:", res.data);
      setResponse(res.data);
    } catch (err) {
      console.error("Error submitting form:", err);
      if (err.response) {
        const errorMessage =
          err.response.data?.detail ||
          err.response.data?.message ||
          `خطای سرور: ${err.response.status}`;
        setError(errorMessage);
      } else if (err.request) {
        setError(
          "خطا در ارتباط با سرور. لطفاً اتصال اینترنت خود را بررسی کنید."
        );
      } else {
        setError("خطا در ارسال درخواست: " + err.message);
      }
    } finally {
      setLoading(false);
      setUploading(false);
    }
  };

  const handleDelete = async () => {
    if (!article || !article.id) return;
    if (!isAuthenticated) {
      setError("لطفاً ابتدا وارد سیستم شوید");
      return;
    }
    setDeleteLoading(true);
    setError(null);
    try {
      const res = await api.post("articles/", {
        id: article.id,
        delete: true,
      });
      if (res.data.status) {
        if (onDelete) {
          onDelete(article.id);
        }
        alert("مقاله با موفقیت حذف شد");
      }
    } catch (err) {
      console.error("Error deleting article:", err);
      if (err.response) {
        const errorMessage =
          err.response.data?.detail ||
          err.response.data?.message ||
          `خطای سرور: ${err.response.status}`;
        setError(errorMessage);
      } else if (err.request) {
        setError(
          "خطا در ارتباط با سرور. لطفاً اتصال اینترنت خود را بررسی کنید."
        );
      } else {
        setError("خطا در حذف مقاله: " + err.message);
      }
    } finally {
      setDeleteLoading(false);
    }
  };

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-gray-50 py-8 px-4">
        <div className="max-w-4xl mx-auto">
          <div className="bg-white rounded-lg shadow-md p-8 text-center">
            <h2 className="text-2xl font-bold text-gray-800 mb-4">
              دسترسی غیرمجاز
            </h2>
            <p className="text-gray-600 mb-6">
              برای مدیریت مقالات، لطفاً وارد سیستم شوید.
            </p>
            <button
              onClick={() => (window.location.href = "/login")}
              className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2">
              ورود به سیستم
            </button>
          </div>
        </div>
      </div>
    );
  }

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

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  تصاویر اسلایدر مقاله
                </label>
                <p className="text-sm text-gray-500 mb-2">
                  این تصاویر در اسلایدر بالای مقاله نمایش داده خواهند شد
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

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  محتوای مقاله
                </label>
                <div className="space-y-4">
                  {contentBlocks.map((block) => (
                    <div
                      key={block.id}
                      className="border border-gray-300 rounded-lg p-4 relative">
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
                                  d="M3 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1zm0 4a1 1 0 011-1h12a1 1 0 110 2H4a1 1 0 01-1-1z"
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
                      {block.type === "gallery" && (
                        <div className="space-y-3">
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => {
                                const input = document.createElement("input");
                                input.type = "file";
                                input.accept = "image/*";
                                input.multiple = true;
                                input.onchange = (e) =>
                                  handleGalleryImagesUpload(e, block.id);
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
                              افزودن تصاویر به گالری
                            </button>
                          </div>
                          {block.images && block.images.length > 0 && (
                            <div className="flex flex-wrap gap-3 mt-2">
                              {block.images.map((image) => (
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
                                    onClick={() =>
                                      removeGalleryImage(block.id, image.id)
                                    }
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
                            placeholder="توضیحات گالری"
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
                      {block.type === "video" && (
                        <div className="space-y-3">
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
                            placeholder="لینک ویدیو (YouTube)"
                          />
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
                            placeholder="توضیحات ویدیو"
                          />
                        </div>
                      )}
                      {block.type === "table" && (
                        <div className="space-y-3">
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                              سربرگ‌های جدول (با کاما جدا کنید)
                            </label>
                            <input
                              type="text"
                              value={
                                block.headers ? block.headers.join(", ") : ""
                              }
                              onChange={(e) =>
                                handleContentBlockChange(
                                  block.id,
                                  "headers",
                                  e.target.value.split(",").map((h) => h.trim())
                                )
                              }
                              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                              placeholder="ستون ۱, ستون ۲, ستون ۳"
                            />
                          </div>
                          <div>
                            <label className="block text-sm font-medium text-gray-700 mb-1">
                              سطرهای جدول (هر سطر در یک خط و ستون‌ها با کاما جدا
                              شوند)
                            </label>
                            <textarea
                              value={
                                block.rows
                                  ? block.rows
                                      .map((row) => row.join(", "))
                                      .join("\n")
                                  : ""
                              }
                              onChange={(e) => {
                                const rows = e.target.value
                                  .split("\n")
                                  .map((row) =>
                                    row.split(",").map((cell) => cell.trim())
                                  );
                                handleContentBlockChange(
                                  block.id,
                                  "rows",
                                  rows
                                );
                              }}
                              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                              placeholder="مقدار ۱, مقدار ۲, مقدار ۳"
                              rows={4}
                            />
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
                            placeholder="توضیحات جدول"
                          />
                        </div>
                      )}
                      {block.type === "testimonial" && (
                        <div className="space-y-3">
                          <textarea
                            value={block.content || ""}
                            onChange={(e) =>
                              handleContentBlockChange(
                                block.id,
                                "content",
                                e.target.value
                              )
                            }
                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                            placeholder="متن نظر"
                            rows={3}
                          />
                          <input
                            type="text"
                            value={block.author || ""}
                            onChange={(e) =>
                              handleContentBlockChange(
                                block.id,
                                "author",
                                e.target.value
                              )
                            }
                            className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                            placeholder="نام نویسنده نظر"
                          />
                        </div>
                      )}
                      {block.type === "map" && (
                        <div className="space-y-3">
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
                            placeholder="لینک نقشه گوگل"
                          />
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
                            placeholder="توضیحات نقشه"
                          />
                        </div>
                      )}
                    </div>
                  ))}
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
                          onClick={() => addContentBlock("gallery")}
                          className="flex items-center gap-2 w-full px-4 py-2 hover:bg-gray-100 text-right">
                          <svg
                            xmlns="http://www.w3.org/2000/svg"
                            className="h-5 w-5"
                            viewBox="0 0 20 20"
                            fill="currentColor">
                            <path
                              fillRule="evenodd"
                              d="M4 3a2 2 0 00-2 2v10a2 2 0 002 2h12a2 2 0 002-2V5a2 2 0 00-2-2h-5L9 2H4zm12 12H4l4-8 3 6 2-4 3 6z"
                              clipRule="evenodd"
                            />
                          </svg>
                          گالری تصاویر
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
                        <button
                          type="button"
                          onClick={() => addContentBlock("video")}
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
                          ویدیو
                        </button>
                        <button
                          type="button"
                          onClick={() => addContentBlock("table")}
                          className="flex items-center gap-2 w-full px-4 py-2 hover:bg-gray-100 text-right">
                          <svg
                            xmlns="http://www.w3.org/2000/svg"
                            className="h-5 w-5"
                            viewBox="0 0 20 20"
                            fill="currentColor">
                            <path
                              fillRule="evenodd"
                              d="M5 4a1 1 0 00-1 1v10a1 1 0 001 1h10a1 1 0 001-1V5a1 1 0 00-1-1H5zm0 2h10v2H5V6zm0 4h10v2H5v-2zm0 4h10v2H5v-2z"
                              clipRule="evenodd"
                            />
                          </svg>
                          جدول
                        </button>
                        <button
                          type="button"
                          onClick={() => addContentBlock("testimonial")}
                          className="flex items-center gap-2 w-full px-4 py-2 hover:bg-gray-100 text-right">
                          <svg
                            xmlns="http://www.w3.org/2000/svg"
                            className="h-5 w-5"
                            viewBox="0 0 20 20"
                            fill="currentColor">
                            <path
                              fillRule="evenodd"
                              d="M18 13V5a2 2 0 00-2-2H4a2 2 0 00-2 2v8a2 2 0 002 2h3l3 3 3-3h3a2 2 0 002-2zM5 7a1 1 0 011-1h8a1 1 0 110 2H6a1 1 0 01-1-1zm1 3a1 1 0 100 2h6a1 1 0 100-2H6z"
                              clipRule="evenodd"
                            />
                          </svg>
                          نظر مشتری
                        </button>
                        <button
                          type="button"
                          onClick={() => addContentBlock("map")}
                          className="flex items-center gap-2 w-full px-4 py-2 hover:bg-gray-100 text-right">
                          <svg
                            xmlns="http://www.w3.org/2000/svg"
                            className="h-5 w-5"
                            viewBox="0 0 20 20"
                            fill="currentColor">
                            <path
                              fillRule="evenodd"
                              d="M12 1.586l-4 4v12.828l4-4V1.586zM3.707 3.293a1 1 0 00-1.414 0l-1 1a1 1 0 000 1.414l1.586 1.586a1 1 0 001.414 0l1-1a1 1 0 000-1.414L3.707 3.293zm14-.002a1 1 0 00-1.414 0l-1.586 1.585a1 1 0 000 1.414l1 1a1 1 0 001.414 0l1.586-1.585a1 1 0 000-1.414l-1-1z"
                              clipRule="evenodd"
                            />
                          </svg>
                          نقشه
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              </div>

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

              <div className="flex items-center">
                <input
                  type="checkbox"
                  id="draft"
                  name="draft"
                  checked={formData.draft === 1}
                  onChange={handleChange}
                  className="h-4 w-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                />
                <label
                  htmlFor="draft"
                  className="mr-2 block text-sm text-gray-700">
                  ذخیره به عنوان پیش‌نویس
                </label>
              </div>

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

            {response && (
              <div className="mt-8 p-4 bg-green-50 border border-green-200 rounded-lg">
                <h3 className="text-lg font-medium text-green-800 mb-2">
                  {isEditMode
                    ? "مقاله با موفقیت ویرایش شد!"
                    : "مقاله با موفقیت ثبت شد!"}
                </h3>
                <div className="text-sm text-green-700">
                  <p>
                    شناسه مقاله: {response.data?.id || response.article?.id}
                  </p>
                  <p>
                    عنوان: {response.data?.title || response.article?.title}
                  </p>
                  <p>
                    تاریخ انتشار:{" "}
                    {new Date(
                      response.data?.publish_date ||
                        response.article?.publish_date
                    ).toLocaleString("fa-IR")}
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
