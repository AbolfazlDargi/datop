import React, { useState } from "react";

const mockTickets = [
  {
    id: 1,
    userName: "Abolfazl Dargi",
    email: "abolfazl@example.com",
    subject: "درخواست پشتیبانی",
    text: "سلام، نیاز به کمک برای فعالسازی حساب دارم.",
    status: "Open",
    priority: "High",
    createdAt: "2025-08-17T14:00:00Z",
  },
  {
    id: 2,
    userName: "Sara Mohammadi",
    email: "sara@example.com",
    subject: "مشکل پرداخت",
    text: "پرداخت من موفقیت‌آمیز نبود، لطفاً بررسی کنید.",
    status: "In Progress",
    priority: "Normal",
    createdAt: "2025-08-16T10:30:00Z",
  },
  {
    id: 3,
    userName: "Ali Rezaei",
    email: "ali@example.com",
    subject: "لغو سفارش",
    text: "می‌خواهم سفارش خود را لغو کنم.",
    status: "Closed",
    priority: "Urgent",
    createdAt: "2025-08-15T09:20:00Z",
  },
];

const statusColors = {
  Open: "bg-green-100 text-green-700",
  "In Progress": "bg-yellow-100 text-yellow-700",
  Closed: "bg-gray-200 text-gray-700",
};

const priorityColors = {
  Normal: "bg-gray-100 text-gray-700",
  High: "bg-red-100 text-red-700",
  Urgent: "bg-red-600 text-white",
};

const TicketCard = ({ ticket, onView, onDelete, onClose }) => {
  return (
    <div className="border rounded-lg p-4 shadow hover:shadow-lg transition relative">
      <div className="flex justify-between items-start">
        <div>
          <h3 className="font-bold">{ticket.subject}</h3>
          <p className="text-sm text-gray-500">
            {ticket.userName} - {ticket.email}
          </p>
        </div>
        <div className="flex gap-2">
          <span
            className={`px-2 py-1 rounded-full text-xs font-medium ${
              statusColors[ticket.status]
            }`}>
            {ticket.status}
          </span>
          <span
            className={`px-2 py-1 rounded-full text-xs font-medium ${
              priorityColors[ticket.priority]
            }`}>
            {ticket.priority}
          </span>
        </div>
      </div>
      <p className="mt-2 line-clamp-2">{ticket.text}</p>
      <p className="text-xs text-gray-400 mt-1">
        {new Date(ticket.createdAt).toLocaleString("fa-IR")}
      </p>
      <div className="flex gap-2 mt-3">
        <button
          onClick={() => onView(ticket)}
          className="px-3 py-1 bg-blue-500 text-white rounded hover:bg-blue-600">
          مشاهده
        </button>
        {ticket.status !== "Closed" && (
          <button
            onClick={() => onClose(ticket.id)}
            className="px-3 py-1 bg-yellow-500 text-white rounded hover:bg-yellow-600">
            بستن
          </button>
        )}
        <button
          onClick={() => onDelete(ticket.id)}
          className="px-3 py-1 bg-red-500 text-white rounded hover:bg-red-600">
          حذف
        </button>
      </div>
    </div>
  );
};

const TicketDetailsModal = ({ ticket, onClose }) => {
  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-white p-6 rounded-xl shadow-lg w-full max-w-md">
        <h2 className="text-lg font-bold mb-4">جزئیات تیکت</h2>
        <p>
          <strong>نام کاربر:</strong> {ticket.userName}
        </p>
        <p>
          <strong>ایمیل:</strong> {ticket.email}
        </p>
        <p>
          <strong>موضوع:</strong> {ticket.subject}
        </p>
        <p>
          <strong>وضعیت:</strong>{" "}
          <span
            className={`px-2 py-1 rounded-full text-xs font-medium ${
              statusColors[ticket.status]
            }`}>
            {ticket.status}
          </span>
        </p>
        <p>
          <strong>اولویت:</strong>{" "}
          <span
            className={`px-2 py-1 rounded-full text-xs font-medium ${
              priorityColors[ticket.priority]
            }`}>
            {ticket.priority}
          </span>
        </p>
        <p className="mt-2">
          <strong>متن پیام:</strong> {ticket.text}
        </p>
        <p className="text-xs text-gray-400 mt-2">
          {new Date(ticket.createdAt).toLocaleString("fa-IR")}
        </p>
        <div className="flex justify-end mt-4">
          <button
            onClick={onClose}
            className="px-4 py-2 bg-gray-300 rounded hover:bg-gray-400">
            بستن
          </button>
        </div>
      </div>
    </div>
  );
};

