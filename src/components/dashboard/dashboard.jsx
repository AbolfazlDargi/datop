// src/components/dashboard/Dashboard.js (اصلاح شده)
import { Routes, Route, Navigate } from "react-router-dom";
import HeaderDashboard from "./HeaderDashboard";
import UserProfile from "./UserProfile";
import DashboardHome from "./DashboardHome";
import ColorSite from "./mangementSite/colorSite";
import SliderManager from "./mangementSite/sliderManager";
import NewArticle from "./mangementSite/mangementContent/newArticle"
import NewProduct from "./mangementSite/mangementContent/newArticle"
import MenuContent from "./mangementSite/mangementContent/MenuContent"

const Dashboard = () => {
  return (
    <>
      <HeaderDashboard />
      <div className="pt-16 min-h-screen bg-gray-50">
        <Routes>
          {/* مسیر اصلی داشبورد */}
          <Route path="/" element={<DashboardHome />} />
          <Route path="profile" element={<UserProfile />} />
          <Route path="colorSite" element={<ColorSite />} />
          <Route path="sliderManager" element={<SliderManager />} />
          <Route path="newArticle" element={<NewArticle />} />
          <Route path="newProduct" element={<NewProduct />} />
          <Route path="MenuContent" element={<MenuContent />} />

          {/* مسیر پیش‌فرض برای هر مسیر دیگری */}
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </div>
    </>
  );
};

export default Dashboard;
