import React, { useState, useEffect } from "react";
import axios from "axios";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useTheme } from "../context/ThemeContext";

const parseApiData = (str) => {
  if (!str || str === "None" || str === "[]") return null;
  try {
    const fixedStr = str.replace(/'/g, '"').replace(/^"|"$/g, "");
    return JSON.parse(fixedStr);
  } catch (err) {
    console.error("Error parsing API data:", str, err);
    return null;
  }
};

const HeaderWithLogo = () => {
  const navigate = useNavigate();
  const { isAuthenticated, logout } = useAuth();
  const { colors } = useTheme();
  const [data, setData] = useState({
    name: "دیتاپ",
    headings: [],
    colors: {
      // Backgrounds: "#FFFFFF",
      // Links: "#1E88E5",
      // Hover: "#1565C0",
      // Headings: "#FFFFFF",
      // PrimaryButton: "#1976D2",
      // ButtonTextPrimary: "#FFFFFF",
      // Shadows: "rgba(0, 0, 0, 0.1)",
      // TextPrimar: "#111111",
    },
  });

  // States for desktop dropdowns
  const [activeDropdown, setActiveDropdown] = useState(null);
  const [activeSportDropdown, setActiveSportDropdown] = useState(null);

  // States for mobile menu
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [openMobileSubMenu, setOpenMobileSubMenu] = useState(null);

  // Data states
  const [subMenus, setSubMenus] = useState({});
  const [sportSubMenus, setSportSubMenus] = useState([]);

  const getRoutePath = (title) => {
    const routesMap = {
      "صفحه اصلی": "/",
      فروشگاه: "/shop",
      مطالب: "/articles",
      "تماس با من": "/contact",
      "ارتباط با ما": "/about",
    };
    return routesMap[title] || `/${title.replace(/\s+/g, "-").toLowerCase()}`;
  };

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [siteResponse, categoriesResponse] = await Promise.all([
          axios.post("https://m8w.ir/api/v1/datop.ir/", {}),
          axios.post("https://m8w.ir/api/v1/datop.ir/category/", {}),
        ]);

        const colors = parseApiData(siteResponse.data.site_colors) || {};
        const headings = parseApiData(siteResponse.data.header) || [];
        const mainCategories = categoriesResponse.data.data || [];

        const subMenuPromises = mainCategories.map(async (category) => {
          try {
            const subMenuResponse = await axios.post(
              "https://m8w.ir/api/v1/datop.ir/category/",
              { subset: category.title }
            );

            if (category.title === "فروشگاه") {
              const sportCategory = subMenuResponse.data.data.find(
                (item) => item.title === "ورزشی"
              );
              if (sportCategory) {
                const sportSubResponse = await axios.post(
                  "https://m8w.ir/api/v1/datop.ir/category/",
                  { subset: "ورزشی" }
                );
                setSportSubMenus(
                  sportSubResponse.data.data.map((item) => item.title)
                );
              }
            }

            return {
              [category.title]: subMenuResponse.data.data.map(
                (item) => item.title
              ),
            };
          } catch (error) {
            console.error(
              `Error fetching submenu for ${category.title}:`,
              error
            );
            return { [category.title]: [] };
          }
        });

        const subMenuResults = await Promise.all(subMenuPromises);
        const combinedSubMenus = subMenuResults.reduce(
          (acc, curr) => ({ ...acc, ...curr }),
          {}
        );

        setData({
          name: siteResponse.data.name || "دیتاپ",
          headings: headings,
          colors: {
            Backgrounds: colors.Backgrounds || "#FFFFFF",
            Headings: colors.Headings || "#111111",
            Links: colors.Links || "#1E88E5",
            Hover: colors.Hover || "#1565C0",
            PrimaryButton: colors.PrimaryButton || "#1976D2",
            ButtonTextPrimary: colors.ButtonTextPrimary || "#FFFFFF",
            Shadows: colors.Shadows || "rgba(0, 0, 0, 0.1)",
            TextPrimar: colors.TextPrimar || "#FFFFFF",
          },
        });

        setSubMenus(combinedSubMenus);
      } catch (err) {
        console.error("API Error:", err);
      }
    };

    fetchData();
  }, []);

  const handleAuthAction = (e) => {
    e.preventDefault();
    setIsMobileMenuOpen(false);
    navigate(isAuthenticated ? "/dashboard" : "/login");
  };

  const handleLogout = (e) => {
    e.preventDefault();
    logout();
    setIsMobileMenuOpen(false);
    navigate("/");
  };

  const handleMobileLinkClick = () => {
    setIsMobileMenuOpen(false);
    setOpenMobileSubMenu(null);
  };

  const toggleMobileSubMenu = (index) => {
    setOpenMobileSubMenu(openMobileSubMenu === index ? null : index);
  };

  const NavLinks = ({ isMobile }) => (
    <>
      {data.headings.map((item, index) => {
        const subMenuItems = subMenus[item] || [];

        if (isMobile) {
          const isSubMenuOpen = openMobileSubMenu === index;
          return (
            <li key={`mobile-${index}`} className="w-full text-white">
              <div
                className="flex items-center justify-between w-full p-3 cursor-pointer"
                onClick={() =>
                  subMenuItems.length > 0
                    ? toggleMobileSubMenu(index)
                    : handleMobileLinkClick()
                }>
                <Link
                  to={getRoutePath(item)}
                  onClick={(e) => {
                    if (subMenuItems.length > 0) e.preventDefault();
                    else handleMobileLinkClick();
                  }}
                  className="font-medium">
                  {item}
                </Link>
                {subMenuItems.length > 0 && (
                  <span
                    className={`transform transition-transform duration-200 ${
                      isSubMenuOpen ? "rotate-180" : ""
                    }`}>
                    ▼
                  </span>
                )}
              </div>
              {isSubMenuOpen && subMenuItems.length > 0 && (
                <ul className="pl-6 bg-black/20">
                  {subMenuItems.map((subItem, subIndex) => (
                    <li key={`mobile-sub-${subIndex}`}>
                      <Link
                        to={`${getRoutePath(item)}/${subItem
                          .replace(/\s+/g, "-")
                          .toLowerCase()}`}
                        onClick={handleMobileLinkClick}
                        className="block p-3 text-sm">
                        - {subItem}
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </li>
          );
        }

        return (
          <li
            key={`desktop-${index}`}
            className="relative group"
            onMouseEnter={() => setActiveDropdown(index)}
            onMouseLeave={() => {
              setActiveDropdown(null);
              setActiveSportDropdown(null);
            }}>
            <div className="flex items-center cursor-pointer">
              <Link
                to={getRoutePath(item)}
                className="font-medium text-sm md:text-base px-1 py-2 whitespace-nowrap transition-colors duration-200"
                style={{ color: data.colors.Links }}
                onMouseEnter={(e) => (e.target.style.color = data.colors.Hover)}
                onMouseLeave={(e) =>
                  (e.target.style.color = data.colors.Links)
                }>
                {item}
              </Link>
              {subMenuItems.length > 0 && (
                <span
                  className="ml-1 text-xs"
                  style={{ color: data.colors.Links }}>
                  ▼
                </span>
              )}
            </div>
            {subMenuItems.length > 0 && activeDropdown === index && (
              <div
                className="absolute right-0 mt-0 w-48 shadow-lg py-1 z-50 rounded-md"
                style={{
                  backgroundColor: data.colors.Backgrounds,
                  boxShadow: `0 4px 6px ${data.colors.Shadows}`,
                }}>
                {subMenuItems.map((subItem, subIndex) => {
                  const isSportItem =
                    item === "فروشگاه" &&
                    subItem === "ورزشی" &&
                    sportSubMenus.length > 0;
                  return (
                    <div
                      key={subIndex}
                      className="relative"
                      onMouseEnter={() =>
                        isSportItem && setActiveSportDropdown(subIndex)
                      }
                      onMouseLeave={() =>
                        isSportItem && setActiveSportDropdown(null)
                      }>
                      <div className="flex items-center justify-between px-4 py-2 hover:bg-gray-100/80">
                        <Link
                          to={`${getRoutePath(item)}/${subItem
                            .replace(/\s+/g, "-")
                            .toLowerCase()}`}
                          className="text-sm transition-colors duration-200 block w-full"
                          style={{ color: data.colors.Links }}
                          onMouseEnter={(e) =>
                            (e.target.style.color = data.colors.Hover)
                          }
                          onMouseLeave={(e) =>
                            (e.target.style.color = data.colors.Links)
                          }>
                          {subItem}
                        </Link>
                        {isSportItem && <span className="text-xs">◄</span>}
                      </div>
                      {isSportItem && activeSportDropdown === subIndex && (
                        <div
                          className="absolute right-full -top-1 w-48 shadow-lg py-1 z-50 rounded-md"
                          style={{
                            backgroundColor: data.colors.Backgrounds,
                            boxShadow: `0 4px 6px ${data.colors.Shadows}`,
                          }}>
                          {sportSubMenus.map((sportSubItem, sportSubIndex) => (
                            <Link
                              key={sportSubIndex}
                              to={`${getRoutePath(item)}/ورزشی/${sportSubItem
                                .replace(/\s+/g, "-")
                                .toLowerCase()}`}
                              className="block px-4 py-2 text-sm transition-colors duration-200 hover:bg-gray-100/80"
                              style={{ color: data.colors.Links }}
                              onMouseEnter={(e) =>
                                (e.target.style.color = data.colors.Hover)
                              }
                              onMouseLeave={(e) =>
                                (e.target.style.color = data.colors.Links)
                              }>
                              {sportSubItem}
                            </Link>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </li>
        );
      })}
    </>
  );

  return (
    <>
      <header
        className="sticky top-0 z-30 backdrop-blur-sm bg-white/90 shadow-sm"
        style={{ backgroundColor: colors.Backgrounds }}>
        {" "}
        {/* تغییر یافته */}
        <div className="container mx-auto px-4 lg:px-8">
          <div className="flex justify-between items-center py-3">
            <Link
              onClick={handleAuthAction}
              className="px-4 py-2 rounded-lg transition-all duration-300 whitespace-nowrap"
              style={{ color: colors.Links }}>
              {" "}
              {/* تغییر یافته */}
              {isAuthenticated ? "پنل کاربری" : "ورود / ثبت‌نام"}
            </Link>

            <nav className="hidden md:flex items-center gap-6">
              <ul className="flex items-center gap-6 flex-row-reverse">
                <NavLinks isMobile={false} />
              </ul>
              <div className="flex items-center gap-3">
                {isAuthenticated && (
                  <button
                    onClick={handleLogout}
                    className="px-4 py-2 rounded-lg bg-red-500 text-white hover:bg-red-600">
                    خروج
                  </button>
                )}
              </div>
            </nav>

            <div className="md:hidden">
              <button onClick={() => setIsMobileMenuOpen(true)}>
                <svg
                  className="w-8 h-8"
                  fill="none"
                  stroke={data.colors.Links}
                  viewBox="0 0 24 24">
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    strokeWidth="2"
                    d="M4 6h16M4 12h16m-7 6h7"
                  />
                </svg>
              </button>
            </div>
          </div>
        </div>
      </header>

      <div
        className={`fixed inset-0 bg-black/60 z-40 transition-opacity duration-300 ${
          isMobileMenuOpen ? "opacity-100" : "opacity-0 pointer-events-none"
        }`}
        onClick={() => setIsMobileMenuOpen(false)}
      />
      <div
        className={`fixed top-0 right-0 h-full w-4/5 max-w-sm z-50 transform transition-transform duration-300 ease-in-out ${
          isMobileMenuOpen ? "translate-x-0" : "translate-x-full"
        }`}
        style={{ backgroundColor: data.colors.Headings }}>
        <div className="flex flex-col h-full">
          <div className="flex justify-between items-center p-4 border-b border-gray-500/50">
            <span
              className="font-bold text-lg"
              style={{ color: data.colors.Links }}>
              منو
            </span>
            <button onClick={() => setIsMobileMenuOpen(false)}>
              <svg
                className="w-8 h-8"
                style={{ color: data.colors.Links }}
                fill="currentColor"
                viewBox="0 0 20 20">
                <path
                  fillRule="evenodd"
                  d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z"
                  clipRule="evenodd"
                />
              </svg>
            </button>
          </div>
          <nav className="flex-grow overflow-y-auto">
            <ul className="flex flex-col items-start">
              <NavLinks isMobile={true} />
            </ul>
          </nav>
          <div className="p-4 border-t border-gray-500/50">
            <button
              onClick={handleAuthAction}
              className="w-full text-center px-4 py-3 mb-3 rounded-lg"
              style={{
                backgroundColor: data.colors.PrimaryButton,
                color: data.colors.ButtonTextPrimary,
              }}>
              {isAuthenticated ? "پنل کاربری" : "ورود / ثبت‌نام"}
            </button>
            {isAuthenticated && (
              <button
                onClick={handleLogout}
                className="w-full text-center px-4 py-3 rounded-lg bg-red-500 text-white">
                خروج
              </button>
            )}
          </div>
        </div>
      </div>
    </>
  );
};

export default HeaderWithLogo;
