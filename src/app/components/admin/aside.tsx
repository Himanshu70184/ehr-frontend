"use client";

import Cookies from "js-cookie";
import Image from "next/image";
import Link from "next/link";
import { useRef } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState,useMemo } from "react";
import { fetchStaffPermissions } from "@/src/store/staffpermissions";
import { useAppSelector, useAppDispatch } from "@/src/hooks/hooks";
import { fetchRoles } from "@/src/store/roleSlice";
import ConfirmModal from "../reusableComponents/ConfirmModal";

export default function Aside({ isOpen }: { isOpen: any }) {
  const {permissions,status}:any=useAppSelector((state) => state.staffpermissions);
   const { roles}: any = useAppSelector((state) => state.roles);
  const dispatch = useAppDispatch();
 const [isLogoutModalOpen, setLogoutModalOpen] = useState(false);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const pathname = usePathname();
  const router = useRouter();
;
  const dropdownRef = useRef(null); // Step 1: create a ref
   useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !(dropdownRef.current as HTMLElement).contains(event.target as Node)
      ) {
        setIsDropdownOpen(false);
      }
    };

    if (isDropdownOpen) {
      document.addEventListener("mousedown", handleClickOutside);
    } else {
      document.removeEventListener("mousedown", handleClickOutside);
    }

    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, [isDropdownOpen]);
  const toggleDropdown = () => {
    setIsDropdownOpen(prev => !prev);
  };
useEffect(() => {

  dispatch(fetchStaffPermissions());
    dispatch(fetchRoles());

},[
dispatch
]);

if(status=="succeeded"){
console.log(permissions, "permissions");
}

const permissionforstaff=permissions;
console.log(permissionforstaff, "permissionforstaff");


// Create a roles mapping safely once roles are loaded
  const ROLES = useMemo(() => {
    if (!roles?.data) return {};
    const roleMap: any = {};
    for (const role of roles.data) {
      roleMap[role.role.toUpperCase()] = role._id;
    }
    return roleMap;
  }, [roles]);


    const roleId = Cookies.get("role_id") || "";
  const isAdmin = roleId === ROLES["ADMIN"];
 if (isAdmin) {
  // Set 'Admin' cookie with a 1-day expiration
  Cookies.set("Admin", "true", { expires: 1 });
}

  const handleLogout = () => {
     localStorage.clear(); // clear local storage
    Cookies.remove("token"); // remove token cookie
    Cookies.remove("role_id"); 
    Cookies.remove("Admin");// optionally clear other auth cookies
    router.replace("/login"); // client-side redirect (no reload)
  };
