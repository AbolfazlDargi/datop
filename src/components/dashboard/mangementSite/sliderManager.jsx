import React, { useState, useEffect } from "react";
import { useAuth } from "../../context/AuthContext";
import axios from "axios"; // استفاده از axios برای درخواست‌های بهتر
import Field from "../../ui/Field";
import Button from "../../ui/Button";

const SliderManager = () => {
  const { token, logout } = useAuth();
  const API_URL = "https://m8w.ir/api/v1/datop.ir/slider/create";
  const API_GET_URL = "https://m8w.ir/api/v1/datop.ir/"; // آدرس برای دریافت اسلایدرها
  const [sliders, setSliders] = useState({});
  const [newSlider, setNewSlider] = useState({ image: "", link: "" });
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ text: "", type: "" });
  const [initialLoading, setInitialLoading] = useState(true); // برای بارگذاری اولیه

  // دریافت اسلایدرها از سرور
  useEffect(() => {
    const fetchSliders = async () => {
      try {
        setInitialLoading(true);
        const response = await axios.post(API_GET_URL, {
          headers: {
            Authorization: `Bearer ${token}`,
            Accept: "application/json",
          },
        });

        // فرض می‌کنیم پاسخ شامل داده‌های اسلایدر است
        if (response.data && response.data.slider) {
          // اگر پاسخ به صورت رشته است، آن را پارس می‌کنیم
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

        // اگر خطای احراز هویت داشتیم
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

        // در صورت خطا، از داده‌های نمونه استفاده می‌کنیم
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
      const response = await axios.post(
        API_URL,
        { sliders: updatedSliders },
        {
          headers: {
            "Content-Type": "application/json",
            Accept: "application/json",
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
              }`}
            >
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
                }`}
              >
                {loading
                  ? "در حال ارسال..."
                  : editingId
                  ? "ذخیره تغییرات"
                  : "افزودن اسلایدر"}
              </button>

              {editingId && (
                <button
                  onClick={cancelEditing}
                  className="mr-2 px-4 py-2 bg-gray-500 text-white rounded-md hover:bg-gray-600 transition-colors duration-300"
                >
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
                            className="hover:underline"
                          >
                            {link}
                          </a>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-center text-sm font-medium">
                          <button
                            onClick={() => startEditing(id, image, link)}
                            className="text-indigo-600 hover:text-indigo-900 ml-4"
                          >
                            ویرایش
                          </button>
                          <button
                            onClick={() => handleDeleteSlider(id)}
                            className="text-red-600 hover:text-red-900"
                          >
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

// --------------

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
      const response = await axios.post(
        "https://m8w.ir/api/v1/datop.ir/site/update/social/",
        {
          title: formData.title.trim(),
          instagram: formData.instagram.trim(),
          telegram: formData.telegram.trim(),
          twitter: formData.twitter.trim(),
          facebook: formData.facebook.trim(),
        },
        {
          headers: {
            "Content-Type": "application/json",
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
  const [title, setTitle] = useState("");
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});

  const validateForm = () => {
    const newErrors = {};

    if (!title.trim()) {
      newErrors.title = "این فیلد الزامی است";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    setLoading(true);

    try {
      const response = await axios.post(
        "https://m8w.ir/api/v1/datop.ir/site/update/enamad",
        {
          title: title.trim(),
        },
        {
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
        }
      );

      alert("success");
    } catch (error) {
      alert("error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto bg-white rounded-xl shadow-md overflow-hidden p-5">
      <h2 className="text-2xl font-bold text-gray-800 mb-6 text-center">
        عنوان اینماد
      </h2>

      <form onSubmit={handleSubmit} className="space-y-6">
        <Field label="کد اینماد" error={errors.title}>
          <input
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="کد اینماد را وارد کنید"
            className="border rounded-lg p-3 w-full text-right focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none transition-colors"
            dir="rtl"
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

const SectionTitles = ({ part, title }) => {
  const [title1, setTitle1] = useState("");
  const [title2, setTitle2] = useState("");
  const [title3, setTitle3] = useState("");
  const [instagram, setInstagram] = useState("");
  const [telegram, setTelegram] = useState("");
  const [twitter, setTwitter] = useState("");
  const [facebook, setFacebook] = useState("");
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const { token } = useAuth();

  const validateForm = () => {
    const newErrors = {};
    if (!title1.trim()) newErrors.title1 = "این فیلد الزامی است";
    if (!title2.trim()) newErrors.title2 = "این فیلد الزامی است";
    if (!title3.trim()) newErrors.title3 = "این فیلد الزامی است";
    if (!instagram.trim()) newErrors.instagram = "این فیلد الزامی است";
    if (!telegram.trim()) newErrors.telegram = "این فیلد الزامی است";
    if (!twitter.trim()) newErrors.twitter = "این فیلد الزامی است";
    if (!facebook.trim()) newErrors.facebook = "این فیلد الزامی است";
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateForm()) return;

    setLoading(true);

    try {
      const payload = {
        title: `['${title1}', '${title2}', '${title3}']`,
        instagram,
        telegram,
        twitter,
        facebook,
      };

      await axios.post(
        `https://m8w.ir/api/v1/datop.ir/site/update/${part}/`,
        payload,
        {
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          withCredentials: true,
        }
      );

      alert("ذخیره شد");
    } catch (error) {
      alert("خطا در ذخیره‌سازی. لطفاً دوباره تلاش کنید.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-4xl mx-auto bg-white rounded-xl shadow-md overflow-hidden p-5">
      <h2 className="text-2xl font-bold text-gray-800 mb-6 text-center">
        {title}
      </h2>

      <form onSubmit={handleSubmit} className="space-y-6">
        <Field label="عنوان ۱" error={errors.title1}>
          <input
            type="text"
            value={title1}
            onChange={(e) => setTitle1(e.target.value)}
            placeholder="عنوان اول را وارد کنید"
            className="border rounded-lg p-3 w-full text-right"
            dir="rtl"
          />
        </Field>
        <Field label="عنوان ۲" error={errors.title2}>
          <input
            type="text"
            value={title2}
            onChange={(e) => setTitle2(e.target.value)}
            placeholder="عنوان دوم را وارد کنید"
            className="border rounded-lg p-3 w-full text-right"
            dir="rtl"
          />
        </Field>
        <Field label="عنوان ۳" error={errors.title3}>
          <input
            type="text"
            value={title3}
            onChange={(e) => setTitle3(e.target.value)}
            placeholder="عنوان سوم را وارد کنید"
            className="border rounded-lg p-3 w-full text-right"
            dir="rtl"
          />
        </Field>

        <Field label="اینستاگرام" error={errors.instagram}>
          <input
            type="url"
            value={instagram}
            onChange={(e) => setInstagram(e.target.value)}
            placeholder="لینک اینستاگرام"
            className="border rounded-lg p-3 w-full text-right"
            dir="rtl"
          />
        </Field>
        <Field label="تلگرام" error={errors.telegram}>
          <input
            type="url"
            value={telegram}
            onChange={(e) => setTelegram(e.target.value)}
            placeholder="لینک تلگرام"
            className="border rounded-lg p-3 w-full text-right"
            dir="rtl"
          />
        </Field>
        <Field label="توییتر" error={errors.twitter}>
          <input
            type="url"
            value={twitter}
            onChange={(e) => setTwitter(e.target.value)}
            placeholder="لینک توییتر"
            className="border rounded-lg p-3 w-full text-right"
            dir="rtl"
          />
        </Field>
        <Field label="فیسبوک" error={errors.facebook}>
          <input
            type="url"
            value={facebook}
            onChange={(e) => setFacebook(e.target.value)}
            placeholder="لینک فیسبوک"
            className="border rounded-lg p-3 w-full text-right"
            dir="rtl"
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

export default SliderManager;

const a = {
  title: "['asdfasdf', 'afasdf', 'adfadsf']",
  instagram: "http://localhost:3000/dashboard/sliderManager",
  telegram: "http://localhost:3000/dashboard/sliderManager",
  twitter: "http://localhost:3000/dashboard/sliderManager",
  facebook: "http://localhost:3000/dashboard/sliderManager",
};
