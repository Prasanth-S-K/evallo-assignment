import { useState, useEffect } from "react";
import { employeeService } from "../services/employeeService";
import { teamService } from "../services/teamService";
import EmployeeForm from "../components/EmployeeForm";
import TeamAssignment from "../components/TeamAssignment";
import "./Management.css";

const Employees = () => {
  const [employees, setEmployees] = useState([]);
  const [teams, setTeams] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [showForm, setShowForm] = useState(false);
  const [editingEmployee, setEditingEmployee] = useState(null);

  const [showTeamAssignment, setShowTeamAssignment] = useState(null);

  // Load employees + teams on page load
  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);

      const [employeesRes, teamsRes] = await Promise.all([
        employeeService.getAll(),
        teamService.getAll(),
      ]);

      if (employeesRes.success) setEmployees(employeesRes.data);
      if (teamsRes.success) setTeams(teamsRes.data);
    } catch {
      setError("Failed to load data");
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = async (employeeData) => {
    try {
      const result = await employeeService.create(employeeData);
      if (result.success) {
        setShowForm(false);
        loadData();
      }
    } catch (err) {
      setError(err.message || "Failed to create employee");
    }
  };

  const handleUpdate = async (employeeData) => {
    try {
      const result = await employeeService.update(
        editingEmployee.id,
        employeeData
      );

      if (result.success) {
        setShowForm(false);
        setEditingEmployee(null);
        loadData();
      }
    } catch (err) {
      setError(err.message || "Failed to update employee");
    }
  };

  const handleDelete = async (employeeId) => {
    if (!window.confirm("Are you sure you want to delete this employee?"))
      return;

    try {
      const result = await employeeService.delete(employeeId);
      if (result.success) loadData();
    } catch (err) {
      setError(err.message || "Failed to delete employee");
    }
  };

  const handleTeamAssignment = async (employeeId, teamIds) => {
    try {
      // Assign employee to multiple teams
      const actions = teamIds.map((teamId) =>
        teamService.assignEmployee(teamId, employeeId)
      );

      await Promise.all(actions);

      setShowTeamAssignment(null);
      loadData();
    } catch (err) {
      setError(err.message || "Failed to assign teams");
    }
  };

  const handleEditClick = (employee) => {
    setEditingEmployee(employee);
    setShowForm(true);
  };

  const handleFormCancel = () => {
    setShowForm(false);
    setEditingEmployee(null);
  };

  if (loading) return <div className="loading">Loading employees...</div>;

  return (
    <div className="management-page">
      <div className="page-header">
        <h2>Employees Management</h2>
        <button
          className="btn-primary"
          onClick={() => {
            setEditingEmployee(null);
            setShowForm(true);
          }}
        >
          Add Employee
        </button>
      </div>

      {error && <div className="error-message">{error}</div>}

      <div className="items-grid">
        {employees.map((employee) => (
          <div key={employee.id} className="item-card">
            <div className="item-header">
              <h3>
                {employee.first_name} {employee.last_name}
              </h3>

              <div className="item-actions">
                <button
                  className="btn-secondary"
                  onClick={() => setShowTeamAssignment(employee)}
                >
                  Assign Teams
                </button>
                <button
                  className="btn-secondary"
                  onClick={() => handleEditClick(employee)}
                >
                  Edit
                </button>
                <button
                  className="btn-danger"
                  onClick={() => handleDelete(employee.id)}
                >
                  Delete
                </button>
              </div>
            </div>

            <div className="item-details">
              <p>
                <strong>Email:</strong> {employee.email}
              </p>
              <p>
                <strong>Phone:</strong> {employee.phone}
              </p>
              <p>
                <strong>Teams:</strong>{" "}
                {employee.Teams && employee.Teams.length > 0
                  ? employee.Teams.map((t) => t.name).join(", ")
                  : "No teams assigned"}
              </p>
            </div>
          </div>
        ))}
      </div>

      {employees.length === 0 && (
        <div className="empty-state">
          <p>No employees found. Create your first employee!</p>
        </div>
      )}

      {/* Employee Create/Edit Modal */}
      {showForm && (
        <div className="modal-overlay">
          <div className="modal">
            <EmployeeForm
              employee={editingEmployee}
              onSubmit={editingEmployee ? handleUpdate : handleCreate}
              onCancel={handleFormCancel}
            />
          </div>
        </div>
      )}

      {/* Team Assignment Modal */}
      {showTeamAssignment && (
        <div className="modal-overlay">
          <div className="modal">
            <TeamAssignment
              employee={showTeamAssignment}
              teams={teams}
              onSubmit={handleTeamAssignment}
              onCancel={() => setShowTeamAssignment(null)}
            />
          </div>
        </div>
      )}
    </div>
  );
};

export default Employees;
