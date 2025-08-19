import React, { useState, useEffect } from "react";
import twitter from "../../svg/x.svg";
import instagram from "../../svg/instagram.svg";
import telegram from "../../svg/telegram.svg";
import facebook from "../../svg/faceBook.svg";
import { useAuth } from "../context/AuthContext";
import api from "../../api/axiosInstance";

const parseApiData = (str) => {
  if (!str || str === "None" || str === "[]") return null;
  try {
    const fixedStr = str.replace(/'/g, '"').replace(/^"|"$/g, "");
    return JSON.parse(fixedStr);
  } catch (err) {
    console.error("Parsing error:", str);
    return null;
  }
};

const Footer = () => {
  const { isAuthenticated, user } = useAuth();
  const [data, setData] = useState({
    social: {},
    address: "",
    footerLinks: [],
    colors: {},
  });

  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await api.post("/");
        console.log('====================================');
        console.log(response);
        console.log('====================================');

        const newData = {
          social: parseApiData(response.data.social) || {
            instagram: "https://www.instagram.com/",
            telegram: "https://t.me/",
            twitter: "https://twitter.com/",
            facebook: "https://facebook.com/",
          },
          address: response.data.address || "آدرس مشخص نشده",
          Email: response.data.Email,
          phone: response.data.phone,
          footerLinks: parseApiData(response.data.footer) || [
            "صفحه اصلی",
            "فروشگاه",
            "مطالب",
            "تماس باما",
          ],
          about: response.data.about,
          colors: parseApiData(response.data.site_colors) || {},
        };

        setData(newData);
      } catch (err) {
        console.error("API Error:", err);
      }
    };

    fetchData();
  }, []);

  const footerStyle = {
    backgroundColor: data.colors.Backgrounds || "#f8f9fa",
    color: data.colors.TextPrimary || "#212121",
  };

  const linkStyle = {
    color: data.colors.Links || "#1E88E5",
  };

  return (
    <footer className="py-8 mt-12" style={footerStyle}>
      <div className="container mx-auto px-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-8">
          <div>
            <h3
              className="text-xl font-bold mb-4 border-b pb-2"
              style={{ borderColor: data.colors.Borders || "#e0e0e0" }}>
              لینک‌های سریع
            </h3>
            <ul className="space-y-2 flex flex-col items-end">
              {data.footerLinks.map((link, index) => (
                <li key={index}>
                  <a
                    href={`#${link.replace(/\s+/g, "-")}`}
                    className="hover:opacity-80 transition-colors"
                    style={linkStyle}
                    onMouseEnter={(e) =>
                      (e.target.style.color = data.colors.Hover || "#1565C0")
                    }
                    onMouseLeave={(e) =>
                      (e.target.style.color = data.colors.Links || "#1E88E5")
                    }>
                    {link}
                  </a>
                </li>
              ))}
              {isAuthenticated && (
                <li>
                  <a
                    href="/dashboard"
                    className="hover:opacity-80 transition-colors"
                    style={linkStyle}
                    onMouseEnter={(e) =>
                      (e.target.style.color = data.colors.Hover || "#1565C0")
                    }
                    onMouseLeave={(e) =>
                      (e.target.style.color = data.colors.Links || "#1E88E5")
                    }>
                    پنل کاربری
                  </a>
                </li>
              )}
            </ul>
          </div>

          <div>
            <h3
              className="text-xl font-bold mb-4 border-b pb-2"
              style={{ borderColor: data.colors.Borders || "#e0e0e0" }}>
              شبکه‌های اجتماعی
            </h3>
            <div className="flex gap-12">
              <div className="flex flex-wrap gap-6">
                {data.social.instagram && (
                  <a
                    href={data.social.instagram}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-3 rounded-full w-20 h-12 flex items-center justify-center hover:opacity-80">
                    <img src={instagram} alt="اینستاگرام" />
                  </a>
                )}
              </div>
              <div className="flex flex-row gap-8">
                {data.social.telegram && (
                  <a
                    href={data.social.telegram}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-3 rounded-full w-20 h-12 flex items-center justify-center hover:opacity-80">
                    <img src={telegram} alt="تلگرام" />
                  </a>
                )}
              </div>
              <div>
                {data.social.twitter && (
                  <a
                    href={data.social.twitter}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-3 rounded-full w-[5rem] h-12 flex items-center justify-center hover:opacity-80">
                    <img src={twitter} alt="توییتر" />
                  </a>
                )}
              </div>
              <div>
                {data.social.facebook && (
                  <a
                    className="p-3 rounded-full w-20 h-12 flex items-center justify-center hover:opacity-80"
                    href={data.social.facebook}
                    target="_blank"
                    rel="noopener noreferrer">
                    <img src={facebook} alt="فیسبوک" />
                  </a>
                )}
              </div>
            </div>
          </div>

          <div>
            <h3
              className="text-xl font-bold mb-4 border-b pb-2"
              style={{ borderColor: data.colors.Borders || "#e0e0e0" }}>
              تماس با ما
            </h3>
            <div className="space-y-4 text flex flex-col items-end">
              <p>{data.address}</p>
              <p>{data.Email}</p>
              <p>{data.phone}</p>
              {isAuthenticated && user && (
                <p className="text-sm text-gray-600">کاربر: {user.phone}</p>
              )}
            </div>
          </div>
        </div>

        <div
          className="border-t pt-6 text-center text-sm"
          style={{ borderColor: data.colors.Borders || "#e0e0e0" }}>
          <p>© {new Date().getFullYear()} تمام حقوق محفوظ است</p>
          <p>{data.about}</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
