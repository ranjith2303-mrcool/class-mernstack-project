import { useEffect, useState } from "react";
import API from "../../components/api";

function AdminTeamsProjects() {
  const [teams, setTeams] = useState([]);
  const [projects, setProjects] = useState([]);
  const [tasks, setTasks] = useState([]);
  const [allUsers, setAllUsers] = useState([]);

  const [editingTeamId, setEditingTeamId] = useState(null);
  const [teamForm, setTeamForm] = useState({ name: "", description: "", members: [] });

  const [editingProjectId, setEditingProjectId] = useState(null);
  const [projectForm, setProjectForm] = useState({
    name: "",
    description: "",
    teamId: "",
    status: "active",
    priority: "medium"
  });

  const [editingTaskId, setEditingTaskId] = useState(null);
  const [taskForm, setTaskForm] = useState({
    userId: "",
    title: "",
    description: "",
    status: "pending",
    priority: "medium",
    teamId: "",
    projectId: ""
  });

  const [statusMsg, setStatusMsg] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    let cancelled = false;
    const loadAll = async () => {
      try {
        const [tRes, pRes, uRes, taskRes] = await Promise.all([
          API.get("/api/teams"),
          API.get("/api/projects"),
          API.get("/api/tasks/assignees"),
          API.get("/api/tasks")
        ]);
        if (cancelled) return;
        if (tRes.data?.success) setTeams(tRes.data.data || []);
        if (pRes.data?.success) setProjects(pRes.data.data || []);
        if (uRes.data?.success) setAllUsers(uRes.data.data || []);
        if (taskRes.data?.success) setTasks(taskRes.data.data || []);
      } catch (error) {
        if (!cancelled) {
          setErrorMsg(
            error.response?.data?.message ||
              error.message ||
              "Failed to load teams and projects"
          );
        }
      }
    };
    loadAll();
    return () => {
      cancelled = true;
    };
  }, []);

  const startEditTeam = (team) => {
    setEditingTeamId(team._id);
    setTeamForm({
      name: team.name || "",
      description: team.description || "",
      members: team.members || []
    });
    setStatusMsg("");
    setErrorMsg("");
  };

  const toggleTeamMember = (user) => {
    setTeamForm((prev) => {
      const exists = prev.members.some((m) => m.userId === user.id);
      if (exists) {
        return {
          ...prev,
          members: prev.members.filter((m) => m.userId !== user.id)
        };
      }
      return {
        ...prev,
        members: [
          ...prev.members,
          { userId: user.id, name: user.name, email: user.email, roleInTeam: "Member" }
        ]
      };
    });
  };

  const saveTeam = async (teamId) => {
    setStatusMsg("");
    setErrorMsg("");
    try {
      const res = await API.patch(`/api/teams/${teamId}`, teamForm);
      if (res.data?.success) {
        setTeams((prev) => prev.map((t) => (t._id === teamId ? res.data.data : t)));
        setEditingTeamId(null);
        setStatusMsg(`Team "${res.data.data.name}" updated in MongoDB!`);
      }
    } catch (error) {
      setErrorMsg(
        error.response?.data?.message || error.message || "Failed to update team"
      );
    }
  };

  const deleteTeam = async (teamId) => {
    setStatusMsg("");
    setErrorMsg("");
    try {
      const res = await API.delete(`/api/teams/${teamId}`);
      if (res.data?.success) {
        setTeams((prev) => prev.filter((t) => t._id !== teamId));
        setStatusMsg("Team deleted from MongoDB.");
      }
    } catch (error) {
      setErrorMsg(
        error.response?.data?.message || error.message || "Failed to delete team"
      );
    }
  };

  const startEditProject = (proj) => {
    setEditingProjectId(proj._id);
    setProjectForm({
      name: proj.name || "",
      description: proj.description || "",
      teamId: proj.teamId || "",
      status: proj.status || "active",
      priority: proj.priority || "medium"
    });
    setStatusMsg("");
    setErrorMsg("");
  };

  const saveProject = async (projectId) => {
    setStatusMsg("");
    setErrorMsg("");
    const selectedTeam = teams.find((t) => t._id === projectForm.teamId);
    try {
      const res = await API.patch(`/api/projects/${projectId}`, {
        ...projectForm,
        teamName: selectedTeam?.name || ""
      });
      if (res.data?.success) {
        setProjects((prev) =>
          prev.map((p) => (p._id === projectId ? res.data.data : p))
        );
        setEditingProjectId(null);
        setStatusMsg(`Project "${res.data.data.name}" updated in MongoDB!`);
      }
    } catch (error) {
      setErrorMsg(
        error.response?.data?.message || error.message || "Failed to update project"
      );
    }
  };

  const deleteProject = async (projectId) => {
    setStatusMsg("");
    setErrorMsg("");
    try {
      const res = await API.delete(`/api/projects/${projectId}`);
      if (res.data?.success) {
        setProjects((prev) => prev.filter((p) => p._id !== projectId));
        setStatusMsg("Project deleted from MongoDB.");
      }
    } catch (error) {
      setErrorMsg(
        error.response?.data?.message || error.message || "Failed to delete project"
      );
    }
  };

  const startEditTask = (task) => {
    setEditingTaskId(task._id);
    setTaskForm({
      userId: task.userId || "",
      title: task.title || "",
      description: task.description || "",
      status: task.status || "pending",
      priority: task.priority || "medium",
      teamId: task.teamId || "",
      projectId: task.projectId || ""
    });
    setStatusMsg("");
    setErrorMsg("");
  };

  const saveTask = async (taskId) => {
    setStatusMsg("");
    setErrorMsg("");
    const token = localStorage.getItem("token");
    const selectedTeam = teams.find((t) => t._id === taskForm.teamId);
    const selectedProj = projects.find((p) => p._id === taskForm.projectId);
    try {
      const res = await API.patch(
        `/api/tasks/${taskId}`,
        {
          ...taskForm,
          teamName: selectedTeam?.name || "",
          projectName: selectedProj?.name || ""
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      if (res.data?.success) {
        setTasks((prev) =>
          prev.map((t) => (t._id === taskId ? res.data.data : t))
        );
        setEditingTaskId(null);
        setStatusMsg(`Task "${res.data.data.title}" updated in MongoDB!`);
      }
    } catch (error) {
      setErrorMsg(
        error.response?.data?.message || error.message || "Failed to update task"
      );
    }
  };

  const deleteTask = async (taskId) => {
    setStatusMsg("");
    setErrorMsg("");
    const token = localStorage.getItem("token");
    try {
      const res = await API.delete(`/api/tasks/${taskId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.data?.success) {
        setTasks((prev) => prev.filter((t) => t._id !== taskId));
        setStatusMsg("Task deleted from MongoDB.");
      }
    } catch (error) {
      setErrorMsg(
        error.response?.data?.message || error.message || "Failed to delete task"
      );
    }
  };

  return (
    <div className="space-y-8 max-w-6xl">
      <div>
        <h3 className="text-2xl font-bold text-slate-900">Teams & Projects Management</h3>
        <p className="text-sm text-slate-500">
          Edit or delete Teams and Projects — all changes sync directly with MongoDB Compass.
        </p>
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

      {/* Teams Editor */}
      <section className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
          <h4 className="text-base font-semibold text-slate-900">Teams ({teams.length})</h4>
        </div>

        {teams.length === 0 ? (
          <div className="p-6 text-center text-sm text-slate-500">No teams created yet.</div>
        ) : (
          <div className="divide-y divide-slate-100">
            {teams.map((team) => {
              const isEditing = editingTeamId === team._id;
              return (
                <div key={team._id} className="p-5 space-y-3">
                  {isEditing ? (
                    <div className="space-y-3">
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <input
                          type="text"
                          value={teamForm.name}
                          onChange={(e) => setTeamForm({ ...teamForm, name: e.target.value })}
                          placeholder="Team name"
                          className="border border-slate-300 rounded-xl px-3 py-2 text-sm"
                        />
                        <input
                          type="text"
                          value={teamForm.description}
                          onChange={(e) =>
                            setTeamForm({ ...teamForm, description: e.target.value })
                          }
                          placeholder="Description"
                          className="border border-slate-300 rounded-xl px-3 py-2 text-sm"
                        />
                      </div>

                      {allUsers.length > 0 && (
                        <div className="flex flex-wrap gap-2">
                          {allUsers.map((u) => {
                            const checked = teamForm.members.some((m) => m.userId === u.id);
                            return (
                              <label
                                key={u.id}
                                className={`flex items-center gap-1.5 text-xs px-3 py-1.5 rounded-xl border cursor-pointer ${
                                  checked
                                    ? "bg-blue-50 border-blue-400 text-blue-800"
                                    : "bg-slate-50 border-slate-200 text-slate-700"
                                }`}
                              >
                                <input
                                  type="checkbox"
                                  checked={checked}
                                  onChange={() => toggleTeamMember(u)}
                                  className="accent-blue-600"
                                />
                                {u.name}
                              </label>
                            );
                          })}
                        </div>
                      )}

                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => saveTeam(team._id)}
                          className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-medium px-4 py-1.5 rounded-lg cursor-pointer"
                        >
                          Save Team
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingTeamId(null)}
                          className="bg-slate-200 hover:bg-slate-300 text-slate-700 text-xs font-medium px-4 py-1.5 rounded-lg cursor-pointer"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                      <div>
                        <p className="font-semibold text-slate-900">{team.name}</p>
                        {team.description && (
                          <p className="text-xs text-slate-500">{team.description}</p>
                        )}
                        <p className="text-xs text-slate-600 mt-1">
                          Members:{" "}
                          {team.members?.length
                            ? team.members.map((m) => m.name || m.userId).join(", ")
                            : "None"}
                        </p>
                      </div>
                      <div className="flex gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => startEditTeam(team)}
                          className="bg-blue-50 hover:bg-blue-100 text-blue-700 text-xs font-medium px-3 py-1.5 rounded-lg cursor-pointer"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteTeam(team._id)}
                          className="bg-red-50 hover:bg-red-100 text-red-700 text-xs font-medium px-3 py-1.5 rounded-lg cursor-pointer"
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Projects Editor */}
      <section className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
          <h4 className="text-base font-semibold text-slate-900">
            Projects ({projects.length})
          </h4>
        </div>

        {projects.length === 0 ? (
          <div className="p-6 text-center text-sm text-slate-500">
            No projects created yet.
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {projects.map((proj) => {
              const isEditing = editingProjectId === proj._id;
              return (
                <div key={proj._id} className="p-5 space-y-3">
                  {isEditing ? (
                    <div className="space-y-3">
                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <input
                          type="text"
                          value={projectForm.name}
                          onChange={(e) =>
                            setProjectForm({ ...projectForm, name: e.target.value })
                          }
                          placeholder="Project name"
                          className="border border-slate-300 rounded-xl px-3 py-2 text-sm"
                        />
                        <select
                          value={projectForm.teamId}
                          onChange={(e) =>
                            setProjectForm({ ...projectForm, teamId: e.target.value })
                          }
                          className="border border-slate-300 rounded-xl px-3 py-2 text-sm bg-white"
                        >
                          <option value="">-- No Team --</option>
                          {teams.map((t) => (
                            <option key={t._id} value={t._id}>
                              {t.name}
                            </option>
                          ))}
                        </select>
                        <select
                          value={projectForm.status}
                          onChange={(e) =>
                            setProjectForm({ ...projectForm, status: e.target.value })
                          }
                          className="border border-slate-300 rounded-xl px-3 py-2 text-sm bg-white"
                        >
                          <option value="planning">planning</option>
                          <option value="active">active</option>
                          <option value="on-hold">on-hold</option>
                          <option value="completed">completed</option>
                        </select>
                      </div>
                      <textarea
                        rows={2}
                        value={projectForm.description}
                        onChange={(e) =>
                          setProjectForm({ ...projectForm, description: e.target.value })
                        }
                        className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm"
                      />
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => saveProject(proj._id)}
                          className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-medium px-4 py-1.5 rounded-lg cursor-pointer"
                        >
                          Save Project
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingProjectId(null)}
                          className="bg-slate-200 hover:bg-slate-300 text-slate-700 text-xs font-medium px-4 py-1.5 rounded-lg cursor-pointer"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                      <div>
                        <p className="font-semibold text-slate-900">{proj.name}</p>
                        <p className="text-xs text-slate-500">
                          Team: {proj.teamName || "Unassigned"} • Status: {proj.status} • Priority: {proj.priority}
                        </p>
                        <p className="text-xs text-slate-600 mt-1">{proj.description}</p>
                      </div>
                      <div className="flex gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => startEditProject(proj)}
                          className="bg-blue-50 hover:bg-blue-100 text-blue-700 text-xs font-medium px-3 py-1.5 rounded-lg cursor-pointer"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteProject(proj._id)}
                          className="bg-red-50 hover:bg-red-100 text-red-700 text-xs font-medium px-3 py-1.5 rounded-lg cursor-pointer"
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* All Tasks Editor */}
      <section className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
          <h4 className="text-base font-semibold text-slate-900">
            All User Tasks ({tasks.length})
          </h4>
        </div>

        {tasks.length === 0 ? (
          <div className="p-6 text-center text-sm text-slate-500">
            No tasks found.
          </div>
        ) : (
          <div className="divide-y divide-slate-100">
            {tasks.map((task) => {
              const isEditing = editingTaskId === task._id;
              return (
                <div key={task._id} className="p-5 space-y-3">
                  {isEditing ? (
                    <div className="space-y-3">
                      <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                        <input
                          type="text"
                          value={taskForm.userId}
                          onChange={(e) =>
                            setTaskForm({ ...taskForm, userId: e.target.value })
                          }
                          placeholder="User ID"
                          className="border border-slate-300 rounded-xl px-3 py-2 text-sm"
                        />
                        <input
                          type="text"
                          value={taskForm.title}
                          onChange={(e) =>
                            setTaskForm({ ...taskForm, title: e.target.value })
                          }
                          placeholder="Title"
                          className="border border-slate-300 rounded-xl px-3 py-2 text-sm"
                        />
                        <select
                          value={taskForm.status}
                          onChange={(e) =>
                            setTaskForm({ ...taskForm, status: e.target.value })
                          }
                          className="border border-slate-300 rounded-xl px-3 py-2 text-sm bg-white"
                        >
                          <option value="pending">pending</option>
                          <option value="in-progress">in-progress</option>
                          <option value="completed">completed</option>
                        </select>
                        <select
                          value={taskForm.priority}
                          onChange={(e) =>
                            setTaskForm({ ...taskForm, priority: e.target.value })
                          }
                          className="border border-slate-300 rounded-xl px-3 py-2 text-sm bg-white"
                        >
                          <option value="low">low</option>
                          <option value="medium">medium</option>
                          <option value="high">high</option>
                        </select>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        <select
                          value={taskForm.teamId}
                          onChange={(e) =>
                            setTaskForm({ ...taskForm, teamId: e.target.value })
                          }
                          className="border border-slate-300 rounded-xl px-3 py-2 text-sm bg-white"
                        >
                          <option value="">-- No Team --</option>
                          {teams.map((t) => (
                            <option key={t._id} value={t._id}>
                              Team: {t.name}
                            </option>
                          ))}
                        </select>
                        <select
                          value={taskForm.projectId}
                          onChange={(e) =>
                            setTaskForm({ ...taskForm, projectId: e.target.value })
                          }
                          className="border border-slate-300 rounded-xl px-3 py-2 text-sm bg-white"
                        >
                          <option value="">-- No Project --</option>
                          {projects.map((p) => (
                            <option key={p._id} value={p._id}>
                              Project: {p.name}
                            </option>
                          ))}
                        </select>
                      </div>
                      <textarea
                        rows={2}
                        value={taskForm.description}
                        onChange={(e) =>
                          setTaskForm({ ...taskForm, description: e.target.value })
                        }
                        className="w-full border border-slate-300 rounded-xl px-3 py-2 text-sm"
                      />
                      <div className="flex gap-2">
                        <button
                          type="button"
                          onClick={() => saveTask(task._id)}
                          className="bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-medium px-4 py-1.5 rounded-lg cursor-pointer"
                        >
                          Save Task
                        </button>
                        <button
                          type="button"
                          onClick={() => setEditingTaskId(null)}
                          className="bg-slate-200 hover:bg-slate-300 text-slate-700 text-xs font-medium px-4 py-1.5 rounded-lg cursor-pointer"
                        >
                          Cancel
                        </button>
                      </div>
                    </div>
                  ) : (
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                      <div>
                        <p className="font-semibold text-slate-900">{task.title}</p>
                        <p className="text-xs text-slate-500">
                          User ID: {task.userId} • Status: {task.status} • Priority: {task.priority}
                          {task.teamName ? ` • Team: ${task.teamName}` : ""}
                          {task.projectName ? ` • Project: ${task.projectName}` : ""}
                        </p>
                        <p className="text-xs text-slate-600 mt-1">{task.description}</p>
                      </div>
                      <div className="flex gap-2 shrink-0">
                        <button
                          type="button"
                          onClick={() => startEditTask(task)}
                          className="bg-blue-50 hover:bg-blue-100 text-blue-700 text-xs font-medium px-3 py-1.5 rounded-lg cursor-pointer"
                        >
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteTask(task._id)}
                          className="bg-red-50 hover:bg-red-100 text-red-700 text-xs font-medium px-3 py-1.5 rounded-lg cursor-pointer"
                        >
                          Delete
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </section>
    </div>
  );
}

export default AdminTeamsProjects;
