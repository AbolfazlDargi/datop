import React, { useState, useEffect } from "react";
import { useAuth } from "../../context/AuthContext";
import api from "../../../api/axiosInstance";
import Field from "../../ui/Field";
import Button from "../../ui/Button";
import CategoryManager from "./mangementContent/categoryManger";

const SliderManager = () => {
  const { token, logout } = useAuth();
  const API_URL = "/slider/create"; 
  const API_GET_URL = "/";
  const [sliders, setSliders] = useState({});
  const [newSlider, setNewSlider] = useState({ image: "", link: "" });
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ text: "", type: "" });
  const [initialLoading, setInitialLoading] = useState(true);

  useEffect(() => {
    const fetchSliders = async () => {
      try {
        setInitialLoading(true);
        const response = await api.post(
          API_GET_URL,
          {},
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        if (response.data && response.data.slider) {
          let sliderData;
          if (typeof response.data.slider === "string") {
            try {
              sliderData = JSON.parse(response.data.slider.replace(/'/g, '"'));
            } catch (e) {
              console.error("Error parsing slider data:", e);
              sliderData = {};
            }
          } else {
            sliderData = response.data.slider;
          }
          setSliders(sliderData || {});
        }
      } catch (error) {
        console.error("Error fetching sliders:", error);
        if (error.response && error.response.status === 401) {
          setMessage({
            text: "توکن نامعتبر است. لطفاً دوباره وارد شوید.",
            type: "error",
          });
          setTimeout(logout, 2000);
        } else {
          setMessage({
            text: "خطا در دریافت اسلایدرها",
            type: "error",
          });
        }
        setSliders({
          1: ["slider1.jpg", "https://example.com/link1"],
          2: ["slider2.jpg", "https://example.com/link2"],
        });
      } finally {
        setInitialLoading(false);
      }
    };
    fetchSliders();
  }, [token, logout]);

  const updateSlidersOnServer = async (updatedSliders) => {
    setLoading(true);
    setMessage({ text: "", type: "" });
    try {
      const response = await api.post(
        API_URL,
        { sliders: updatedSliders },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (response.status === 401) {
        setMessage({
          text: "توکن نامعتبر است. لطفاً دوباره وارد شوید.",
          type: "error",
        });
        setTimeout(logout, 2000);
        return { success: false };
      }

      const data = response.data;
      if (data.status) {
        setSliders(updatedSliders);
        return { success: true };
      } else {
        setMessage({
          text: data.message || "خطا در به‌روزرسانی سرور",
          type: "error",
        });
        return { success: false };
      }
    } catch (error) {
      console.error("Error updating sliders:", error);
      if (error.response && error.response.status === 401) {
        setMessage({
          text: "توکن نامعتبر است. لطفاً دوباره وارد شوید.",
          type: "error",
        });
        setTimeout(logout, 2000);
      } else {
        setMessage({
          text: "خطا در ارتباط با سرور",
          type: "error",
        });
      }
      return { success: false };
    } finally {
      setLoading(false);
    }
  };

  const handleAddSlider = async () => {
    if (!newSlider.image || !newSlider.link) {
      setMessage({
        text: "لطفاً نام تصویر و لینک را وارد کنید",
        type: "error",
      });
      return;
    }
    const newId =
      Object.keys(sliders).length > 0
        ? Math.max(...Object.keys(sliders).map(Number)) + 1
        : 1;
    const result = await updateSlidersOnServer({
      ...sliders,
      [newId]: [newSlider.image, newSlider.link],
    });
    if (result.success) {
      setNewSlider({ image: "", link: "" });
      setMessage({ text: "اسلایدر با موفقیت اضافه شد", type: "success" });
    }
  };

  const handleEditSlider = async () => {
    if (!editingId || !newSlider.image || !newSlider.link) {
      setMessage({
        text: "لطفاً نام تصویر و لینک را وارد کنید",
        type: "error",
      });
      return;
    }
    const result = await updateSlidersOnServer({
      ...sliders,
      [editingId]: [newSlider.image, newSlider.link],
    });
    if (result.success) {
      setNewSlider({ image: "", link: "" });
      setEditingId(null);
      setMessage({ text: "اسلایدر با موفقیت ویرایش شد", type: "success" });
    }
  };

  const handleDeleteSlider = async (id) => {
    if (!window.confirm("آیا از حذف این اسلایدر مطمئن هستید؟")) {
      return;
    }
    const updated = { ...sliders };
    delete updated[id];
    const result = await updateSlidersOnServer(updated);
    if (result.success) {
      setMessage({ text: "اسلایدر با موفقیت حذف شد", type: "success" });
      if (editingId === id) {
        setEditingId(null);
        setNewSlider({ image: "", link: "" });
      }
    }
  };

  const startEditing = (id, image, link) => {
    setEditingId(id);
    setNewSlider({ image, link });
    setMessage({ text: "", type: "" });
  };

  const cancelEditing = () => {
    setEditingId(null);
    setNewSlider({ image: "", link: "" });
    setMessage({ text: "", type: "" });
  };

  return (
    <div className="min-h-screen bg-gray-100 py-8 px-4 font-[Vazirmatn] space-y-10">
      <div className="max-w-4xl mx-auto bg-white rounded-xl shadow-md overflow-hidden">
        <div className="p-6">
          <h1 className="text-2xl font-bold text-gray-800 mb-6 text-center">
            مدیریت اسلایدرها
          </h1>
          {message.text && (
            <div
              className={`mb-4 p-3 rounded text-center ${
                message.type === "success"
                  ? "bg-green-100 text-green-800"
                  : "bg-red-100 text-red-800"
              }`}>
              {message.text}
            </div>
          )}
          <div className="mb-8 p-6 bg-gray-50 rounded-lg border border-gray-200">
            <h2 className="text-xl font-semibold text-gray-700 mb-4">
              {editingId
                ? `ویرایش اسلایدر ${editingId}`
                : "افزودن اسلایدر جدید"}
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  نام تصویر (یا URL)
                </label>
                <input
                  type="text"
                  value={newSlider.image}
                  onChange={(e) =>
                    setNewSlider({ ...newSlider, image: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="مثال: slider1.jpg"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  لینک مقصد
                </label>
                <input
                  type="text"
                  value={newSlider.link}
                  onChange={(e) =>
                    setNewSlider({ ...newSlider, link: e.target.value })
                  }
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="مثال: https://datop.ir"
                />
              </div>
            </div>
            <div className="flex items-center">
              <button
                onClick={editingId ? handleEditSlider : handleAddSlider}
                disabled={loading}
                className={`px-5 py-2 rounded-md text-white font-semibold transition-colors duration-300 ${
                  loading
                    ? "bg-blue-300 cursor-not-allowed"
                    : "bg-blue-600 hover:bg-blue-700"
                }`}>
                {loading
                  ? "در حال ارسال..."
                  : editingId
                  ? "ذخیره تغییرات"
                  : "افزودن اسلایدر"}
              </button>
              {editingId && (
                <button
                  onClick={cancelEditing}
                  className="mr-2 px-4 py-2 bg-gray-500 text-white rounded-md hover:bg-gray-600 transition-colors duration-300">
                  انصراف
                </button>
              )}
            </div>
          </div>
          <div>
            <h2 className="text-xl font-semibold text-gray-700 mb-4">
              لیست اسلایدرهای موجود
            </h2>
            {initialLoading ? (
              <div className="flex justify-center py-8">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500"></div>
              </div>
            ) : !initialLoading && Object.keys(sliders).length === 0 ? (
              <p className="text-gray-500 text-center py-4">
                هیچ اسلایدری برای نمایش وجود ندارد.
              </p>
            ) : (
              <div className="overflow-x-auto border border-gray-200 rounded-lg">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                        ID
                      </th>
                      <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                        تصویر
                      </th>
                      <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                        لینک
                      </th>
                      <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase tracking-wider">
                        عملیات
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {Object.entries(sliders).map(([id, [image, link]]) => (
                      <tr key={id} className="hover:bg-gray-50">
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {id}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                          {image}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-blue-600">
                          <a
                            href={link}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="hover:underline">
                            {link}
                          </a>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-center text-sm font-medium">
                          <button
                            onClick={() => startEditing(id, image, link)}
                            className="text-indigo-600 hover:text-indigo-900 ml-4">
                            ویرایش
                          </button>
                          <button
                            onClick={() => handleDeleteSlider(id)}
                            className="text-red-600 hover:text-red-900">
                            حذف
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>
      <SectionSocial />
      <SectionEnamad />
      <SectionTitles part="footer" title="عنوان فوتر" />
      <SectionTitles part="cats_show" title="عنوان کتگوری" />
      <SectionTitles part="header" title="عنوان هدر" />
    </div>
  );
};

const SectionSocial = () => {
  const [formData, setFormData] = useState({
    title: "",
    instagram: "",
    telegram: "",
    twitter: "",
    facebook: "",
  });
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const { token } = useAuth();

  const isValidUrl = (url) => {
    if (!url.trim()) return true;
    const urlRegex = /^https?:\/\/.+\..+/;
    return urlRegex.test(url);
  };

  const validateForm = () => {
    const newErrors = {};
    if (!formData.title.trim()) {
      newErrors.title = "این فیلد الزامی است";
    }
    if (formData.instagram && !isValidUrl(formData.instagram)) {
      newErrors.instagram = "آدرس وارد شده معتبر نیست";
    }
    if (formData.telegram && !isValidUrl(formData.telegram)) {
      newErrors.telegram = "آدرس وارد شده معتبر نیست";
    }
    if (formData.twitter && !isValidUrl(formData.twitter)) {
      newErrors.twitter = "آدرس وارد شده معتبر نیست";
    }
    if (formData.facebook && !isValidUrl(formData.facebook)) {
      newErrors.facebook = "آدرس وارد شده معتبر نیست";
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleInputChange = (field, value) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) {
      return;
    }
    setLoading(true);
    try {
      const response = await api.post(
        "/site/update/social/",
        {
          title: formData.title.trim(),
          instagram: formData.instagram.trim(),
          telegram: formData.telegram.trim(),
          twitter: formData.twitter.trim(),
          facebook: formData.facebook.trim(),
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );
      alert("success");
    } catch (error) {
      alert("error", "خطا در ذخیره‌سازی. لطفاً دوباره تلاش کنید.");
      console.log(error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto bg-white rounded-xl shadow-md overflow-hidden p-5">
      <h2 className="text-2xl font-bold text-gray-800 mb-6 text-center">
        مدیریت شبکه‌های اجتماعی
      </h2>
      <form onSubmit={handleSubmit} className="space-y-6">
        <Field label="عنوان" error={errors.title}>
          <input
            type="text"
            value={formData.title}
            onChange={(e) => handleInputChange("title", e.target.value)}
            placeholder="عنوان شبکه‌های اجتماعی"
            className="border rounded-lg p-3 w-full text-right focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-colors"
            dir="rtl"
          />
        </Field>
        <Field label="اینستاگرام" error={errors.instagram}>
          <input
            type="url"
            value={formData.instagram}
            onChange={(e) => handleInputChange("instagram", e.target.value)}
            placeholder="https://instagram.com/example"
            className="border rounded-lg p-3 w-full text-left focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-colors"
            dir="ltr"
          />
        </Field>
        <Field label="تلگرام" error={errors.telegram}>
          <input
            type="url"
            value={formData.telegram}
            onChange={(e) => handleInputChange("telegram", e.target.value)}
            placeholder="https://t.me/example"
            className="border rounded-lg p-3 w-full text-left focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-colors"
            dir="ltr"
          />
        </Field>
        <Field label="توییتر" error={errors.twitter}>
          <input
            type="url"
            value={formData.twitter}
            onChange={(e) => handleInputChange("twitter", e.target.value)}
            placeholder="https://twitter.com/example"
            className="border rounded-lg p-3 w-full text-left focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-colors"
            dir="ltr"
          />
        </Field>
        <Field label="فیسبوک" error={errors.facebook}>
          <input
            type="url"
            value={formData.facebook}
            onChange={(e) => handleInputChange("facebook", e.target.value)}
            placeholder="https://facebook.com/example"
            className="border rounded-lg p-3 w-full text-left focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-colors"
            dir="ltr"
          />
        </Field>
        <div className="flex justify-start">
          <Button type="submit" loading={loading} disabled={loading}>
            ذخیره
          </Button>
        </div>
      </form>
    </div>
  );
};

const SectionEnamad = ({ showBanner }) => {
  const { token } = useAuth();
  const [formData, setFormData] = useState({
    title: "",
    instagram: "",
    telegram: "",
    twitter: "",
    facebook: "",
  });
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const [successMessage, setSuccessMessage] = useState();
  const [errorMessage, setErrorMessage] = useState();

  const isValidUrl = (url) => {
    if (!url.trim()) return false;
    const urlRegex = /^https?:\/\/.+\..+/;
    return urlRegex.test(url);
  };

  const validateForm = () => {
    const newErrors = {};
    if (!formData.title.trim()) {
      newErrors.title = "این فیلد الزامی است";
    } else if (!isValidUrl(formData.title)) {
      newErrors.title = "آدرس اینماد معتبر نیست";
    }
    if (formData.instagram && !isValidUrl(formData.instagram)) {
      newErrors.instagram = "آدرس اینستاگرام معتبر نیست";
    }
    if (formData.telegram && !isValidUrl(formData.telegram)) {
      newErrors.telegram = "آدرس تلگرام معتبر نیست";
    }
    if (formData.twitter && !isValidUrl(formData.twitter)) {
      newErrors.twitter = "آدرس توییتر معتبر نیست";
    }
    if (formData.facebook && !isValidUrl(formData.facebook)) {
      newErrors.facebook = "آدرس فیسبوک معتبر نیست";
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleInputChange = (field, value) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;
    setLoading(true);
    setSuccessMessage("");
    setErrorMessage("");
    try {
      const payload = {
        title: formData.title.trim(),
        instagram: formData.instagram.trim(),
        telegram: formData.telegram.trim(),
        twitter: formData.twitter.trim(),
        facebook: formData.facebook.trim(),
      };
      const response = await api.post("/site/update/enamad/", payload, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      if (response.data.status) {
        setSuccessMessage(
          response.data.message || "اطلاعات با موفقیت ذخیره شد"
        );
      } else {
        setErrorMessage(response.data.message || "عملیات با خطا مواجه شد");
      }
    } catch (error) {
      if (error.response) {
        setErrorMessage(
          error.response.data.message || `خطای سرور: ${error.response.status}`
        );
      } else if (error.request) {
        setErrorMessage("خطا در ارتباط با سرور");
      } else {
        setErrorMessage(error.message);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto bg-white rounded-xl shadow-md overflow-hidden p-5">
      <h2 className="text-2xl font-bold text-gray-800 mb-6 text-center">
        مدیریت اینماد و شبکه‌های اجتماعی
      </h2>
      {successMessage && (
        <div className="mb-4 p-3 bg-green-100 text-green-700 rounded-lg">
          {successMessage}
        </div>
      )}
      {errorMessage && (
        <div className="mb-4 p-3 bg-red-100 text-red-700 rounded-lg">
          {errorMessage}
        </div>
      )}
      <form onSubmit={handleSubmit} className="space-y-6">
        <Field label="کد اینماد" error={errors.title}>
          <input
            type="url"
            value={formData.title}
            onChange={(e) => handleInputChange("title", e.target.value)}
            placeholder="https://trustseal.enamad.ir/logo.aspx?id=..."
            className="border rounded-lg p-3 w-full text-left focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-colors"
            dir="ltr"
          />
          <p className="mt-1 text-sm text-gray-500">
            لطفاً آدرس کامل اینماد را وارد کنید
          </p>
        </Field>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <Field label="اینستاگرام" error={errors.instagram}>
            <input
              type="url"
              value={formData.instagram}
              onChange={(e) => handleInputChange("instagram", e.target.value)}
              placeholder="https://instagram.com/example"
              className="border rounded-lg p-3 w-full text-left focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-colors"
              dir="ltr"
            />
          </Field>
          <Field label="تلگرام" error={errors.telegram}>
            <input
              type="url"
              value={formData.telegram}
              onChange={(e) => handleInputChange("telegram", e.target.value)}
              placeholder="https://t.me/example"
              className="border rounded-lg p-3 w-full text-left focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-colors"
              dir="ltr"
            />
          </Field>
          <Field label="توییتر" error={errors.twitter}>
            <input
              type="url"
              value={formData.twitter}
              onChange={(e) => handleInputChange("twitter", e.target.value)}
              placeholder="https://twitter.com/example"
              className="border rounded-lg p-3 w-full text-left focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-colors"
              dir="ltr"
            />
          </Field>
          <Field label="فیسبوک" error={errors.facebook}>
            <input
              type="url"
              value={formData.facebook}
              onChange={(e) => handleInputChange("facebook", e.target.value)}
              placeholder="https://facebook.com/example"
              className="border rounded-lg p-3 w-full text-left focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-colors"
              dir="ltr"
            />
          </Field>
        </div>
        <div className="flex justify-start">
          <Button
            type="submit"
            loading={loading}
            disabled={loading}
            className="px-6 py-3">
            ذخیره تغییرات
          </Button>
        </div>
      </form>
    </div>
  );
};

const SectionTitles = ({ part, title }) => {
  const [titles, setTitles] = useState([""]); 
  const [socialLinks, setSocialLinks] = useState({
    instagram: "",
    telegram: "",
    twitter: "",
    facebook: "",
  });
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const { token } = useAuth();

  const isValidUrl = (url) => {
    if (!url.trim()) return true;
    const urlRegex = /^https?:\/\/.+\..+/;
    return urlRegex.test(url);
  };

  const validateForm = () => {
    const newErrors = {};
    titles.forEach((t, index) => {
      if (!t.trim()) {
        newErrors[`title${index}`] = "این فیلد الزامی است";
      }
    });
    Object.entries(socialLinks).forEach(([platform, link]) => {
      if (link && !isValidUrl(link)) {
        newErrors[platform] = "آدرس وارد شده معتبر نیست";
      }
    });
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const addTitle = () => {
    setTitles([...titles, ""]);
  };

  const removeTitle = (index) => {
    if (titles.length <= 1) return;
    const newTitles = [...titles];
    newTitles.splice(index, 1);
    setTitles(newTitles);
  };

  const handleTitleChange = (index, value) => {
    const newTitles = [...titles];
    newTitles[index] = value;
    setTitles(newTitles);
  };

  const handleSocialChange = (platform, value) => {
    setSocialLinks((prev) => ({
      ...prev,
      [platform]: value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;
    setLoading(true);
    try {
      const formattedTitles = titles
        .map((t) => `'${t.trim().replace(/'/g, "\\'")}'`)
        .join(",");
      const payload = {
        title: `[${formattedTitles}]`,
        ...socialLinks,
      };
      const response = await api.post(`/site/update/${part}/`, payload, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      if (response.data.status) {
        alert("ذخیره شد");
      } else {
        alert(response.data.message || "خطا در ذخیره‌سازی");
      }
    } catch (error) {
      console.error("Error saving data:", error);
      alert("خطا در ارتباط با سرور");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto bg-white rounded-xl shadow-md overflow-hidden p-5">
      <h2 className="text-2xl font-bold text-gray-800 mb-6 text-center">
        {title}
      </h2>
      <form onSubmit={handleSubmit} className="space-y-8">
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="text-lg font-medium text-gray-700">عناوین</h3>
            <button
              type="button"
              onClick={addTitle}
              className="px-4 py-2 bg-green-500 text-white rounded-md hover:bg-green-600 transition-colors">
              افزودن عنوان جدید
            </button>
          </div>
          <div className="space-y-4">
            {titles.map((title, index) => (
              <div
                key={index}
                className="flex items-start space-x-2 space-x-reverse">
                <div className="flex-grow">
                  <Field
                    label={`عنوان ${index + 1}`}
                    error={errors[`title${index}`]}>
                    <input
                      type="text"
                      value={title}
                      onChange={(e) => handleTitleChange(index, e.target.value)}
                      placeholder={`عنوان ${index + 1} را وارد کنید`}
                      className="border rounded-lg p-3 w-full text-right focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-colors"
                      dir="rtl"
                    />
                  </Field>
                </div>
                {titles.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removeTitle(index)}
                    className="mt-6 px-3 py-2 bg-red-500 text-white rounded-md hover:bg-red-600 transition-colors">
                    حذف
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>
]        <div className="space-y-4">
          <h3 className="text-lg font-medium text-gray-700">
            شبکه‌های اجتماعی
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Field label="اینستاگرام" error={errors.instagram}>
              <input
                type="url"
                value={socialLinks.instagram}
                onChange={(e) =>
                  handleSocialChange("instagram", e.target.value)
                }
                placeholder="https://instagram.com/example"
                className="border rounded-lg p-3 w-full text-left focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-colors"
                dir="ltr"
              />
            </Field>
            <Field label="تلگرام" error={errors.telegram}>
              <input
                type="url"
                value={socialLinks.telegram}
                onChange={(e) => handleSocialChange("telegram", e.target.value)}
                placeholder="https://t.me/example"
                className="border rounded-lg p-3 w-full text-left focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-colors"
                dir="ltr"
              />
            </Field>
            <Field label="توییتر" error={errors.twitter}>
              <input
                type="url"
                value={socialLinks.twitter}
                onChange={(e) => handleSocialChange("twitter", e.target.value)}
                placeholder="https://twitter.com/example"
                className="border rounded-lg p-3 w-full text-left focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-colors"
                dir="ltr"
              />
            </Field>
            <Field label="فیسبوک" error={errors.facebook}>
              <input
                type="url"
                value={socialLinks.facebook}
                onChange={(e) => handleSocialChange("facebook", e.target.value)}
                placeholder="https://facebook.com/example"
                className="border rounded-lg p-3 w-full text-left focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-colors"
                dir="ltr"
              />
            </Field>
          </div>
        </div>
        <div className="flex justify-start">
          <Button
            type="submit"
            loading={loading}
            disabled={loading}
            className="px-6 py-3">
            ذخیره تغییرات
          </Button>
        </div>
      </form>
    </div>
  );
};

export default SliderManager;
