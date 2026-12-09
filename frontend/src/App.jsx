import { BrowserRouter, Route, Routes } from "react-router-dom";
import Projects from "./pages/Projects.jsx";
import Login from "./pages/Login.jsx";
import Tasks from "./pages/Tasks.jsx";
import Dashboard from "./pages/Dashboard.jsx";
import Register from "./pages/Register.jsx";
import Admin from "./pages/Admin/adminLayout.jsx";
import AdminDashboard from "./pages/Admin/dashboard.jsx";
import Details from "./pages/Admin/userdetails.jsx";
import Settings from "./pages/Admin/settings.jsx";
  function App() {
    
    return ( 
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Login/>}/>
          <Route path="/register" element={<Register />} />
          <Route path="/projects" element={<Projects/>}/>
          <Route path="/tasks" element={<Tasks/>}/>
          <Route path="/dashboard" element={<Dashboard/>}/>
          <Route path="/admin" element={<Admin/>}>
            <Route path="dashboard" element={<AdminDashboard/>}/>
            <Route path="userdetails" element={<Details/>}/>
            <Route path="settings" element={<Settings/>}/>
          </Route>
        </Routes>
      </BrowserRouter>
    
    );
  }

  export default App
  ;