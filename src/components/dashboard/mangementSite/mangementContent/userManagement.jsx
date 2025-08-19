import React, { useState, useEffect, useMemo } from "react";

const mockUsers = [
  {
    id: "USR-1001",
    name: "Abolfazl Dargi",
    email: "abolfazl@example.com",
    role: "Admin",
    status: "Active",
    joinedAt: "2025-07-20T12:00:00Z",
    avatar: "https://i.pravatar.cc/40?img=1",
  },
  {
    id: "USR-1002",
    name: "Sara Example",
    email: "sara@example.com",
    role: "Customer",
    status: "Suspended",
    joinedAt: "2025-08-01T08:00:00Z",
    avatar: "https://i.pravatar.cc/40?img=2",
  },
];

const statusColors = {
  Active: "bg-green-100 text-green-800",
  Suspended: "bg-red-100 text-red-800",
  Pending: "bg-yellow-100 text-yellow-800",
};

export default function UsersManagementPage() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filterRole, setFilterRole] = useState("All");
  const [filterStatus, setFilterStatus] = useState("All");

  useEffect(() => {
    setTimeout(() => {
      setUsers(mockUsers);
      setLoading(false);
    }, 1000);
  }, []);

  const filteredUsers = useMemo(() => {
    return users.filter((user) => {
      const matchSearch =
        user.name.toLowerCase().includes(search.toLowerCase()) ||
        user.email.toLowerCase().includes(search.toLowerCase());
      const matchRole = filterRole === "All" || user.role === filterRole;
      const matchStatus =
        filterStatus === "All" || user.status === filterStatus;
      return matchSearch && matchRole && matchStatus;
    });
  }, [users, search, filterRole, filterStatus]);

  if (loading) {
    return (
      <div className="p-6 animate-pulse">
        <h1 className="text-2xl font-bold mb-4">مدیریت کاربران</h1>
        <div className="h-10 bg-gray-200 rounded mb-4"></div>
        <div className="space-y-3">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="h-16 bg-gray-200 rounded"></div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 max-w-6xl mx-auto">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">مدیریت کاربران</h1>
        <button className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700">
          افزودن کاربر جدید
        </button>
      </div>

      <div className="flex flex-col sm:flex-row gap-2 mb-6">
        <input
          type="text"
          placeholder="جستجو بر اساس نام یا ایمیل..."
          className="border rounded p-2 flex-1"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
        <select
          className="border rounded p-2"
          value={filterRole}
          onChange={(e) => setFilterRole(e.target.value)}>
          <option value="All">همه نقش‌ها</option>
          <option value="Admin">Admin</option>
          <option value="Manager">Manager</option>
          <option value="Customer">Customer</option>
        </select>
        <select
          className="border rounded p-2"
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value)}>
          <option value="All">همه وضعیت‌ها</option>
          {Object.keys(statusColors).map((status) => (
            <option key={status} value={status}>
              {status}
            </option>
          ))}
        </select>
      </div>

      {filteredUsers.length === 0 ? (
        <div className="text-center py-20 text-gray-500">
          هیچ کاربری یافت نشد.
        </div>
      ) : (
        <div className="overflow-x-auto bg-white shadow rounded-lg">
          <table className="w-full text-sm text-left">
            <thead className="bg-gray-100">
              <tr>
                <th className="px-4 py-2">آواتار</th>
                <th className="px-4 py-2">نام</th>
                <th className="px-4 py-2">ایمیل</th>
                <th className="px-4 py-2">نقش</th>
                <th className="px-4 py-2">وضعیت</th>
                <th className="px-4 py-2">تاریخ عضویت</th>
                <th className="px-4 py-2">عملیات</th>
              </tr>
            </thead>
            <tbody>
              {filteredUsers.map((user) => (
                <tr key={user.id} className="border-b hover:bg-gray-50">
                  <td className="px-4 py-2">
                    <img
                      src={user.avatar}
                      alt={user.name}
                      className="w-10 h-10 rounded-full"
                    />
                  </td>
                  <td className="px-4 py-2 font-medium">{user.name}</td>
                  <td className="px-4 py-2">{user.email}</td>
                  <td className="px-4 py-2">{user.role}</td>
                  <td className="px-4 py-2">
                    <span
                      className={`px-2 py-1 rounded text-xs font-medium ${
                        statusColors[user.status]
                      }`}>
                      {user.status}
                    </span>
                  </td>
                  <td className="px-4 py-2">
                    {new Date(user.joinedAt).toLocaleDateString("fa-IR")}
                  </td>
                  <td className="px-4 py-2 flex gap-2">
                    <button className="text-blue-600 hover:underline text-xs">
                      مشاهده
                    </button>
                    <button className="text-green-600 hover:underline text-xs">
                      ویرایش
                    </button>
                    <button className="text-red-600 hover:underline text-xs">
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
  );
}
