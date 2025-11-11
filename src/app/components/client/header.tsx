"use client"
import { useRouter } from 'next/navigation';
import Cookies from 'js-cookie';
import { useState, useRef, useEffect } from 'react';
import { GetNotification, SeenNotification } from '../../service/config.service';
import Link from 'next/link';
import ConfirmModal from "../reusableComponents/ConfirmModal";
import { usePathname } from 'next/navigation';


export default function Header({ toggleSidebar }: { toggleSidebar: () => void }) {
  const router = useRouter();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef: any = useRef(null);
  const [userDetails, setUserDetails] = useState<any>(null);
  const [userId, setUserId] = useState<string | null>(null);
  const [notifications, setNotifications] = useState<any[]>([]);
  const [notificationOpen, setNotificationOpen] = useState(false);
  const notificationRef: any = useRef(null);
 const [sidebarModelOpen, setSidebarModelOpen] = useState(false);
 const [isLogoutModalOpen, setLogoutModalOpen] = useState(false);
const pathname = usePathname();

  useEffect(() => {
    const data: string | null = localStorage.getItem("data");

    if (data) {
      try {
        const parsedData: any = JSON.parse(data);
        const id: any = parsedData?._id;
        if (id) {
          setUserId(id);
        }
      } catch (err) {
        console.error("Failed to parse localStorage data:", err);
      }
    }
  }, []);

  useEffect(() => {
    const fetchNotifications = async (id: any) => {
      try {
        const response = await GetNotification(id);
        console.log("Notification response:", response);
        setNotifications(response?.data || []);
      } catch (error) {
        console.error("Error fetching notifications:", error);
      }
    };

    if (userId) {
      fetchNotifications(userId);
    }
  }, [userId]);



const [width, setWidth] = useState(typeof window !== 'undefined' ? window.innerWidth : 0);

useEffect(() => {
  const handleResize = () => setWidth(window.innerWidth);
  window.addEventListener('resize', handleResize);
  return () => window.removeEventListener('resize', handleResize);
}, []);



  // Mark notification as seen
  const markAsSeen = async (notificationId: string) => {
    try {
      const response = await SeenNotification(notificationId); // Assuming this API marks notification as seen
      if (response.success) {
        setNotifications((prevNotifications) =>
          prevNotifications.map((notification) =>
            notification._id === notificationId
              ? { ...notification, seen: true }
              : notification
          )
        );
      }
    } catch (error) {
      console.error("Error marking notification as seen:", error);
    }
  };

   const handleLogout = () => {
    localStorage.clear(); // clear local storage
    Cookies.remove("token"); // remove token cookie
    Cookies.remove("role_id"); // optionally clear other auth cookies
    Cookies.remove("Admin");
    router.replace("/login"); // client-side redirect (no reload)
  };


  // Navigate to the notification page
  const goToNotificationsPage = () => {
    router.push('/notifications'); // Assuming '/notifications' is your notification page route
  };

  // Close dropdown when clicking outside
  useEffect(() => {
    const data: any = localStorage.getItem("data");
    const profileData = JSON.parse(data);
    setUserDetails(profileData);

    const handleClickOutside = (event: any) => {
      if (
        dropdownRef.current && !dropdownRef.current.contains(event.target)
      ) {
        setDropdownOpen(false);
      }

      if (
        notificationRef.current && !notificationRef.current.contains(event.target)
      ) {
        setNotificationOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

const handleCloseSidebar = () => {
  setSidebarModelOpen(false);
};



  return (
    <>
      {userDetails && (
      <header className="bg-white shadow-md py-4 px-4 sm:px-6 flex flex-wrap items-center justify-between gap-4">
  {/* Hamburger (shown only on mobile) */}


{width<=768 ? (<>
<button
    id="menu-btn"
    className="text-gray-700 text-xl"
    aria-label="Open menu"
 onClick={() => setSidebarModelOpen(true)}
  >
    &#9776;
  </button>

</>):(
  <>
  <button
    id="menu-btn"
    className="text-gray-700 text-3xl"
    aria-label="Open menu"
      onClick={toggleSidebar}
  >
    &#9776;
  </button>
  
  
  </>
)}




  

  <div className="flex items-center space-x-4 ml-auto">
    {/* Notification Bell */}
    <div className="" ref={notificationRef}>
      <button
        onClick={() => setNotificationOpen(!notificationOpen)}
        className="relative focus:outline-none"
      >
        <img src="/img/notification12.png" alt="Notifications" className="h-5 w-5 md:w-7 md:h-7 rounded-full" />
        {notifications.filter(notification => !notification.seen).length > 0 && (
          <span className="absolute -top-1 -right-1 text-white w-3 h-3 md:w-4 md:h-4 flex items-center justify-center bg-[#E53935] text-[10px] rounded-full">
            {notifications.filter(notification => !notification.seen).length}
          </span>
        )}
      </button>

    {notificationOpen && (
  <div
    className={`
      bg-white border rounded-md shadow-lg z-50
      max-h-80 overflow-y-auto

      w-72 max-w-[90vw] sm:w-80

      fixed top-20 
      left-1/2 transform -translate-x-1/2

      sm:left-auto sm:right-4 sm:transform-none
    `}
    style={{ maxHeight: '320px' }}
  >
     <div className='flex justify-between'>
                  <div className="p-4 border-b font-semibold">
                    Notifications</div>
                   <div className="p-4 text-sm text-blue-500 cursor-pointer" onClick={goToNotificationsPage}>
                    View All
                  </div>
                  </div>
    {notifications.length > 0 ? (
      notifications.slice(0, 10).map((note, index) => (
        <div
          key={index}
          className={`px-4 py-2 hover:bg-gray-100 text-sm border-b cursor-pointer ${
            note.seen ? 'bg-gray-100' : ''
          }`}
          onClick={() => {
            markAsSeen(note._id);
            goToNotificationsPage();
          }}
        >
          <p className="font-bold">{note.heading || 'No Title'}</p>
          <p>{note.message || 'No Message'}</p>
          <p className="text-xs text-gray-500">{new Date(note.createdAt).toLocaleString("en-US", {
    year: "numeric",
    month: "numeric",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  })}</p>
        </div>
      ))
    ) : (
      <div className="px-4 py-2 text-sm text-gray-500 text-center">No new notifications</div>
    )}
  
  </div>
)}


    </div>

    {/* Profile Dropdown */}
    <div className="" ref={dropdownRef}>
      <div
        onClick={() => setDropdownOpen(!dropdownOpen)}
        className="flex items-center space-x-2 cursor-pointer"
      >
        <img src="/img/fi_1077114.png" alt="User" className="p-2 bg-[#E0E0E0] rounded-full  w-7 h-7  md:w-10 md:h-10   mb-2" />
        <span className="text-[#404040] font-bold">
          {userDetails.first_name}
        </span>
      </div>

      {dropdownOpen && (
        <div className="absolute right-0 mt-2 w-40 bg-white border rounded-md shadow-lg z-50">
          <button
            onClick={() => setLogoutModalOpen(true)}
            className="block w-full text-left px-4 py-2 text-sm text-[#034A3D] hover:bg-gray-200"
          >
            Logout
          </button>
        </div>
      )}
    </div>
  </div>
   {/* Logout Confirmation Modal */}
      <ConfirmModal
        isOpen={isLogoutModalOpen}
        onClose={() => setLogoutModalOpen(false)}
        onConfirm={handleLogout}
        title="Confirm Logout"
        message="Are you sure you want to logout?"
      />
</header>

      )}




{sidebarModelOpen && (
  <>
    {/* Overlay background */}
    <div 
      className="fixed inset-0 bg-black bg-opacity-50 z-40"
      onClick={handleCloseSidebar} // Close when clicking outside sidebar
    />

    <aside
      className="fixed top-0 left-0 h-[100vh] w-60 bg-white shadow-lg p-5 z-50 transition-all duration-300 ease-in-out overflow-y-auto"
      id="sidebar"
    >
      {/* Close Button */}
      <button
        onClick={handleCloseSidebar}
        className="absolute top-4 right-4 text-gray-600 hover:text-gray-900 text-2xl font-bold"
        aria-label="Close sidebar"
      >
        &times; {/* This is the "X" */}
      </button>

      <h2>
        <img className="mx-auto w-10 h-10" src="/img/image (3).png" alt="logo"  />
      </h2>

     <nav className="mt-10">
  <ul className="space-y-3">
    <li className="py-2">
      <Link
        href="/"
        className={`flex items-center gap-2 ${
          pathname === '/' ? 'text-[#034A3D] font-bold' : 'text-[#555555]'
        }`}
      >
        <img
          src={pathname === '/' ? '/img/dashboarda.png' : '/img/dashboardd.png'}
          alt="Dashboard"
          className="w-5 h-5"
        />
        <span className="text-sm">Dashboard</span>
      </Link>
    </li>

    <li className="py-2">
      <Link
        href="/my-appointments"
        className={`flex items-center gap-2 ${
          pathname === '/my-appointments' ? 'text-[#034A3D] font-bold' : 'text-[#555555]'
        }`}
      >
        <img
          src={pathname === '/my-appointments' ? '/img/appointmenta.png' : '/img/fi_7322293.png'}
          alt="My Appointments"
          className="w-5 h-5"
        />
        <span className="text-sm">My Appointments</span>
      </Link>
    </li>

    <li className="py-2">
      <Link
        href="/profile"
        className={`flex items-center gap-2 ${
          pathname === '/profile' ? 'text-[#034A3D] font-bold' : 'text-[#555555]'
        }`}
      >
        <img
          src={pathname === '/profile' ? '/img/profilea.png' : '/img/fi_1077114.png'}
          alt="Profile"
          className="w-5 h-5"
        />
        <span className="text-sm">Profile</span>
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
        <span className="text-sm">Logout</span>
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
  </>
)}








    </>
  );
}
  // <aside
  //     className={`transition-all duration-300 ease-in-out fixed h-[100vh] bg-white shadow-lg p-5  ${
  //       isOpen ? "w-64" : "w-20"
  //     }`   }
  //     id="sidebar"
  //   >
  //     <h2>
  //       <img className="mx-auto" src="/img/Group 9.svg" alt="logo" />
  //     </h2>

  //     <nav className="mt-[92px]">
  //       <ul className="space-y-3">
  //         <li className="py-2">
  //           <Link href="/" className="font-bold text-[#034A3D] flex items-center gap-2">
  //             <img src="/img/dashboarda.png" alt="Dashboard" />
  //             {isOpen && <span>Dashboard</span>}
  //           </Link>
  //         </li>

  //         <li className="py-2">
  //           <Link href="/my-appointments" className="flex items-center gap-2 text-[#555555]">
  //             <img src="/img/fi_7322293.png" alt="My Appointments" />
  //             {isOpen && <span>My Appointments</span>}
  //           </Link>
  //         </li>

  //         <li className="py-2">
  //           <Link href="/profile" className="flex items-center gap-2 text-[#555555]">
  //             <img src="/img/fi_1077114.png" alt="Profile" />
  //             {isOpen && <span>Profile</span>}
  //           </Link>
  //         </li>

  //         <li className="py-2">
  //           <button onClick={handleLogout} className="flex items-center gap-2 text-[#555555]">
  //             <img src="/img/logout.png" alt="Logout" />
  //             {isOpen && <span>Logout</span>}
  //           </button>
  //         </li>
  //       </ul>
  //     </nav>
  //   </aside>