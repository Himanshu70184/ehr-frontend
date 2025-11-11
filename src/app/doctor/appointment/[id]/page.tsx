"use client"
import { useEffect, useState } from "react";
import { useForm } from 'react-hook-form';
import { useParams } from 'next/navigation';
import ButtonLoader from "@/src/app/components/ButtonLoader";
import { capitalizeFirstLetter } from "@/src/utils/capitalize";
import { appointmentData, DocGetuserAppointmentDetail,MmjCard,getSingleNotes,createNotes,updateNote,deleteNote,fetchUserNotes,saveUserNote,doctorchangestatus,SendEmailToPatient,  } from "../../../service/config.service";
import { IssuMedCard } from "../../../service/config.service";
import { formatToUS } from '@/src/utils/dateHelpers';
import Link from "next/link";
import ConfirmModal from "@/src/app/components/reusableComponents/ConfirmModal";
import { format,parse,addYears,parseISO } from 'date-fns';
import ModalWrapper from "@/src/app/components/admin/ModalWrapper";
// import IntakeForm from "../intake-form/[id]/IntakeForm.tsx";
import IntakeForm from "@/src/app/admin/intake-form/[id]/IntakeForm";
import AddtionalDocument from "@/src/app/admin/addtional-document/[id]/addtionalDocument";
import { toast } from "react-toastify";
interface IFormInputs {
    start_date: string;
    end_date: string;
}
export default function DocAppointmentDetails(){
    const params:any = useParams(); 
    const [isOpen, setIsOpen] = useState(false);
     const [open, setOpen] = useState(false);
     const [typingTimeout, setTypingTimeout] = useState<NodeJS.Timeout | null>(null);
    const [userDetails,setUserDetails]=useState<any>(null);
    const [appointmentDetails,setAppointmentDetails]=useState<any>(null);
    const [formattedDate,setFormattedDate]=useState<any>(null);
    const [ImageUrl,setImageUrl]=useState<any>(null);
    const [appontmentId,setAppointmentId]=useState<any>(null);
    const [selectedId, setSelectedId] = useState<string | null>(null);
    const [status,setStatus]=useState<any>(null);
    const [mmjCard,setMmjCard]=useState<any>(null);
    const [notes,setNotes]=useState<any>(null);
    const [showModal, setShowModal] = useState(false);
    const [admin_id,setAdmin_id]=useState<any>(null);
    const [count,setCount]=useState<any>(0);
      const [isFormModalOpen, setIsFormModalOpen] = useState(false);
        const [isMMJModalOpen, setMMJModalOpen] = useState(false);  
      const [noteToEdit, setNoteToEdit] = useState<any>(null);
       const [isEditing, setIsEditing] = useState(false);
        const [messages, setMessages] = useState<any>("");
        const [isModalOpen, setIsModalOpen] = useState(false);
        const [selectedId2, setSelectedId2] = useState<string | null>(null);
        const [allData, setAllData] = useState<any>(null);
  const [message, setMessage] = useState("");
  const [loading,setLoading]=useState(false);
    const [formData, setFormData] = useState<any>({
        appointment_id: "",
        user_id: "",
        note: "",
      });
function parseDateOnly(isoString: string): Date {
  const [year, month, day] = isoString.split("T")[0].split("-").map(Number);
  return new Date(year, month - 1, day); // month is 0-based
}

  const startDate = appointmentDetails?.date
    ? parse(appointmentDetails.date, "dd-MM-yyyy", new Date())
    : null;

  const defaultStartDate = startDate ? format(startDate, "yyyy-MM-dd") : "";
  const defaultEndDate = startDate ? format(addYears(startDate, 1), "yyyy-MM-dd") : "";
useEffect(() => {
  if (!appontmentId) return; // make sure appointmentId is available

  fetchUserNotes(appontmentId)
    .then((data) => {
      console.log("Fetched notes:", data);
      if (data[0]?.text) setMessages(data[0].text); // set messages from first note
    })
    .catch((err) => console.error("Error fetching notes:", err));
}, [appontmentId]);


    const handleSave = async () => {

    await saveUserNote(appontmentId, messages);
    setIsEditing(false);
  };


useEffect(()=>{
  const admin:any=localStorage.getItem("data");
  const parseData=JSON.parse(admin);
  console.log(parseData);
  const id=parseData._id;
  setAdmin_id(id)
  // console.log(admin_id);

const fetchNotes=async()=>{
  const response = await getSingleNotes(params.id);
  if(response.success){
    setNotes(response.data);
    console.log("response",response.data);

  }
  else{
    toast.error(response.message);
  }
}
fetchNotes();


},[params.id,admin_id,count])


    const { register, handleSubmit, setValue, formState: { errors } } = useForm<IFormInputs>();
    const onSubmit = (data:any) => {
    const userInfo:any=    localStorage.getItem('data')
    const parsedValue = JSON.parse(userInfo)
console.log(parsedValue)
        const predefinedValues:any = {
            email:userDetails?.user_id?.email,
            user_id: userDetails?.user_id?._id,
            doctor_id:parsedValue._id ,
            med_card_type: appointmentDetails.cardName,
            appointment_id:userDetails._id,
            doctor_name:capitalizeFirstLetter(parsedValue.name),
            first_name:capitalizeFirstLetter(userDetails.user_id.first_name),
            last_name:capitalizeFirstLetter(userDetails.user_id.last_name),
            state:capitalizeFirstLetter(appointmentDetails.state),
            appointment_date:appointmentDetails.date,
            appointmentData_time:appointmentDetails.time,


        };
        const mergedData = {
            ...data, // form data from the input fields (start_date, end_date)
            ...predefinedValues, // predefined values
        };
        console.log(mergedData); // You can replace this with an API call or some other logic
        medCardIssu(mergedData
            
        ) // Optionally close the modal after submission
    };
    const medCardIssu=async (val:any)=>{
      const userInfo:any=    localStorage.getItem('data')
    const parsedValue = JSON.parse(userInfo)
        const data = await IssuMedCard(val)
        if(data.success){
            toast.success(data.message)
            setIsOpen(false)
            window.location.reload();
        }
        if(data.success==false){
            toast.error(data.message)
        }
    }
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
    const isMMJCard= async (id:any)=>{
      const res= await MmjCard(id)
     setMmjCard(res)
      console.log(res)
    }

    const openModal = () => {
        setIsOpen(true);
    };

    // Function to close the modal
    const closeModal = () => {
        setIsOpen(false);
    };
        useEffect(() => {
      const fetchApi = async () => {
        try {
         

          const decoded = decodeURIComponent(params.id as string); 
          console.log(decoded)
          const response = await DocGetuserAppointmentDetail(decoded); // <-- Access id directly
          console.log("response",response);
        //   setStatus(response.appointments.status)
          setUserDetails(response.data);
          console.log("User detail for all appointments",userDetails);
          // console.log("response",response.appointments._id);
          setAppointmentId(response.data._id);
        //   setImageUrl(response.imageUrl);
          setAppointmentDetails(JSON.parse(response.data.appointment[0]));
          setAllData(response.data);
          //console.log("alldata for appointemt ",allData.additional_document_status);
          if(response.data.status=='completed'){
            isMMJCard(response.data._id)
          }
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
      fetchApi();
    }, [params.id]);


const handleNoteDelete = async (noteId: string) => {
    try {
      await deleteNote(noteId);
      toast.success("Note deleted successfully");
     setCount(count + 1);
    } catch (error) {
      toast.error("Failed to delete note");
    }
  };


   const handleNoteSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.note.trim()) return;

    try {
      const response = await createNotes(formData);
      if (response.success) {
        toast.success("Note added successfully");
        setCount(count + 1);
        setShowModal(false);
        setFormData({ appointment_id: "", user_id: "", note: "" });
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

  // Set initial content when modal opens or note changes
  useEffect(() => {
    if (note && note.note) {
      setNoteContent(note.note);
    }
  }, [note]);

 

  const handleSubmit1 = async () => {
    try {
      await updateNote({ id: note._id, note: noteContent });
      toast.success("Note updated successfully");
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
        <h2 className="text-xl font-semibold">Edit Note</h2>
        <textarea
          className="w-full mt-4 border p-2 rounded"
          rows={5}
          value={noteContent}
          onChange={(e) => setNoteContent(e.target.value)}
        />
        <div className="mt-4 flex justify-end">
          <button
            onClick={closeModal}
            className="bg-gray-500 text-white py-2 px-4 rounded mr-2"
          >
            Cancel
          </button>
          <button
            onClick={handleSubmit1}
            className="bg-[#034A3D] text-white py-2 px-4 rounded"
          >
            Update
          </button>
        </div>
      </div>
    </div>
  );
};

 const handleConfirm = () => {
    // 🔹 call your API or update logic here
    const changeStatus=async()=>{
        const res= await doctorchangestatus(params.id);
        if(res.success){
            toast.success(res.message)
            window.location.reload();
        }
        if(res.success==false){
            toast.error(res.message)
        }
    }
    changeStatus();
    console.log("✅ Status changed");
    setOpen(false);
  };

 function isToday(appointmentDate: string) {
  if (!appointmentDate) return false;

  // appointmentDate format: dd-mm-yyyy
  const [day, month, year] = appointmentDate.split("-").map(Number);
  const apptDate = new Date(year, month - 1, day);

  const today = new Date();
  return (
    apptDate.getDate() === today.getDate() &&
    apptDate.getMonth() === today.getMonth() &&
    apptDate.getFullYear() === today.getFullYear()
  );
}

const handleSendEmail = () => {
    setIsModalOpen(true); // Open modal
  };
const handleSubmit4=async()=>{
  setLoading(true);
  const res= await SendEmailToPatient({email:userDetails?.user_id?.email, appointment_id:appontmentId,message:message,user_id:userDetails?.user_id?._id}); 
  if(res.success){
      toast.success(res.message)
       setLoading(false);
      // window.location.reload();
  }
  if(res.success==false){
    setLoading(false);
      toast.error(res.message)
  }
 
   setIsModalOpen(false);
    setMessage("");
}
  
    return(
        <>
    
              <div className="flex justify-between items-center py-6 border-b border-b-[#D9D9D9] border-solid px-7">
  <div className="flex justify-start flex-col">
    <h1 className="text-2xl text-[#034A3D] block">Appointment Details</h1>
    <p className="text-sm pt-2">
      <span className="text-[#034A3D] cursor-pointer hover:underline">Dashboard</span> &gt; Appointment
    </p>
  </div>
  {appontmentId && (
  <div className="flex justify-end gap-2">
    <button onClick={() => setSelectedId(appontmentId)}
      type="button"
      className="flex items-center px-2 py-2 border-3 rounded bg-[#034A3D] text-white transition duration-200"
    >
      View intake form
    </button>
     {/* {allData?.addtional_document && (
          <button onClick={() => setSelectedId2(appontmentId)}
            type="button"
            className="flex ms-3 text-sm items-center px-4 py-2 border-3 rounded bg-[#034A3D] text-white transition duration-200"
          >
            Addtional Document
          </button>
)} */}
<button
  onClick={() => allData?.addtional_document && setSelectedId2(appontmentId)}
  type="button"
  disabled={!allData?.addtional_document}
  className={`flex ms-3 text-sm items-center px-4 py-2 border-3 rounded transition duration-200
    ${allData?.addtional_document 
      ? 'bg-[#034A3D] text-white cursor-pointer'
      : 'bg-gray-300 text-gray-600 cursor-not-allowed opacity-60'}`}
>
  Additional Document
</button>
  </div>
  )}
</div>
 <main className="flex-1 px-6">



  <div className="mt-3 border-b border-b-[#D9D9D9] border-solid p-2">
{allData &&
  (Math.abs(allData?.adjustedAmount) !== 0 ||
    allData?.status === "pending" ||
    allData?.additional_document_status == "requested") &&
    allData?.status !== "canceled" && (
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
          {Math.abs(allData?.adjustedAmount) !== 0 && (
            <span className="text-sm">
              {allData?.adjustedAmount < 0
                ? `${Math.abs(allData?.adjustedAmount)} rupees will be credited to ${
                    userDetails?.first_name?.charAt(0).toUpperCase() +
                    userDetails?.first_name?.slice(1)
                  }.`
                : `${Math.abs(allData?.adjustedAmount)} rupees will be deposited to ${
                    userDetails?.first_name?.charAt(0).toUpperCase() +
                    userDetails?.first_name?.slice(1)
                  }.`}
            </span>
          )}

          {/* Appointment Pending Note */}
          {allData?.status === "pending" && (
            <span className="text-sm font-semibold">
              {allData?.intake_form === null &&
              allData?.file_name === null
                ? "Note: Intake Pending"
                : allData?.intake_form === null
                ? "Note: Intake Pending"
                : allData?.file_name === null
                ? "Note: Document Pending"
                : ""}
            </span>
          )}

          {/* Additional Document Pending */}
          {allData?.additional_document_status == "requested" && (
            <span className="text-sm font-semibold">
              Note: Additional Document Pending
            </span>
          )}
        </div>
      </div>
    )}
</div>

 <div className="flex flex-col md:flex-row mt-3">
  




 
  <div className="w-full md:w-1/2 border  p-4">
  <h3 className="font-bold mb-2">Patient Information</h3>
  <div className="flex justify-between">
  <div className="mb-4">
  <h3  className="block mb-1 text-gray-600 text-base">
   Name
  </h3> 
  {/* <input
    type="text"
    value={userDetails?.name}
    className="w-full  py-2  rounded-md focus:outline-none focus:ring-0 border-none"
    readOnly /> */}
    <p>{userDetails?.user_id?.first_name.charAt(0).toUpperCase() + userDetails?.user_id?.first_name.slice(1)}  {userDetails?.user_id?.last_name.charAt(0).toUpperCase() + userDetails?.user_id?.last_name.slice(1)}</p>
</div>
<div className="mb-4">
  <h3  className="text-gray-600 text-base block mb-1">
    Email Address
  </h3>
  {/* <input
    type="text"
    value={userDetails?.email}
    className="w-full  py-2  rounded-md focus:outline-none focus:ring-0 border-none"
    readOnly/> */}
    <p>{userDetails?.user_id?.email ?userDetails?.user_id?.email:'N/A'}</p>
</div>
<div className="mb-4">
  <h3  className="text-gray-600 text-base block mb-1">
    Date of Birth
  </h3>
  <p>
    
    
{userDetails?.user_id?.DOB
  ? format(parseDateOnly(userDetails.user_id.DOB), "MM-dd-yyyy")
  : "N/A"}
  </p>
</div>
</div>

<div className="flex flex-wrap -mx-2">
  <div className="w-full md:w-1/3 px-2 mb-4">
    <h3 className="text-gray-600 text-base block mb-1">Phone Number</h3>
    <p>{userDetails?.user_id?.phone ? userDetails?.user_id?.phone : 'N/A'}</p>
  </div>

  {/* <div className="w-full md:w-1/3 px-2 mb-4">
    <b className="text-[#034A3D] block mb-1">Address</b>
    <p>{userDetails?.user_id?.address ? userDetails?.user_id?.address : 'N/A'}</p>
  </div> */}

  <div className="w-full md:w-1/3 px-2 mb-4">
    {/* <b className="text-[#034A3D] block mb-1">Additional Info</b>
    <p>{userDetails?.user_id?.extra_info ? userDetails?.user_id?.extra_info : 'N/A'}</p> */}
  </div>
</div>
{allData?.addtional_document ==null &&(
 <div className="flex items-center gap-2">
        <span className="text-md text-gray-700">
          Request patient to upload additional document
        </span>
        <button
          onClick={handleSendEmail}
          className="flex items-center px-3 py-2 border-3 rounded bg-[#034A3D] text-white transition duration-200 hover:bg-[#02603a]"
        >
          Send
        </button>
      </div>
)}
      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex justify-center items-center z-50">
          <div className="bg-white p-6 rounded shadow-lg w-96">
            <h2 className="text-lg font-semibold mb-4">Enter your message</h2>
            <textarea
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              className="w-full h-32 p-2 border rounded mb-4"
              placeholder="Type your message here..."
            />
            <div className="flex justify-end gap-2">
              <button
                onClick={() => setIsModalOpen(false)}
                className="px-4 py-2 rounded border"
              >
                Cancel
              </button>
              <ButtonLoader onClick={handleSubmit4} loading={loading}>
                Send Email
                </ButtonLoader>
              {/* <button
                onClick={handleSubmit4}
                className="px-4 py-2 rounded bg-[#034A3D] text-white hover:bg-[#02603a]"
              >
                Send Email
              </button> */}
            </div>
          </div>
        </div>
      )}



{/* <div className="flex justify-center">
    <div className="mb-4">
<label htmlFor="firstName" className="text-[#034A3D] block mb-1">   
  </label>
 <img src={userDetails?.file_name} alt=""  className="h-40 w-60 object-contain"/>
    </div>
</div> */}
   <hr className="border-t border-gray-500 mt-5" />
    <div className="mt-5">
  {(appointmentDetails ) && (
    <>
    
   
  <h3 className="font-bold mb-2">Appointment Details</h3>
  
    {/* Show Labels Once */}
   <div className="space-y-4"> {/* adds vertical spacing between sections */}

  {/* Service & Time */}
  <div className="flex flex-col md:flex-row gap-6">
    <div className="w-full md:w-1/3">
      <h3 className="text-gray-600 text-base  block mb-1">Appointment Type</h3>
      <p>{appointmentDetails?.cardName}</p>
    </div>
    <div className="w-full md:w-1/3">
      <h3 className="text-gray-600 text-base  block mb-1">Adjusted Amount</h3>
      <p>{allData.adjustedAmount ? allData.adjustedAmount:'0' }</p>
    </div>
      <div className="w-full  md:w-1/3">
    <h3 className="text-gray-600 text-base mb-1">Appointment Date</h3>
    <p>
      {appointmentDetails?.date &&
        (() => {
          const [day, month, year] = appointmentDetails.date.split("-");
          return `${month}-${day}-${year}`;
        })()
      }
    </p>
  </div>
    
  </div>

  {/* Appointment Date */}
    <div className="flex flex-col md:flex-row gap-6">
  <div className="w-full md:w-1/3">
      <h3 className="text-gray-600 text-base block mb-1">Appointment Time</h3>
      <p>{appointmentDetails?.time}</p>
    </div>
  <div className="w-full md:w-1/3">
    <h3 className="text-gray-600 text-base block mb-1">State</h3>
    <p>
      {appointmentDetails?.date &&
        (() => {
          const [day, month, year] = appointmentDetails.date.split("-");
          return `${month}-${day}-${year}`;
        })()
      }
    </p>
  </div>
</div>
  {/* Status and Button */}
  <div className="flex flex-col md:flex-row items-center justify-between gap-4">
    <div className="flex items-center gap-2">
      <h3 className="text-gray-600 text-base">Status:</h3>
      <p
        className={`rounded px-3 py-1 text-sm text-center
          ${userDetails?.status === 'completed' ? 'bg-blue-100 text-blue-600' : ''}
          ${userDetails?.status === 'scheduled' ? 'bg-green-100 text-green-600' : ''}
          ${userDetails?.status === 'pending' ? 'bg-yellow-100 text-yellow-600' : ''}
          ${userDetails?.status === 'canceled' ? 'bg-red-100 text-red-600' : ''}
          ${userDetails?.status === 'rescheduled' ? 'bg-green-100 text-green-600' : ''}
          ${userDetails?.status === 'on hold' ? 'bg-purple-100 text-purple-600' : ''}`}
      >
        {userDetails?.status
          ?.replace(/([a-z])([A-Z])/g, '$1 $2')
          .replace(/on hold/i, 'On Hold')
          .replace(/rescheduled/i, 'scheduled')
          .replace(/pending/i, 'Pending')
          .replace(/scheduled/i, 'Scheduled')
          .replace(/completed/i, 'Completed')
          .replace(/canceled/i, 'Canceled')}
      </p>
    </div>

    {(userDetails?.status === 'scheduled' || userDetails?.status === 'rescheduled')  && (
      <button
        onClick={() => setOpen(true)}
        className="bg-[#034A3D] text-white px-4 py-2 rounded font-semibold"
      >
        On Hold
      </button>
    )}
  </div>

  {/* Modal */}
  {open && (
    <div className="fixed inset-0 flex items-center justify-center bg-black/50 z-50">
      <div className="bg-white rounded-lg shadow-lg p-6 w-96 text-center">
        <h2 className="text-xl font-semibold mb-4">
          Are you sure you want to change status?
        </h2>
        <div className="flex justify-end gap-3">
          <button
            onClick={handleConfirm}
            className="px-4 py-2 bg-[#034A3D] text-white rounded"
          >
            Yes
          </button>
          <button
            onClick={() => setOpen(false)}
            className="px-5 py-2 border border-gray-300 rounded"
          >
            Cancel
          </button>
        </div>
      </div>
    </div>
  )}
</div>

    
      
          {/* <div className="flex flex-col md:flex-row gap-4">
            <div className="w-full">
            <input
                type="text"
                defaultValue={appointmentDetails?.time}
                className="w-full py-2 rounded-md focus:outline-none "
             readOnly />
            </div>
            <div className="w-full">
            <p className="text-green-600 "><span className="bg-green-100">{status}</span></p>
            </div>
          </div> */}
        
     
 


          </>
  )}
{userDetails?.status !== 'canceled' && userDetails?.status !== 'pending' && userDetails?.status !== 'on hold' && (


<div className="flex flex-col md:flex-row gap-4 m-3 justify-evenly mt-20">
  {userDetails?.status === "completed" ? (
    <button
      onClick={() => toast.warning("already issued card!")}
      className="bg-red-500 text-white px-4 rounded"
    >
      MMJ card Issued
    </button>
  ) 
  : ""
}

{userDetails?.status !== 'completed' && (
    <button
      onClick={() => setMMJModalOpen(true)}
      className="bg-[#034A3D] text-white p-2 rounded font-bold"
    >
      PDMP Verified
    </button>
)}
</div>

    )}
  </div>
  </div>


 


  <div className="w-full md:w-1/2 border p-4 flex">
  {userDetails?.status === "completed" && (
   <div className="bg-[#034A3D] rounded p-5 h-[350px] w-full md:w-1/2">
        <h3 className="text-white font-bold text-center mb-7">MMJ CARD</h3>
        <div className="flex">
          <div className="w-1/2">
            <b className="text-white">Name</b>
            <br />
            <i className="text-white">
              {userDetails?.user_id?.first_name.charAt(0).toUpperCase() +
                userDetails?.user_id?.first_name.slice(1)}{" "}
              {userDetails?.user_id?.last_name.charAt(0).toUpperCase() +
                userDetails?.user_id?.last_name.slice(1)}
            </i>
          </div>
          <div className="w-1/2 ms-10">
            <b className="text-white">MMJ Card Type</b>
            <br />
            <i className="text-white">{mmjCard?.data?.med_card_type}</i>
          </div>
        </div>
        <div className="flex mt-4">
          <div className="w-1/2">
            <b className="text-white">Start Date</b>
            <p className="text-white">
              {mmjCard?.data?.start_date
                ? format(parseISO(mmjCard.data.start_date), "MM-dd-yyyy")
                : ""}
            </p>
          </div>
          <div className="w-1/2 ms-10">
            <b className="text-white">End Date</b>
            <p className="text-white">
              {mmjCard?.data?.end_date
                ? format(parseISO(mmjCard.data.end_date), "MM-dd-yyyy")
                : ""}
            </p>
          </div>
        </div>
    
      </div>
  )}
  <div
    className={` ms-2 h-[350px] ${
      userDetails?.status === "completed" ? "w-1/2" : "w-1/2 w-full md:w-1/2"
    }`}
  >
    <div className="border rounded-lg shadow-sm h-full flex flex-col">
      <div className="p-4 border-b bg-gray-100">
        <h2 className="text-lg sm:text-xl font-semibold">Notes</h2>
      </div>

      <div className="flex-1 p-4 bg-gray-50">
        <textarea
          value={messages}
          onChange={handleChange}
          rows={10}
          className="w-full p-2 border rounded resize-y text-sm sm:text-base"
          placeholder="Enter your notes here..."
          wrap="soft"
        />
      </div>
    </div>
  </div>
  </div>
</div>


{/* <hr className="border-t-5 border-gray-300 my-10" /> */}


<div className="w-full max-w-7xl mx-auto flex">

  {/* {userDetails?.status === "completed" && (
    <div className="w-1/2 p-3">
      <div className="bg-[#034A3D] rounded p-5 h-full">
        <h3 className="text-white font-bold text-center mb-7">MMJ CARD</h3>
        <div className="flex">
          <div className="w-1/2">
            <b className="text-white">Name</b>
            <br />
            <i className="text-white">
              {userDetails?.user_id?.first_name.charAt(0).toUpperCase() +
                userDetails?.user_id?.first_name.slice(1)}{" "}
              {userDetails?.user_id?.last_name.charAt(0).toUpperCase() +
                userDetails?.user_id?.last_name.slice(1)}
            </i>
          </div>
          <div className="w-1/2 ms-10">
            <b className="text-white">MMJ Card Type</b>
            <br />
            <i className="text-white">{mmjCard?.data?.med_card_type}</i>
          </div>
        </div>
        <div className="flex mt-4">
          <div className="w-1/2">
            <b className="text-white">Start Date</b>
            <p className="text-white">
              {mmjCard?.data?.start_date
                ? format(parseISO(mmjCard.data.start_date), "MM-dd-yyyy")
                : ""}
            </p>
          </div>
          <div className="w-1/2 ms-10">
            <b className="text-white">End Date</b>
            <p className="text-white">
              {mmjCard?.data?.end_date
                ? format(parseISO(mmjCard.data.end_date), "MM-dd-yyyy")
                : ""}
            </p>
          </div>
        </div>
      </div>
    </div>
  )} */}

  {/* Notes Section */}
  {/* <div
    className={`p-3 ${
      userDetails?.status === "completed" ? "w-1/2" : "w-1/2"
    }`}
  >
    <div className="border rounded-lg shadow-sm h-full flex flex-col">
      <div className="p-4 border-b bg-gray-100">
        <h2 className="text-lg sm:text-xl font-semibold">Notes</h2>
      </div>

      <div className="flex-1 p-4 bg-gray-50">
        <textarea
          value={messages}
          onChange={handleChange}
          rows={10}
          className="w-full p-2 border rounded resize-y text-sm sm:text-base"
          placeholder="Enter your notes here..."
          wrap="soft"
        />
      </div>
    </div>
  </div> */}
</div>





{/* Note Modal */}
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
<ConfirmModal
  isOpen={isMMJModalOpen}
  onClose={() => setMMJModalOpen(false)}
  onConfirm={openModal}
  title="Issue MMJ Card"
  message="Are you sure you want to issue the MMJ Card?"
  confirmButtonColor="bg-[#034A3D] hover:bg-[#034A4D]"
/>

</main>


<div>
            {/* Button to open the modal */}
          

            {/* Modal Structure */}
            {isOpen && (
                <div
                    style={{
                        display: 'flex',
                        justifyContent: 'center',
                        alignItems: 'center',
                        position: 'fixed',
                        top: 0,
                        left: 0,
                        right: 0,
                        bottom: 0,
                        backgroundColor: 'rgba(0, 0, 0, 0.4)',
                        zIndex: 999,
                    }}
                    onClick={closeModal}
                >
                    <div
                        style={{
                            backgroundColor: '#fff',
                            padding: '20px',
                            borderRadius: '5px',
                            width: '80%',
                            maxWidth: '500px',
                            position: 'relative',
                        }}
                        onClick={(e) => e.stopPropagation()} // Prevent closing the modal when clicking inside
                    >
                        <span
                            onClick={closeModal}
                            style={{
                                color: '#aaa',
                                fontSize: '28px',
                                fontWeight: 'bold',
                                position: 'absolute',
                                top: '10px',
                                right: '20px',
                                cursor: 'pointer',
                            }}
                        >
                            &times;
                        </span>
                        <h2 style={{ textAlign: 'center', color: '#034A3D', fontWeight: 800 }}>
                            Issue MMJ Card
                        </h2>
                        <form onSubmit={handleSubmit(onSubmit)}>
                             {/* Start Date */}
      <div style={{ marginBottom: "10px" }}>
        <label htmlFor="start_date" style={{ display: "block" }}>
          Start Date:
        </label>
        <input
          type="date"
          id="start_date"
          {...register("start_date", { required: "Start Date is required" })}
          defaultValue={defaultStartDate} // ✅ prefilled
          style={{
            width: "100%",
            padding: "10px",
            marginTop: "5px",
            borderRadius: "5px",
            border: "1px solid #ccc",
          }}
          onChange={(e) => {
            const start = new Date(e.target.value);
            if (!isNaN(start.getTime())) {
              const end = addYears(start, 1);
              setValue("end_date", format(end, "yyyy-MM-dd")); // ✅ update end_date
            }
          }}
        />
        {errors.start_date && (
          <span style={{ color: "red" }}>{errors.start_date.message}</span>
        )}
      </div>

      {/* End Date */}
      <div style={{ marginBottom: "10px" }}>
        <label htmlFor="end_date" style={{ display: "block" }}>
          End Date:
        </label>
        <input
          type="date"
          id="end_date"
          {...register("end_date", { required: "End Date is required" })}
          defaultValue={defaultEndDate} // ✅ prefilled with +1 year
          style={{
            width: "100%",
            padding: "10px",
            marginTop: "5px",
            borderRadius: "5px",
            border: "1px solid #ccc",
          }}
        />
        {errors.end_date && (
          <span style={{ color: "red" }}>{errors.end_date.message}</span>
        )}
      </div>

                            {/* Submit Button */}
                            <button
                                type="submit"
                                style={{
                                    padding: '10px 20px',
                                    border: 'none',
                                    backgroundColor: '#034A3D',
                                    color: 'white',
                                    cursor: 'pointer',
                                    borderRadius: '5px',
                                    marginTop: '10px',
                                }}
                            >
                                Submit
                            </button>
                        </form>
                    </div>
                </div>
            )}
        </div>
             
        </>
    )
}