import { useState, useEffect } from "react";
import { api } from "../services/api";
import "./Logs.css";

const Logs = () => {
  const [allLogs, setAllLogs] = useState([]);
  const [filteredLogs, setFilteredLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [filters, setFilters] = useState({
    user_id: "",
    action: "",
    start_date: "",
    end_date: "",
    employee_id: "",
  });

  // Fetch logs on mount
  useEffect(() => {
    loadAllLogs();
  }, []);

  // Reapply filters on change
  useEffect(() => {
    applyFilters();
  }, [filters, allLogs]);

  const loadAllLogs = async () => {
    try {
      setLoading(true);
      const result = await api.get("/logs?limit=1000");

      if (result.success) setAllLogs(result.data.logs);
    } catch {
      setError("Failed to load logs");
    } finally {
      setLoading(false);
    }
  };

  // Apply all filters to logs list
  const applyFilters = () => {
    let filtered = [...allLogs];

    if (filters.user_id) {
      filtered = filtered.filter((log) =>
        log.user_id?.toString().includes(filters.user_id)
      );
    }

    if (filters.action) {
      filtered = filtered.filter((log) =>
        log.action.toLowerCase().includes(filters.action.toLowerCase())
      );
    }

    if (filters.start_date) {
      const start = new Date(filters.start_date);
      filtered = filtered.filter((log) => new Date(log.timestamp) >= start);
    }

    if (filters.end_date) {
      const end = new Date(filters.end_date);
      end.setHours(23, 59, 59, 999);
      filtered = filtered.filter((log) => new Date(log.timestamp) <= end);
    }

    if (filters.employee_id) {
      filtered = filtered.filter((log) => {
        try {
          const meta =
            typeof log.meta === "string" ? JSON.parse(log.meta) : log.meta;

          return (
            meta.employee_id == filters.employee_id ||
            meta.employee_ids?.includes(Number(filters.employee_id)) ||
            meta.assigned_employees?.some(
              (emp) => emp.id == filters.employee_id
            )
          );
        } catch {
          return false;
        }
      });
    }

    setFilteredLogs(filtered);
  };

  const handleFilterChange = (key, value) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
  };

  const clearFilters = () => {
    setFilters({
      user_id: "",
      action: "",
      start_date: "",
      end_date: "",
      employee_id: "",
    });
  };

  const formatTimestamp = (ts) => new Date(ts).toLocaleString();

  const parseMeta = (meta) => {
    try {
      return typeof meta === "string" ? JSON.parse(meta) : meta;
    } catch {
      return { raw: meta };
    }
  };

  const getActionColor = (action) => {
    if (action.includes("CREATE") || action.includes("REGISTER"))
      return "green";
    if (action.includes("UPDATE") || action.includes("EDIT")) return "blue";
    if (action.includes("DELETE") || action.includes("REMOVE")) return "red";
    if (action.includes("LOGIN")) return "purple";
    if (action.includes("ASSIGN")) return "orange";
    return "gray";
  };

  const getEmployeeInfo = (log) => {
    const meta = parseMeta(log.meta);

    if (meta.employee_id) return `Employee ID: ${meta.employee_id}`;
    if (meta.employee_ids)
      return `Employee IDs: ${meta.employee_ids.join(", ")}`;
    if (meta.assigned_employees)
      return `Assigned: ${meta.assigned_employees
        .map((e) => `${e.name} (ID: ${e.id})`)
        .join(", ")}`;

    return null;
  };

  if (loading) return <div className="loading">Loading logs...</div>;

  return (
    <div className="logs-page">
      <div className="page-header">
        <h2>Audit Logs</h2>
        <div className="help-text">
          <small>
            <strong>User ID:</strong> Who performed the action |
            <strong> Employee ID:</strong> Who was affected |
            <strong> Filters:</strong> Apply instantly
          </small>
        </div>
      </div>

      {error && <div className="error-message">{error}</div>}

      {/* Stats */}
      <div className="stats-bar">
        <div className="stat-item">
          <strong>Total Logs:</strong> {allLogs.length}
        </div>
        <div className="stat-item">
          <strong>Filtered:</strong> {filteredLogs.length}
        </div>
        <div className="stat-item">
          <strong>Showing:</strong> {Math.min(filteredLogs.length, 50)}
        </div>
      </div>

      {/* Filters */}
      <div className="logs-filters">
        <div className="filter-group">
          <label>User ID</label>
          <input
            value={filters.user_id}
            onChange={(e) => handleFilterChange("user_id", e.target.value)}
          />
        </div>

        <div className="filter-group">
          <label>Employee ID</label>
          <input
            value={filters.employee_id}
            onChange={(e) => handleFilterChange("employee_id", e.target.value)}
          />
        </div>

        <div className="filter-group">
          <label>Action</label>
          <input
            value={filters.action}
            onChange={(e) => handleFilterChange("action", e.target.value)}
          />
        </div>

        <div className="filter-group">
          <label>From</label>
          <input
            type="date"
            value={filters.start_date}
            onChange={(e) => handleFilterChange("start_date", e.target.value)}
          />
        </div>

        <div className="filter-group">
          <label>To</label>
          <input
            type="date"
            value={filters.end_date}
            onChange={(e) => handleFilterChange("end_date", e.target.value)}
          />
        </div>

        <div className="filter-actions">
          <button className="btn-secondary" onClick={clearFilters}>
            Clear
          </button>

          <button className="btn-primary" onClick={loadAllLogs}>
            Refresh
          </button>
        </div>
      </div>

      {/* Logs Table */}
      <div className="logs-table-container">
        <table className="logs-table">
          <thead>
            <tr>
              <th>Timestamp</th>
              <th>User</th>
              <th>Action</th>
              <th>Employee(s)</th>
              <th>Details</th>
            </tr>
          </thead>

          <tbody>
            {filteredLogs.slice(0, 50).map((log) => {
              const meta = parseMeta(log.meta);
              const employeeInfo = getEmployeeInfo(log);

              return (
                <tr key={log.id}>
                  <td>{formatTimestamp(log.timestamp)}</td>

                  <td>
                    {log.User ? (
                      <div>
                        <div className="user-name">{log.User.name}</div>
                        <div className="user-email">{log.User.email}</div>
                        <div className="user-id">ID: {log.User.id}</div>
                      </div>
                    ) : (
                      "System"
                    )}
                  </td>

                  <td>
                    <span
                      className={`action-badge ${getActionColor(log.action)}`}
                    >
                      {log.action}
                    </span>
                  </td>

                  <td>
                    {employeeInfo || <span className="no-employee">N/A</span>}
                  </td>

                  <td>
                    {Object.entries(meta).map(([key, value]) => (
                      <div key={key}>
                        <strong>{key}:</strong> {JSON.stringify(value)}
                      </div>
                    ))}
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {filteredLogs.length > 50 && (
        <div className="results-info">
          Showing first 50 of {filteredLogs.length}. Refine filters to see more.
        </div>
      )}

      {!loading && filteredLogs.length === 0 && (
        <div className="empty-state">
          <p>No logs found.</p>
          <button className="btn-primary" onClick={clearFilters}>
            Clear Filters
          </button>
        </div>
      )}
    </div>
  );
};

export default Logs;
