"use client";
import Cookies from "js-cookie";
import Link from "next/link";
import { useRouter, usePathname } from "next/navigation";
import { useState } from "react";
import ConfirmModal from "../reusableComponents/ConfirmModal";

export default function Aside({ isOpen }: { isOpen: boolean }) {
  const [isLogoutModalOpen, setLogoutModalOpen] = useState(false);
  const router = useRouter();
  const pathname = usePathname();

  const handleLogout = () => {
    localStorage.clear(); // clear local storage
    Cookies.remove("token"); // remove token cookie
    Cookies.remove("role_id"); // optionally clear other auth cookies
    Cookies.remove("Admin");
    router.replace("/login"); // client-side redirect (no reload)
  };


  // Helper to check active link
  const isActive = (path: string) => pathname === path;

  return (
    <>
    <div>
      <aside
        className={`transition-all duration-300 ease-in-out fixed h-[100vh] bg-white shadow-lg p-5 ${
          isOpen ? "w-64" : "w-20"
        }`}
        id="sidebar"
      >
        <h2 className="flex justify-center items-center">
  <img
    src="/img/image (3).png"
    alt="logo"
    className={`transition-all duration-300 ${
      isOpen ? "w-14" : "w-12"
    }`}
  />
</h2>


        <nav className="mt-[40px]">
          <ul className="space-y-3">
            <li className="py-2">
              <Link
                href="/"
                className={`flex items-center gap-2 ${
                  isActive("/") ? "text-[#034A3D] font-bold" : "text-[#555555]"
                }`}
              >
                <img
                  src={isActive("/") ? "/img/dashboarda.png" : "/img/dashboardd.png"}
                  alt="Dashboard"
                 
                />
                {isOpen && <span>Dashboard</span>}
              </Link>
            </li>
            <li className="py-2">
              <Link
                href="/myappointments"
                className={`flex items-center gap-2 ${
                  isActive("/myappointments") ? "text-[#034A3D] font-bold" : "text-[#555555]"
                }`}
              >
                <img
                  src={
                    isActive("/myappointments")
                      ? "/img/appointmenta.png"
                      : "/img/fi_7322293.png"
                  }
                  alt="My Appointments"
                  
                />
                {isOpen && <span>My Appointments</span>}
              </Link>
            </li>
            <li className="py-2">
              <Link
                href="/my-profile"
                className={`flex items-center gap-2 ${
                  isActive("/my-profile") ? "text-[#034A3D] font-bold" : "text-[#555555]"
                }`}
              >
                <img
                  src={
                    isActive("/my-profile")
                      ? "/img/profilea.png"
                      : "/img/fi_1077114.png"
                  }
                  alt="Profile"
                 
                />
                {isOpen && <span>Profile</span>}
              </Link>
            </li>
            <li className="py-2">
              <button
              onClick={() => setLogoutModalOpen(true)}
              className={`flex items-center gap-2 ${
          isLogoutModalOpen==true  ? 'text-[#034A3D] font-bold' : 'text-[#555555]'
        }`}
            >
             {isLogoutModalOpen==true ?(
        <img src="/img/logouta.png" alt="Logout" className="w-5 h-5" />

        ):(
        <img src="/img/logout.png" alt="Logout" className="w-5 h-5" />

        )}
              {isOpen && <span>Logout</span>}
            </button>
            </li>
          </ul>
        </nav>
      </aside>
       <ConfirmModal
          isOpen={isLogoutModalOpen}
          onClose={() => setLogoutModalOpen(false)}
          onConfirm={handleLogout}
          title="Confirm Logout"
          message="Are you sure you want to logout?"
        />
      </div>
    </>
  );
}
