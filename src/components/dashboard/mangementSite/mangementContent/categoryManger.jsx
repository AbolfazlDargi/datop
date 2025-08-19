import { useState, useEffect } from "react";
import { useAuth } from "../../../context/AuthContext";
import api from "../../../../api/axiosInstance";

const CategoryManager = () => {
  const [categories, setCategories] = useState([]);
  const [formData, setFormData] = useState({
    title: "",
    subset: "main", 
    image: "",
  });
  const [editingId, setEditingId] = useState(null);
  const [filterSubset, setFilterSubset] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState({ text: "", type: "" });
  const [subsets, setSubsets] = useState([]); 
  const { token, isAuthenticated } = useAuth();
  const API_URL = "/category/"; 

  const fetchCategories = async () => {
    if (!isAuthenticated) {
      setMessage({ text: "لطفاً ابتدا وارد سیستم شوید", type: "error" });
      return;
    }
    setLoading(true);
    try {
      const body = filterSubset ? { subset: filterSubset } : {};
      const response = await api.post(API_URL, body);

      if (response.status === 401) {
        setMessage({
          text: "نشست شما منقضی شده است، لطفاً مجدداً وارد شوید",
          type: "error",
        });
        return;
      }

      const data = response.data;
      if (data.status) {
        setCategories(data.data);
        const uniqueSubsets = [...new Set(data.data.map((cat) => cat.subset))];
        setSubsets(uniqueSubsets);
        if (!formData.subset && uniqueSubsets.length > 0) {
          setFormData((prev) => ({ ...prev, subset: uniqueSubsets[0] }));
        }
      } else {
        setMessage({
          text: data.message || "خطا در دریافت داده‌ها",
          type: "error",
        });
      }
    } catch (error) {
      setMessage({ text: "خطا در ارتباط با سرور", type: "error" });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isAuthenticated) {
      fetchCategories();
    }
  }, [filterSubset, isAuthenticated]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!isAuthenticated) {
      setMessage({ text: "لطفاً ابتدا وارد سیستم شوید", type: "error" });
      return;
    }
    setLoading(true);
    try {
      const subsetValue =
        formData.subset || (subsets.length > 0 ? subsets[0] : "main");

      const response = await api.post(API_URL, {
        title: formData.title,
        subset: subsetValue,
        image: formData.image,
      });

      if (response.status === 401) {
        setMessage({
          text: "نشست شما منقضی شده است، لطفاً مجدداً وارد شوید",
          type: "error",
        });
        return;
      }

      const data = response.data;
      if (data.status) {
        setMessage({
          text: "دسته‌بندی با موفقیت ایجاد شد",
          type: "success",
        });
        setFormData({
          title: "",
          subset: subsets.length > 0 ? subsets[0] : "main",
          image: "",
        });
        fetchCategories();
      } else {
        setMessage({
          text: data.message || "خطا در ایجاد دسته‌بندی",
          type: "error",
        });
      }
    } catch (error) {
      setMessage({ text: "خطا در ارتباط با سرور", type: "error" });
    } finally {
      setLoading(false);
    }
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    if (!isAuthenticated) {
      setMessage({ text: "لطفاً ابتدا وارد سیستم شوید", type: "error" });
      return;
    }
    setLoading(true);
    try {
      const response = await api.put(`${API_URL}${editingId}/`, {
        id: editingId,
        title: formData.title,
        subset: formData.subset,
        image: formData.image,
      });

      if (response.status === 401) {
        setMessage({
          text: "نشست شما منقضی شده است، لطفاً مجدداً وارد شوید",
          type: "error",
        });
        return;
      }

      const data = response.data;
      if (data.status) {
        setMessage({
          text: "دسته‌بندی با موفقیت ویرایش شد",
          type: "success",
        });
        setFormData({
          title: "",
          subset: subsets.length > 0 ? subsets[0] : "main",
          image: "",
        });
        setEditingId(null);
        fetchCategories();
      } else {
        setMessage({
          text: data.message || "خطا در ویرایش دسته‌بندی",
          type: "error",
        });
      }
    } catch (error) {
      setMessage({ text: "خطا در ارتباط با سرور", type: "error" });
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("آیا از حذف این دسته‌بندی مطمئن هستید؟")) return;
    if (!isAuthenticated) {
      setMessage({ text: "لطفاً ابتدا وارد سیستم شوید", type: "error" });
      return;
    }
    setLoading(true);
    try {
      const response = await api.delete(`${API_URL}${id}/`, {
        data: { id, delete: true },
      });

      if (response.status === 401) {
        setMessage({
          text: "نشست شما منقضی شده است، لطفاً مجدداً وارد شوید",
          type: "error",
        });
        return;
      }

      const data = response.data;
      if (data.status) {
        setMessage({ text: "دسته‌بندی با موفقیت حذف شد", type: "success" });
        fetchCategories();
      } else {
        setMessage({
          text: data.message || "خطا در حذف دسته‌بندی",
          type: "error",
        });
      }
    } catch (error) {
      setMessage({ text: "خطا در ارتباط با سرور", type: "error" });
    } finally {
      setLoading(false);
    }
  };

  const handleEdit = (category) => {
    setFormData({
      title: category.title,
      subset: category.subset,
      image: category.image,
    });
    setEditingId(category.id);
  };

  const cancelEdit = () => {
    setEditingId(null);
    setFormData({
      title: "",
      subset: subsets.length > 0 ? subsets[0] : "main",
      image: "",
    });
  };

  const handleSubmit = editingId ? handleUpdate : handleCreate;

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-gray-50 py-8 px-4">
        <div className="max-w-4xl mx-auto">
          <div className="bg-white rounded-lg shadow-md p-8 text-center">
            <h2 className="text-2xl font-bold text-gray-800 mb-4">
              دسترسی غیرمجاز
            </h2>
            <p className="text-gray-600 mb-6">
              برای مدیریت دسته‌بندی‌ها، لطفاً وارد سیستم شوید.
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
    <div className="min-h-screen bg-gray-50 py-8 px-4">
      <div className="max-w-4xl mx-auto">
        <h1 className="text-3xl font-bold text-center text-gray-800 mb-8">
          مدیریت دسته‌بندی‌ها
        </h1>
        {message.text && (
          <div
            className={`mb-6 p-4 rounded-lg ${
              message.type === "success"
                ? "bg-green-100 text-green-800"
                : "bg-red-100 text-red-800"
            }`}>
            {message.text}
          </div>
        )}
        <div className="bg-white rounded-lg shadow-md p-6 mb-8">
          <h2 className="text-xl font-semibold mb-4">
            {editingId ? "ویرایش دسته‌بندی" : "ایجاد دسته‌بندی جدید"}
          </h2>
          <form onSubmit={handleSubmit}>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
              <div>
                <label className="block text-gray-700 mb-2">
                  عنوان دسته‌بندی
                </label>
                <input
                  type="text"
                  name="title"
                  value={formData.title}
                  onChange={handleInputChange}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  required
                />
              </div>
              <div>
                <label className="block text-gray-700 mb-2">زیرمجموعه</label>
                {subsets.length > 0 ? (
                  <select
                    name="subset"
                    value={formData.subset}
                    onChange={handleInputChange}
                    className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    required>
                    {subsets.map((subset) => (
                      <option key={subset} value={subset}>
                        {subset}
                      </option>
                    ))}
                  </select>
                ) : (
                  <div className="text-gray-500">
                    در حال بارگذاری مقادیر مجاز...
                  </div>
                )}
              </div>
              <div>
                <label className="block text-gray-700 mb-2">نام تصویر</label>
                <input
                  type="text"
                  name="image"
                  value={formData.image}
                  onChange={handleInputChange}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="example.jpg"
                />
              </div>
            </div>
            <div className="flex space-x-4">
              <button
                type="submit"
                disabled={loading || subsets.length === 0}
                className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 disabled:opacity-50">
                {loading
                  ? "در حال پردازش..."
                  : editingId
                  ? "به‌روزرسانی"
                  : "ایجاد"}
              </button>
              {editingId && (
                <button
                  type="button"
                  onClick={cancelEdit}
                  className="px-6 py-2 bg-gray-500 text-white rounded-lg hover:bg-gray-600 focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2">
                  لغو
                </button>
              )}
            </div>
          </form>
        </div>
        <div className="bg-white rounded-lg shadow-md p-6 mb-8">
          <h2 className="text-xl font-semibold mb-4">فیلتر دسته‌بندی‌ها</h2>
          <div className="flex flex-col md:flex-row md:items-center space-y-4 md:space-y-0 md:space-x-4">
            <div className="flex-1">
              <label className="block text-gray-700 mb-2">
                فیلتر بر اساس زیرمجموعه
              </label>
              {subsets.length > 0 ? (
                <select
                  value={filterSubset}
                  onChange={(e) => setFilterSubset(e.target.value)}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500">
                  <option value="">همه دسته‌بندی‌ها</option>
                  {subsets.map((subset) => (
                    <option key={subset} value={subset}>
                      {subset}
                    </option>
                  ))}
                </select>
              ) : (
                <div className="text-gray-500">
                  در حال بارگذاری مقادیر مجاز...
                </div>
              )}
            </div>
            <div className="flex items-end">
              <button
                onClick={fetchCategories}
                disabled={loading}
                className="px-6 py-2 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300 focus:outline-none focus:ring-2 focus:ring-gray-500 focus:ring-offset-2 disabled:opacity-50">
                {loading ? "در حال بارگذاری..." : "بارگذاری مجدد"}
              </button>
            </div>
          </div>
        </div>
        <div className="bg-white rounded-lg shadow-md overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-200">
            <h2 className="text-xl font-semibold">لیست دسته‌بندی‌ها</h2>
          </div>
          {loading ? (
            <div className="py-12 text-center">
              <div className="inline-block animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
              <p className="mt-4 text-gray-600">در حال بارگذاری داده‌ها...</p>
            </div>
          ) : categories.length === 0 ? (
            <div className="py-12 text-center">
              <p className="text-gray-600">هیچ دسته‌بندی‌ای یافت نشد</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                      ID
                    </th>
                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                      عنوان
                    </th>
                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                      زیرمجموعه
                    </th>
                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                      تصویر
                    </th>
                    <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                      عملیات
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {categories.map((category) => (
                    <tr key={category.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {category.id}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                        {category.title}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-blue-100 text-blue-800">
                          {category.subset}
                        </span>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                        {category.image}
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                        <button
                          onClick={() => handleEdit(category)}
                          className="text-indigo-600 hover:text-indigo-900 mr-4">
                          ویرایش
                        </button>
                        <button
                          onClick={() => handleDelete(category.id)}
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
  );
};

export default CategoryManager;
