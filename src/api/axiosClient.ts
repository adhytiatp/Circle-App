import axios from "axios";

const api = axios.create({
  // Refactor endpoint: base URL API dipusatkan di satu file ini.
  baseURL: import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api",
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");

  if (token) {
    // JWT token frontend dikirim sebagai Bearer token ke endpoint yang butuh auth
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

export default api;
