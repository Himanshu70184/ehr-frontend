'use client';

import Link from 'next/link';
import { useEffect, useState,useRef, use } from 'react';
import { capitalizeFirstLetter } from '@/src/utils/capitalize';
import { useAppSelector, useAppDispatch } from '@/src/hooks/hooks';
import { fetchAlluserAppoint } from '@/src/store/userAppointmentSlice';
import ModalWrapper from "@/src/app/components/admin/ModalWrapper";
// import { fetchAdminAppointment } from "@/src/store/admindashboardSlice.js";
import IntakeForm from "../../intake-form/[id]/IntakeForm";
import AddtionalDocument from "../../addtional-document/[id]/addtionalDocument";
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';
import { format } from 'date-fns';
import { useParams, useRouter } from 'next/navigation';
import { 
  editPatient, 
  PaymentHistory, 
  fetchUserNotes, 
  saveUserNote,
  getSingleNotes, 
  CancelAppointment,
  staffData,
  updateNote,
  createNotes,
  MedCardData,
  FindDoctor ,
  UpdateAppointment,
  SendEmail,
  getAllStates,
  changeState,
  Adminapprove
} from '@/src/app/service/config.service';
import { toast } from 'react-toastify';
import Cookies from 'js-cookie';

export default function UserAppointments() {
  const { user }: any = useAppSelector((state) => state.Userappointments);
  const { id }: any = useParams();
  const [userDetails, setUserDetails] = useState<any>(null);
  const [isAdmin, setIsAdmin] = useState(false);
    const [states, setStates] = useState<any>(null);
 const [selectedDate, setSelectedDate] = useState(null);
  const [isChangeState, setIsChangeState] = useState(false);
  const [isFormModalOpen, setIsFormModalOpen] = useState(false);
  const [refreshKey, setRefreshKey] = useState(0);
  const [admin_id,setAdmin_id]=useState<any>(null);
        const [isTypeModalOpen, setIsTypeModalOpen] = useState(false);
        const [appointmentData,setAppointmentData]=useState<any>(null);
        const [selectedType, setSelectedType] = useState(appointmentData?.cardName || '');
        const [selectedState, setSelectedState] = useState(appointmentData?.state || '');
           const[cardData,setCardData]=useState<any>(null);
             const [showEmailModal, setShowEmailModal] = useState(false);
             const [subject, setSubject] = useState("");
             const [previousState, setPreviousState] = useState<any>(null);
             const [showCustomEmailModal, setShowCustomEmailModal] = useState(false);
             const [count, setCount] = useState<any>(0);
               const [selectedId2, setSelectedId2] = useState<string | null>(null);
                 const [selectedId, setSelectedId] = useState<string | null>(null);
                   const [allData, setAllData] = useState<any>(null);
                   const [isLoading, setIsLoading] = useState(false);
                    const [previousCardPrize, setPreviousCardPrize] = useState<number | null>(null);
  // free text notes
  const [messages, setMessages] = useState('');
  const [typingTimeout, setTypingTimeout] = useState<NodeJS.Timeout | null>(null);
  const [staffDetail,setStaffDetail]=useState<any>(null);
      const [noteToEdit, setNoteToEdit] = useState<any>(null);
  // structured notes (tasks)
  const [notes, setNotes] = useState<any[]>([]);
  const [activeTab, setActiveTab] = useState<'notes' | 'tasks'>('notes');
  const [showModal, setShowModal] = useState(false);
  const [startSelectedDate,setStartSelectedDate]=useState(null);
  const [doctorDetails,setDoctorDetails]=useState<any>(null);
  const [formData, setFormData] = useState<any>({
    appointment_id: '',
    user_id: '',
    note: '',
    assignedby: '',
  });

  const dispatch = useAppDispatch();
  const router = useRouter();

useEffect(()=>{
  const admin:any=localStorage.getItem("data");
  const parseData=JSON.parse(admin);
  console.log(parseData);
  const id=parseData._id;
  setAdmin_id(id)
  // console.log(admin_id);
  const isAdminCookie:any = Cookies.get("Admin");
setIsAdmin(isAdminCookie);
},[])

  // Fetch appointments
  useEffect(() => {
    dispatch(fetchAlluserAppoint(id));
    setIsAdmin(!!Cookies.get('Admin'));
  }, [dispatch, id]);

  // Fetch patient details
  useEffect(() => {
    const fetchUserDetails = async () => {
      const response = await editPatient(id);
      if (response.success) setUserDetails(response.data);
    };
    fetchUserDetails();
  }, [id]);
    const datepickerRef1:any=useRef(null);
  const handleIconClick1=()=>{
     datepickerRef1.current.setFocus();
  }
  // Latest appointment (ignore "need admin approval")
  const latestAppointment = [...(user?.data || [])]
    // .filter((a: any) => a.status !== 'need admin approval')
    .sort((a: any, b: any) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())[0];

  const latestAppointmentId = latestAppointment?._id || null;
  
  const hadleDateStart=(date:any)=>{
    setStartSelectedDate(date);
  
  }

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
  
  
      const allStates = async () => {

        const response = await getAllStates({ doc_id: doctorDetails?._id, time: appointmentData?.time, date: appointmentData?.date })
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
  
//Fetch Doctor 
useEffect(()=>{
   if (!latestAppointmentId) return;
const GetDoctor=async()=>{
  console.log("jj",latestAppointment);
  const response =await FindDoctor(latestAppointmentId);
  if(response.success){
    console.log("reponse:",response);
    setDoctorDetails(response.data);
  }
  else{
    console.log("error");
  }
}
GetDoctor();
 const appointmentDe = JSON.parse(latestAppointment.appointment);
  setAppointmentData(appointmentDe);
},[latestAppointmentId,refreshKey])




  // Fetch free text notes
  useEffect(() => {
    if (!latestAppointmentId) return;

    fetchUserNotes(latestAppointmentId)
      .then((data) => {
        console.log("Fetched free-text notes:", data);
        setMessages(data[0]?.text || ""); // ✅ only string
      })
      .catch((err) => console.error(err));
  }, [latestAppointmentId,refreshKey]);

  // Fetch structured task notes
  useEffect(() => {
    if (!latestAppointmentId) return;

    const fetchNotes = async () => {
      try {
        const response = await getSingleNotes(latestAppointmentId);
        if (response.success) {
          setNotes(response.data || []);
          console.log("Fetched task notes:", response.data);
        } else {
          toast.error(response.message);
        }
      } catch (err) {
        console.error("Error fetching tasks:", err);
        toast.error("Failed to load tasks");
      }
    };

    fetchNotes();
  }, [latestAppointmentId,refreshKey]);


  const cardDetails=async()=>{
    const response=await MedCardData();
    if(response.success){
    console.log("hell",response.data);
    setCardData(response.data);
    }
    else{
      console.log("card not found");
    }
  }
  useEffect(()=>{
  
    cardDetails();
  },[])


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



  // Handle free text notes update (autosave after 5s)
  const handleChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    const value = e.target.value;
    setMessages(value);

    if (typingTimeout) clearTimeout(typingTimeout);

    setTypingTimeout(
      setTimeout(() => {
        if (latestAppointmentId) saveUserNote(latestAppointmentId, value);
      }, 5000)
    );
  };

  const handleComplete = (noteId: string) => {
    // TODO: implement mark complete
  };

  const handleNoteDelete = (noteId: string) => {
    // TODO: implement delete
  };


 const appointmentUpdate = async () => {
    if (!selectedType) {
      toast.error("Please select an appointment type");
      return;
    }

    try {
       const appointmentDetails = JSON.parse(latestAppointment.appointment);
      console.log("hiii bhai" ,latestAppointment)
      const prevPrize = latestAppointment?.cardPrize;
      setPreviousCardPrize(prevPrize);
      const response = await UpdateAppointment({ id: latestAppointmentId, cardName: selectedType, cardPrize: appointmentDetails?.cardPrize });
      if (response.success) {
        toast.success("Appointment type updated successfully");

        // Refresh data
        //await fetchApi(); // This should now correctly update cardPrize
         window.location.reload();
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
  const stateUpdate = async () => {
    if (!selectedState) {
      toast.error("Please select an state")
      return;
    }
    try {
      const prevState = appointmentData?.state;
      setPreviousState(prevState);
      const response = await changeState({ appointment_id: latestAppointmentId, oldState: prevState, newState: selectedState, doc_id: doctorDetails._id, date: appointmentData.date, time: appointmentData.time });
      if (response.success) {
        toast.success(response.message);
        setCount((prev:any) => prev + 1);
        window.location.reload();
      }
      else {

      }
    }
    catch (error) {
      toast.error("Internal server error");
    }
  }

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
      start_date:startSelectedDate,
      end_date:selectedDate,
    });

    if (response.success) {
      toast.success("Note added successfully");
   
      setShowModal(false);
      setFormData({
        appointment_id: "",
        user_id: "",
        note: "",
        assignedby: "",
        timeframeType: "",
        timeframeValue: "",
      });
         setRefreshKey(prev => prev + 1); // ✅ reload notes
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
  staffDetail,
}: {
  isOpen: boolean;
  closeModal: () => void;
  note: any;
   staffDetail: any[];  // add typing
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
    toast.success("Note updated successfully");
    closeModal();
   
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
    {staffDetail.map((staff:any, index:any) => (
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

{/* <div className="mt-4">
  <label className="block text-sm">End Date</label>
  <div className="relative mb-4 border border-gray-300 rounded">
    <DatePicker
  selected={endDate}
  onChange={(date: Date | null) => setEndDate(date)}
  dateFormat="dd-MM-yyyy"
  placeholderText="dd-mm-yyyy"
  className="p-2 w-full rounded focus:outline-none"
/>
  </div>
</div> */}



{/* <div className="mt-4">
  <label className="block mb-1 text-sm">Timeframe Type</label>
  <select
    value={timeframeType}
    onChange={(e) => {
      setTimeframeType(e.target.value);
      setTimeframeValue(""); // reset value when type changes
    }}
    className="w-full border px-3 py-2 rounded"
  >
    <option value="">Select type</option>
    <option value="week">Week</option>
    <option value="month">Month</option>
    <option value="year">Year</option>
  </select>
</div> */}

{/* {timeframeType && (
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
          {num} {timeframeType}{num > 1 ? "s" : ""}
        </option>
      ))}
    </select>
  </div> */}
{/* )} */}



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



  const handleApprove = async (id: any) => {
    console.log("Approving ID:", id);
    try {
      const response = await Adminapprove(id);
      if (response.success) {
        // dispatch(fetchAdminAppointment());
        toast.success("Appointment approved successfully");
        setCount(count+1);
       window.location.reload()
      }
      else {
        toast.error(response.message);
      }

    } catch (error) {
      console.log(error);
    }
  };

  
  return (
    <main>
      {/* Header */}
<div className="flex mt-3 border-b border-b-[#D9D9D9] border-solid p-2">
  {((appointmentData?.adjustedAmount ?? 0) !== 0 ||
    latestAppointment?.status === "pending" ||
    latestAppointment?.additional_document_status === "requested") &&
    latestAppointment?.status !== "canceled" && (
      <div
        className="relative mt-3 rounded-md text-white text-sm font-medium transition-all duration-500 ease-in-out bg-yellow-600 overflow-hidden"
        style={{ height: "40px", width: "100%" }}
      >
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

          {/* Safe Adjusted Amount Message */}
          {(() => {
            const adjustedAmount = Number(appointmentData?.adjustedAmount ?? 0);
            if (adjustedAmount === 0) return null;
            const userName = userDetails?.first_name
              ? userDetails.first_name.charAt(0).toUpperCase() + userDetails.first_name.slice(1)
              : "User";
            return (
              <span className="text-sm">
                {adjustedAmount < 0
                  ? `${Math.abs(adjustedAmount)} rupees will be credited to ${userName}.`
                  : `${Math.abs(adjustedAmount)} rupees will be deposited to ${userName}.`}
              </span>
            );
          })()}

          {/* Appointment Pending Note */}
          {latestAppointment?.status === "pending" && (
            <span className="text-sm font-semibold">
              {latestAppointment?.intake_form === null &&
              latestAppointment?.file_name === null
                ? "Note: Intake Pending"
                : latestAppointment?.intake_form === null
                ? "Note: Intake Pending"
                : latestAppointment?.file_name === null
                ? "Note: Document Pending"
                : ""}
            </span>
          )}

          {/* Additional Document Pending */}
          {latestAppointment?.additional_document_status === "requested" && (
            <span className="text-sm font-semibold">
              Note: Additional Document Pending
            </span>
          )}
        </div>
      </div>
    )}
</div>




      <div className="flex justify-between items-center py-6 border-b px-7">
        <div className="flex flex-col space-y-2">
          <h2 className="text-2xl text-[#034A3D]">Patient Details</h2>
          <p className="text-sm text-[#333333]">
            <Link href="/" className="hover:underline text-[#034A3D]">Dashboard</Link> &gt; Patient
          </p>
        </div>

 {latestAppointmentId && (
          <div className="flex justify-end">

            <button onClick={() => {

              setShowEmailModal(true)
            }}
              type="button"
              className="flex me-3 items-center px-2 py-2 border-3  rounded bg-[#034A3D] text-white transition duration-200"
            >
              Send Email
            </button>
            <button onClick={() => setSelectedId(latestAppointmentId)}
              type="button"
              className="flex items-center  px-2 py-2 border-3  rounded bg-[#034A3D] text-white transition duration-200"
            >
              View intake form
            </button>
            <button
              onClick={() => allData?.appointment.addtional_document && setSelectedId2(latestAppointmentId)}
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


      


     
      {/* Two Column Layout */}
      <div className="flex flex-col lg:flex-row gap-6 mt-6 px-7">
        {/* LEFT → Patient Info + Appointments */}
        <div className="flex-[1.2] border p-4 bg-white rounded-lg shadow-sm mb-4">
          {userDetails && (
            <>
              <div className="flex justify-between items-center mb-4">
                <h3 className="font-bold">Patient Information</h3>
                <Link 
                  href={`/edit-patient/${userDetails?._id}`} 
                  className="bg-[#034A3D] text-white  px-2 py-2 rounded transition duration-200 ml-10"
                >
                  Edit Profile
                </Link>
              </div>

              <div className="grid md:grid-cols-3 gap-6">
                <div>
                  <label className="text-gray-600 block text-sm">First Name</label>
                  <input type="text" value={capitalizeFirstLetter (userDetails?.first_name)} readOnly className="w-full py-2 border-none" />
                </div>
                <div>
                  <label className="text-gray-600 block text-sm">Last Name</label>
                  <input type="text" value={capitalizeFirstLetter (userDetails?.last_name)} readOnly className="w-full py-2 border-none" />
                </div>
                <div>
                  <label className="text-gray-600 block text-sm">Date of Birth</label>
                <input
  type="text"
  value={
    userDetails?.DOB
      ? (() => {
          const d = new Date(userDetails.DOB);
          const mm = String(d.getMonth() + 1).padStart(2, '0'); // Month padded
          const dd = String(d.getDate()).padStart(2, '0');      // Day padded
          const yyyy = d.getFullYear();
          return `${mm}-${dd}-${yyyy}`;
        })()
      : ''
  }
  readOnly
  className="w-full py-2 border-none"
/>
                </div>
                <div>
                  <label className="text-gray-600 block text-sm">Email</label>
                  <input type="text" value={userDetails.email || 'N/A'} readOnly className="w-full py-2 border-none" />
                </div>
                <div>
                  <label className="text-gray-600 block text-sm">Phone</label>
                  <input type="text" value={userDetails.phone || 'N/A'} readOnly className="w-full py-2 border-none" />
                </div>
              </div>
            </>
          )}

          {/* Appointments */}
         {user?.data?.length >= 1 ? (
  (() => {
 

const latestAppointment = [...(user?.data || [])]
    .sort((a: any, b: any) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())[0];

  const last = latestAppointment || null;
 const appointmentDetails = JSON.parse(last.appointment);

  //setAllData(last);
  
    return (
      <div key={last._id} className="mb-6">
        <hr className="border-t my-6" />
        <div className='flex justify-between item-center mb-3'>
        <h3 className="text-base font-semibold ">Appointment Details</h3>
          {(last.status != 'canceled' || last.status != 'pending') && (
                                  <>
                                <Link
                      
                                                    href={`/change-date-time/${last._id}`}
                                                    className="bg-[#034A3D]  mt-2 text-white  px-2 py-2 rounded transition duration-200 ml-10"
                                                  >
                                                   Change Date & Time
                                                  </Link>
                                                  </>
                                )}
                                </div>
        <div className="grid md:grid-cols-3 gap-6 mb-6">
          <div>
            <label className="text-gray-500 text-sm mb-1 block">Appointment Type</label>
            <p>{appointmentDetails.cardName}
             {((last.status === "scheduled" || last.status === "rescheduled")) && (
      <button 
        onClick={() => setIsTypeModalOpen(true)} 
        className="ml-2 text-blue-600 text-sm hover:underline"
      >
       <img src="/img/edit-icon.png" />

      </button>
    )}

            </p>
          </div>
          <div>
            <label className="text-gray-500 text-sm mb-1 block">Adjusted Amount</label>
            <p>{appointmentDetails.adjustedAmount || 0}</p>
          </div>
          <div>
            <label className="text-gray-500 text-sm mb-1 block">Appointment Date</label>
         <p>
  {appointmentDetails?.date
    ? appointmentDetails.date
        .split('-')      // ["DD", "MM", "YYYY"]
        .map((d:any, i:any) => d)
        .slice(1, 2).concat([appointmentDetails.date.split('-')[0], appointmentDetails.date.split('-')[2]]) // ["MM", "DD", "YYYY"]
        .join('-')
    : "N/A"}
</p>

          </div>
        </div>

        <div className="grid md:grid-cols-3 gap-6">
          <div>
            <label className="text-gray-500 text-sm mb-1 block">Appointment Time</label>
            <p>{appointmentDetails.time}</p>
          </div>
           <div className="flex items-center">
                                      <span className="mr-2">
                                        {capitalizeFirstLetter(appointmentDetails?.state) || 'N/A'}
                                      </span>
                                      {(latestAppointment.status != "canceled" && latestAppointment.status != "completed") && (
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
          <div>
            <label className="text-gray-500 text-sm mb-1 block">Status</label>
              {last.status !== "need admin approval" ? (
            <span className={`inline-block text-sm font-medium px-4 py-1 rounded-full ${
              last.status === 'completed' ? 'bg-blue-100 text-blue-600' :
              last.status === 'scheduled' ? 'bg-green-100 text-green-600' :
              last.status === 'pending' ? 'bg-yellow-100 text-yellow-600' :
             last.status === 'canceled' ? 'bg-red-100 text-red-600' :
              last.status === 'rescheduled' ? 'bg-orange-100 text-orange-600' : ''
            }`}>
              {last.status}
            </span>
              ):
              (
                <button
                              onClick={() => {
                                if (window.confirm("Are you sure you want to approve this appointment?")) {
                                 handleApprove(last._id);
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
    );
  })()
) : (
  <p className="text-sm text-gray-500">No  appointment found.</p>
)}



{/* Doctor Details */}

<hr className="border-t border-gray-500 mt-5" />
<h3 className="font-bold mb-4 mt-4 text-base">Doctor Information</h3>

{doctorDetails ? (
  <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-4">
    {/* Name */}
    <div>
      <label className="text-gray-600 block mb-1">Name</label>
      <p className="">{doctorDetails?.name}</p>
    </div>

    {/* Email */}
    <div>
      <label className="text-gray-600 block mb-1">Email</label>
      <p className="">{doctorDetails?.email}</p>
    </div>

    {/* Phone Number */}
    <div>
      <label className="text-gray-600 block mb-1">Phone Number</label>
      <p className="">{doctorDetails?.phone}</p>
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



          
        </div>

        {/* RIGHT → Notes / Tasks */}
        <div className="flex-1 border p-4 bg-white rounded-lg shadow-sm">
          {/* Tabs */}
          <div className="flex border-b mb-4">
            <button 
              className={`px-4 py-2 font-medium ${activeTab === 'notes' ? 'border-b-2 border-blue-500 text-blue-600' : 'text-gray-600 hover:text-blue-600'}`} 
              onClick={() => setActiveTab('notes')}
            >
              Notes
            </button>
            <button 
              className={`px-4 py-2 font-medium ${activeTab === 'tasks' ? 'border-b-2 border-blue-500 text-blue-600' : 'text-gray-600 hover:text-blue-600'}`} 
              onClick={() => setActiveTab('tasks')}
            >
              Tasks
            </button>
          </div>

          {/* Notes */}
          {activeTab === 'notes' && (
            <div className="flex flex-col border rounded-lg w-full shadow-sm">
              <div className="p-4 border-b bg-gray-100">
                <h2 className="text-lg font-semibold">Notes</h2>
              </div>
              <div className="flex-1 p-4 bg-gray-50">
                <textarea
                  value={messages}
                  onChange={handleChange}
                  rows={10}
                  className="w-full p-2 border rounded text-sm sm:text-base"
                  placeholder="Enter your notes here..."
                />
              </div>
            </div>
          )}

          {/* Tasks */}
          {activeTab === 'tasks' && (
            <div>
              <div className="flex items-center mb-4">
                <h2 className="text-xl font-semibold text-gray-800">Tasks</h2>
                <button
                  onClick={() => {
                    setFormData({
                      appointment_id: latestAppointmentId,
                      user_id: admin_id,
                      note: '',
                    });
                    setShowModal(true);
                  }}
                  className="bg-[#034A3D] text-white px-4 py-2 ms-10 rounded transition duration-200"
                >
                  Add Task
                </button>
              </div>

              {notes?.map((note: any, index: number) => {
                const createdAt = new Date(note.createdAt).toLocaleDateString("en-US", {
                  year: "numeric",
                  month: "short",
                  day: "numeric",
                });

                const canTakeActions = isAdmin || note.assignedby?._id === admin_id;

                return (
                  <div 
                    key={index} 
                    className={`mt-2 bg-white border ${note?.isCompleted ? "border-green-400" : "border-[#E0E0E0]"} rounded-lg shadow-sm p-5 transition hover:shadow-md`}
                  >
                    <div className="flex items-start justify-between">
                      <div>
                        <p className="text-sm text-gray-500">Task #{index + 1}</p>
                        <p className="text-md font-semibold text-[#333] mt-1">
                          Assigned To:{" "}
                          <span className="text-sm">
                            {note.assignedby?.name
                              ? note.assignedby.name.charAt(0).toUpperCase() + note.assignedby.name.slice(1)
                              : "Unknown"}
                          </span>
                        </p>

                        {note.isCompleted ? (
                          <p className="text-sm text-[#034A3D] font-medium mt-1"> Task Completed</p>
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

                        <h3 className="text-base text-[#444] mt-2 whitespace-pre-wrap">{note.note}</h3>
                        <p className="text-xs text-gray-400 mt-3">Created on {createdAt}</p>
                      </div>

                      {canTakeActions && (
                        <div className="mb-4">
                          <p className="text-sm font-semibold text-[#333] mb-4">Actions</p>
                          <div className="flex space-x-2">
                            <button onClick={() => openFormModal(note)}>
                              <img src="/img/edit-icon.png" alt="Edit" />
                            </button>
                            {isAdmin && (
                              <button
                                onClick={() => {
                                  if (window.confirm("Are you sure you want to delete this note?")) {
                                    handleNoteDelete(note._id);
                                  }
                                }}
                              >
                                <img src="/img/del-icon.png" alt="Delete" />
                              </button>
                            )}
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

 {/* RIGHT SIDE → Payment History */}
    {/* <div className="flex-1 border p-4 bg-white rounded-lg shadow-sm">
      <h3 className="text-xl font-bold mb-4">Payment History</h3>
      <div className="overflow-x-auto">
        <table className="w-full border-collapse border">
          <thead>
            <tr className="bg-[#F8F8F8]">
              <th className="p-3 text-sm font-semibold text-left">#</th>
              <th className="p-3 text-sm font-semibold text-left">Service</th>
              <th className="p-3 text-sm font-semibold text-left">Transaction ID</th>
              <th className="p-3 text-sm font-semibold text-left">Date</th>
              <th className="p-3 text-sm font-semibold text-left">Amount</th>
              <th className="p-3 text-sm font-semibold text-left">Card</th>
              <th className="p-3 text-sm font-semibold text-left">Coupon</th>
              <th className="p-3 text-sm font-semibold text-left">Status</th>
            </tr>
          </thead>
          <tbody>
            {paymentHistory?.length > 0 ? (
              [...paymentHistory].reverse().map((p: any, i: number) => {
                const appointments = JSON.parse(p.appointmentDetail.appointment);
                return (
                  <tr key={i} className="border-b">
                    <td className="p-3 text-sm">{i + 1}</td>
                    <td className="p-3 text-sm">
                      {appointments.cardName.includes("Initial") ? "Initial" : "Renewal"}
                    </td>
                    <td className="p-3 text-sm">{p.transId}</td>
                    <td className="p-3 text-sm">{formatDate(p.submitTimeLocal)}</td>
                    <td className="p-3 text-sm">${p.settleAmount}</td>
                    <td className="p-3 text-sm">
                      {p.creditCard?.cardType} ****{p.creditCard?.cardNumber?.slice(-4)}
                    </td>
                    <td className="p-3 text-sm">{p.discountCouponDetail?.coupon_code ?? "N/A"}</td>
                    <td className="p-3 text-sm">
                      <span
                        className={`px-2 py-1 rounded text-sm font-medium ${
                          p.refund_request
                            ? "bg-red-100 text-red-700"
                            : "bg-green-100 text-green-700"
                        }`}
                      >
                        {p.refund_request ? "Refund Requested" : "Completed"}
                      </span>
                    </td>
                  </tr>
                );
              })
            ) : (
              <tr>
                <td colSpan={8} className="text-center p-4 text-sm text-gray-500">
                  No Payment Records Found
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div> */}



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
                  value={formData. assignedby || ''}
                  onChange={(e) => setFormData({ ...formData,  assignedby: e.target.value })}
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
        className="p-2  rounded  focus:outline-none focus:ring-0 focus:border-transparent"      />
            <img
              src="/img/calender.svg"
              alt="Calendar Icon"
              className="absolute right-3 top-1/2 transform -translate-y-1/2 w-5 h-5 cursor-pointer"
              onClick={handleIconClick1}
            />
          </div>
      </div>
      
      
      
      
      
      {/* <div className="mb-4">
        <label className="block text-sm ">End Date</label>
      <div className="relative  mb-6   border border-gray-300 focus:outline-none focus:ring-50">
            <DatePicker
              ref={datepickerRef}
              selected={selectedDate}
              onChange={handleDateChange}
              dateFormat="dd-MM-yyyy"
              placeholderText="dd-mm-yyyy"
        className="p-2  rounded  focus:outline-none focus:ring-0 focus:border-transparent"      />
            <img
              src="/img/calender.svg"
              alt="Calendar Icon"
              className="absolute right-3 top-1/2 transform -translate-y-1/2 w-5 h-5 cursor-pointer"
              onClick={handleIconClick}
            />
          </div>
      </div> */}
      
      
      
      
      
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
             staffDetail={staffDetail}
            />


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
    </main>
  );
}
