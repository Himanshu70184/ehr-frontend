"use client"
import { useEffect, useState, useRef } from "react";
import { capitalizeFirstLetter } from '@/src/utils/capitalize';
import { useParams } from 'next/navigation';
import { formatToUS } from "@/src/utils/dateHelpers";
import { appointmentData, taskIsComplete, UpdateAppointment, staffData, changeState, MedCardData, GetAppointDoctor, getSingleNotes, createNotes, updateNote, deleteNote, Adminapprove, fetchUserNotes, saveUserNote, SendEmail, getAllStates,getAnotherDoctors,changeDoctorToAnother } from "@/src/app/service/config.service";
import ModalWrapper from "@/src/app/components/admin/ModalWrapper";
// import { fetchAdminAppointment } from "@/src/store/admindashboardSlice.js";
import IntakeForm from "../../intake-form/[id]/IntakeForm";
import AddtionalDocument from "../../addtional-document/[id]/addtionalDocument";
import { toast } from "react-toastify";
// import { useAppDispatch,useAppSelector } from "@/src/hooks/hooks.js";
import { set } from "date-fns";
import { fetchStaffPermissions } from "@/src/store/staffpermissions";
import Cookies from 'js-cookie';
import { useAppDispatch, useAppSelector } from '@/src/hooks/hooks';
import { useRouter } from "next/navigation";
import Link from "next/link";
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';
import { format } from 'date-fns';
import { fetchAllNotes } from "@/src/store/noteSlice.js";
import { fetchDoctorData } from '@/src/store/alldoctordataSlice';
export default function AppointmentDetails() {
  const params: any = useParams();
  const [previousCardPrize, setPreviousCardPrize] = useState<number | null>(null);
  const [userDetails, setUserDetails] = useState<any>(null);
  const [messages, setMessages] = useState<any>("");
  const [reasonState , setReasonState] =useState<any>("");
 const { doctorsData }: any = useAppSelector((state) => state.doctorsData);
  const [notess, setNotess] = useState(""); // Controlled input field
  const messagesEndRef = useRef<any>(null);

  // Scroll to bottom when new message is added

  const [appointmentDetails, setAppointmentDetails] = useState<any>(null);
  const [formattedDate, setFormattedDate] = useState<any>(null);

  const [ImageUrl, setImageUrl] = useState<any>(null);
  const [appontmentId, setAppointmentId] = useState<any>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [doctorDetails, setDoctorDetails] = useState<any>(null);
  // const [status, setStatus] =useState=(null);
  const [activeTab, setActiveTab] = useState("notes"); // "notes" | "tasks"
  const [notes, setNotes] = useState<any>(null);
  const [states, setStates] = useState<any>(null);
  const [isEditing, setIsEditing] = useState(false);
  const [status, setStatus] = useState<any>(null);
  const [typingTimeout, setTypingTimeout] = useState<NodeJS.Timeout | null>(null);
  const [showModal, setShowModal] = useState(false);
  const [admin_id, setAdmin_id] = useState<any>(null);
  const [staffDetail, setStaffDetail] = useState<any>(null);
 const [showDoctorModal, setShowDoctorModal] = useState(false);
  const [availableDoctors, setAvailableDoctors] = useState([]);
  const [formData2, setFormData2] = useState<any>({});
  const [doctorOldId, setDoctorOldId] = useState<any>(null);
  const [count, setCount] = useState<any>(0);
  const [isFormModalOpen, setIsFormModalOpen] = useState(false);
  const [noteToEdit, setNoteToEdit] = useState<any>(null);
  const [isTypeModalOpen, setIsTypeModalOpen] = useState(false);
  const [isChangeState, setIsChangeState] = useState(false);
  const [adjustedAmount, setAdjustedAmount] = useState<any | null>(null);
  const [previousState, setPreviousState] = useState<any>(null);
  const [cardData, setCardData] = useState<any>(null);
  const [selectedDate, setSelectedDate] = useState(null);
  const [showEmailModal, setShowEmailModal] = useState(false);
  const [message, setMessage] = useState('');
  const [statusState,setStatusState] =useState<any>(null);
  const [startSelectedDate, setStartSelectedDate] = useState(null);
const [showCustomEmailModal, setShowCustomEmailModal] = useState(false);
const [subject, setSubject] = useState("");
const [customSubject, setCustomSubject] = useState("");
const [customMessage, setCustomMessage] = useState("");
const [isSendingCustom, setIsSendingCustom] = useState(false);
  const [reason, setReason] = useState('');
  const [selectedId2, setSelectedId2] = useState<string | null>(null);
  const [allData, setAllData] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(false);
  function parseDateOnly(isoString: string): Date {
    const [year, month, day] = isoString.split("T")[0].split("-").map(Number);
    return new Date(year, month - 1, day); // month is 0-based
  }
  const cardDetails = async () => {
    const response = await MedCardData();
    if (response.success) {
      console.log("hell", response.data);
      setCardData(response.data);
    }
    else {
      console.log("card not found");
    }
  }


  useEffect(() => {


    const allStates = async () => {
      const response = await getAllStates({ doc_id: doctorDetails?._id, time: appointmentDetails?.time, date: appointmentDetails?.date })
      if (response.success) {
        console.log(response.state);
        setStates(response.states)
      }
      else {
        console.log("error");
      }
    }
    allStates();
  }, [])

  useEffect(() => {

    cardDetails();
  }, [])


  const datepickerRef: any = useRef(null);
  const handleIconClick = () => {
    datepickerRef.current.setFocus(); // This will open the calendar popup
  };
  const datepickerRef1: any = useRef(null);
  const handleIconClick1 = () => {
    datepickerRef1.current.setFocus();
  }
  const handleDateChange = (date: any) => {
    setSelectedDate(date);
    const formatted = format(date, 'dd-MM-yyyy');
    console.log('Selected date:', formatted);
    // Update your state here
  };
  const hadleDateStart = (date: any) => {
    setStartSelectedDate(date);

  }

  const router = useRouter();
  const [formData, setFormData] = useState<any>({
    appointment_id: "",
    user_id: "",
    note: "",
    assignedby: "",
    start_date: "",   // New field: week, month, year
    end_date: "",  // New field: 1, 2, 3, etc.
  });
  const [showDropdown, setShowDropdown] = useState(false);
  const [selectedType, setSelectedType] = useState(appointmentDetails?.cardName || '');
  const [selectedState, setSelectedState] = useState(appointmentDetails?.state || '');
  const [isAdmin, setIsAdmin] = useState<any>(null);
  const { permissions, status: statuspermssion, error: errorpermission } = useAppSelector((state: any) => state.staffpermissions);

  const stateUpdate = async () => {
    if (!selectedState) {
      toast.error("Please select an state")
      return;
    }
    try {
      const prevState = appointmentDetails?.state;
      setPreviousState(prevState);
      const response = await changeState({ appointment_id: params.id, oldState: prevState, newState: selectedState, doc_id: doctorDetails._id, date: appointmentDetails.date, time: appointmentDetails.time });
      if (response.success) {
        toast.success(response.message);
        fetchApi();
      }
      else {

      }
    }
    catch (error) {
      toast.error("Internal server error");
    }
  }


  const appointmentUpdate = async () => {
    if (!selectedType) {
      toast.error("Please select an appointment type");
      return;
    }

    try {
      const prevPrize = appointmentDetails?.cardPrize;
      setPreviousCardPrize(prevPrize);
      const response = await UpdateAppointment({ id: params.id, cardName: selectedType, cardPrize: appointmentDetails?.cardPrize });
      if (response.success) {
        toast.success("Appointment type updated successfully");

        // Refresh data
        await fetchApi(); // This should now correctly update cardPrize
        setCount(count + 1); // Also triggers useEffect to re-fetch
        router.refresh();
      } else {
        toast.error(response.message || "Failed to update appointment type");
      }
    } catch (error) {
      toast.error("Error updating appointment type");
      console.error(error);
    }
  };

  console.log("privious card prize", previousCardPrize)

  const handleComplete = async (noteId: any) => {
    const response = await taskIsComplete({ noteId: noteId });
    if (response.success) {
      toast.success(response.message);
      setCount(count + 1);
    }
    else {
      toast.error(response.message);
    }
  }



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

  const dispatch = useAppDispatch();


  const fetchApi = async () => {
    try {


      const decoded = decodeURIComponent(params.id as string);
      const response = await appointmentData(decoded); // <-- Access id directly
      console.log("response jfhjhjkjhkjhnk", response.data);
      setAllData(response.data);
      setStatus(response.data.appointment.status)
      console.log(decoded)
      setAppointmentId(decoded);
      console.log("appointmnetId", appontmentId)
      setUserDetails(response.data.appointment.user_id);
      setAdjustedAmount(response.data.appointment.adjustedAmount)
      if (status == "scheduled" || "completed") {

        fetchDoctor();
      }
      // console.log("response",response.appointments._id);
      setImageUrl(response.data.imageUrl);
      setAppointmentDetails(JSON.parse(response.data.appointment.appointment));

      const rawDate = new Date(response.data.DOB);
      const formattedDates = rawDate.toLocaleDateString('en-GB', {
        day: 'numeric',
        month: 'numeric',
        year: 'numeric',
      });
      setFormattedDate(formattedDates);
    } catch (error) {
      console.error("Failed to fetch appointment details:", error);
    } finally {

    }
  };







  useEffect(() => {
    dispatch(fetchStaffPermissions());
      dispatch(fetchDoctorData());
  }, [dispatch]);
  useEffect(() => {

    fetchApi();


    const fetchNotes = async () => {
      const response = await getSingleNotes(params.id);
      if (response.success) {
        setNotes(response.data);
        console.log("response", response.data);

      }
      else {
        toast.error(response.message);
      }
    }
    fetchNotes();

  }, [params.id, count]);

  const fetchDoctor = async () => {
    const decoded = decodeURIComponent(params.id as string);
    try {
      const response = await GetAppointDoctor(decoded);
      if (response.success) {
        console.log(response.data[0].doctor_id)
        setDoctorDetails(response?.data[0]?.doctor_id);
      }
      else {
        toast.error(response.message);
      }
    }
    catch (error) {
      console.log(error);
    }
  }

  const handleNoteDelete = async (noteId: string) => {
    try {
      await deleteNote(noteId);
      toast.success("Task deleted successfully");
      setCount(count + 1);
    } catch (error) {
      toast.error("Failed to delete task");
    }
  };



  const handleApprove = async (id: any) => {
    console.log("Approving ID:", id);
    try {
      const response = await Adminapprove(id);
      if (response.success) {
        // dispatch(fetchAdminAppointment());
        toast.success("Appointment approved successfully");
        setCount(count+1);
       // window.location.reload()
      }
      else {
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

  useEffect(() => {
    if (!appontmentId) return; // make sure appointmentId is available

    fetchUserNotes(appontmentId)
      .then((data) => {
        console.log("Fetched notes:", data);
        if (data[0]?.text) setMessages(data[0].text); // set messages from first note
      })
      .catch((err) => console.error("Error fetching notes:", err));
  }, [appontmentId]);

  //   const handleSave = async () => {
  //   await saveUserNote(appontmentId, messages); // Save notes for this appointment
  //   setIsEditing(false);
  // };


  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const value = e.target.value;
    setMessages(value);

    if (typingTimeout) clearTimeout(typingTimeout);

    const newTimeout = setTimeout(() => {
      if (appontmentId) {
        saveUserNote(appontmentId, value);
      }
    }, 5000);

    setTypingTimeout(newTimeout);
  };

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
        start_date: startSelectedDate,
        end_date: selectedDate,
      });

      if (response.success) {
        toast.success("Task added successfully");
        setCount(count + 1);
        setShowModal(false);
        setFormData({
          appointment_id: "",
          user_id: "",
          note: "",
          assignedby: "",
          timeframeType: "",
          timeframeValue: "",
        });
      } else {
        toast.error(response.message);
      }
    } catch (error) {
      toast.error("Server error while adding note");
    }
  };





  const openFormModal = (note: any) => {
    console.log(note);
    setNoteToEdit(note);
    setIsFormModalOpen(true);
  };

  const closeFormModal = () => {
    setIsFormModalOpen(false);
    setNoteToEdit(null);
  };
  const NoteFormModal = ({
    isOpen,
    closeModal,
    note,
  }: {
    isOpen: boolean;
    closeModal: () => void;
    note: any;
  }) => {
    const [noteContent, setNoteContent] = useState<string>("");
    const [assignedBy, setAssignedBy] = useState<string>("");
    // const [timeframeType, setTimeframeType] = useState<string>("");
    // const [timeframeValue, setTimeframeValue] = useState<string>("");
    const [startDate, setStartDate] = useState<Date | null>(null);
    const [endDate, setEndDate] = useState<Date | null>(null);


    useEffect(() => {
      if (note) {
        setNoteContent(note.note || "");
        setAssignedBy(note.assignedby._id || "");
        // if (note.timeframe) {
        // const [value, typeRaw] = note.timeframe.split(" ");
        // const type = typeRaw?.endsWith("s") ? typeRaw.slice(0, -1) : typeRaw;
        // setTimeframeType(type);
        // setTimeframeValue(value);
        // }
        setStartDate(note.start_date ? new Date(note.start_date) : null);
        setEndDate(note.end_date ? new Date(note.end_date) : null);

      }
    }, [note]);

    const handleSubmit = async () => {
      try {
        await updateNote({
          id: note._id,
          note: noteContent,
          assignedby: assignedBy,
          start_date: startDate,
          end_date: endDate,
        });
        toast.success("Task updated successfully");
        closeModal();
        setCount(count + 1);
      } catch (error) {
        toast.error("Failed to update note");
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
            <label className="block mb-1 text-sm">Assigned By</label>
            <select
              value={assignedBy}
              onChange={(e) => setAssignedBy(e.target.value)}
              className="w-full border px-3 py-2 rounded"
            >
              <option value="">Select staff</option>
              {staffDetail.map((staff: any, index: any) => (
                <option key={index} value={staff._id}>
                  {staff.name}
                </option>
              ))}
            </select>
          </div>


          <div className="mt-4">
            <label className="block text-sm">Date</label>
            <div className="relative mb-4 border border-gray-300 rounded">
              <DatePicker
                selected={startDate}
                onChange={(date: Date | null) => setStartDate(date)}
                dateFormat="dd-MM-yyyy"
                placeholderText="dd-mm-yyyy"
                className="p-2 w-full rounded focus:outline-none"
              />
            </div>
          </div>
          <div className="mt-4 flex justify-end">
            <button onClick={closeModal} className="bg-gray-500 text-white py-2 px-4 rounded mr-2">
              Cancel
            </button>
            <button onClick={handleSubmit} className="bg-[#034A3D] text-white py-2 px-4 rounded">
              Update
            </button>
          </div>
        </div>
      </div>
    );
  };

  const handleSubmit2 = async (e: any) => {
    e.preventDefault();
    // Simulate sending email
    if(subject=="custom"){
      setShowEmailModal(false);
     setShowCustomEmailModal(true);
     setSubject('');
     return;
    }
   
    const response = await SendEmail({ status: subject, email: userDetails?.email });
    if (response.success) {
      toast.success("Email Send Successfully");
      setShowEmailModal(false);
      setSubject('');
         setCount(count + 1);
     // setMessage('');
    }
    else {
      toast.error(response.message);
    }

    // Reset and close modal


  };
const handleStatusUpdate = (e:any) => {
  e.preventDefault();

  if (!statusState) {
    // Basic validation
    alert("Please select a status.");
    return;
  }
 setIsLoading(true); 
  // Assume you have an API function to update the task status
  // updateTaskStatus(taskId, statusState, reasonState) 
  
  console.log(`Updating task to status: ${statusState} with note: ${reasonState}`);

  // 1. Call your update API here
  // try {
  //   await updateTaskStatus({ id: taskIdToUpdate, status: statusState, reason: reasonState });
  //   toast.success("Task status updated successfully!");
  // } catch (error) {
  //   toast.error("Failed to update status.");
  // }
  
  // 2. Close the modal and reset states
  setShowEmailModal(false); // Or setShowStatusModal(false)
  setStatusState('');
  setReasonState('');
  
  // 3. Re-fetch your task list to show the change
  // fetchAllTasks(); 
};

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
       setIsLoading(false); 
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
   setCount(count + 1);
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

const handleCustomEmailSubmit = async(e:any) =>{
  e.preventDefault();
  const response = await SendEmail({ status: customSubject, message: customMessage, email: userDetails?.email });
    if (response.success) {
      toast.success("Email Send Successfully");
      setShowCustomEmailModal(false);
      setCustomSubject('');
      setSubject('');
      setCustomMessage('');
         setCount(count + 1);
     // setMessage('');
    }
    else {
      toast.error(response.message);
    }
}

  return (
    <>

      <div className="flex justify-between items-center py-6  px-7">
        <div className="flex justify-start flex-col">
          <h1 className="text-2xl text-[#034A3D] block">Appointment Details</h1>
          <p className="text-sm pt-2">
            <span className="text-[#034A3D] cursor-pointer hover:underline"><Link href='/'>Dashboard</Link></span> &gt; Appointment
          </p>
         
        </div>
        {appontmentId && (
          <div className="flex justify-end">

            <button onClick={() => {

              setShowEmailModal(true)
            }}
              type="button"
              className="flex me-3 items-center px-2 py-2 border-3  rounded bg-[#034A3D] text-white transition duration-200"
            >
              Send Email
            </button>
            <button onClick={() => setSelectedId(appontmentId)}
              type="button"
              className="flex items-center  px-2 py-2 border-3  rounded bg-[#034A3D] text-white transition duration-200"
            >
              View intake form
            </button>
            <button
              onClick={() => allData?.appointment.addtional_document && setSelectedId2(appontmentId)}
              type="button"
              disabled={!allData?.appointment.addtional_document}
              className={`flex ms-3 text-sm items-center  px-2 py-2 border-3 rounded transition duration-200
    ${allData?.appointment.addtional_document
                  ? 'bg-[#034A3D] text-white cursor-pointer'
                  : 'bg-gray-300 text-gray-600 cursor-not-allowed opacity-60'}`}
            >
              Additional Document
            </button>

          </div>
        )}
      </div>







      <main className="flex-1 px-6">
<div className="flex mt-3 border-b border-b-[#D9D9D9] border-solid p-2">
  {(Math.abs(adjustedAmount) !== 0 ||
    allData?.appointment?.status === "pending" ||
    allData?.appointment?.additional_document_status == "requested") &&
    allData?.appointment?.status !== "canceled" && (
      <div
        className="relative mt-3 rounded-md text-white text-sm font-medium transition-all duration-500 ease-in-out bg-yellow-600 overflow-hidden"
        style={{
          height: "40px",
          width: "100%", // stay inside main content
        }}
      >
        {/* Marquee container */}
        <div className="absolute whitespace-nowrap animate-marquee flex items-center h-full px-3 gap-2">
          {/* Icon */}
          <svg
            xmlns="http://www.w3.org/2000/svg"
            className="h-4 w-4 text-white mr-1"
            viewBox="0 0 20 20"
            fill="currentColor"
          >
            <path
              fillRule="evenodd"
              d="M18 10A8 8 0 11 2 10a8 8 0 0116 0zm-8 4a.75.75 0 100-1.5.75.75 0 000 1.5zm.75-7.25a.75.75 0 00-1.5 0v4.5a.75.75 0 001.5 0v-4.5z"
              clipRule="evenodd"
            />
          </svg>

          {/* Adjusted Amount Message */}
          {Math.abs(adjustedAmount) !== 0 && (
            <span className="text-sm">
              {adjustedAmount < 0
                ? `${Math.abs(adjustedAmount)} rupees will be credited to ${
                    userDetails?.first_name?.charAt(0).toUpperCase() +
                    userDetails?.first_name?.slice(1)
                  }.`
                : `${Math.abs(adjustedAmount)} rupees will be deposited to ${
                    userDetails?.first_name?.charAt(0).toUpperCase() +
                    userDetails?.first_name?.slice(1)
                  }.`}
            </span>
          )}

          {/* Appointment Pending Note */}
          {allData?.appointment?.status === "pending" && (
            <span className="text-sm font-semibold">
              {allData?.appointment?.intake_form === null &&
              allData?.appointment?.file_name === null
                ? "Note: Intake Pending"
                : allData?.appointment?.intake_form === null
                ? "Note: Intake Pending"
                : allData?.appointment?.file_name === null
                ? "Note: Document Pending"
                : ""}
            </span>
          )}

          {/* Additional Document Pending */}
          {allData?.appointment?.additional_document_status == "requested" && (
            <span className="text-sm font-semibold">
              Note: Additional Document Pending
            </span>
          )}
        </div>
      </div>
    )}
</div>




        <div className="flex flex-col md:flex-row gap-6 mt-3 mb-4 ">
          {status !== "canceled" ? (
            <div className="md:w-2/3 w-full border p-4 ">
              {(userDetails || formattedDate || ImageUrl || doctorDetails || appointmentDetails) && (

                <>

                  <div className="flex justify-between items-center  mb-4">
                    <h3 className="font-bold ">Patient Information</h3>
                   { status !="canceled" &&(<>
                    <Link
                      className="bg-[#034A3D] text-white  px-2 py-2 rounded transition duration-200 ml-10 "
                      href={`/edit-patient/${userDetails?._id}`}
                    >
                      Edit Profile
                    </Link>
                    </>)}
                  </div>

                  <div className="flex">
                    <div className="mb-4">
                      <label htmlFor="firstName" className="text-gray-600 block mb-1">
                        First Name
                      </label>
                      <input
                        type="text"
                        value={capitalizeFirstLetter(userDetails?.first_name)}
                        className="w-full  py-2  rounded-md focus:outline-none focus:ring-0 border-none"
                        readOnly />
                    </div>
                    <div className="mb-4">
                      <label htmlFor="firstName" className="text-gray-600 block mb-1">
                        Last Name
                      </label>
                      <input
                        type="text"
                        value={capitalizeFirstLetter(userDetails?.last_name)}
                        // value={'sh'}
                        className="w-full  py-2  rounded-md focus:outline-none focus:ring-0 border-none"
                        readOnly />
                    </div>
                    <div className="mb-4">
                      <label htmlFor="firstName" className="text-gray-600 block mb-1">
                        Date of Birth
                      </label>
                      <input
                        type="text"
                        // value={formattedDate}




                        value={
                          userDetails?.DOB
                            ? format(parseDateOnly(userDetails.DOB), "MM-dd-yyyy")
                            : ""
                        }

                        className="w-full  py-2  rounded-md focus:outline-none focus:ring-0 border-none"
                        readOnly />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
                    {/* Email Address */}
                    <div>
                      <label className="text-gray-600 block mb-1">Email Address</label>
                      <input
                        type="text"
                        value={userDetails?.email}
                        className="w-full  py-2  rounded-md focus:outline-none focus:ring-0 border-none"
                        readOnly
                      />
                    </div>

                    {/* Phone Number */}
                    <div>
                      <label className="text-gray-600 block mb-1">Phone Number</label>
                      <input
                        type="text"
                        value={userDetails?.phone}
                        className="w-full  py-2  rounded-md focus:outline-none focus:ring-0 border-none"
                        readOnly
                      />
                    </div>

                    {/* Address */}


                  </div>
                  {(appointmentDetails || status || userDetails) && (
                    <div className="bg-white rounded-lg ">
                      <hr className="border-t border-gray-500 mt-5" />
                      <div className="flex justify-between mt-2">
                      <h3 className="text-base font-semibold mt-3  mb-3">Appointment Details</h3>
                      <div className="flex justify-between item-center gap-2">
                        {(status != 'canceled' || status != 'pending') && (
                          <>
                        <Link
              
                                            href={`/change-date-time/${appontmentId}`}
                                            className="bg-[#034A3D]  mt-2 text-white  px-2 py-2 rounded transition duration-200 ml-10 "
                                          >
                                           Change Date & Time
                                          </Link>
                                          </>
                        )}
                        {(status == 'on hold' || status == 'rescheduled') && (
                          <>
                                   {/* <Link
              
                                            href={`/reschedule/${appontmentId}`}
                                            className="bg-[#034A3D]  mt-2 text-white px-1 py-1 h-[30px] rounded transition duration-200  text-sm"
                                          >
                                           Reschedule
                                          </Link> */}
                                              
                          </>
                        )}
                                          </div>
                           </div>
                      {/* Appointment Type + Adjusted Amount + Date */}
                      <div className="flex flex-col md:flex-row md:items-start gap-8 mb-6">
                        {/* Appointment Type */}
                        <div className="md:w-1/3">
                          <label className="text-gray-500 text-sm mb-1 block">Appointment Type</label>
                          <p className="text-base ">
                            {appointmentDetails?.cardName}
                            {((status === "scheduled" || status === "rescheduled")) && (
                              <button
                                onClick={() => setIsTypeModalOpen(true)}
                                className="ml-2 text-blue-600 text-sm hover:underline"
                              >
                                <img src="/img/edit-icon.png" />

                              </button>
                            )}
                          </p>
                        </div>


                        {/* Adjusted Amount */}
                        <div className="md:w-1/3">
                          <label className="text-gray-500  mb-1 block">Adjusted Amount</label>
                          <p className="text-base text-gray-700">{adjustedAmount || 0}</p>
                        </div>

                        {/* Appointment Date */}
                        <div className="md:w-1/3">
                          <label className="text-gray-500  mb-1 block">Appointment Date</label>

                          <p className="w-full  px-3 py-2 rounded-md  ">{formatToUS(appointmentDetails?.date)}</p>
                        </div>
                      </div>

                      {/* Appointment Time + Status */}
                      <div className="flex flex-col md:flex-row md:items-start gap-8">
                        {/* Time */}
                        <div className="md:w-1/3">
                          <label className="text-gray-500  mb-1 block">Appointment Time</label>
                          {/* <input
          type="text"
          defaultValue={appointmentDetails?.time}
          className="w-full bg-gray-100 px-3 py-2 rounded-md border text-sm"
          readOnly
        /> */}
                          <p className="w-full  px-3 py-2 rounded-md  text-sm">{appointmentDetails?.time}</p>
                        </div>

                        <div className="md:w-1/3">
                          <span className="text-gray-600 text-sm">State</span>
                          <div className="flex items-center">
                            <span className="mr-2">
                              {capitalizeFirstLetter(appointmentDetails?.state) || 'N/A'}
                            </span>
                            {(status != "canceled" && status != "completed") && (
                              <>


                                <button
                                  onClick={async () => {
                                    // Fetch latest states before opening modal
                                    const response = await getAllStates({
                                      doc_id: doctorDetails._id,
                                      time: appointmentDetails.time,
                                      date: appointmentDetails.date
                                    });

                                    if (response.success) {
                                      setStates(response.states); // Update states in state
                                      setIsChangeState(true);     // Open modal
                                    } else {
                                      toast.error(response.message);
                                      console.log("error fetching states");
                                    }
                                  }}
                                  className="text-blue-600 hover:underline flex-shrink-0"
                                >
                                  <img
                                    src="/img/edit-icon.png"
                                    alt="edit"
                                    className="w-4 h-4"
                                  />
                                </button>
                              </>
                            )}
                          </div>
                        </div>



                        {/* Status */}
                        <div className="md:w-1/3 mt-4 md:mt-0">
                          <label className="text-gray-500 text-sm mb-1 block">Status</label>
                          {status !== "need admin approval" ? (
                            <span
                              className={`
              inline-block text-sm font-medium px-4 py-1 rounded 
              ${status === "completed" ? "bg-blue-100 text-blue-600" : ""}
              ${status === "scheduled" ? "bg-green-100 text-green-600" : ""}
              ${status === "pending" ? "bg-yellow-100 text-yellow-600" : ""}
              ${status === "canceled" ? "bg-red-100 text-red-600" : ""}
              ${status === "rescheduled" ? "bg-orange-100 text-orange-600" : ""}
              ${status === 'on hold' ? 'bg-purple-100 text-purple-600' : ''}
            `}
                            >
                              {status}
                            </span>
                          ) : (
                            <button
                              onClick={() => {
                                if (window.confirm("Are you sure you want to approve this appointment?")) {
                                  handleApprove(appontmentId);
                                }
                              }}
                              className="bg-orange-600 hover:bg-orange-700 text-white text-sm px-4 py-2 rounded-md"
                            >
                              Approve
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  )}
                  <hr className="border-t border-gray-500 mt-5" />
                 <div className="flex justify-between item-center">
                  <h3 className="font-bold mb-4 mt-4 text-base">Doctor Information</h3>
                                 {(status === 'scheduled' || status === 'rescheduled') && (
                                       <div className="flex justify-end">
                                         {/* <button
                                         onClick={() => {
                                        setFormData2({
                                       date: appointmentDetails?.date,
                                       time: appointmentDetails?.time,
                                       appointment_id: appontmentId,
                                     state: appointmentDetails?.state,
                                     doctorId: doctorDetails?._id,
                                     
                                         });
                                     setShowDoctorModal(true);
                                        }}
                                    className=" bg-[#034A3D] mt-2 text-white px-1 py-1 h-[30px] rounded transition duration-200 ml-10 text-sm"
                                     >
                                     Change Doctor
                                          </button> */}
                                          </div>
                                 )}
                                 </div>
                  {doctorDetails ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-4">
                      {/* Name */}
                      <div>
                        <label className="text-gray-600 block mb-1">Name</label>
                        <p className="">{capitalizeFirstLetter(doctorDetails?.name)}</p>
                      </div>

                      {/* Email */}
                      <div>
                        <label className="text-gray-600 block mb-1">Email</label>
                        <p className="">{doctorDetails.email}</p>
                      </div>

                      {/* Phone Number */}
                      <div>
                        <label className="text-gray-600 block mb-1">Phone Number</label>
                        <p className="">{doctorDetails.phone}</p>
                      </div>

                      {/* Optional Address (uncomment if needed) */}
                      {/* <div>
      <label className="text-gray-600 block mb-1">Address</label>
      <p className="text-gray-800">{doctorDetails.State}</p>
    </div> */}
                    </div>
                  ) : (
                    <div className="text-gray-600 italic">No doctor appointed yet.</div>
                  )}

                </>
              )}

            </div>

          ) : (
            <div className=" w-full border p-4 ">
              {(appointmentDetails || status) && (
                <div className="bg-white rounded-lg ">
                  <h3 className="text-base font-semibold mb-3">Appointment Details</h3>

                  {/* Appointment Type + Adjusted Amount + Date */}
                  <div className="flex flex-col md:flex-row md:items-start gap-8 mb-6">
                    {/* Appointment Type */}
                    <div className="md:w-1/3">
                      <label className="text-gray-500 text-sm mb-1 block">Appointment Type</label>
                      <p className="text-base ">
                        {appointmentDetails?.cardName}
                        {(status === "scheduled" || status === "rescheduled") && (
                          <button
                            onClick={() => setIsTypeModalOpen(true)}
                            className="ml-2 text-blue-600 text-sm hover:underline"
                          >
                            <img src="/img/edit-icon.png" />

                          </button>
                        )}
                      </p>
                    </div>


                    {/* Adjusted Amount */}
                    <div className="md:w-1/3">
                      <label className="text-gray-500  mb-1 block">Adjusted Amount</label>
                      <p className="text-base text-gray-700">{adjustedAmount || 0}</p>
                    </div>

                    {/* Appointment Date */}
                    <div className="md:w-1/3">
                      <label className="text-gray-500  mb-1 block">Appointment Date</label>

                      <p className="w-full  px-3 py-2 rounded-md  ">{appointmentDetails?.date}</p>
                    </div>
                  </div>

                  {/* Appointment Time + Status */}
                  <div className="flex flex-col md:flex-row md:items-start gap-8">
                    {/* Time */}
                    <div className="md:w-1/2">
                      <label className="text-gray-500  mb-1 block">Appointment Time</label>
                      {/* <input
          type="text"
          defaultValue={appointmentDetails?.time}
          className="w-full bg-gray-100 px-3 py-2 rounded-md border text-sm"
          readOnly
        /> */}
                      <p className="w-full  px-3 py-2 rounded-md  text-sm">{appointmentDetails?.time}</p>
                    </div>

                    {/* Status */}
                    <div className="md:w-1/2 mt-4 md:mt-0">
                      <label className="text-gray-500 text-sm mb-1 block">Status</label>
                      {status !== "need admin approval" ? (
                        <span
                          className={`
              inline-block text-sm font-medium px-4 py-1 rounded-full 
              ${status === "completed" ? "bg-blue-100 text-blue-600" : ""}
              ${status === "scheduled" ? "bg-green-100 text-green-600" : ""}
              ${status === "pending" ? "bg-yellow-100 text-yellow-600" : ""}
              ${status === "canceled" ? "bg-red-100 text-red-600" : ""}
              ${status === "rescheduled" ? "bg-orange-100 text-orange-600" : ""}
              ${status === 'on hold' ? 'bg-purple-100 text-purple-600' : ''}
            `}
                        >
                          {status
                            ?.split(" ")
                            .map((word: any) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
                            .join(" ")}
                        </span>
                      ) : (
                        <button
                          onClick={() => {
                            if (window.confirm("Are you sure you want to approve this appointment?")) {
                              handleApprove(appontmentId);
                            }
                          }}
                          className="bg-orange-600 hover:bg-orange-700 text-white text-sm px-4 py-2 rounded-md"
                        >
                          Approve
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              )}







              {(userDetails || formattedDate || ImageUrl || doctorDetails || appointmentDetails) && (

                <>
                  <hr className="border-t border-gray-500 mt-5" />
                  <div className="flex justify-between items-center mt-2 mb-4">
                    <h3 className="font-bold ">Patient Information</h3>
                    { status != "canceled" &&(<>
                    <Link
                      className="bg-[#034A3D] text-white px-3 py-1 h-[30px] rounded transition duration-200 ml-10 text-sm"
                      href={`/edit-patient/${userDetails?._id}`}
                    >
                      Edit Profile
                    </Link>
                    </>)}
                  </div>

                  <div className="flex">
                    <div className="mb-4">
                      <label htmlFor="firstName" className="text-gray-600 block mb-1">
                        First Name
                      </label>
                      <input
                        type="text"
                        value={userDetails?.first_name}
                        className="w-full  py-2  rounded-md focus:outline-none focus:ring-0 border-none"
                        readOnly />
                    </div>
                    <div className="mb-4">
                      <label htmlFor="firstName" className="text-gray-600 block mb-1">
                        Last Name
                      </label>
                      <input
                        type="text"
                        value={userDetails?.last_name}
                        // value={'sh'}
                        className="w-full  py-2  rounded-md focus:outline-none focus:ring-0 border-none"
                        readOnly />
                    </div>
                    <div className="mb-4">
                      <label htmlFor="firstName" className="text-gray-600 block mb-1">
                        Date of Birth
                      </label>
                      <input
                        type="text"
                        // value={formattedDate}
                        value={
                          userDetails?.DOB
                            ? format(parseDateOnly(userDetails.DOB), "MM-dd-yyyy")
                            : ""
                        }

                        className="w-full  py-2  rounded-md focus:outline-none focus:ring-0 border-none"
                        readOnly />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
                    {/* Email Address */}
                    <div>
                      <label className="text-gray-600 block mb-1">Email Address</label>
                      <input
                        type="text"
                        value={userDetails?.email}
                        className="w-full  py-2  rounded-md focus:outline-none focus:ring-0 border-none"
                        readOnly
                      />
                    </div>

                    {/* Phone Number */}
                    <div>
                      <label className="text-gray-600 block mb-1">Phone Number</label>
                      <input
                        type="text"
                        value={userDetails?.phone}
                        className="w-full  py-2  rounded-md focus:outline-none focus:ring-0 border-none"
                        readOnly
                      />
                    </div>

                    {/* Address */}
                    <div>
                      <label className="text-gray-600 block mb-1">State</label>
                      <input
                        type="text"
                        value={`${appointmentDetails?.state || 'N/A'}`}
                        className="w-full  py-2  rounded-md focus:outline-none focus:ring-0 border-none"
                        readOnly
                      />
                    </div>
                  </div>

                  <hr className="border-t border-gray-500 mt-5" />
                  <div className="flex justify-between item-center">
                  <h3 className="font-bold mb-4 mt-4 text-base">Doctor Information</h3>
                                 {(status === 'scheduled' || status === 'reschduled') && (
                                       <div className="flex justify-end">
                                         <button
                                         onClick={() => {
                                        setFormData2({
                                       date: appointmentDetails?.date,
                                       time: appointmentDetails?.time,
                                       appointment_id: appontmentId,
                                     state: appointmentDetails?.state,
                                     doctorId: doctorDetails?._id,
                                     
                                         });
                                     setShowDoctorModal(true);
                                        }}
                                    className=" bg-[#034A3D] mt-2 text-white px-1 py-1 h-[30px] rounded transition duration-200 ml-10 text-sm"
                                     >
                                     Change Doctor
                                          </button>
                                          </div>
                                 )}
                                 </div>
                  {doctorDetails ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-4">
                      {/* Name */}
                      <div>
                        <label className="text-gray-600 block mb-1">Name</label>
                        <p className="">{doctorDetails.name}</p>
                      </div>

                      {/* Email */}
                      <div>
                        <label className="text-gray-600 block mb-1">Email</label>
                        <p className="">{doctorDetails.email}</p>
                      </div>

                      {/* Phone Number */}
                      <div>
                        <label className="text-gray-600 block mb-1">Phone Number</label>
                        <p className="">{doctorDetails.phone}</p>
                      </div>

                      {/* Optional Address (uncomment if needed) */}
                      {/* <div>
      <label className="text-gray-600 block mb-1">Address</label>
      <p className="text-gray-800">{doctorDetails.State}</p>
    </div> */}
                    </div>
                  ) : (
                    <div className="text-gray-600 italic">No doctor appointed yet.</div>
                  )}

                </>
              )}
            </div>
          )
          }


          {status == "canceled" ? (
            <></>
          ) : (
            <div className="w-full md:w-1/2 border p-4">
              {(permissions?.notes?.read || isAdmin) && (
                <>




                  <div className="flex mt-5 flex-col w-full">
                    {/* Tabs Header */}
                    <div className="flex border-b">
                      <button
                        className={`px-4 py-2 font-medium ${activeTab === "notes"
                          ? "border-b-2 border-blue-500 text-blue-600"
                          : "text-gray-600 hover:text-blue-600"
                          }`}
                        onClick={() => setActiveTab("notes")}
                      >
                        Notes
                      </button>
                      <button
                        className={`px-4 py-2 font-medium ${activeTab === "tasks"
                          ? "border-b-2 border-blue-500 text-blue-600"
                          : "text-gray-600 hover:text-blue-600"
                          }`}
                        onClick={() => setActiveTab("tasks")}
                      >
                        Tasks
                      </button>
                    </div>

                    {/* Content Area */}
                    <div className="flex mt-4">
                      {activeTab === "notes" && (
                        <div className="flex flex-col border rounded-lg w-full max-w-4xl mx-auto shadow-sm">
                          {/* Header */}
                          <div className="p-4 border-b bg-gray-100">
                            <h2 className="text-lg sm:text-xl font-semibold">Notes</h2>
                          </div>

                          {/* Body */}
                          <div className="flex-1 p-4 bg-gray-50">
                            <textarea
                              value={messages}
                              onChange={handleChange}
                              rows={10}
                              className="w-full p-2 border rounded resize-y text-sm sm:text-base"
                              placeholder="Enter your notes here..."
                              wrap="soft"
                            />
                            {/* <p className="text-xs text-gray-500 mt-1">
          Notes auto-save 5 seconds after you stop typing.
        </p> */}
                          </div>
                        </div>
                      )}

                      {activeTab === "tasks" && (
                        <div>
                          {/* Top Header with Create Button */}
                          <div className="flex items-center mb-4">
                            <h2 className="text-xl font-semibold text-gray-800">Tasks</h2>
                            <button
                              onClick={() => {
                                setFormData({
                                  appointment_id: params.id,
                                  user_id: admin_id,
                                  note: "",
                                });
                                setShowModal(true);
                              }}
                              className="bg-[#034A3D] text-white  px-2 py-2 ms-10 rounded transition duration-200"
                            >
                              Add Task
                            </button>
                          </div>

                          {/* Tasks List */}
                       {notes?.map((note: any, index: number) => {
  const createdAt = new Date(note.createdAt).toLocaleDateString("en-US", {
    year: "numeric",
    month: "short",
    day: "numeric",
  });

  const canTakeActions = isAdmin || admin_id === note.assignedby._id;

  // ✅ Only render if user has permission
  if (!(admin_id === note.assignedby._id || isAdmin)) return null;

  return (
    <div
      key={index}
      className={`mt-2 bg-white border w-[400px] ${
        note?.isCompleted ? "border-green-400" : "border-[#E0E0E0]"
      } rounded-lg shadow-sm p-5 transition hover:shadow-md`}
    >
      <div className="flex items-start justify-between">
        <div>
          <p className="text-sm text-gray-500">Task #{index + 1}</p>
          <p className="text-md font-semibold text-[#333] mt-1">
            Assigned To:{" "}
            <span className="text-sm">
              {note.assignedby?.name
                ? note.assignedby.name.charAt(0).toUpperCase() +
                  note.assignedby.name.slice(1)
                : "Unknown"}
            </span>
          </p>

          {/* ✅ Completed status or action button */}
          {note.isCompleted ? (
            <p className="text-sm text-[#034A3D] font-medium mt-1">
              ✅ Task Completed
            </p>
          ) : (
            canTakeActions && (
              <button
                onClick={() => {
                  if (window.confirm("Mark this task as completed?")) {
                    handleComplete(note._id);
                  }
                }}
                className="mt-2 bg-[#034A3D] text-white text-sm px-3 py-1 rounded hover:bg-green-900"
              >
                Mark as Complete
              </button>
            )
          )}

          <h3 className="text-base text-[#444] mt-2 whitespace-pre-wrap">
            {note.note}
          </h3>
          <p className="text-xs text-gray-400 mt-3">Created on {createdAt}</p>
        </div>

        {/* ✅ Show edit/delete only if user can take actions */}
        {canTakeActions && (
          <div className="mb-4">
            <p className="text-sm font-semibold text-[#333] mb-4">Actions</p>
            <div className="flex space-x-2">
              <button onClick={() => openFormModal(note)}>
                <img src="/img/edit-icon.png" alt="Edit" />
              </button>

              <button
                onClick={() => {
                  if (
                    window.confirm("Are you sure you want to delete this task?")
                  ) {
                    handleNoteDelete(note._id);
                  }
                }}
              >
                <img src="/img/del-icon.png" alt="Delete" />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
})}

                        </div>
                      )}
                    </div>
                  </div>

                </>
              )}


            </div>
          )}

        </div>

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


        {/* Note Modal */}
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
                  <label className="block text-sm ">Date</label>
                  <div className="relative  mb-6   border border-gray-300 focus:outline-none focus:ring-50">
                    <DatePicker
                      ref={datepickerRef1}
                      selected={startSelectedDate}
                      onChange={hadleDateStart}
                      dateFormat="MM-dd-yyyy"
                      placeholderText="mm-dd-yyyy"
                      className="p-2  rounded  focus:outline-none focus:ring-0 focus:border-transparent" />
                    <img
                      src="/img/calender.svg"
                      alt="Calendar Icon"
                      className="absolute right-3 top-1/2 transform -translate-y-1/2 w-5 h-5 cursor-pointer"
                      onClick={handleIconClick1}
                    />
                  </div>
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


        <NoteFormModal
          isOpen={isFormModalOpen}
          closeModal={closeFormModal}
          note={noteToEdit}
        />

        {selectedId && (
          <ModalWrapper onClose={() => setSelectedId(null)}>
            <IntakeForm appointmentId={selectedId} />
          </ModalWrapper>
        )}
        {selectedId2 && (
          <ModalWrapper onClose={() => setSelectedId2(null)}>
            <AddtionalDocument appointmentId={selectedId2} />
          </ModalWrapper>
        )}




        {isChangeState && (
          <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center">
            <div className="bg-white p-8 rounded-lg w-full max-w-md min-h-[200px]">
              <h2 className="text-xl font-semibold mb-6">Change State</h2>

              <select
                className="border border-gray-300 rounded px-3 py-2 w-full mb-6"
                value={selectedState}
                onChange={(e) => setSelectedState(e.target.value)}
              >
                <option value="">Select State</option>
                {states?.map((state: string, index: number) => (
                  <option key={index} value={state}>
                    {capitalizeFirstLetter(state)}
                  </option>
                ))}
              </select>

              <div className="flex justify-end gap-2">
                <button
                  onClick={() => setIsChangeState(false)}
                  className="px-4 py-2 border rounded"
                >
                  Cancel
                </button>
                <button
                  onClick={() => {
                    stateUpdate();
                    setIsChangeState(false);
                  }}
                  className="px-4 py-2 bg-[#034A3D] text-white rounded"
                >
                  Update
                </button>
              </div>
            </div>
          </div>
        )}


{showEmailModal && (
  <div className="fixed inset-0 bg-black bg-opacity-30 flex items-center justify-center z-50">
    <div className="bg-white p-6 rounded shadow-md w-full max-w-md">
      <h2 className="text-xl font-semibold mb-4">Send Email :</h2>

      <form onSubmit={handleSubmit2}>
        <select
          id="status"
          name="status"
          className="w-full border rounded p-2 mb-4"
          value={subject || ""}
          onChange={(e) => {
            const selected = e.target.value;
            setSubject(selected);

            // ✅ If "custom" is selected, open custom email modal
            if (selected === "custom") {
              setShowEmailModal(false);
              setShowCustomEmailModal(true);
            }
          }}
          required
        >
          <option value="" disabled>Choose a status</option>
          <option value="upload_intake">Pending: Upload Intake Form</option>
          <option value="upload_document">Pending: Upload Document</option>
          <option value="scheduled">Scheduled</option>
          <option value="rescheduled">Rescheduled</option>
          <option value="on_hold">On Hold</option>
          <option value="admin_approval">Need Admin Approval</option>
          <option value="completed">Completed</option>
          <option className="text-blue-500" value="custom">Custom Email</option>
        </select>

        <div className="flex justify-end space-x-2">
          <button
            type="button"
            onClick={() => {
  setShowEmailModal(false);
  setSubject('');
}}
            className="px-4 py-2 text-sm text-gray-600 hover:bg-gray-200 border border-gray-300 rounded"
          >
            Cancel
          </button>

          <button
            type="submit"
            className="px-4 py-2 bg-[#034A3D] text-white hover:bg-[#046b56] rounded disabled:opacity-75 disabled:cursor-not-allowed"
            disabled={isLoading}
          >
            {isLoading ? 'Sending...' : 'Send'}
          </button>
        </div>
      </form>
    </div>
  </div>
)}
{showCustomEmailModal && (
  <div className="fixed inset-0 bg-black bg-opacity-30 flex items-center justify-center z-50">
    <div className="bg-white p-6 rounded shadow-md w-full max-w-lg">
      <h2 className="text-xl font-semibold mb-4">Send Custom Email</h2>

      <form onSubmit={handleCustomEmailSubmit}>
        <label className="block mb-2 font-medium">Subject:</label>
        <input
          type="text"
          value={customSubject}
          onChange={(e) => setCustomSubject(e.target.value)}
          className="w-full border rounded p-2 mb-4"
          placeholder="Enter email subject"
          required
        />

        <label className="block mb-2 font-medium">Message:</label>
        <textarea
          value={customMessage}
          onChange={(e) => setCustomMessage(e.target.value)}
          className="w-full border rounded p-2 mb-4"
          rows={5}
          placeholder="Write your custom message..."
          required
        />

        <div className="flex justify-end space-x-2">
          <button
            type="button"
            onClick={() => {

              setShowCustomEmailModal(false);
              setShowEmailModal(false);
              setSubject('');
              setCustomMessage('');
              setCustomSubject('');
            }}
            className="px-4 py-2 text-sm text-gray-600 hover:bg-gray-200 border border-gray-300 rounded"
          >
            Cancel
          </button>

          <button
            type="submit"
            className="px-4 py-2 bg-[#034A3D] text-white hover:bg-[#046b56] rounded disabled:opacity-75 disabled:cursor-not-allowed"
            disabled={isSendingCustom}
          >
            {isSendingCustom ? 'Sending...' : 'Send Email'}
          </button>
        </div>
      </form>
    </div>
  </div>
)}


        {isTypeModalOpen && (
          <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center">
            <div className="bg-white p-8 rounded-lg w-full max-w-md min-h-[200px]"> {/* Increased padding and height */}
              <h2 className="text-xl font-semibold mb-6">Change Appointment Type</h2>

              <select
                className="border border-gray-300 rounded px-3 py-2 w-full mb-6"
                value={selectedType}
                onChange={(e) => setSelectedType(e.target.value)}
              >
                <option value="">Select appointment type</option>
                {cardData?.map((item: any, index: number) => {
                  const cardName = item.cards?.[0]?.cardName || "Unnamed Card";
                  return (
                    <option key={index} value={item._id}>
                      {cardName}
                    </option>
                  );
                })}
              </select>

              <div className="flex justify-end gap-2">
                <button
                  onClick={() => setIsTypeModalOpen(false)}
                  className="px-4 py-2 border rounded"
                >
                  Cancel
                </button>
                <button
                  onClick={() => {
                    appointmentUpdate();
                    setIsTypeModalOpen(false);
                  }}
                  className="px-4 py-2 bg-[#034A3D] text-white rounded"
                >
                  Update
                </button>
              </div>
            </div>
          </div>
        )}




      </main>

    </>
  )
}