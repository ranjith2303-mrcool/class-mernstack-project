import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import API from "../components/api";

function getStoredUser() {
  try {
    const raw = localStorage.getItem("user");
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function Team() {
  const navigate = useNavigate();
  const currentUser = getStoredUser();

  const [teams, setTeams] = useState([]);
  const [users, setUsers] = useState([]);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [selectedMembers, setSelectedMembers] = useState([]);
  const [customUserId, setCustomUserId] = useState("");
  const [customName, setCustomName] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [statusMsg, setStatusMsg] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    let cancelled = false;
    const loadData = async () => {
      try {
        const [teamsRes, usersRes] = await Promise.all([
          API.get("/api/teams"),
          API.get("/api/tasks/assignees")
        ]);
        if (cancelled) return;
        if (teamsRes.data?.success) setTeams(teamsRes.data.data || []);
        if (usersRes.data?.success) setUsers(usersRes.data.data || []);
      } catch (error) {
        if (!cancelled) {
          setErrorMsg(
            error.response?.data?.message ||
              error.message ||
              "Failed to load teams"
          );
        }
      }
    };
    loadData();
    return () => {
      cancelled = true;
    };
  }, []);

  const toggleUserMember = (user) => {
    setSelectedMembers((prev) => {
      const exists = prev.some((m) => m.userId === user.id);
      if (exists) {
        return prev.filter((m) => m.userId !== user.id);
      }
      return [
        ...prev,
        {
          userId: user.id,
          name: user.name,
          email: user.email,
          roleInTeam: "Member"
        }
      ];
    });
  };

  const updateMemberRole = (userId, roleInTeam) => {
    setSelectedMembers((prev) =>
      prev.map((m) => (m.userId === userId ? { ...m, roleInTeam } : m))
    );
  };

  const addCustomMember = () => {
    const uid = customUserId.trim();
    if (!uid) return;
    if (selectedMembers.some((m) => m.userId === uid)) return;
    setSelectedMembers((prev) => [
      ...prev,
      {
        userId: uid,
        name: customName.trim() || uid,
        email: "",
        roleInTeam: "Member"
      }
    ]);
    setCustomUserId("");
    setCustomName("");
  };

  const handleCreateTeam = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setStatusMsg("");
    setErrorMsg("");

    try {
      const res = await API.post("/api/teams", {
        name,
        description,
        members: selectedMembers
      });
      if (res.data?.success) {
        setTeams((prev) => [res.data.data, ...prev]);
        setName("");
        setDescription("");
        setSelectedMembers([]);
        setStatusMsg(`Team "${res.data.data.name}" created in MongoDB!`);
      }
    } catch (error) {
      setErrorMsg(
        error.response?.data?.message || error.message || "Failed to create team"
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
        <h1 className="text-xl font-bold text-slate-900">MERN Workspace</h1>
        <nav className="flex items-center gap-4 text-sm font-medium overflow-x-auto">
          <Link to="/home" className="text-slate-600 hover:text-slate-900">
            Home
          </Link>
          <Link to="/teams" className="text-blue-600">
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
            <Link to="/" className="text-slate-600 hover:text-slate-900">
              Login
            </Link>
          )}
        </nav>
      </header>

      <main className="max-w-6xl mx-auto p-6 md:p-10 space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
          <div>
            <h2 className="text-3xl font-bold text-slate-900">Teams</h2>
            <p className="text-sm text-slate-600">
              Build teams, choose members & roles, and link them to projects.
            </p>
          </div>
          <Link
            to="/projects"
            className="bg-slate-900 hover:bg-slate-800 text-white text-sm font-medium px-4 py-2.5 rounded-xl w-fit"
          >
            Go to Projects →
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
          {/* Create Team Form */}
          <form
            onSubmit={handleCreateTeam}
            className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-4 h-fit"
          >
            <h3 className="text-lg font-bold text-slate-900">Create New Team</h3>

            <div>
              <label className="block text-xs font-semibold text-slate-600 uppercase mb-1">
                Team Name
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g., Frontend Squad"
                className="w-full border border-slate-300 rounded-xl px-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 uppercase mb-1">
                Description
              </label>
              <textarea
                rows={2}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="What does this team work on?"
                className="w-full border border-slate-300 rounded-xl px-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-600 uppercase mb-2">
                Select Team Members
              </label>
              {users.length === 0 ? (
                <p className="text-xs text-slate-500">No registered users found.</p>
              ) : (
                <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                  {users.map((u) => {
                    const memberObj = selectedMembers.find((m) => m.userId === u.id);
                    const checked = Boolean(memberObj);
                    return (
                      <div
                        key={u.id}
                        className={`flex items-center justify-between gap-2 p-2.5 rounded-xl border text-xs ${
                          checked
                            ? "border-blue-400 bg-blue-50/60"
                            : "border-slate-200"
                        }`}
                      >
                        <label className="flex items-center gap-2 cursor-pointer flex-1 min-w-0">
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => toggleUserMember(u)}
                            className="accent-blue-600"
                          />
                          <div className="truncate">
                            <p className="font-semibold text-slate-900 truncate">
                              {u.name}
                            </p>
                            <p className="text-slate-500 truncate">{u.email}</p>
                          </div>
                        </label>
                        {checked && (
                          <select
                            value={memberObj.roleInTeam}
                            onChange={(e) => updateMemberRole(u.id, e.target.value)}
                            className="border border-slate-300 rounded-lg px-2 py-1 bg-white text-xs"
                          >
                            <option value="Lead">Lead</option>
                            <option value="Developer">Developer</option>
                            <option value="Designer">Designer</option>
                            <option value="Tester">Tester</option>
                            <option value="Member">Member</option>
                          </select>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Optional Custom User ID */}
            <div className="pt-2 border-t border-slate-100 space-y-2">
              <p className="text-xs font-semibold text-slate-500 uppercase">
                Or Add Custom User ID
              </p>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={customUserId}
                  onChange={(e) => setCustomUserId(e.target.value)}
                  placeholder="User ID (e.g. user101)"
                  className="flex-1 border border-slate-300 rounded-xl px-3 py-1.5 text-xs"
                />
                <input
                  type="text"
                  value={customName}
                  onChange={(e) => setCustomName(e.target.value)}
                  placeholder="Name"
                  className="w-28 border border-slate-300 rounded-xl px-3 py-1.5 text-xs"
                />
                <button
                  type="button"
                  onClick={addCustomMember}
                  className="bg-slate-200 hover:bg-slate-300 text-slate-800 text-xs font-medium px-3 py-1.5 rounded-xl cursor-pointer"
                >
                  Add
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white font-semibold py-2.5 rounded-xl transition cursor-pointer"
            >
              {submitting ? "Creating..." : "Create Team"}
            </button>
          </form>

          {/* Teams List */}
          <div className="lg:col-span-3 space-y-4">
            <h3 className="text-lg font-bold text-slate-800">
              All Teams <span className="text-sm font-normal text-slate-500">({teams.length})</span>
            </h3>

            {teams.length === 0 ? (
              <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center text-sm text-slate-500">
                No teams yet. Create your first team on the left!
              </div>
            ) : (
              teams.map((team) => (
                <div
                  key={team._id}
                  className="bg-white rounded-2xl border border-slate-200 shadow-sm p-5 space-y-3"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h4 className="text-lg font-bold text-slate-900">{team.name}</h4>
                      {team.description && (
                        <p className="text-sm text-slate-600 mt-0.5">{team.description}</p>
                      )}
                    </div>
                    <span className="text-xs bg-blue-50 text-blue-700 border border-blue-200 px-2.5 py-1 rounded-full font-medium shrink-0">
                      {team.members?.length || 0} members
                    </span>
                  </div>

                  {team.members && team.members.length > 0 && (
                    <div className="flex flex-wrap gap-2 pt-1">
                      {team.members.map((m) => (
                        <button
                          key={m.userId}
                          type="button"
                          onClick={() =>
                            navigate("/home", { state: { prefillUserId: m.userId } })
                          }
                          className="text-xs bg-slate-100 hover:bg-blue-50 text-slate-700 hover:text-blue-700 border border-slate-200 px-3 py-1.5 rounded-xl transition cursor-pointer"
                          title="Click to assign task to this member"
                        >
                          <span className="font-semibold">{m.name || m.userId}</span>{" "}
                          <span className="text-slate-500">({m.roleInTeam || "Member"})</span>
                        </button>
                      ))}
                    </div>
                  )}

                  <div className="pt-2 border-t border-slate-100 flex justify-end">
                    <button
                      type="button"
                      onClick={() =>
                        navigate("/projects", { state: { teamId: team._id } })
                      }
                      className="text-xs font-medium text-blue-600 hover:underline cursor-pointer"
                    >
                      Create Project for {team.name} →
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      </main>
    </div>
  );
}

export default Team;
