"use client";
import { useRouter } from 'next/navigation';
import Cookies from 'js-cookie';
export default function StaffDashboard(){
    const router = useRouter();
   
    const handleLogout=async()=>{
       
        Cookies.remove('token'); 
        router.push('/login');

    }
    return(
        <>
        <h3>Staff Dashboard</h3>
        <button onClick={handleLogout} className="px-4 py-2 bg-blue-500 text-white font-semibold rounded-lg hover:bg-blue-600 focus:outline-none focus:ring-2 focus:ring-blue-500">Logout</button>
        </>
    )
}