import React, { useState, useEffect, useMemo } from "react";

const mockOrders = [
  {
    id: "ORD-2025-0001",
    date: "2025-08-01T10:12:00Z",
    status: "Shipped",
    total: 149.9,
    currency: "EUR",
    itemsCount: 3,
    paymentMethod: "Credit Card",
    shippingMethod: "Standard",
    trackingCode: "TRK123456789",
    address: {
      name: "Abolfazl Dargi",
      line1: "123 Example St",
      city: "Paris",
      country: "FR",
      postalCode: "75001",
    },
    items: [
      { sku: "SKU-1", title: "Wireless Mouse", qty: 1, price: 39.9 },
      { sku: "SKU-2", title: "Mechanical Keyboard", qty: 1, price: 89.0 },
      { sku: "SKU-3", title: "USB-C Cable", qty: 1, price: 21.0 },
    ],
  },
  {
    id: "ORD-2025-0002",
    date: "2025-08-05T12:00:00Z",
    status: "Delivered",
    total: 59.99,
    currency: "EUR",
    itemsCount: 1,
    paymentMethod: "PayPal",
    shippingMethod: "Express",
    trackingCode: "TRK987654321",
    address: {
      name: "Sara Example",
      line1: "456 Demo Ave",
      city: "Lyon",
      country: "FR",
      postalCode: "69001",
    },
    items: [{ sku: "SKU-4", title: "Gaming Headset", qty: 1, price: 59.99 }],
  },
];

const statusColors = {
  Pending: "bg-yellow-100 text-yellow-800",
  Processing: "bg-blue-100 text-blue-800",
  Shipped: "bg-purple-100 text-purple-800",
  Delivered: "bg-green-100 text-green-800",
  Canceled: "bg-red-100 text-red-800",
};

export default function OrdersPage() {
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
        order.items.some((i) =>
          i.title.toLowerCase().includes(search.toLowerCase())
        );
      const matchStatus =
        filterStatus === "All" || order.status === filterStatus;
      return matchSearch && matchStatus;
    });
  }, [orders, search, filterStatus]);

  if (loading) {
    return (
      <div className="p-6 animate-pulse">
        <h1 className="text-2xl font-bold mb-4">سفارشات من</h1>
        <div className="h-10 bg-gray-200 rounded mb-4"></div>
        <div className="space-y-3">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="h-20 bg-gray-200 rounded"></div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 max-w-5xl mx-auto">
      <h1 className="text-2xl font-bold mb-4">سفارشات من</h1>

      <div className="flex flex-col sm:flex-row gap-2 mb-6">
        <input
          type="text"
          placeholder="جستجو بر اساس شماره سفارش یا محصول..."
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
        <div className="space-y-4">
          {filteredOrders.map((order) => (
            <div
              key={order.id}
              className="bg-white shadow rounded-lg p-4 border">
              <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-2">
                <div>
                  <p className="font-semibold">{order.id}</p>
                  <p className="text-sm text-gray-500">
                    {new Date(order.date).toLocaleDateString("fa-IR")}
                  </p>
                </div>
                <span
                  className={`px-2 py-1 rounded text-xs font-medium ${
                    statusColors[order.status]
                  }`}>
                  {order.status}
                </span>
              </div>

              <div className="mt-3 flex flex-col sm:flex-row justify-between sm:items-center gap-2">
                <p>
                  مجموع: {order.total.toFixed(2)} {order.currency}
                </p>
                <button className="text-blue-600 text-sm hover:underline">
                  مشاهده جزئیات
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
