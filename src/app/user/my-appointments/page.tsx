'use client';

import Link from 'next/link';
import { useEffect, useState } from 'react';
import { useAppSelector, useAppDispatch } from '@/src/hooks/hooks';
import { fetchAlluserAppoint } from '@/src/store/userAppointmentSlice';
import CalendarPage from '../../components/client/calendar';
import { useRouter } from 'next/navigation';
import { formatToUS } from '@/src/utils/dateHelpers';
import { CancelAppointment, SendNotification, uploadDocument } from '@/src/app/service/config.service';
import { toast } from 'react-toastify';
export default function UserAppointments() {
  const { user, status, error }: any = useAppSelector((state) => state.Userappointments);

  const [activeTab, setActiveTab] = useState<'list' | 'calendar'>('list');
  const [userId, setUserId] = useState<any>(null);
  const [userName, setUserName] = useState<string | null>(null);
  const [showCancelModal, setShowCancelModal] = useState(false);
  const [showAddDocumentModal, setShowAddDocumentModal] = useState(false);
  const [reason, setReason] = useState('');
  const [image, setImage] = useState<any>(null);
  const [previewImg, setPreviewImg] = useState("");
  const [formData, setFormData] = useState<any>({
    appointment_id: "",
    user_id: "",
    user_name: "",
  });
  const [openDropdownId, setOpenDropdownId] = useState<number | null>(null);
  const dispatch = useAppDispatch();
  const router = useRouter();
  useEffect(() => {
    const a: any = localStorage.getItem('data');
    const b = JSON.parse(a);
    setUserId(b._id);
    setUserName(b.first_name);
    dispatch(fetchAlluserAppoint(b._id));
  }, [dispatch]);

  const toggleDropdown = (index: number) => {
    setOpenDropdownId((prev) => (prev === index ? null : index));
  };

  // Close dropdown when clicking outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      const target = event.target as HTMLElement;
      const isDropdownOrButton =
        target.closest('.dropdown-menu') || target.closest('.dropdown-toggle');
      if (!isDropdownOrButton) {
        setOpenDropdownId(null);
      }
    }

    document.addEventListener('mousedown', handleClickOutside);
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  const handleCancel = async (e: any) => {
    e.preventDefault(); // Prevent default form submission

    const payload = {
      appointment_id: formData.appointment_id,
      user_id: formData.user_id,
      canceledBy: formData.user_name,
      reason: reason,
    };
    const response = await CancelAppointment(payload);
    if (response.success) {
      toast.success("Appointment canceled successfully");
      const notify = [{
        user_id: response.data.user_id,
        heading: 'Appointent Canceled',
        route: response.data._id,
        message: `Your appointment has been Canceled`

      },
      {
        user_id: '67d2746e77991c523ae8167f',
        heading: 'Appointment Canceled',
        route: response.data._id,
        message: ` ${userName}  has canceled his appointment, reason:${response.data.cancel_detail.reason}`
      }, {
        user_id: response.doctor_id.doctor_id,
        heading: 'Appointment Canceled',
        route: response.data._id,
        message: `${userName}  has canceled his appointment. reason:${response.data.cancel_detail.reason}`
      }]
      await SendNotification({ data: notify })
      dispatch(fetchAlluserAppoint(userId))
      setShowCancelModal(false);
      setFormData({ appointment_id: "", user_id: "", userName: "" });
    } else {
      toast.error(response.message);
    }
    console.log('Cancel payload:', payload);

    // TODO: Submit payload to your backend API here

    setShowCancelModal(false); // This should match your modal toggle state
  };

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
        dispatch(fetchAlluserAppoint(userId));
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
      <div className="flex flex-wrap justify-between items-center gap-4 py-5 border-b border-[#D9D9D9] px-4 sm:px-7 ">
        <div className="flex flex-col space-y-1">
          <h2 className="text-xl sm:text-2xl text-[#034A3D]">My Appointment</h2>
          <p className="text-sm text-[#333333 ]"><Link href="/" className='hover:underline text-[#034A3D]'>Dashboard</Link> &gt; Appointment</p>
        </div>

        <Link
          href="/booking"
          className="
      bg-[#034A3D] text-white 
      text-xs sm:text-sm md:text-base 
      px-4 py-1.5 sm:px-6 sm:py-1 md:px-7 md:py-2
      rounded transition whitespace-nowrap
    "
        >
          NEW BOOKING
        </Link>
      </div>


      <div className="flex gap-4 px-4 sm:px-6 py-4 flex-wrap">
        <button
          className={`
      px-4 py-1.5 sm:px-9 sm:py-2 
      text-sm sm:text-base 
      rounded transition 
      ${activeTab === 'list' ? 'bg-[#034A3D] text-white' : 'bg-[#E0E0E0] text-black'}
    `}
          onClick={() => setActiveTab('list')}
        >
          List View
        </button>

        <button
          className={`
      px-4 py-1.5 sm:px-6 sm:py-2 
      text-sm sm:text-base 
      rounded transition 
      ${activeTab === 'calendar' ? 'bg-[#034A3D] text-white' : 'bg-[#E0E0E0] text-black'}
    `}
          onClick={() => setActiveTab('calendar')}
        >
          Calendar View
        </button>
      </div>


      <main className="flex-1 p-6 pt-0">
        {activeTab === 'list' ? (
          user && (
            <div className="bg-white rounded border border-[#E0E0E0] reponsive-table overflow-x-auto overflow-y-hidden   w-full">
              <table className="w-full border-collapse border min-w-[1000px]">
                <thead className='border'>
                  <tr className="bg-[#F8F8F8]">
                    {/* <th className="p-3 text-sm text-[#555555] font-semibold text-left">
                      <input type="checkbox" />
                    </th> */}
                    <th className="p-3 text-sm text-[#555555] font-semibold text-left">Sr.No.</th>
                    <th className="p-3 text-sm text-[#555555] font-semibold text-left">Service</th>
                    <th className="p-3 text-sm text-[#555555] font-semibold text-left">Date</th>
                    <th className="p-3 text-sm text-[#555555] font-semibold text-left">State</th>
                    <th className="p-3 text-sm text-[#555555] font-semibold text-left">Service Price</th>
                    <th className="p-3 text-sm text-[#555555] font-semibold text-left">Status</th>
                    <th className="p-3 text-sm text-[#555555] font-semibold text-left">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {user?.data && user.data.length > 0 ? (
  [...user.data] // create a copy to avoid mutating original
    .sort((a, b) => {
      try {
        const aApp = JSON.parse(a.appointment);
        const bApp = JSON.parse(b.appointment);

        // Parse date: "DD-MM-YYYY"
        const [dayA, monthA, yearA] = (aApp.date || '01-01-1970').split('-').map(Number);
        const [dayB, monthB, yearB] = (bApp.date || '01-01-1970').split('-').map(Number);

        const dateA = new Date(yearA, monthA - 1, dayA);
        const dateB = new Date(yearB, monthB - 1, dayB);

        // Compare dates first
        if (dateA.getTime() !== dateB.getTime()) {
          return dateA.getTime() - dateB.getTime();
        }

        // Compare time next: "08:30 AM"
        const parseTime = (timeStr: string) => {
          if (!timeStr) return 0;
          const [time, meridiem] = timeStr.split(' ');
          let [hours, minutes] = time.split(':').map(Number);
          if (meridiem.toUpperCase() === 'PM' && hours < 12) hours += 12;
          if (meridiem.toUpperCase() === 'AM' && hours === 12) hours = 0;
          return hours * 60 + minutes; // total minutes
        };

        return parseTime(aApp.time) - parseTime(bApp.time);
      } catch (e) {
        return 0;
      }
    })
    .map((val: any, index: number) => {
      const appointments = JSON.parse(val.appointment);

      return (
        <tr className="border-b" key={index}>
          <td
            className="p-3 text-sm text-[#333333] font-medium hover:underline cursor-pointer hover:text-[#034A3D] transition-colors duration-200"
            onClick={() => router.push(`/my-appointments/${val._id}`)}
          >
            {(index + 1) < 10 ? `0${index + 1}` : index + 1}
          </td>
          <td
            className="p-3 text-sm text-[#333333] font-medium cursor-pointer hover:text-[#034A3D] transition-colors duration-200"
            onClick={() => router.push(`/my-appointments/${val._id}`)}
          >
            {appointments.cardName}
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
          <td className="p-3 text-sm text-[#333333] font-medium">{formatToUS(appointments.date)} {appointments.time}</td>
          <td className="p-3 text-sm text-[#333333] font-medium">{appointments.state.charAt(0).toUpperCase() + appointments.state.slice(1)}</td>
          <td className="p-3 text-sm text-[#333333] font-medium">{appointments.cardPrize}</td>
          <td className="p-3 text-sm font-medium">
            <span className={`
              text-xs px-4 py-1 rounded
              ${val.status === 'completed' ? 'bg-blue-100 text-blue-600 sm:text-sm ' : ''}
              ${val.status === 'scheduled' ? 'bg-green-100 text-green-600 sm:text-sm' : ''}
              ${val.status === 'pending' ? 'bg-yellow-100 text-yellow-600 sm:text-sm' : ''}
              ${val.status === 'need admin approval' ? 'bg-red-100 text-red-600 sm:text-sm' : ''}
              ${val.status === 'canceled' ? 'bg-red-100 text-red-600 sm:text-sm' : ''}
              ${val?.status === 'on hold' ? 'bg-purple-100 text-purple-600' : ''}
              ${val.status == 'rescheduled' ? 'bg-orange-100 text-orange-600 sm:text-sm' : ''}
            `}>
              {val?.status === 'need admin approval'
                ? 'Waiting For Approval'
                : val?.status
                  ?.split(" ")
                  .map((word: string) => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase())
                  .join(" ")}
            </span>
          </td>
          <td className="p-3">
            <button onClick={() => toggleDropdown(index)} className="dropdown-toggle text-[#000000] text-sm focus:outline-none md:text-xl">&#x22EE;</button>
            {openDropdownId === index && (
              <div className="dropdown-menu absolute right-0 mt-2 w-[160px] bg-white border border-gray-200 rounded shadow z-10">
                <Link href={`/my-appointments/${val._id}`} className="block px-4 py-2 text-sm cursor-pointer hover:text-[#034A3D] sm:text-sm">Profile</Link>
                {val.status !== 'canceled' && val.status !== 'completed' && (
                  <>
                    {val.file_name == null && (
                      <button
                        onClick={() => {
                          setFormData({ appointment_id: val._id, user_id: userId, user_name: userName });
                          setShowAddDocumentModal(true);
                        }}
                        className="px-4 py-1 text-sm cursor-pointer hover:text-[#034A3D] w-full text-left whitespace-nowrap overflow-hidden text-ellipsis"
                      >
                        Add Document
                      </button>
                    )}
                    {val.additional_document_status == "requested" &&(
                      <>
                      <Link href={`upload-document/${val._id}`} className="px-4 py-1 text-sm cursor-pointer hover:text-[#034A3D] w-full text-left whitespace-nowrap overflow-hidden text-ellipsis">
                      
                      Additional Document
                      </Link>
                      </>
                    )}
                    <button
                      onClick={() => {
                        setFormData({ appointment_id: val._id, user_id: userId, user_name: userName });
                        setShowCancelModal(true);
                      }}
                      className="block px-4 py-2 cursor-pointer hover:text-[#034A3D] w-full text-left sm:text-sm"
                    >
                      Cancel
                    </button>
                  </>
                )}
              </div>
            )}
          </td>
        </tr>
      );
    })
) : (
  <tr>
    <td colSpan={7} className="text-center p-4 text-gray-500">No appointments found</td>
  </tr>
)}

                </tbody>
              </table>
            </div>
          )
        ) : (
          <div className="bg-white rounded-lg p-6 border border-[#E0E0E0]">
            <CalendarPage id={userId} />
          </div>
        )}
        {showCancelModal && (
          <div className="fixed inset-0 bg-black bg-opacity-30 flex items-center justify-center z-50">
            <div className="bg-white p-6 rounded shadow-md w-full max-w-md">
              <h2 className="text-xl font-semibold mb-4">Cancel Appointment</h2>
              <form onSubmit={handleCancel}>
                <input type="hidden" name="appointment_id" value={formData.appointment_id} />
                <input type="hidden" name="user_id" value={formData.user_id} />
                <input type="hidden" name="user_name" value={formData.user_name} />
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
                    Confirm
                  </button>
                </div>
              </form>
            </div>
          </div>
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
  );
}
