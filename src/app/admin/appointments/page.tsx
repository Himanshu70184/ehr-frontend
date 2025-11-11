"use client";

import { useState, useEffect, useRef, use } from "react";
import Link from "next/link";
import Cookies from 'js-cookie';
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';
import { format } from 'date-fns';
import { useAppSelector, useAppDispatch } from "@/src/hooks/hooks";
import { fetchAppointments } from "@/src/store/appointmentSlice";
import { fetchStaffPermissions } from "@/src/store/staffpermissions";
import { fetchStates } from "@/src/store/stateSlice";
import { fetchDoctorData } from '@/src/store/alldoctordataSlice';
import CalendarPage from "@/src/app/components/admin/calander";
import { formatToUS } from '@/src/utils/dateHelpers';
import { toast } from "react-toastify";
import { Adminapprove, staffData, createNotes, CancelAppointment, SendNotification,getAnotherDoctors,changeDoctorToAnother } from "@/src/app/service/config.service";
import { useRouter } from "next/navigation";

type PaginationProps = {
  page: number;
  totalPages: number;
  onPageChange: (newPage: number) => void;
  
};
export default function Appointment() {
  const [activeTab, setActiveTab] = useState<"list" | "calendar">("list");
  const [openDropdownId, setOpenDropdownId] = useState<string | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [showCancelModal, setShowCancelModal] = useState(false);
  const [reason, setReason] = useState('');
  const [admin_id, setAdmin_id] = useState<any>(null)
  const [isAdmin, setIsAdmin] = useState<any>(null)
  const [staffDetail, setStaffDetail] = useState<any>(null);
  const [selectedDate, setSelectedDate] = useState<any>(null);
  const [startSelectedDate, setStartSelectedDate] = useState(null);
  const [endSelectedDate, setEndSelectedDate] = useState(null);
  const [openChangeDoctor, setOpenChangeDoctor] = useState(false);
  const [availableDoctors, setAvailableDoctors] = useState([]);
  const [showDoctorModal, setShowDoctorModal] = useState(false);
  const [formData2, setFormData2] = useState<any>({});
  const [doctorOldId, setDoctorOldId] = useState<any>(null);
    const [open, setOpen] = useState(false);
  const [formData, setFormData] = useState<any>({
    appointment_id: "",
    user_id: "",
    email:"",
    note: "",
    assignedby: "",
    start_date: "",   // New field: week, month, year
    end_date: "",  // New field: 1, 2, 3, etc.
  });
  const [filters, setFilters] = useState({
    search: '',
    status: '',
    state: '',
    date: '',
    doctorName: '',
  });
  const datepickerRef: any = useRef(null);
  const handleIconClick = () => {
    datepickerRef.current.setFocus(); // This will open the calendar popup
  };

  const datepickerRef1: any = useRef(null);
  const handleIconClick1 = () => {
    datepickerRef1.current.setFocus();
  }
  const datepickerRef2: any = useRef(null);
  const handleIconClick2 = () => {
    datepickerRef2.current.setFocus();
  }

  const handleDateStart = (date: any) => {
    setStartSelectedDate(date);

  }
  const handleDateEnd = (date: any) => {
    setEndSelectedDate(date);
  }


  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFilters(prev => ({ ...prev, [name]: value }));
  };

  const handleSearch = () => {
    // console.log(filters);
    dispatch(fetchAppointments({ ...filters, page: 1, limit: 10 }));
    setCurrentPage(1);

  };
  // const handleDateChange = (date: any) => {
  //   setSelectedDate(date);
  //   const formatted = format(date, 'dd-MM-yyyy');
  //   console.log('Selected date:', formatted);
    
  // };
