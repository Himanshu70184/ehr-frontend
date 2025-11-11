"use client";
import Link from 'next/link';
import { useEffect, useState, useRef } from 'react';
import { fetchDoctorAppointment } from '@/src/store/doctorDashboardSlice';
import { fetchDoctorStatistics } from '@/src/store/docotoStatisticsSlice';
import { useAppDispatch, useAppSelector } from '@/src/hooks/hooks';

import { useParams } from 'next/navigation';
import { fetchStaffPermissions } from "@/src/store/staffpermissions";
import Cookies from 'js-cookie';
export default function DoctorDashboard() {
    const [openDropdownIndex, setOpenDropdownIndex] = useState<number | null>(null);
    const dispatch = useAppDispatch()
    const { doctors, status, error } = useAppSelector((state: any) => state.doctorDashboardReducer)
    const { doctorsStatictics, status: status1, error: error1 } = useAppSelector((state: any) => state.doctorStatisticsReducer);
    const [doctorID, setDoctorID] = useState<any>(null);
   const [start_date, setStartDate] = useState('');
const [end_date, setEndDate] = useState('');
 const[isAdmin,setIsAdmin]=useState<any>(null);

     console.log(doctors)
    if (status === "succeeded") {
        console.log("gtgt", doctors);
    }

    if (status1 === "succeeded") {
        console.log("datattt", doctorsStatictics?.data)
    }

    const [AppointmentDetails, setAppointmentDetails] = useState<any>(null);
    const [todayAppointments, setTodayAppointments] = useState<any>(null);
    const [pendingApprovals, setPendingApprovals] = useState<any>(null);
  const {permissions,status:statuspermssion,error:errorpermission} = useAppSelector((state:any) => state.staffpermissions);

    useEffect(() => {
        const today = new Date();
        const formattedToday = today.toISOString().split('T')[0]; // Formats as 'YYYY-MM-DD'
        console.log("Formatted Today:", formattedToday);

        const appointmentDates: any[] = doctors?.appointment || [];

        let matchCount = 0;

        function formatDate(dateStr: any) {
            const str = String(dateStr?.date); // Force to string
            const [day, month, year] = str.split('-');
            if (!day || !month || !year) return null;
            return `${year}-${month}-${day}`;
        }

        appointmentDates.forEach((item) => {
            if (formatDate(item) === formattedToday) {
                matchCount++;
            }
        });

        console.log(`Number of matching dates: ${matchCount}`);
        setTodayAppointments(matchCount);

        const statusCount: { [key: string]: number } = {};

        doctors?.appointment?.forEach((val: any) => {
            const status = val?.appointment_id?.status;

            if (status) {
                statusCount[status] = (statusCount[status] || 0) + 1;
            }
        });

        const needAdminApprovalCount = statusCount["need admin approval"] || 0;
        setPendingApprovals(needAdminApprovalCount);
        console.log("Need Admin Approval Count:", needAdminApprovalCount);

    }, []);

    const dropdownRef = useRef<HTMLDivElement | null>(null);
    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (
                dropdownRef.current &&
                !dropdownRef.current.contains(event.target as Node)
            ) {
                setOpenDropdownIndex(null);
            }
        };

        document.addEventListener("mousedown", handleClickOutside);
        return () => {
            document.removeEventListener("mousedown", handleClickOutside);
        };
    }, []);

    const toggleDropdown = (index: number) => {
        setOpenDropdownIndex((prev) => (prev === index ? null : index));
    };

    const { id }: any = useParams();

   useEffect(() => {
  if (id) {
    dispatch(fetchDoctorAppointment(id));
      dispatch(fetchStaffPermissions());
dispatch(fetchDoctorStatistics({
  id,
  params: {
     start_date,  // ✅ correct key
     end_date       // ✅ correct key
  }
}));

  }
}, [id, dispatch]);
  useEffect(()=>{
 const isAdminCookie = Cookies.get("Admin");
setIsAdmin(isAdminCookie);
  },[])

    return (
        <>
            <div className="flex justify-between items-center py-7 px-7">
                <h1 className="text-2xl text-[#034A3D]">Doctor Dashboard</h1>
            </div>

            <main className="flex-1 p-6">
                {(doctors || doctorsStatictics) && (

                    <>
  {/* Doctor Details Card */}
                    <div className="w-full mt-0">
    <div className="bg-white p-6 border border-[#E0E0E0] rounded-lg shadow-lg flex flex-row items-center justify-between gap-8 w-full flex-wrap">
        
        {/* Name & Email */}
        <div className="flex flex-col min-w-[200px]">
            <p className="text-[#333333] text-2xl font-semibold">
                {doctorsStatictics?.doctor?.name}
            </p>
            <p className="text-[#034A3D] text-lg">
                {doctorsStatictics?.doctor?.email}
            </p>
        </div>

        {/* Phone */}
        <div className="text-[#333333] text-sm min-w-[150px]">
            <strong>Phone: </strong>{doctorsStatictics?.doctor?.phone || 'N/A'}
        </div>
        <div className="text-[#333333] text-sm min-w-[150px]">
            <strong>Price: </strong>${doctorsStatictics?.doctor?.price || 'N/A'}
        </div>

        {/* Status */}
        <div className="text-[#333333] text-sm min-w-[150px]">
            <strong>Status: </strong>{doctorsStatictics?.doctor?.status || 'N/A'}
        </div>

        {/* Action Button */}
        <div>
             {(permissions?.doctor?.update || isAdmin) && (
            <Link
                href={`/edit-doctor/${doctorsStatictics?.doctor?._id}`}
                className="bg-[#034A3D] text-white py-2 px-4 rounded-lg hover:bg-[#026B56] transition-colors duration-200"
            >
                Edit Profile
            </Link>
             )}
        </div>

    </div>
</div>

{/*@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@ Search @@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@@*/}

<div className="flex items-center gap-4 mt-4">
  <div>
    <label className="block text-sm font-small">Start Date</label>
    <input
      type="date"
      value={start_date}
      onChange={(e) => setStartDate(e.target.value)}
      className="border px-3 py-1 rounded-md text-sm"
    />
  </div>
  <div>
    <label className="block text-sm font-small">End Date</label>
    <input
      type="date"
      value={end_date}
      onChange={(e) => setEndDate(e.target.value)}
      className="border px-3 py-1 rounded-md text-sm"
    />
  </div>
  <button
    onClick={() =>
dispatch(fetchDoctorStatistics({
  id,
  params: {
    start_date,  // ✅ correct key
    end_date       // ✅ correct key
  }
}))
    }
    className="bg-[#034A3D] text-white px-4 py-2 rounded-md mt-5"
  >
    Search
  </button>
  <button
    onClick={() => {
      setStartDate('');
      setEndDate('');
      dispatch(fetchDoctorStatistics({ id })); // Reset stats
    }}
    className="bg-gray-200 text-gray-800 px-6 rounded py-2 mt-5 rounded hover:bg-gray-300"
  >
    Clear
  </button>
</div>


                        <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-8 mt-6">
                            {/* Total Appointments Card */}
                            <div className="bg-white p-6 border border-[#E0E0E0] rounded-lg shadow-lg flex items-center gap-5">
                                <img src="/img/Group 24.png" alt="" className="w-12 h-12" />
                                <div className="space-y-2">
                                    <p className="text-[#333333] text-xl font-semibold">Total Appointments</p>
                                    <p className="text-3xl text-[#034A3D]">{doctorsStatictics?.data?.totalAppointments || 0}</p>
                                </div>
                            </div>

                            {/* Pending Appointment Card */}
                            <div className="bg-white p-6 border border-[#E0E0E0] rounded-lg shadow-lg flex items-center gap-5">
                                <img src="/img/Group 26.png" alt="" className="w-12 h-12" />
                                <div className="space-y-2">
                                    <p className="text-[#333333] text-xl font-semibold">Pending Appointments</p>
                                    <p className="text-3xl text-[#EB7714]">{ (doctorsStatictics?.data?.statusSummary?.pending || 0)}</p>
                                </div>
                            </div>

                            {/* Completed Appointments Card */}
                            <div className="bg-white p-6 border border-[#E0E0E0] rounded-lg shadow-lg flex items-center gap-5">
                                <img src="/img/Group 25.png" alt="" className="w-12 h-12" />
                                <div className="space-y-2">
                                    <p className="text-[#333333] text-xl font-semibold">Completed Appointments</p>
                                    <p className="text-3xl text-[#72C173]">{doctorsStatictics?.data?.statusSummary?.completed || 0}</p>
                                </div>
                            </div>
                        </div>
                         <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-8 mt-6">
<div className="bg-white p-6 border border-[#E0E0E0] rounded-lg shadow-lg flex items-center gap-5">
                                <img src="/img/cancelappoint.png" alt="" className="w-8 h-8" />
                                <div className="space-y-2">
                                    <p className="text-[#333333] text-xl font-semibold">Cancel Appointments</p>
                                    <p className="text-3xl text-[#034A3D]">{doctorsStatictics?.data?.statusSummary?.canceled || 0}</p>
                                </div>
                            </div>
                            </div>
                      

                    </>
                )}
            </main>
        </>
    );
}
