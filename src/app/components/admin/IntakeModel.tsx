"use client";

import React, { useEffect, useState } from "react";
import { toast } from "react-toastify";
import { uploadIntack, SendNotification, GetAppointmentDetails } from "@/src/app/service/config.service";
import { useRouter } from "next/navigation";

interface Question {
  label: string;
  key: string;
  answer: "yes" | "no" | null;
}

interface FormData {
  conditions: {
    anxiety: boolean;
    chronicPain: boolean;
    ptsd: boolean;
    als: boolean;
  };
  questions: Question[];
  file: File | null;
  paAccount: "yes" | "no" | null;
  ssn:any,
}

export default function MedicalIntakeModal({
  isOpen,
  onClose,
  appointmentId
}: {
  isOpen: boolean;
  onClose: () => void;
  appointmentId: string;
}) {
  const router = useRouter();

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
    ssn:'',
    paAccount: null,
     medicaldescription:null,
  });

  const [previewImg, setPreviewImg] = useState<string>("");
  const [image, setImage] = useState<File | null>(null);
  const [loading, setLoading] = useState<boolean>(false);
  const [appointmentDetails, setAppointmentDetails] = useState<any>(null);

  const toCamelCase = (str: string) => {
    if (!str) return "";
    return str
      .toLowerCase()
      .split(" ")
      .map(word => word.charAt(0).toUpperCase() + word.slice(1))
      .join(" ");
  };

  // Reset form when modal closes
   // Close on Escape key
  useEffect(() => {
    const handleEsc = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
        router.push("/");
      }
    };

    if (isOpen) {
      document.addEventListener("keydown", handleEsc);
    }
    return () => {
      document.removeEventListener("keydown", handleEsc);
    };
  }, [isOpen, onClose, router]);


  // Fetch appointment details
  useEffect(() => {
    const fetchAppointmentDetails = async () => {
      if (!appointmentId) {
        toast.error("No appointmentId found.");
        return;
      }
      try {
        const response = await GetAppointmentDetails(appointmentId);
        if (response.success) {
          setAppointmentDetails(response.message);
          localStorage.setItem("bookingDetails", JSON.stringify(response.message));
        } else {
          toast.error(response.message);
        }
      } catch (err) {
        console.error(err);
        toast.error("Failed to fetch appointment details.");
      }
    };

    fetchAppointmentDetails();
  }, [appointmentId]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value, type, checked } = e.target;

    if (type === "checkbox") {
      setFormData((prev:any) => ({
        ...prev,
        conditions: { ...prev.conditions, [name]: checked }
      }));
    } else if (type === "radio") {
      if (name === "paAccount") {
        setFormData((prev:any) => ({ ...prev, paAccount: value as "yes" | "no" }));
      } else {
        setFormData((prev:any) => ({
          ...prev,
          questions: prev.questions.map((q:any) =>
            q.key === name ? { ...q, answer: value as "yes" | "no" } : q
          )
        }));
      }
    }
  };

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      toast.error("Only image files are allowed");
      return;
    }

    if (file.size > 512000) {
      toast.error("Image must be less than 500KB");
      return;
    }

    setImage(file);
    setPreviewImg(URL.createObjectURL(file));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    const unanswered = formData.questions.filter((q:any) => q.answer === null);
    if (unanswered.length > 0) {
      toast.error(`Please answer: "${unanswered[0].label}"`);
      setLoading(false);
      return;
    }

    const body = new FormData();
    body.append("id", appointmentId);
     body.append("ssn", formData.ssn);
    body.append("file", image ?? '');
    body.append("intake_form", JSON.stringify(formData));

    try {
      const res = await uploadIntack(body);
      if (!res.success) {
        toast.error(res.message);
        return;
      }

      // const notifications = [
      //   {
      //     user_id: res.data.user_id,
      //     heading: "Appointment Scheduled",
      //     route: res.data.appointment_id,
      //     message: "Your Appointment has been Scheduled."
      //   },
      //   {
      //     user_id: res.data.doctor_id,
      //     heading: "Appointment Assigned",
      //     route: res.data.appointment_id,
      //     message: "An Appointment has been Assigned to You."
      //   },
      //   {
      //     user_id: "67d2746e77991c523ae8167f",
      //     heading: "Appointment Scheduled",
      //     route: res.data.appointment_id,
      //     message: "An Appointment has been Scheduled."
      //   }
      // ];

     // const notify = await SendNotification({ data: notifications });
      // if (notify.success) {
        toast.success("Medical Intake Form submitted!");
        onClose();
        router.push("/");
      // }
    } catch (err) {
      console.error(err);
      toast.error("Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  if (!isOpen) return null;

  const appointmentState = appointmentDetails?.appointment?.length
    ? toCamelCase(JSON.parse(appointmentDetails.appointment[0]).state)
    : null;

  return (
    <>
      <h1 className="text-4xl text-[#034A3D] pl-10 py-6 border-b border-[#D9D9D9] text-center">
        Intake Form
      </h1>
      <main className="flex-1 p-10">
        <div
  className="fixed inset-0 z-50 bg-black bg-opacity-60 flex items-center justify-center px-4"
  onClick={(e) => {
    if (e.target == e.currentTarget) {
      onClose();
      router.push("/");
    }
  }}
>
  <div className="bg-white rounded-lg shadow-lg w-full max-w-3xl overflow-y-auto max-h-[90vh] relative">
  {/* Close Button */}
            {/* <div className="flex justify-end p-2">
              <button
                className="text-gray-500 hover:text-red-500 text-4xl"
                onClick={() => { onClose(); router.push("/"); }}
              >
                &times;
              </button>
            </div> */}

            {/* Header */}
            <div className="flex justify-center items-center border-b pb-3 mt-4 mb-5">
              <h2 className="text-2xl font-semibold text-[#034A3D]">Medical Intake Form</h2>
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit} className="bg-gray-50 p-5 md:pb-20 rounded-lg shadow-lg space-y-6 ms-7">

              {/* Conditions */}
              <div>
                <label className="block font-medium text-xl mb-2">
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
              </div>

              {/* PA Account Question */}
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
              {formData.questions.map(({ label, key }:any) => (
                <div key={key} className="space-y-2">
                  <p className="font-medium">{label}</p>
                  <div className="flex gap-6 text-sm">
                    <label className="flex items-center gap-2">
                      <input
                        type="radio"
                        name={key}
                        value="yes"
                        checked={formData.questions.find((q:any) => q.key === key)?.answer === "yes"}
                        onChange={handleChange}
                      />
                      Yes
                    </label>
                    <label className="flex items-center gap-2">
                      <input
                        type="radio"
                        name={key}
                        value="no"
                        checked={formData.questions.find((q:any) => q.key === key)?.answer === "no"}
                        onChange={handleChange}
                      />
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
           className="block font-medium  mb-4"
         >
           Social Security Number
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
              disabled={!!existingSSN}
           />
         </div>
       </>
     );
   }

   return null; 
 })()}



<div className="flex flex-col gap-2 mb-4 py-4  mt-4">
  <label htmlFor="medical_condition" className="block font-medium">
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
              <div>
                <label className="block font-medium mb-2">Upload Your Driving License</label>
                <div className="border-2 border-dashed border-gray-300 p-4 rounded-md bg-gray-50 flex flex-col items-center">
                  {previewImg && <img src={previewImg} alt="Preview" className="w-72 h-40 object-cover rounded-md mb-2" />}
                  <label htmlFor="file-upload" className="cursor-pointer text-sm text-gray-600 hover:underline">
                    Choose Image (Max 500KB)
                  </label>
                  <input
                    id="file-upload"
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={handleImageChange}
                  />
                </div>
              </div>

              {/* Submit */}
              <div className="flex justify-end">
                <button
                  type="submit"
                  disabled={loading}
                  className="bg-[#034A3D] text-white px-6 py-2 rounded hover:bg-[#026b53] transition duration-200"
                >
                  {loading ? "Submitting..." : "Submit"}
                </button>
              </div>
            </form>
          </div>
        </div>
      </main>
    </>
  );
}
