// import AsyncStorage from "@react-native-async-storage/async-storage";
import { auth } from "@/config/firebase";
import { storage } from "@/config/storage";
import axios from "axios";

const api = axios.create({
  baseURL: "https://api.lgpms.co.uk", // ✅ your backend URL
  // baseURL: "https://5d2793465d97.ngrok-free.app",
  //   baseURL: "http://lgpms-prod.ap-south-1.elasticbeanstalk.com",
  timeout: 30000,
  withCredentials: true, // needed if backend expects cookies
});

// Request interceptor → attach token
api.interceptors.request.use(
  async (config) => {
    const token = await auth.currentUser?.getIdToken();

    if (token) {
      config.headers["Accept"] = "application/json";
      config.headers["x-firebase-id-token"] = `Bearer ${token}`;

      // ✅ Only set JSON header if NOT FormData
      if (!(config.data instanceof FormData)) {
        config.headers["Content-Type"] = "application/json; charset=utf-8";
      }
    }

    return config;
  },
  (error) => Promise.reject(error),
);
// Response interceptor → handle errors globally
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (error.response?.status === 401) {
      console.warn("Unauthorized! Token might be expired.");
      await storage.remove("authData");
      // 🔄 Optionally: navigate user back to Login screen
    }
    return Promise.reject(error);
  },
);

export default api;
