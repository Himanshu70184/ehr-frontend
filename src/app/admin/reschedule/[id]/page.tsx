'use client';

import { useEffect, useState } from 'react';
import {
  format,
  addDays,
  isSameMonth,
  startOfMonth,
  addMonths
} from 'date-fns';
import {
  getStates,
  AllDoctorsSlots,
  AppointmentReschedule,
  GetAppointmentDetails,
} from '@/src/app/service/config.service';
import { toast } from 'react-toastify';
import { useParams, useRouter } from 'next/navigation';
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';

export default function Reschedule() {
  const [location, setLocation] = useState<any[]>([]);
  const [selectedState, setSelectedState] = useState('');
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [availableSlot, setAvailableSlot] = useState<any>(null);
  const [selectedTimeSlot, setSelectedTimeSlot] = useState<any>(null);
  const [indexd, setIndex] = useState<number | null>(null);
  const [userId, setUserId] = useState<string | null>(null);
  const [dateStartIndex, setDateStartIndex] = useState(0);
  const [datesPerPage] = useState(7);
  const [selectedMonth, setSelectedMonth] = useState<Date | null>(new Date());
   const [currentStep, setCurrentStep] = useState(1);
  const router = useRouter();
  const params: any = useParams();
  const { id } = params;

  const today = new Date();
  const tomorrow = addDays(today, 1);

  const timeSlots = [
    '08:00 AM - 08:15 AM', '08:15 AM - 08:30 AM', '08:30 AM - 08:45 AM', '08:45 AM - 09:00 AM',
    '09:00 AM - 09:15 AM', '09:15 AM - 09:30 AM', '09:30 AM - 09:45 AM', '09:45 AM - 10:00 AM',
    '10:00 AM - 10:15 AM', '10:15 AM - 10:30 AM', '10:30 AM - 10:45 AM', '10:45 AM - 11:00 AM',
    '11:00 AM - 11:15 AM', '11:15 AM - 11:30 AM', '11:30 AM - 11:45 AM', '11:45 AM - 12:00 PM',
    '12:00 PM - 12:15 PM', '12:15 PM - 12:30 PM', '12:30 PM - 12:45 PM', '12:45 PM - 01:00 PM',
    '01:00 PM - 01:15 PM', '01:15 PM - 01:30 PM', '01:30 PM - 01:45 PM', '01:45 PM - 02:00 PM',
    '02:00 PM - 02:15 PM', '02:15 PM - 02:30 PM', '02:30 PM - 02:45 PM', '02:45 PM - 03:00 PM',
    '03:00 PM - 03:15 PM', '03:15 PM - 03:30 PM', '03:30 PM - 03:45 PM', '03:45 PM - 04:00 PM',
    '04:00 PM - 04:15 PM', '04:15 PM - 04:30 PM', '04:30 PM - 04:45 PM', '04:45 PM - 05:00 PM',
    '05:00 PM - 05:15 PM', '05:15 PM - 05:30 PM', '05:30 PM - 05:45 PM', '05:45 PM - 06:00 PM',
    '06:00 PM - 06:15 PM', '06:15 PM - 06:30 PM', '06:30 PM - 06:45 PM', '06:45 PM - 07:00 PM',
    '07:00 PM - 07:15 PM', '07:15 PM - 07:30 PM', '07:30 PM - 07:45 PM', '07:45 PM - 08:00 PM'
  ];

  // Fetch appointment details
  const fetchAppointmentDetail = async () => {
    if (!id) return;
    const response = await GetAppointmentDetails(id);
    if (response.success) {
      const parseData = JSON.parse(response.message.appointment);
      setSelectedState(parseData.state);
    } else {
      toast.error(response.error);
    }
  };

  // Fetch slots for a date
  const fetchSlots = async (date: Date) => {
    const formattedDate = format(date, 'dd-MM-yyyy');
    const response = await AllDoctorsSlots({ date: formattedDate, state: selectedState });
    if (response.success) {
      const freeSlots = response.data.filter((s: any) => !s.booked).map((s: any) => s.time);
      setAvailableSlot(freeSlots);
    }
  };

  const handleDateChange = (date: Date) => {
    setSelectedDate(date);
    fetchSlots(date);
    setSelectedTimeSlot(null);
  };

  const handleTimeSelect = (slot: string) => {
    setSelectedTimeSlot(slot);
    const index = timeSlots.findIndex((t) => t === slot);
    setIndex(index);
  };

  const handleSubmit = async () => {
    if (  !selectedDate || !selectedTimeSlot) {
      toast.error('Please date and time slot.');
      return;
    }
    try {
      const slotStart = selectedTimeSlot.split('-')[0].trim();
      const formattedDate = format(selectedDate, 'dd-MM-yyyy');
      const payload = { location: selectedState, date: formattedDate, timeSlot: slotStart };
      const reschedule = true;
      const response = await AppointmentReschedule({ appointment: payload, id, user_id: userId,reschedule:reschedule});
      if (response.success) {
        toast.success(response.message);
        router.back();
      } else {
        toast.error(response.message);
      }
    } catch (err) {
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

  // Generate visible days (start from tomorrow)
  const baseDate = selectedMonth ? startOfMonth(selectedMonth) : tomorrow;
  const startDate = baseDate < tomorrow ? tomorrow : baseDate;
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



   const handleSelectChange = (e:any) => {
    setSelectedState(e.target.value);
    setSelectedDate(null);
  };

  const handleNext = () => {
    if (!selectedState) {
      alert("Please select a state before proceeding.");
      return;
    }
    setCurrentStep(currentStep + 1);
  };
  const prevStep = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1);
 
    }
  };
  return (
    <div className="flex flex-col items-center bg-gray-50 min-h-screen py-2 mt-2 px-2 w-[100%]">
      <div className="w-full max-w-7xl bg-white shadow-md rounded-xl p-8">
        <div className="flex justify-center mb-6">
          <img src="/img/Group 9.png" alt="Logo" className="h-15" />
        </div>
<div className="grid grid-cols-3 items-center mb-7">
  <div className="flex justify-start">
  {currentStep > 1 && (
    <button
      onClick={prevStep}
      className="flex items-center gap-1 text-black border border-[#E0E0E0] px-4 py-2 rounded-md hover:bg-gray-100 transition"
    >
      Back
    </button>
  )}
  </div>

  <h2 className="text-2xl font-semibold text-center text-[#034A3D]">
    Re-Schedule Patient Appointment
  </h2>

  {/* Empty div to balance layout */}
  <div></div>
</div>


      
     
     {currentStep === 1 && (
        <div className="step-content px-6 md:px-40  w-full">
          {/* Dropdown */}
          <div className="flex justify-center">
          <select
            value={selectedState ?? ""}
            onChange={handleSelectChange}
            className="mb-6 w-72 max-w-md px-4 py-2 border rounded-md text-gray-700 focus:outline-none focus:ring-2 focus:ring-[#034A3D]"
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

          {/* Show selected state card */}
          {selectedState && (
            <div
              className="border border-[#034A3D] border-1 rounded-lg py-8 px-12 shadow-md bg-white w-52 mx-auto  flex flex-col items-center text-center h-[150px]"
              role="region"
              aria-live="polite"
            >
              <h3 className="text-md md:text-md">
                {/* {selectedState.charAt(0).toUpperCase() +
                  selectedState.slice(1).toLowerCase()} */}
                  {selectedState}
              </h3>
              <button
     onClick={handleNext} // your next step handler here
      className="bg-[#034A3D] text-sm text-white px-6 py-2 mt-4 rounded-md hover:bg-[#022f23] transition"
    >
      Select
    </button>
            </div>
          )}

          {/* Next button */}
         
        </div>
      )}




      {currentStep === 2 && ( 
        <>
        {/* Month Picker */}
        <div className="flex justify-between mb-8">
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
              className="absolute right-3 top-1/2  transform -translate-y-1/2 text-gray-500 pointer-events-none "
            />
          </div>
        
        {/* Week Navigation */}
        <div className="flex justify-end items-center gap-2 ">
          <button
            onClick={() => {
    handlePrevWeek();
    setSelectedDate(null);
  }}
            disabled={dateStartIndex === 0}
            className={`flex items-center gap-1 text-sm font-medium px-3 py-2 border rounded-md hover:bg-gray-100 transition ${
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
            className={`flex items-center gap-1 text-sm font-medium px-3 py-2 border rounded-md hover:bg-gray-100 transition ${
              dateStartIndex + datesPerPage >= visibleDays.length
                ? 'opacity-40 cursor-not-allowed'
                : ''
            }`}
          >
           
            <img src="/img/rightarrow.png" alt="Next" className="w-4 h-4" />
          </button>
        </div>
</div>

        {/* Days Grid */}
        <div className="grid grid-cols-4 md:grid-cols-7 lg:grid-cols-7 gap-2 text-center mb-4 min-h-[0] min-w-[100px]">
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
            {/* <h3 className="text-md font-semibold text-gray-700 mb-4 text-center">
              Available Time Slots
            </h3> */}
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 mb-6">
              {timeSlots.map((slot, index) => {
                const slotStartTime = slot.split('-')[0].trim();
                const isAvailable = availableSlot?.includes(slotStartTime);
                const isSelected = index === indexd;

                return (
                  <button
                    key={index}
                    disabled={!isAvailable}
                    onClick={() => handleTimeSelect(slot)}
                    className={`px-3 py-2 rounded-md text-sm transition-all duration-200 border ${
                      !isAvailable
                        ? 'bg-red-100 text-red-600 border-red-300 cursor-not-allowed'
                        : isSelected
                        ? ' border-[#034A3D] bg-[#f0f0f0]'
                        : 'bg-white text-gray-700 hover:border-[#034A3D] hover:text-[#034A3D]'
                    }`}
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
          <button
            onClick={handleSubmit}
            className="px-4 py-2 bg-[#034A3D] text-white rounded-md text-sm hover:bg-[#046A5B] transition"
          >
            Submit
          </button>
        </div>
        </>
      )}
      </div>
      
    </div>
  );
}
