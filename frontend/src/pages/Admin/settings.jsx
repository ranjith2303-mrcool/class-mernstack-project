import { useEffect, useState } from "react";
import API from "../../components/api";

function Settings() {
  const [form, setForm] = useState({
    workspaceName: "MERN Admin Workspace",
    supportEmail: "admin@mernworkspace.local",
    allowRegistrations: true,
    maintenanceMode: false,
    defaultUserRole: "user",
    maxTasksPerUser: 25
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [statusMsg, setStatusMsg] = useState("");
  const [errorMsg, setErrorMsg] = useState("");

  useEffect(() => {
    let cancelled = false;
    const loadSettings = async () => {
      const token = localStorage.getItem("token");
      try {
        const res = await API.get("/api/users/settings", {
          headers: { Authorization: `Bearer ${token}` }
        });
        if (!cancelled && res.data?.success && res.data.data) {
          const d = res.data.data;
          setForm({
            workspaceName: d.workspaceName || "MERN Admin Workspace",
            supportEmail: d.supportEmail || "admin@mernworkspace.local",
            allowRegistrations: Boolean(d.allowRegistrations),
            maintenanceMode: Boolean(d.maintenanceMode),
            defaultUserRole: d.defaultUserRole || "user",
            maxTasksPerUser: d.maxTasksPerUser ?? 25
          });
        }
      } catch (error) {
        if (!cancelled) {
          setErrorMsg(
            error.response?.data?.message ||
              error.message ||
              "Failed to load settings"
          );
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    loadSettings();
    return () => {
      cancelled = true;
    };
  }, []);

  const handleSave = async (e) => {
    e.preventDefault();
    setSaving(true);
    setStatusMsg("");
    setErrorMsg("");
    const token = localStorage.getItem("token");
    try {
      const res = await API.put("/api/users/settings", form, {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.data?.success) {
        setStatusMsg("Settings saved to MongoDB!");
      }
    } catch (error) {
      setErrorMsg(
        error.response?.data?.message ||
          error.message ||
          "Failed to save settings"
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-3xl space-y-6">
      <div>
        <h3 className="text-2xl font-bold text-slate-900">Admin Settings</h3>
        <p className="text-sm text-slate-500">
          Configure workspace preferences and persist them in MongoDB.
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

      {loading ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-8 text-center text-sm text-slate-500">
          Loading settings...
        </div>
      ) : (
        <form
          onSubmit={handleSave}
          className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-6"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Workspace Name
              </label>
              <input
                type="text"
                required
                value={form.workspaceName}
                onChange={(e) =>
                  setForm({ ...form, workspaceName: e.target.value })
                }
                className="w-full border border-slate-300 rounded-xl px-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Support Email
              </label>
              <input
                type="email"
                required
                value={form.supportEmail}
                onChange={(e) =>
                  setForm({ ...form, supportEmail: e.target.value })
                }
                className="w-full border border-slate-300 rounded-xl px-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Default Role for New Users
              </label>
              <select
                value={form.defaultUserRole}
                onChange={(e) =>
                  setForm({ ...form, defaultUserRole: e.target.value })
                }
                className="w-full border border-slate-300 rounded-xl px-3.5 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="user">Standard User</option>
                <option value="admin">Administrator</option>
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1">
                Max Tasks Per User
              </label>
              <input
                type="number"
                min={1}
                max={500}
                value={form.maxTasksPerUser}
                onChange={(e) =>
                  setForm({ ...form, maxTasksPerUser: Number(e.target.value) })
                }
                className="w-full border border-slate-300 rounded-xl px-3.5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
            </div>
          </div>

          <div className="space-y-4 pt-4 border-t border-slate-100">
            <label className="flex items-center justify-between gap-4 cursor-pointer">
              <div>
                <p className="text-sm font-medium text-slate-900">
                  Allow New User Registrations
                </p>
                <p className="text-xs text-slate-500">
                  Enable or pause new account signups on the Register page.
                </p>
              </div>
              <input
                type="checkbox"
                checked={form.allowRegistrations}
                onChange={(e) =>
                  setForm({ ...form, allowRegistrations: e.target.checked })
                }
                className="h-5 w-5 accent-blue-600 cursor-pointer"
              />
            </label>

            <label className="flex items-center justify-between gap-4 cursor-pointer">
              <div>
                <p className="text-sm font-medium text-slate-900">
                  Maintenance Mode
                </p>
                <p className="text-xs text-slate-500">
                  Flag the workspace as undergoing maintenance.
                </p>
              </div>
              <input
                type="checkbox"
                checked={form.maintenanceMode}
                onChange={(e) =>
                  setForm({ ...form, maintenanceMode: e.target.checked })
                }
                className="h-5 w-5 accent-blue-600 cursor-pointer"
              />
            </label>
          </div>

          <div className="pt-4 border-t border-slate-100 flex justify-end">
            <button
              type="submit"
              disabled={saving}
              className="bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white font-semibold px-6 py-2.5 rounded-xl transition cursor-pointer"
            >
              {saving ? "Saving..." : "Save Settings"}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}

export default Settings;
