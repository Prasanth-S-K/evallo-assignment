import { useState, useEffect } from "react";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";

import { authService } from "./services/auth";

// Pages
import Login from "./pages/Login";
import RegisterOrganisation from "./pages/RegisterOrganisation";
import Dashboard from "./pages/Dashboard";
import Employees from "./pages/Employees";
import Teams from "./pages/Teams";
import Logs from "./pages/Logs";

import "./App.css";

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [loading, setLoading] = useState(true);

  // Check login state on first load
  useEffect(() => {
    setIsAuthenticated(authService.isAuthenticated());
    setLoading(false);
  }, []);

  if (loading) return <div className="loading">Loading...</div>;

  return (
    <Router>
      <Routes>
        {/* Login */}
        <Route
          path="/login"
          element={
            isAuthenticated ? (
              <Navigate to="/dashboard" replace />
            ) : (
              <Login onLogin={() => setIsAuthenticated(true)} />
            )
          }
        />

        {/* Register */}
        <Route
          path="/register"
          element={
            isAuthenticated ? (
              <Navigate to="/dashboard" replace />
            ) : (
              <RegisterOrganisation
                onRegister={() => setIsAuthenticated(true)}
              />
            )
          }
        />

        {/* Dashboard */}
        <Route
          path="/dashboard"
          element={
            isAuthenticated ? (
              <Dashboard onLogout={() => setIsAuthenticated(false)} />
            ) : (
              <Navigate to="/login" replace />
            )
          }
        />

        {/* Employees */}
        <Route
          path="/employees"
          element={
            isAuthenticated ? (
              <Dashboard onLogout={() => setIsAuthenticated(false)}>
                <Employees />
              </Dashboard>
            ) : (
              <Navigate to="/login" replace />
            )
          }
        />

        {/* Teams */}
        <Route
          path="/teams"
          element={
            isAuthenticated ? (
              <Dashboard onLogout={() => setIsAuthenticated(false)}>
                <Teams />
              </Dashboard>
            ) : (
              <Navigate to="/login" replace />
            )
          }
        />

        {/* Logs */}
        <Route
          path="/logs"
          element={
            isAuthenticated ? (
              <Dashboard onLogout={() => setIsAuthenticated(false)}>
                <Logs />
              </Dashboard>
            ) : (
              <Navigate to="/login" replace />
            )
          }
        />

        {/* Default redirect */}
        <Route path="/" element={<Navigate to="/dashboard" replace />} />
      </Routes>
    </Router>
  );
}

export default App;
