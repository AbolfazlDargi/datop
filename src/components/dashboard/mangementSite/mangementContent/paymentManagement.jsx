import React, { useState, useEffect } from "react";

const mockPayments = [
  {
    id: "TXN-001",
    user: "Abolfazl Dargi",
    amount: 250000,
    method: "Credit Card",
    status: "Success",
    createdAt: "2025-08-12T14:30:00Z",
  },
  {
    id: "TXN-002",
    user: "Sara Mohammadi",
    amount: 150000,
    method: "Wallet",
    status: "Failed",
    createdAt: "2025-08-13T09:10:00Z",
  },
  {
    id: "TXN-003",
    user: "Ali Rezaei",
    amount: 320000,
    method: "Bank Transfer",
    status: "Pending",
    createdAt: "2025-08-14T16:45:00Z",
  },
];

const statusColors = {
  Success: "bg-green-100 text-green-700",
  Failed: "bg-red-100 text-red-700",
  Pending: "bg-yellow-100 text-yellow-700",
};

export default function PaymentManagement() {
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    setTimeout(() => {
      try {
        setPayments(mockPayments);
        setLoading(false);
      } catch (e) {
        setError("خطا در بارگذاری پرداخت‌ها");
        setLoading(false);
      }
    }, 1200);
  }, []);

  return (
    <div className="p-6 space-y-6">
      <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <h1 className="text-2xl font-bold">مدیریت پرداخت‌ها</h1>
        <button
          className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition"
          onClick={() => alert("فرم افزودن پرداخت جدید")}>
          ثبت پرداخت جدید
        </button>
      </div>

      <div className="bg-white p-4 rounded-xl shadow space-y-3 md:space-y-0 md:flex md:items-center md:gap-4">
        <input
          type="text"
          placeholder="جستجو شماره تراکنش یا ایمیل کاربر..."
          className="border rounded-lg px-3 py-2 w-full md:w-1/3"
        />
        <select className="border rounded-lg px-3 py-2 w-full md:w-1/6">
          <option>همه وضعیت‌ها</option>
          <option>Success</option>
          <option>Failed</option>
          <option>Pending</option>
        </select>
        <select className="border rounded-lg px-3 py-2 w-full md:w-1/6">
          <option>همه روش‌ها</option>
          <option>Credit Card</option>
          <option>Wallet</option>
          <option>Bank Transfer</option>
        </select>
        <button className="bg-gray-200 px-4 py-2 rounded-lg hover:bg-gray-300">
          Reset
        </button>
      </div>

      <div className="bg-white rounded-xl shadow overflow-hidden">
        {loading ? (
          <p className="p-6 text-center">در حال بارگذاری...</p>
        ) : error ? (
          <div className="p-6 text-center">
            <p className="text-red-600">{error}</p>
            <button
              className="mt-2 bg-blue-500 text-white px-3 py-1 rounded"
              onClick={() => window.location.reload()}>
              تلاش مجدد
            </button>
          </div>
        ) : payments.length === 0 ? (
          <p className="p-6 text-center text-gray-500">
            هیچ پرداختی موجود نیست.
          </p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full border-collapse">
              <thead className="bg-gray-100 text-gray-700 text-sm">
                <tr>
                  <th className="p-3 text-left">شماره تراکنش</th>
                  <th className="p-3 text-left">کاربر</th>
                  <th className="p-3 text-left">مبلغ</th>
                  <th className="p-3 text-left">روش پرداخت</th>
                  <th className="p-3 text-left">وضعیت</th>
                  <th className="p-3 text-left">تاریخ</th>
                  <th className="p-3 text-left">عملیات</th>
                </tr>
              </thead>
              <tbody className="text-sm divide-y">
                {payments.map((p) => (
                  <tr key={p.id} className="hover:bg-gray-50">
                    <td className="p-3">{p.id}</td>
                    <td className="p-3">{p.user}</td>
                    <td className="p-3">{p.amount.toLocaleString()} تومان</td>
                    <td className="p-3">{p.method}</td>
                    <td className="p-3">
                      <span
                        className={`px-2 py-1 rounded-full text-xs font-medium ${
                          statusColors[p.status]
                        }`}>
                        {p.status}
                      </span>
                    </td>
                    <td className="p-3">
                      {new Date(p.createdAt).toLocaleString("fa-IR")}
                    </td>
                    <td className="p-3 flex gap-2">
                      <button
                        className="text-blue-600 hover:underline"
                        onClick={() => {
                          setSelected(p);
                          setShowModal(true);
                        }}>
                        مشاهده
                      </button>
                      <button className="text-red-600 hover:underline">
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

      {!loading && payments.length > 0 && (
        <div className="flex justify-between items-center text-sm text-gray-600">
          <span>نمایش 1-3 از 3 پرداخت</span>
          <div className="flex gap-2">
            <button className="px-3 py-1 border rounded">قبلی</button>
            <button className="px-3 py-1 border rounded bg-blue-500 text-white">
              1
            </button>
            <button className="px-3 py-1 border rounded">بعدی</button>
          </div>
        </div>
      )}

      {showModal && selected && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-xl shadow-lg w-full max-w-md">
            <h2 className="text-lg font-bold mb-4">جزئیات پرداخت</h2>
            <p>
              <strong>شماره تراکنش:</strong> {selected.id}
            </p>
            <p>
              <strong>کاربر:</strong> {selected.user}
            </p>
            <p>
              <strong>مبلغ:</strong> {selected.amount.toLocaleString()} تومان
            </p>
            <p>
              <strong>روش پرداخت:</strong> {selected.method}
            </p>
            <p>
              <strong>وضعیت:</strong>{" "}
              <span
                className={`px-2 py-1 rounded-full text-xs font-medium ${
                  statusColors[selected.status]
                }`}>
                {selected.status}
              </span>
            </p>
            <p>
              <strong>تاریخ:</strong>{" "}
              {new Date(selected.createdAt).toLocaleString("fa-IR")}
            </p>
            <div className="mt-4 flex justify-end gap-2">
              <button
                className="px-4 py-2 bg-gray-200 rounded hover:bg-gray-300"
                onClick={() => setShowModal(false)}>
                بستن
              </button>
              <button className="px-4 py-2 bg-red-500 text-white rounded hover:bg-red-600">
                بازپرداخت
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
