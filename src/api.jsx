import axios from "axios";

const api = axios.create({
  baseURL: "https://m8w.ir/api/v1",
  timeout: 30000,
});

// افزودن interceptor برای ارسال خودکار توکن
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("authToken");
    if (token) {
      config.headers["Cookie"] = `auth_token=${token}`
    }
    console.log(config);
    
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

export default api;
