"use client";
import { useParams } from 'next/navigation';
import { useEffect, useState } from "react";
import { toast } from 'react-toastify';
import { appointmentData, uploadDocument } from "../../../service/config.service";
import { formatToUS } from '@/src/utils/dateHelpers';
import Link from 'next/link';
import IntakeForm from '@/src/app/admin/intake-form/[id]/IntakeForm';
import  AddtionalDocument from '@/src/app/admin/addtional-document/[id]/addtionalDocument';
import ModalWrapper from "@/src/app/components/admin/ModalWrapper";
import { format } from 'date-fns';
import { useAppSelector, useAppDispatch } from '@/src/hooks/hooks';
import { fetchAlluserAppoint } from '@/src/store/userAppointmentSlice';
import { capitalizeFirstLetter } from '@/src/utils/capitalize';
export default function AppointmentDetail() {
  const params: any = useParams();
  const [userDetails, setUserDetails] = useState<any>(null);
  const [appointmentDetails, setAppointmentDetails] = useState<any>(null);
  const [formattedDate, setFormattedDate] = useState<any>(null);
  const [ImageUrl, setImageUrl] = useState<any>(null);
  const [status, setStatus] = useState<any>(null);
  const [showAddDocumentModal, setShowAddDocumentModal] = useState(false);
  const [appontmentId, setAppointmentId] = useState<any>(null);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [selectedId2, setSelectedId2] = useState<string | null>(null); 
 const [adjustedAmount, setAdjustedAmount] = useState<any | null>(null);
  const [image, setImage] = useState<any>(null);
  const [previewImg, setPreviewImg] = useState("");
  const [allData, setallData] = useState<any>(null);
  const [formData, setFormData] = useState<any>({
    appointment_id: "",
    user_id: "",
    user_name: "",
  });
  const dispatch = useAppDispatch();
  function parseDateOnly(isoString: string): Date {
    const [year, month, day] = isoString.split("T")[0].split("-").map(Number);
    return new Date(year, month - 1, day); // month is 0-based
  }
  useEffect(() => {
    if (!params?.id) return;
    const fetchApi = async () => {
      try {
        const response = await appointmentData(params.id); // <-- Access id directly
        console.log("reponse", response);
        setUserDetails(response.data.appointment.user_id);
        console.log("response data", response.data);
        setStatus(response?.data?.appointment.status);
        setImageUrl(response?.data.imageUrl);
        setallData(response.data);
        console.log(allData);
        setAdjustedAmount(response?.data?.appointment?.adjusted_amount || 0);
        setAppointmentDetails(JSON.parse(response.data.appointment.appointment));
        const userdate = JSON.parse(response.data.appointment.appointment);
        const rawDate = new Date(userdate.date);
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
    setAppointmentId(params?.id);
  }, [params?.id]);


  const handleChangeImage = (e: any) => {
    const file = e.target.files[0];
    const maxSize = 512000; // 500 KB in bytes

    if (file.size > maxSize) {
      toast.error("Image size must be less than 500KB.");
      return;
    }

    const previewUrl = URL.createObjectURL(file);
    setImage(e.target.files);
    setPreviewImg(previewUrl);
  };

  const handleDocumentsumbit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!image || image.length === 0) {
      toast.error("Please select a document to upload.");
      return;
    }

    const body = new FormData();
    body.append('id', formData.appointment_id); // or `a` if that’s your ID
    body.append('file', image[0]);

    try {
      const result = await uploadDocument(body);

      if (result.success) {
        toast.success("Document uploaded successfully!");
        window.location.reload();
        dispatch(fetchAlluserAppoint(userDetails?._id)); // Refresh appointments
        setShowAddDocumentModal(false); // close modal
        // Optionally: refresh appointment data or UI
      } else {
        toast.error("Upload failed: " + result.message);
      }
    } catch (error) {
      console.error("Upload error:", error);
      alert("Something went wrong while uploading.");
    }
  };

  return (
    <>


      {/* <div className="flex justify-between items-center py-6 border-b border-b-[#D9D9D9] border-solid px-7">
        <div className="flex justify-start flex-col">
          <h1 className="text-2xl text-[#034A3D] block">Appointment Details</h1>
          <p className="text-sm pt-2">
            <span className="text-[#034A3D] cursor-pointer hover:underline"><Link href="/" className='hover:underline text-[#034A3D]'>Dashboard</Link></span> &gt; Appointment
          </p>
        </div>
        <div className="flex justify-end">
          <button onClick={() => setSelectedId(appontmentId)}
            type="button"
            className="flex text-sm items-center px-4 py-2 border-3 rounded bg-[#034A3D] text-white transition duration-200"
          >
            View intake form
          </button>
       
<button
  onClick={() => allData?.appointment.addtional_document && setSelectedId2(appontmentId)}
  type="button"
  disabled={!allData?.appointment.addtional_document}
  className={`flex ms-3 text-sm items-center px-4 py-2 border-3 rounded transition duration-200
    ${allData?.appointment.addtional_document 
      ? 'bg-[#034A3D] text-white cursor-pointer'
      : 'bg-gray-300 text-gray-600 cursor-not-allowed opacity-60'}`}
>
  Additional Document
</button>
        </div>
      </div> */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center py-6 border-b border-b-[#D9D9D9] border-solid px-4 sm:px-7 gap-4 sm:gap-0">
  {/* Left: Title + breadcrumb */}
  <div className="flex flex-col justify-start">
    <h1 className="text-xl sm:text-2xl text-[#034A3D]">Appointment Details</h1>
    <p className="text-xs sm:text-sm pt-1 sm:pt-2">
      <Link href="/" className="text-[#034A3D] hover:underline cursor-pointer">Dashboard</Link> &gt; Appointment
    </p>
  </div>

  {/* Right: Buttons */}
  <div className="flex justify-start sm:justify-end space-x-3 w-full sm:w-auto">
    <button
      onClick={() => setSelectedId(appontmentId)}
      type="button"
      className="flex text-xs sm:text-sm items-center px-3 sm:px-4 py-1.5 sm:py-2 rounded bg-[#034A3D] text-white transition duration-200"
    >
      View intake form
    </button>

    <button
      onClick={() => allData?.appointment.addtional_document && setSelectedId2(appontmentId)}
      type="button"
      disabled={!allData?.appointment.addtional_document}
      className={`flex text-xs sm:text-sm items-center px-3 sm:px-4 py-1.5 sm:py-2 rounded transition duration-200
        ${allData?.appointment.addtional_document 
          ? 'bg-[#034A3D] text-white cursor-pointer'
          : 'bg-gray-300 text-gray-600 cursor-not-allowed opacity-60'}`}
    >
      Additional Document
    </button>
  </div>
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




        <div className="flex flex-col md:flex-row mt-3">
          {(userDetails || formattedDate || ImageUrl || appointmentDetails) && (
            <>
              <div className="w-full  border p-4">
                <div className='flex justify-between'>
                <h3 className="font-bold mb-2">Patient Information</h3>
                <Link
                                      className="bg-[#034A3D] text-white  px-2 py-2 rounded transition duration-200 ml-10 "
                                      href={`/profile`}
                                    >
                                      Edit Profile
                                    </Link>
</div>
                {/* Row 1 */}
                <div className="flex gap-4">
                  <div className="w-1/3 mb-4">
                    <label className="text-gray-600 block mb-1">First Name</label>
                    <input
                      type="text"
                      value={capitalizeFirstLetter(userDetails?.first_name) || capitalizeFirstLetter(userDetails?.name)}
                      className="w-full py-2 rounded-md focus:outline-none focus:ring-0 border-none"
                      readOnly
                    />
                  </div>
                  <div className="w-1/3 mb-4">
                    <label className="text-gray-600 block mb-1">Last Name</label>
                    <input
                      type="text"
                      value={capitalizeFirstLetter(userDetails?.last_name) || ''}
                      className="w-full py-2 rounded-md focus:outline-none focus:ring-0 border-none"
                      readOnly
                    />
                  </div>
                  <div className="w-1/2 mb-4">
                    <label className="text-gray-600 block mb-1">Email Address</label>
                    <input
                      type="text"
                      value={userDetails?.email}
                      className="w-full py-2 rounded-md focus:outline-none focus:ring-0 border-none"
                      readOnly
                    />
                  </div>
                </div>

                {/* Row 2 */}
                <div className="flex gap-4">
                  <div className="w-1/3 mb-4">
                    <label className="text-gray-600 block mb-1">Date of Birth</label>
                    <input
                      type="text"
                      value={
                        userDetails?.DOB
                          ? format(parseDateOnly(userDetails.DOB), "MM-dd-yyyy")
                          : ""
                      }
                      className="w-full py-2 rounded-md focus:outline-none focus:ring-0 border-none"
                      readOnly
                    />
                  </div>
                  <div className="w-1/3 mb-4">
                    <label className="text-gray-600 block mb-1">Phone Number</label>
                    <input
                      type="text"
                      value={userDetails?.phone}
                      className="w-full py-2 rounded-md focus:outline-none focus:ring-0 border-none"
                      readOnly
                    />
                  </div>
                </div>

                {/* Row 3 */}
                <div className="flex gap-4">
                  
                </div>
                <hr className="border-t border-gray-500 mt-5" />
                 <div className="mt-5">
            {(appointmentDetails || status || allData || userDetails) && (
              <>
                <div className='flex justify-between items-center mb-3'>
                  <h3 className="font-bold mb-2">Appointment Details</h3>
                  {allData.appointment.additional_document_status == "requested" && (
                    <div className='flex justify-end relative'>
                      <button
                        onClick={() => {
                          setFormData({
                            appointment_id: appontmentId,
                            user_id: userDetails?._id,
                            user_name: userDetails?.first_name,
                          });
                          setShowAddDocumentModal(true);
                        }}
                        className="bg-[#034A3D] text-white  px-2 py-2 rounded transition duration-200 ml-10"
                      >
                        Add Document
                      </button>
                    </div>
                  )}

                </div>
                {/* Row 1: Service & Appointment Date */}
                <div className="flex flex-col md:flex-row gap-4">
                  <div className="w-full md:w-1/2 mb-4">
                    <label className="text-gray-600 block mb-1">Appointment Type</label>
                    <textarea
                      defaultValue={appointmentDetails?.cardName}

                      className="w-full py-2 rounded-md focus:outline-none resize-none"
                      rows={2}
                      readOnly
                    />
                  </div>
                  <div className="w-full md:w-1/2 mb-4">
                    <label className="text-gray-600 block mb-1">Adjusted Amount</label>
                    <input
                      type="text"
                      value={allData?.appointment?.adjustedAmount ?? '0'}

                      className="w-full py-2 rounded-md focus:outline-none"
                      readOnly
                    />
                  </div>
                  <div className="w-full md:w-1/2 mb-4">
                    <label className="text-gray-600 block mb-1">Appointment Date</label>
                    <input
                      type="text"
                      value={formatToUS(appointmentDetails?.date) ?? 'N/A'}

                      className="w-full py-2 rounded-md focus:outline-none"
                      readOnly
                    />
                  </div>
                </div>

                {/* Row 2: Appointment Time & Status */}
                <div className="flex flex-col md:flex-row gap-4">
                  <div className="w-full md:w-1/2 mb-4">
                    <label className="text-gray-600 block mb-1">Appointment Time</label>
                    <input
                      type="text"
                      defaultValue={appointmentDetails?.time}
                      className="w-full py-2 rounded-md focus:outline-none"
                      readOnly
                    />
                  </div>
                  <div className="w-full md:w-1/2 mb-4">
                    <label className="text-gray-600 block mb-1">State</label>
                    <input
                      type="text"
                      defaultValue={capitalizeFirstLetter(appointmentDetails?.state)}
                      className="w-full py-2 rounded-md focus:outline-none"
                      readOnly
                    />
                  </div>
                  <div className="w-full md:w-1/2 mb-4">
                    <label className="text-gray-600 block mb-1">Status</label>
                    <p>
                      <span
                        className={`
            text-xs px-4 py-1 rounded 
            ${status === 'completed' ? 'bg-blue-100 text-blue-600' : ''}
            ${status === 'scheduled' ? 'bg-green-100 text-green-600' : ''}
            ${status === 'pending' ? 'bg-yellow-100 text-yellow-600' : ''}
            ${status === 'canceled' ? 'bg-red-100 text-red-600' : ''}
            ${status === 'rescheduled' ? 'bg-orange-100 text-orange-600' : ''}
             ${status === 'need admin approval' ? 'bg-red-100 text-red-600' : ''}
             ${status === 'on hold' ? 'bg-purple-100 text-purple-600' : ''}
          `}
                      >
                        {status === 'need admin approval'
                          ? 'Waiting For Approval'
                          : status
                            ?.split(" ")
                            .map((word: string) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
                            .join(" ")}
                      </span>
                    </p>
                  </div>
                </div>
              </>

            )}


          </div>
 {/* <hr className="border-t border-gray-500 mt-5" />
  <div className="mt-5">
            {(appointmentDetails || status || allData || userDetails) && (
              <>
                <div className='flex justify-between items-center mb-3'>
                  <h3 className="font-bold mb-2">Doctor Information</h3>
                 

                </div>
                
                <div className="flex flex-col md:flex-row gap-4">
                  <div className="w-full md:w-1/2 mb-4">
                    <label className="text-gray-600 block mb-1">Name</label>
                    <textarea
                      defaultValue={capitalizeFirstLetter(allData?.doctor?.name)}

                      className="w-full py-2 rounded-md focus:outline-none resize-none"
                      rows={2}
                      readOnly
                    />
                  </div>
                  <div className="w-full md:w-1/2 mb-4">
                    <label className="text-gray-600 block mb-1">Email</label>
                    <input
                      type="text"
                      value={allData?.doctor?.email}

                      className="w-full py-2 rounded-md focus:outline-none"
                      readOnly
                    />
                  </div>
                  <div className="w-full md:w-1/2 mb-4">
                    <label className="text-gray-600 block mb-1">Phone Number</label>
                    <input
                      type="text"
                      value={allData?.doctor?.phone}

                      className="w-full py-2 rounded-md focus:outline-none"
                      readOnly
                    />
                  </div>
                </div>

           
              </>

            )}


          </div> */}
              </div>
            </>
          )}


          {/* <div className="w-full md:w-1/2 border p-4">
            {(appointmentDetails || status || allData || userDetails) && (
              <>
                <div className='flex justify-between items-center mb-3'>
                  <h3 className="font-bold mb-2">Appointment Details</h3>
                  {allData.appointment.file_name == null && (
                    <div className='flex justify-end relative'>
                      <button
                        onClick={() => {
                          setFormData({
                            appointment_id: appontmentId,
                            user_id: userDetails?._id,
                            user_name: userDetails?.first_name,
                          });
                          setShowAddDocumentModal(true);
                        }}
                        className="px-2 btn py-1 text-sm rounded bg-[#034A3D] text-white w-full text-left whitespace-nowrap overflow-hidden text-ellipsis"
                      >
                        Add Document
                      </button>
                    </div>
                  )}

                </div>
              
                <div className="flex flex-col md:flex-row gap-4">
                  <div className="w-full md:w-1/2 mb-4">
                    <label className="text-gray-600 block mb-1">Service</label>
                    <textarea
                      defaultValue={appointmentDetails?.cardName}

                      className="w-full py-2 rounded-md focus:outline-none resize-none"
                      rows={2}
                      readOnly
                    />
                  </div>
                  <div className="w-full md:w-1/2 mb-4">
                    <label className="text-gray-600 block mb-1">Appointment Date</label>
                    <input
                      type="text"
                      value={formatToUS(appointmentDetails?.date) ?? 'N/A'}

                      className="w-full py-2 rounded-md focus:outline-none"
                      readOnly
                    />
                  </div>
                </div>

                <div className="flex flex-col md:flex-row gap-4">
                  <div className="w-full md:w-1/2 mb-4">
                    <label className="text-gray-600 block mb-1">Appointment Time</label>
                    <input
                      type="text"
                      defaultValue={appointmentDetails?.time}
                      className="w-full py-2 rounded-md focus:outline-none"
                      readOnly
                    />
                  </div>
                  <div className="w-full md:w-1/2 mb-4">
                    <label className="text-gray-600 block mb-1">Status</label>
                    <p>
                      <span
                        className={`
            text-xs px-4 py-1 rounded 
            ${status === 'completed' ? 'bg-blue-100 text-blue-600' : ''}
            ${status === 'scheduled' ? 'bg-green-100 text-green-600' : ''}
            ${status === 'pending' ? 'bg-yellow-100 text-yellow-600' : ''}
            ${status === 'canceled' ? 'bg-red-100 text-red-600' : ''}
            ${status === 'rescheduled' ? 'bg-orange-100 text-orange-600' : ''}
             ${status === 'need admin approval' ? 'bg-red-100 text-red-600' : ''}
             ${status === 'on hold' ? 'bg-purple-100 text-purple-600' : ''}
          `}
                      >
                        {status === 'need admin approval'
                          ? 'Waiting For Approval'
                          : status
                            ?.split(" ")
                            .map((word: string) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
                            .join(" ")}
                      </span>
                    </p>
                  </div>
                </div>
              </>

            )}


          </div> */}
        </div>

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


        {showAddDocumentModal && (
          <div className="fixed inset-0 bg-black bg-opacity-30 flex items-center justify-center z-50">
            <div className="bg-white p-6 rounded shadow-md w-full max-w-md">
              <h2 className="text-xl font-semibold mb-4">Add Document</h2>
              <form onSubmit={handleDocumentsumbit}>
                <input type="hidden" name="appointment_id" value={formData.appointment_id} />
                {/* File Upload */}
                <div className="mt-6 bg-white border-2 border-dashed border-[#E0E0E0] rounded-md  p-6 flex flex-col items-center justify-center">
                  <label htmlFor="file-upload" className="cursor-pointer flex flex-col items-center">
                    {previewImg && (
                      <img src={previewImg} alt="file" className="w-[400px] h-[200px]" />
                    )}
                    <p className="text-gray-600 mt-2 text-center">
                      Upload Your Driving License <br />
                      <span className="text-sm text-red-600 font-medium">(Image size must be less than 500KB)</span>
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


                <div className="flex justify-end space-x-2 mt-2">
                  <button
                    onClick={() => setShowAddDocumentModal(false)}
                    className="px-4 py-2 border border-dark text-sm text-gray-600 hover:bg-gray-200 rounded"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 bg-[#024c3f] text-white rounded"
                  >
                    Confirm
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

      </main>

    </>
  )
}