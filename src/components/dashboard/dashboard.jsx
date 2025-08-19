import { Routes, Route, Navigate } from "react-router-dom";
import HeaderDashboard from "./HeaderDashboard";
import UserProfile from "./UserProfile";
import DashboardHome from "./DashboardHome";
import ColorSite from "./mangementSite/colorSite";
import SliderManager from "./mangementSite/sliderManager";
import NewArticle from "./mangementSite/mangementContent/newArticle";
import NewProduct from "./mangementSite/mangementContent/newArticle";
import MenuContent from "./mangementSite/mangementContent/MenuContent";
import CategoryManager from "./mangementSite/mangementContent/categoryManger";
import MyOrders from "./mangementSite/mangementContent/my orders";
import MangementOrders from "./mangementSite/mangementContent/mangementOrders";
import UsersManagementPage from "./mangementSite/mangementContent/userManagement";
import ContentManagement from "./mangementSite/mangementContent/contentManagement";
import PaymentManagement from "./mangementSite/mangementContent/paymentManagement";
import MyAddresses from "./mangementSite/mangementContent/myAdderss";
import UserComments from "./mangementSite/mangementContent/userComments";
import TicketManagement from "./mangementSite/mangementContent/ticketManagement";

const Dashboard = () => {
  return (
    <>
      <HeaderDashboard />
      <div className="pt-16 min-h-screen bg-gray-50">
        <Routes>
          <Route path="/" element={<DashboardHome />} />
          <Route path="profile" element={<UserProfile />} />
          <Route path="colorSite" element={<ColorSite />} />
          <Route path="sliderManager" element={<SliderManager />} />
          <Route path="newArticle" element={<NewArticle />} />
          <Route path="newProduct" element={<NewProduct />} />
          <Route path="MenuContent" element={<MenuContent />} />
          <Route path="categoryManger" element={<CategoryManager />} />
          <Route path="MyOrders" element={<MyOrders />} />
          <Route path="MangementOrders" element={<MangementOrders />} />
          <Route path="UsersManagementPage" element={<UsersManagementPage />} />
          <Route path="MenuContent" element={<MenuContent />} />
          <Route path="PaymentManagement" element={<PaymentManagement />} />
          <Route path="MyAddresses" element={<MyAddresses />} />
          <Route path="UserComments" element={<UserComments />} />
          <Route path="TicketManagement" element={<TicketManagement />} />

          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </div>
    </>
  );
};

export default Dashboard;