const handleDateChange = (date: any) => {
  setSelectedDate(date);
  const formatted = format(date, 'yyyy-MM-dd');  // Send this format to backend
  dispatch(fetchAppointments({ ...filters, page: 1, limit: 10, date: formatted }));
  setCurrentPage(1);
};
  const dropdownRef = useRef<HTMLDivElement | null>(null);
  const router = useRouter();

  const { appointments }: any = useAppSelector((state) => state.appointments);
  const { states, status, error }: any = useAppSelector((state) => state.states);
  const { permissions }: any = useAppSelector((state) => state.staffpermissions);
  console.log(" appointments", appointments)
  const dispatch = useAppDispatch();
  const [currentPage, setCurrentPage] = useState<number>(appointments?.page);
  const { doctorsData }: any = useAppSelector((state) => state.doctorsData);
  console.log("doctorData", doctorsData);

  useEffect(() => {
    const admin: any = localStorage.getItem("data");
    const parseData = JSON.parse(admin);
    console.log(parseData);
    const id = parseData._id;
    setAdmin_id(id)
    // console.log(admin_id);
    const isAdminCookie = Cookies.get("Admin");
    setIsAdmin(isAdminCookie);
  }, [])

  useEffect(() => {
    dispatch(fetchAppointments({ ...filters, page: currentPage || 1, limit: 10 }));
    dispatch(fetchStates());
    dispatch(fetchStaffPermissions());
    dispatch(fetchDoctorData());
  }, [dispatch]);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setOpenDropdownId(null);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  const handleApprove = async (id: any) => {
    try {
      const response = await Adminapprove(id);
      if (response.success) {
        dispatch(fetchAppointments({ ...filters, page: currentPage || 1, limit: 10 }));
        toast.success("Appointment approved successfully");
      } else {
        toast.error(response.message);
      }
    } catch (error) {
      console.log(error);
    }
  };
  const handleStaffdata = async () => {
    const response = await staffData();
    if (response.success) {
      // console.log(response.data)
      setStaffDetail(response.data)
    }
    else {
      console.log(response.message);
    }
  }
  useEffect(() => {
    handleStaffdata()
  }, [])



  const handleNoteSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // if (!formData.note.trim() || !formData.timeframeType || !formData.timeframeValue) {
    //   toast.error("Please complete the task details");
    //   return;
    // }

    const fullTimeframe = `${formData.timeframeValue} ${formData.timeframeType}${formData.timeframeValue > 1 ? "s" : ""}`;

    try {
      const response = await createNotes({
        ...formData,
        timeframe: fullTimeframe,
      });

      if (response.success) {
        toast.success("Task added successfully");
        setShowModal(false);
        setFormData({
          appointment_id: "",
          user_id: "",
          note: "",
          start_date: "",
          assignedby: "",
          timeframeType: "",
          timeframeValue: "",
        });
      } else {
        toast.error(response.message);
      }
    } catch (error) {
      toast.error("Server error while adding task");
    }
  };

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
              className={`border border-[#DFEAF2] p-3 rounded w-10 h-10 flex items-center justify-center ${pageNumber === page ? 'bg-[#034A3D] text-white' : 'bg-white text-black hover:bg-gray-100'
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

  console.log()
  // const handlePageChange = (newPage: number) => {
  //   setCurrentPage(newPage);
  //   dispatch(fetchAppointments({ ...filters, page: newPage, limit: 10 }));
  // };
const handlePageChange = (newPage: number) => {
  setCurrentPage(newPage);

  // format the selected date if it exists
  const formattedDate:any = selectedDate ? format(selectedDate, "yyyy-MM-dd") : null;

  dispatch(
    fetchAppointments({
      ...filters,
      date: formattedDate, // include the selected date
      page: newPage,
      limit: 10,
    })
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
      const notify = [{
        user_id: response.data.user_id,
        heading: 'Appointent Canceled',
        route: formData.appointment_id,
        message: `Admin has canceled your appointment , reason:${response.data.cancel_detail.reason}`

      },
      {
        user_id: '67d2746e77991c523ae8167f',
        heading: 'Appointment Canceled',
        route: formData.appointment_id,
        message: `You canceled a appointment.`
      }, {
        user_id: response.doctor_id.doctor_id,
        heading: 'Appointment Canceled',
        route: formData.appointment_id,
        message: `Admin has canceled a appointment. reason:${response.data.cancel_detail.reason}`
      }]
      await SendNotification({ data: notify })
      dispatch(fetchAppointments({ ...filters, page: currentPage || 1, limit: 10 }));
      setShowCancelModal(false);
      setFormData({ appointment_id: "", user_id: "", note: "" });
    } else {
      toast.error(response.message);
    }
    console.log('Cancel payload:', payload);

    // TODO: Submit payload to your backend API here

    setShowCancelModal(false); // This should match your modal toggle state
  };

  const resetFilters = () => {
    const emptyFilters = {
      search: '',
      name: '',
      state: '',
      status: '',
      doctorName: '',
      date: ''
    };

    setFilters(emptyFilters);
    setSelectedDate(null);
    dispatch(fetchAppointments({ page: 1, limit: 10 }));
    setCurrentPage(1);
  };

  function toTitleCase(str: any) {
    return str
      .toLowerCase()
      .split(' ')
      .map((word: any) => word.charAt(0).toUpperCase() + word.slice(1))
      .join(' ');
  }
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
    dispatch(fetchAppointments({ ...filters, page: currentPage || 1, limit: 10 }));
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

  return (
    <>
      <div className="py-4 border-b border-b-[#D9D9D9] border-solid px-7 flex flex-col sm:flex-row sm:justify-between sm:items-center">
        {/* Left side: Title & breadcrumb */}
        <div className="mb-3 sm:mb-0">
          <h1 className="text-2xl text-[#034A3D]">Appointments</h1>
          <p className="text-sm pt-2">
            <span className="text-[#034A3D]"><Link href='/'>Dashboard</Link></span> &gt; Appointment
          </p>
        </div>

        {/* Right side: Button */}
        {isAdmin && (
          <div>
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
          </div>
        )}
      </div>


      <main className="flex-1 px-6">

        <div className="flex gap-4 py-4 flex-wrap">
          {/* <input
            name="search"
            value={filters.search}
            onChange={handleInputChange}
            placeholder="Search ..."
            className="border p-2 rounded"
          /> */}
          <input
  name="search"
  value={filters.search}
  onChange={handleInputChange}
  onKeyDown={(e) => e.key === "Enter" && handleSearch()}
  placeholder="Search ..."
  className="border p-2 rounded"
/>

          {/*  Dropdown DoctorName */}
       <select
  name="doctorName"
  value={filters.doctorName}
  onChange={handleInputChange}
  className="border px-4 py-2 rounded focus:outline-none"
>
  <option value="">Select Doctor Name</option>
  {doctorsData?.data
    ?.filter((doctor: any) => doctor.status?.toLowerCase() === "active") // only active doctors
    .map((doctor: any, idx: number) => (
      <option key={idx} value={doctor._id}>
        {doctor.name
          ? doctor.name.charAt(0).toUpperCase() + doctor.name.slice(1)
          : "N/A"}
      </option>
    ))}
</select>



          {/* ✅ State Dropdown */}
          <select
            name="state"
            value={filters.state}
            onChange={handleInputChange}
            className="border px-8 rounded"
          >
            <option value="">Select State</option>
            {
              status === 'succeeded' && states?.data[0]?.states.length > 0 &&
              states?.data[0]?.states.map((state: string, idx: number) => (
                <option key={idx} value={state}>
                  {state.charAt(0).toUpperCase() + state.slice(1)}
                </option>
              ))}
          </select>

          {/* ✅ Status Dropdown */}
          <select
            name="status"
            value={filters.status}
            onChange={handleInputChange}
            className="border p-2 rounded"
          >
            <option value="">Select Status</option>
            <option value="scheduled">Scheduled</option>
            <option value="canceled">Canceled</option>
            <option value="completed">Completed</option>
            <option value="on hold">On Hold</option>
            <option value="rescheduled">Rescheduled</option>
            <option value="pending">Pending</option>
            <option value="need admin approval">Need Admin Approval</option>
          </select>

          <button
            onClick={resetFilters}
            className="bg-gray-300 text-black px-8 py-2 rounded"
          >
            Clear
          </button>

          <button type="submit" onClick={handleSearch} className="bg-[#034A3D] text-white px-6 py-2 rounded">
            Search
          </button>
        </div>
        <div className="flex items-center justify-between px-6 py-4">
          <div className="flex gap-4">
            <button
              className={`px-10 py-2 rounded ${activeTab === "list" ? "bg-[#034A3D] text-white" : "bg-[#E0E0E0] text-black"}`}
              onClick={() => setActiveTab("list")}
            >
              List View
            </button>

            <button
              className={`px-6 py-2 rounded ${activeTab === "calendar" ? "bg-[#034A3D] text-white" : "bg-[#E0E0E0] text-black"}`}
              onClick={() => setActiveTab("calendar")}
            >
              Calendar View
            </button>


          </div>

          {/* Display selected date on the far right */}
          {activeTab === "list" && (
            <div className="relative  mb-6 mt-6  border border-gray-300 focus:outline-none focus:ring-50">
              <DatePicker
                ref={datepickerRef}
                selected={selectedDate}
                onChange={handleDateChange}
                dateFormat="MM-dd-yyyy"
                placeholderText="Select Date"
                
                className="p-2 placeholder-black rounded  focus:outline-none focus:ring-0 focus:border-transparent" />
              <img
                src="/img/calender.svg"
                alt="Calendar Icon"
                className="absolute right-3 top-1/2 transform -translate-y-1/2 w-5 h-5 cursor-pointer"
                onClick={handleIconClick}
              />
            </div>
          )}

        </div>



        {activeTab === "list" ? (
          <>
            <div className="bg-white  border border-[#E0E0E0]">
              <table className="w-full border-collapse">
                <thead>
                  <tr className="bg-gray-100">
                    {/* <th className="text-left p-3 text-sm text-[#555555] font-semibold"><input type="checkbox" /></th> */}
                    <th className="text-left p-3 text-sm text-[#555555] font-semibold">Sr.No.</th>
                    <th className="text-left p-3 text-sm text-[#555555] font-semibold">Service</th>
                    <th className="text-left p-3 text-sm text-[#555555] font-semibold">Patient</th>
                    {/* <th className="text-left p-3 text-sm text-[#555555] font-semibold">Date</th> */}
                    <th className="text-left p-3 text-sm text-[#555555] font-semibold" >Doctor</th>
                    <th className="text-left p-3 text-sm text-[#555555] font-semibold">State</th>
                    <th className="text-left p-3 text-sm text-[#555555] font-semibold">Coupon Code</th>
                    <th className="text-left p-3 text-sm text-[#555555] font-semibold">Service Price</th>
                    <th className="text-left p-3 text-sm text-[#555555] font-semibold">Status</th>
                    <th className="text-left p-3 text-sm text-[#555555] font-semibold">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {/* {appointments?.data?.map((val: any, index: number) => */}
                  {(() => {
                    const formattedSelectedDate = selectedDate ? format(selectedDate, 'dd-MM-yyyy') : null;

                    const filteredAppointments = appointments?.data?.filter((val: any) => {
                      console.log("val.appointment.appointment", val.appointment);
                      const app = JSON.parse(val.appointment);
                      return !formattedSelectedDate || app.date === formattedSelectedDate;
                    }) || [];

                    if (filteredAppointments.length === 0) {
                      return (
                        <tr>
                          <td colSpan={10} className="text-center py-4 text-gray-500">
                            No appointments found {selectedDate ? 'for the selected date.' : ''}.
                          </td>
                        </tr>
                      );
                    }

                    return filteredAppointments.map((val: any, index: number) => {
                      console.log("valgfg", val);
                      const app = JSON.parse(val.appointment);
                      return (
                        <tr key={`${index}`} className="border-b">
                          {/* <td className="p-3"><input type="checkbox" /></td> */}
                          <td className="p-3 text-sm text-[#333333] font-medium hover:underline cursor-pointer  hover:text-[#034A3D] transition-colors duration-200" onClick={() => router.push(`/appointment/${val._id}`)}>  {(val.srNo) < 10 ? `0${val.srNo}` : val.srNo}</td>
                          <td className="p-3 cursor-pointer hover:text-[#034A3D] transition-colors duration-200" onClick={() => router.push(`/appointment/${val._id}`)}>{app.cardName}
                            
                            {(val.additional_document_status == "requested" && val.status !== "canceled") ? (<>
                            <p className="text-yellow-600">
                              Note: Additional Document Pending
                            </p>
                             
                            </>)
                          :(
                            <>
                           <p
                           className={
                           (val.intake_form === null || val.file_name === null) && status !== "canceled"
                           ? "text-yellow-600 "
                           : ""
                           }
                           >
  {val.status !== "canceled" ? (
    val.intake_form === null && val.file_name === null
      ? "Note: Intake Pending"
      : val.intake_form === null
      ? "Note: Intake Pending"
      : val.file_name === null
      ? "Note: Document Pending"
      : ""
  ) : (
    ""
  )}
</p>

                            </>
                          )  
                          }
                           

                          </td>
                          <td className="p-3 cursor-pointer hover:text-[#034A3D] transition-colors duration-200" onClick={() => router.push(`/appointments/${val?._id}`)}>
                            <div>
                              {val?.user?.first_name.charAt(0).toUpperCase() + val?.user?.first_name.slice(1)}{" "}
                              {val?.user?.last_name.charAt(0).toUpperCase() + val?.user?.last_name.slice(1)}
                            </div>
                            <div className="text-sm flex">
                              {formatToUS(app?.date)}
                            </div>
                            <div className="text-sm flex">
                              {app?.time}
                            </div>
                          </td>

                          {/* <td className="p-3">{app.date} {app.time}</td> */}
                          <td className="p-3 " >{val?.doctor?.name.charAt(0).toUpperCase() + val?.doctor?.name.slice(1) || "N/A"}</td>
                          <td className="p-3">{app.state.charAt(0).toUpperCase() + app.state.slice(1)}</td>
                          <td className="p-3">{val?.discountcoupon?.coupon_code || "Not Applied"}</td>
                          <td className="p-3">{app.cardPrize}</td>
                          <td className="p-3 font-medium">
                            <div className="flex items-center space-x-2">
                              <span className={`text-xs px-4 py-1 inline rounded ${val.status === 'need admin approval' ? 'bg-red-100 text-red-600' :
                                val.status === 'completed' ? 'bg-blue-100 text-blue-600' :
                                  val.status === 'scheduled' ? 'bg-green-100 text-green-600' :
                                    val.status === 'on hold' ? 'bg-purple-100 text-purple-600' :
                                      val.status === 'canceled' ? 'bg-red-100 text-red-600' :
                                        'bg-yellow-100 text-yellow-600'
                                }`}>
                                {val?.status
                                  ?.split(" ")
                                  .map((word: any) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
                                  .join(" ")}
                              </span>
                            </div>
                          </td>
                          <td className="p-3 relative">
                            <button
                              onClick={() =>
                                setOpenDropdownId(prev => prev === `${index}` ? null : `${index}`)
                              }
                              className="text-2xl"
                            >
                              &#x22EE;
                            </button>


                            {openDropdownId === `${index}` && (
                              <div
                                ref={dropdownRef}
                                className="absolute right-0 mt-2 w-[160px] bg-white border border-gray-200 rounded shadow z-10"
                              >
                                {(permissions?.appointment?.view || isAdmin) && (
                                  <Link
                                    href={`/appointment/${val._id}`}
                                    className="block px-4 py-2 text-sm text-dark hover:text-[#034A3D]"
                                  >
                                    Profile
                                  </Link>
                                )}
                                {(val.status === 'canceled' || val.status === 'completed') ?
                                  "" :
                                  <>
                                   
                                      <button
                                        onClick={() => {
                                          setFormData({
                                            appointment_id: val._id,
                                            user_id: admin_id,
                                            note: "",
                                          });
                                          setShowModal(true);
                                          setOpenDropdownId(null);
                                        }}
                                        className="block px-4 py-2 text-sm text-dark hover:text-[#034A3D] w-full text-left"
                                      >
                                        Add New Task
                                      </button>
                                   

                                        {/* {(val.status == 'rescheduled' || val.status == 'on hold') && (


                                          <Link
                                           
                                            href={`/reschedule/${val._id}`}
                                            className="block px-4 py-2 text-sm text-dark hover:text-[#034A3D] sm:text-sm"
                                          >
                                            Re-Scheduled
                                          </Link>
                                        )} */}

                                    {/* {(val.status === 'scheduled' || val.status === 'reschduled') && (
                                         <>
                                         <button
                                         onClick={() => {
                                        setFormData2({
                                       date: app?.date,
                                       time: app?.time,
                                       appointment_id: val._id,
                                     state: app?.state,
                                     doctorId: val?.doctor?._id,
                                     
                                         });
                                     setShowDoctorModal(true);
                                        }}
                                    className=" px-4 py-2 text-sm text-dark hover:text-[#034A3D] cursor-pointer w-full text-left"
                                     >
                                     Change Doctor
                                          </button>
 
                                          </>
                                    )} */}

                                           {(val.status != 'canceled' || val.status != 'pending') && (
                                              <>
                                             <Link
                                      
                                            href={`/change-date-time/${val._id}`}
                                            className="block px-4 py-2 text-sm text-dark hover:text-[#034A3D] sm:text-sm"
                                          >
                                           Change Date & Time
                                          </Link>
</>
 )}
                                        <button
                        
                                          onClick={() => {
                                            setFormData({
                                              appointment_id: val._id,
                                              user_id: admin_id,
                                            })
                                            setShowCancelModal(true)
                                          }}
                                          className="block px-4 py-2 text-sm text-dark hover:text-[#034A3D] w-full text-left"
                                        >
                                          Cancel
                                        </button>

                                      


                                      
                                   
                                  </>
                                }
                              </div>
                            )}
                          </td>
                        </tr>
                      );
                    });
                  })()}
                </tbody>
              </table>
            </div>
            <div className="flex justify-end ">
              {generatePagination({
                page: appointments?.page,
                totalPages: appointments?.totalPages,
                onPageChange: handlePageChange,
              })}
            </div>
          </>
        ) : (
          <div className="bg-white rounded-lg p-6 border border-[#E0E0E0]">
            <CalendarPage fillterData={JSON.stringify(appointments)} />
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
            </li>
          ))}
        </ul>
      ) : (
        <p>No other doctors available for this time slot.</p>
      )}

    </div>
  </div>
)}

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
                    className="px-4 py-2 text-sm text-gray-600 hover:bg-gray-200 rounded"
                  >
                    Close
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 bg-red-500 text-white rounded"
                  >
                    Confirm Cancel
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {openChangeDoctor && (
          <div className="fixed inset-0 bg-black bg-opacity-30 flex items-center justify-center z-50">
            <div className="bg-white p-6 rounded shadow-md w-full max-w-md">
              <h2 className="text-xl font-semibold mb-4"></h2>
              
            </div>
          </div>
        )}

        {showModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center">
            <div className="bg-white p-6 rounded-lg w-full max-w-md">
              <h2 className="text-lg font-semibold mb-4">Add Task</h2>
              <form onSubmit={handleNoteSubmit}>
                <input type="hidden" name="appointment_id" value={formData.appointment_id} />
                <input type="hidden" name="user_id" value={formData.user_id} />

                <div className="mb-4">
                  <label className="block text-sm mb-1">Task</label>
                  <textarea
                    name="note"
                    value={formData.note}
                    onChange={(e) => setFormData({ ...formData, note: e.target.value })}
                    required
                    className="w-full border px-3 py-2 rounded"
                  />
                </div>
             
                <div className="mb-4">
                  <label className="block text-sm mb-1">Assigned To</label>
                  <select
                    name="assigned_by"
                    value={formData.assignedby || ''}
                    onChange={(e) => setFormData({ ...formData, assignedby: e.target.value })}
                    required
                    className="w-full border px-3 py-2 rounded"
                  >
                    <option value="">Select staff</option>
                    {staffDetail
                      .filter((staff: any) => staff._id !== admin_id)  // exclude admin_id
                      .map((staff: any, index: number) => (
                        <option key={index} value={staff._id}>
                          {staff.name}
                        </option>
                      ))
                    }

                  </select>
                </div>
                {/* ADD TIMEFRAME HERE */}
                <div className="mb-4">
                  <label className="block text-sm">Date <span className="text-red-500">*</span></label>
                  <div className="relative mb-6 border border-gray-300 focus:outline-none focus:ring-50">
                    <DatePicker
                      ref={datepickerRef1}
                      selected={startSelectedDate}
                      onChange={(date: any | null) => {
                        setStartSelectedDate(date);
                        setFormData({ ...formData, start_date: date ? format(date, "MM-dd-yyyy") : "" });
                      }}
                      dateFormat="MM-dd-yyyy"
                      placeholderText="mm-dd-yyyy"
                      className="p-2 rounded focus:outline-none focus:ring-0 focus:border-transparent"
                    />
                    <img
                      src="/img/calender.svg"
                      alt="Calendar Icon"
                      className="absolute right-3 top-1/2 transform -translate-y-1/2 w-5 h-5 cursor-pointer"
                      onClick={handleIconClick1}
                    />
                  </div>
                  {!formData.start_date && (
                    <p className="text-red-500 text-xs">Date is required</p>
                  )}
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
                    className="px-6 py-2 bg-[#034A3D] text-white rounded"
                  >
                    Save
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </main>
    </>
  );
}
