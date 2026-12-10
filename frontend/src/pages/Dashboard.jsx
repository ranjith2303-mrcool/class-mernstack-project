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

function Dashboard() {
  const location = useLocation();
  const navigate = useNavigate();
  const userdata = location.state || getStoredUser();

  const [photoUrl, setPhotoUrl] = useState(null);
  const [selectedFile, setSelectedFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [photoMsg, setPhotoMsg] = useState("");
  const [photoErr, setPhotoErr] = useState("");

  useEffect(() => {
    let cancelled = false;
    const token = localStorage.getItem("token");
    if (!token) return;

    API.get("/api/users/get-profile-photo", {
      headers: { Authorization: `Bearer ${token}` }
    })
      .then((res) => {
        if (!cancelled && res.data?.success && res.data.imageUrl) {
          setPhotoUrl(res.data.imageUrl);
        }
      })
      .catch(() => {});

    return () => {
      cancelled = true;
    };
  }, []);

  const handleUploadPhoto = async (e) => {
    e.preventDefault();
    if (!selectedFile) return;

    const token = localStorage.getItem("token");
    if (!token) {
      setPhotoErr("Please log in first to upload a profile photo.");
      return;
    }

    setUploading(true);
    setPhotoMsg("");
    setPhotoErr("");

    try {
      const formData = new FormData();
      formData.append("profilePhoto", selectedFile);

      const res = await API.post("/api/users/upload-profile-photo", formData, {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "multipart/form-data"
        }
      });

      if (res.data?.success) {
        const photoRes = await API.get("/api/users/get-profile-photo", {
          headers: { Authorization: `Bearer ${token}` }
        });
        if (photoRes.data?.imageUrl) {
          setPhotoUrl(photoRes.data.imageUrl);
        }
        setSelectedFile(null);
        setPhotoMsg("Profile photo updated!");
      }
    } catch (error) {
      setPhotoErr(
        error.response?.data?.message ||
          error.message ||
          "Failed to upload photo"
      );
    } finally {
      setUploading(false);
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
          <Link to="/projects" className="text-slate-600 hover:text-slate-900">
            Projects
          </Link>
          <Link to="/dashboard" className="text-blue-600">
            Dashboard
          </Link>
          <Link to="/tasks" className="text-slate-600 hover:text-slate-900">
            Tasks
          </Link>
          <button
            type="button"
            onClick={handleLogout}
            className="text-red-600 hover:text-red-700 cursor-pointer"
          >
            Logout
          </button>
        </nav>
      </header>

      <main className="max-w-3xl mx-auto p-6 md:p-10 space-y-6">
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 p-6 space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center gap-5">
            {/* Avatar */}
            <div className="w-20 h-20 rounded-2xl bg-slate-200 border border-slate-300 overflow-hidden flex items-center justify-center shrink-0">
              {photoUrl ? (
                <img
                  src={photoUrl}
                  alt="Profile"
                  className="w-full h-full object-cover"
                />
              ) : (
                <span className="text-2xl font-bold text-slate-500">
                  {userdata?.name ? userdata.name[0].toUpperCase() : "U"}
                </span>
              )}
            </div>

            <div className="space-y-1">
              <h2 className="text-2xl font-bold text-slate-900">User Dashboard</h2>
              <p className="text-sm text-slate-500">
                Your profile details and local avatar stored in MongoDB
              </p>
            </div>
          </div>

          {/* Profile Photo Upload Form */}
          {userdata && (
            <form
              onSubmit={handleUploadPhoto}
              className="bg-slate-50 border border-slate-200 rounded-xl p-4 space-y-3"
            >
              <label className="block text-xs font-semibold text-slate-600 uppercase">
                Upload Profile Photo
              </label>
              <div className="flex flex-col sm:flex-row sm:items-center gap-3">
                <input
                  type="file"
                  accept="image/*"
                  onChange={(e) => setSelectedFile(e.target.files?.[0] || null)}
                  className="text-xs text-slate-700 file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:bg-slate-200 file:text-slate-800 file:font-medium hover:file:bg-slate-300"
                />
                <button
                  type="submit"
                  disabled={!selectedFile || uploading}
                  className="bg-slate-900 hover:bg-slate-800 disabled:opacity-50 text-white text-xs font-medium px-4 py-2 rounded-xl cursor-pointer w-fit"
                >
                  {uploading ? "Uploading..." : "Upload Photo"}
                </button>
              </div>
              {photoMsg && <p className="text-xs text-emerald-700 font-medium">{photoMsg}</p>}
              {photoErr && <p className="text-xs text-red-600 font-medium">{photoErr}</p>}
            </form>
          )}

          {userdata ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-slate-50 border border-slate-200 rounded-xl p-4 text-sm">
              <div>
                <p className="text-xs font-semibold text-slate-500 uppercase">User ID</p>
                <p className="font-mono text-slate-900 break-all mt-0.5">{userdata.id}</p>
              </div>
              <div>
                <p className="text-xs font-semibold text-slate-500 uppercase">Name</p>
                <p className="text-slate-900 font-medium mt-0.5">{userdata.name}</p>
              </div>
              <div>
                <p className="text-xs font-semibold text-slate-500 uppercase">Email</p>
                <p className="text-slate-900 mt-0.5">{userdata.email}</p>
              </div>
              <div>
                <p className="text-xs font-semibold text-slate-500 uppercase">Age</p>
                <p className="text-slate-900 mt-0.5">{userdata.age}</p>
              </div>
            </div>
          ) : (
            <p className="text-slate-500 text-sm">
              No user session loaded. Please sign in or open Tasks directly.
            </p>
          )}

          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() =>
                navigate("/tasks", {
                  state: userdata?.id ? { userId: userdata.id } : undefined
                })
              }
              className="bg-blue-600 hover:bg-blue-700 text-white font-medium px-5 py-2.5 rounded-xl transition cursor-pointer"
            >
              {userdata?.id ? "View My Tasks" : "Go to Tasks"}
            </button>
          </div>
        </div>
      </main>
    </div>
  );
}

export default Dashboard;
