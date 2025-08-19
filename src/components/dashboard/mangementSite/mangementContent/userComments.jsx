import React, { useState } from "react";

const mockComments = [
  {
    id: 1,
    userName: "Abolfazl Dargi",
    email: "abolfazl@example.com",
    text: "این یک نظر نمونه است که می‌تواند طولانی باشد و نیاز به باز کردن داشته باشد.",
    status: "Pending",
    createdAt: "2025-08-17T14:00:00Z",
  },
  {
    id: 2,
    userName: "Sara Mohammadi",
    email: "sara@example.com",
    text: "نظر کوتاه.",
    status: "Approved",
    createdAt: "2025-08-16T10:30:00Z",
  },
  {
    id: 3,
    userName: "Ali Rezaei",
    email: "ali@example.com",
    text: "این نظر رد شده است.",
    status: "Rejected",
    createdAt: "2025-08-15T09:20:00Z",
  },
];

const statusColors = {
  Approved: "bg-green-100 text-green-700",
  Pending: "bg-yellow-100 text-yellow-700",
  Rejected: "bg-red-100 text-red-700",
};

const CommentCard = ({ comment, onView, onDelete, onApprove, onReject }) => {
  return (
    <div className="border rounded-lg p-4 shadow hover:shadow-lg transition relative">
      <div className="flex justify-between items-start">
        <div>
          <h3 className="font-bold">{comment.userName}</h3>
          <p className="text-sm text-gray-500">{comment.email}</p>
        </div>
        <span
          className={`px-2 py-1 rounded-full text-xs font-medium ${
            statusColors[comment.status]
          }`}>
          {comment.status}
        </span>
      </div>
      <p className="mt-2 line-clamp-2">{comment.text}</p>
      <p className="text-xs text-gray-400 mt-1">
        {new Date(comment.createdAt).toLocaleString("fa-IR")}
      </p>
      <div className="flex gap-2 mt-3">
        <button
          onClick={() => onView(comment)}
          className="px-3 py-1 bg-blue-500 text-white rounded hover:bg-blue-600">
          مشاهده
        </button>
        {comment.status === "Pending" && (
          <>
            <button
              onClick={() => onApprove(comment.id)}
              className="px-3 py-1 bg-green-500 text-white rounded hover:bg-green-600">
              تأیید
            </button>
            <button
              onClick={() => onReject(comment.id)}
              className="px-3 py-1 bg-yellow-500 text-white rounded hover:bg-yellow-600">
              رد
            </button>
          </>
        )}
        <button
          onClick={() => onDelete(comment.id)}
          className="px-3 py-1 bg-red-500 text-white rounded hover:bg-red-600">
          حذف
        </button>
      </div>
    </div>
  );
};

const CommentDetailsModal = ({ comment, onClose }) => {
  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
      <div className="bg-white p-6 rounded-xl shadow-lg w-full max-w-md">
        <h2 className="text-lg font-bold mb-4">جزئیات نظر</h2>
        <p>
          <strong>نام کاربر:</strong> {comment.userName}
        </p>
        <p>
          <strong>ایمیل:</strong> {comment.email}
        </p>
        <p>
          <strong>وضعیت:</strong>{" "}
          <span
            className={`px-2 py-1 rounded-full text-xs font-medium ${
              statusColors[comment.status]
            }`}>
            {comment.status}
          </span>
        </p>
        <p className="mt-2">
          <strong>متن نظر:</strong> {comment.text}
        </p>
        <p className="text-xs text-gray-400 mt-2">
          {new Date(comment.createdAt).toLocaleString("fa-IR")}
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

const CommentForm = ({ onSave, onCancel }) => {
  const [formData, setFormData] = useState({
    userName: "",
    email: "",
    text: "",
    status: "Pending",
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
        <h2 className="text-lg font-bold mb-4">افزودن نظر جدید</h2>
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
          <textarea
            name="text"
            placeholder="متن نظر"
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
            <option>Pending</option>
            <option>Approved</option>
            <option>Rejected</option>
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
              ذخیره
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default function UserComments() {
  const [comments, setComments] = useState(mockComments);
  const [showForm, setShowForm] = useState(false);
  const [selectedComment, setSelectedComment] = useState(null);

  const handleDelete = (id) => {
    setComments((prev) => prev.filter((c) => c.id !== id));
  };

  const handleApprove = (id) => {
    setComments((prev) =>
      prev.map((c) => (c.id === id ? { ...c, status: "Approved" } : c))
    );
  };

  const handleReject = (id) => {
    setComments((prev) =>
      prev.map((c) => (c.id === id ? { ...c, status: "Rejected" } : c))
    );
  };

  const handleSave = (comment) => {
    setComments((prev) => [...prev, { ...comment, id: Date.now() }]);
    setShowForm(false);
  };

  return (
    <div className="p-6 space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold">نظرات کاربران</h1>
        <button
          onClick={() => setShowForm(true)}
          className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600">
          افزودن نظر جدید
        </button>
      </div>

      {comments.length === 0 ? (
        <div className="p-6 text-center text-gray-500 border rounded-lg">
          هنوز نظری ثبت نشده است.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {comments.map((comment) => (
            <CommentCard
              key={comment.id}
              comment={comment}
              onView={(c) => setSelectedComment(c)}
              onDelete={handleDelete}
              onApprove={handleApprove}
              onReject={handleReject}
            />
          ))}
        </div>
      )}

      {selectedComment && (
        <CommentDetailsModal
          comment={selectedComment}
          onClose={() => setSelectedComment(null)}
        />
      )}

      {showForm && (
        <CommentForm onSave={handleSave} onCancel={() => setShowForm(false)} />
      )}
    </div>
  );
}
