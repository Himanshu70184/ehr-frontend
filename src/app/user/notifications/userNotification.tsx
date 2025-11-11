// pages/notifications.tsx
"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { GetNotification, SeenNotification } from "../../service/config.service"; // Adjust based on your service
import Link from "next/link";
import Aside from '@/src/app/components/client/aside';
import Header from '@/src/app/components/client/header';
import { formatToUS } from "@/src/utils/dateHelpers";


const UserNotificationsPage = () => {
  const [notifications, setNotifications] = useState<any[]>([]);
  const [userId, setUserId] = useState<string | null>(null);
  const [loading, setLoading] = useState<boolean>(true); // To track loading state
  const router = useRouter();
    const [isSidebarOpen, setIsSidebarOpen] = useState<any>(true);

  // Fetch notifications when component mounts
  useEffect(() => {
    const data = localStorage.getItem("data");
    if (data) {
      try {
        const parsedData = JSON.parse(data);
        const id = parsedData?._id;
        if (id) {
          setUserId(id);
          fetchNotifications(id);

        }
      } catch (err) {
        console.error("Failed to parse localStorage data:", err);
      }
    }
  }, []);

  // Fetch notifications from the backend
  const fetchNotifications = async (id: any) => {
    setLoading(true); // Start loading
    try {
      const response = await GetNotification(id);
      setNotifications(response?.data || []);
      console.log("notificationData",response)
    } catch (error) {
      console.error("Error fetching notifications:", error);
    } finally {
      setLoading(false); // End loading
    }
  };

  // Mark notification as seen
  const markAsSeen = async (notificationId: string) => {
    try {
      const response = await SeenNotification(notificationId); // API call to mark as seen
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

  // Back button navigation
  const goBack = () => {
    router.back();
  };
  const [width, setWidth] = useState(typeof window !== 'undefined' ? window.innerWidth : 0);

useEffect(() => {
  const handleResize = () => setWidth(window.innerWidth);
  window.addEventListener('resize', handleResize);
  return () => window.removeEventListener('resize', handleResize);
}, []);
  const toggleSidebar = () => {
        setIsSidebarOpen(!isSidebarOpen);
    };
  return (
    <>
    <div className="  " >
       {width > 768 ?(
    <>
      <Aside isOpen={isSidebarOpen} />
          <div className={`flex-1 flex flex-col h-[100vh] transition-all duration-300 ${isSidebarOpen ? 'ml-64' : 'ml-16'}`}>
  
   <Header toggleSidebar={toggleSidebar} />
    <div className="flex justify-between items-center py-6 border-b border-b-[#D9D9D9] px-7">
        <div className="flex flex-col space-y-2">
          <h2 className="text-2xl text-[#034A3D]">Notifications</h2>
          <p className="text-sm text-[#333333]">Dashboard &gt; Notifications</p>
          
        </div>
      </div>
<main className="flex-1 p-6 pt-0 mt-6">
        {/* Back Button */}
        {/* <button
          onClick={goBack}
          className="text-blue-500 mb-4 inline-flex items-center gap-2"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M14 7l-7 7 7 7"></path>
          </svg>
          Back
        </button> */}

        {/* Loading Spinner */}
        {loading ? (
          <div className="text-center text-gray-500">Loading notifications...</div>
        ) : (
          <div className="space-y-4">
            {notifications.length === 0 ? (
              <div className="text-gray-500">No new notifications.</div>
            ) : (
              notifications.map((note) => (
               
                <div
                  key={note._id}
                  className={`p-4 rounded-md shadow-sm border ${note.seen ? "bg-gray-100" : "bg-white"}`}
                  onClick={() => router.push(`/my-appointments/${note.route}`)} // Mark as seen when clicked
                >
                    
                  <h2 className="font-semibold text-lg text-gray-800">{note.heading || "No Title"}</h2>
                  <p className="text-sm text-gray-600">{note.message || "No Message"}</p>
                 <p className="text-xs text-gray-500 mt-1">
  {new Date(note.createdAt).toLocaleString("en-US", {
    year: "numeric",
    month: "numeric",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
  })}
</p>

                  {/* </Link> */}
                </div>
              
              ))
            )}
          </div>
        )}
        </main>
        </div>
   </>
   ):(
<>
<Header toggleSidebar={toggleSidebar} />
 <div className="flex justify-between items-center py-6 border-b border-b-[#D9D9D9] px-7">
        <div className="flex flex-col space-y-2">
          <h2 className="text-xl md:text-xl text-[#034A3D]">Notifications</h2>
          <p className="text-sm text-[#333333]">Dashboard &gt; Notifications</p>
          
        </div>
      </div>
      <main className="flex-1 p-6 pt-0 mt-6">
        {/* Back Button */}
        {/* <button
          onClick={goBack}
          className="text-blue-500 mb-4 inline-flex items-center gap-2"
        >
          <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M14 7l-7 7 7 7"></path>
          </svg>
          Back
        </button> */}
        {/* Loading Spinner */}
        {loading ? (
          <div className="text-center text-gray-500">Loading notifications...</div>
        ) : (
          <div className="space-y-4">
            {notifications.length === 0 ? (
              <div className="text-gray-500">No new notifications.</div>
            ) : (
              notifications.map((note) => (
                <div
                  key={note._id}
                  className={`p-4 rounded-md shadow-sm border cursor-pointer ${note.seen ? "bg-gray-100" : "bg-white"}`}
                  onClick={() => router.push(`/my-appointments/${note.route}`)} // Mark as seen when clicked
                >
                  
                  <h2 className="font-semibold text-base text-gray-800">{note.heading || "No Title"}</h2>
                  <p className="text-sm text-gray-600">{note.message || "No Message"}</p>
                  <p className="text-xs text-gray-500 mt-1">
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
            )}
          </div>
        )}
        </main>
        
</>

   )}
    
        </div>
   </>
  );
};

export default UserNotificationsPage;
