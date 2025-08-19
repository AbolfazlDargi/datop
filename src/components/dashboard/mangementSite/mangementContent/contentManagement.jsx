import React, { useState, useEffect } from "react";

// داده ماک برای تست
const mockContents = [
  {
    id: "POST-101",
    title: "آموزش ری‌اکت",
    author: "Abolfazl Dargi",
    category: "Tutorial",
    status: "Published",
    publishedAt: "2025-07-20",
    views: 1200,
    likes: 250,
    comments: 30,
  },
  {
    id: "POST-102",
    title: "خبر انتشار Tailwind v4",
    author: "Admin",
    category: "News",
    status: "Draft",
    publishedAt: null,
    views: 0,
    likes: 0,
    comments: 0,
  },
];

// Badge وضعیت محتوا
const StatusBadge = ({ status }) => {
  const colors = {
    Draft: "bg-gray-200 text-gray-800",
    Published: "bg-green-200 text-green-800",
    Archived: "bg-yellow-200 text-yellow-800",
  };
  return (
    <span className={`px-2 py-1 rounded-full text-xs ${colors[status] || ""}`}>
      {status}
    </span>
  );
};

export default function ContentManagement() {
  const [contents, setContents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState("All");
  const [selected, setSelected] = useState(null); // برای Modal
  const [showForm, setShowForm] = useState(false); // افزودن/ویرایش

  // شبیه‌سازی fetch
  useEffect(() => {
    setTimeout(() => {
      setContents(mockContents);
      setLoading(false);
    }, 1000);
  }, []);

  const filteredContents = contents.filter((c) => {
    return (
      (filterStatus === "All" || c.status === filterStatus) &&
      (c.title.toLowerCase().includes(search.toLowerCase()) ||
        c.author.toLowerCase().includes(search.toLowerCase()))
    );
  });

  const handleDelete = (id) => {
    setContents((prev) => prev.filter((c) => c.id !== id));
  };

  return (
    <div className="p-6   min-h-screen ">
      {/* Header */}
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-xl font-bold">مدیریت محتوا</h1>
        <button
          onClick={() => setShowForm(true)}
          className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition">
          افزودن محتوای جدید
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-col md:flex-row gap-3 mb-6">
        <input
          type="text"
          placeholder="جستجو بر اساس عنوان یا نویسنده..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="px-3 py-2 border rounded-lg flex-1"
        />
        <select
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value)}
          className="px-3 py-2 border rounded-lg ">
          <option value="All">همه وضعیت‌ها</option>
          <option value="Draft">Draft</option>
          <option value="Published">Published</option>
          <option value="Archived">Archived</option>
        </select>
      </div>

      {/* Table */}
      {loading ? (
        <p>در حال بارگذاری...</p>
      ) : filteredContents.length === 0 ? (
        <p className="text-center text-gray-500">هیچ محتوایی یافت نشد</p>
      ) : (
        <div className="overflow-x-auto bg-white  rounded-lg shadow">
          <table className="w-full text-sm">
            <thead className="bg-gray-100  text-left">
              <tr>
                <th className="px-4 py-2">عنوان</th>
                <th className="px-4 py-2">نویسنده</th>
                <th className="px-4 py-2">دسته‌بندی</th>
                <th className="px-4 py-2">وضعیت</th>
                <th className="px-4 py-2">تاریخ</th>
                <th className="px-4 py-2">عملیات</th>
              </tr>
            </thead>
            <tbody>
              {filteredContents.map((c) => (
                <tr key={c.id} className="border-t dark:border-gray-700">
                  <td className="px-4 py-2">{c.title}</td>
                  <td className="px-4 py-2">{c.author}</td>
                  <td className="px-4 py-2">{c.category}</td>
                  <td className="px-4 py-2">
                    <StatusBadge status={c.status} />
                  </td>
                  <td className="px-4 py-2">{c.publishedAt || "—"}</td>
                  <td className="px-4 py-2 space-x-2">
                    <button
                      onClick={() => setSelected(c)}
                      className="text-blue-600 hover:underline">
                      مشاهده
                    </button>
                    <button
                      onClick={() => setShowForm(true)}
                      className="text-green-600 hover:underline">
                      ویرایش
                    </button>
                    <button
                      onClick={() => handleDelete(c.id)}
                      className="text-red-600 hover:underline">
                      حذف
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Modal جزئیات */}
      {selected && (
        <div className="fixed inset-0  bg-opacity-50 flex justify-center items-center">
          <div className="bg-white  p-6 rounded-lg shadow-lg w-96">
            <h2 className="text-lg font-bold mb-3">{selected.title}</h2>
            <p>👤 {selected.author}</p>
            <p>📂 {selected.category}</p>
            <p>
              🏷️ <StatusBadge status={selected.status} />
            </p>
            <p>📅 {selected.publishedAt || "—"}</p>
            <p>
              👁️ {selected.views} | ❤️ {selected.likes} | 💬 {selected.comments}
            </p>
            <div className="flex justify-end mt-4">
              <button
                onClick={() => setSelected(null)}
                className="px-4 py-2 bg-gray-300 dark:bg-gray-600 rounded-lg">
                بستن
              </button>
            </div>
          </div>
        </div>
      )}

      {/* فرم افزودن/ویرایش */}
      {showForm && (
        <div className="fixed inset-0 bg-opacity-50 flex justify-center items-center">
          <div className="bg-white  p-6 rounded-lg shadow-lg w-96">
            <h2 className="text-lg font-bold mb-3">افزودن/ویرایش محتوا</h2>
            <form className="flex flex-col gap-3">
              <input
                type="text"
                placeholder="عنوان"
                className="px-3 py-2 border rounded-lg dark:bg-gray-700"
              />
              <textarea
                placeholder="متن محتوا..."
                rows="4"
                className="px-3 py-2 border rounded-lg dark:bg-gray-700"
              />
              <select className="px-3 py-2 border rounded-lg dark:bg-gray-700">
                <option>News</option>
                <option>Blog</option>
                <option>Tutorial</option>
              </select>
              <select className="px-3 py-2 border rounded-lg dark:bg-gray-700">
                <option>Draft</option>
                <option>Published</option>
              </select>
              <div className="flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  className="px-4 py-2 bg-gray-300 dark:bg-gray-600 rounded-lg">
                  انصراف
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg">
                  ذخیره
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
