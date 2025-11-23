import { api } from "./api";

export const teamService = {
  // Get all teams
  getAll: () => api.get("/teams"),

  // Get one team
  getById: (id) => api.get(`/teams/${id}`),

  // Create team
  create: (teamData) => api.post("/teams", teamData),

  // Update team
  update: (id, teamData) => api.put(`/teams/${id}`, teamData),

  // Delete team
  delete: (id) => api.delete(`/teams/${id}`),

  // Assign one employee
  assignEmployee: (teamId, employeeId) =>
    api.post(`/teams/${teamId}/assign`, { employeeId }),

  // Assign multiple employees
  assignEmployees: (teamId, employeeIds) =>
    api.post(`/teams/${teamId}/assign`, { employeeIds }),

  // Unassign employee
  unassignEmployee: (teamId, employeeId) =>
    api.delete(`/teams/${teamId}/unassign`, {
      body: JSON.stringify({ employeeId }),
    }),
};
