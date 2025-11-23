import { api } from "./api";

export const authService = {
  // Register organisation
  register: (orgData) => api.post("/auth/register", orgData),

  // Login
  login: (email, password) => api.post("/auth/login", { email, password }),

  // Save auth data
  setAuth: (data) => {
    localStorage.setItem("hrms_token", data.token);
    localStorage.setItem("hrms_user", JSON.stringify(data.user));
    localStorage.setItem(
      "hrms_organisation",
      JSON.stringify(data.organisation)
    );
  },

  // Retrieve auth data
  getAuth: () => ({
    token: localStorage.getItem("hrms_token"),
    user: JSON.parse(localStorage.getItem("hrms_user") || "null"),
    organisation: JSON.parse(
      localStorage.getItem("hrms_organisation") || "null"
    ),
  }),

  // Logout
  logout: () => {
    localStorage.removeItem("hrms_token");
    localStorage.removeItem("hrms_user");
    localStorage.removeItem("hrms_organisation");
    window.location.href = "/login";
  },

  // Check authentication
  isAuthenticated: () => !!localStorage.getItem("hrms_token"),
};
