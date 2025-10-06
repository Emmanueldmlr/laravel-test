import axios from "axios";

// Create axios instance
const api = axios.create({
  baseURL: "/api",
  headers: {
    "Content-Type": "application/json",
    Accept: "application/json",
  },
});

// Request interceptor to add auth token
api.interceptors.request.use(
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

// Response interceptor to handle auth errors
api.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    if (error.response?.status === 401) {
      // Token expired or invalid
      localStorage.removeItem("token");
      window.location.reload();
    }
    return Promise.reject(error);
  }
);

// API methods
export const apiService = {
  // Auth methods
  async login(credentials) {
    return api.post("/login", credentials);
  },

  async register(userData) {
    return api.post("/register", userData);
  },

  async getUser() {
    return api.get("/user");
  },

  async logout() {
    return api.post("/logout");
  },

  // Transaction methods
  async getTransactions() {
    return api.get("/transactions");
  },

  async createTransaction(transactionData) {
    return api.post("/transactions", transactionData);
  },

  async getTransaction(id) {
    return api.get(`/transactions/${id}`);
  },

  // Utility methods
  setAuthToken(token) {
    api.defaults.headers.common["Authorization"] = `Bearer ${token}`;
  },

  clearAuthToken() {
    delete api.defaults.headers.common["Authorization"];
  },
};
