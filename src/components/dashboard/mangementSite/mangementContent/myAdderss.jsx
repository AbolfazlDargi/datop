import React, { useState } from "react";

const mockAddresses = [
  {
    id: 1,
    name: "Abolfazl Dargi",
    phone: "09121234567",
    province: "Tehran",
    city: "Tehran",
    street: "Enghelab St, No. 45",
    postalCode: "1234567890",
    label: "خانه",
    isDefault: true,
  },
  {
    id: 2,
    name: "Sara Mohammadi",
    phone: "09129876543",
    province: "Tehran",
    city: "Tehran",
    street: "Valiasr St, No. 12",
    postalCode: "9876543210",
    label: "محل کار",
    isDefault: false,
  },
];

const AddressCard = ({ address, onEdit, onDelete, onSetDefault }) => {
  return (
    <div
      className={`border rounded-lg p-4 shadow hover:shadow-lg transition relative ${
        address.isDefault ? "border-blue-500" : "border-gray-200"
      }`}>
      {address.isDefault && (
        <span className="absolute top-2 right-2 bg-blue-500 text-white px-2 py-1 text-xs rounded-full">
          پیش‌فرض
        </span>
      )}
      <h3 className="font-bold text-lg">{address.name}</h3>
      <p>📞 {address.phone}</p>
      <p>
        📍 {address.province}, {address.city}, {address.street}
      </p>
      <p>🏷️ {address.label}</p>
      <p>📮 {address.postalCode}</p>
      <div className="flex gap-2 mt-3">
        <button
          onClick={() => onEdit(address)}
          className="px-3 py-1 bg-green-500 text-white rounded hover:bg-green-600">
          ویرایش
        </button>
        <button
          onClick={() => onDelete(address.id)}
          className="px-3 py-1 bg-red-500 text-white rounded hover:bg-red-600">
          حذف
        </button>
        {!address.isDefault && (
          <button
            onClick={() => onSetDefault(address.id)}
            className="px-3 py-1 bg-blue-500 text-white rounded hover:bg-blue-600">
            پیش‌فرض کن
          </button>
        )}
      </div>
    </div>
  );
};

const AddressForm = ({ address, onSave, onCancel }) => {
  const [formData, setFormData] = useState(
    address || {
      name: "",
      phone: "",
      province: "",
      city: "",
      street: "",
      postalCode: "",
      label: "خانه",
    }
  );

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
        <h2 className="text-xl font-bold mb-4">
          {address ? "ویرایش آدرس" : "افزودن آدرس"}
        </h2>
        <form className="flex flex-col gap-3" onSubmit={handleSubmit}>
          <input
            type="text"
            name="name"
            placeholder="نام گیرنده"
            value={formData.name}
            onChange={handleChange}
            className="border px-3 py-2 rounded"
            required
          />
          <input
            type="text"
            name="phone"
            placeholder="شماره تماس"
            value={formData.phone}
            onChange={handleChange}
            className="border px-3 py-2 rounded"
            required
          />
          <input
            type="text"
            name="province"
            placeholder="استان"
            value={formData.province}
            onChange={handleChange}
            className="border px-3 py-2 rounded"
            required
          />
          <input
            type="text"
            name="city"
            placeholder="شهر"
            value={formData.city}
            onChange={handleChange}
            className="border px-3 py-2 rounded"
            required
          />
          <input
            type="text"
            name="street"
            placeholder="خیابان/محله"
            value={formData.street}
            onChange={handleChange}
            className="border px-3 py-2 rounded"
            required
          />
          <input
            type="text"
            name="postalCode"
            placeholder="کد پستی"
            value={formData.postalCode}
            onChange={handleChange}
            className="border px-3 py-2 rounded"
            required
          />
          <select
            name="label"
            value={formData.label}
            onChange={handleChange}
            className="border px-3 py-2 rounded">
            <option>خانه</option>
            <option>محل کار</option>
            <option>سایر</option>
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

export default function MyAddresses() {
  const [addresses, setAddresses] = useState(mockAddresses);
  const [showForm, setShowForm] = useState(false);
  const [editingAddress, setEditingAddress] = useState(null);

  const handleDelete = (id) => {
    setAddresses((prev) => prev.filter((a) => a.id !== id));
  };

  const handleEdit = (address) => {
    setEditingAddress(address);
    setShowForm(true);
  };

  const handleSave = (address) => {
    if (editingAddress) {
      setAddresses((prev) =>
        prev.map((a) =>
          a.id === editingAddress.id ? { ...address, id: a.id } : a
        )
      );
    } else {
      setAddresses((prev) => [...prev, { ...address, id: Date.now() }]);
    }
    setShowForm(false);
    setEditingAddress(null);
  };

  const handleSetDefault = (id) => {
    setAddresses((prev) => prev.map((a) => ({ ...a, isDefault: a.id === id })));
  };

  return (
    <div className="p-6 space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold">آدرس‌های من</h1>
        <button
          onClick={() => setShowForm(true)}
          className="px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600">
          افزودن آدرس جدید
        </button>
      </div>

      {addresses.length === 0 ? (
        <div className="p-6 text-center text-gray-500 border rounded-lg">
          هنوز آدرسی اضافه نکرده‌اید.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {addresses.map((address) => (
            <AddressCard
              key={address.id}
              address={address}
              onEdit={handleEdit}
              onDelete={handleDelete}
              onSetDefault={handleSetDefault}
            />
          ))}
        </div>
      )}

      {showForm && (
        <AddressForm
          address={editingAddress}
          onSave={handleSave}
          onCancel={() => {
            setShowForm(false);
            setEditingAddress(null);
          }}
        />
      )}
    </div>
  );
}
