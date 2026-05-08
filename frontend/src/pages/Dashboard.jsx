// src/pages/Dashboard.jsx
// Main dashboard — lists tasks filtered by role automatically (backend handles filtering)

import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api/axios";
import { useAuth } from "../context/AuthContext";
import Layout from "../components/Layout";

// Small helper: returns the right CSS class per status/priority
const statusBadge   = (s) => `badge-${s}`;
const priorityBadge = (p) => `badge-${p}`;

// Format date nicely
const fmt = (d) => d ? new Date(d).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" }) : "—";

export default function Dashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();

  const [tasks, setTasks]     = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError]     = useState("");

  // Fetch tasks on component mount — backend filters by role automatically
  useEffect(() => {
    const fetchTasks = async () => {
      try {
        const { data } = await api.get("/tasks/");
        setTasks(data);
      } catch {
        setError("Failed to load tasks.");
      } finally {
        setLoading(false);
      }
    };
    fetchTasks();
  }, []);

  const handleDelete = async (taskId) => {
    if (!window.confirm("Delete this task?")) return;
    try {
      await api.delete(`/tasks/${taskId}`);
      setTasks((prev) => prev.filter((t) => t.id !== taskId));
    } catch (err) {
      alert(err.response?.data?.detail || "Delete failed");
    }
  };

  // Stats for the top cards
  const stats = {
    total:       tasks.length,
    todo:        tasks.filter((t) => t.status === "todo").length,
    in_progress: tasks.filter((t) => t.status === "in_progress").length,
    done:        tasks.filter((t) => t.status === "done").length,
  };

  return (
    <Layout>
      <div className="fade-up max-w-6xl">

        {/* Page header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="font-display text-3xl">Dashboard</h2>
            <p className="text-sm mt-1" style={{ color: "var(--muted)" }}>
              {user?.role === "admin"    && "Viewing all tasks"}
              {user?.role === "manager"  && "Tasks you created"}
              {user?.role === "employee" && "Tasks assigned to you"}
            </p>
          </div>
          {user?.role !== "employee" && (
            <button className="btn-primary !w-auto px-5"
                    onClick={() => navigate("/tasks/create")}>
              + New Task
            </button>
          )}
        </div>

        {/* Stat cards */}
        <div className="grid grid-cols-4 gap-4 mb-8">
          {[
            { label: "Total",       value: stats.total,       color: "#4361ee" },
            { label: "To Do",       value: stats.todo,        color: "#6b7280" },
            { label: "In Progress", value: stats.in_progress, color: "#3b82f6" },
            { label: "Done",        value: stats.done,        color: "#22c55e" },
          ].map((s) => (
            <div key={s.label} className="card text-center">
              <p className="text-3xl font-bold" style={{ color: s.color }}>{s.value}</p>
              <p className="text-xs mt-1" style={{ color: "var(--muted)" }}>{s.label}</p>
            </div>
          ))}
        </div>

        {/* Task table */}
        <div className="card !p-0 overflow-hidden">
          <div className="px-6 py-4 border-b" style={{ borderColor: "var(--border)" }}>
            <h3 className="font-semibold text-sm">Task List</h3>
          </div>

          {loading && (
            <p className="text-center py-12 text-sm" style={{ color: "var(--muted)" }}>
              Loading tasks…
            </p>
          )}
          {error && (
            <p className="text-center py-12 text-sm text-red-500">{error}</p>
          )}
          {!loading && tasks.length === 0 && (
            <p className="text-center py-12 text-sm" style={{ color: "var(--muted)" }}>
              No tasks found.
            </p>
          )}

          {!loading && tasks.length > 0 && (
            <table className="w-full text-sm">
              <thead style={{ background: "var(--surface)" }}>
                <tr>
                  {["Title", "Status", "Priority", "Due Date", "Actions"].map((h) => (
                    <th key={h} className="text-left px-6 py-3 text-xs font-semibold"
                        style={{ color: "var(--muted)" }}>
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {tasks.map((task, idx) => (
                  <tr key={task.id}
                      className="border-t hover:bg-slate-50 transition-colors"
                      style={{ borderColor: "var(--border)", animationDelay: `${idx * 40}ms` }}>

                    <td className="px-6 py-4 font-medium max-w-xs truncate">{task.title}</td>

                    <td className="px-6 py-4">
                      <span className={statusBadge(task.status)}>
                        {task.status.replace("_", " ")}
                      </span>
                    </td>

                    <td className="px-6 py-4">
                      <span className={priorityBadge(task.priority)}>{task.priority}</span>
                    </td>

                    <td className="px-6 py-4" style={{ color: "var(--muted)" }}>
                      {fmt(task.due_date)}
                    </td>

                    <td className="px-6 py-4">
                      <div className="flex gap-2">
                        {/* Edit — all roles can navigate to edit page, backend enforces permissions */}
                        <button
                          onClick={() => navigate(`/tasks/edit/${task.id}`)}
                          className="text-xs font-medium px-3 py-1.5 rounded-lg transition-colors"
                          style={{ background: "var(--brand-50)", color: "var(--brand)" }}>
                          Edit
                        </button>

                        {/* Delete — only admin and manager */}
                        {user?.role !== "employee" && (
                          <button
                            onClick={() => handleDelete(task.id)}
                            className="text-xs font-medium px-3 py-1.5 rounded-lg transition-colors bg-red-50 text-red-600">
                            Delete
                          </button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </Layout>
  );
}
