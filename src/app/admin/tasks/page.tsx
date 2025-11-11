"use client";

import { useEffect, useState, useRef, } from "react";
import { toast } from "react-toastify";
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';
import Cookies from 'js-cookie';
import { differenceInDays, differenceInWeeks, differenceInMonths, format, set } from "date-fns";
import {
  updateNote,
  deleteNote,
  staffData,
  taskData,
  deteteAllNotes,
} from "../../service/config.service";
import Link from "next/link";
import { useRouter } from "next/navigation";

export default function Tasks() {
  const dropdownRef = useRef<HTMLDivElement | null>(null);

  // ------------------- STATE -------------------
  const [tasks, setTasks] = useState<any[]>([]);
  const [timeframe, setTimeframe] = useState<string>(""); // Top-level filter (not used in date filter logic)
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedTask, setSelectedTask] = useState<string>("");
  const [openDropdownId, setOpenDropdownId] = useState<string | null>(null);
  const [isFormModalOpen, setIsFormModalOpen] = useState(false);
  const [taskToEdit, setTaskToEdit] = useState<any>(null);
  const [staffDetail, setStaffDetail] = useState<any[]>([]);
    const [isAdmin, setIsAdmin] = useState<any>(null);
     const [admin_id, setAdmin_id] = useState<any>(null);
  // Use 'any' for Date object or null
  const [selectedDate, setSelectedDate] = useState<any>(null); 
  const router = useRouter();

  // ------------------- FETCH DATA -------------------
  const handleStaffData = async () => {
    const response = await staffData();
    if (response.success) setStaffDetail(response.data);
    else console.log(response.message);
  };

  const fetchAllTasks = async () => {
    const response = await taskData();
    if (response.success) setTasks(response.data);
    else toast.error("Failed to fetch tasks");
  };

  useEffect(() => {
    handleStaffData();
    fetchAllTasks();
  }, []);


  const datepickerRef: any = useRef(null);
  const handleIconClick = () => {
    // Correct way to focus/open the datepicker using the ref
    if (datepickerRef.current) {
        datepickerRef.current.setFocus(); 
    }
  };

  // HANDLER FOR DATEPICKER CHANGE
  const handleDateChange = (date: any) => {
    setSelectedDate(date);
    // Optional: console.log for debugging
    // const formatted = date ? format(date, 'MM-dd-yyyy') : 'null';
    // console.log('Selected date:', formatted);
  };

  // ------------------- DROPDOWN -------------------
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setOpenDropdownId(null);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);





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



  // ------------------- MODAL -------------------
  const Modal = ({
    isOpen,
    closeModal,
    note,
    timeframe,
  }: {
    isOpen: boolean;
    closeModal: () => void;
    note: string;
    timeframe: string;
  }) => {
    if (!isOpen) return null;

    let data: any = {};
    try {
      data = JSON.parse(note);
    } catch (e) {
      console.error("Invalid note JSON", e);
    }

    // This filteredNotes is only for the modal, not the main table
    const filteredNotes = data?.notes;

    return (
      <div className="fixed inset-0 flex justify-center items-center bg-gray-500 bg-opacity-50 z-50">
        <div className="bg-white p-6 rounded shadow-lg w-1/3">
          <div className="flex justify-between items-center">
            <h2 className="text-xl font-semibold">Task Details</h2>
          </div>

          {filteredNotes?.length > 0 ? (
            filteredNotes.map((val: any, index: number) => (
              <Link
                href={`/appointments/${data?.appointment?._id}`}
                key={index}
                target="_blank"
                rel="noopener noreferrer"
              >
                <div className="mt-4 p-4 border border-gray-200 rounded-md bg-gray-50 shadow-sm">
                  <p className="text-sm text-gray-600 mb-1">
                    <b>Task:</b> {val?.note || "No task description"}
                  </p>
                  <p className="text-sm text-gray-600 mb-1">
                    <b>Assigned To:</b> {data?.assignedby_user?.name || "Doctor"}
                  </p>
                  <p className="text-sm text-gray-600">
                    <b>Assigned Date:</b>{" "}
                    {val?.start_date ? format(new Date(val.start_date), "MM-dd-yyyy") : "N/A"}
                  </p>
                </div>
              </Link>
            ))
          ) : (
            <p className="text-center text-gray-500 mt-4">No tasks found</p>
          )}

          <div className="mt-4 flex justify-end">
            <button
              onClick={closeModal}
              className="bg-gray-500 text-white py-2 px-4 rounded"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    );
  };

  // ------------------- NOTE FORM MODAL (UNCHANGED) -------------------
  const NoteFormModal = ({ isOpen, closeModal, note }: { isOpen: boolean; closeModal: () => void; note: any }) => {
    const [noteContent, setNoteContent] = useState(note?.note || "");
    const [timeframeType, setTimeframeType] = useState<string>("");
    const [timeframeValue, setTimeframeValue] = useState<string>("");
    const [assignedBy, setAssignedBy] = useState<string>("");

    useEffect(() => {
      if (note) {
        setNoteContent(note.notes[0].note || "");
        setAssignedBy(note.assignedby || "");
        if (note.notes[0].timeframe) {
          const [value, typeRaw] = note.notes[0].timeframe.split(" ");
          const type = typeRaw?.endsWith("s") ? typeRaw.slice(0, -1) : typeRaw;
          setTimeframeType(type);
          setTimeframeValue(value);
        }
      }
    }, [note]);

    const handleSubmit = async () => {
      const finalTimeframe =
        timeframeValue && timeframeType
          ? `${timeframeValue} ${timeframeType}${Number(timeframeValue) > 1 ? "s" : ""}`
          : "";

      try {
        await updateNote({
          id: note._id,
          note: noteContent,
          assignedby: assignedBy,
          timeframe: finalTimeframe,
        });
        toast.success("Task updated successfully");
        closeModal();
        fetchAllTasks();
      } catch (error) {
        console.error(error);
        toast.error("Failed to update task");
      }
    };

    if (!isOpen) return null;

    return (
      <div className="fixed inset-0 flex justify-center items-center bg-gray-500 bg-opacity-50 z-50">
        <div className="bg-white p-6 rounded shadow-lg w-1/3">
          <h2 className="text-xl font-semibold">Edit Task</h2>
          <textarea
            className="w-full mt-4 border p-2 rounded"
            rows={5}
            value={noteContent}
            onChange={(e) => setNoteContent(e.target.value)}
          />
          <div className="mt-4">
            <label className="block mb-1 text-sm">Assigned To</label>
            <select
              value={assignedBy}
              onChange={(e) => setAssignedBy(e.target.value)}
              className="w-full border px-3 py-2 rounded"
            >
              <option value="">Select staff</option>
              {staffDetail.map((staff: any) => (
                <option key={staff._id} value={staff._id}>
                  {staff.name}
                </option>
              ))}
            </select>
          </div>
          <div className="mt-4">
            <label className="block mb-1 text-sm">Timeframe Type</label>
            <select
              value={timeframeType}
              onChange={(e) => {
                setTimeframeType(e.target.value);
                setTimeframeValue("");
              }}
              className="w-full border px-3 py-2 rounded"
            >
              <option value="">Select type</option>
              <option value="week">Week</option>
              <option value="month">Month</option>
              <option value="year">Year</option>
            </select>
          </div>
          {timeframeType && (
            <div className="mt-4">
              <label className="block mb-1 text-sm">Timeframe Duration</label>
              <select
                value={timeframeValue}
                onChange={(e) => setTimeframeValue(e.target.value)}
                className="w-full border px-3 py-2 rounded"
              >
                <option value="">Select duration</option>
                {Array.from({ length: 12 }, (_, i) => i + 1).map((num) => (
                  <option key={num} value={num}>
                    {num} {timeframeType}
                    {num > 1 ? "s" : ""}
                  </option>
                ))}
              </select>
            </div>
          )}
          <div className="mt-4 flex justify-end">
            <button
              onClick={closeModal}
              className="bg-gray-500 text-white py-2 px-4 rounded mr-2"
            >
              Cancel
            </button>
            <button
              onClick={handleSubmit}
              className="bg-[#034A3D] text-white py-2 px-4 rounded"
            >
              Update
            </button>
          </div>
        </div>
      </div>
    );
  };

  // ------------------- HANDLERS (UNCHANGED) -------------------
  const handleDeleteTask = async (taskId: string) => {
    try {
      await deteteAllNotes(taskId);
      toast.success("Task deleted successfully");
      fetchAllTasks();
      setOpenDropdownId(null);
    } catch (error) {
      toast.error("Failed to delete task");
    }
  };

  const openModal = (taskId: string) => {
    setSelectedTask(taskId);
    setIsModalOpen(true);
  };
  const closeModal = () => {
    setIsModalOpen(false);
    setSelectedTask("");
  };
  const openFormModal = (task: any) => {
    setTaskToEdit(task);
    setIsFormModalOpen(true);
  };
  const closeFormModal = () => {
    setIsFormModalOpen(false);
    setTaskToEdit(null);
  };
  
  // ------------------- FILTERED TASKS LOGIC -------------------
  // From your existing correct code:
