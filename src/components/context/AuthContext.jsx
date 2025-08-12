import { createContext, useContext, useState, useEffect } from "react";

const AuthContext = createContext({
  user: null,
  isAuthenticated: false,
  token: null,
  login: () => {},
  logout: () => {},
  updateUser: () => {},
});

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [loading, setLoading] = useState(true);

  const isAuthenticated = !!user && !!token;

  // استخراج اطلاعات از توکن JWT
  const parseJwt = (token) => {
    try {
      const base64Url = token.split(".")[1];
      const base64 = base64Url.replace(/-/g, "+").replace(/_/g, "/");
      const jsonPayload = decodeURIComponent(
        atob(base64)
          .split("")
          .map((c) => "%" + ("00" + c.charCodeAt(0).toString(16)).slice(-2))
          .join("")
      );
      return JSON.parse(jsonPayload);
    } catch (e) {
      console.error("Error parsing JWT token:", e);
      return null;
    }
  };

  // بررسی اعتبار توکن JWT
  const isTokenValid = (token) => {
    if (!token) return false;
    try {
      const payload = parseJwt(token);
      if (!payload) return false;
      // بررسی تاریخ انقضا (exp به ثانیه است)
      if (payload.exp) {
        const currentTime = Math.floor(Date.now() / 1000);
        return payload.exp > currentTime;
      }
      return false;
    } catch (e) {
      return false;
    }
  };

  useEffect(() => {
    const checkAuth = () => {
      const storedToken = localStorage.getItem("authToken");
      const storedUser = localStorage.getItem("userData");

      console.log("توکن در localStorage:", storedToken);
      console.log("کاربر در localStorage:", storedUser);

      if (storedToken && storedUser) {
        if (isTokenValid(storedToken)) {
          setToken(storedToken);
          setUser(JSON.parse(storedUser));
          console.log("توکن معتبر است و در context تنظیم شد");
        } else {
          // توکن منقضی شده - پاک کردن اطلاعات
          console.log("توکن منقضی شده است");
          localStorage.removeItem("authToken");
          localStorage.removeItem("userData");
        }
      } else {
        console.log("توکن یا کاربر در localStorage یافت نشد");
      }
      setLoading(false);
    };

    checkAuth();
  }, []);

  const login = (userData, authToken) => {
    console.log("توکن دریافتی در login:", authToken);
    if (!authToken) {
      console.error("توکن معتبر دریافت نشد");
      return;
    }

    try {
      // بررسی اعتبار توکن قبل از ذخیره
      if (!isTokenValid(authToken)) {
        console.error("توکن دریافت شده معتبر نیست");
        return;
      }

      localStorage.setItem("authToken", authToken);
      localStorage.setItem("userData", JSON.stringify(userData));
      setToken(authToken);
      setUser(userData);
      console.log("توکن با موفقیت ذخیره شد");
    } catch (error) {
      console.error("خطا در ذخیره اطلاعات احراز هویت:", error);
    }
  };

  const logout = () => {
    localStorage.removeItem("authToken");
    localStorage.removeItem("userData");
    setToken(null);
    setUser(null);
    console.log("کاربر خارج شد");
  };

  const updateUser = (newUserData) => {
    try {
      const updatedUser = { ...user, ...newUserData };
      setUser(updatedUser);
      localStorage.setItem("userData", JSON.stringify(updatedUser));
      console.log("اطلاعات کاربر به‌روزرسانی شد");
    } catch (error) {
      console.error("خطا در به‌روزرسانی اطلاعات کاربر:", error);
    }
  };

  const value = { user, isAuthenticated, token, login, logout, updateUser };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        در حال بارگذاری...
      </div>
    );
  }

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => useContext(AuthContext);
