'use client';
import { ChevronLeft, ChevronRight } from "lucide-react";
import Aside from "../components/admin/aside";
import Header from "../components/admin/header";
import Slider from "react-slick";
import "slick-carousel/slick/slick.css"; 
import "slick-carousel/slick/slick-theme.css";
import DashboardGuard from '../components/client/dashboardgard';
import { useRouter } from 'next/navigation';
import { use, useEffect, useRef, useState } from 'react';
import { Chart, CategoryScale, LinearScale, BarElement, BarController, Title, Tooltip, Legend } from 'chart.js';
import { Calendar } from '@fullcalendar/core';
import { useAppSelector, useAppDispatch } from "@/src/hooks/hooks";
import { fetchStaffPermissions } from "@/src/store/staffpermissions";
import Link from 'next/link';
import { toast } from "react-toastify";
import { fetchAdminAppointment } from "@/src/store/admindashboardSlice";
import { fetchAppointmentsStatistics } from "@/src/store/statisticsSlice";
import { fetchAppointmentsSummary } from "@/src/store/summarySlice";
import { fetchAppointmentsRevenue } from "@/src/store/revenueSlice";
import { fetchStates } from "@/src/store/stateSlice";
import { Adminapprove, createNotes, CancelAppointment,getAnotherDoctors,changeDoctorToAnother } from "@/src/app/service/config.service";
import Cookies from 'js-cookie';
import { formatToUS } from '@/src/utils/dateHelpers';
import RevenueChart from '@/src/app/components/RevenueChart';
import CalendarPage from "@/src/app/components/admin/dashboardCalendar"
import { set } from "date-fns";
// Register chart.js components
Chart.register(CategoryScale, LinearScale, BarElement, BarController, Title, Tooltip, Legend);
type PaginationProps = {
  page: number;
  totalPages: number;
  onPageChange: (newPage: number) => void;
};
export default function AdminDashboard() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<"list" | "calendar">("calendar");
    const [subject, setSubject] = useState('');
  const [chartMode, setChartMode] = useState<'weekly' | 'monthly' | 'yearly'>('monthly');
  const { appointments, status, error }: any = useAppSelector((state) => state.appointments);
  const [openDropdownId, setOpenDropdownId] = useState<number | null>(null);
  const [isSidebarOpen, setIsSidebarOpen] = useState<any>(true);
  const [showModal, setShowModal] = useState(false);
 const [availableDoctors, setAvailableDoctors] = useState([]);
