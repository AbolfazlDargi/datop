import React, { useState, useEffect, useMemo } from "react";

const mockOrders = [
  {
    id: "ORD-2025-0003",
    customer: { name: "Abolfazl Dargi", email: "abolfazl@example.com" },
    date: "2025-08-10T15:30:00Z",
    status: "Processing",
    total: 220.5,
    currency: "EUR",
    paymentMethod: "Credit Card",
  },
  {
    id: "ORD-2025-0004",
    customer: { name: "Sara Example", email: "sara@example.com" },
    date: "2025-08-11T09:00:00Z",
    status: "Delivered",
    total: 99.99,
    currency: "EUR",
    paymentMethod: "PayPal",
  },
];

const statusColors = {
  Pending: "bg-yellow-100 text-yellow-800",
  Processing: "bg-blue-100 text-blue-800",
  Shipped: "bg-purple-100 text-purple-800",
  Delivered: "bg-green-100 text-green-800",
  Canceled: "bg-red-100 text-red-800",
};

export default function OrdersManagementPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState("All");

  useEffect(() => {
    setTimeout(() => {
      setOrders(mockOrders);
      setLoading(false);
    }, 1000);
  }, []);

  const filteredOrders = useMemo(() => {
    return orders.filter((order) => {
      const matchSearch =
        order.id.toLowerCase().includes(search.toLowerCase()) ||
        order.customer.name.toLowerCase().includes(search.toLowerCase()) ||
        order.customer.email.toLowerCase().includes(search.toLowerCase());
      const matchStatus =
        filterStatus === "All" || order.status === filterStatus;
      return matchSearch && matchStatus;
    });
  }, [orders, search, filterStatus]);

  if (loading) {
    return (
      <div className="p-6 animate-pulse">
        <h1 className="text-2xl font-bold mb-4">مدیریت سفارشات</h1>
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
        <h1 className="text-2xl font-bold">مدیریت سفارشات</h1>
        <button
          onClick={() => setOrders(mockOrders)}
          className="bg-blue-600 text-white px-4 py-2 rounded hover:bg-blue-700">
          رفرش
        </button>
      </div>

      <div className="flex flex-col sm:flex-row gap-2 mb-6">
        <input
          type="text"
          placeholder="جستجو بر اساس شماره سفارش یا مشتری..."
          className="border rounded p-2 flex-1"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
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

      {filteredOrders.length === 0 ? (
        <div className="text-center py-20 text-gray-500">
          هیچ سفارشی یافت نشد.
        </div>
      ) : (
        <div className="overflow-x-auto bg-white shadow rounded-lg">
          <table className="w-full text-sm text-left">
            <thead className="bg-gray-100">
              <tr>
                <th className="px-4 py-2">شماره سفارش</th>
                <th className="px-4 py-2">مشتری</th>
                <th className="px-4 py-2">تاریخ</th>
                <th className="px-4 py-2">وضعیت</th>
                <th className="px-4 py-2">مبلغ کل</th>
                <th className="px-4 py-2">روش پرداخت</th>
                <th className="px-4 py-2">عملیات</th>
              </tr>
            </thead>
            <tbody>
              {filteredOrders.map((order) => (
                <tr key={order.id} className="border-b hover:bg-gray-50">
                  <td className="px-4 py-2 font-medium">{order.id}</td>
                  <td className="px-4 py-2">
                    <p>{order.customer.name}</p>
                    <p className="text-xs text-gray-500">
                      {order.customer.email}
                    </p>
                  </td>
                  <td className="px-4 py-2">
                    {new Date(order.date).toLocaleDateString("fa-IR")}
                  </td>
                  <td className="px-4 py-2">
                    <span
                      className={`px-2 py-1 rounded text-xs font-medium ${
                        statusColors[order.status]
                      }`}>
                      {order.status}
                    </span>
                  </td>
                  <td className="px-4 py-2">
                    {order.total.toFixed(2)} {order.currency}
                  </td>
                  <td className="px-4 py-2">{order.paymentMethod}</td>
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
