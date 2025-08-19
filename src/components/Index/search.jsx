import React, { useState, useEffect, useMemo } from "react";
import searchIcon from "../../svg/search.svg";
import api from "../../api/axiosInstance"; // تغییر این خط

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

const Search = () => {
  const [data, setData] = useState({
    name: "",
    logo: "https://m8w.ir/files/logo.png",
  });
  const [colors, setColors] = useState({
    placeholder: "#9E9E9E",
  });
  const [searchTerm, setSearchTerm] = useState("");

  useEffect(() => {
    const fetchData = async () => {
      try {
        // استفاده از نمونه api به جای axios مستقیم
        const response = await api.post("/");
        const colorsData = parseApiData(response.data.site_colors) || {};
        const newData = {
          logo: response.data.logo || "https://m8w.ir/files/logo.png",
        };
        setData(newData);
        setColors({
          placeholder: colorsData.Placeholder || "#9E9E9E",
        });
      } catch (err) {
        console.error("API Error:", err);
      }
    };
    fetchData();
  }, []);

  const handleSearch = () => {
    console.log("Searching for:", searchTerm);
  };

  const logoElement = useMemo(
    () => (
      <img
        src={data.logo}
        alt={"logo"}
        className="h-12 w-auto rounded-lg object-contain"
        onError={(e) => {
          e.target.src = "https://m8w.ir/files/logo.png";
        }}
      />
    ),
    [data.logo]
  );

  return (
    // Wrapper اصلی با پدینگ برای ایجاد فاصله از لبه‌های صفحه
    <div className="p-4 w-full">
      {/* کلاس‌های ریسپانسیو:
        - flex: فعال‌سازی Flexbox
        - flex-col: چیدمان ستونی در موبایل (پیش‌فرض)
        - items-center: وسط‌چین کردن آیتم‌ها در محور مخالف (افقی در حالت ستونی)
        - gap-4: فاصله 4 واحدی بین المان‌ها
        - md:flex-row: در سایز md به بالا، چیدمان ردیفی می‌شود
        - md:justify-between: در حالت ردیفی، المان‌ها را به دو طرف صفحه می‌چسباند
      */}
      <div className="flex flex-col items-center gap-4 md:flex-row md:justify-between md:items-center">
        {logoElement}
        {/* کانتینر نوار جستجو
          - w-full: در موبایل تمام عرض را می‌گیرد
          - md:w-auto: در دسکتاپ عرض آن اتوماتیک تنظیم می‌شود
          - flex-grow: در حالت دسکتاپ فضای خالی موجود را پر می‌کند
        */}
        <div className="border-none bg-[#9E9E9E] overflow-hidden p-0 mt-1 rounded-md w-full max-w-[850px] flex items-center flex-row-reverse md:flex-grow">
          <input
            className="p-2 px-5 bg-transparent flex-grow outline-none w-full text-right"
            type="text"
            placeholder="جستجو"
            style={{
              backgroundColor: colors.placeholder,
              color: "#222222",
            }}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            onKeyPress={(e) => e.key === "Enter" && handleSearch()}
          />
          <button
            className="w-10 h-10 flex items-center justify-center flex-shrink-0" // flex-shrink-0 برای جلوگیری از کوچک شدن دکمه
            onClick={handleSearch}>
            <img src={searchIcon} alt="جستجو" className="w-6 h-6" />
          </button>
        </div>
      </div>
    </div>
  );
};

export default Search;
