import { useEffect, useState } from "react";
import API from "../../components/api";

function AdminDashboard() {
  const [stats, setStats] = useState({
    totalUsers: 0,
    adminCount: 0,
    totalTasks: 0,
    pendingTasks: 0,
    completedTasks: 0
  });
  const [users, setUsers] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [editForm, setEditForm] = useState({
    name: "",
    email: "",
    age: "",
    role: "user"
  });
  const [statusMsg, setStatusMsg] = useState("");
  const [errorMsg, setErrorMsg] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    const loadDashboard = async () => {
      const token = localStorage.getItem("token");
      const headers = { Authorization: `Bearer ${token}` };
      try {
        const [statsRes, usersRes] = await Promise.all([
          API.get("/api/users/stats", { headers }),
          API.get("/api/users/getusers", { headers })
        ]);
        if (cancelled) return;
        if (statsRes.data?.success) {
          setStats(statsRes.data.data);
        }
        if (usersRes.data?.success) {
          setUsers(usersRes.data.data || []);
        }
      } catch (error) {
        if (!cancelled) {
          setErrorMsg(
            error.response?.data?.message ||
              error.message ||
              "Failed to load admin dashboard"
          );
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    loadDashboard();
    return () => {
      cancelled = true;
    };
  }, []);

  const startEdit = (user) => {
    setEditingId(user._id);
    setEditForm({
      name: user.name || "",
      email: user.email || "",
      age: user.age ?? "",
      role: user.role || "user"
    });
    setStatusMsg("");
    setErrorMsg("");
  };

  const cancelEdit = () => {
    setEditingId(null);
  };

  const saveEdit = async (userId) => {
    setStatusMsg("");
    setErrorMsg("");
    const token = localStorage.getItem("token");
    try {
      const res = await API.patch(
        "/api/users/updateuser",
        {
          id: userId,
          name: editForm.name,
          email: editForm.email,
          age: Number(editForm.age),
          role: editForm.role
        },
        {
          headers: { Authorization: `Bearer ${token}` }
        }
      );

      if (res.data?.success) {
        const updated = res.data.data;
        setUsers((prev) => prev.map((u) => (u._id === userId ? updated : u)));
        setEditingId(null);
        setStatusMsg(`Updated "${updated.name}" in MongoDB!`);
      }
    } catch (error) {
      setErrorMsg(
        error.response?.data?.message || error.message || "Update failed"
      );
    }
  };

  const statCards = [
    { label: "Total Users", value: stats.totalUsers, accent: "text-blue-600" },
    { label: "Admins", value: stats.adminCount, accent: "text-indigo-600" },
    { label: "Total Tasks", value: stats.totalTasks, accent: "text-slate-900" },
    { label: "Completed Tasks", value: stats.completedTasks, accent: "text-emerald-600" },
    { label: "Pending Tasks", value: stats.pendingTasks, accent: "text-amber-600" }
  ];

  return (
    <div className="space-y-6 max-w-6xl">
      <div>
        <h3 className="text-2xl font-bold text-slate-900">Overview & Quick Edit</h3>
        <p className="text-sm text-slate-500">
          Live metrics and editable user records synced directly with MongoDB Compass.
        </p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
        {statCards.map((card) => (
          <div
            key={card.label}
            className="bg-white rounded-2xl border border-slate-200 p-4 shadow-sm"
          >
            <p className="text-xs font-medium text-slate-500 uppercase">{card.label}</p>
            <p className={`text-3xl font-bold mt-2 ${card.accent}`}>{card.value}</p>
          </div>
        ))}
      </div>

      {statusMsg && (
        <div className="bg-emerald-50 border border-emerald-200 text-emerald-700 px-4 py-3 rounded-xl text-sm font-medium">
          {statusMsg}
        </div>
      )}
      {errorMsg && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl text-sm font-medium">
          {errorMsg}
        </div>
      )}

      {/* Editable Users Table */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
          <div>
            <h4 className="text-base font-semibold text-slate-900">
              Editable User Details
            </h4>
            <p className="text-xs text-slate-500">
              Click Edit on any row to update details in MongoDB immediately.
            </p>
          </div>
          <span className="text-xs text-slate-500">{users.length} records</span>
        </div>

        {loading ? (
          <div className="p-8 text-center text-sm text-slate-500">
            Loading dashboard data...
          </div>
        ) : users.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-500">
            No users found in database.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 text-slate-600 text-xs uppercase border-b border-slate-200">
                <tr>
                  <th className="px-4 py-3">Name</th>
                  <th className="px-4 py-3">Email</th>
                  <th className="px-4 py-3">Age</th>
                  <th className="px-4 py-3">Role</th>
                  <th className="px-4 py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {users.map((user) => {
                  const isEditing = editingId === user._id;
                  return (
                    <tr key={user._id} className="hover:bg-slate-50">
                      <td className="px-4 py-3">
                        {isEditing ? (
                          <input
                            type="text"
                            value={editForm.name}
                            onChange={(e) =>
                              setEditForm({ ...editForm, name: e.target.value })
                            }
                            className="border border-slate-300 rounded-lg px-2.5 py-1.5 w-full text-sm"
                          />
                        ) : (
                          <span className="font-medium text-slate-900">{user.name}</span>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        {isEditing ? (
                          <input
                            type="email"
                            value={editForm.email}
                            onChange={(e) =>
                              setEditForm({ ...editForm, email: e.target.value })
                            }
                            className="border border-slate-300 rounded-lg px-2.5 py-1.5 w-full text-sm"
                          />
                        ) : (
                          <span className="text-slate-600">{user.email}</span>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        {isEditing ? (
                          <input
                            type="number"
                            min={18}
                            value={editForm.age}
                            onChange={(e) =>
                              setEditForm({ ...editForm, age: e.target.value })
                            }
                            className="border border-slate-300 rounded-lg px-2.5 py-1.5 w-20 text-sm"
                          />
                        ) : (
                          <span className="text-slate-600">{user.age}</span>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        {isEditing ? (
                          <select
                            value={editForm.role}
                            onChange={(e) =>
                              setEditForm({ ...editForm, role: e.target.value })
                            }
                            className="border border-slate-300 rounded-lg px-2.5 py-1.5 bg-white text-sm"
                          >
                            <option value="user">user</option>
                            <option value="admin">admin</option>
                          </select>
                        ) : (
                          <span
                            className={`px-2.5 py-0.5 rounded-full text-xs font-medium ${
                              user.role === "admin"
                                ? "bg-indigo-100 text-indigo-700"
                                : "bg-slate-100 text-slate-700"
                            }`}
                          >
                            {user.role}
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3 text-right whitespace-nowrap">
                        {isEditing ? (
                          <div className="flex justify-end gap-2">
                            <button
                              type="button"
                              onClick={() => saveEdit(user._id)}
                              className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-medium px-3 py-1.5 rounded-lg cursor-pointer"
                            >
                              Save
                            </button>
                            <button
                              type="button"
                              onClick={cancelEdit}
                              className="bg-slate-200 hover:bg-slate-300 text-slate-700 text-xs font-medium px-3 py-1.5 rounded-lg cursor-pointer"
                            >
                              Cancel
                            </button>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => startEdit(user)}
                            className="bg-blue-50 hover:bg-blue-100 text-blue-700 text-xs font-medium px-3 py-1.5 rounded-lg cursor-pointer"
                          >
                            Edit
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}

export default AdminDashboard;
