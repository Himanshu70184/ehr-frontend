"use client"
import { useState } from "react";
import Aside from "../components/doctor/aside"
import Header from "../components/doctor/header";
import userRedirect from '@/src/app/service/useAuthRedirect';
import useAutoLogout from '@/src/hooks/useAutoLogout'; // <-- Import the hook
export default function DoctorLayout({ children }: { children: React.ReactNode }) {
  useAutoLogout(); // <-- Enable auto logout
         const [isSidebarOpen, setIsSidebarOpen] = useState<any>(true);
           const toggleSidebar = () => {
  setIsSidebarOpen(!isSidebarOpen);
};
    return (
        <div className="flex h-screen ">
                 {/* <!-- Sidebar --> */}
                  <Aside isOpen={isSidebarOpen}/>
                 <div className={`flex-1 flex flex-col h-[100vh] transition-all duration-300 ${isSidebarOpen ? 'ml-64' : 'ml-16'}`}>
                                 <Header toggleSidebar={toggleSidebar} />
            {children}
        </div>
        </div>
    );
    }