const [showDoctorModal, setShowDoctorModal] = useState(false);
const [formData2, setFormData2] = useState<any>({});
const [doctorOldId, setDoctorOldId] = useState<any>(null);
  const [showCancelModal, setShowCancelModal] = useState(false);
    const [showEmailModal, setShowEmailModal] = useState(false);
    const [message,setMessage]=useState('');
  const [reason, setReason] = useState('');
  const [admin_id, setAdmin_id] = useState<any>(null);
  const [role,setRole]=useState<any>(null);
  const chartRef: any = useRef<HTMLCanvasElement | null>(null); // Reference to the canvas element
  const [formData, setFormData] = useState<any>({
    appointment_id: "",
    user_id: "",
    note: "",
  });
  const [query, setQuery] = useState<any>('');
  const [isAdmin, setIsAdmin] = useState<any>(null)
  const [timeframe, setTimeframe] = useState<'weekly' | 'monthly' | 'yearly'>('monthly');
  const [currentPage, setCurrentPage] = useState<number>(appointments?.page);
  const { statistics }: any = useAppSelector((state) => state.statistics);
  const { summary }: any = useAppSelector((state) => state.summary);
  console.log("summary for dashboard", summary);
  const { revenue }: any = useAppSelector((state) => state.revenue);
  const { dashboardAppointment }: any = useAppSelector((state) => state.adminAppointmentReducer)
  const { permissions }: any = useAppSelector((state) => state.staffpermissions);
  console.log(dashboardAppointment);
  console.log("revenue:" + revenue);
  const { states, status: status2 }: any = useAppSelector((state) => state.states);

  console.log("states", states);
  const dispatch = useAppDispatch();
  const router = useRouter();
  // Create dynamic bar chart from fetched appointment data
  const dropdownRef = useRef<HTMLDivElement | null>(null);
  // Close dropdown on outside click
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setOpenDropdownId(null);
      }
    }

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  useEffect(() => {
    const admin: any = localStorage.getItem("data");
    const parseData = JSON.parse(admin);
    console.log(parseData);
    const id = parseData._id;
    setAdmin_id(id)
    if(parseData.role_id == '67d2746e77991c523ae8167f'){
      setRole('admin');
    }

    // console.log(admin_id);
    const isAdminCookie = Cookies.get("Admin");
    setIsAdmin(isAdminCookie);
  }, [])

  useEffect(() => {
    dispatch(fetchStates());
    dispatch(fetchAdminAppointment());
    dispatch(fetchAppointmentsStatistics());
    dispatch(fetchStaffPermissions());
    dispatch(fetchAppointmentsSummary());
    dispatch(fetchAppointmentsRevenue({ state: query }));
  }, [dispatch]);

  useEffect(() => {
    let chartInstance: Chart | null = null;

    const isBrowser = typeof window !== 'undefined';
    const chartData = statistics?.statistics;
    const ctx = chartRef.current?.getContext('2d');

    if (chartData && ctx) {
      let labels: string[] = [];
      let dataValues: number[] = [];

      if (chartMode === 'monthly' && chartData.monthly) {
        labels = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
        dataValues = Array(12).fill(0);

        chartData.monthly.forEach((entry: any) => {
          const [, month] = entry._id.split('-'); // e.g. "2025-04"
          const monthIndex = parseInt(month, 10) - 1;
          if (monthIndex >= 0 && monthIndex < 12) {
            dataValues[monthIndex] = entry.count;
          }
        });
      }

      if (chartMode === 'weekly' && chartData.weekly) {
        labels = chartData.weekly.map((entry: any) => `Week ${entry.week}`);
        dataValues = chartData.weekly.map((entry: any) => entry.count);
      }


      if (chartMode === 'yearly' && chartData.yearly) {
        labels = chartData.yearly.map((entry: any) => entry._id); // e.g. ['2020', '2021', '2022']
        dataValues = chartData.yearly.map((entry: any) => entry.count);
      }

      const data = {
        labels,
        datasets: [
          {
            label: 'Appointments',
            data: dataValues,
            backgroundColor: '#034A3D',
            borderRadius: 5,
            barThickness: 20,
            categoryPercentage: 0.3,
            barPercentage: 0.8
          }
        ]
      };

      const options: any = {
        responsive: true,
        maintainAspectRatio: false,
        animation: false,
        plugins: {
          legend: { display: false },
          tooltip: {
            callbacks: {
              label: (context: any) => `${context.raw} Appointments`
            }
          }
        },
        scales: {
          x: { grid: { display: false } },
          y: {
            beginAtZero: true,
            ticks: { stepSize: 1 },
            grid: { drawBorder: false }
          }
        }
      };

      chartInstance = new Chart(ctx, {
        type: 'bar',
        data,
        options
      });
    }

    return () => {
      if (chartRef.current) {
        const existingChart = Chart.getChart(chartRef.current);
        if (existingChart) {
          existingChart.destroy();
        }
      }
    };
  }, [statistics?.statistics, chartMode]);


  const getRevenueChartData = () => {
    if (!revenue?.data) return { labels: [], data: [], totalRevenue: 0 };

    const statistics = revenue.data;
    console.log("statistics", statistics);
    const totalRevenue = statistics.total || 0;
    console.log("totalRevenue", totalRevenue);

    switch (timeframe) {
      case 'weekly': {
        const weekly = statistics.weekly?.filter((entry: any) => entry && entry.week !== undefined);

        return {
          labels: ['0', ...weekly.map((entry: any) => `Week ${entry.week}`)],
          data: [0, ...weekly.map((entry: any) => entry.revenue)],
          totalRevenue,
        };
      }

      case 'monthly': {
        const currentYear = new Date().getFullYear().toString();
        const monthlyData = statistics.monthly?.[currentYear] || {};

        const filteredMonthly = Object.entries(monthlyData).filter(
          ([month, value]) => !!month && typeof value === 'number'
        );

        return {
          labels: ['0', ...filteredMonthly.map(([month]) => month), '0'],
          data: [0, ...filteredMonthly.map(([, value]) => value), 0],
          totalRevenue,
        };
      }

      case 'yearly': {
        const yearly = statistics.yearly?.filter((entry: any) => entry && entry.year !== undefined);

        return {
          labels: ['0', ...yearly.map((entry: any) => entry.year.toString()), '0'],
          data: [0, ...yearly.map((entry: any) => entry.revenue), 0],
          totalRevenue,
        };
      }

      default:
        return { labels: [], data: [], totalRevenue: 0 };
    }
  };




  const { labels, data, totalRevenue } = getRevenueChartData();

  const toggleDropdown = (index: number) => {
    setOpenDropdownId(prev => (prev === index ? null : index));
  };
  const toggleSidebar = () => {
    setIsSidebarOpen(!isSidebarOpen);
  };

  const handleApprove = async (id: any) => {
    console.log("Approving ID:", id);
    try {
      const response = await Adminapprove(id);
      if (response.success) {
        dispatch(fetchAdminAppointment());
        toast.success("Appointment approved successfully");
      }
      else {
        toast.error(response.message);
      }

    } catch (error) {
      console.log(error);
    }
  };
  const handleNoteSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.note.trim()) return;

    try {
      const response = await createNotes(formData);
      if (response.success) {
        toast.success("Note added successfully");
        setShowModal(false);
        setFormData({ appointment_id: "", user_id: "", note: "" });
      } else {
        toast.error(response.message);
      }
    } catch (error) {
      toast.error("Server error while adding note");
    }
  };

  const completedCount = appointments && appointments.data.filter((val: any) => val.status == 'completed').length;

  const pendingCount = appointments && appointments.data.filter((val: any) => val.status == 'pending').length;

  const generatePagination = ({ page, totalPages, onPageChange }: PaginationProps) => {
    const pagesToShow = 5; // Number of pages to show at a time
    const pageNumbers = [];

    let startPage = Math.max(page - Math.floor(pagesToShow / 2), 1);
    let endPage = Math.min(startPage + pagesToShow - 1, totalPages);

    if (endPage - startPage < pagesToShow - 1) {
      startPage = Math.max(endPage - pagesToShow + 1, 1);
    }

    for (let i = startPage; i <= endPage; i++) {
      pageNumbers.push(i);
    }

    return (
      <div className="flex justify-end py-4">
        <div className="flex gap-2 items-center">
          {/* Previous Arrow */}
          <button
            onClick={() => page > 1 && onPageChange(page - 1)}
            disabled={page === 1}
            className={`border border-[#DFEAF2] p-3 rounded bg-white flex items-center justify-center ${page === 1 ? 'opacity-50 cursor-not-allowed' : 'hover:bg-gray-100'
              }`}
          >
            <img src="/img/Frame 5055 (1).png" alt="left" />
          </button>

          {/* Page Numbers */}
          {pageNumbers.map((pageNumber) => (
            <button
              key={pageNumber}
              onClick={() => onPageChange(pageNumber)}
              className={`border border-[#DFEAF2] p-3 rounded w-10 h-10 flex items-center justify-center ${pageNumber === page ? 'bg-blue-600 text-white' : 'bg-white text-black hover:bg-gray-100'
                }`}
            >
              {pageNumber}
            </button>
          ))}

          {/* Ellipsis & Last Page */}
          {totalPages > pageNumbers[pageNumbers.length - 1] && (
            <>
              <span className="px-2 text-gray-500">...</span>
              <button
                onClick={() => onPageChange(totalPages)}
                className="border border-[#DFEAF2] p-3 rounded w-10 h-10 bg-white hover:bg-gray-100"
              >
                {totalPages}
              </button>
            </>
          )}

          {/* Next Arrow */}
          <button
            onClick={() => page < totalPages && onPageChange(page + 1)}
            disabled={page === totalPages}
            className={`border border-[#DFEAF2] p-3 rounded bg-white flex items-center justify-center ${page === totalPages ? 'opacity-50 cursor-not-allowed' : 'hover:bg-gray-100'
              }`}
          >
            <img src="/img/Frame 5055.png" alt="right" />
          </button>
        </div>
      </div>
    );
  };
  const handleCancel = async (e: any) => {
    e.preventDefault(); // Prevent default form submission

    const payload = {
      appointment_id: formData.appointment_id,
      user_id: formData.user_id,
      canceledBy: 'admin',
      reason: reason,
    };
    const response = await CancelAppointment(payload);
    if (response.success) {
      toast.success("Appointment canceled successfully");
      dispatch(fetchAdminAppointment());
      setShowCancelModal(false);
      setFormData({ appointment_id: "", user_id: "", note: "" });
    } else {
      toast.error(response.message);
    }
    console.log('Cancel payload:', payload);

    // TODO: Submit payload to your backend API here

    setShowCancelModal(false); // This should match your modal toggle state
  };

  const handlePageChange = async (newPage: any) => {
    console.log(newPage)
    dispatch(fetchAdminAppointment())
    setCurrentPage(newPage);
  }

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setQuery(value);

    // Use value directly
    dispatch(fetchAppointmentsRevenue({ state: value }));
  };

  const handleSubmit = (e: any) => {
    e.preventDefault();
    console.log(query);
    dispatch(fetchAppointmentsRevenue({ state: query }));  // Reset to page 1 on search
  };
  const handleClear = () => {
    setQuery('');
    dispatch(fetchAppointmentsRevenue({ state: '', }));  // Reset to page 1 and empty search
  };

  function toTitleCase(str: any) {
    return str
      .toLowerCase()
      .split(' ')
      .map((word: any) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ');
  }



const scrollRef:any = useRef(null);

  const scroll = (direction:any) => {
    if (!scrollRef.current) return;
    const scrollAmount = 300;
    scrollRef.current.scrollBy({
      left: direction === "left" ? -scrollAmount : scrollAmount,
      behavior: "smooth",
    });
  };


// Fetch available doctors whenever formData2 changes
useEffect(() => {
  if (!formData2?.appointment_id) return;
 setDoctorOldId(formData2);
  const fetchDoctors = async () => {
    try {
      const response:any = await getAnotherDoctors({
        ...formData2,
        time: decodeURIComponent(formData2.time),
      });

      if (response.success) {
        setAvailableDoctors(response.availableDoctors);
      } else {
        setAvailableDoctors([]);
      }
    } catch (err) {
      console.error("Error fetching another doctor:", err);
      setAvailableDoctors([]);
    }
  };

  fetchDoctors();
}, [formData2]);

const handleDoctorChange = async (newDoctorId:any) => {
 
try {
  const response = await changeDoctorToAnother({oldDoctorData: doctorOldId, newDoctorId, appointmentId: doctorOldId.appointment_id});
  if(response.success) {
    toast.success("Doctor changed successfully");
    setShowDoctorModal(false);
    dispatch(fetchAdminAppointment());
  }
  else { 
    toast.error(response.message);
}

}
catch(err) {
  console.error("Error changing doctor:", err);
  toast.error("Server error while changing doctor");
}
}


const handleOpen = () => setShowModal(true);
  const handleClose = () => setShowModal(false);
const handleSubmit2 = (e:any) => {
    e.preventDefault();
    // Simulate sending email
    console.log('Sending email with:', {
      subject,
      reason,
      ...formData,
    });

    // Reset and close modal
    setSubject('');
    setReason('');
    handleClose();
  };

  return (
    <>
      <DashboardGuard>
        <div>
          {/* <!-- Sidebar --> */}
          <Aside isOpen={isSidebarOpen} />
          {/* <!-- Main Content --> */}
          <div className={`flex-1 flex flex-col h-[100vh] transition-all duration-300 ${isSidebarOpen ? 'ml-64' : 'ml-16'}`}>
            <Header toggleSidebar={toggleSidebar} />
            <div className="py-4 border-b border-b-[#D9D9D9] border-solid px-7 flex justify-between">
              <h1 className="text-2xl text-[#034A3D]">Dashboard</h1>
              {isAdmin && (<>
                <Link
                  href="/booking"
                  className="
      bg-[#034A3D] text-white 
      text-sm sm:text-base 
      px-4 py-1.5 sm:px-10 sm:py-2 
      rounded transition
    "
                >
                  Booking Now
                </Link>

              </>)}

            </div>
            <main className="flex-1 p-6">


              <>
                <div className="grid md:grid-cols-2 xl:grid-cols-4 gap-8 mt-6">
                   <div className="bg-white p-5 border border-[#E0E0E0] rounded flex items-center gap-5 w-auto">
                      <img src="img/Group 24.png" alt="" />
                      <div className="space-y-2">
                        <p className="text-[#333333] text-xl">Total Appointment</p>
                        <p className="text-3xl text-[#034A3D]">{summary?.totalAppointments}</p>
                      </div>
                    </div>
                  <div className="bg-white p-5 border border-[#E0E0E0] rounded flex items-center gap-5">
                    <img src="/img/Scheduled Appointment (1).svg" alt="" />
                    <div className="space-y-2">
                      <p className="text-[#333333] text-xl">Scheduled Appointment</p>
                      <p className="text-3xl text-[#034A3D]">{summary?.statusSummary?.scheduled}</p>
                    </div>
                     </div>
                     <div className="bg-white p-5 border border-[#E0E0E0] rounded flex items-center gap-5">
                    <img src="/img/need approval.svg" alt="" />
                     <div className="space-y-2">
                      <p className="text-[#333333] text-xl">Approval Appointment</p>
                      <p className="text-3xl text-[#034A3D]">{summary?.statusSummary?.needAdminApproval
                    }</p>
                    </div>
                 </div>
                   <div className="bg-white p-5 border border-[#E0E0E0] rounded flex items-center gap-5">
                    <img src="/img/rescheduled (2).svg" alt="" />
                     <div className="space-y-2">
                      <p className="text-[#333333] text-xl">Rescheduled Appointment</p>
                      <p className="text-3xl text-[#034A3D]">{summary?.statusSummary?.rescheduled
                    }</p>
                    </div>
                 </div>
                   <div className="bg-white p-5 border border-[#E0E0E0] rounded flex items-center gap-5">
                    <img src="/img/cancle.svg" alt="" />
                     <div className="space-y-2">
                      <p className="text-[#333333] text-xl">  Canceled Appointments</p>
                      <p className="text-3xl text-[#034A3D]">{summary?.statusSummary?.canceled
                    }</p>
                    </div>
                 </div>

                 
               
                  <div className="bg-white p-5 border border-[#E0E0E0] rounded flex items-center gap-5">
                    <img src="/img/Completed Appointment (2).svg" alt="" />
                    <div className="space-y-2">
                      <p className="text-[#333333] text-xl">Completed <br />Appointment</p>
                      <p className="text-3xl text-[#72C173]">{summary?.statusSummary?.completed}</p>
                    </div>
                  </div>
                  <div className="bg-white p-5 border border-[#E0E0E0] rounded flex items-center gap-5">
                    <img src="/img/Pending Appointment.svg" alt="" />
                    <div className="space-y-2">
                      <p className="text-[#333333] text-xl">Pending Appointment</p>
                      <p className="text-3xl text-[#EB7714]">{summary?.statusSummary?.pending}</p>
                    </div>
                  </div>
                   <div className="bg-white p-5 border border-[#E0E0E0] rounded flex items-center gap-5">
                    <img src="/img/hold.svg" alt="" />
                    <div className="space-y-2">
                      <p className="text-[#333333] text-xl">On Hold Appointment</p>
                      <p className="text-3xl text-[#EB7714]">{summary?.statusSummary?.onhold}</p>
                    </div>
                  </div>
                </div>
 {/* <div className="relative">
     
      <button
        onClick={() => scroll("left")}
        className="absolute left-0 top-1/2 -translate-y-1/2 bg-white shadow-md rounded-full p-2 z-10"
      >
        <ChevronLeft />
      </button>

      <div
        ref={scrollRef}
        className="flex overflow-x-auto gap-5 py-5 scroll-smooth no-scrollbar"
      >
        {[
          
          {img:"/img/Scheduled Appointment (1).svg", title: "Scheduled Appointment", count: summary?.statusSummary?.scheduled, color: "#034A3D" },
          {img:"/img/need approval.svg", title: "Approval Appointment", count: summary?.statusSummary?.needAdminApproval, color: "#034A3D" },
          {img:"/img/rescheduled (2).svg", title: "Rescheduled Appointment", count: summary?.statusSummary?.reschedule, color: "#034A3D" },
           {img:"/img/hold.svg", title: "On Hold Appointment", count: summary?.statusSummary?.onhold || 0, color: "#034A3D" },
          {img:"/img/cancle.svg", title: "Canceled Appointment", count: summary?.statusSummary?.canceledCount, color: "#034A3D" },
          {img:"/img/Completed Appointment (2).svg", title: "Completed Appointment", count: summary?.statusSummary?.completed, color: "#72C173" },
          {img:"/img/Pending Appointment.svg", title: "Pending Appointment", count: summary?.statusSummary?.pending, color: "#EB7714" },
        ].map((item, idx) => (
          <div
            key={idx}
            className="flex-none w-100  bg-white p-5 border border-[#E0E0E0] rounded flex items-center gap-5"
          >
            <img src={item.img} alt="" />
            <div className="space-y-2">
              <p className="text-[#333333] text-2xl">{item.title}</p>
              <p className="text-3xl">{item.count}</p>
            </div>
          </div>
        ))}
      </div>

      <button
        onClick={() => scroll("right")}
        className="absolute right-0 top-1/2 -translate-y-1/2 bg-white shadow-md rounded-full p-2 z-10"
      >
        <ChevronRight />
      </button>
    </div> */}


                <div className="py-6 flex justify-between items-center">
                  <h2 className="text-2xl text-black">Recent Appointments</h2>
                </div>

                <div className=" bg-white p-6  rounded-2xl border border-[#E0E0E0]">
                  <select className="mb-1 p-2" value={chartMode} onChange={(e) => setChartMode(e.target.value as any)}>
                    <option value="weekly">Weekly</option>
                    <option value="monthly">Monthly</option>
                    <option value="yearly">Yearly</option>
                  </select>

                  <div className="h-50">
                    <canvas ref={chartRef}></canvas> 
                  </div>
                </div>

                {isAdmin && role && (
                  <>
                    <div className="py-6 flex justify-between items-center">
                      <h2 className="text-2xl text-black">Total Revenue   <span className=" ms-2 text-[#034A3D] font-bold">${totalRevenue}</span>
                      </h2>

                    </div>
                    <div className="  bg-white p-6  rounded-2xl border border-[#E0E0E0]">
                      <div className="flex ">
                        <select
                          id="timeframe"
                          value={timeframe}
                          onChange={(e) => setTimeframe(e.target.value as 'weekly' | 'monthly' | 'yearly')}
                          className="border p-2 rounded">
                          <option value="weekly">Weekly</option>
                          <option value="monthly">Monthly</option>
                          <option value="yearly">Yearly</option>
                        </select>

                        <select
                          name="query"
                          value={query}
                          onChange={handleInputChange}
                          className="border  rounded ms-5"
                        >
                          <option value="">All States</option>
                          {
                            status2 == 'succeeded' &&
                            states?.data[0]?.states.map((state: string, idx: number) => (
                              <option key={idx} value={state}>
                                {state.charAt(0).toUpperCase() + state.slice(1)}
                              </option>
                            ))}
                        </select>
                      </div>
                      <RevenueChart labels={labels} data={data} />
                    </div>
                  </>
                )}


                <div className="flex items-center justify-between px-6 py-4">
                  <div className="py-8">
                    <h2 className="text-2xl text-black">Recent Appointments</h2>
                  </div>
                  <div className="flex gap-4">
                    <button
                      className={`px-6 py-2 rounded ${activeTab === "calendar" ? "bg-[#034A3D] text-white" : "bg-[#E0E0E0] text-black"}`}
                      onClick={() => setActiveTab("calendar")}
                    >
                      Calendar View
                    </button>
                    <button
                      className={`px-10 py-2 rounded ${activeTab === "list" ? "bg-[#034A3D] text-white" : "bg-[#E0E0E0] text-black"}`}
                      onClick={() => setActiveTab("list")}
                    >
                      List View
                    </button>
                  </div>
                </div>


                {activeTab === "calendar" ? (
                  <CalendarPage />
                ) : (

                  <div className="bg-white  border border-[#E0E0E0]">
                    <table className="w-full border-collapse rounded-2xl">
                      <thead>
                        <tr className="bg-gray-100">
                         
                          <th className="text-left p-3 text-sm text-[#555555] font-semibold">Sr.No.</th>
                          <th className="text-left p-3 text-sm text-[#555555] font-semibold">Service</th>
                          <th className="text-left p-3 text-sm text-[#555555] font-semibold">Patient</th>
                          <th className="text-left p-3 text-sm text-[#555555] font-semibold">Doctor</th>
                          <th className="text-left p-3 text-sm text-[#555555] font-semibold">State</th>
                          <th className="text-left p-3 text-sm text-[#555555] font-semibold">Service Price</th>
                          <th className="text-left p-3 text-sm text-[#555555] font-semibold">Status</th>
                          <th className="text-left p-3 text-sm text-[#555555] font-semibold">Action</th>
                        </tr>
                      </thead>
                      <tbody>
                        {
                          dashboardAppointment?.data?.map((val: any, index: any) => {
                            const appointments = JSON.parse(val.appointment);

                            return (
                              <tr className="border-b" key={`${index}`}>
                                <td className="p-3 text-sm text-[#333333] font-medium hover:underline cursor-pointer hover:text-[#034A3D] transition-colors duration-200" onClick={() => router.push(`/appointments/${val?._id}`)}>  {(index + 1) < 10 ? `0${index + 1}` : index + 1}</td>
                                <td className="p-3 text-sm text-[#333333] font-medium cursor-pointer hover:text-[#034A3D] transition-colors duration-200" onClick={() => router.push(`/appointments/${val?._id}`)}>{appointments?.cardName}
                                  {val.additional_document_status == "requested" ? (<>
                            <p className="text-yellow-600">
                              Note: Additional Document Pending
                            </p>
                             
                            </>)
                          :(
                            <>
                            <p className={
                              val.intake_form === null || val.file_name === null ? 'text-yellow-600' : ''
                            }>
                              {
                                val.intake_form === null && val.file_name === null
                                  ? 'Note: Intake Pending'
                                  : val.intake_form === null
                                    ? 'Note: Intake Pending'
                                    : val.file_name === null
                                      ? 'Note: Document Pending'
                                      : ''
                              }
                            </p>
                            </>
                          )  
                          }
                                </td>
                                <td className="p-3 text-sm text-[#333333] cursor-pointer hover:text-[#034A3D] transition-colors duration-200" onClick={() => router.push(`/appointments/${val?._id}`)}>
                                  <div className="font-medium" >
                                    {val?.user?.first_name.charAt(0).toUpperCase() + val?.user?.first_name.slice(1)}    {val?.user?.last_name.charAt(0).toUpperCase() + val?.user?.last_name.slice(1)}

                                  </div>
                                  <div className="text-sm flex">
                                    {formatToUS(appointments?.date)} {appointments?.time}
                                  </div>

                                </td>
                                <td className="p-3 text-sm text-[#333333] font-medium">
                                  {toTitleCase(val?.doctor?.name || 'N / A')}

                                </td>
                                <td className="p-3 text-sm text-[#333333] font-medium">{appointments?.state && (
                                  appointments.state.charAt(0).toUpperCase() + appointments.state.slice(1)
                                )}
                                </td>
                                <td className="p-3 text-sm text-[#333333] font-medium">{appointments?.cardPrize}</td>
                                <td className="p-3 text-sm font-medium">
                                  <div className="flex items-center space-x-2">
                                    <span
                                      className={`
        text-xs px-4 py-1 rounded 
        ${val?.status === 'need admin approval' ? 'bg-red-100 text-red-600' : ''}
         ${val?.status === 'completed' ? 'bg-blue-100 text-blue-600' : ''}
        ${val?.status === 'scheduled' ? 'bg-green-100 text-green-600' : ''}
        ${val?.status === 'pending' ? 'bg-yellow-100 text-yellow-600' : ''}
        ${val?.status === 'canceled' ? 'bg-red-100 text-red-600' : ''}
        ${val?.status === 'rescheduled' ? 'bg-yellow-100 text-yellow-600' : ''}
        ${val?.status === 'on hold' ? 'bg-purple-100 text-purple-600' : ''}                       
     
      `}
                                    >
                                      {val?.status
                                        ?.split(" ")
                                        .map((word: any) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
                                        .join(" ")}
                                    </span>
                                  </div>
                                </td>

                                <td className="p-3 relative">
                                  <button
                                    onClick={() => toggleDropdown(index)}
                                    className="text-[#000000] text-2xl focus:outline-none cursor-pointer"
                                  >
                                    &#x22EE;
                                  </button>
                                  {openDropdownId === index && (
                                    <div
                                      ref={dropdownRef}
                                      className="absolute right-0 mt-2 w-[160px] bg-white border border-gray-200 rounded shadow z-10"
                                    >
                                      {(permissions?.appointment?.view || isAdmin) && (
                                        <Link
                                          href={`/appointments/${val?._id}`}
                                          className="block px-4 py-2 text-sm text-dark hover:text-[#034A3D] cursor-pointer w-full text-left"
                                        >
                                          Profile
                                        </Link>
                                      )}
                                      {(val?.status == 'canceled' || val?.status == 'completed') ?
                                        "" :
                                        <>

                                        
                                              {/* {(val.status === 'on hold' || val.status == 'rescheduled')  && (

                                                   
                                                <Link
                                                  
                                                  href={`/reschedule/${val._id}`}
                                                  className="block px-4 py-2 text-sm text-dark hover:text-[#034A3D] cursor-pointer sm:text-sm"
                                                >
                                                  Re-Scheduled
                                                </Link>
                                              )} */}
                                       
                                             {/* <button
                                              onClick={() => {
                                              setFormData2({
                                              date: appointments?.date,
                                              time: appointments?.time,
                                              appointment_id: val._id,
                                              state: appointments?.state,
                                              doctorId: val?.doctor?._id,
                                              });
                                             setShowDoctorModal(true);
                                              }}
                                             className="inline ms-2 px-2 py-1 text-sm text-dark hover:text-[#034A3D] cursor-pointer"
                                             >
                                            Change Doctor
                                            </button> */}

                                            {( val.status != 'canceled' || val.status != 'pending' )  && (
                                             <Link
                                                                                  
                                             href={`/change-date-time/${val._id}`}
                                            className="block px-4 py-2 text-sm text-dark hover:text-[#034A3D] sm:text-sm"
                                             >
                                            Change Date & Time
                                             </Link>
                                            )}
                                              <button
                                            
                                                onClick={() => {
                                                  setFormData({
                                                    appointment_id: val._id,
                                                    user_id: admin_id,
                                                  })
                                                  setShowCancelModal(true)
                                                }}
                                                className="block px-4 py-2 text-sm text-dark hover:text-[#034A3D] cursor w-full text-left"
                                              >
                                                Cancel
                                              </button>                       
                                            </>

                                         
                                        
                                      }

                                     {/* <button
                                     onClick={() => {
                                      
                                                  setFormData({
                                                    appointment_id: val._id,
                                                    user_id: admin_id,
                                                  })
                                                  setShowEmailModal(true)
                                                }}
                                      className="block px-4 py-2 text-sm text-dark hover:text-[#034A3D] cursor w-full text-left"
                                     >Send Email</button> */}
                                    </div>
                                  )}

                                </td>

                              </tr>
                            );
                          })
                        }
                      </tbody>
                    </table>
                  </div>


                )}

                {/* <div className="flex justify-end ">
    {generatePagination({
          page: appointments.page,
          totalPages: appointments.totalPages,
          onPageChange: handlePageChange,
        })}
</div> */}

              </>


              {showCancelModal && (
                <div className="fixed inset-0 bg-black bg-opacity-30 flex items-center justify-center z-50">
                  <div className="bg-white p-6 rounded shadow-md w-full max-w-md">
                    <h2 className="text-xl font-semibold mb-4">Cancel Appointment</h2>
                    <form onSubmit={handleCancel}>
                      <input type="hidden" name="appointment_id" value={formData.appointment_id} />
                      <input type="hidden" name="user_id" value={formData.user_id} />
                      <textarea
                        className="w-full border rounded p-2 mb-4"
                        placeholder="Reason for cancellation"
                        value={reason}
                        onChange={(e) => setReason(e.target.value)}
                        required
                      />

                      <div className="flex justify-end space-x-2">
                       <button
                  onClick={() => setShowCancelModal(false)}
               className="px-4 py-2 text-sm border-2 border-dark rounded"
                >
               Cancel
                 </button>

                        <button
                          type="submit"
                          className="px-4 py-2 bg-red-500 text-white rounded"
                        >
                          Confirm 
                        </button>
                      </div>
                    </form>
                  </div>
                </div>
              )}






              {showEmailModal && (
        <div className="fixed inset-0 bg-black bg-opacity-30 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded shadow-md w-full max-w-md">
            <h2 className="text-xl font-semibold mb-4">Send Email</h2>
            <form onSubmit={handleSubmit}>
              <input type="hidden" name="appointment_id" value={formData.appointment_id} />
              <input type="hidden" name="user_id" value={formData.user_id} />

              {/* Subject Input */}
              <label htmlFor="subject" className="block mb-1 font-medium">Subject:</label>
              <input
                type="text"
                id="subject"
                name="subject"
                className="w-full border rounded p-2 mb-4"
                placeholder="Enter subject"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                required
              />

              {/* Reason Textarea */}
              <label htmlFor="reason" className="block mb-1 font-medium">Message:</label>
              <textarea
                id="message"
                name="message"
                className="w-full border rounded p-2 mb-4"
                placeholder="Message .."
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                required
              />

              {/* Action Buttons */}
              <div className="flex justify-end space-x-2">
                <button
                  type="button"
                  onClick={handleClose}
                  className="px-4 py-2 text-sm text-gray-600 hover:bg-gray-200 border border-gray-300 rounded"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 bg-red-500 text-white hover:bg-red-600 rounded"
                >
                  Confirm
                </button>
              </div>
            </form>
          </div>
        </div>
      )}


{showDoctorModal && (
  <div className="fixed inset-0 bg-black bg-opacity-30 flex items-center justify-center z-50">
    <div className="bg-white p-6 rounded shadow-md w-full max-w-md relative"> {/* added relative */}
      
      {/* Top-right Close button */}
      <button
        onClick={() => setShowDoctorModal(false)}
        className="absolute top-2 right-2 text-gray-500 hover:text-gray-700 font-bold text-3xl"
      >
        &times; 
      </button>

      <h2 className="text-xl font-semibold mb-4">Change Doctor</h2>

      {availableDoctors.length ? (
        <ul className="space-y-2 max-h-96 overflow-y-auto">
          {availableDoctors.map((doc: any) => (
            <li key={doc.doctorId} className="p-2 ">
              <div className="flex justify-between items-center">
                <p className="font-semibold"> {doc.name.charAt(0).toUpperCase() + doc.name.slice(1)}</p>
                <button
                  className="mt-2 px-3 py-2 bg-[#034A3D] text-white rounded text-sm"
                   onClick={() => 
                  
                   handleDoctorChange(doc.doctorId)
                   }
                >
                  Select
                </button>
              </div>
              {/* <p className="text-sm text-gray-500 mt-1">
                Available slots: {doc.slots.map(s => s.time).join(", ")}
              </p> */}
            </li>
          ))}
        </ul>
      ) : (
        <p>No other doctors available for this time slot.</p>
      )}

    </div>
  </div>
)}


              {showModal && (
                <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center">
                  <div className="bg-white p-6 rounded-lg w-full max-w-md">
                    <h2 className="text-lg font-semibold mb-4">Add Note</h2>
                    <form onSubmit={handleNoteSubmit}>
                      <input type="hidden" name="appointment_id" value={formData.appointment_id} />
                      <input type="hidden" name="user_id" value={formData.user_id} />

                      <div className="mb-4">
                        <label className="block text-sm mb-1">Note</label>
                        <textarea
                          name="note"
                          value={formData.note}
                          onChange={(e) => setFormData({ ...formData, note: e.target.value })}
                          required
                          className="w-full border px-3 py-2 rounded"
                        />
                      </div>
                      <div className="flex justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => setShowModal(false)}
                          className="px-4 py-2 border rounded"
                        >
                          Cancel
                        </button>
                        <button
                          type="submit"
                          className="px-4 py-2 bg-[#034A3D] text-white rounded"
                        >
                          Save
                        </button>
                      </div>
                    </form>
                  </div>
                </div>
              )}

            </main>
          </div>
        </div>
      </DashboardGuard>
    </>
  );
}
