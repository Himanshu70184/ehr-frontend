"use client";

import { useEffect, useState, useMemo } from "react";
import Cookies from "js-cookie";
import { useAppSelector, useAppDispatch } from "@/src/hooks/hooks";
import { fetchRoles } from "@/src/store/roleSlice";
import { useRouter } from "next/navigation";
import { fetchStaffPermissions } from "@/src/store/staffpermissions";
import AdminNotificationsPage from "../admin/notifications/adminNotification";
import UserNotificationsPage from "../user/notifications/userNotification";
import DoctorNotificationsPage from "../doctor/notifications/doctorNotification";
export default function Home() {
  const [userDetails, setUserDetails] = useState<any>(null);
  const [roleId, setRoleId] = useState<number | null>(null);
  const router = useRouter();
  const dispatch = useAppDispatch();
 

  
  const { roles, status, error }: any = useAppSelector((state) => state.roles);

  // Fetch roles on mount
  useEffect(() => {
    dispatch(fetchRoles());
   dispatch(fetchStaffPermissions())
    // dispatch(fetchAppointments(1));
  }, [dispatch]);

  // Get user data and role ID from localStorage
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
  }, []);



  // Create a roles mapping safely once roles are loaded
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
      return <AdminNotificationsPage/>;
    case ROLES.USER:
      return <UserNotificationsPage />;
    case ROLES.DOCTOR:
    return <DoctorNotificationsPage/>;

    case ROLES.STAFF:
      return <AdminNotificationsPage/>;
    default:
      return <div></div>;
  }
}
