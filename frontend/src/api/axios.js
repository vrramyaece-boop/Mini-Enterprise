// src/api/axios.js
// Central Axios instance — sets base URL and auto-attaches JWT token to every request

import axios from "axios";

const api = axios.create({
  baseURL: "http://localhost:8000",   // FastAPI backend URL
});

// Request interceptor — runs before EVERY request
// Reads the token from localStorage and adds it to the Authorization header
api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Response interceptor — runs on EVERY response
// If backend returns 401 (token expired/invalid), log the user out automatically
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem("token");
      localStorage.removeItem("user");
      window.location.href = "/login";
    }
    return Promise.reject(error);
  }
);

export default api;
