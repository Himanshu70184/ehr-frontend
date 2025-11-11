"use client";
import Aside from '../components/doctor/aside';
import Header from '../components/doctor/header';
import Link from 'next/link';

import { useEffect,useState ,useRef } from 'react';
import { fetchDoctorAppointment } from '@/src/store/doctorDashboardSlice';
import { fetchDoctorStatistics } from '@/src/store/docotoStatisticsSlice';
import { useAppDispatch,useAppSelector } from '@/src/hooks/hooks';
import { useRouter } from 'next/navigation';
import { formatToUS } from '@/src/utils/dateHelpers';
export default function DoctorDashboard(){
    const [openDropdownIndex, setOpenDropdownIndex] = useState<number | null>(null);
    const dispatch = useAppDispatch()
    const {doctors,status,error}=useAppSelector((state:any)=>state.doctorDashboardReducer)
     const {doctorsStatictics,status:status1,error:error1}=useAppSelector((state:any)=>state.doctorStatisticsReducer);
     const [doctorID,setDoctorID]=useState<any>(null);
       const [isSidebarOpen, setIsSidebarOpen] = useState<any>(true);
     const router=useRouter();
    if(status=="succeeded"){
        console.log("gtgt", doctors);
      }
      
      if(status1=="succeeded"){
       // console.log("datattt",doctorsStatictics.data.pending)
      }
   
    const [AppointmentDetails,setAppointmentDetails]=useState<any>(null);
    const [toadyAppointments,setTodayAppointments]=useState<any>(null);
    const [pendingApprovals,setPendingApprovals]=useState<any>(null);

// // Get today's date (formatted as YYYY-MM-DD for comparison)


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


},[doctors]);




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
    // const [UserDetails,setUserDetails]=useState<any>(null);
    useEffect(() => {
        // const fetchAppointment = async () => {
        //   try {
            const data: any = localStorage.getItem("data");
            const parsedData = JSON.parse(data);
            const doctor_id = parsedData?._id;
            setDoctorID(doctor_id);
            if(doctor_id){
dispatch(fetchDoctorAppointment(doctor_id))
console.log(doctor_id)
        dispatch(fetchDoctorStatistics({id:doctor_id}))
            }
        
        //     const Appointment = await doctorAppointments(doctor_id);
    
        //     if (Appointment) {
        //          console.log(Appointment.appointment)
        //     //   console.log(Appointment.user)

        //   setAppointmentDetails(Appointment.appointment);
        // //   setUserDetails(Appointment.user);
        //     }
        //   } catch (error) {
        //     console.error("Error fetching appointments:", error);
        //   }
        // };
        // fetchAppointment();
      }, []);



  useEffect(() => {
    const data = localStorage.getItem("data");
    if (data) {
      const parsedData = JSON.parse(data);
      const doctor_id = parsedData?._id;
      if (doctor_id) {
     dispatch(fetchDoctorAppointment(doctor_id))
        dispatch(fetchDoctorStatistics({id:doctor_id}))
      }
    }
  }, [dispatch]);




      const toggleSidebar = () => {
  setIsSidebarOpen(!isSidebarOpen);
};

      
    return(
        <>
           <div className="flex h-screen ">
          {/* <!-- Sidebar --> */}
           <Aside isOpen={isSidebarOpen} />
           {/* <!-- Main Content --> */}
             <div className={`flex-1 flex flex-col h-[100vh] transition-all duration-300 ${isSidebarOpen ? 'ml-64' : 'ml-16'}`}>
                 <Header toggleSidebar={toggleSidebar} />
            <div className="flex justify-between items-center py-7 px-7">
    <h1 className="text-2xl text-[#034A3D]">
      Welcome  
    </h1>
   
</div>

{/* <div className="flex justify-between items-center py-7 border-b border-b-[#D9D9D9] border-solid px-7">
                <h1 className="text-2xl text-[#034A3D]">Dashboard</h1>
                <button className="bg-[#034A3D] text-white px-10 py-2 rounded">
                    NEW BOOKING
                </button>
            </div> */}

            {/* <!-- Form Section --> */}
            <main className="flex-1 p-6 ">
     
        <div className="grid md:grid-cols-2 xl:grid-cols-3 gap-8 mt-6">
                


                <div className="bg-white p-5 border border-[#E0E0E0] rounded flex items-center gap-5 w-auto">
                      <img src="img/Group 24.png" alt="" />
                      <div className="space-y-2">
                        <p className="text-[#333333] text-2xl">Total Appointment</p>
                        <p className="text-3xl text-[#034A3D]">{doctorsStatictics?.data?.totalAppointments}</p>
                      </div>
                    </div>




                <div className="bg-white p-5 border border-[#E0E0E0]  rounded flex items-center gap-5">
                    <img src="img/Scheduled Appointment (1).svg" alt="" />
                    <div className="space-y-2">
                        <p className="text-[#333333] text-xl font-normal">
                             Scheduled Appointment 
                        </p>
                        <p className="text-3xl text-[#034A3D]">{doctorsStatictics?.data?.statusSummary?.scheduled || 0}</p>
                    </div>
                </div>

                {/* <div className="bg-white p-5 border border-[#E0E0E0] rounded flex items-center gap-5">
                    <img src="img/Pending Appointment.svg" alt="" />
                    <div className="space-y-2">
                        <p className="text-[#333333] text-xl font-normal">
                            Pending Appointment
                        </p>
                        <p className="text-3xl text-[#EB7714]">{doctorsStatictics?.data?.statusSummary?.pending || 0}</p>
                    </div>
                </div> */}
                 <div className="bg-white p-5 border border-[#E0E0E0] rounded flex items-center gap-5">
                    <img src="/img/hold.svg" alt="" />
                    <div className="space-y-2">
                      <p className="text-[#333333] text-xl">On Hold Appointment</p>
                      <p className="text-3xl text-[#EB7714]">{doctorsStatictics?.data?.statusSummary?.['on hold'] || 0}</p>
                    </div>
                  </div>
                  {/* <div className="bg-white p-5 border border-[#E0E0E0] rounded flex items-center gap-5">
                    <img src="/img/rescheduled (2).svg" alt="" />
                    <div className="space-y-2">
                      <p className="text-[#333333] text-xl">Rescheduled Appointment</p>
                      <p className="text-3xl text-[#EB7714]">{doctorsStatictics?.data?.statusSummary?.['rescheduled'] || 0}</p>
                    </div>
                  </div> */}
                  <div className="bg-white p-5 border border-[#E0E0E0] rounded flex items-center gap-5">
                    <img src="/img/cancle.svg" alt="" />
                    <div className="space-y-2">
                      <p className="text-[#333333] text-xl">Canceled Appointments</p>
                      <p className="text-3xl text-[#EB7714]">{doctorsStatictics?.data?.statusSummary?.['canceled'] || 0}</p>
                    </div>
                  </div>
              
                <div className="bg-white p-5 border border-[#E0E0E0] rounded flex items-center gap-5">
                    <img src="img/Completed Appointment (2).svg" alt="" />
                    <div className="space-y-2">
                        <p className="text-[#333333] text-xl font-normal">
                            Completed Appointment
                        </p>
                        <p className="text-3xl text-[#72C173]">{doctorsStatictics?.data?.statusSummary?.completed || 0}</p>
                    </div>
                </div>
                
                 
                
            </div>


                     {/* <div className="grid md:grid-cols-2 xl:grid-cols-4 gap-8 mt-6"
                     >
                       <div className="bg-white p-5 border border-[#E0E0E0] rounded flex items-center gap-5 w-auto">
                      <img src="img/Group 24.png" alt="" />
                      <div className="space-y-2">
                        <p className="text-[#333333] text-2xl">Total Appointment</p>
                        <p className="text-3xl text-[#034A3D]">{user?.data.length}</p>
                      </div>
                    </div>
                  <div className="bg-white p-5 border border-[#E0E0E0] rounded flex items-center gap-5">
                    <img src="/img/Scheduled Appointment (1).svg" alt="" />
                    <div className="space-y-2">
                      <p className="text-[#333333] text-2xl">Scheduled Appointment</p>
                      <p className="text-3xl text-[#034A3D]">{user?.statusSummary?.scheduled || 0}</p>
                    </div>
                     </div>
                     <div className="bg-white p-5 border border-[#E0E0E0] rounded flex items-center gap-5">
                    <img src="/img/need approval.svg" alt="" />
                     <div className="space-y-2">
                      <p className="text-[#333333] text-2xl">Approval Appointment</p>
                      <p className="text-3xl text-[#034A3D]">{user?.statusSummary?.[`need admin approval`] }</p>
                    </div>
                 </div>
                   <div className="bg-white p-5 border border-[#E0E0E0] rounded flex items-center gap-5">
                    <img src="/img/rescheduled (2).svg" alt="" />
                     <div className="space-y-2">
                      <p className="text-[#333333] text-2xl">Rescheduled Appointment</p>
                      <p className="text-3xl text-[#034A3D]">{user?.statusSummary?.rescheduled || 0}</p>
                    </div>
                 </div>
                   <div className="bg-white p-5 border border-[#E0E0E0] rounded flex items-center gap-5">
                    <img src="/img/cancle.svg" alt="" />
                     <div className="space-y-2">
                      <p className="text-[#333333] text-2xl">  Canceled Appointments</p>
                      <p className="text-3xl text-[#034A3D]">{user?.statusSummary?.canceled || 0}</p>
                    </div>
                 </div>

                 
               
                  <div className="bg-white p-5 border border-[#E0E0E0] rounded flex items-center gap-5">
                    <img src="/img/Completed Appointment (2).svg" alt="" />
                    <div className="space-y-2">
                      <p className="text-[#333333] text-2xl">Completed <br />Appointment</p>
                      <p className="text-3xl text-[#72C173]">{user?.statusSummary?.completed || 0}</p>
                    </div>
                  </div>
                  <div className="bg-white p-5 border border-[#E0E0E0] rounded flex items-center gap-5">
                    <img src="/img/Pending Appointment.svg" alt="" />
                    <div className="space-y-2">
                      <p className="text-[#333333] text-2xl">Pending Appointment</p>
                      <p className="text-3xl text-[#EB7714]">{user?.statusSummary?.pending || 0}</p>
                    </div>
                  </div>
                   <div className="bg-white p-5 border border-[#E0E0E0] rounded flex items-center gap-5">
                    <img src="/img/hold.svg" alt="" />
                    <div className="space-y-2">
                      <p className="text-[#333333] text-2xl">On Hold Appointment</p>
                      <p className="text-3xl text-[#EB7714]">{user?.statusSummary?.['on hold'] || 0}</p>
                    </div>
                  </div>
                </div> */}





            <div className="flex justify-between py-6 ">
                <h2 className="text-2xl text-black ">
                    Upcoming Appointments
                </h2>
                <Link href='/doctor/appointment' className="underline text-sm font-medium text-[#034A3D]">View All Appointments</Link>
            </div>

            <div className="bg-white  border border-[#E0E0E0]">
             
                    <table className="w-full border-collapse rounded-2xl">
                        <thead>
                            <tr className="bg-[#F8F8F8]">
                               
                                <th className="text-left p-3 text-sm text-[#555555] font-semibold">Sr.No.</th>
                                <th className="text-left p-3 text-sm text-[#555555] font-semibold">Patient Name</th>
                                <th className="text-left p-3 text-sm text-[#555555] font-semibold">Appointment Type</th>
                                <th className="text-left p-3 text-sm text-[#555555] font-semibold">State</th>
                                <th className="text-left p-3 text-sm text-[#555555] font-semibold">Date</th>
                                <th className="text-left p-3 text-sm text-[#555555] font-semibold">Time</th>
                                <th className="text-left p-3 text-sm text-[#555555] font-semibold">Status</th>
                                <th className="text-left p-3 text-sm text-[#555555] font-semibold">Action</th>
                            </tr>
                        </thead>
                        <tbody>
                          
                      {(() => {
  const validAppointments = doctors?.appointment?.filter(
   (val: any) =>
    val?.appointment_id &&
    val?.appointment_id?.status !== 'need admin approval' &&
    // val?.appointment_id?.file_name !== null &&
    //  val?.appointment_id?.intake_foem !== null &&
    val?.appointment_id?.appointment?.[0]
);

  if (!validAppointments || validAppointments.length === 0) {
    return (
      <tr>
        <td colSpan={8} className="text-center text-sm text-gray-500 py-6">
          No Appointments
        </td>
      </tr>
    );
  }

  return validAppointments.map((val: any, index: number) => {
    const appointments = JSON.parse(val.appointment_id.appointment[0]);
    const user = val.appointment_id.user_id;

    const statusStyles:any = {
      completed: 'bg-blue-100 text-blue-600',
      scheduled: 'bg-green-100 text-green-600',
      pending: 'bg-yellow-100 text-yellow-600',
      canceled: 'bg-red-100 text-red-600',
      rescheduled: 'bg-green-100 text-green-600',
      "on hold": 'bg-purple-100 text-purple-600',
    };

    const statusClass = statusStyles[val.appointment_id.status] || '';

    return (
      <tr className="border-b" key={index}>
        <td
          className="p-3 text-sm text-[#333333] font-medium hover:underline cursor-pointer  hover:text-[#034A3D]"
          onClick={() => router.push(`/doctor/appointment/${val.appointment_id._id}`)}
        >
          {(index + 1).toString().padStart(2, '0')}
        </td>
        <td className="p-3 text-sm text-[#333333] font-medium">
          {user?.first_name.charAt(0).toUpperCase() + user?.first_name.slice(1)}{" "}
          {user?.last_name.charAt(0).toUpperCase() + user?.last_name.slice(1)}
        </td>
        <td className="p-3 text-sm text-[#333333] font-medium cursor-pointer  hover:text-[#034A3D]"
          onClick={() => router.push(`/doctor/appointment/${val.appointment_id._id}`)}>{appointments.cardName}</td>
        <td className="p-3 text-sm text-[#333333] font-medium">
          {appointments.state.charAt(0).toUpperCase() + appointments.state.slice(1)}
        </td>
        <td className="p-3 text-sm text-[#333333] font-medium">{formatToUS(appointments.date)}</td>
        <td className="p-3 text-sm text-[#333333] font-medium">{appointments.time}</td>
        <td className="p-3 text-sm text-[#333333] font-medium">
         <span className={`text-xs px-4 py-1 rounded ${statusClass}`}>
  {(() => {
    const status = val.appointment_id?.status?.toLowerCase();

    if (status === "rescheduled") {
      return "Scheduled";
    }

    return val.appointment_id?.status
      ?.split(" ")
      .map((word: string) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
      .join(" ");
  })()}
</span>

        </td>
        <td className="p-3 relative">
          <Link
            href={`/doctor/appointment/${val.appointment_id._id}`}
            className="text-center block px-4 py-2 text-sm cursor-pointer  hover:text-[#034A3D] w-full text-left"
          >
            <img src="/img/view.png" alt="View" />
          </Link>
        </td>
      </tr>
    );
  });
})()}

              
                           
                        </tbody>
                    </table>
               
            </div>
        
        
    
                

               
                
            </main>
           </div>
           </div>
        </>
    )
}