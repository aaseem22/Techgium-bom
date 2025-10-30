// src/App.jsx
import React from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";

import Login from "./components/Login";
import AdminDashboard from "./components/AdminDashboard";
import EngineerDashboard from "./components/EngineerDashboard";
import OperatorDashboard from "./components/OperatorDashboard";
import ProtectedRoute from "./components/ProtectedRoute";

// 🧠 New Gemini-powered component
import EBOMGenerator from "./components/EBOMGenerator";
import MBOMDashboard from "./components/MBOMDashboard";
import 'leaflet/dist/leaflet.css';


const App = () => {
  return (
    <AuthProvider>
      <Router>
        <Routes>
          {/* Default login */}
          <Route path="/login" element={<Login />} />

          {/* ================= ADMIN ================= */}
          <Route
            path="/admin"
            element={
              <ProtectedRoute allowedRoles={["admin"]}>
                <AdminDashboard />
              </ProtectedRoute>
            }
          />

          {/* ================= ENGINEER ================= */}
          <Route
            path="/engineer"
            element={
              <ProtectedRoute allowedRoles={["engineer"]}>
                <EngineerDashboard />
              </ProtectedRoute>
            }
          />

          {/* 🧩 eBOM → mBOM Generator (Gemini AI feature) */}
          <Route
            path="/engineer/generate-bom"
            element={
              <ProtectedRoute allowedRoles={["engineer"]}>
                <EBOMGenerator />
              </ProtectedRoute>
            }
          />

          {/* Optional: View generated mBOM Dashboard */}
          <Route
            path="/engineer/mbom-dashboard"
            element={
              <ProtectedRoute allowedRoles={["engineer"]}>
                <MBOMDashboard />
              </ProtectedRoute>
            }
          />

          {/* ================= OPERATOR ================= */}
          {/* ❌ No authentication required */}
          <Route path="/operator" element={<OperatorDashboard />} />

          {/* Catch-all route */}
          <Route path="*" element={<Login />} />
        </Routes>
      </Router>
    </AuthProvider>
  );
};

export default App;
