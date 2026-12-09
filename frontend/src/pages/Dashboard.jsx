import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
//import API from "../components/api";

function Dashboard() {
    const location = useLocation();
    const[userdata, setUserdata] = useState("");
    // function displaydata(){
    //     setUserdata(location.state);
    //     console.log(userdata)
    // } 
    
    useEffect(()=>{
        setUserdata(location.state);
    },[])
    
    const checkendpoint = async ()=>{
        
    }

    return ( 
        <>
            <div>{userdata.name}</div>
            <div>{userdata.password}</div>
            <button onClick={checkendpoint}>click me</button>
        </>
     );
}

export default Dashboard;