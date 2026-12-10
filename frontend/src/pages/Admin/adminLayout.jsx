import { Link, Outlet, useLocation, useNavigate } from "react-router-dom";

function getStoredUser() {
  try {
    const raw = localStorage.getItem("user");
    return raw ? JSON.parse(raw) : null;
  } catch {
    return null;
  }
}

function Admin() {
  const location = useLocation();
  const navigate = useNavigate();
  const adminUser = location.state || getStoredUser();

  const navItems = [
    { to: "/admin/dashboard", label: "Dashboard" },
    { to: "/admin/userdetails", label: "User Management" },
    { to: "/admin/teams-projects", label: "Teams, Projects & Tasks" },
    { to: "/admin/settings", label: "Settings" },
    { to: "/tasks", label: "Tasks Explorer" }
  ];

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/");
  };

  return (
    <div className="min-h-screen bg-slate-100 flex flex-col md:flex-row">
      {/* Sidebar */}
      <aside className="w-full md:w-64 bg-slate-900 text-slate-100 flex flex-col justify-between p-5 shrink-0">
        <div className="space-y-6">
          <div>
            <p className="text-xs uppercase tracking-widest text-blue-400 font-semibold">
              MERN Stack
            </p>
            <h1 className="text-xl font-bold text-white mt-1">Admin Panel</h1>
          </div>

          <nav className="flex md:flex-col gap-2 overflow-x-auto">
            {navItems.map((item) => {
              const isActive = location.pathname === item.to;
              return (
                <Link
                  key={item.to}
                  to={item.to}
                  className={`px-4 py-2.5 rounded-xl text-sm font-medium transition whitespace-nowrap ${
                    isActive
                      ? "bg-blue-600 text-white shadow-sm"
                      : "text-slate-300 hover:bg-slate-800 hover:text-white"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="hidden md:block pt-6 border-t border-slate-800 space-y-3">
          {adminUser && (
            <div className="text-xs text-slate-400">
              <p className="text-slate-200 font-semibold truncate">{adminUser.name}</p>
              <p className="truncate">{adminUser.email}</p>
            </div>
          )}
          <button
            type="button"
            onClick={handleLogout}
            className="w-full bg-slate-800 hover:bg-red-600 text-slate-200 hover:text-white text-sm font-medium py-2 rounded-xl transition cursor-pointer"
          >
            Logout
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col min-w-0">
        <header className="bg-white border-b border-slate-200 px-6 py-4 flex items-center justify-between">
          <h2 className="text-lg font-semibold text-slate-800">
            {navItems.find((i) => i.to === location.pathname)?.label || "Admin Workspace"}
          </h2>
          <div className="flex items-center gap-3">
            {adminUser && (
              <span className="text-xs bg-blue-50 text-blue-700 border border-blue-200 px-3 py-1 rounded-full font-medium">
                Admin: {adminUser.name}
              </span>
            )}
            <button
              type="button"
              onClick={handleLogout}
              className="md:hidden text-xs font-medium text-red-600 cursor-pointer"
            >
              Logout
            </button>
          </div>
        </header>

        <main className="flex-1 p-6 md:p-8 overflow-y-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

export default Admin;
