import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import API from "./components/api";

function getStoredUser() {
  try {
    const raw = localStorage.getItem("user");
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function Home() {
  const location = useLocation();
  const navigate = useNavigate();
  const currentUser = getStoredUser();

  const [assignees, setAssignees] = useState([]);
  const [teams, setTeams] = useState([]);
  const [projects, setProjects] = useState([]);
  const [recentTasks, setRecentTasks] = useState([]);
  const [selectedTask, setSelectedTask] = useState(null);
  const [siteSettings, setSiteSettings] = useState({
    workspaceName: "MERN Workspace",
    maintenanceMode: false
  });
  const [submitting, setSubmitting] = useState(false);
  const [successMsg, setSuccessMsg] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  const [form, setForm] = useState({
    userId: location.state?.prefillUserId || currentUser?.id || "",
    title: "",
    description: "",
    priority: "medium",
    status: "pending",
    teamId: "",
    projectId: "",
    dueDate: ""
  });

  useEffect(() => {
    let cancelled = false;
    const loadHomeData = async () => {
      try {
        const [assigneesRes, tasksRes, teamsRes, projectsRes, settingsRes] =
          await Promise.all([
            API.get("/api/tasks/assignees"),
            API.get("/api/tasks"),
            API.get("/api/teams"),
            API.get("/api/projects"),
            API.get("/api/users/public-settings")
          ]);
        if (cancelled) return;
        if (assigneesRes.data?.success) setAssignees(assigneesRes.data.data || []);
        if (tasksRes.data?.success) setRecentTasks((tasksRes.data.data || []).slice(0, 6));
        if (teamsRes.data?.success) setTeams(teamsRes.data.data || []);
        if (projectsRes.data?.success) setProjects(projectsRes.data.data || []);
        if (settingsRes.data?.success && settingsRes.data.data) {
          setSiteSettings({
            workspaceName: settingsRes.data.data.workspaceName || "MERN Workspace",
            maintenanceMode: Boolean(settingsRes.data.data.maintenanceMode)
          });
        }
      } catch (error) {
        if (!cancelled) {
          setErrorMsg(
            error.response?.data?.message ||
              error.message ||
              "Failed to load workspace data"
          );
        }
      }
    };
    loadHomeData();
    return () => {
      cancelled = true;
    };
  }, []);

  const handleAssignTask = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setSuccessMsg("");
    setErrorMsg("");

    const selectedTeam = teams.find((t) => t._id === form.teamId);
    const selectedProject = projects.find((p) => p._id === form.projectId);

    try {
      const token = localStorage.getItem("token");
      const headers = token ? { Authorization: `Bearer ${token}` } : {};
      const res = await API.post(
        "/api/tasks",
        {
          ...form,
          teamName: selectedTeam?.name || "",
          projectName: selectedProject?.name || ""
        },
        { headers }
      );
      if (res.data?.success) {
        const created = res.data.data;
        setRecentTasks((prev) => [created, ...prev].slice(0, 6));
        setSelectedTask(created);
        setSuccessMsg(
          `Task "${created.title}" assigned to User ID: ${created.userId}`
        );
        setForm((prev) => ({
          ...prev,
          title: "",
          description: "",
          priority: "medium",
          status: "pending",
          dueDate: ""
        }));
      }
    } catch (error) {
      setErrorMsg(
        error.response?.data?.message ||
          error.message ||
          "Failed to assign task"
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/");
  };

  return (
    <div className="min-h-screen bg-slate-100">
      <header className="bg-white border-b border-slate-200 px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <h1 className="text-xl font-bold text-slate-900">
            {siteSettings.workspaceName}
          </h1>
          <span className="text-xs bg-slate-100 text-slate-600 px-2.5 py-0.5 rounded-full font-medium">
            Home
          </span>
        </div>

        <nav className="flex items-center gap-4 text-sm font-medium overflow-x-auto">
          <Link to="/home" className="text-blue-600">
            Home
          </Link>
          <Link to="/teams" className="text-slate-600 hover:text-slate-900">
            Teams
          </Link>
          <Link to="/projects" className="text-slate-600 hover:text-slate-900">
            Projects
          </Link>
          <Link to="/tasks" className="text-slate-600 hover:text-slate-900">
            Tasks
          </Link>
          <Link to="/dashboard" className="text-slate-600 hover:text-slate-900">
            Dashboard
          </Link>
          {currentUser ? (
            <button
              type="button"
              onClick={handleLogout}
              className="text-red-600 hover:text-red-700 cursor-pointer"
            >
              Logout
            </button>
          ) : (
            <>
              <Link to="/" className="text-slate-600 hover:text-slate-900">
                Login
              </Link>
              <Link to="/register" className="text-slate-600 hover:text-slate-900">
                Register
              </Link>
            </>
          )}
        </nav>
      </header>

      <main className="max-w-6xl mx-auto p-6 md:p-10 space-y-8">
        {siteSettings.maintenanceMode && (
          <div className="bg-amber-50 border border-amber-300 text-amber-900 px-5 py-3.5 rounded-2xl text-sm font-medium flex items-center justify-between">
            <span>
              Maintenance Mode is currently enabled by Admin. Some actions may be limited.
            </span>
          </div>
        )}
        {/* Welcome Banner */}
        <section className="bg-gradient-to-r from-slate-900 to-slate-800 text-white rounded-2xl p-6 md:p-8 flex flex-col md:flex-row md:items-center md:justify-between gap-4 shadow-sm">
          <div className="space-y-1">
            <h2 className="text-2xl md:text-3xl font-bold">
              {currentUser ? `Welcome, ${currentUser.name}!` : "Welcome to User Home"}
            </h2>
            <p className="text-slate-300 text-sm">
              Create and assign tasks to any User ID, or jump to Tasks Explorer to search and view descriptions.
            </p>
          </div>
          <Link
            to="/tasks"
            className="bg-blue-600 hover:bg-blue-500 text-white font-semibold px-5 py-2.5 rounded-xl text-sm transition w-fit"
          >
            Search Tasks by User ID →
          </Link>
        </section>

        {successMsg && (
          <div className="bg-emerald-50 border border-emerald-200 text-emerald-700 px-4 py-3 rounded-xl text-sm font-medium">
            {successMsg}
          </div>
        )}
        {errorMsg && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl text-sm font-medium">
            {errorMsg}
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
          {/* Assign / Create Task Card */}
          <section className="lg:col-span-3 bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-5">
            <div>
              <h3 className="text-lg font-bold text-slate-900">
                Create / Assign a Task
              </h3>
              <p className="text-xs text-slate-500">
                Select a registered user or type any User ID to assign a new task in MongoDB.
              </p>
            </div>

            <form onSubmit={handleAssignTask} className="space-y-4">
              {assignees.length > 0 && (
                <div>
                  <label className="block text-xs font-semibold text-slate-600 uppercase mb-1">
                    Quick Pick Registered User
                  </label>
                  <select
                    value={assignees.some((a) => a.id === form.userId) ? form.userId : ""}
                    onChange={(e) => {
                      if (e.target.value) {
                        setForm({ ...form, userId: e.target.value });
                      }
                    }}
                    className="w-full border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    <option value="">-- Select a user (or type User ID below) --</option>
                    {assignees.map((u) => (
                      <option key={u.id} value={u.id}>
                        {u.name} ({u.email}) — {u.id}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 uppercase mb-1">
                    User ID
                  </label>
                  <input
                    type="text"
                    required
                    value={form.userId}
                    onChange={(e) => setForm({ ...form, userId: e.target.value })}
                    placeholder="e.g., user101 or MongoDB User ID"
                    className="w-full border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 uppercase mb-1">
                    Task Title
                  </label>
                  <input
                    type="text"
                    required
                    value={form.title}
                    onChange={(e) => setForm({ ...form, title: e.target.value })}
                    placeholder="Enter task title"
                    className="w-full border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 uppercase mb-1">
                    Team (Optional)
                  </label>
                  <select
                    value={form.teamId}
                    onChange={(e) => setForm({ ...form, teamId: e.target.value })}
                    className="w-full border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm bg-white"
                  >
                    <option value="">-- No Team --</option>
                    {teams.map((t) => (
                      <option key={t._id} value={t._id}>
                        {t.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 uppercase mb-1">
                    Project (Optional)
                  </label>
                  <select
                    value={form.projectId}
                    onChange={(e) => setForm({ ...form, projectId: e.target.value })}
                    className="w-full border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm bg-white"
                  >
                    <option value="">-- No Project --</option>
                    {projects.map((p) => (
                      <option key={p._id} value={p._id}>
                        {p.name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 uppercase mb-1">
                    Priority
                  </label>
                  <select
                    value={form.priority}
                    onChange={(e) => setForm({ ...form, priority: e.target.value })}
                    className="w-full border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm bg-white"
                  >
                    <option value="low">Low</option>
                    <option value="medium">Medium</option>
                    <option value="high">High</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 uppercase mb-1">
                    Status
                  </label>
                  <select
                    value={form.status}
                    onChange={(e) => setForm({ ...form, status: e.target.value })}
                    className="w-full border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm bg-white"
                  >
                    <option value="pending">Pending</option>
                    <option value="in-progress">In Progress</option>
                    <option value="completed">Completed</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-600 uppercase mb-1">
                    Due Date (Optional)
                  </label>
                  <input
                    type="date"
                    value={form.dueDate}
                    onChange={(e) => setForm({ ...form, dueDate: e.target.value })}
                    className="w-full border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 uppercase mb-1">
                  Description
                </label>
                <textarea
                  required
                  rows={3}
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  placeholder="Describe what needs to be done..."
                  className="w-full border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <button
                type="submit"
                disabled={submitting}
                className="w-full bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white font-semibold py-2.5 rounded-xl transition cursor-pointer"
              >
                {submitting ? "Assigning Task..." : "Create & Assign Task"}
              </button>
            </form>
          </section>

          {/* Recent Assigned Tasks */}
          <section className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-bold text-slate-900">Recent Tasks</h3>
              <Link to="/tasks" className="text-xs font-medium text-blue-600 hover:underline">
                View All
              </Link>
            </div>

            {recentTasks.length === 0 ? (
              <p className="text-sm text-slate-500">No tasks created yet.</p>
            ) : (
              <div className="space-y-2.5">
                {recentTasks.map((t) => {
                  const active = selectedTask?._id === t._id;
                  return (
                    <div
                      key={t._id}
                      onClick={() => setSelectedTask(active ? null : t)}
                      role="button"
                      tabIndex={0}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" || e.key === " ") {
                          e.preventDefault();
                          setSelectedTask(active ? null : t);
                        }
                      }}
                      className={`p-3.5 rounded-xl border transition cursor-pointer ${
                        active
                          ? "border-blue-500 bg-blue-50/40"
                          : "border-slate-200 hover:border-slate-300"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <p className="font-semibold text-sm text-slate-900 truncate">
                          {t.title}
                        </p>
                        <span className="text-[11px] px-2 py-0.5 rounded-full bg-slate-100 text-slate-700 shrink-0">
                          {t.status}
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 mt-0.5 truncate">
                        User ID: {t.userId}
                      </p>
                      {active && (
                        <div className="mt-2.5 pt-2.5 border-t border-slate-200 space-y-2">
                          <p className="text-xs text-slate-700 whitespace-pre-wrap">
                            {t.description}
                          </p>
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              navigate("/tasks", { state: { userId: t.userId } });
                            }}
                            className="text-xs font-medium text-blue-600 hover:underline cursor-pointer"
                          >
                            Open all tasks for {t.userId} →
                          </button>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </section>
        </div>
      </main>
    </div>
  );
}

export default Home;
