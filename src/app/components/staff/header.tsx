"use client"
import { useRouter } from 'next/navigation';
import Cookies from 'js-cookie';
import { useState, useEffect, useRef } from 'react';

export default function StaffHeader() {
  const [userDetails, setUserDetails] = useState<any>(null);
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const dropdownRef:any = useRef(null);
  const router = useRouter();

  useEffect(() => {
    const data: any = localStorage.getItem("data");
    const profileData = JSON.parse(data);
    setUserDetails(profileData);

    // Close dropdown on outside click
    const handleClickOutside = (event: any) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsDropdownOpen(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleLogout = async () => {
     localStorage.clear(); // clear local storage
    Cookies.remove('token');
    router.replace('/login');


  };

  return (
    <>
      {userDetails && (
        <header className="bg-white shadow-md py-4 px-6 flex justify-between items-center">
          <div className="flex items-center space-x-4">
            <button id="menu-btn" className="text-gray-700 text-3xl">&#9776;</button>
            <div className="relative">
              <input type="text" placeholder="Search"
                className="lg:w-[380px] pl-10 pr-4 py-2 rounded-md bg-[#F8F8F8] text-sm border border-[#E0E0E0] text-gray-700 focus:outline-none focus:ring-2 focus:ring-[#E0E0E0]" />
              <svg className="w-4 h-4 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500" fill="currentColor"
                viewBox="0 0 20 20">
                <path fillRule="evenodd"
                  d="M12.9 14.32a8 8 0 111.41-1.41l4.29 4.3a1 1 0 01-1.42 1.4l-4.28-4.29zm-4.9-.82a6 6 0 100-12 6 6 0 000 12z"
                  clipRule="evenodd" />
              </svg>
            </div>
          </div>

         <div className="flex items-center space-x-8 relative">
            <span className="relative">
              <img src="/img/icon.png" alt="User" className="w-7 h-7 rounded-full" />
<span className="absolute -top-1 -right-1 text-white w-4 h-4 flex items-center justify-center bg-[#E53935] text-[10px] rounded-full">
  6
</span>
            </span>

            {/* Profile with Dropdown */}
            <div className="relative" ref={dropdownRef}>
              <div
                className="flex items-center space-x-4 cursor-pointer"
                onClick={() => setIsDropdownOpen(!isDropdownOpen)}
              >
                <img src="/img/fi_1077114.png" alt="User" className="p-4 bg-[#E0E0E0] rounded-full" />
                <div>
                  <span className="text-[#404040] text-sm font-bold">{userDetails.name}</span>
                  {/* <p className="text-xs">Admin</p> */}
                </div>
              </div>

              {isDropdownOpen && (
                <div className="absolute right-0 mt-2 w-40 bg-white shadow-lg rounded-md z-50">
                  <button
                    onClick={handleLogout}
                    className="block w-full text-left px-4 py-2 text-sm text-[#034A3D] hover:bg-gray-300 "
                  >
                    Logout
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>
      )}
    </>
  );
}
