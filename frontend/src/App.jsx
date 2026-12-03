
import { BrowserRouter, Route, Routes } from "react-router-dom";
import Projects from "./pages/projects";
import Tasks from "./pages/tasks";
import dashboard from "../pages/dashboard";
import register from "../pages/register";
import Admin from "./pages/Admin/adminLayout";
import AdminDashboard from "../pages/Admin/dashboard";
import UserDetails from "./pages/Admin/userdetails";
import Settings from "./pages/Admin/settings";

import Login from "../pages/login";

function App() {

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<register />} />
        <Route path="/projects" element={<Projects />} />
        <Route path="/tasks" element={<Tasks />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/admin" element={<Admin />}>
          <Route path="dashboard" element={<dashboard />} />
          <Route path="userdetails" element={<UserDetails />} />
          <Route path="settings" element={<Settings />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;