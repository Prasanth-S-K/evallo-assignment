import { api } from "./api";

export const employeeService = {
  // Get all employees
  getAll: () => api.get("/employees"),

  // Get one employee
  getById: (id) => api.get(`/employees/${id}`),

  // Create employee
  create: (employeeData) => api.post("/employees", employeeData),

  // Update employee
  update: (id, employeeData) => api.put(`/employees/${id}`, employeeData),

  // Delete employee
  delete: (id) => api.delete(`/employees/${id}`),
};
