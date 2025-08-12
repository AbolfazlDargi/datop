import React, { useState } from "react";
import ArticleForm from "./newArticle"
import ProductForm from "./newProduct";

const FormSwitcher = () => {
  const [activeForm, setActiveForm] = useState("article"); // فرم پیش‌فرض: مقاله

  // تابع برای تغییر فرم فعال
  const switchForm = (formName) => {
    setActiveForm(formName);
  };

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        <div className="text-center mb-10">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            مدیریت محتوا
          </h1>
          <p className="text-gray-600">
            لطفاً یکی از گزینه‌های زیر را انتخاب کنید
          </p>
        </div>

        {/* دکمه‌های انتخاب فرم */}
        <div className="flex flex-wrap justify-center gap-4 mb-10">
          <button
            onClick={() => switchForm("article")}
            className={`px-6 py-3 rounded-lg font-medium transition-colors ${
              activeForm === "article"
                ? "bg-blue-600 text-white shadow-md"
                : "bg-white text-gray-700 hover:bg-gray-100 border border-gray-300"
            }`}>
            <div className="flex items-center">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-5 w-5 ml-2"
                viewBox="0 0 20 20"
                fill="currentColor">
                <path
                  fillRule="evenodd"
                  d="M4 4a2 2 0 012-2h4.586A2 2 0 0112 2.586L15.414 6A2 2 0 0116 7.414V16a2 2 0 01-2 2H6a2 2 0 01-2-2V4zm2 6a1 1 0 011-1h6a1 1 0 110 2H7a1 1 0 01-1-1zm1 3a1 1 0 100 2h6a1 1 0 100-2H7z"
                  clipRule="evenodd"
                />
              </svg>
              فرم مقاله
            </div>
          </button>

          <button
            onClick={() => switchForm("product")}
            className={`px-6 py-3 rounded-lg font-medium transition-colors ${
              activeForm === "product"
                ? "bg-blue-600 text-white shadow-md"
                : "bg-white text-gray-700 hover:bg-gray-100 border border-gray-300"
            }`}>
            <div className="flex items-center">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-5 w-5 ml-2"
                viewBox="0 0 20 20"
                fill="currentColor">
                <path
                  fillRule="evenodd"
                  d="M10 2a4 4 0 00-4 4v1H5a1 1 0 00-.994.89l-1 9A1 1 0 004 18h12a1 1 0 00.994-1.11l-1-9A1 1 0 0015 7h-1V6a4 4 0 00-4-4zm2 5V6a2 2 0 10-4 0v1h4zm-6 3a1 1 0 112 0 1 1 0 01-2 0zm7-1a1 1 0 100 2 1 1 0 000-2z"
                  clipRule="evenodd"
                />
              </svg>
              فرم محصول
            </div>
          </button>

          <button
            onClick={() => switchForm("third")}
            className={`px-6 py-3 rounded-lg font-medium transition-colors ${
              activeForm === "third"
                ? "bg-blue-600 text-white shadow-md"
                : "bg-white text-gray-700 hover:bg-gray-100 border border-gray-300"
            }`}>
            <div className="flex items-center">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-5 w-5 ml-2"
                viewBox="0 0 20 20"
                fill="currentColor">
                <path d="M13.586 3.586a2 2 0 112.828 2.828l-.793.793-2.828-2.828.793-.793zM11.379 5.793L3 14.172V17h2.828l8.38-8.379-2.83-2.828z" />
              </svg>
              فرم سوم
            </div>
          </button>
        </div>

        {/* نمایش فرم فعال */}
        <div className="bg-white rounded-xl shadow-lg overflow-hidden">
          {activeForm === "article" && <ArticleForm />}
          {activeForm === "product" && <ProductForm />}
        </div>
      </div>
    </div>
  );
};

export default FormSwitcher;
