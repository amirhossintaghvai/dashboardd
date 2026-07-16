import axios from "axios";

const API_BASE_URL = "https://dashboard.hootibot.ir/back/api";

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("authToken");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// اضافه کردن مدیریت خطای ۴۰۱
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response && error.response.status === 401) {
      // اگر توکن نامعتبر بود، پاکش کن و ریدایرکت کن
      localStorage.removeItem("authToken");
      // از window.location استفاده می‌کنیم تا کل وضعیت اپلیکیشن ریست شود
      if (window.location.pathname !== "/login") {
         window.location.href = "/login";
      }
    }
    return Promise.reject(error);
  }
);

export default apiClient;