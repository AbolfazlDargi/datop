import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  FaUser,
  FaBoxOpen,
  FaMapMarkedAlt,
  FaUsersCog,
  FaFileAlt,
  FaShoppingCart,
  FaCreditCard,
  FaPalette,
  FaPager,
  FaComments,
  FaEnvelope,
  FaCogs,
} from "react-icons/fa";

const InnerDashboard = () => {
  const [activeItem, setActiveItem] = useState("user-profile");
  const [profileImage, setProfileImage] = useState(null);
  const navigate = useNavigate();

  const menuItems = [
    {
      id: "user-profile",
      name: "پروفایل کاربر",
      icon: <FaUser />,
      path: "/dashboard/profile",
    },
    {
      id: "my-orders",
      name: "سفارشات من",
      icon: <FaShoppingCart />,
      path: "/dashboard/Myorders",
    },
    {
      id: "my-addresses",
      name: "آدرس های من",
      icon: <FaMapMarkedAlt />,
      path: "/dashboard/MyAddresses",
    },
    {
      id: "user-management",
      name: "مدیریت کاربران",
      icon: <FaUsersCog />,
      path: "/dashboard/UsersManagementPage",
    },
    {
      id: "content-management",
      name: "مدیریت محتوا",
      icon: <FaFileAlt />,
      path: "/dashboard/MenuContent",
    },
    {
      id: "order-management",
      name: "مدیریت سفارشات",
      icon: <FaBoxOpen />,
      path: "/dashboard/MangementOrders",
    },
    {
      id: "payment-management",
      name: "مدیریت پرداخت ها",
      icon: <FaCreditCard />,
      path: "/dashboard/PaymentManagement",
    },
    {
      id: "theme-management",
      name: "مدیریت رنگ ها و ظاهر",
      icon: <FaPalette />,
      path: "/dashboard/colorSite",
    },
    {
      id: "page-management",
      name: "مدیریت صفحات سایت",
      icon: <FaPager />,
      path: "/dashboard/sliderManager",
    },
    {
      id: "comment-management",
      name: "مدیریت نظرات کاربران",
      icon: <FaComments />,
      path: "/dashboard/UserComments",
    },
    {
      id: "ticket-management",
      name: "مدیریت پیام ها/ تیکت ها",
      icon: <FaEnvelope />,
      path: "/dashboard/TicketManagement",
    },
    { id: "general-settings", name: "تنظیمات عمومی سایت", icon: <FaCogs /> },
  ];

  const handleFileChange = (event) => {
    if (event.target.files && event.target.files[0]) {
      setProfileImage(URL.createObjectURL(event.target.files[0]));
    }
  };

  const handleMenuItemClick = (item) => {
    setActiveItem(item.id);

    if (item.path) {
      navigate(item.path);
    }
  };

  return (
    <div className="w-72 h-screen bg-gradient-to-b from-gray-50 to-gray-100 flex flex-col font-sans shadow-xl">
      <div className="flex flex-col items-center justify-center p-8 text-center bg-gradient-to-r from-blue-500 to-indigo-600 text-white rounded-b-3xl shadow-lg">
        <div className="relative mb-4">
          <div className="w-28 h-28 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center overflow-hidden border-4 border-white/30 shadow-lg">
            {profileImage ? (
              <img
                src={profileImage}
                alt="Profile"
                className="w-full h-full object-cover"
              />
            ) : (
              <span className="text-white/80 text-sm">تصویر</span>
            )}
          </div>
          <div className="absolute bottom-0 right-0 bg-white rounded-full p-1.5 shadow-md">
            <label
              htmlFor="file-upload"
              className="cursor-pointer text-blue-600 hover:text-blue-800 transition-colors">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-5 w-5"
                viewBox="0 0 20 20"
                fill="currentColor">
                <path
                  fillRule="evenodd"
                  d="M4 5a2 2 0 00-2 2v8a2 2 0 002 2h12a2 2 0 002-2V7a2 2 0 00-2-2h-1.586a1 1 0 01-.707-.293l-1.121-1.121A2 2 0 0011.172 3H8.828a2 2 0 00-1.414.586L6.293 4.707A1 1 0 015.586 5H4zm6 9a3 3 0 100-6 3 3 0 000 6z"
                  clipRule="evenodd"
                />
              </svg>
              <input
                id="file-upload"
                name="file-upload"
                type="file"
                className="sr-only"
                onChange={handleFileChange}
                accept="image/*"
              />
            </label>
          </div>
        </div>
        <h2 className="text-xl font-bold mt-2">حساب کاربری</h2>
        <p className="text-blue-100 text-sm mt-1">مدیریت حساب خود</p>
      </div>

      <nav className="flex-1 p-6 overflow-y-auto">
        <ul className="space-y-2">
          {menuItems.map((item) => (
            <li
              key={item.id}
              onClick={() => handleMenuItemClick(item)}
              className={`
                flex items-center p-4 rounded-xl cursor-pointer transition-all duration-300 flex-row-reverse
                ${
                  activeItem === item.id
                    ? "bg-gradient-to-r from-blue-50 to-indigo-50 text-blue-700 border-r-4 border-blue-500 shadow-sm font-medium"
                    : "text-gray-600 hover:bg-gray-100 hover:text-gray-900 hover:shadow-sm"
                }`}>
              <span
                className={`text-xl  ${
                  activeItem === item.id ? "text-blue-600" : "text-gray-400"
                }`}>
                {item.icon}
              </span>
              <span className="mr-4">{item.name}</span>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  );
};

export default InnerDashboard;
