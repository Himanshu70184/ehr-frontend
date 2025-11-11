"use client"
import { useRouter } from 'next/navigation';
import Cookies from 'js-cookie';
import { useState, useRef, useEffect } from 'react';
import { GetNotification, SeenNotification } from '../../service/config.service';
import ConfirmModal from "../reusableComponents/ConfirmModal";

export default function Header({ toggleSidebar }: { toggleSidebar: () => void }) {
  const router = useRouter();
  const [dropdownOpen, setDropdownOpen] = useState(false);
  const dropdownRef: any = useRef(null);
  const [userDetails, setUserDetails] = useState<any>(null);
  const [userId, setUserId] = useState<string | null>(null);
  const [notifications, setNotifications] = useState<any[]>([]);
  const [notificationOpen, setNotificationOpen] = useState(false);
  const notificationRef: any = useRef(null);
 const [isLogoutModalOpen, setLogoutModalOpen] = useState(false);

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


  return (
    <>
      {userDetails && (
        <header className="bg-white shadow-md py-4 px-6 flex justify-between items-center">
          <button
    id="menu-btn"
    className="text-gray-700 text-3xl"
    aria-label="Open menu"
      onClick={toggleSidebar}
  >
    &#9776;
  </button>
          <div className="flex items-center space-x-8">
            <div className="relative" ref={notificationRef}>
              <button
                onClick={() => setNotificationOpen(!notificationOpen)}
                className="relative focus:outline-none"
              >
                <img src="/img/notification12.png" alt="Notifications" className="w-7 h-7 rounded-full" />
                {notifications.filter(notification => !notification.seen).length > 0 && (
                  <span className="absolute -top-1 -right-1 text-white w-4 h-4 flex items-center justify-center bg-[#E53935] text-[10px] rounded-full">
                    {notifications.filter(notification => !notification.seen).length}
                  </span>
                )}
              </button>

              {notificationOpen && (
                <div className="absolute right-0 mt-2 w-80 bg-white border rounded-md shadow-lg z-50 max-h-86 overflow-y-auto" style={{maxHeight:200}}>
                 <div className='flex justify-between'>
                  <div className="p-4 border-b font-semibold">
                    Notifications</div>
                   <div className="p-4 text-sm text-blue-500 cursor-pointer" onClick={goToNotificationsPage}>
                    View All
                  </div>
                  </div>
                  {notifications.length > 0 ? (
                    // Show the latest two notifications
                    notifications.slice(0, 10).map((note, index) => (
                      <div
                        key={index}
                        className={`px-4 py-2 hover:bg-gray-100 text-sm border border-b ${note.seen ? 'bg-gray-100' : ''}`}
                        onClick={() => {
                          markAsSeen(note._id); // Mark notification as seen on click
                          goToNotificationsPage(); // Navigate to the notifications page
                        }}
                      >
                        <p className="font-bold">{note.heading || "No Title"}</p>
                        <p className="">{note.message || "No Title"}</p>
                        <p className="text-xs text-gray-500">
                          
                        {new Date(note.createdAt).toLocaleString("en-US", {
    year: "numeric",
    month: "numeric",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  })}
                          </p>
                      </div>
                    ))
                  ) : (
                    <div className="px-4 py-2 text-sm text-gray-500">No new notifications</div>
                  )}
                
                </div>
              )}
            </div>

            {/* Profile section */}
            <div className="" ref={dropdownRef}>
              <div
                onClick={() => setDropdownOpen(!dropdownOpen)}
                className="flex items-center space-x-4 cursor-pointer"
              >
                <img src="/img/fi_1077114.png" alt="User" className="p-2 bg-[#E0E0E0] rounded-full" />
                <button className="text-[#404040] font-bold">{userDetails.name}</button>
              </div>

              {/* Dropdown */}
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
    </>
  );
}