const getFilteredTasks = () => {
    // Start with all tasks that have a user assigned
    let filtered = tasks?.filter((val) => val?.assignedby_user?.name);
    // 👇 THIS IS THE LOGIC YOU ASKED FOR: If a date is selected, apply the filter
    if (selectedDate) {
      // 1. Format the selected DatePicker date to a string (e.g., '10-02-2025')
      const selectedFormattedDate = format(selectedDate, 'MM-dd-yyyy');
      
      filtered = filtered.filter((val) => {
        const noteCreatedAt = val?.notes?.[0]?.createdAt;
        
        if (!noteCreatedAt) return false;
        
        // 2. Format the database date string (which is UTC) to the *same* string format
        const noteDateFormatted = format(new Date(noteCreatedAt), 'MM-dd-yyyy');
        
        // 3. Compare the two date strings
        return noteDateFormatted === selectedFormattedDate;
      });
    }

    return filtered;
};

  // ------------------- MAIN RENDER -------------------
  const displayedTasks = getFilteredTasks();

  return (
    <>

 <div className="py-4 border-b border-b-[#D9D9D9] px-7 flex flex-col md:flex-row md:items-center md:justify-between gap-4">
      {/* Title */}
      <h1 className="text-2xl text-[#034A3D] font-semibold">Tasks</h1>

      {/* Date Filter */}
      <div className="flex items-center gap-3">
        <div className="relative  mb-6 mt-6  border border-gray-300 focus:outline-none focus:ring-50">
          <DatePicker
            ref={datepickerRef}
            selected={selectedDate}
            onChange={handleDateChange}
            dateFormat="MM-dd-yyyy"
            placeholderText="Select Date"
            className="p-2 "
          />
          <img
            src="/img/calender.svg"
            alt="Calendar Icon"
            className="absolute right-3 top-1/2 transform -translate-y-1/2 w-5 h-5 cursor-pointer"
            onClick={handleIconClick}
          />
        </div>

        <button
         onClick={()=>setSelectedDate(null)}
          className="bg-gray-300 hover:bg-gray-400 transition text-black font-medium px-6 py-2 rounded"
        >
          Clear
        </button>
      </div>
    </div>

      <main className="flex-1 px-6">
        <div className="bg-white border border-[#E0E0E0] mt-5">
          <table className="w-full border-collapse">
            <thead>
              <tr className="bg-gray-100">
                <th className="text-left p-3 text-sm text-[#555555] font-semibold" >Sr.No.</th>
                <th className="text-left p-3 text-sm text-[#555555] font-semibold">Appointment</th>
                <th className="text-left p-3 text-sm text-[#555555] font-semibold">Patient Name</th>
                <th className="text-left p-3 text-sm text-[#555555] font-semibold">Assigned To</th>
                <th className="text-left p-3 text-sm text-[#555555] font-semibold">Created At</th>
                <th className="text-left p-3 text-sm text-[#555555] font-semibold">Actions</th>
              </tr>
            </thead>
            {/* <tbody>
              {displayedTasks?.length > 0 ? (
                displayedTasks
                  .map((val, index) => {
                    const appointment = JSON.parse(val.appointment.appointment[0]);
                    return (
                      <tr key={index} className="border-b relative">
                      <td className="p-3 text-dark cursor-pointer hover:underline  hover:text-[#034A3D]" onClick={() => router.push(`/appointment/${val.appointment._id}`)}>
                      {index + 1 < 10 ? `0${index + 1}` : index + 1}
                     </td>                       
                     <td className="p-3 text-dark cursor-pointer  hover:text-[#034A3D]" onClick={() => router.push(`/appointment/${val.appointment._id}`)}>{appointment.cardName}</td>
                        <td className="p-3 text-dark cursor-pointer  hover:text-[#034A3D]" onClick={() => router.push(`/patient-view/${val.appointment_user._id}`)}>
                          {val?.appointment_user?.first_name
                            ? val.appointment_user.first_name.charAt(0).toUpperCase() +
                              val.appointment_user.first_name.slice(1)
                            : ""}{" "}
                          {val?.appointment_user?.last_name
                            ? val.appointment_user.last_name.charAt(0).toUpperCase() +
                              val.appointment_user.last_name.slice(1)
                            : ""}
                        </td>
                        <td className="p-3">
                          
                          {val?.assignedby_user?.name || "Doctor"}</td>
                        <td className="p-3">
                          {val?.notes?.[0]?.createdAt
                            ? format(new Date(val.notes[0].createdAt), "MM-dd-yyyy")
                            : "N/A"}
                        </td>
                        <td className="p-3">
                          <button
                            onClick={() =>
                              setOpenDropdownId((prev) => (prev === `${index}` ? null : `${index}`))
                            }
                            className="text-2xl"
                          >
                            &#x22EE;
                          </button>
                          {openDropdownId === `${index}` && (
                            <div
                              ref={dropdownRef}
                              className="absolute right-5 mt-2 w-40 bg-white border border-gray-200 rounded shadow z-10"
                            >
                              <button
                                onClick={() => openModal(JSON.stringify(val))}
                                className="block w-full text-left px-4 py-2 text-dark hover:text-[#034A3D]"
                              >
                                View Task
                              </button>
                              <button
                                onClick={() => {
                                  if (window.confirm("Are you sure you want to delete this task?")) {
                                    handleDeleteTask(val.appointment._id);
                                  }
                                }}
                                className="block w-full text-left px-4 py-2 text-dark hover:text-[#034A3D]"
                              >
                                Delete Task
                              </button>
                            </div>
                          )}
                        </td>
                      </tr>
                    );
                  })
              ) : (
                <tr>
                  <td colSpan={6} className="text-center py-6 text-gray-500">
                    No tasks available
                  </td>
                </tr>
              )}
            </tbody> */}
            <tbody>
  {displayedTasks && displayedTasks.length > 0 ? (
    displayedTasks
      // ✅ Filter by permission
      .filter((val: any) => isAdmin || val.assignedby_user?._id === admin_id)
      .map((val: any, index: number) => {
        const appointment = JSON.parse(val.appointment.appointment[0]);

        return (
          <tr key={index} className="border-b relative">
            <td
              className="p-3 text-dark cursor-pointer hover:underline hover:text-[#034A3D]"
              onClick={() => router.push(`/appointment/${val.appointment._id}`)}
            >
              {index + 1 < 10 ? `0${index + 1}` : index + 1}
            </td>

            <td
              className="p-3 text-dark cursor-pointer hover:text-[#034A3D]"
              onClick={() => router.push(`/appointment/${val.appointment._id}`)}
            >
              {appointment.cardName}
            </td>

            <td
              className="p-3 text-dark cursor-pointer hover:text-[#034A3D]"
              onClick={() => router.push(`/patient-view/${val.appointment_user._id}`)}
            >
              {val?.appointment_user?.first_name
                ? val.appointment_user.first_name.charAt(0).toUpperCase() +
                  val.appointment_user.first_name.slice(1)
                : ""}{" "}
              {val?.appointment_user?.last_name
                ? val.appointment_user.last_name.charAt(0).toUpperCase() +
                  val.appointment_user.last_name.slice(1)
                : ""}
            </td>

            <td className="p-3">{val?.assignedby_user?.name || "Doctor"}</td>

            <td className="p-3">
              {val?.notes?.[0]?.createdAt
                ? format(new Date(val.notes[0].createdAt), "MM-dd-yyyy")
                : "N/A"}
            </td>

            <td className="p-3 relative">
              <button
                onClick={() =>
                  setOpenDropdownId((prev) =>
                    prev === `${index}` ? null : `${index}`
                  )
                }
                className="text-2xl"
              >
                &#x22EE;
              </button>

              {openDropdownId === `${index}` && (
                <div
                  ref={dropdownRef}
                  className="absolute right-5 mt-2 w-40 bg-white border border-gray-200 rounded shadow z-10"
                >
                  <button
                    onClick={() => openModal(JSON.stringify(val))}
                    className="block w-full text-left px-4 py-2 text-dark hover:text-[#034A3D]"
                  >
                    View Task
                  </button>

                  {/* ✅ Only allow delete if user owns task or is admin */}
                  {(isAdmin || val.assignedby_user?._id === admin_id) && (
                    <button
                      onClick={() => {
                        if (
                          window.confirm("Are you sure you want to delete this task?")
                        ) {
                          handleDeleteTask(val.appointment._id);
                        }
                      }}
                      className="block w-full text-left px-4 py-2 text-dark hover:text-[#034A3D]"
                    >
                      Delete Task
                    </button>
                  )}
                </div>
              )}
            </td>
          </tr>
        );
      })
  ) : (
    <tr>
      <td colSpan={6} className="text-center py-6 text-gray-500">
        No tasks available
      </td>
    </tr>
  )}
</tbody>

          </table>
        </div>
      </main>

      <Modal isOpen={isModalOpen} closeModal={closeModal} note={selectedTask} timeframe={timeframe} />
      <NoteFormModal isOpen={isFormModalOpen} closeModal={closeFormModal} note={taskToEdit} />
    </>
  );
}