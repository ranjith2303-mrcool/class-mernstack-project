import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import API from "../components/api";

const STATUS_BADGE = {
  pending: "bg-amber-100 text-amber-800 border-amber-300",
  "in-progress": "bg-blue-100 text-blue-800 border-blue-300",
  completed: "bg-emerald-100 text-emerald-800 border-emerald-300"
};

const PRIORITY_BADGE = {
  low: "bg-slate-100 text-slate-700",
  medium: "bg-orange-100 text-orange-700",
  high: "bg-rose-100 text-rose-700"
};

function getStoredUser() {
  try {
    const raw = localStorage.getItem("user");
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function Tasks() {
  const location = useLocation();
  const navigate = useNavigate();
  const currentUser = getStoredUser();
  const token = localStorage.getItem("token");
  const isAdmin = currentUser?.role === "admin";

  const initialUserId = location.state?.userId || currentUser?.id || "";
  const [searchUserId, setSearchUserId] = useState(initialUserId);
  const [activeUserId, setActiveUserId] = useState(initialUserId);
  const [hasSearched, setHasSearched] = useState(Boolean(initialUserId));
  const [tasks, setTasks] = useState([]);
  const [availableUserIds, setAvailableUserIds] = useState([]);
  const [selectedTask, setSelectedTask] = useState(null);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");
  const [showCreateForm, setShowCreateForm] = useState(false);

  const [statusFilter, setStatusFilter] = useState("all");
  const [priorityFilter, setPriorityFilter] = useState("all");
  const [projectFilter, setProjectFilter] = useState("all");

  const [isEditingSelected, setIsEditingSelected] = useState(false);
  const [editSelectedForm, setEditSelectedForm] = useState({
    title: "",
    description: "",
    dueDate: ""
  });

  const [newTask, setNewTask] = useState({
    userId: currentUser?.id || "",
    title: "",
    description: "",
    priority: "medium",
    status: "pending",
    dueDate: ""
  });

  const canEditTask = (task) => {
    if (!task || !token || !currentUser) return false;
    if (isAdmin) return true;
    return (
      String(task.userId) === String(currentUser.id) ||
      String(task.createdBy) === String(currentUser.id)
    );
  };

  const fetchAvailableUserIds = async () => {
    try {
      const res = await API.get("/api/tasks/users");
      if (res.data?.success) {
        setAvailableUserIds(res.data.data || []);
      }
    } catch {
      // Non-blocking
    }
  };

  const fetchTasks = async (userIdFilter = "") => {
    const trimmed = userIdFilter.trim();
    if (!trimmed && !isAdmin) {
      setTasks([]);
      setActiveUserId("");
      setHasSearched(false);
      setSelectedTask(null);
      return;
    }

    setLoading(true);
    setErrorMsg("");
    try {
      const url = trimmed
        ? `/api/tasks?userId=${encodeURIComponent(trimmed)}`
        : "/api/tasks";
      const res = await API.get(url);

      if (res.data?.success) {
        const list = res.data.data || [];
        setTasks(list);
        setActiveUserId(trimmed);
        setHasSearched(true);
        setIsEditingSelected(false);
        setSelectedTask((prev) =>
          prev ? list.find((item) => item._id === prev._id) || null : null
        );
      }
    } catch (error) {
      setErrorMsg(
        error.response?.data?.message ||
          error.message ||
          "Failed to load tasks"
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let cancelled = false;
    const init = async () => {
      try {
        const usersPromise = API.get("/api/tasks/users");
        const tasksPromise = initialUserId
          ? API.get(`/api/tasks?userId=${encodeURIComponent(initialUserId)}`)
          : isAdmin
          ? API.get("/api/tasks")
          : Promise.resolve({ data: { success: true, data: [] } });

        const [usersRes, tasksRes] = await Promise.all([usersPromise, tasksPromise]);
        if (cancelled) return;
        if (usersRes.data?.success) {
          setAvailableUserIds(usersRes.data.data || []);
        }
        if (tasksRes.data?.success) {
          setTasks(tasksRes.data.data || []);
        }
      } catch (error) {
        if (!cancelled) {
          setErrorMsg(
            error.response?.data?.message ||
              error.message ||
              "Failed to load tasks"
          );
        }
      }
    };
    init();
    return () => {
      cancelled = true;
    };
  }, [initialUserId, isAdmin]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (!searchUserId.trim() && !isAdmin) {
      setErrorMsg("Please enter a User ID to search tasks.");
      return;
    }
    fetchTasks(searchUserId);
  };

  const handleQuickUserClick = (uid) => {
    setSearchUserId(uid);
    fetchTasks(uid);
  };

  const handleResetToMyTasks = () => {
    const myId = currentUser?.id || "";
    setSearchUserId(myId);
    setSelectedTask(null);
    if (myId) {
      fetchTasks(myId);
    } else if (isAdmin) {
      fetchTasks("");
    } else {
      setTasks([]);
      setActiveUserId("");
      setHasSearched(false);
    }
  };

  const handleCreateTask = async (e) => {
    e.preventDefault();
    setErrorMsg("");
    try {
      const headers = token ? { Authorization: `Bearer ${token}` } : {};
      const res = await API.post(
        "/api/tasks",
        {
          ...newTask,
          userId: currentUser && !isAdmin ? currentUser.id : newTask.userId,
          dueDate: newTask.dueDate || null
        },
        { headers }
      );
      if (res.data?.success) {
        const created = res.data.data;
        setNewTask({
          userId: created.userId,
          title: "",
          description: "",
          priority: "medium",
          status: "pending",
          dueDate: ""
        });
        setShowCreateForm(false);
        setSearchUserId(created.userId);
        await fetchAvailableUserIds();
        await fetchTasks(created.userId);
        setSelectedTask(created);
      }
    } catch (error) {
      setErrorMsg(
        error.response?.data?.message ||
          error.message ||
          "Failed to create task"
      );
    }
  };

  const handleStatusChange = async (taskId, nextStatus) => {
    setErrorMsg("");
    try {
      const res = await API.patch(
        `/api/tasks/${taskId}`,
        { status: nextStatus },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      if (res.data?.success) {
        const updated = res.data.data;
        setTasks((prev) =>
          prev.map((t) => (t._id === updated._id ? updated : t))
        );
        if (selectedTask?._id === updated._id) {
          setSelectedTask(updated);
        }
      }
    } catch (error) {
      setErrorMsg(
        error.response?.data?.message ||
          error.message ||
          "Failed to update task"
      );
    }
  };

  const handleSaveSelectedEdit = async (e) => {
    e.preventDefault();
    if (!selectedTask) return;
    setErrorMsg("");
    try {
      const res = await API.patch(
        `/api/tasks/${selectedTask._id}`,
        {
          title: editSelectedForm.title,
          description: editSelectedForm.description,
          dueDate: editSelectedForm.dueDate || null
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      if (res.data?.success) {
        const updated = res.data.data;
        setTasks((prev) =>
          prev.map((t) => (t._id === updated._id ? updated : t))
        );
        setSelectedTask(updated);
        setIsEditingSelected(false);
      }
    } catch (error) {
      setErrorMsg(
        error.response?.data?.message ||
          error.message ||
          "Failed to update task"
      );
    }
  };

  const handleDeleteTask = async (taskId) => {
    setErrorMsg("");
    try {
      const res = await API.delete(`/api/tasks/${taskId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.data?.success) {
        setTasks((prev) => prev.filter((t) => t._id !== taskId));
        if (selectedTask?._id === taskId) {
          setSelectedTask(null);
        }
        fetchAvailableUserIds();
      }
    } catch (error) {
      setErrorMsg(
        error.response?.data?.message ||
          error.message ||
          "Failed to delete task"
      );
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/");
  };

  const projectNames = Array.from(
    new Set(tasks.map((t) => t.projectName).filter(Boolean))
  );

  const filteredTasks = tasks.filter((t) => {
    if (statusFilter !== "all" && t.status !== statusFilter) return false;
    if (priorityFilter !== "all" && t.priority !== priorityFilter) return false;
    if (projectFilter !== "all" && t.projectName !== projectFilter) return false;
    return true;
  });

  const isTaskOverdue = (task) => {
    if (!task.dueDate || task.status === "completed") return false;
    const due = new Date(task.dueDate);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return due < today;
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
          <Link to="/projects" className="text-slate-600 hover:text-slate-900">
            Projects
          </Link>
          <Link to="/dashboard" className="text-slate-600 hover:text-slate-900">
            Dashboard
          </Link>
          <Link to="/tasks" className="text-blue-600">
            Tasks
          </Link>
          {isAdmin && (
            <Link to="/admin/dashboard" className="text-indigo-600 hover:text-indigo-800">
              Admin
            </Link>
          )}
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

      <div className="max-w-5xl mx-auto p-6 md:p-10 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-slate-900">User Tasks</h1>
            <p className="text-slate-600 text-sm">
              Search by User ID to view tasks. Only your own tasks can be edited; other users&apos; tasks are view-only.
            </p>
          </div>
          {currentUser && (
            <button
              type="button"
              onClick={() => {
                setNewTask((prev) => ({
                  ...prev,
                  userId: currentUser.id
                }));
                setShowCreateForm((prev) => !prev);
              }}
              className="bg-blue-600 hover:bg-blue-700 text-white font-medium px-4 py-2.5 rounded-xl transition cursor-pointer"
            >
              {showCreateForm ? "Close Form" : "+ Add My Task"}
            </button>
          )}
        </div>

        {/* Search Bar */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-5 space-y-4">
          <form onSubmit={handleSearchSubmit} className="flex flex-col sm:flex-row gap-3">
            <input
              type="text"
              value={searchUserId}
              onChange={(e) => setSearchUserId(e.target.value)}
              placeholder="Enter User ID to search tasks (e.g., user101 or MongoDB User ID)"
              className="flex-1 border border-slate-300 rounded-xl px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <button
              type="submit"
              className="bg-slate-900 hover:bg-slate-800 text-white font-medium px-6 py-2.5 rounded-xl transition cursor-pointer"
            >
              Search
            </button>
            {(currentUser?.id || isAdmin) && (
              <button
                type="button"
                onClick={handleResetToMyTasks}
                className="bg-slate-200 hover:bg-slate-300 text-slate-800 font-medium px-4 py-2.5 rounded-xl transition cursor-pointer"
              >
                {isAdmin ? "Show All" : "My Tasks"}
              </button>
            )}
          </form>

          {availableUserIds.length > 0 && (
            <div className="flex flex-wrap items-center gap-2 text-sm">
              <span className="text-slate-500 font-medium">Search User IDs:</span>
              {availableUserIds.map((uid) => (
                <button
                  key={uid}
                  type="button"
                  onClick={() => handleQuickUserClick(uid)}
                  className={`px-3 py-1 rounded-full border text-xs font-medium transition cursor-pointer ${
                    activeUserId === uid
                      ? "bg-blue-600 text-white border-blue-600"
                      : "bg-slate-50 text-slate-700 border-slate-300 hover:bg-slate-100"
                  }`}
                >
                  {uid}
                  {currentUser?.id === uid ? " (You)" : ""}
                </button>
              ))}
            </div>
          )}

          {/* Status, Priority, Project Filters */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 border-t border-slate-100">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="border border-slate-300 rounded-xl px-3 py-2 text-xs bg-white"
            >
              <option value="all">All Statuses</option>
              <option value="pending">Pending</option>
              <option value="in-progress">In Progress</option>
              <option value="completed">Completed</option>
            </select>

            <select
              value={priorityFilter}
              onChange={(e) => setPriorityFilter(e.target.value)}
              className="border border-slate-300 rounded-xl px-3 py-2 text-xs bg-white"
            >
              <option value="all">All Priorities</option>
              <option value="high">High Priority</option>
              <option value="medium">Medium Priority</option>
              <option value="low">Low Priority</option>
            </select>

            <select
              value={projectFilter}
              onChange={(e) => setProjectFilter(e.target.value)}
              className="border border-slate-300 rounded-xl px-3 py-2 text-xs bg-white"
            >
              <option value="all">All Projects</option>
              {projectNames.map((pName) => (
                <option key={pName} value={pName}>
                  Project: {pName}
                </option>
              ))}
            </select>
          </div>
        </div>

        {errorMsg && (
          <div className="bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-xl text-sm">
            {errorMsg}
          </div>
        )}

        {/* Create Task Form (for logged-in user) */}
        {showCreateForm && currentUser && (
          <form
            onSubmit={handleCreateTask}
            className="bg-white rounded-2xl shadow-sm border border-slate-200 p-5 space-y-4"
          >
            <h2 className="text-lg font-semibold text-slate-900">Create New Task</h2>
            <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
              <input
                type="text"
                required
                readOnly={!isAdmin}
                placeholder="User ID"
                value={newTask.userId}
                onChange={(e) => setNewTask({ ...newTask, userId: e.target.value })}
                className={`border border-slate-300 rounded-xl px-3 py-2 ${
                  !isAdmin ? "bg-slate-100 text-slate-600" : ""
                }`}
              />
              <input
                type="text"
                required
                placeholder="Task Title"
                value={newTask.title}
                onChange={(e) => setNewTask({ ...newTask, title: e.target.value })}
                className="border border-slate-300 rounded-xl px-3 py-2"
              />
              <select
                value={newTask.priority}
                onChange={(e) => setNewTask({ ...newTask, priority: e.target.value })}
                className="border border-slate-300 rounded-xl px-3 py-2 bg-white"
              >
                <option value="low">Low Priority</option>
                <option value="medium">Medium Priority</option>
                <option value="high">High Priority</option>
              </select>
              <input
                type="date"
                value={newTask.dueDate}
                onChange={(e) => setNewTask({ ...newTask, dueDate: e.target.value })}
                className="border border-slate-300 rounded-xl px-3 py-2"
              />
            </div>
            <textarea
              required
              rows={3}
              placeholder="Task Description..."
              value={newTask.description}
              onChange={(e) => setNewTask({ ...newTask, description: e.target.value })}
              className="w-full border border-slate-300 rounded-xl px-3 py-2"
            />
            <div className="flex justify-end">
              <button
                type="submit"
                className="bg-emerald-600 hover:bg-emerald-700 text-white font-medium px-5 py-2 rounded-xl cursor-pointer"
              >
                Save Task
              </button>
            </div>
          </form>
        )}

        {/* Tasks List + Description Panel */}
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
          <div className="lg:col-span-3 space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold text-slate-800">
                {activeUserId ? `Tasks for "${activeUserId}"` : isAdmin ? "All Tasks" : "Search Results"}{" "}
                <span className="text-sm font-normal text-slate-500">
                  ({filteredTasks.length})
                </span>
              </h2>
            </div>

            {loading ? (
              <div className="bg-white rounded-2xl p-6 text-center text-slate-500 border border-slate-200">
                Loading tasks...
              </div>
            ) : !hasSearched && !isAdmin ? (
              <div className="bg-white rounded-2xl p-6 text-center text-slate-500 border border-slate-200">
                Enter a User ID above and click Search to view tasks.
              </div>
            ) : filteredTasks.length === 0 ? (
              <div className="bg-white rounded-2xl p-6 text-center text-slate-500 border border-slate-200">
                No tasks found{activeUserId ? ` for User ID "${activeUserId}"` : ""}.
              </div>
            ) : (
              filteredTasks.map((task) => {
                const isSelected = selectedTask?._id === task._id;
                const overdue = isTaskOverdue(task);
                const editable = canEditTask(task);
                return (
                  <div
                    key={task._id}
                    onClick={() => {
                      setSelectedTask(task);
                      setIsEditingSelected(false);
                    }}
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        setSelectedTask(task);
                        setIsEditingSelected(false);
                      }
                    }}
                    className={`bg-white rounded-2xl p-4 border transition cursor-pointer ${
                      isSelected
                        ? "border-blue-500 ring-2 ring-blue-100 shadow-sm"
                        : "border-slate-200 hover:border-slate-300"
                    }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="space-y-1">
                        <h3 className="font-semibold text-slate-900">{task.title}</h3>
                        <p className="text-xs text-slate-500">
                          User ID: {task.userId}
                          {!editable && (
                            <span className="ml-2 text-amber-700 font-medium">
                              (View Only)
                            </span>
                          )}
                        </p>
                        {(task.projectName || task.teamName || task.dueDate) && (
                          <div className="flex flex-wrap gap-1.5 pt-0.5">
                            {task.teamName && (
                              <span className="text-[11px] bg-indigo-50 text-indigo-700 px-2 py-0.5 rounded-md font-medium">
                                Team: {task.teamName}
                              </span>
                            )}
                            {task.projectName && (
                              <span className="text-[11px] bg-sky-50 text-sky-700 px-2 py-0.5 rounded-md font-medium">
                                Project: {task.projectName}
                              </span>
                            )}
                            {task.dueDate && (
                              <span
                                className={`text-[11px] px-2 py-0.5 rounded-md font-medium ${
                                  overdue
                                    ? "bg-red-100 text-red-700"
                                    : "bg-slate-100 text-slate-600"
                                }`}
                              >
                                {overdue ? "Overdue: " : "Due: "}
                                {new Date(task.dueDate).toLocaleDateString()}
                              </span>
                            )}
                          </div>
                        )}
                      </div>
                      <div className="flex items-center gap-2 shrink-0">
                        <span
                          className={`text-xs px-2.5 py-0.5 rounded-full font-medium ${
                            PRIORITY_BADGE[task.priority] || PRIORITY_BADGE.medium
                          }`}
                        >
                          {task.priority}
                        </span>
                        <span
                          className={`text-xs px-2.5 py-0.5 rounded-full border font-medium ${
                            STATUS_BADGE[task.status] || STATUS_BADGE.pending
                          }`}
                        >
                          {task.status}
                        </span>
                      </div>
                    </div>
                    <p className="text-xs text-blue-600 mt-2 font-medium">
                      {isSelected ? "Showing description →" : "Click to view description"}
                    </p>
                  </div>
                );
              })
            )}
          </div>

          {/* Selected Task Description Panel */}
          <div className="lg:col-span-2">
            <div className="bg-white rounded-2xl border border-slate-200 p-5 sticky top-6">
              {selectedTask ? (
                <div className="space-y-4">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <span className="text-xs font-medium text-blue-600 uppercase tracking-wide">
                        Task Details
                      </span>
                      <h3 className="text-xl font-bold text-slate-900 mt-0.5">
                        {selectedTask.title}
                      </h3>
                    </div>
                    {!canEditTask(selectedTask) && (
                      <span className="text-[11px] bg-amber-50 text-amber-800 border border-amber-200 px-2.5 py-1 rounded-full font-medium shrink-0">
                        View Only
                      </span>
                    )}
                  </div>

                  <div className="text-xs text-slate-500 space-y-1">
                    <p>
                      <span className="font-semibold text-slate-700">User ID:</span>{" "}
                      {selectedTask.userId}
                    </p>
                    <p>
                      <span className="font-semibold text-slate-700">Priority:</span>{" "}
                      {selectedTask.priority}
                    </p>
                    {selectedTask.teamName && (
                      <p>
                        <span className="font-semibold text-slate-700">Team:</span>{" "}
                        {selectedTask.teamName}
                      </p>
                    )}
                    {selectedTask.projectName && (
                      <p>
                        <span className="font-semibold text-slate-700">Project:</span>{" "}
                        {selectedTask.projectName}
                      </p>
                    )}
                    {selectedTask.dueDate && (
                      <p>
                        <span className="font-semibold text-slate-700">Due Date:</span>{" "}
                        <span
                          className={
                            isTaskOverdue(selectedTask)
                              ? "text-red-600 font-semibold"
                              : ""
                          }
                        >
                          {new Date(selectedTask.dueDate).toLocaleDateString()}
                          {isTaskOverdue(selectedTask) ? " (Overdue)" : ""}
                        </span>
                      </p>
                    )}
                  </div>

                  {isEditingSelected && canEditTask(selectedTask) ? (
                    <form onSubmit={handleSaveSelectedEdit} className="space-y-3 pt-2 border-t border-slate-100">
                      <input
                        type="text"
                        required
                        value={editSelectedForm.title}
                        onChange={(e) =>
                          setEditSelectedForm({ ...editSelectedForm, title: e.target.value })
                        }
                        className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm"
                      />
                      <textarea
                        required
                        rows={3}
                        value={editSelectedForm.description}
                        onChange={(e) =>
                          setEditSelectedForm({ ...editSelectedForm, description: e.target.value })
                        }
                        className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm"
                      />
                      <input
                        type="date"
                        value={editSelectedForm.dueDate}
                        onChange={(e) =>
                          setEditSelectedForm({ ...editSelectedForm, dueDate: e.target.value })
                        }
                        className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm"
                      />
                      <div className="flex gap-2">
                        <button
                          type="submit"
                          className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-medium px-4 py-2 rounded-xl cursor-pointer"
                        >
                          Save Changes
                        </button>
                        <button
                          type="button"
                          onClick={() => setIsEditingSelected(false)}
                          className="bg-slate-200 hover:bg-slate-300 text-slate-700 text-xs font-medium px-4 py-2 rounded-xl cursor-pointer"
                        >
                          Cancel
                        </button>
                      </div>
                    </form>
                  ) : (
                    <div className="bg-slate-50 border border-slate-200 rounded-xl p-4">
                      <h4 className="text-xs font-semibold text-slate-500 uppercase mb-1.5">
                        Description
                      </h4>
                      <p className="text-sm text-slate-800 leading-relaxed whitespace-pre-wrap">
                        {selectedTask.description}
                      </p>
                    </div>
                  )}

                  {canEditTask(selectedTask) ? (
                    <>
                      <div className="space-y-2 pt-2 border-t border-slate-100">
                        <label className="block text-xs font-semibold text-slate-600">
                          Update Status
                        </label>
                        <div className="flex flex-wrap gap-2">
                          {["pending", "in-progress", "completed"].map((st) => (
                            <button
                              key={st}
                              type="button"
                              onClick={() => handleStatusChange(selectedTask._id, st)}
                              className={`px-3 py-1.5 rounded-lg text-xs font-medium border transition cursor-pointer ${
                                selectedTask.status === st
                                  ? "bg-slate-900 text-white border-slate-900"
                                  : "bg-white text-slate-700 border-slate-300 hover:bg-slate-50"
                              }`}
                            >
                              {st}
                            </button>
                          ))}
                        </div>
                      </div>

                      <div className="pt-2 flex justify-between items-center">
                        <button
                          type="button"
                          onClick={() => {
                            setEditSelectedForm({
                              title: selectedTask.title || "",
                              description: selectedTask.description || "",
                              dueDate: selectedTask.dueDate
                                ? new Date(selectedTask.dueDate).toISOString().split("T")[0]
                                : ""
                            });
                            setIsEditingSelected(true);
                          }}
                          className="text-xs font-medium text-blue-600 hover:text-blue-700 cursor-pointer"
                        >
                          Edit Task
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteTask(selectedTask._id)}
                          className="text-xs font-medium text-red-600 hover:text-red-700 cursor-pointer"
                        >
                          Delete Task
                        </button>
                      </div>
                    </>
                  ) : (
                    <div className="bg-amber-50 border border-amber-200 rounded-xl p-3 text-xs text-amber-800">
                      This task belongs to another user. Log in with User ID{" "}
                      <span className="font-mono font-semibold">{selectedTask.userId}</span>{" "}
                      (or Admin) to edit or delete it.
                    </div>
                  )}
                </div>
              ) : (
                <div className="text-center py-10 text-slate-400 text-sm">
                  Click any task on the left to view its description and details.
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Tasks;
