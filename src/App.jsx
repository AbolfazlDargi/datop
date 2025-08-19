// src/App.js
import React from "react";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
  useLocation,
} from "react-router-dom";
import { AuthProvider, useAuth } from "./components/context/AuthContext";
import { ThemeProvider } from "./components/context/ThemeContext"; // اضافه شده
import "./App.css";
import Footer from "./components/Index/footer";
import Headers from "./components/Index/Header";
import Slider from "./components/Index/slider";
import Search from "./components/Index/search";
import Login from "./components/login/login";
import Dashboard from "./components/dashboard/dashboard";
import DynamicTitle from "./DynamicTitle";
import ArticleList from "./components/Index/articleIndex";
import ItemList from "./components/Index/itemList";
import ProductIndex from "./components/Index/productndex";
import OfferIndex from "./components/Index/offerIndex";
import ViewProduct from "./components/Index/viewProduct";
import SiteColor from "./components/dashboard/mangementSite/colorSite";
import ArticleDetail from "./components/Index/articleDetail";
import ProductDetail from "./components/Index/productDetail";
import "./input.css";

const ProtectedRoute = ({ children }) => {
  const { isAuthenticated } = useAuth();
  const location = useLocation();
  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }
  return children;
};

const PublicRoute = ({ children }) => {
  const { isAuthenticated } = useAuth();
  if (isAuthenticated) {
    return <Navigate to="/dashboard" replace />;
  }
  return children;
};

function App() {
  return (
    <AuthProvider>
      <ThemeProvider>
        {" "}
        {/* اضافه شده */}
        <Router>
          <DynamicTitle />
          <AppContent />
        </Router>
      </ThemeProvider>{" "}
      {/* اضافه شده */}
    </AuthProvider>
  );
}

function AppContent() {
  const location = useLocation();
  const isDashboard = location.pathname.startsWith("/dashboard");
  const isLoginPage = location.pathname === "/login";
  return (
    <div className="App w-full">
      {!isDashboard && !isLoginPage && (
        <>
          <div className="flex justify-center px-2 sm:px-4 md:px-6 py-2 sm:py-4">
            <div className="w-full max-w-md sm:max-w-lg md:max-w-2xl">
              <Search />
            </div>
          </div>
          <div className="w-full">
            <Headers />
          </div>
        </>
      )}
      <Routes>
        <Route
          path="/"
          element={
            <>
              <Slider />
              <ItemList />
              <ArticleList />
              <ProductIndex />
              <ViewProduct />
              <OfferIndex />
            </>
          }
        />
        <Route path="/article/:id" element={<ArticleDetail />} />
        <Route path="/product/:id" element={<ProductDetail />} />
        <Route
          path="/dashboard/*"
          element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/login"
          element={
            <PublicRoute>
              <div className="w-full h-screen flex items-center justify-center">
                <div className="w-full max-w-full p-4">
                  <Login />
                </div>
              </div>
            </PublicRoute>
          }
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      {!isDashboard && !isLoginPage && <Footer />}
    </div>
  );
}

export default App;
