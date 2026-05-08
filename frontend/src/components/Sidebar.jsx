// src/components/Sidebar.jsx
// Left navigation panel — shows different links based on user role

import { NavLink } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const Icon = ({ path }) => (
  <svg className="w-4 h-4 shrink-0" fill="none" stroke="currentColor" strokeWidth={2} viewBox="0 0 24 24">
    <path strokeLinecap="round" strokeLinejoin="round" d={path} />
  </svg>
);

const ICONS = {
  dashboard: "M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6",
  task:      "M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2",
  users:     "M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z",
  add:       "M12 4v16m8-8H4",
  logout:    "M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1",
};

export default function Sidebar() {
  const { user, logout } = useAuth();

  const linkClass = ({ isActive }) =>
    "sidebar-link" + (isActive ? " active" : "");

  return (
    <aside className="w-60 min-h-screen bg-white flex flex-col py-6 px-3"
           style={{ borderRight: "1px solid var(--border)" }}>

      {/* Logo */}
      <div className="px-3 mb-8">
        <h1 className="font-display text-xl" style={{ color: "var(--brand)" }}>
          TaskFlow
        </h1>
        <p className="text-xs mt-1" style={{ color: "var(--muted)" }}>
          Enterprise Suite
        </p>
      </div>

      {/* User info pill */}
      <div className="mx-2 mb-6 p-3 rounded-xl" style={{ background: "var(--surface)" }}>
        <p className="text-sm font-semibold truncate">{user?.name}</p>
        <span className="text-xs capitalize px-2 py-0.5 rounded-full font-medium"
              style={{ background: "var(--brand)", color: "#fff" }}>
          {user?.role}
        </span>
      </div>

      {/* Navigation links */}
      <nav className="flex flex-col gap-1 flex-1">
        <NavLink to="/dashboard" className={linkClass}>
          <Icon path={ICONS.dashboard} /> Dashboard
        </NavLink>

        {/* Managers and Admins can create tasks */}
        {user?.role !== "employee" && (
          <NavLink to="/tasks/create" className={linkClass}>
            <Icon path={ICONS.add} /> Create Task
          </NavLink>
        )}

        {/* Only Admins see all users */}
        {user?.role === "admin" && (
          <NavLink to="/users" className={linkClass}>
            <Icon path={ICONS.users} /> All Users
          </NavLink>
        )}
      </nav>

      {/* Logout at bottom */}
      <button onClick={logout} className="sidebar-link mt-auto mx-1">
        <Icon path={ICONS.logout} /> Logout
      </button>
    </aside>
  );
}
