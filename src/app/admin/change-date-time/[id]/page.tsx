'use client';

import { useEffect, useState } from 'react';
import ButtonLoader from "@/src/app/components/ButtonLoader";
import {
  format,
  addDays,
  isSameMonth,
  startOfMonth,
  isAfter,
  addMonths
} from 'date-fns';
import {
  getStates,
  AllDoctorsSlotsstatedate,
  AppointmentReschedule,
  GetAppointmentDetails,
  GetAppointDoctor,
  changeDoctorState
} from '@/src/app/service/config.service';
import { toast } from 'react-toastify';
import { useParams, useRouter } from 'next/navigation';
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';
import { useAppSelector, useAppDispatch } from "@/src/hooks/hooks";
import {fetchDoctorsAppointment} from '@/src/store/docAllappointments';


export default function ChangeDateTime() {
  const [location, setLocation] = useState<any[]>([]);
    const [loading, setLoading] = useState(false);
  const [selectedState, setSelectedState] = useState(null);
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [availableSlot, setAvailableSlot] = useState<any>(null);
  const [selectedTimeSlot, setSelectedTimeSlot] = useState<any>(null);
  const [indexd, setIndex] = useState<number | null>(null);
  const [userId, setUserId] = useState<string | null>(null);
  const [dateStartIndex, setDateStartIndex] = useState(0);
  const [datesPerPage] = useState(7);
  const [selectedMonth, setSelectedMonth] = useState<Date | null>(new Date());
  const [selectedDoctor, setSelectedDoctor] = useState<string | null>(null);
const [doctorList, setDoctorList] = useState<any[]>([]);


  
  const dispatch = useAppDispatch();
    const { docAppointment,status,error }: any = useAppSelector((state) => state.docAllAppointment);
    
  const router = useRouter();
  const params: any = useParams();
  const { id } = params;

  const today = new Date();
  const tomorrow = addDays(today, 1);

  // const timeSlots = [
  //   '08:00 AM - 08:15 AM', '08:15 AM - 08:30 AM', '08:30 AM - 08:45 AM', '08:45 AM - 09:00 AM',
  //   '09:00 AM - 09:15 AM', '09:15 AM - 09:30 AM', '09:30 AM - 09:45 AM', '09:45 AM - 10:00 AM',
  //   '10:00 AM - 10:15 AM', '10:15 AM - 10:30 AM', '10:30 AM - 10:45 AM', '10:45 AM - 11:00 AM',
  //   '11:00 AM - 11:15 AM', '11:15 AM - 11:30 AM', '11:30 AM - 11:45 AM', '11:45 AM - 12:00 PM',
  //   '12:00 PM - 12:15 PM', '12:15 PM - 12:30 PM', '12:30 PM - 12:45 PM', '12:45 PM - 01:00 PM',
  //   '01:00 PM - 01:15 PM', '01:15 PM - 01:30 PM', '01:30 PM - 01:45 PM', '01:45 PM - 02:00 PM',
  //   '02:00 PM - 02:15 PM', '02:15 PM - 02:30 PM', '02:30 PM - 02:45 PM', '02:45 PM - 03:00 PM',
  //   '03:00 PM - 03:15 PM', '03:15 PM - 03:30 PM', '03:30 PM - 03:45 PM', '03:45 PM - 04:00 PM',
  //   '04:00 PM - 04:15 PM', '04:15 PM - 04:30 PM', '04:30 PM - 04:45 PM', '04:45 PM - 05:00 PM',
  //   '05:00 PM - 05:15 PM', '05:15 PM - 05:30 PM', '05:30 PM - 05:45 PM', '05:45 PM - 06:00 PM',
  //   '06:00 PM - 06:15 PM', '06:15 PM - 06:30 PM', '06:30 PM - 06:45 PM', '06:45 PM - 07:00 PM',
  //   '07:00 PM - 07:15 PM', '07:15 PM - 07:30 PM', '07:30 PM - 07:45 PM', '07:45 PM - 08:00 PM'
  // ];

const isWeekend = (date: Date) => {
  const dayOfWeek = date.getDay(); 
  const todayDate = new Date();
  const allSlots = [
    "08:00 AM - 08:15 AM",
    "08:15 AM - 08:30 AM",
    "08:30 AM - 08:45 AM",
    "08:45 AM - 09:00 AM",
    "09:00 AM - 09:15 AM",
    "09:15 AM - 09:30 AM",
    "09:30 AM - 09:45 AM",
    "09:45 AM - 10:00 AM",
    "10:00 AM - 10:15 AM",
    "10:15 AM - 10:30 AM",
    "10:30 AM - 10:45 AM",
    "10:45 AM - 11:00 AM",
    "11:00 AM - 11:15 AM",
    "11:15 AM - 11:30 AM",
    "11:30 AM - 11:45 AM",
    "11:45 AM - 12:00 PM",
    "12:00 PM - 12:15 PM",
    "12:15 PM - 12:30 PM",
    "12:30 PM - 12:45 PM",
    "12:45 PM - 01:00 PM",
    "01:00 PM - 01:15 PM",
    "01:15 PM - 01:30 PM",
    "01:30 PM - 01:45 PM",
    "01:45 PM - 02:00 PM",
    "02:00 PM - 02:15 PM",
    "02:15 PM - 02:30 PM",
    "02:30 PM - 02:45 PM",
    "02:45 PM - 03:00 PM",
    "03:00 PM - 03:15 PM",
    "03:15 PM - 03:30 PM",
    "03:30 PM - 03:45 PM",
    "03:45 PM - 04:00 PM",
    "04:00 PM - 04:15 PM",
    "04:15 PM - 04:30 PM",
    "04:30 PM - 04:45 PM",
    "04:45 PM - 05:00 PM",
    "05:00 PM - 05:15 PM",
    "05:15 PM - 05:30 PM",
    "05:30 PM - 05:45 PM",
    "05:45 PM - 06:00 PM",
    "06:00 PM - 06:15 PM",
    "06:15 PM - 06:30 PM",
    "06:30 PM - 06:45 PM",
    "06:45 PM - 07:00 PM",
    "07:00 PM - 07:15 PM",
    "07:15 PM - 07:30 PM",
    "07:30 PM - 07:45 PM",
    "07:45 PM - 08:00 PM"
  ];

  const isSameDay =
    date.getDate() === todayDate.getDate() &&
    date.getMonth() === todayDate.getMonth() &&
    date.getFullYear() === todayDate.getFullYear();

  // 🕒 If not today → show all slots
  if (!isSameDay) {
    return allSlots;
  }

  // 🕓 If today → only show slots after current time (rounded to next 15 min)
  const now = new Date();
  const currentMinutes = now.getHours() * 60 + now.getMinutes();
  const nextSlotMinutes = Math.ceil(currentMinutes / 15) * 15;

  const filteredSlots = allSlots.filter((slot) => {
    const slotStart = slot.split('-')[0].trim();
    const [time, meridian] = slotStart.split(' ');
    let [hours, minutes] = time.split(':').map(Number);

    if (meridian === "PM" && hours !== 12) hours += 12;
    if (meridian === "AM" && hours === 12) hours = 0;

    const slotMinutes = hours * 60 + minutes;
    return slotMinutes >= nextSlotMinutes; // keep only upcoming slots
  });

  return filteredSlots;
};





useEffect(() => {
  const search = "";
  const state =  "";
  const page = 1;
  const limit = 10;

  dispatch(
    fetchDoctorsAppointment({
      search,
      status,
      state,
      page,
      limit,
    })
  );
}, []); 

  // Fetch appointment details
  const fetchAppointmentDetail = async () => {
    if (!id) return;
    const response = await GetAppointmentDetails(id);
    if (response.success) {
      const parseData = JSON.parse(response.message.appointment);
      setSelectedState(parseData.state);
      console.log("selected state",response.message);
    
    } else {
      toast.error(response.error);
    }

    const docResponse = await GetAppointDoctor(id);
    if (docResponse.success) {
      console.log("doctor response data",docResponse.data[0].doctor_id._id);
       // setSelectedDoctor(docResponse.data[0].doctor_id._id);
    } else {
      toast.error(docResponse.error);
    }



  };

  // Fetch slots for a date
const fetchSlots = async (date: Date) => {
  if (!selectedState || !selectedDoctor || selectedDoctor === "") {
    setAvailableSlot([]);
    return;
  }
  const formattedDate = format(date, 'dd-MM-yyyy');
  try {
    const response = await AllDoctorsSlotsstatedate({
      date: formattedDate,
      state: selectedState,
      doc_id: selectedDoctor, //  should match backend field name
    });

    if (response.success && Array.isArray(response.data) && response.data.length > 0) {
      const freeSlots = response.data
        .filter((s: any) => !s.booked)
        .map((s: any) => s.time);
      setAvailableSlot(freeSlots);
    } else {
      //  No slots found — reset slot data
          
      setAvailableSlot([]);
    }
  } catch (error) {
       
    console.error("Error fetching slots:", error);
    setAvailableSlot([]);
  }
};


const fetchDoctor =async ()=>{
  const response =await changeDoctorState( {state: selectedState})
  if(response.success){
     setDoctorList(response.data);
    setSelectedDoctor(response.data[0]._id);
  }
  else{
    setDoctorList([]);
    setSelectedDoctor(null);
  }
  console.log("response for change state then available doctor" , response);
}
useEffect(()=>{
fetchDoctor();
},[selectedState])



  const handleDateChange = (date: Date) => {
  setSelectedDate(date);
  setSelectedTimeSlot(null);
  setAvailableSlot([]); // clear old slots right away

  // only fetch if both doctor and state are selected
  if (selectedState && selectedDoctor && selectedDoctor !== "") {
    fetchSlots(date);
  }
};


const handleTimeSelect = (slot: string) => {
  setSelectedTimeSlot(slot);
  const index = isWeekend(selectedDate as Date).findIndex((t) => t === slot);
  setIndex(index);
};

const handleSelectChange = (e:any) => {
  if(e.target.value == ""){
    setSelectedState(null);
  }
  else{
    setSelectedState(e.target.value)
  }
    setSelectedDate(null);
  };

 
  const handleSubmit = async () => {
        setLoading(false);
    if ( !selectedDate || !selectedTimeSlot) {
      toast.error('Please date and time slot.');
      return;
    }
    try {
      const slotStart = selectedTimeSlot.split('-')[0].trim();
      const formattedDate = format(selectedDate, 'dd-MM-yyyy');
      const payload = { location: selectedState, date: formattedDate, timeSlot: slotStart };

      const response = await AppointmentReschedule({ appointment: payload, id, user_id: userId,doc_id:selectedDoctor });
      if (response.success) {
        toast.success('Date and time have been changed');
        router.back();
      } else {
            setLoading(false);
        toast.error(response.message);
      }
    } catch (err) {
          setLoading(false);
      console.error(err);
      toast.error('An error occurred.');
    }
  };

  // On mount
  useEffect(() => {
    const data: any = localStorage.getItem('data');
    const parsedData = JSON.parse(data);
    setUserId(parsedData?._id);

    const fetchStatesData = async () => {
      const response = await getStates();
      setLocation(response.data[0].states);
    };

    fetchStatesData();
    fetchAppointmentDetail();
  }, []);
//     useEffect(() => {
//   if (selectedDate && selectedState && selectedDoctor) {
//     setSelectedTimeSlot(null); 
//     fetchSlots(selectedDate); 
//   }

// }, [selectedDoctor, selectedState]);
useEffect(() => {
  if (selectedDate && selectedState && selectedDoctor) {
    setAvailableSlot([]);       // clear old slots immediately
    setSelectedTimeSlot(null);  // reset selected time slot

    fetchSlots(selectedDate);   // fetch new slots for same date
  }
}, [selectedDoctor, selectedState, selectedDate]); // include selectedDate



  // Generate visible days (start from tomorrow)
  // const baseDate = selectedMonth ? startOfMonth(selectedMonth) : tomorrow;
  // const startDate = baseDate < tomorrow ? tomorrow : baseDate;
  const baseDate = selectedMonth ? startOfMonth(selectedMonth) : today;
const startDate = baseDate < today ? today : baseDate;

  const visibleDays = Array.from({ length: 60 }, (_, i) => addDays(startDate, i));
  const paginatedDays = visibleDays.slice(dateStartIndex, dateStartIndex + datesPerPage);

  // Month name
  const currentMonth = paginatedDays.length > 0 ? format(paginatedDays[0], 'MMMM yyyy') : '';

  const handlePrevWeek = () => {
    setDateStartIndex((prev) => Math.max(prev - datesPerPage, 0));
  };

  const handleNextWeek = () => {
    setDateStartIndex((prev) =>
      prev + datesPerPage < visibleDays.length ? prev + datesPerPage : prev
    );
  };
  


  return (
    <div className="flex flex-col items-center bg-gray-50 min-h-screen py-2 px-2">
      <div className="w-full max-w-5xl bg-white shadow-md rounded-xl p-8">
        <div className="flex justify-center mb-6">
          <img src="/img/Group 9.png" alt="Logo" className="h-15" />
        </div>

        <h2 className="text-2xl font-semibold text-center mb-8 text-[#034A3D]">
          Change Appointment Date & Time
        </h2>

        {/* Month Picker */}
        <div className="flex justify-between mb-4">
          <div className="relative w-64">
            <label className="absolute -top-2 left-3 bg-white text-black text-xs px-1 mb-5"
              style={{ zIndex: "999" }}>
              Select Month
            </label>
            <DatePicker
              className="w-full py-2 pl-3 pr-10 border rounded-md bg-white text-black border-gray-300 focus:outline-none cursor-pointer"
              selected={selectedMonth}
              minDate={new Date()}
              onChange={(date) => {
              setSelectedMonth(date);
              setSelectedDate(null);
             }}

              dateFormat="MMMM yyyy"
              showMonthYearPicker
              //minDate={new Date()}
              placeholderText="Select Month"
            />
            <img
              src="/img/calender.svg"
              alt=""
              className="absolute pb-5 right-3 top-1/2  transform -translate-y-1/2 text-gray-500 pointer-events-none "
            />
          </div>
         <div >
          {/* Dropdown */}
          
          <select
            value={selectedState ?? ""}
            onChange={handleSelectChange}
            className="mb-6 w-72 h-10 max-w-md px-4 py-2 border rounded-md text-gray-700 focus:outline-none focus:ring-2 focus:ring-[#034A3D]"
          >
            <option value="" >
              Select a state
            </option>
            {location?.map((state: string, index: number) => {
              const formattedState =
                state
              return (
                <option key={index} value={state}>
                  {formattedState}
                </option>
              );
            })}
          </select>
        </div>
        {/* Doctor Selection Dropdown */}
{/* <div>
  <select
    value={selectedDoctor ?? ""}
    onChange={(e) => setSelectedDoctor(e.target.value)}
    className="mb-6 h-10 w-72 max-w-md px-4 py-2 border rounded-md text-gray-700 focus:outline-none focus:ring-2 focus:ring-[#034A3D]"
  >
    <option value="">Select a Doctor</option>
    {docAppointment?.data?.map((doc: any, index: number) => (
      <option key={index} value={doc._id}>
        {doc.name}
      </option>
    ))}
  </select>
</div> */}
<div>
  {doctorList.length === 0 ? (
    <p className="mb-6 h-10 w-72 max-w-md px-4 py-2 border rounded-md text-gray-700 focus:outline-none focus:ring-2 focus:ring-[#034A3D]">No doctor available for this state</p>
    // <select
    // defaultValue="No doctor available for this state"
    //  className="mb-6 h-10 w-72 max-w-md px-4 py-2 border rounded-md text-gray-700 focus:outline-none focus:ring-2 focus:ring-[#034A3D]">
    //  <option value="">No doctor available for this state</option>
    // </select>
  ) : (
//     <select
//   value={selectedDoctor ?? ""}
//   onChange={(e) => {
//     const value = e.target.value;
//     if (value === "") {
//       setSelectedDoctor(null); // reset if placeholder selected
//       setSelectedDate(null);
//        setAvailableSlot([]);
     
//     } 
//     else{
//       setSelectedDoctor(e.target.value);
//     }
//   }}
//   className="mb-6 h-10 w-72 max-w-md px-4 py-2 border rounded-md text-gray-700 focus:outline-none focus:ring-2 focus:ring-[#034A3D]"
// >
//   <option value="">Select a Doctor</option>
//   {doctorList.map((doc: any, index: number) => (
//     <option key={index} value={doc._id}>
//       {doc.name}
//     </option>
//   ))}
// </select>
<select
  value={selectedDoctor ?? ""}
  onChange={(e) => {
    const value = e.target.value;

    // Always clear previous slot info when doctor changes
    setAvailableSlot([]);       // 🧹 clear slots immediately
    setSelectedTimeSlot(null);  // 🧹 reset selected slot
    setSelectedDate(null);      // 🧹 optional: reset date

    if (value == "null") {
      setSelectedDoctor(null);
      //setSelectedState(null);
    } else {
      setSelectedDoctor(value);
    }
  }}
  className="mb-6 h-10 w-72 max-w-md px-4 py-2 border rounded-md text-gray-700 focus:outline-none focus:ring-2 focus:ring-[#034A3D]"
>
  <option value="null">Select a Doctor</option>
  {doctorList.map((doc: any, index: number) => (
    <option key={index} value={doc._id}>
      {doc.name}
    </option>
  ))}
</select>


  )}
</div>


        {/* Week Navigation */}
      
</div>
  <div className="flex justify-end items-center gap-2 mb-2 ">
          <button
            onClick={() => {
           handlePrevWeek();
         setSelectedDate(null);
          }}
            disabled={dateStartIndex === 0}
            className={`flex h-10 items-center gap-1 text-sm font-medium px-3 py-2 border rounded-md hover:bg-gray-100 transition ${
              dateStartIndex === 0 ? 'opacity-40 cursor-not-allowed' : ''
           
           
           
            }`}
          >
            <img src="/img/leftarrow.png" alt="Prev" className="w-4 h-4" />
            
          </button>

          

          <button
            onClick={()=>{
              handleNextWeek();
            
              setSelectedDate(null);
              }}
            disabled={dateStartIndex + datesPerPage >= visibleDays.length}
            className={`flex h-10 items-center gap-1 text-sm font-medium px-3 py-2 border rounded-md hover:bg-gray-100 transition ${
              dateStartIndex + datesPerPage >= visibleDays.length
                ? 'opacity-40 cursor-not-allowed'
                : ''
            }`}
          >
           
            <img src="/img/rightarrow.png" alt="Next" className="w-4 h-4" />
          </button>
        </div>
        {/* Days Grid */}
        <div className="grid grid-cols-4 md:grid-cols-7 lg:grid-cols-7 gap-2 text-center mb-4 min-h-[0] min-w-[300px]">
          {paginatedDays.map((date, index) => {
            const isSelected = selectedDate?.toDateString() === date.toDateString();
            const isOtherMonth = !isSameMonth(date, paginatedDays[0]);
            return (
              <div
                key={index}
                onClick={() => handleDateChange(date)}
                className={`border rounded cursor-pointer w-full p-2 transition-all ${
        isSelected ? "border-2 border-[#034A3D]" : "border border-gray-300"
      }`}
              >
                <p className="text-sm">{format(date, 'EEE')}</p>
                <p className="text-lg font-bold">{format(date, 'dd')}</p>
                {isSelected  ? (
          <div className="flex justify-center items-center gap-1 mt-4">
            {availableSlot?.length > 0 ? (
              <>
                <span className="w-2 h-2 lg:w-3 lg:h-3 rounded-full bg-[#72C173]"></span>
                <p className="text-green-600 text-sm">Slots {availableSlot.length}</p>
              </>
            ) : (
              <>
                <span className="w-2 h-2 lg:w-3 lg:h-3 rounded-full bg-red-600"></span>
                <p className="text-red-600 text-sm">Slots 0</p>
              </>
            )}
          </div>
        ) : (
          <p className="mt-6 text-[#333333]">-</p>
        )}
              </div>
            );
          })}
        </div>

        {/* Time Slots */}
        {selectedDate ? (
          <>
          
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 mb-6">
          {isWeekend(selectedDate).map((slot: any, index: any) => {
  const slotStartTime = slot.split("-")[0].trim();
  const isAvailable = availableSlot?.some(
    (val: any) => val === slotStartTime 
  );
  const isSelected = index === indexd;

  return (
    <button
      type="button"
      key={index}
      disabled={!isAvailable}
      onClick={() => {
        if (isAvailable) {
          handleTimeSelect(slot);
          setIndex(index);
        }
      }}
      className={`border p-2 rounded text-xs lg:text-sm ${
        !isAvailable
          ? "bg-red-100 text-red-600 border-red-500 cursor-not-allowed"
          : ""
      } ${isSelected ? "border-[#034A3D] bg-[#f0f0f0]" : ""}`}
    >
      {slot}
    </button>
  );
})}

            </div>
          </>
        ) : (
          <></>
        
        )}

        {/* Action Buttons */}
        <div className="flex justify-end gap-3 mt-8">
          <button
            onClick={() => router.back()}
            className="px-4 py-2 border border-gray-400 rounded-md text-sm hover:bg-gray-100 transition"
          >
            Cancel
          </button>
           <ButtonLoader
  disabled={!selectedDate || !selectedTimeSlot || !selectedState || !selectedDoctor} // disabled if no date OR no time slot
  className="px-4 py-2 bg-[#034A3D] text-white rounded-md text-sm transition"
  loading={loading}
  onClick={handleSubmit}
>
  Submit
</ButtonLoader>

          {/* <button
            onClick={handleSubmit}
            className="px-4 py-2 bg-[#034A3D] text-white rounded-md text-sm hover:bg-[#046A5B] transition"
          >
            Submit
          </button> */}
        </div>
      </div>
    </div>
  );
}
