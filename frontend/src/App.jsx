
import Dashboard from '../src/pages/dashboard'

import Login from '../src/pages/login'
import Projects from '../src/pages/projects'
import './App.css'
import { BrowserRouter, Route, Routes } from 'react-router-dom'
import Register from './pages/register'
import AdminLayout from './pages/Admin/adminLayout'
import AdminDashboard from './pages/Admin/dashboard'
import AdminSettings from './pages/Admin/settings'
import UserDetails from './pages/Admin/userdetails'
function App() {
  return (
    <BrowserRouter>
    <Routes>
      <Route path ="/" element={<Login/>}/>
      <Route path ="/Login" element={<Login/>}/>
      <Route path ="/Projects" element={<Projects/>}/>
      <Route path ="/Dashboard" element={<Dashboard/>}/>
      <Route path ="/Register" element={<Register/>}/>
      <Route path="/Admin" element={<AdminLayout />}>
      <Route path="admindashboard" element={<AdminDashboard />} />
      <Route path="settings" element={<AdminSettings />} />
      <Route path="userdetails" element={<UserDetails />} />
      </Route>
    </Routes>
    </BrowserRouter>
  )
}
export default App