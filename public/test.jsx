import React, { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";

const FormInput = ({
  id,
  label,
  value,
  onChange,
  type = "text",
  disabled = false,
  placeholder = "",
}) => (
  <div>
    <label
      htmlFor={id}
      className="block text-sm font-medium text-gray-700 mb-1">
      {label}
    </label>
    <input
      type={type}
      id={id}
      name={id}
      value={value}
      onChange={onChange}
      disabled={disabled}
      placeholder={placeholder}
      className={`w-full p-2 border rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500 ${
        disabled ? "bg-gray-100 cursor-not-allowed" : "border-gray-300"
      }`}
    />
  </div>
);

const Dashboard = () => {
  const { user } = useAuth();

  const [formData, setFormData] = useState({
    username: "",
    firstName: "",
    lastName: "",
    degree: "",
    email: "",
    emergencyPhone: "",
    country: "ایران",
    region: "",
    address: "",
    province: "قزوین",
    city: "قزوین",
    description: "",
    nemat: "",
  });

  const [profileImage, setProfileImage] = useState(null);
  const [imagePreview, setImagePreview] = useState("");

  useEffect(() => {
    if (user) {
      setFormData({
        username: user.username || "p_09197985390.2001",
        firstName: user.firstName || "",
        lastName: user.lastName || "",
        degree: user.degree || "",
        email: user.email || "athari.dargi.3@gmail.com",
        emergencyPhone: user.phone || "09197985390",
        country: user.country || "ایران",
        region: user.region || "",
        address: user.address || "",
        province: user.province || "قزوین",
        city: user.city || "قزوین",
        description: user.comment || "",
        nemat: user.nemat || "",
      });
    }
  }, [user]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prevState) => ({
      ...prevState,
      [name]: value,
    }));
  };

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      setProfileImage(file);
      setImagePreview(URL.createObjectURL(file));
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    console.log("Updated Data:", formData);
    console.log("Profile Image:", profileImage);
    alert("اطلاعات با موفقیت به‌روزرسانی شد!");
  };

  return (
      <div className="w-full" dir="rtl">
        <div className="max-w-5xl mx-auto bg-white rounded-xl shadow-md border border-gray-200">
          <header className="p-6 border-b border-gray-200">
            <h1 className="text-xl md:text-2xl font-bold text-gray-800">
              ویرایش کاربر
            </h1>
          </header>

          <form onSubmit={handleSubmit} className="p-6">
            <div className="space-y-6">
              <div className="flex items-center space-x-4 space-x-reverse">
                {imagePreview ? (
                  <img
                    src={imagePreview}
                    alt="Preview"
                    className="w-20 h-20 rounded-full object-cover"
                  />
                ) : (
                  <div className="w-20 h-20 rounded-full bg-gray-200 flex items-center justify-center text-gray-500">
                    تصویر
                  </div>
                )}
                <div>
                  <label
                    htmlFor="file-upload"
                    className="cursor-pointer bg-white py-2 px-3 border border-gray-300 rounded-md shadow-sm text-sm leading-4 font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500">
                    <span>انتخاب تصویر</span>
                    <input
                      id="file-upload"
                      name="file-upload"
                      type="file"
                      className="sr-only"
                      onChange={handleFileChange}
                      accept="image/*"
                    />
                  </label>
                  <p className="mt-1 text-xs text-gray-500">
                    PNG, JPG, GIF up to 10MB
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-5">
                <FormInput
                  id="username"
                  label="نام کاربری"
                  value={formData.username}
                  onChange={handleInputChange}
                  disabled
                />
                <FormInput
                  id="firstName"
                  label="نام"
                  value={formData.firstName}
                  onChange={handleInputChange}
                />
                <FormInput
                  id="lastName"
                  label="نام خانوادگی"
                  value={formData.lastName}
                  onChange={handleInputChange}
                />
                <FormInput
                  id="degree"
                  label="درجه"
                  value={formData.degree}
                  onChange={handleInputChange}
                />
                <FormInput
                  id="email"
                  label="ایمیل"
                  type="email"
                  value={formData.email}
                  onChange={handleInputChange}
                />
                <FormInput
                  id="emergencyPhone"
                  label="تلفن اضطراری"
                  value={formData.emergencyPhone}
                  onChange={handleInputChange}
                />
                <FormInput
                  id="country"
                  label="کشور"
                  value={formData.country}
                  onChange={handleInputChange}
                />
                <FormInput
                  id="region"
                  label="منطقه"
                  value={formData.region}
                  onChange={handleInputChange}
                />

                <div>
                  <label
                    htmlFor="province"
                    className="block text-sm font-medium text-gray-700 mb-1">
                    استان
                  </label>
                  <select
                    id="province"
                    name="province"
                    value={formData.province}
                    onChange={handleInputChange}
                    className="w-full p-2 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500">
                    <option>قزوین</option>
                    <option>تهران</option>
                    <option>البرز</option>
                    <option>گیلان</option>
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="city"
                    className="block text-sm font-medium text-gray-700 mb-1">
                    شهر
                  </label>
                  <select
                    id="city"
                    name="city"
                    value={formData.city}
                    onChange={handleInputChange}
                    className="w-full p-2 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500">
                    <option>قزوین</option>
                    <option>تاکستان</option>
                    <option>آبیک</option>
                  </select>
                </div>

                <div className="md:col-span-2">
                  <FormInput
                    id="address"
                    label="آدرس"
                    value={formData.address}
                    onChange={handleInputChange}
                  />
                </div>

                <div className="md:col-span-2">
                  <label
                    htmlFor="description"
                    className="block text-sm font-medium text-gray-700 mb-1">
                    توضیحات
                  </label>
                  <textarea
                    id="description"
                    name="description"
                    rows="3"
                    value={formData.description}
                    onChange={handleInputChange}
                    className="w-full p-2 border border-gray-300 rounded-md shadow-sm focus:ring-blue-500 focus:border-blue-500"></textarea>
                </div>

                <FormInput
                  id="nemat"
                  label="نعمت"
                  value={formData.nemat}
                  onChange={handleInputChange}
                />
              </div>
            </div>

            <div className="pt-6 mt-6 border-t border-gray-200 flex justify-end">
              <button
                type="submit"
                className="px-6 py-2 bg-green-600 text-white font-semibold rounded-lg hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 transition-colors">
                به روزرسانی
              </button>
            </div>
          </form>
        </div>
      </div>
  );
};

export default Dashboard;
