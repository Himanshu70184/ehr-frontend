"use client";

import Cookies from "js-cookie";
import { useRouter, usePathname } from "next/navigation";
import Link from "next/link";
import ConfirmModal from "../reusableComponents/ConfirmModal";
import { useState } from "react";

type AsideProps = {
  isOpen: boolean;
  className?: string;
};
export default function Aside({ isOpen, className }: AsideProps) {
  const router = useRouter();
  const pathname = usePathname();
  const [isLogoutModalOpen, setLogoutModalOpen] = useState(false);

  const handleLogout = () => {
    localStorage.clear(); // clear local storage
    Cookies.remove("token"); // remove token cookie
    Cookies.remove("role_id"); // optionally clear other auth cookies
    Cookies.remove("Admin");
    router.replace("/login"); // client-side redirect (no reload)
  };


  const linkClass = (path: string) =>
    `flex items-center gap-2 py-2 ${
      pathname === path ? "text-[#034A3D] font-bold" : "text-[#555555]"
    }`;

  return (
    <div>
    <aside
      className={`transition-all duration-300 ease-in-out fixed h-[100vh] bg-white shadow-lg p-5 ${
        isOpen ? "w-64" : "w-20"
      }`}
      id="sidebar"
    >
      <h2>
        <img  className={`mx-auto transition-all duration-300 ${
      isOpen ? "w-14" : "w-12"
    }`} src="/img/image (3).png" alt="logo" />
      </h2>

      <nav className="mt-[40px]">
        <ul className="space-y-3">
          <li>
            <Link href="/" className={linkClass("/")}>
             {pathname ==='/' ?(<>
              <img src="/img/dashboarda.png" alt="Dashboard" />
             </>)
             :(
              <>
              <img src="/img/dashboardd.png" alt="Dashboard" />
              </>
             )}
              {isOpen && <span>Dashboard</span>}
            </Link>
          </li>

          <li>
            <Link
              href="/my-appointments"
              className={linkClass("/my-appointments")}
            >
                 {pathname =='/my-appointments' ?(<>
               <img src="/img/appointmenta.png" alt="My Appointments" />

                 </>
                 ):(

               <img src="/img/appointmentd.png" alt="My Appointments" />

                 )}
              {isOpen && <span>My Appointments</span>}
            </Link>
          </li>

          <li>
            <Link href="/profile" className={linkClass("/profile")}>
                {pathname =='/profile' ?(
           <img src="/img/profilea.png" alt="Profile" />

                ):(
              <img src="/img/fi_1077114.png" alt="Profile" />

                )}
              {isOpen && <span>Profile</span>}
            </Link>
          </li>

          <li>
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
     {/* Logout Confirmation Modal */}
      <ConfirmModal
        isOpen={isLogoutModalOpen}
        onClose={() => setLogoutModalOpen(false)}
        onConfirm={handleLogout}
        title="Confirm Logout"
        message="Are you sure you want to logout?"
      />
    </div>
  );
}
