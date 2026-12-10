import { BrowserRouter, Route, Routes } from "react-router-dom";
import Projects from "./pages/Projects";
import Team from "./pages/Team";
import Login from "./pages/Login";
import Tasks from "./pages/Tasks";
import Dashboard from "./pages/Dashboard";
import Register from "./pages/Register";
import Home from "./Home";
import Admin from "./pages/Admin/adminLayout";
import AdminDashboard from "./pages/Admin/dashboard";
import Details from "./pages/Admin/userdetails";
import Settings from "./pages/Admin/settings";
import AdminTeamsProjects from "./pages/Admin/teamsProjects";
function App(){
    return ( 
      <BrowserRouter>
        <Routes>
          <Route path="/" element={<Login/>}/>
          <Route path="/home" element={<Home/>}/>
          <Route path="/register" element={<Register/>} />
          <Route path="/projects" element={<Projects/>}/>
          <Route path="/teams" element={<Team/>}/>
          <Route path="/tasks" element={<Tasks/>}/>
          <Route path="/dashboard" element={<Dashboard/>}/>
          <Route path="/admin" element={<Admin/>}>
            <Route path="dashboard" element={<AdminDashboard/>}/>
            <Route path="userdetails" element={<Details/>}/>
            <Route path="teams-projects" element={<AdminTeamsProjects/>}/>
            <Route path="settings" element={<Settings/>}/>
          </Route>
        </Routes>
      </BrowserRouter>
    
    );
  }
export default App;