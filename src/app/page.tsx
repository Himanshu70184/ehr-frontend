// "use client";

// import { useEffect, useState, useMemo } from "react";
// import AdminDashboard from "./dashboard/admin-dashboard";
// import UserDashboard from "./dashboard/user-dashboard";
// import DoctorDashboard from "./dashboard/doctor-dashboard";
// import Cookies from "js-cookie";
// import { useAppSelector, useAppDispatch } from "@/src/hooks/hooks";
// import { fetchRoles } from "@/src/store/roleSlice";
// import { fetchAdminAppointment } from "../store/admindashboardSlice";
// import { useRouter } from "next/navigation";





// // import DoctorDashboard from "./doctor/page";
// import Login from "./login/page";
// import { fetchStaffPermissions } from "@/src/store/staffpermissions";
// export default function Home() {
//   const [userDetails, setUserDetails] = useState<any>(null);
//   const [roleId, setRoleId] = useState<number | null>(null);
//   const router = useRouter();
//   const dispatch = useAppDispatch();
 

  
//   const { roles, status, error }: any = useAppSelector((state) => state.roles);

//   // Fetch roles on mount
//   useEffect(() => {
//     dispatch(fetchRoles());
//    dispatch(fetchAdminAppointment()) 
//    dispatch(fetchStaffPermissions())
//     // dispatch(fetchAppointments(1));
//   }, [dispatch]);

//   // Get user data and role ID from localStorage
//   useEffect(() => {
//     const token = Cookies.get("token");
//     if (!token) {
//       router.replace("/login");
//       return;
//     }

//     const data = localStorage.getItem("data");
//     if (data) {
//       const parsedData = JSON.parse(data);
//       setUserDetails(parsedData);
//       setRoleId(parsedData.role_id);
//     }
//   }, []);



//   // Create a roles mapping safely once roles are loaded
//   const ROLES = useMemo(() => {
//     if (!roles?.data) return {};
//     const roleMap: any = {};
//     for (const role of roles.data) {
//       roleMap[role.role.toUpperCase()] = role._id;
//     }
//     return roleMap;
//   }, [roles]);


//   switch (roleId) {
//     case ROLES.ADMIN:
//       return <AdminDashboard />;
//     case ROLES.USER:
//       return <UserDashboard />;
//     case ROLES.DOCTOR:
//     return <DoctorDashboard/>;

//     case ROLES.STAFF:
//       return <AdminDashboard />;
//     default:
//       return <div></div>;
//   }
// }


"use client";

import { useEffect, useState, useMemo, useRef } from "react";
import AdminDashboard from "./dashboard/admin-dashboard";
import UserDashboard from "./dashboard/user-dashboard";
import DoctorDashboard from "./dashboard/doctor-dashboard";
import Cookies from "js-cookie";
import { useAppSelector, useAppDispatch } from "@/src/hooks/hooks";
import { fetchRoles } from "@/src/store/roleSlice";
import { fetchAdminAppointment } from "../store/admindashboardSlice";
import { useRouter } from "next/navigation";
import { fetchStaffPermissions } from "@/src/store/staffpermissions";

export default function Home() {
  const [userDetails, setUserDetails] = useState<any>(null);
  const [roleId, setRoleId] = useState<number | null>(null);
  const router = useRouter();
  const dispatch = useAppDispatch();
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);

  const { roles, status, error }: any = useAppSelector((state) => state.roles);

  // Fetch roles
  useEffect(() => {
    dispatch(fetchRoles());
    dispatch(fetchAdminAppointment());
    dispatch(fetchStaffPermissions());
  }, [dispatch]);

  // Get user token and data
  useEffect(() => {
    const token = Cookies.get("token");
    if (!token) {
      router.replace("/login");
      return;
    }

    const data = localStorage.getItem("data");
    if (data) {
      const parsedData = JSON.parse(data);
      setUserDetails(parsedData);
      setRoleId(parsedData.role_id);
    }

    // Set up inactivity logout
    startInactivityTimer();

    // Add activity event listeners
    const events = ["mousemove", "keydown", "click", "scroll", "touchstart"];
    events.forEach((event) =>
      window.addEventListener(event, resetInactivityTimer)
    );

    // Cleanup on unmount
    return () => {
      events.forEach((event) =>
        window.removeEventListener(event, resetInactivityTimer)
      );
      clearTimeout(timeoutRef.current!);
    };
  }, []);

  // Inactivity Timer Functions
  const startInactivityTimer = () => {
    clearTimeout(timeoutRef.current!);
    timeoutRef.current = setTimeout(() => {
      handleLogout();
    }, 10 * 60 * 1000); // 10 minutes
  };

  const resetInactivityTimer = () => {
    startInactivityTimer();
  };

  const handleLogout = () => {
    Cookies.remove("token");
    localStorage.clear();
    router.replace("/login");
  };

  const ROLES = useMemo(() => {
    if (!roles?.data) return {};
    const roleMap: any = {};
    for (const role of roles.data) {
      roleMap[role.role.toUpperCase()] = role._id;
    }
    return roleMap;
  }, [roles]);

  switch (roleId) {
    case ROLES.ADMIN:
      return <AdminDashboard />;
    case ROLES.USER:
      return <UserDashboard />;
    case ROLES.DOCTOR:
      return <DoctorDashboard />;
    case ROLES.STAFF:
      return <AdminDashboard />;
    default:
      return <div>Loading...</div>;
  }
}
