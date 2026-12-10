import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import API from "../../components/api";

function Details() {
  const navigate = useNavigate();
  const [userdata, setUserdata] = useState([]);
  const [search, setSearch] = useState("");
  const [editingId, setEditingId] = useState(null);
  const [editForm, setEditForm] = useState({
    name: "",
    email: "",
    age: "",
    role: "user"
  });
  const [statusMsg, setStatusMsg] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    let cancelled = false;
    const fetchUsers = async () => {
      const token = localStorage.getItem("token");
      try {
        const response = await API.get("/api/users/getusers", {
          headers: { Authorization: `Bearer ${token}` }
        });
        if (!cancelled && response.data?.success) {
          setUserdata(response.data.data || []);
        }
      } catch (error) {
        if (!cancelled) {
          setErrorMsg(
            error.response?.data?.message ||
              error.message ||
              "Failed to load users"
          );
        }
      }
    };
    fetchUsers();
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

  const handleSave = async (userID) => {
    setStatusMsg("");
    setErrorMsg("");
    const token = localStorage.getItem("token");
    try {
      const res = await API.patch(
        "/api/users/updateuser",
        {
          id: userID,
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
        setUserdata((prev) =>
          prev.map((u) => (u._id === userID ? updated : u))
        );
        setEditingId(null);
        setStatusMsg(`User "${updated.name}" updated in MongoDB!`);
      }
    } catch (error) {
      setErrorMsg(
        error.response?.data?.message || error.message || "Failed to update user"
      );
    }
  };

  const handleDelete = async (userID) => {
    setStatusMsg("");
    setErrorMsg("");
    const token = localStorage.getItem("token");
    try {
      const response = await API.delete(`/api/users/delete/${userID}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (response.data?.success) {
        setUserdata((prev) => prev.filter((u) => u._id !== userID));
        setStatusMsg("User deleted from MongoDB.");
      }
    } catch (error) {
      setErrorMsg(
        error.response?.data?.message || error.message || "Failed to delete user"
      );
    }
  };

  const filtered = userdata.filter((u) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      u._id.toLowerCase().includes(q) ||
      (u.name || "").toLowerCase().includes(q) ||
      (u.email || "").toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-5 max-w-6xl">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h3 className="text-2xl font-bold text-slate-900">User Management</h3>
          <p className="text-sm text-slate-500">
            Search, edit, or remove users directly in MongoDB.
          </p>
        </div>
        <input
          type="text"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="Search by ID, name, or email..."
          className="bg-white border border-slate-300 rounded-xl px-4 py-2 text-sm w-full sm:w-72 focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
      </div>

      {statusMsg && (
        <div className="bg-emerald-50 border border-emerald-200 text-emerald-700 px-4 py-3 rounded-xl text-sm">
          {statusMsg}
        </div>
      )}
      {errorMsg && (
        <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl text-sm">
          {errorMsg}
        </div>
      )}

      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        {filtered.length === 0 ? (
          <div className="p-8 text-center text-sm text-slate-500">
            No matching users found.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-sm text-left">
              <thead className="bg-slate-50 text-slate-600 text-xs uppercase border-b border-slate-200">
                <tr>
                  <th className="px-4 py-3">#</th>
                  <th className="px-4 py-3">User ID</th>
                  <th className="px-4 py-3">Name</th>
                  <th className="px-4 py-3">Email</th>
                  <th className="px-4 py-3">Age</th>
                  <th className="px-4 py-3">Role</th>
                  <th className="px-4 py-3 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((user, index) => {
                  const isEditing = editingId === user._id;
                  return (
                    <tr key={user._id} className="hover:bg-slate-50">
                      <td className="px-4 py-3 text-slate-500">{index + 1}</td>
                      <td className="px-4 py-3 font-mono text-xs text-slate-600">
                        {user._id}
                      </td>
                      <td className="px-4 py-3">
                        {isEditing ? (
                          <input
                            type="text"
                            value={editForm.name}
                            onChange={(e) =>
                              setEditForm({ ...editForm, name: e.target.value })
                            }
                            className="border border-slate-300 rounded-lg px-2.5 py-1 w-full text-sm"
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
                            className="border border-slate-300 rounded-lg px-2.5 py-1 w-full text-sm"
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
                            className="border border-slate-300 rounded-lg px-2.5 py-1 w-20 text-sm"
                          />
                        ) : (
                          <span>{user.age}</span>
                        )}
                      </td>
                      <td className="px-4 py-3">
                        {isEditing ? (
                          <select
                            value={editForm.role}
                            onChange={(e) =>
                              setEditForm({ ...editForm, role: e.target.value })
                            }
                            className="border border-slate-300 rounded-lg px-2 py-1 bg-white text-sm"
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
                      <td className="px-4 py-3 text-right whitespace-nowrap space-x-2">
                        {isEditing ? (
                          <>
                            <button
                              type="button"
                              onClick={() => handleSave(user._id)}
                              className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-medium px-3 py-1.5 rounded-lg cursor-pointer"
                            >
                              Save
                            </button>
                            <button
                              type="button"
                              onClick={() => setEditingId(null)}
                              className="bg-slate-200 hover:bg-slate-300 text-slate-700 text-xs font-medium px-3 py-1.5 rounded-lg cursor-pointer"
                            >
                              Cancel
                            </button>
                          </>
                        ) : (
                          <>
                            <button
                              type="button"
                              onClick={() =>
                                navigate("/tasks", { state: { userId: user._id } })
                              }
                              className="bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-medium px-2.5 py-1.5 rounded-lg cursor-pointer"
                            >
                              Tasks
                            </button>
                            <button
                              type="button"
                              onClick={() => startEdit(user)}
                              className="bg-blue-50 hover:bg-blue-100 text-blue-700 text-xs font-medium px-2.5 py-1.5 rounded-lg cursor-pointer"
                            >
                              Edit
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDelete(user._id)}
                              className="bg-red-50 hover:bg-red-100 text-red-700 text-xs font-medium px-2.5 py-1.5 rounded-lg cursor-pointer"
                            >
                              Delete
                            </button>
                          </>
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

export default Details;
