// src/context/ThemeContext.js
import React, { createContext, useContext, useState } from "react";

const ThemeContext = createContext();

export const ThemeProvider = ({ children }) => {
  const [colors, setColors] = useState({
    Backgrounds: "#FFFFFF",
    TextPrimary: "#333333",
    Headings: "#000000",
    Links: "#0066CC",
    Hover: "#004499",
    PrimaryButton: "#0066CC",
    SecondaryButton: "#E6E6E6",
    ButtonTextPrimary: "#FFFFFF",
    ButtonTextSecondary: "#333333",
    Borders: "#CCCCCC",
    InputBackground: "#F9F9F9",
    InputText: "#333333",
    Placeholder: "#999999",
    Success: "#28A745",
    Error: "#DC3545",
    Warning: "#FFC107",
    Info: "#17A2B8",
    Shadows: "rgba(0, 0, 0, 0.1)",
  });

  return (
    <ThemeContext.Provider value={{ colors, setColors }}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => useContext(ThemeContext);
