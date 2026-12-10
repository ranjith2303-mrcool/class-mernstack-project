import { useEffect, useState } from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { Link, useNavigate } from "react-router-dom";
import { registerschema } from "../components/Formschema/Registerschema";
import API from "../components/api";

function Register() {
  const navigate = useNavigate();
  const [serverError, setServerError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [registrationsAllowed, setRegistrationsAllowed] = useState(true);
  const [workspaceName, setWorkspaceName] = useState("");

  useEffect(() => {
    let cancelled = false;
    API.get("/api/users/public-settings")
      .then((res) => {
        if (!cancelled && res.data?.success && res.data.data) {
          setRegistrationsAllowed(res.data.data.allowRegistrations !== false);
          setWorkspaceName(res.data.data.workspaceName || "");
        }
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, []);

  const {
    register,
    handleSubmit,
    formState: { errors }
  } = useForm({
    resolver: zodResolver(registerschema)
  });

  const onSubmit = async (data) => {
    setServerError("");
    setSuccessMsg("");
    setSubmitting(true);
    try {
      const response = await API.post("/api/auth/register", data);
      if (response.data?.success) {
        setSuccessMsg("Registered successfully! Redirecting to login...");
        setTimeout(() => navigate("/"), 1000);
      } else {
        setServerError(response.data?.message || "Registration failed");
      }
    } catch (error) {
      setServerError(
        error.response?.data?.message ||
          error.message ||
          "Unable to connect to server"
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white rounded-2xl shadow-xl border border-slate-200 p-8 space-y-6">
        <div className="text-center space-y-1">
          <h1 className="text-2xl font-bold text-slate-900">Create Account</h1>
          <p className="text-sm text-slate-500">
            {workspaceName ? `Register for ${workspaceName}` : "Register to save your profile in MongoDB"}
          </p>
        </div>

        {!registrationsAllowed && (
          <div className="bg-amber-50 border border-amber-300 text-amber-800 text-sm px-4 py-2.5 rounded-xl font-medium">
            New registrations are currently paused by Admin.
          </div>
        )}

        {serverError && (
          <div className="bg-red-50 border border-red-200 text-red-700 text-sm px-4 py-2.5 rounded-xl">
            {serverError}
          </div>
        )}
        {successMsg && (
          <div className="bg-emerald-50 border border-emerald-200 text-emerald-700 text-sm px-4 py-2.5 rounded-xl">
            {successMsg}
          </div>
        )}

        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div>
            <label htmlFor="name" className="block text-sm font-medium text-slate-700 mb-1">
              Full Name
            </label>
            <input
              id="name"
              type="text"
              placeholder="Enter your name (min 3 chars)"
              {...register("name")}
              className="w-full border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            {errors.name && (
              <p className="text-xs text-red-600 mt-1">{errors.name.message}</p>
            )}
          </div>

          <div>
            <label htmlFor="email" className="block text-sm font-medium text-slate-700 mb-1">
              Email Address
            </label>
            <input
              id="email"
              type="email"
              placeholder="Enter your email"
              {...register("email")}
              className="w-full border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            {errors.email && (
              <p className="text-xs text-red-600 mt-1">{errors.email.message}</p>
            )}
          </div>

          <div>
            <label htmlFor="password" className="block text-sm font-medium text-slate-700 mb-1">
              Password
            </label>
            <input
              id="password"
              type="password"
              placeholder="Minimum 8 characters"
              {...register("password")}
              className="w-full border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            {errors.password && (
              <p className="text-xs text-red-600 mt-1">{errors.password.message}</p>
            )}
          </div>

          <div>
            <label htmlFor="age" className="block text-sm font-medium text-slate-700 mb-1">
              Age
            </label>
            <input
              id="age"
              type="number"
              placeholder="18 or above"
              {...register("age")}
              className="w-full border border-slate-300 rounded-xl px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            {errors.age && (
              <p className="text-xs text-red-600 mt-1">{errors.age.message}</p>
            )}
          </div>

          <button
            type="submit"
            disabled={submitting || !registrationsAllowed}
            className="w-full bg-blue-600 hover:bg-blue-700 disabled:opacity-60 text-white font-semibold py-2.5 rounded-xl transition cursor-pointer"
          >
            {submitting ? "Registering..." : "Create Account"}
          </button>
        </form>

        <div className="text-center text-sm text-slate-600 space-y-2 pt-2 border-t border-slate-100">
          <p>
            Already have an account?{" "}
            <Link to="/" className="text-blue-600 font-semibold hover:underline">
              Sign In
            </Link>
          </p>
          <p className="flex justify-center gap-4">
            <Link to="/home" className="text-slate-500 hover:text-slate-800 text-xs">
              Open Home →
            </Link>
            <Link to="/tasks" className="text-slate-500 hover:text-slate-800 text-xs">
              Open Tasks Explorer →
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}

export default Register;
