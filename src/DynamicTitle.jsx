import React, { useState, useEffect } from "react";
import { Helmet } from "react-helmet";
import axios from "axios";

const DynamicMeta = () => {
  const [meta, setMeta] = useState(null);

  useEffect(() => {
    const fetchMetaData = async () => {
      try {
        const response = await axios.post("https://m8w.ir/api/v1/datop.ir/");
        if (response.data) {
          // فقط اطلاعات نام و لوگو از API گرفته و در state ذخیره می‌شود
          setMeta({
            name: response.data.name,
            logo: response.data.logo
              ? `https://m8w.ir/files/${response.data.logo}`
              : null,
          });
        }
      } catch (error) {
        console.error("خطا در دریافت اطلاعات متا:", error);
      }
    };

    fetchMetaData();
  }, []);

  // تا زمانی که اطلاعات از API دریافت نشده، هیچ چیزی رندر نمی‌شود
  if (!meta) {
    return null;
  }

  // پس از دریافت اطلاعات، فقط تایتل و آیکون تنظیم می‌شوند
  return (
    <Helmet>
      {/* ✅ تنظیم عنوان صفحه از فیلد name */}
      {meta.name && <title>{meta.name}</title>}

      {/* ✅ تنظیم لوگوی تب (favicon) از فیلد logo */}
      {meta.logo && <link rel="icon" href={meta.logo} />}
    </Helmet>
  );
};

export default DynamicMeta;