const TicketForm = ({ onSave, onCancel }) => {
  const [formData, setFormData] = useState({
    userName: "",
    email: "",
    subject: "",
    text: "",
    status: "Open",
    priority: "Normal",
  });

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave(formData);
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-white p-6 rounded-xl shadow-lg w-full max-w-md">
        <h2 className="text-lg font-bold mb-4">ایجاد تیکت جدید</h2>
        <form className="flex flex-col gap-3" onSubmit={handleSubmit}>
          <input
            type="text"
            name="userName"
            placeholder="نام کاربر"
            value={formData.userName}
            onChange={handleChange}
            className="border px-3 py-2 rounded"
            required
          />
          <input
            type="email"
            name="email"
            placeholder="ایمیل کاربر"
            value={formData.email}
            onChange={handleChange}
            className="border px-3 py-2 rounded"
            required
          />
          <input
            type="text"
            name="subject"
            placeholder="موضوع"
            value={formData.subject}
            onChange={handleChange}
            className="border px-3 py-2 rounded"
            required
          />
          <textarea
            name="text"
            placeholder="متن پیام"
            value={formData.text}
            onChange={handleChange}
            className="border px-3 py-2 rounded resize-none"
            rows={4}
            required
          />
          <select
            name="status"
            value={formData.status}
            onChange={handleChange}
            className="border px-3 py-2 rounded">
            <option>Open</option>
            <option>In Progress</option>
            <option>Closed</option>
          </select>
          <select
            name="priority"
            value={formData.priority}
            onChange={handleChange}
            className="border px-3 py-2 rounded">
            <option>Normal</option>
            <option>High</option>
            <option>Urgent</option>
          </select>
          <div className="flex justify-end gap-2 mt-2">
            <button
              type="button"
              onClick={onCancel}
              className="px-4 py-2 bg-gray-300 rounded hover:bg-gray-400">
              انصراف
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600">
              ارسال
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default function TicketManagement() {
  const [tickets, setTickets] = useState(mockTickets);
  const [showForm, setShowForm] = useState(false);
  const [selectedTicket, setSelectedTicket] = useState(null);

  const handleDelete = (id) => {
    setTickets((prev) => prev.filter((t) => t.id !== id));
  };

  const handleClose = (id) => {
    setTickets((prev) =>
      prev.map((t) => (t.id === id ? { ...t, status: "Closed" } : t))
    );
  };

  const handleSave = (ticket) => {
    setTickets((prev) => [...prev, { ...ticket, id: Date.now() }]);
    setShowForm(false);
  };

  return (
    <div className="p-6 space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold">مدیریت پیام‌ها / تیکت‌ها</h1>
        <button
          onClick={() => setShowForm(true)}
          className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600">
          ایجاد تیکت جدید
        </button>
      </div>

      {tickets.length === 0 ? (
        <div className="p-6 text-center text-gray-500 border rounded-lg">
          هیچ تیکتی موجود نیست.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {tickets.map((ticket) => (
            <TicketCard
              key={ticket.id}
              ticket={ticket}
              onView={(t) => setSelectedTicket(t)}
              onDelete={handleDelete}
              onClose={handleClose}
            />
          ))}
        </div>
      )}

      {selectedTicket && (
        <TicketDetailsModal
          ticket={selectedTicket}
          onClose={() => setSelectedTicket(null)}
        />
      )}

      {showForm && (
        <TicketForm onSave={handleSave} onCancel={() => setShowForm(false)} />
      )}
    </div>
  );
}
