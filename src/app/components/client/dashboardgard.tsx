"use client";
import { useEffect,useState } from "react";
import { useAppSelector, useAppDispatch } from "@/src/hooks/hooks";
import { fetchAlluserAppoint } from "@/src/store/userAppointmentSlice";
import MedicalInfo from "@/src/app/medical-info/MedicalInfo";
import Cookies from 'js-cookie';
export default function DashboardGuard({ children }: { children: React.ReactNode }) {
    const { user }: any = useAppSelector((state) => state.Userappointments);
    const dispatch = useAppDispatch();
const [isAdmin,setIsAdmin]=useState(null);
    useEffect(() => {
        const a = localStorage.getItem("data");
        if (a) {
            const b = JSON.parse(a);
            if (b?._id) {
                dispatch(fetchAlluserAppoint(b._id));
            }
        }
    }, [dispatch]);

useEffect(()=>{
const isAdminCookie:any = Cookies.get("Admin");
setIsAdmin(isAdminCookie);
},[])

if (isAdmin) {
    return <>{children}</>;
  }


    const appointmentWithNullIntake:any = user?.data?.find((val: any) => val.intake_form === null);
    if (appointmentWithNullIntake) {
        return <MedicalInfo appointmentId={appointmentWithNullIntake._id} />;
    }

    return <>{children}</>; 
}
