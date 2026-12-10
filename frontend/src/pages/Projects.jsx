import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import API from "../components/api";

function getStoredUser() {
  try {
    const raw = localStorage.getItem("user");
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

const PROJECT_STATUS_BADGE = {
  planning: "bg-slate-100 text-slate-700",
  active: "bg-blue-100 text-blue-700",
  completed: "bg-emerald-100 text-emerald-700",
  "on-hold": "bg-amber-100 text-amber-800"
};

function Projects() {
  const location = useLocation();
  const navigate = useNavigate();
  const currentUser = getStoredUser();

  const [projects, setProjects] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [teams, setTeams] = useState([]);
  const [assignees, setAssignees] = useState([]);

  const [form, setForm] = useState({
    name: "",
    description: "",
    teamId: location.state?.teamId || "",
    status: "active",
    priority: "medium"
  });

  const [assignModalProject, setAssignModalProject] = useState(null);
  const [taskForm, setTaskForm] = useState({
    userId: "",
    title: "",
    description: "",
    priority: "medium",
    dueDate: ""
  });

  const [submitting, setSubmitting] = useState(false);
  const [statusMsg, setStatusMsg] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    let cancelled = false;
    const loadData = async () => {
      try {
        const [projRes, teamsRes, usersRes, tasksRes] = await Promise.all([
          API.get("/api/projects"),
          API.get("/api/teams"),
          API.get("/api/tasks/assignees"),
          API.get("/api/tasks")
        ]);
        if (cancelled) return;
        if (projRes.data?.success) setProjects(projRes.data.data || []);
        if (teamsRes.data?.success) setTeams(teamsRes.data.data || []);
        if (usersRes.data?.success) setAssignees(usersRes.data.data || []);
        if (tasksRes.data?.success) setTasks(tasksRes.data.data || []);
      } catch (error) {
        if (!cancelled) {
          setErrorMsg(
            error.response?.data?.message ||
              error.message ||
              "Failed to load projects"
          );
        }
      }
    };
    loadData();
    return () => {
      cancelled = true;
    };
  }, []);

  const handleCreateProject = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setStatusMsg("");
    setErrorMsg("");

    const selectedTeam = teams.find((t) => t._id === form.teamId);

    try {
      const res = await API.post("/api/projects", {
        ...form,
        teamName: selectedTeam?.name || ""
      });
      if (res.data?.success) {
        setProjects((prev) => [res.data.data, ...prev]);
        setForm({
          name: "",
          description: "",
          teamId: "",
          status: "active",
          priority: "medium"
        });
        setStatusMsg(`Project "${res.data.data.name}" created in MongoDB!`);
      }
    } catch (error) {
      setErrorMsg(
        error.response?.data?.message ||
          error.message ||
          "Failed to create project"
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleAssignTaskForProject = async (e) => {
    e.preventDefault();
    if (!assignModalProject) return;
    setStatusMsg("");
    setErrorMsg("");
    try {
      const token = localStorage.getItem("token");
      const headers = token ? { Authorization: `Bearer ${token}` } : {};
      const res = await API.post(
        "/api/tasks",
        {
          userId: taskForm.userId,
          title: taskForm.title,
          description: taskForm.description,
          priority: taskForm.priority,
          dueDate: taskForm.dueDate || null,
          status: "pending",
          projectId: assignModalProject._id,
          projectName: assignModalProject.name,
          teamId: assignModalProject.teamId || "",
          teamName: assignModalProject.teamName || ""
        },
        { headers }
      );
      if (res.data?.success) {
        setTasks((prev) => [res.data.data, ...prev]);
        setStatusMsg(
          `Task "${res.data.data.title}" assigned to ${res.data.data.userId} under "${assignModalProject.name}"!`
        );
        setAssignModalProject(null);
        setTaskForm({ userId: "", title: "", description: "", priority: "medium", dueDate: "" });
      }
    } catch (error) {
      setErrorMsg(
        error.response?.data?.message ||
          error.message ||
          "Failed to assign task"
      );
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
        <h1 className="text-xl font-bold text-slate-900">MERN Workspace</h1>
        <nav className="flex items-center gap-4 text-sm font-medium overflow-x-auto">
          <Link to="/home" className="text-slate-600 hover:text-slate-900">
            Home
          </Link>
          <Link to="/teams" className="text-slate-600 hover:text-slate-900">
            Teams
          </Link>
          <Link to="/projects" className="text-blue-600">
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
            <Link to="/" className="text-slate-600 hover:text-slate-900">
              Login
            </Link>
          )}
        </nav>
      </header>

      <main className="max-w-6xl mx-auto p-6 md:p-10 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h2 className="text-3xl font-bold text-slate-900">Projects</h2>
            <p className="text-sm text-slate-600">
              Create projects, assign a team, and create tasks for each project.
            </p>
          </div>
          <Link
            to="/teams"
            className="bg-slate-900 hover:bg-slate-800 text-white text-sm font-medium px-4 py-2.5 rounded-xl w-fit"
          >
            Manage Teams →
          </Link>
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

        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
          {/* Create Project Form */}
          <form
            onSubmit={handleCreateProject}
            className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-4 h-fit"
          >
            <h3 className="text-lg font-bold text-slate-900">Create New Project</h3>

            <div>
              <label className="block text-xs font-semibold text-slate-600 uppercase mb-1">
                Project Name
              </label>
              <input
                type="text"
                required
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="e.g., E-Commerce Portal"
                className="w-full border border-slate-300 rounded-xl px-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 uppercase mb-1">
                Assign Team
              </label>
              <select
                value={form.teamId}
                onChange={(e) => setForm({ ...form, teamId: e.target.value })}
                className="w-full border border-slate-300 rounded-xl px-3.5 py-2 text-sm bg-white"
              >
                <option value="">-- Optional: Select a Team --</option>
                {teams.map((t) => (
                  <option key={t._id} value={t._id}>
                    {t.name} ({t.members?.length || 0} members)
                  </option>
                ))}
              </select>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-600 uppercase mb-1">
                  Status
                </label>
                <select
                  value={form.status}
                  onChange={(e) => setForm({ ...form, status: e.target.value })}
                  className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm bg-white"
                >
                  <option value="planning">Planning</option>
                  <option value="active">Active</option>
                  <option value="on-hold">On Hold</option>
                  <option value="completed">Completed</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 uppercase mb-1">
                  Priority
                </label>
                <select
                  value={form.priority}
                  onChange={(e) => setForm({ ...form, priority: e.target.value })}
                  className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm bg-white"
                >
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 uppercase mb-1">
                Project Description
              </label>
              <textarea
                required
                rows={3}
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                placeholder="Describe project goals and scope..."
                className="w-full border border-slate-300 rounded-xl px-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white font-semibold py-2.5 rounded-xl transition cursor-pointer"
            >
              {submitting ? "Creating..." : "Create Project"}
            </button>
          </form>

          {/* Projects List */}
          <div className="lg:col-span-3 space-y-4">
            <h3 className="text-lg font-bold text-slate-800">
              All Projects{" "}
              <span className="text-sm font-normal text-slate-500">
                ({projects.length})
              </span>
            </h3>

            {projects.length === 0 ? (
              <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center text-sm text-slate-500">
                No projects yet. Create your first project on the left!
              </div>
            ) : (
              projects.map((proj) => {
                const projTeam = teams.find((t) => t._id === proj.teamId);
                const projTasks = tasks.filter((t) => t.projectId === proj._id);
                const completedCount = projTasks.filter((t) => t.status === "completed").length;
                const progressPct = projTasks.length
                  ? Math.round((completedCount / projTasks.length) * 100)
                  : 0;
                return (
                  <div
                    key={proj._id}
                    className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 space-y-3"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <h4 className="text-lg font-bold text-slate-900">
                          {proj.name}
                        </h4>
                        <p className="text-xs text-slate-500 mt-0.5">
                          Team:{" "}
                          <span className="font-semibold text-slate-700">
                            {proj.teamName || projTeam?.name || "Unassigned"}
                          </span>
                        </p>
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <span className="text-xs px-2.5 py-0.5 rounded-full bg-slate-100 text-slate-700 font-medium">
                          {proj.priority}
                        </span>
                        <span
                          className={`text-xs px-2.5 py-0.5 rounded-full font-medium ${
                            PROJECT_STATUS_BADGE[proj.status] ||
                            PROJECT_STATUS_BADGE.active
                          }`}
                        >
                          {proj.status}
                        </span>
                      </div>
                    </div>

                    <p className="text-sm text-slate-700">{proj.description}</p>

                    {/* Project Progress Bar */}
                    <div className="space-y-1.5 pt-1">
                      <div className="flex items-center justify-between text-xs text-slate-600">
                        <span>
                          Task Progress: {completedCount}/{projTasks.length} completed
                        </span>
                        <span className="font-semibold text-slate-800">{progressPct}%</span>
                      </div>
                      <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                        <div
                          className="h-full bg-emerald-500 transition-all duration-300"
                          style={{ width: `${progressPct}%` }}
                        />
                      </div>
                    </div>

                    <div className="pt-2 border-t border-slate-100 flex items-center justify-between gap-3">
                      <button
                        type="button"
                        onClick={() => {
                          setAssignModalProject(proj);
                          setTaskForm({
                            userId: projTeam?.members?.[0]?.userId || "",
                            title: "",
                            description: "",
                            priority: "medium",
                            dueDate: ""
                          });
                        }}
                        className="bg-blue-600 hover:bg-blue-700 text-white text-xs font-medium px-3.5 py-2 rounded-xl cursor-pointer"
                      >
                        + Assign Task for Project
                      </button>
                      <Link
                        to="/tasks"
                        className="text-xs font-medium text-slate-600 hover:text-slate-900"
                      >
                        View Tasks →
                      </Link>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Inline Assign Task Modal for Project */}
        {assignModalProject && (
          <div className="fixed inset-0 bg-slate-900/50 flex items-center justify-center p-4 z-50">
            <form
              onSubmit={handleAssignTaskForProject}
              className="bg-white rounded-2xl shadow-xl max-w-md w-full p-6 space-y-4"
            >
              <div className="flex items-center justify-between">
                <div>
                  <h4 className="text-lg font-bold text-slate-900">
                    Assign Task
                  </h4>
                  <p className="text-xs text-slate-500">
                    Project: {assignModalProject.name}
                    {assignModalProject.teamName
                      ? ` • Team: ${assignModalProject.teamName}`
                      : ""}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setAssignModalProject(null)}
                  className="text-slate-400 hover:text-slate-700 text-lg cursor-pointer"
                >
                  ✕
                </button>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 uppercase mb-1">
                  Assign To (User ID)
                </label>
                <select
                  value={
                    assignees.some((a) => a.id === taskForm.userId)
                      ? taskForm.userId
                      : ""
                  }
                  onChange={(e) => {
                    if (e.target.value) {
                      setTaskForm({ ...taskForm, userId: e.target.value });
                    }
                  }}
                  className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm bg-white mb-2"
                >
                  <option value="">-- Quick pick user --</option>
                  {assignees.map((u) => (
                    <option key={u.id} value={u.id}>
                      {u.name} ({u.email})
                    </option>
                  ))}
                </select>
                <input
                  type="text"
                  required
                  value={taskForm.userId}
                  onChange={(e) =>
                    setTaskForm({ ...taskForm, userId: e.target.value })
                  }
                  placeholder="Or type User ID"
                  className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 uppercase mb-1">
                  Task Title
                </label>
                <input
                  type="text"
                  required
                  value={taskForm.title}
                  onChange={(e) =>
                    setTaskForm({ ...taskForm, title: e.target.value })
                  }
                  placeholder="Enter task title"
                  className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 uppercase mb-1">
                  Due Date (Optional)
                </label>
                <input
                  type="date"
                  value={taskForm.dueDate}
                  onChange={(e) =>
                    setTaskForm({ ...taskForm, dueDate: e.target.value })
                  }
                  className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 uppercase mb-1">
                  Description
                </label>
                <textarea
                  required
                  rows={3}
                  value={taskForm.description}
                  onChange={(e) =>
                    setTaskForm({ ...taskForm, description: e.target.value })
                  }
                  placeholder="Task description..."
                  className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setAssignModalProject(null)}
                  className="bg-slate-200 hover:bg-slate-300 text-slate-800 text-sm font-medium px-4 py-2 rounded-xl cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold px-4 py-2 rounded-xl cursor-pointer"
                >
                  Assign Task
                </button>
              </div>
            </form>
          </div>
        )}
      </main>
    </div>
  );
}

export default Projects;
