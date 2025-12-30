import axios from "axios";

const API_URL = process.env.REACT_APP_API_URL || "http://localhost:5000/api";

// Create axios instance
const apiClient = axios.create({
  baseURL: API_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

// Request interceptor to add token to every request
apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("token");
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor to handle errors
apiClient.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    if (error.response?.status === 401) {
      // Don't redirect if it's a login/signup request (401 is expected for wrong credentials)
      const isAuthRequest = error.config?.url?.includes("/auth/login") || 
                           error.config?.url?.includes("/auth/signup");
      
      if (!isAuthRequest) {
        // Token expired or invalid - only redirect for authenticated routes
        localStorage.removeItem("token");
        // Use React Router navigation instead of window.location to avoid full page reload
        // This will be handled by the PrivateRoute component
      }
    }
    return Promise.reject(error);
  }
);

export default apiClient;
