"use client";

import Link from "next/link";
import { useEffect, useState, useRef } from "react";
import { useRouter } from "next/navigation";
import { fetchDoctors } from "@/src/store/doctorSlice";
import { fetchStates } from "@/src/store/stateSlice";
import { useAppDispatch, useAppSelector } from "@/src/hooks/hooks";
import CalendarPage from "../../components/doctor/calenderview";
import { formatToUS } from "@/src/utils/dateHelpers";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import { format } from "date-fns";

interface Filters {
  name: string;
  state: string;
  status: string;
}

export default function DoctorDashboard() {
  const [openDropdownIndex, setOpenDropdownIndex] = useState<number | null>(null);
  const dropdownRef = useRef<HTMLDivElement | null>(null);
  const [activeTab, setActiveTab] = useState<"list" | "calendar">("list");
  const [allAppointments, setAllAppointments] = useState<any[]>([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedDate, setSelectedDate] = useState<any>(null);
  const limit = 10;
  const router = useRouter();
  const dispatch = useAppDispatch();

  const [filters, setFilters] = useState<Filters>({
    name: "",
    state: "",
    status: "",
  });

  const datepickerRef: any = useRef(null);
  const handleIconClick = () => datepickerRef.current.setFocus();

  const handleDateChange = (date: any) => {
    setSelectedDate(date);
    setCurrentPage(1);
  };

  const { users, status, error } = useAppSelector((state: any) => state.doctors);
  const { states } = useAppSelector((state: any) => state.states);

  // Fetch initial data
  useEffect(() => {
    const data = localStorage.getItem("data");
    if (data) {
      const parsedData = JSON.parse(data);
      const doctor_id = parsedData?._id;
      if (doctor_id) {
        dispatch(fetchDoctors({ filters: { page: 1, limit: 9999 }, id: doctor_id })); // Fetch all once
        dispatch(fetchStates());
      }
    }
  }, [dispatch]);

  // Filter out "need admin approval" once
  useEffect(() => {
    if (Array.isArray(users?.appointment)) {
      const filtered = users.appointment.filter((val: any) => {
        const appointment = val?.appointment_id;
        if (!appointment) return false;
        if (appointment.status === "need admin approval") return false;
        return true;
      });
      setAllAppointments(filtered);
      setCurrentPage(1);
    }
  }, [users?.appointment]);

  // Close dropdown on outside click
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setOpenDropdownIndex(null);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFilters((prev) => ({ ...prev, [name]: value }));
  };

  // Filter data based on search and date — all done in frontend
  const filteredAppointments = allAppointments.filter((val: any) => {
    const appointment = val?.appointment_id;
    if (!appointment) return false;

    const rawAppointment = appointment.appointment?.[0];
    if (!rawAppointment) return false;
    const appointmentData = JSON.parse(rawAppointment);

    if (selectedDate) {
      const formattedDate = format(selectedDate, "dd-MM-yyyy");
      if (appointmentData.date !== formattedDate) return false;
    }

    if (filters.name) {
      const fullName =
        (appointment.user_id?.first_name + " " + appointment.user_id?.last_name).toLowerCase();
      if (!fullName.includes(filters.name.toLowerCase())) return false;
    }

    if (filters.state && appointmentData.state?.toLowerCase() !== filters.state.toLowerCase())
      return false;

   if (filters.status) {
  const status = appointment.status?.toLowerCase();

  // If filter is "scheduled", include both "scheduled" and "rescheduled"
  if (filters.status.toLowerCase() === "scheduled") {
    if (status !== "scheduled" && status !== "rescheduled") return false;
  } else if (status !== filters.status.toLowerCase()) {
    return false;
  }
}


    return true;
  });

  // Paginate frontend data
  const totalPages = Math.ceil(filteredAppointments.length / limit);
  // const paginatedAppointments = filteredAppointments.slice(
  //   (currentPage - 1) * limit,
  //   currentPage * limit
  // );
  // Sort appointments: latest date first, then by time ascending
const sortedAppointments = [...filteredAppointments].sort((a: any, b: any) => {
  try {
    const aData = JSON.parse(a.appointment_id.appointment[0]);
    const bData = JSON.parse(b.appointment_id.appointment[0]);

    // Parse date + time
    const aDateTime = new Date(`${aData.date} ${aData.time}`);
    const bDateTime = new Date(`${bData.date} ${bData.time}`);

    // Sort by date descending (latest first)
    if (bDateTime.getTime() !== aDateTime.getTime()) {
      return bDateTime.getTime() - aDateTime.getTime();
    }

    // If same date, sort by time ascending
    const parseTime = (t: string) => {
      const [hour, minute] = t.replace(/(am|pm)/i, "").trim().split(":");
      let h = parseInt(hour);
      if (/pm/i.test(t) && h !== 12) h += 12;
      if (/am/i.test(t) && h === 12) h = 0;
      return h * 60 + (parseInt(minute) || 0);
    };

    return parseTime(aData.time) - parseTime(bData.time);
  } catch (err) {
    return 0;
  }
});

// Apply pagination on sorted data
const startIndex = (currentPage - 1) * limit;
const paginatedAppointments = sortedAppointments.slice(startIndex, startIndex + limit);


  const handleSearch = () => setCurrentPage(1);
  const handleClear = () => {
    setFilters({ name: "", state: "", status: "" });
    setSelectedDate(null);
    setCurrentPage(1);
  };

  const handlePageChange = (newPage: number) => setCurrentPage(newPage);

  const generatePagination = ({
    page,
    totalPages,
    onPageChange,
  }: {
    page: number;
    totalPages: number;
    onPageChange: (page: number) => void;
  }) => {
    if (!totalPages || totalPages <= 1) return null;
    const pagesToShow = 5;
    const pageNumbers: number[] = [];
    let startPage = Math.max(page - Math.floor(pagesToShow / 2), 1);
    let endPage = Math.min(startPage + pagesToShow - 1, totalPages);
    if (endPage - startPage < pagesToShow - 1) {
      startPage = Math.max(endPage - pagesToShow + 1, 1);
    }
    for (let i = startPage; i <= endPage; i++) pageNumbers.push(i);
    return (
      <div className="flex  justify-end items-center gap-2 mt-6">
        <button
          onClick={() => page > 1 && onPageChange(page - 1)}
          disabled={page === 1}
          className={`border border-[#DFEAF2] p-3 rounded bg-white flex items-center justify-center ${page === 1 ? 'opacity-50 cursor-not-allowed' : 'hover:bg-gray-100'
              }`}
        >
         <img src="/img/Frame 5055 (1).png" alt="left" />
        </button>
        {pageNumbers.map((num) => (
          <button
            key={num}
            onClick={() => onPageChange(num)}
            className={`px-3 py-1 rounded border ${
              page === num
                ? "bg-[#034A3D] text-white border-[#034A3D]"
                : "bg-white hover:bg-gray-100"
            }`}
          >
            {num}
          </button>
        ))}
        {totalPages > pageNumbers[pageNumbers.length - 1] && (
          <>
            <span className="px-1 text-gray-500">...</span>
            <button
              onClick={() => onPageChange(totalPages)}
              className="px-3 py-1 rounded border bg-white hover:bg-gray-100"
            >
              {totalPages}
            </button>
          </>
        )}
        <button
          onClick={() => page < totalPages && onPageChange(page + 1)}
          disabled={page === totalPages}
          className={`border border-[#DFEAF2] p-3 rounded bg-white flex items-center justify-center ${page === totalPages ? 'opacity-50 cursor-not-allowed' : 'hover:bg-gray-100'
              }`}
        >
         <img src="/img/Frame 5055.png" alt="right" />
        </button>
      </div>
    );
  };

  return (
    <main className="flex-1 p-6">
      <div className="py-4 border-b border-b-[#D9D9D9]">
        <h1 className="text-2xl text-[#034A3D]">Appointments</h1>
        <p className="text-sm pt-2">
          <span className="text-[#034A3D]">Dashboard </span> &gt; Appointment
        </p>
      </div>

      {status === "failed" && <p className="mt-6 text-sm text-red-600">Error: {error}</p>}

      {/* Search Filters */}
      <div className="flex flex-wrap items-center gap-4 mt-6 mb-4">
        <input
          type="text"
          name="name"
          placeholder="Search by patient name"
          value={filters.name}
          onChange={handleInputChange}
          onKeyDown={(e) => e.key === "Enter" && handleSearch()}
          className="border border-gray-300 rounded px-4 py-2 text-sm w-full sm:w-64"
        />

        <select
          name="state"
          value={filters.state}
          onChange={handleInputChange}
          className="border px-4 py-2 rounded text-sm"
        >
          <option value="">Select State</option>
          {states?.data?.[0]?.states?.map((state: string, idx: number) => (
            <option key={idx} value={state}>
              {state.charAt(0).toUpperCase() + state.slice(1)}
            </option>
          ))}
        </select>

        <select
          name="status"
          value={filters.status}
          onChange={handleInputChange}
          className="border px-4 py-2 rounded text-sm"
        >
          <option value="">Select Status</option>
          <option value="scheduled">Scheduled</option>
          <option value="canceled">Canceled</option>
          <option value="completed">Completed</option>
          {/* <option value="rescheduled">Rescheduled</option> */}
          {/* <option value="pending">Pending</option> */}
        </select>

        <button onClick={handleSearch} className="bg-[#034A3D] text-white px-4 py-2 rounded text-sm">
          Search
        </button>
        <button onClick={handleClear} className="bg-gray-200 text-black px-6 py-2 rounded text-sm">
          Clear
        </button>
      </div>

      <div className="flex items-center justify-between py-4">
        <div className="flex gap-4">
          <button
            className={`px-10 py-2 rounded ${
              activeTab === "list" ? "bg-[#034A3D] text-white" : "bg-[#E0E0E0] text-black"
            }`}
            onClick={() => setActiveTab("list")}
          >
            List View
          </button>
          <button
            className={`px-6 py-2 rounded ${
              activeTab === "calendar" ? "bg-[#034A3D] text-white" : "bg-[#E0E0E0] text-black"
            }`}
            onClick={() => setActiveTab("calendar")}
          >
            Calendar View
          </button>
        </div>

        {activeTab === "list" && (
          <div className="relative mb-6 mt-6 border border-gray-300">
            <DatePicker
              ref={datepickerRef}
              selected={selectedDate}
              onChange={handleDateChange}
              dateFormat="MM-dd-yyyy"
              placeholderText="Select Date"
              className="p-2 placeholder-black rounded focus:outline-none"
            />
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
          <div className="bg-white border border-[#E0E0E0]">
            <table className="w-full border-collapse rounded-2xl">
              <thead>
                <tr className="bg-[#F8F8F8]">
                  <th className="text-left p-3 text-sm text-[#555555] font-semibold">Sr.No.</th>
                  <th className="text-left p-3 text-sm text-[#555555] font-semibold">Patient Name</th>
                  <th className="text-left p-3 text-sm text-[#555555] font-semibold">
                    Appointment Type
                  </th>
                  <th className="text-left p-3 text-sm text-[#555555] font-semibold">State</th>
                  <th className="text-left p-3 text-sm text-[#555555] font-semibold">Date</th>
                  <th className="text-left p-3 text-sm text-[#555555] font-semibold">Time</th>
                  <th className="text-left p-3 text-sm text-[#555555] font-semibold">Status</th>
                  <th className="text-left p-3 text-sm text-[#555555] font-semibold">Action</th>
                </tr>
              </thead>
              <tbody>
                {paginatedAppointments.length > 0 ? (
                  paginatedAppointments.map((val: any, index: number) => {
                    const appointmentData = JSON.parse(val.appointment_id.appointment[0]);
                    const user = val.appointment_id?.user_id;
                    const appointmentStatus = val.appointment_id.status;
                    const statusClass =
                      appointmentStatus === "completed"
                        ? "bg-blue-100 text-blue-600"
                        : appointmentStatus === "scheduled"
                        ? "bg-green-100 text-green-600"
                        : appointmentStatus === "pending"
                        ? "bg-yellow-100 text-yellow-600"
                        : appointmentStatus === "canceled"
                        ? "bg-red-100 text-red-600"
                        : appointmentStatus === "rescheduled"
                        ? "bg-green-100 text-green-600"
                        : "bg-gray-100 text-gray-600";
                    return (
                      <tr key={val.appointment_id._id} className="border-b">
                        <td
                          className="p-3 text-sm text-[#333333] font-medium hover:underline cursor-pointer hover:text-[#034A3D] transition-colors duration-200"
                          onClick={() =>
                            router.push(`/doctor/appointment/${val.appointment_id._id}`)
                          }
                        >
                          {((currentPage - 1) * limit + (index + 1))
                            .toString()
                            .padStart(2, "0")}
                        </td>
                        <td className="p-3 text-sm text-[#333333] font-medium">
                          {user?.first_name?.charAt(0).toUpperCase() + user?.first_name?.slice(1)}{" "}
                          {user?.last_name?.charAt(0).toUpperCase() + user?.last_name?.slice(1)}
                        </td>
                        <td
                          className="p-3 text-sm text-[#333333] font-medium cursor-pointer hover:text-[#034A3D] transition-colors duration-200"
                          onClick={() =>
                            router.push(`/doctor/appointment/${val.appointment_id._id}`)
                          }
                        >
                          {appointmentData.cardName}
                        </td>
                        <td className="p-3 text-sm text-[#333333] font-medium">
                          {appointmentData.state?.charAt(0).toUpperCase() +
                            appointmentData.state?.slice(1)}
                        </td>
                        <td className="p-3 text-sm text-[#333333] font-medium">
                          {formatToUS(appointmentData.date)}
                        </td>
                        <td className="p-3 text-sm text-[#333333] font-medium">
                          {appointmentData.time}
                        </td>
                        <td className="p-3 text-sm text-[#333333] font-medium">
                          <span className={`text-xs px-4 py-1 rounded ${statusClass}`}>
                            {/* {appointmentStatus
                              ?.split(" ")
                              .map(
                                (word: any) =>
                                  word.charAt(0).toUpperCase() + word.slice(1).toLowerCase()
                              )
                              .join(" ")} */}
                              {(() => {


    if (appointmentStatus === "rescheduled") {
      return "Scheduled";
    }

    return appointmentStatus
      ?.split(" ")
      .map((word: string) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
      .join(" ");
  })()}
                          </span>
                        </td>
                        <td className="p-3 relative">
                          <Link
                            href={`/doctor/appointment/${val.appointment_id._id}`}
                            className="block px-4 py-2 text-sm cursor-pointer hover:text-[#034A3D] w-full text-left"
                          >
                            <img src="/img/view.png" alt="view" />
                          </Link>
                        </td>
                      </tr>
                    );
                  })
                ) : (
                  <tr>
                    <td colSpan={8} className="text-center p-6 text-gray-500 text-sm">
                      No appointments available.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
          {generatePagination({ page: currentPage, totalPages, onPageChange: handlePageChange })}
        </>
      ) : (
        <div className="bg-white rounded-lg p-6 border border-[#E0E0E0]">
          <CalendarPage fillterData={JSON.stringify(users)} />
        </div>
      )}
    </main>
  );
}
