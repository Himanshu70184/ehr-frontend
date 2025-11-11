"use client";
import { useState, useEffect } from "react";
import { toast } from "react-toastify";
import { uploadIntack, SendNotification,GetAppointmentDetails } from "../service/config.service";
import Aside from "../components/client/aside";
import Header from "../components/client/header";
import { useRouter } from "next/navigation";
import Cookies from "js-cookie";
interface MedicalInfoProps {
  appointmentId: string;
  onComplete?: () => void; // add this
}
export default function MedicalInfo({ appointmentId, onComplete }: MedicalInfoProps) {
  const [BookingDetails, setBookingDetails] = useState<any>(null);
  const [appointmentDetails, setAppointmentDetails] = useState<any>(null);
  const [isPopupOpen, setIsPopupOpen] = useState(false);
  const [display, setDisplay] = useState("");
  const [previewImg, setPreviewImg] = useState("");
  const [loading, setLoading] = useState(false);
  const [image, setImage] = useState<any>(null);
  const router = useRouter();
  const [userId, setUserId] = useState<any>(null);
  const [isSidebarOpen, setIsSidebarOpen] = useState<any>(true);

  const [formData, setFormData] = useState<any>({
    conditions: {
      anxiety: false,
      chronicPain: false,
      ptsd: false,
      als: false,
      autism: false,
      cachexia:false,
      cancer:false,
      cte:false,
     crohn:false,
     dntsc:false,
     dsmd:false,
     epilepsy:false,
     fibromyalgia:false,
     glaucoma:false,
     hepatitis:false,
     hivaids:false,
     huntington:false,
     ibd:false,
     ms:false,
     nd:false,
     neuropathies:false,
    opd:false,
    parkd:false,
    seizures:false,
    sickleca:false,
   terminalness:false,
   tourette:false,
   tbi:false,
  ulcerative:false

    },
    questions: [
      {label: "Has Medical Marijuana helped your condition if you are a patient in the program?" ,key:"mmcp", answer: null},
      { label: "Does your medical condition make you feel nervous?", key: "nervous", answer: null },
      { label: "Does your medical condition make you worry too much about different things?", key: "worryTooMuch", answer: null },
      { label: "Are you constantly worrying about your medical condition?", key: "constantWorry", answer: null },
      { label: "Is your medical condition making you so restless that it's difficult to sit still?", key: "restless", answer: null },
      { label: "Is your medical condition preventing you from being able to relax?", key: "relax", answer: null },
      { label: "Are you easily annoyed or irritable due to your medical condition?", key: "annoyed", answer: null },
      { label: "Does your medical condition make you feel afraid as if something awful might happen?", key: "afraid", answer: null },
      { label: "Did you try not to think about the event or avoid situations that reminded you of your medical condition?", key: "avoidSituations", answer: null },
      
    ],
    file: null,
    is18OrOlder: null,
    ssn:null,
    medicaldescription:null,
    // guardianDetails: {
    //   name: "",
    //   email: "",
    //   phone: "",
      
    // },
    paAccount: null, // NEW field for PA account question
  });

  const handleChangeImage = (e: any) => {
    const file = e.target.files[0];
    //const maxSize = 512000; // 500 KB in bytes
    const maxSize = 5 * 1024 * 1024; 
    if (file.size > maxSize) {
      toast.error("Image size must be less than 5 MB.");
      return;
    }

    const previewUrl = URL.createObjectURL(file);
    setImage(e.target.files);
    setPreviewImg(previewUrl);
  };
  

  // const handleChangeDescription =(e:any) => {

  // }

  const handleChange = (e: any) => {
    const { name, value, type, checked } = e.target;
    if (type === "checkbox") {
      setFormData((prevState: any) => ({
        ...prevState,
        conditions: {
          ...prevState.conditions,
          [name]: checked,
        },
      }));
    } else if (type === "radio") {
      if (name === "is18OrOlder") {
        setFormData((prevState: any) => ({
          ...prevState,
          is18OrOlder: value,
        }));
      } else if (name === "paAccount") {
        setFormData((prevState: any) => ({
          ...prevState,
          paAccount: value,
        }));
      } else {
        setFormData((prevState: any) => ({
          ...prevState,
          questions: prevState.questions.map((q: any) =>
            q.key === name ? { ...q, answer: value } : q
          ),
        }));
      }
    } else if (type === "file") {
      setFormData((prevState: any) => ({
        ...prevState,
        file: e.target.files[0],
      }));
    } else if (name.startsWith("guardian")) {
      setFormData((prevState: any) => ({
        ...prevState,
        guardianDetails: {
          ...prevState.guardianDetails,
          [name.replace("guardian", "").toLowerCase()]: value,
        },
      }));
    }
  };

useEffect(() => {
  const fetchAppointmentDetails = async () => {
    try {
      const data: any = localStorage.getItem("data");
      const parsedData = JSON.parse(data);
      setUserId(parsedData?._id);

      console.log("appointmentId from props:", appointmentId);

      if (!appointmentId) {
        toast.error("No appointmentId found.");
        return;
      }

      const response = await GetAppointmentDetails(appointmentId);
      if (response.success) {
      //  toast.success("Appointment details fetched successfully");
        console.log("Appointment Details:", response.message);
        setAppointmentDetails(response.message);
        localStorage.setItem("bookingDetails", JSON.stringify(response.message));
      } else {
        toast.error(response.message);
      }

    } catch (error) {
      toast.error("Failed to fetch appointment details.");
      console.error(error);
    }
  };

  fetchAppointmentDetails();
}, [appointmentId]);




   


//  const handleSubmit = async (e: any) => {
//   e.preventDefault();
//   setLoading(true);

//   // Include paAccount as a question
//   const allQuestions = [
//     ...formData.questions,
//     { label: "Have you set up an account with your state?", key: "paAccount", answer: formData.paAccount },
//   ];

//   // Check unanswered questions
//   const unanswered = allQuestions.filter((q: any) => q.answer === null);
//   if (unanswered.length > 0) {
//     setLoading(false);
//     const firstUnanswered = unanswered[0]?.label || "some questions";
//     toast.error(`Please answer: "${firstUnanswered}"`);
//     return;
//   }

//   if (!formData.file && !image?.[0]) {
//     setLoading(false);
//     toast.error("Please upload your driving license.");
//     return;
//   }

//   const data: any = localStorage.getItem("data");
//   const parsedData = JSON.parse(data);
//   const body = new FormData();
//   body.append("id", appointmentId);
//   body.append("ssn", formData.ssn);
//   body.append("file", image[0]);
//   body.append("intake_form", JSON.stringify({ ...formData, questions: allQuestions }));

//   try {
//     const res = await uploadIntack(body);
//     if (res.success) {
//       toast.success(res.message);
//       // send notifications...
//       window.location.reload();
//       router.push("/");
//     } else {
//       setLoading(false);
//       toast.error(res.message);
//     }
//   } catch (error) {
//     setLoading(false);
//     console.error(error);
//   }
// };
// const handleSubmit = async (e: any) => {
//   e.preventDefault();
//   setLoading(true);

//   let state = "";
//   if (
//     appointmentDetails &&
//     appointmentDetails.appointment &&
//     appointmentDetails.appointment.length > 0
//   ) {
//     const appointment = JSON.parse(appointmentDetails.appointment[0]);
//     state = appointment?.state?.toLowerCase();
//   }

//   // Build questions list conditionally
//   const allQuestions = [...formData.questions];

//   if (state === "pennsylvania") {
//     allQuestions.push({
//       label: "Have you set up an account with your state?",
//       key: "paAccount",
//       answer: formData.paAccount,
//     });
//   }

//   // Check unanswered questions
//   const unanswered = allQuestions.filter((q: any) => q.answer === null);
//   if (unanswered.length > 0) {
//     setLoading(false);
//     const firstUnanswered = unanswered[0]?.label || "some questions";
//     toast.error(`Please answer: "${firstUnanswered}"`);
//     return;
//   }

//   if (!formData.file && !image?.[0]) {
//     setLoading(false);
//     toast.error("Please upload your driving license.");
//     return;
//   }

//   const data: any = localStorage.getItem("data");
//   const parsedData = JSON.parse(data);
//   const body = new FormData();
//   body.append("id", appointmentId);
//   body.append("ssn", formData.ssn ||existingSSN || "");
//   body.append("file", image[0]);
//   body.append("intake_form", JSON.stringify({ ...formData, questions: allQuestions }));

//   try {
//     const res = await uploadIntack(body);
//     if (res.success) {
//       toast.success(res.message);
//       window.location.reload();
//       router.push("/");
//     } else {
//       setLoading(false);
//       toast.error(res.message);
//     }
//   } catch (error) {
//     setLoading(false);
//     console.error(error);
//   }
// };

const handleSubmit = async (e: any) => {
  e.preventDefault();
  setLoading(true);

  let state = "";
  let existingSSN = "";

  // ✅ Extract state & existing SSN safely
  if (
    appointmentDetails &&
    appointmentDetails.appointment &&
    appointmentDetails.appointment.length > 0
  ) {
    const appointment = JSON.parse(appointmentDetails.appointment[0]);
    state = appointment?.state?.toLowerCase();
    existingSSN = appointmentDetails?.userDetails?.SSN || "";
  }

  // Build questions list conditionally
  const allQuestions = [...formData.questions];

  if (state === "pennsylvania") {
    allQuestions.push({
      label: "Have you set up an account with your state?",
      key: "paAccount",
      answer: formData.paAccount,
    });
  }

  // Check unanswered questions
  const unanswered = allQuestions.filter((q: any) => q.answer === null);
  if (unanswered.length > 0) {
    setLoading(false);
    const firstUnanswered = unanswered[0]?.label || "some questions";
    toast.error(`Please answer: "${firstUnanswered}"`);
    return;
  }

  if (!formData.file && !image?.[0]) {
    setLoading(false);
    toast.error("Please upload your driving license.");
    return;
  }

  // ✅ Always send SSN (either new or existing)
  const ssnToSend = formData.ssn && formData.ssn.trim() !== "" 
    ? formData.ssn.trim()       // user entered a new SSN
    : existingSSN;              // fallback to old SSN if available
   const patientApproved="patient";
  const body = new FormData();
  body.append("id", appointmentId);
  body.append("ssn", ssnToSend || ""); // always include this field
  body.append("file", image[0]);
  body.append("intake_form", JSON.stringify({ ...formData, questions: allQuestions }));
  body.append("patient",patientApproved);
  try {
    const res = await uploadIntack(body);
    if (res.success) {
      toast.success(res.message);
      window.location.reload();
      router.push("/");
    } else {
      setLoading(false);
      toast.error(res.message);
    }
  } catch (error) {
    setLoading(false);
    console.error(error);
  }
};

  const [width, setWidth] = useState(
    typeof window !== "undefined" ? window.innerWidth : 0
  );

  useEffect(() => {
    const handleResize = () => setWidth(window.innerWidth);
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  // useEffect(() => {
  //   const savedBooking = JSON.parse(localStorage.getItem("bookingDetails") || "{}");
  //   setBookingDetails(savedBooking);
  // }, []);

  const toggleSidebar = () => {
    setIsSidebarOpen(!isSidebarOpen);
  };
// Helper function to convert string to Camel Case
const toCamelCase = (str: string) => {
  if (!str) return "";
  return str
    .toLowerCase()
    .split(" ")
    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
    .join(" ");
};

  return (
    <div className="">
      {width > 768 ? (
        <>
          <Aside isOpen={isSidebarOpen} />
          <div
            className={`flex-1 flex flex-col h-[100vh] transition-all duration-300 ${
              isSidebarOpen ? "ml-64" : "ml-16"
            }`}
          >
            <Header toggleSidebar={toggleSidebar} />
            <h1 className="text-4xl text-[#034A3D] py-6 border-b border-b-[#D9D9D9] border-solid ms-7">
              Medical Information
            </h1>

            <main className="p-2 md:p-5">
              <form
                className="bg-gray-50 p-5 md:pb-20 rounded-lg shadow-lg"
                id="intakeForm"
                onSubmit={handleSubmit}
              >
                {/* Medical Conditions */}

               
               

                <label className="block font-medium text-xl text-[#333333] mb-4">
                  Do you suffer from any of the following conditions?
                </label>
                <div className="border border-[#E0E0E0] rounded-md py-8 px-5 space-y-2">
                  <label className="flex items-center">
                    <input
                      type="checkbox"
                      name="anxiety"
                      className="mr-2 w-4 h-4"
                      checked={formData.conditions.anxiety}
                      onChange={handleChange}
                    />{" "}
                    Anxiety
                  </label>
                  <label className="flex items-center">
                    <input
                      type="checkbox"
                      name="als"
                      className="mr-2 w-4 h-4"
                      checked={formData.conditions.als}
                      onChange={handleChange}
                    />{" "}
                    Amyotrophic lateral sclerosis
                  </label>
                  <label className="flex items-center">
                    <input
                      type="checkbox"
                      name="autism"
                      className="mr-2 w-4 h-4"
                      checked={formData.conditions.autism}
                      onChange={handleChange}
                    />{" "}
                   Autism  
            </label>
              <label className="flex items-center">
                    <input
                      type="checkbox"
                      name="cachexia"
                      className="mr-2 w-4 h-4"
                      checked={formData.conditions.cachexia}
                      onChange={handleChange}
                    />{" "}
                    Cachexia  
            </label>
             <label className="flex items-center">
                    <input
                      type="checkbox"
                      name="chronicPain"
                      className="mr-2 w-4 h-4"
                      checked={formData.conditions.chronicPain}
                      onChange={handleChange}
                    />{" "}
                    Chronic pain
                  </label>
            <label className="flex items-center">
                    <input
                      type="checkbox"
                      name="cancer"
                      className="mr-2 w-4 h-4"
                      checked={formData.conditions.cancer}
                      onChange={handleChange}
                    />{" "}
                    Cancer / remission  
            </label>

          <label className="flex items-center">
                    <input
                      type="checkbox"
                      name="cte"
                      className="mr-2 w-4 h-4"
                      checked={formData.conditions.cte}
                      onChange={handleChange}
                    />{" "}
                   Chronic traumatic encephalopathy (CTE) 
            </label>
               <label className="flex items-center">
                    <input
                      type="checkbox"
                      name="crohn"
                      className="mr-2 w-4 h-4"
                      checked={formData.conditions.crohn}
                      onChange={handleChange}
                    />{" "}
                   Crohn's disease
            </label>
            <label className="flex items-center">
                    <input
                      type="checkbox"
                      name="dntsc"
                      className="mr-2 w-4 h-4"
                      checked={formData.conditions.dntsc}
                      onChange={handleChange}
                    />{" "}
                   Damage to the nervous tissues of the spinal cord 
            </label>
             <label className="flex items-center">
                    <input
                      type="checkbox"
                      name="dsmd"
                      className="mr-2 w-4 h-4"
                      checked={formData.conditions.dsmd}
                      onChange={handleChange}
                    />{" "}
                   Dyskinetic & spastic movement disorder
            </label>
             <label className="flex items-center">
                    <input
                      type="checkbox"
                      name="epilepsy"
                      className="mr-2 w-4 h-4"
                      checked={formData.conditions.epilepsy}
                      onChange={handleChange}
                    />{" "}
                  Epilepsy
            </label>
             <label className="flex items-center">
                    <input
                      type="checkbox"
                      name="fibromyalgia"
                      className="mr-2 w-4 h-4"
                      checked={formData.conditions.fibromyalgia}
                      onChange={handleChange}
                    />{" "}
                  Fibromyalgia
            </label>
             <label className="flex items-center">
                    <input
                      type="checkbox"
                      name="glaucoma"
                      className="mr-2 w-4 h-4"
                      checked={formData.conditions.glaucoma}
                      onChange={handleChange}
                    />{" "}
                  Glaucoma
            </label>

            <label className="flex items-center">
                    <input
                      type="checkbox"
                      name="hepatitis"
                      className="mr-2 w-4 h-4"
                      checked={formData.conditions.hepatitis}
                      onChange={handleChange}
                    />{" "}
                  Hepatitis C
            </label>
             <label className="flex items-center">
                    <input
                      type="checkbox"
                      name="hivaids"
                      className="mr-2 w-4 h-4"
                      checked={formData.conditions.hivaids}
                      onChange={handleChange}
                    />{" "}
                 HIV/AIDS
            </label>
             <label className="flex items-center">
                    <input
                      type="checkbox"
                      name="huntington"
                      className="mr-2 w-4 h-4"
                      checked={formData.conditions.huntington}
                      onChange={handleChange}
                    />{" "}
                Huntington's disease
            </label>
              <label className="flex items-center">
                    <input
                      type="checkbox"
                      name="ibd"
                      className="mr-2 w-4 h-4"
                      checked={formData.conditions.ibd}
                      onChange={handleChange}
                    />{" "}
                 Inflammatory bowel disease (IBD)
            </label>
            <label className="flex items-center">
                    <input
                      type="checkbox"
                      name="ms"
                      className="mr-2 w-4 h-4"
                      checked={formData.conditions.ms}
                      onChange={handleChange}
                    />{" "}
                Multiple sclerosis (MS)
            </label>
              <label className="flex items-center">
                    <input
                      type="checkbox"
                      name="nd"
                      className="mr-2 w-4 h-4"
                      checked={formData.conditions.nd}
                      onChange={handleChange}
                    />{" "}
                Neurodegenerative disease
            </label>
              <label className="flex items-center">
                    <input
                      type="checkbox"
                      name="neuropathies"
                      className="mr-2 w-4 h-4"
                      checked={formData.conditions.neuropathies}
                      onChange={handleChange}
                    />{" "}
                Neuropathies
            </label>
            <label className="flex items-center">
                    <input
                      type="checkbox"
                      name="opd"
                      className="mr-2 w-4 h-4"
                      checked={formData.conditions.opd}
                      onChange={handleChange}
                    />{" "}
                Opioid dependency
            </label>
            <label className="flex items-center">
                    <input
                      type="checkbox"
                      name="parkd"
                      className="mr-2 w-4 h-4"
                      checked={formData.conditions.parkd}
                      onChange={handleChange}
                    />{" "}
                Parkinson's disease
            </label>
            <label className="flex items-center">
                    <input
                      type="checkbox"
                      name="ptsd"
                      className="mr-2 w-4 h-4"
                      checked={formData.conditions.ptsd}
                      onChange={handleChange}
                    />{" "}
                   POST TRAUMATIC STRESS DISORDER (PTSD)
                  </label>
             <label className="flex items-center">
                    <input
                      type="checkbox"
                      name="seizures"
                      className="mr-2 w-4 h-4"
                      checked={formData.conditions.seizures}
                      onChange={handleChange}
                    />{" "}
                Seizures
            </label>
              <label className="flex items-center">
                    <input
                      type="checkbox"
                      name="sickleca"
                      className="mr-2 w-4 h-4"
                      checked={formData.conditions.sickleca}
                      onChange={handleChange}
                    />{" "}
               Sickle cell anemia
            </label>
                <label className="flex items-center">
                    <input
                      type="checkbox"
                      name="terminalness"
                      className="mr-2 w-4 h-4"
                      checked={formData.conditions.terminalness}
                      onChange={handleChange}
                    />{" "}
              Terminal illness
            </label>
             <label className="flex items-center">
                    <input
                      type="checkbox"
                      name="tourette"
                      className="mr-2 w-4 h-4"
                      checked={formData.conditions.tourette}
                      onChange={handleChange}
                    />{" "}
             Tourette syndrome
            </label>
             <label className="flex items-center">
                    <input
                      type="checkbox"
                      name="tbi"
                      className="mr-2 w-4 h-4"
                      checked={formData.conditions.tbi}
                      onChange={handleChange}
                    />{" "}
            Traumatic brain injury (TBI)
            </label>
              <label className="flex items-center">
                    <input
                      type="checkbox"
                      name="ulcerative"
                      className="mr-2 w-4 h-4"
                      checked={formData.conditions.ulcerative}
                      onChange={handleChange}
                    />{" "}
           Ulcerative colitis
            </label>
                </div>

                {/* PA ACCOUNT QUESTION */}
{appointmentDetails &&
 appointmentDetails.appointment &&
 appointmentDetails.appointment.length > 0 && (() => {
   const appointment = JSON.parse(appointmentDetails.appointment[0]);

   // Only show for Pennsylvania
   if (appointment.state?.toLowerCase() === "pennsylvania") {
     return (
       <div className="mt-6">
         <label className="block font-medium text-xl text-[#333333] mb-4">
           <p>
             Have you set up an account with the state of{" "}
             <strong>{toCamelCase(appointment.state)}</strong>?
           </p>
         </label>

         <div className="flex gap-6 border border-[#E0E0E0] rounded-md py-4 px-5">
           <label className="flex items-center">
             <input
               type="radio"
               name="paAccount"
               value="yes"
               className="mr-2"
               checked={formData.paAccount === "yes"}
               onChange={handleChange}
             />{" "}
             Yes
           </label>
           <label className="flex items-center">
             <input
               type="radio"
               name="paAccount"
               value="no"
               className="mr-2"
               checked={formData.paAccount === "no"}
               onChange={handleChange}
             />{" "}
             No
           </label>
         </div>

         {formData.paAccount === "no" && (
           <p className="mt-3 text-red-600">
             You must register your state from here:{" "}
             <a
               href="https://padohmmp.custhelp.com/"
               target="_blank"
               rel="noopener noreferrer"
               className="text-blue-600 underline"
             >
               https://padohmmp.custhelp.com/
             </a>
           </p>
         )}
       </div>
     );
   }

   return null;
 })()}



                {/* Questions */}
                {formData?.questions?.map(({ label, key }: any) => (
                  <div className="mt-6" key={key}>
                    <label className="block font-medium text-xl text-[#333333] mb-4">
                      {label}
                    </label>
                    <div className="flex gap-4 border border-[#E0E0E0] rounded-md py-4 px-5">
                      <label className="flex items-center">
                        <input
                          type="radio"
                          name={key}
                          value="yes"
                          className="mr-2"
                          checked={
                            formData?.questions.find((q: any) => q.key === key)
                              .answer === "yes"
                          }
                          onChange={handleChange}
                        />{" "}
                        Yes
                      </label>
                      <label className="flex items-center">
                        <input
                          type="radio"
                          name={key}
                          value="no"
                          className="mr-2"
                          checked={
                            formData?.questions.find((q: any) => q.key === key)
                              .answer === "no"
                          }
                          onChange={handleChange}
                        />{" "}
                        No
                      </label>
                    </div>
                  </div>
                ))}
{appointmentDetails &&
 appointmentDetails.appointment &&
 appointmentDetails.appointment.length > 0 && (() => {
   const appointment = JSON.parse(appointmentDetails.appointment[0]);
   const myState = "west virginia";

   if (appointment.state === myState) {
     const existingSSN = appointmentDetails.userDetails?.SSN;

     return (
       <>
         <label
           htmlFor="ssn"
           className="block font-medium text-xl text-[#333333] mb-4 mt-2"
         >
           Social Security Number :
         </label>
         <div className="flex gap-4 border border-[#E0E0E0] rounded-md py-2 px-3 focus-within:ring-2 focus-within:ring-[#034A3D]">
           <input
             id="ssn"
             name="ssn"
             type="text"
             placeholder="123-45-6789"
             className="flex-1 outline-none text-sm text-gray-700 mr-5"
             maxLength={11}
             value={formData.ssn || existingSSN || ""}
             onChange={(e) =>
               setFormData({ ...formData, ssn: e.target.value })
             }
             disabled={!!existingSSN} // disable if already exists
           />
         </div>
       </>
     );
   }

   return null;
 })()}

<div className="flex flex-col gap-2 mb-4 py-4  mt-4">
  <label htmlFor="medical_condition" className="block font-medium text-xl text-[#333333]">
    Please explain your condition(s) in detail below, and your medications.
  </label>
  <div className="border border-[#E0E0E0] rounded-md py-2 px-3 focus-within:ring-2 focus-within:ring-[#034A3D]">
    <textarea
      name="medical_condition"
      id="medical_condition"
     value={formData.medicaldescription || ""}
       onChange={(e) =>
               setFormData({ ...formData, medicaldescription: e.target.value })
             }
      className="w-full border-0 outline-none focus:outline-none focus:ring-0 resize-y"
      rows={2} // optional, controls height
    />
  </div>
</div>

                

                {/* File Upload */}
                <div className="mt-6 border-2 border-dashed border-[#E0E0E0] rounded-md bg-[#F4F4F4] p-6 flex flex-col items-center justify-center">
                  <label
                    htmlFor="file-upload"
                    className="cursor-pointer flex flex-col items-center"
                  >
                    {previewImg && (
                      <img
                        src={previewImg}
                        alt="file"
                        className="w-[400px] h-[200px]"
                      />
                    )}
                    <p className="text-gray-600 mt-2 text-center">
                      Upload Your Driving License <br />
                      <span className="text-sm text-red-600 font-medium">
                        (Image size must be less than 500KB)
                      </span>
                    </p>
                  </label>
                  <input
                    id="file-upload"
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={handleChangeImage}
                  />
                </div>

                {/* Submit Button */}
                <div className="mt-6 flex justify-end gap-5">
                  <button
                    id="intakeForm"
                    type="submit"
                    className="px-8 py-2 bg-[#034A3D] text-white rounded uppercase"
                  >
                    {loading ? (
                      <div className="flex items-center justify-center">
                        <svg
                          className="animate-spin h-5 w-5 mr-2 text-white"
                          viewBox="0 0 24 24"
                        >
                          <circle
                            className="opacity-25"
                            cx="12"
                            cy="12"
                            r="10"
                            stroke="currentColor"
                            strokeWidth="4"
                          ></circle>
                          <path
                            className="opacity-75"
                            fill="currentColor"
                            d="M4 12a8 8 0 018-8v8z"
                          ></path>
                        </svg>
                        Loading...
                      </div>
                    ) : (
                      "Submit"
                    )}
                  </button>
                </div>
              </form>
            </main>
          </div>
        </>
      ) : (
        <>
          <Header toggleSidebar={toggleSidebar} />
          {/* MOBILE VERSION (you can duplicate PA account question block here too if needed) */}
          <h1 className="text-4xl text-[#034A3D] py-6 border-b border-b-[#D9D9D9] border-solid ms-7">
              Medical Information
            </h1>

            <main className="p-2 md:p-5">
              <form
                className="bg-gray-50 p-5 md:pb-20 rounded-lg shadow-lg"
                id="intakeForm"
                onSubmit={handleSubmit}
              >
                {/* Medical Conditions */}

               
               

                <label className="block font-medium text-xl text-[#333333] mb-4">
                  Do you suffer from any of the following conditions?
                </label>
                <div className="border border-[#E0E0E0] rounded-md py-8 px-5 space-y-2">
                  <label className="flex items-center">
                    <input
                      type="checkbox"
                      name="anxiety"
                      className="mr-2 w-4 h-4"
                      checked={formData.conditions.anxiety}
                      onChange={handleChange}
                    />{" "}
                    Anxiety
                  </label>
                  <label className="flex items-center">
                    <input
                      type="checkbox"
                      name="als"
                      className="mr-2 w-4 h-4"
                      checked={formData.conditions.als}
                      onChange={handleChange}
                    />{" "}
                    Amyotrophic lateral sclerosis
                  </label>
                  <label className="flex items-center">
                    <input
                      type="checkbox"
                      name="autism"
                      className="mr-2 w-4 h-4"
                      checked={formData.conditions.autism}
                      onChange={handleChange}
                    />{" "}
                   Autism  
            </label>
              <label className="flex items-center">
                    <input
                      type="checkbox"
                      name="cachexia"
                      className="mr-2 w-4 h-4"
                      checked={formData.conditions.cachexia}
                      onChange={handleChange}
                    />{" "}
                    Cachexia  
            </label>
             <label className="flex items-center">
                    <input
                      type="checkbox"
                      name="chronicPain"
                      className="mr-2 w-4 h-4"
                      checked={formData.conditions.chronicPain}
                      onChange={handleChange}
                    />{" "}
                    Chronic pain
                  </label>
            <label className="flex items-center">
                    <input
                      type="checkbox"
                      name="cancer"
                      className="mr-2 w-4 h-4"
                      checked={formData.conditions.cancer}
                      onChange={handleChange}
                    />{" "}
                    Cancer / remission  
            </label>

          <label className="flex items-center">
                    <input
                      type="checkbox"
                      name="cte"
                      className="mr-2 w-4 h-4"
                      checked={formData.conditions.cte}
                      onChange={handleChange}
                    />{" "}
                   Chronic traumatic encephalopathy (CTE) 
            </label>
               <label className="flex items-center">
                    <input
                      type="checkbox"
                      name="crohn"
                      className="mr-2 w-4 h-4"
                      checked={formData.conditions.crohn}
                      onChange={handleChange}
                    />{" "}
                   Crohn's disease
            </label>
            <label className="flex items-center">
                    <input
                      type="checkbox"
                      name="dntsc"
                      className="mr-2 w-4 h-4"
                      checked={formData.conditions.dntsc}
                      onChange={handleChange}
                    />{" "}
                   Damage to the nervous tissues of the spinal cord 
            </label>
             <label className="flex items-center">
                    <input
                      type="checkbox"
                      name="dsmd"
                      className="mr-2 w-4 h-4"
                      checked={formData.conditions.dsmd}
                      onChange={handleChange}
                    />{" "}
                   Dyskinetic & spastic movement disorder
            </label>
             <label className="flex items-center">
                    <input
                      type="checkbox"
                      name="epilepsy"
                      className="mr-2 w-4 h-4"
                      checked={formData.conditions.epilepsy}
                      onChange={handleChange}
                    />{" "}
                  Epilepsy
            </label>
             <label className="flex items-center">
                    <input
                      type="checkbox"
                      name="fibromyalgia"
                      className="mr-2 w-4 h-4"
                      checked={formData.conditions.fibromyalgia}
                      onChange={handleChange}
                    />{" "}
                  Fibromyalgia
            </label>
             <label className="flex items-center">
                    <input
                      type="checkbox"
                      name="glaucoma"
                      className="mr-2 w-4 h-4"
                      checked={formData.conditions.glaucoma}
                      onChange={handleChange}
                    />{" "}
                  Glaucoma
            </label>

            <label className="flex items-center">
                    <input
                      type="checkbox"
                      name="hepatitis"
                      className="mr-2 w-4 h-4"
                      checked={formData.conditions.hepatitis}
                      onChange={handleChange}
                    />{" "}
                  Hepatitis C
            </label>
             <label className="flex items-center">
                    <input
                      type="checkbox"
                      name="hivaids"
                      className="mr-2 w-4 h-4"
                      checked={formData.conditions.hivaids}
                      onChange={handleChange}
                    />{" "}
                 HIV/AIDS
            </label>
             <label className="flex items-center">
                    <input
                      type="checkbox"
                      name="huntington"
                      className="mr-2 w-4 h-4"
                      checked={formData.conditions.huntington}
                      onChange={handleChange}
                    />{" "}
                Huntington's disease
            </label>
              <label className="flex items-center">
                    <input
                      type="checkbox"
                      name="ibd"
                      className="mr-2 w-4 h-4"
                      checked={formData.conditions.ibd}
                      onChange={handleChange}
                    />{" "}
                 Inflammatory bowel disease (IBD)
            </label>
            <label className="flex items-center">
                    <input
                      type="checkbox"
                      name="ms"
                      className="mr-2 w-4 h-4"
                      checked={formData.conditions.ms}
                      onChange={handleChange}
                    />{" "}
                Multiple sclerosis (MS)
            </label>
              <label className="flex items-center">
                    <input
                      type="checkbox"
                      name="nd"
                      className="mr-2 w-4 h-4"
                      checked={formData.conditions.nd}
                      onChange={handleChange}
                    />{" "}
                Neurodegenerative disease
            </label>
              <label className="flex items-center">
                    <input
                      type="checkbox"
                      name="neuropathies"
                      className="mr-2 w-4 h-4"
                      checked={formData.conditions.neuropathies}
                      onChange={handleChange}
                    />{" "}
                Neuropathies
            </label>
            <label className="flex items-center">
                    <input
                      type="checkbox"
                      name="opd"
                      className="mr-2 w-4 h-4"
                      checked={formData.conditions.opd}
                      onChange={handleChange}
                    />{" "}
                Opioid dependency
            </label>
            <label className="flex items-center">
                    <input
                      type="checkbox"
                      name="parkd"
                      className="mr-2 w-4 h-4"
                      checked={formData.conditions.parkd}
                      onChange={handleChange}
                    />{" "}
                Parkinson's disease
            </label>
            <label className="flex items-center">
                    <input
                      type="checkbox"
                      name="ptsd"
                      className="mr-2 w-4 h-4"
                      checked={formData.conditions.ptsd}
                      onChange={handleChange}
                    />{" "}
                   POST TRAUMATIC STRESS DISORDER (PTSD)
                  </label>
             <label className="flex items-center">
                    <input
                      type="checkbox"
                      name="seizures"
                      className="mr-2 w-4 h-4"
                      checked={formData.conditions.seizures}
                      onChange={handleChange}
                    />{" "}
                Seizures
            </label>
              <label className="flex items-center">
                    <input
                      type="checkbox"
                      name="sickleca"
                      className="mr-2 w-4 h-4"
                      checked={formData.conditions.sickleca}
                      onChange={handleChange}
                    />{" "}
               Sickle cell anemia
            </label>
                <label className="flex items-center">
                    <input
                      type="checkbox"
                      name="terminalness"
                      className="mr-2 w-4 h-4"
                      checked={formData.conditions.terminalness}
                      onChange={handleChange}
                    />{" "}
              Terminal illness
            </label>
             <label className="flex items-center">
                    <input
                      type="checkbox"
                      name="tourette"
                      className="mr-2 w-4 h-4"
                      checked={formData.conditions.tourette}
                      onChange={handleChange}
                    />{" "}
             Tourette syndrome
            </label>
             <label className="flex items-center">
                    <input
                      type="checkbox"
                      name="tbi"
                      className="mr-2 w-4 h-4"
                      checked={formData.conditions.tbi}
                      onChange={handleChange}
                    />{" "}
            Traumatic brain injury (TBI)
            </label>
              <label className="flex items-center">
                    <input
                      type="checkbox"
                      name="ulcerative"
                      className="mr-2 w-4 h-4"
                      checked={formData.conditions.ulcerative}
                      onChange={handleChange}
                    />{" "}
           Ulcerative colitis
            </label>
                </div>

                {/* PA ACCOUNT QUESTION */}
{appointmentDetails &&
 appointmentDetails.appointment &&
 appointmentDetails.appointment.length > 0 && (() => {
   const appointment = JSON.parse(appointmentDetails.appointment[0]);

   // Only show for Pennsylvania
   if (appointment.state?.toLowerCase() === "pennsylvania") {
     return (
       <div className="mt-6">
         <label className="block font-medium text-xl text-[#333333] mb-4">
           <p>
             Have you set up an account with the state of{" "}
             <strong>{toCamelCase(appointment.state)}</strong>?
           </p>
         </label>

         <div className="flex gap-6 border border-[#E0E0E0] rounded-md py-4 px-5">
           <label className="flex items-center">
             <input
               type="radio"
               name="paAccount"
               value="yes"
               className="mr-2"
               checked={formData.paAccount === "yes"}
               onChange={handleChange}
             />{" "}
             Yes
           </label>
           <label className="flex items-center">
             <input
               type="radio"
               name="paAccount"
               value="no"
               className="mr-2"
               checked={formData.paAccount === "no"}
               onChange={handleChange}
             />{" "}
             No
           </label>
         </div>

         {formData.paAccount === "no" && (
           <p className="mt-3 text-red-600">
             You must register your state from here:{" "}
             <a
               href="https://padohmmp.custhelp.com/"
               target="_blank"
               rel="noopener noreferrer"
               className="text-blue-600 underline"
             >
               https://padohmmp.custhelp.com/
             </a>
           </p>
         )}
       </div>
     );
   }

   return null;
 })()}



                {/* Questions */}
                {formData?.questions?.map(({ label, key }: any) => (
                  <div className="mt-6" key={key}>
                    <label className="block font-medium text-xl text-[#333333] mb-4">
                      {label}
                    </label>
                    <div className="flex gap-4 border border-[#E0E0E0] rounded-md py-4 px-5">
                      <label className="flex items-center">
                        <input
                          type="radio"
                          name={key}
                          value="yes"
                          className="mr-2"
                          checked={
                            formData?.questions.find((q: any) => q.key === key)
                              .answer === "yes"
                          }
                          onChange={handleChange}
                        />{" "}
                        Yes
                      </label>
                      <label className="flex items-center">
                        <input
                          type="radio"
                          name={key}
                          value="no"
                          className="mr-2"
                          checked={
                            formData?.questions.find((q: any) => q.key === key)
                              .answer === "no"
                          }
                          onChange={handleChange}
                        />{" "}
                        No
                      </label>
                    </div>
                  </div>
                ))}
{appointmentDetails &&
 appointmentDetails.appointment &&
 appointmentDetails.appointment.length > 0 && (() => {
   const appointment = JSON.parse(appointmentDetails.appointment[0]);
   const myState = "west virginia";

   if (appointment.state === myState) {
     return (
       <>
         <label
           htmlFor="ssn"
           className="block font-medium text-xl text-[#333333] mb-4 mt-2"
         >
           Social Security Number :
         </label>
         <div className="flex gap-4 border border-[#E0E0E0] rounded-md py-2 px-3 focus-within:ring-2 focus-within:ring-[#034A3D]">
           <input
             id="ssn"
             name="ssn"
             type="text"
             placeholder="123-45-6789"
             className="flex-1 outline-none text-sm text-gray-700 mr-5"
             maxLength={11}
             value={formData.ssn || ""}
             onChange={(e) =>
               setFormData({ ...formData, ssn: e.target.value })
             }
           />
         </div>
       </>
     );
   }

   return null; 
 })()}
<div className="flex flex-col gap-2 mb-4 py-4  mt-4">
  <label htmlFor="medical_condition" className="block font-medium text-xl text-[#333333]">
    Please explain your condition(s) in detail below, and your medications.
  </label>
  <div className="border border-[#E0E0E0] rounded-md py-2 px-3 focus-within:ring-2 focus-within:ring-[#034A3D]">
    <textarea
      name="medical_condition"
      id="medical_condition"
     value={formData.medicaldescription || ""}
       onChange={(e) =>
               setFormData({ ...formData, medicaldescription: e.target.value })
             }
      className="w-full border-0 outline-none focus:outline-none focus:ring-0 resize-y"
      rows={2} // optional, controls height
    />
  </div>
</div>

                

                {/* File Upload */}
                <div className="mt-6 border-2 border-dashed border-[#E0E0E0] rounded-md bg-[#F4F4F4] p-6 flex flex-col items-center justify-center">
                  <label
                    htmlFor="file-upload"
                    className="cursor-pointer flex flex-col items-center"
                  >
                    {previewImg && (
                      <img
                        src={previewImg}
                        alt="file"
                        className="w-[400px] h-[200px]"
                      />
                    )}
                    <p className="text-gray-600 mt-2 text-center">
                      Upload Your Driving License <br />
                      <span className="text-sm text-red-600 font-medium">
                        (Image size must be less than 5 MB)
                      </span>
                    </p>
                  </label>
                  <input
                    id="file-upload"
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={handleChangeImage}
                  />
                </div>

                {/* Submit Button */}
                <div className="mt-6 flex justify-end gap-5">
                  <button
                    id="intakeForm"
                    type="submit"
                    className="px-8 py-2 bg-[#034A3D] text-white rounded uppercase"
                  >
                    {loading ? (
                      <div className="flex items-center justify-center">
                        <svg
                          className="animate-spin h-5 w-5 mr-2 text-white"
                          viewBox="0 0 24 24"
                        >
                          <circle
                            className="opacity-25"
                            cx="12"
                            cy="12"
                            r="10"
                            stroke="currentColor"
                            strokeWidth="4"
                          ></circle>
                          <path
                            className="opacity-75"
                            fill="currentColor"
                            d="M4 12a8 8 0 018-8v8z"
                          ></path>
                        </svg>
                        Loading...
                      </div>
                    ) : (
                      "Submit"
                    )}
                  </button>
                </div>
              </form>
            </main>
        </>
      )}
    </div>
  );
}
