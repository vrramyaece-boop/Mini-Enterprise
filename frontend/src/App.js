// src/App.js
// Defines all routes and wraps the app in AuthProvider

import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import ProtectedRoute from "./components/ProtectedRoute";

import Login      from "./pages/Login";
import Register   from "./pages/Register";
import Dashboard  from "./pages/Dashboard";
import CreateTask from "./pages/CreateTask";
import EditTask   from "./pages/EditTask";

export default function App() {
  return (
    <BrowserRouter>
      {/* AuthProvider wraps everything so all pages can use useAuth() */}
      <AuthProvider>
        <Routes>
          {/* Public routes — no login needed */}
          <Route path="/login"    element={<Login />} />
          <Route path="/register" element={<Register />} />

          {/* Protected routes — must be logged in */}
          <Route path="/dashboard" element={
            <ProtectedRoute><Dashboard /></ProtectedRoute>
          } />
          <Route path="/tasks/create" element={
            <ProtectedRoute><CreateTask /></ProtectedRoute>
          } />
          <Route path="/tasks/edit/:id" element={
            <ProtectedRoute><EditTask /></ProtectedRoute>
          } />

          {/* Default: redirect / to /dashboard */}
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  );
}