const isActive = (path: string) => pathname === path;

  // Use conditional styling to control the sidebar width
  return (
    <div>
    <aside
      className={`transition-all duration-300 ease-in-out fixed overflow-y-auto h-[95vh] bg-white  p-5 justify-center ${
        isOpen ? "w-64 h-[100vh] bg-white  p-5 " : "w-20" // Expand or collapse the sidebar
      }`}
      id="sidebar"
    >
      {isOpen ? (
         <div className="flex ms-10">
        {/* Logo */}
        <h2>
          <img
            className={`mx-auto transition-all duration-300 h-auto ${isOpen ? "w-12" : "w-7"}`} 
            src="/img/image (3).png"
            alt="logo"
          />
        </h2>
        {/* Sidebar Toggle Button (optional, if you need a toggle button inside the sidebar) */}
      </div>
      ):(
      <div className="flex ">
        {/* Logo */}
        <h2>
          <img
            className={`mx-auto transition-all duration-300 h-auto ${isOpen ? "w-12" : "w-12"}`}
            src="/img/image (3).png"
            alt="logo"
          />
        </h2>
        {/* Sidebar Toggle Button (optional, if you need a toggle button inside the sidebar) */}
      </div>
)}
      {/* Navigation */}
      <nav className={`mt-5  flex${isOpen ? "" : "text-center"}`}>
        <ul className="space-y-3">


          
          <li className="py-2">
            <Link
              href="/"
            className={`flex gap-2 font-bold ${
    isActive("/") ? "text-[#034A3D]" : "text-[#555555]"
  }`}
            >
              {isActive("/") ? (
                <img
                  className={`transition-all duration-300 `} // Adjust icon size
                  src="/img/dashboarda.png"
                  alt="Dashboard"
                />
              ) : (
              <img
                className={`transition-all duration-300 `} // Adjust icon size
                src="/img/dashboardd.png"
                alt="Dashboard"
              />
              )}
              {isOpen && <span>Dashboard</span>} {/* Conditionally display the text */}
            </Link>
          </li>
          
          <li className="py-2">
          <Link
  href="/appointments"
  className={`flex gap-2 font-bold ${
    isActive("/appointments") ? "text-[#034A3D]" : "text-[#555555]"
  }`}
>
  {isActive("/appointments") ? (
<img
                className={`transition-all duration-300 `}
                src="/img/appointmenta.png"
                alt="Appointments"
              />

  ):(
<img
                className={`transition-all duration-300 `}
                src="/img/appointmentd.png"
                alt="Appointments"
              />
              )}
              {isOpen && <span>Appointments</span>}
            </Link>
          </li>
         {(permissions?.doctor?.read || isAdmin) && (
  <li className="py-2">
    <Link
      href="/doctors"
      className={`flex gap-2 font-bold ${
        isActive("/doctors") ? "text-[#034A3D]" : "text-[#555555]"
      }`}
    >
      <img
        className="transition-all duration-300"
        src={
          isActive("/doctors") ? "/img/doctora.png" : "/img/doctord.png"
        }
        alt="Doctors"
      />
      {isOpen && <span>Doctors</span>}
    </Link>
  </li>
)}
 { isAdmin && (
          <li className="py-2">
            <Link href="/staff" className={`flex gap-2 font-bold ${
    isActive("/staff") ? "text-[#034A3D]" : "text-[#555555]"
  }`}>
    {isActive("/staff") ? (
<img
                className={`transition-all duration-300 `}
                src="/img/staffa.png"
                alt="Staff"
              />
    ):(
      <img
                className={`transition-all duration-300 `}
                src="/img/staffd.png"
                alt="Staff"
              />
    )}
              
              {isOpen && <span>Staff</span>}
            </Link> 
          </li>
 )}



  {(permissions?.user?.read || isAdmin) && (
          <li className="py-2">
            <Link href="/patients" className={`flex gap-2 font-bold ${
    isActive("/patients") ? "text-[#034A3D]" : "text-[#555555]"
  }`}>
    {isActive("/patients") ? (
<img
                className={`transition-all duration-300 `}
                src="/img/patienta.png"
                alt="Patients"
              />

    ):(
<img
                className={`transition-all duration-300 `}
                src="/img/patientd.png"
                alt="Patients"
              />

    )}
              
              {isOpen && <span>Patients</span>}
            </Link>
          </li>
  )}

 {(permissions?.notes?.read || isAdmin) && (

          <li className="py-2">
            <Link href="/tasks"  className={`flex gap-2 font-bold ${
    isActive("/tasks") ? "text-[#034A3D]" : "text-[#555555]"
  }`}>
        {isActive("/tasks") ? (
          <img
                className={`transition-all duration-300 `}
                src="/img/notea.png"
                alt="Tasks"
              />
        ):(
<img
                className={`transition-all duration-300 `}
                src="/img/noted.png"
                alt="Tasks"
              />
        )}
              
              {isOpen && <span>Task</span>}
            </Link>
          </li>
 )}
  {(permissions?.coupon?.read || isAdmin) && (
           <li className="py-2">
            <Link href="/coupon" className={`flex gap-2 font-bold ${
    isActive("/coupon") ? "text-[#034A3D]" : "text-[#555555]"
  }`}>
    {isActive("/coupon") ? (
 <img
                className={`transition-all duration-300 `}
                src="/img/coupona.png"
                alt="Coupon"
              />

    ):(
       <img
                className={`transition-all duration-300 `}
                src="/img/coupond.png"
                alt="Coupon"
              />
    )}
             
              {isOpen && <span>Coupons</span>}
            </Link>
          </li>
  )}
   {(permissions?.states?.read || isAdmin) && (
           <li className="py-2">
            <Link href="/states" className={`flex gap-2 font-bold ${
    isActive("/states") ? "text-[#034A3D]" : "text-[#555555]"
  }`}>
    {isActive("/states") ? (
 <img
                className={`transition-all duration-300 h-7`}
                src="/img/locationa.png"
                alt="states"
              />
    ):(
       <img
                className={`transition-all duration-300 h-7`}
                src="/img/locationd.png"
                alt="states"
              />
    )}
             
              {isOpen && <span>States</span>}
            </Link>
          </li>
   )}


{(permissions?.user?.read || isAdmin) && (
          <li className="py-2">
            <Link href="/leads" className={`flex gap-2 font-bold ${
    isActive("/leads") ? "text-[#034A3D]" : "text-[#555555]"
  }`}>
    {isActive("/leads") ? (
<img
                className={`transition-all duration-300 `}
                src="/img/patienta.png"
                alt="Leads"
              />

    ):(
<img
                className={`transition-all duration-300 `}
                src="/img/patientd.png"
                alt="Leads"
              />

    )}
              
              {isOpen && <span>Leads</span>}
            </Link>
          </li>
  )}






   <li className="py-2 ">

  {/* <li className="py-2 relative" ref={dropdownRef}> */}
  {/* <button
    onClick={toggleDropdown}
    className={`flex items-center gap-2 font-bold focus:outline-none ${
      isDropdownOpen ? "text-[#034A3D]" : "text-[#555555]"
    }`}
  >
    <img
      className="transition-all duration-300 h-7"
      src={isDropdownOpen ? "/img/settinga.png" : "/img/settingd.png"}
      alt="setting"
    />
    {isOpen && <span>Setting</span>}
  </button> */}


        <Link href="/setting" className={`flex gap-2 font-bold ${
    isActive("/setting") ? "text-[#034A3D]" : "text-[#555555]"
  }`}>
     {isActive("/setting") ? (
 <img
                className={`transition-all duration-300 h-7`}
                src="/img/settinga.png"
                alt="Settings"
              />
    ):(
       <img
                className={`transition-all duration-300 h-7`}
                src="/img/settingd.png"
                alt="Setting"
              />
    )}
         {isOpen && <span>Setting</span>}
        </Link>
     
</li>



          <li className="py-2">
            <button
              type="button"
               onClick={() => setLogoutModalOpen(true)}
             className={`flex gap-2 font-bold ${
          isLogoutModalOpen==true  ? 'text-[#034A3D] font-bold' : 'text-[#555555]'
        }`}
            >
              {isLogoutModalOpen==true ?(
        <img src="/img/logouta.png" alt="Logout" className="" />

        ):(
        <img src="/img/logout.png" alt="Logout" className=" " />

        )}
             
              {isOpen && <span className="font-bold">Logout</span>}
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
