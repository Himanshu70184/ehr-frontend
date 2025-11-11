'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'react-toastify';
import {
  format,
  startOfMonth,
  endOfMonth,
  addMonths,
  eachDayOfInterval,
  getDay,
  isBefore,
} from 'date-fns';
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';
import { useForm } from 'react-hook-form';
import {
  AddDoctorSlots,
  getStates,
  GetdoctorAvailability,
} from '../../service/config.service';

export default function CreateDoctor() {
  const {
    register,
    handleSubmit,
    formState: { errors, isValid, isSubmitting },
  }: any = useForm({ mode: 'onChange' });

  const [selectedDates, setSelectedDates] = useState<Date[]>([]);
  const [selectedTimesPerDateAndState, setSelectedTimesPerDateAndState] = useState<
    Record<string, Record<string, string[]>>
  >({});
  const [selectedStatesPerDate, setSelectedStatesPerDate] = useState<Record<string, string>>({});
  const [location, setLocation] = useState<string[]>([]);
  const [selectedMonth, setSelectedMonth] = useState<Date>(new Date());
  const [daysInMonth, setDaysInMonth] = useState<Date[]>([]);
  const [visibleDays, setVisibleDays] = useState<Date[]>([]);
  const [doctorId, setDoctorId] = useState<any>(null);
  const [doctordetails, setDoctorDetails] = useState<any>(null);
  const router = useRouter();
  const today = new Date();

  // Utility: Extract start time from slot
  const extractStartTime = (slot: string): string => {
    const [start] = slot.split(' - ');
    return formatTimeTo24(start);
  };

  // Utility: Convert to 24-hour format (HH:mm)
  const formatTimeTo24 = (time: string): string => {
    const parsed = new Date(`1970-01-01T${time}`);
    if (!isNaN(parsed.getTime())) {
      return parsed.toTimeString().slice(0, 5);
    }

    // If AM/PM missing, append AM to test
    const tryAM = new Date(`1970-01-01T${time} AM`);
    if (!isNaN(tryAM.getTime())) {
      return tryAM.toTimeString().slice(0, 5);
    }

    return time;
  };

  // Fetch states and doctor data
  useEffect(() => {
    const localData: any = localStorage.getItem('data');
    const parsedData = JSON.parse(localData);
    setDoctorId(parsedData._id);

    const fetchStates = async () => {
      try {
        const response = await getStates();
        const data = response.data[0].states;
        setLocation(data);
      } catch (error) {
        console.error('Failed to fetch states:', error);
      }
    };

    fetchStates();
  }, []);

  // Fetch doctor availability
  useEffect(() => {
    const fetchDoctorAvailability = async () => {
      if (doctorId) {
        const response = await GetdoctorAvailability(doctorId);
        setDoctorDetails(response.data);
        setSelectedTimesPerDateAndState({});
        response?.data?.forEach((val: any) => {
          const dateKey = val.date;

          setSelectedTimesPerDateAndState((prev) => {
            const prevForDate = prev[dateKey] || {};
            const newForDate = { ...prevForDate };

            val.slotes.forEach((slot: any) => {
              const { state, time } = slot;
              if (!newForDate[state]) {
                newForDate[state] = [];
              }

              if (!newForDate[state].includes(time)) {
                newForDate[state].push(time);
              }
            });

            return {
              ...prev,
              [dateKey]: newForDate,
            };
          });
        });
      }
    };

    fetchDoctorAvailability();
  }, [doctorId]);

  useEffect(() => {
    const start = startOfMonth(selectedMonth);
    const end = endOfMonth(selectedMonth);
    const allDays = eachDayOfInterval({ start, end });
    const futureDays = allDays.filter((date) => !isBefore(date, today));
    setDaysInMonth(futureDays);
    setVisibleDays(futureDays.slice(0, 7));
  }, [selectedMonth]);

  const handleClickPrev = () => {
    const currentIndex = daysInMonth.findIndex(
      (day) => format(day, 'dd-MM-yyyy') === format(visibleDays[0], 'dd-MM-yyyy')
    );
    const newStartIndex = Math.max(0, currentIndex - 7);
    setVisibleDays(daysInMonth.slice(newStartIndex, newStartIndex + 7));
  };

  const handleClickNext = () => {
    const currentIndex = daysInMonth.findIndex(
      (day) => format(day, 'dd-MM-yyyy') === format(visibleDays[0], 'dd-MM-yyyy')
    );
    const newStartIndex = Math.min(daysInMonth.length - 7, currentIndex + 7);
    setVisibleDays(daysInMonth.slice(newStartIndex, newStartIndex + 7));
  };

  const toggleDateSelection = (date: Date) => {
    const dateStr = format(date, 'dd-MM-yyyy');
    const exists = selectedDates.some((d) => format(d, 'dd-MM-yyyy') === dateStr);
    if (exists) {
      setSelectedDates((prev) => prev.filter((d) => format(d, 'dd-MM-yyyy') !== dateStr));
      setSelectedStatesPerDate((prev) => {
        const copy = { ...prev };
        delete copy[dateStr];
        return copy;
      });
      setSelectedTimesPerDateAndState((prev) => {
        const copy = { ...prev };
        delete copy[dateStr];
        return copy;
      });
    } else {
      setSelectedDates((prev) => [ date]);
    }
  };

  const getTimeSlotsForDate = (date: Date | null) => {
    if (!date) return [];
    const day = getDay(date);
    const isWeekend = day === 0 || day === 6;
    const isToday = format(date, 'dd-MM-yyyy') === format(new Date(), 'dd-MM-yyyy');
    return !isWeekend && !isToday
      ? [
          '09:15 AM - 09:30 AM', '09:30 AM - 09:45 AM', '09:45 AM - 10:00 AM',
          '10:00 AM - 10:15 AM', '10:15 AM - 10:30 AM', '10:30 AM - 10:45 AM',
          '10:45 AM - 11:00 AM', '11:15 AM - 11:30 AM', '11:45 AM - 12:00 PM',
          '12:15 PM - 12:30 PM', '12:30 PM - 12:45 PM', '12:45 PM - 01:00 PM',
          '01:00 PM - 01:15 PM', '01:15 PM - 01:30 PM', '01:30 PM - 01:45 PM',
        ]
      : [];
  };

  const onSubmit = async (data: any) => {
    if (selectedDates.length === 0) {
      toast.error('Please select at least one date and time slot.');
      return;
    }

    const availability = Object.entries(selectedTimesPerDateAndState).map(([date, states]) => {
      const timeSlots = Object.entries(states).flatMap(([state, slots]) =>
        slots.map((slot) => ({
          time: formatTimeTo24(slot),
          booked: false,
          state,
        }))
      );
      return { date, timeSlots };
    });

    const submissionData = { doc_id: doctorId, availability };
    try {
      const res = await AddDoctorSlots(submissionData);
      if (res.success) {
        toast.success(res.message);
        router.push('/');
      } else {
        toast.error(res.message);
      }
    } catch (error) {
      console.error('Error creating doctor:', error);
      toast.error('Error creating doctor.');
    }
  };

  return (
    <main className="flex-1 p-6 ">
      <h1 className="text-2xl font-bold mb-6">Add Availability</h1>
      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6 bg-white p-6 rounded shadow-md">
        <div className="flex items-center justify-between my-4">
          <div>
            <label className="block text-sm font-medium text-gray-600">Select Month</label>
            <DatePicker
              className="w-full py-2 px-3 border rounded-md bg-white text-black border-gray-300"
              selected={selectedMonth}
              onChange={(date: any) => setSelectedMonth(date)}
              dateFormat="MMMM"
              showMonthYearPicker
              minDate={startOfMonth(today)}
              maxDate={endOfMonth(addMonths(today, 1))}
            />
          </div>
          <div className="flex gap-2">
            <button type="button" className="border p-2 rounded" onClick={handleClickPrev}>
              <img src="/img/leftarrow.png" alt="Left Arrow" style={{ width: '20px' }} />
            </button>
            <button type="button" className="border p-2 rounded" onClick={handleClickNext}>
              <img src="/img/rightarrow.png" alt="Right Arrow" style={{ width: '20px' }} />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-4 md:grid-cols-7 gap-2 text-center">
          {visibleDays.map((date, index) => {
            const isSelected = selectedDates.some(
              (d) => format(d, 'dd-MM-yyyy') === format(date, 'dd-MM-yyyy')
            );
            const isWeekend = [0, 6].includes(getDay(date));
            return (
              <div
                key={index}
                onClick={() => !isWeekend && toggleDateSelection(date)}
                className={`p-4 h-30 pt-8 border rounded cursor-pointer ${
                  isWeekend ? 'opacity-30' : ''
                } ${isSelected ? 'border-2 border-[#034A3D]' : ''}`}
              >
                <p className="text-sm">{format(date, 'EEE')}</p>
                <p className="text-xl font-bold">{format(date, 'dd')}</p>
              </div>
            );
          })}
        </div>

        {selectedDates.map((date, idx) => {
          const dateKey = format(date, 'dd-MM-yyyy');
          return (
            <div key={idx} className="mt-6">
        <div className='flex text-center'>
              <select
                className="mb-2 border p-2 rounded"
                value={selectedStatesPerDate[dateKey] || ''}
                onChange={(e) =>
                  setSelectedStatesPerDate((prev) => ({
                    ...prev,
                    [dateKey]: e.target.value,
                  }))
                }
              >
                <option value="">Select State</option>
                {location?.map((state, index) => (
                  <option key={index} value={state}>
                    {state.charAt(0).toUpperCase() + state.slice(1).toLowerCase()}
                  </option>
                ))}
              </select>
   <p className='font-bold text-1xl ms-4 mt-2'>{dateKey}</p>
   </div>
              {selectedStatesPerDate[dateKey] && (
                <div className="grid grid-cols-2 md:grid-cols-5 gap-2">
                  {getTimeSlotsForDate(date).map((slot, index) => {
                    const selectedState = selectedStatesPerDate[dateKey];
                    const slotStart = extractStartTime(slot);

                    const allStatesForSlot =
                      Object.entries(selectedTimesPerDateAndState[dateKey] || {}).filter(
                        ([_, slots]) =>
                          slots.some((apiTime) => formatTimeTo24(apiTime) === slotStart)
                      );

                    const isSelectedForCurrentState =
                      selectedState &&
                      selectedTimesPerDateAndState[dateKey]?.[selectedState]?.some(
                        (apiTime) => formatTimeTo24(apiTime) === slotStart
                      );

                    const isSelectedForOtherState =
                      allStatesForSlot.length > 0 && !isSelectedForCurrentState;

                    const selectedStateLabel = allStatesForSlot[0]?.[0];

                    return (
                      <button
                        type="button"
                        key={index}
                        // disabled={!isSelectedForCurrentState && isSelectedForOtherState}
                        className={`border p-2 rounded text-sm flex flex-col items-center
                          ${isSelectedForCurrentState ? 'bg-green-100 border-green-700' : ''}
                        `}
                        onClick={() => {
                          if (!selectedState) {
                            toast.error('Please select a state first.');
                            return;
                          }

                          setSelectedTimesPerDateAndState((prev) => {
                            const existingSlots = prev[dateKey]?.[selectedState] || [];
                            const updatedSlots = existingSlots.some(
                              (s) => formatTimeTo24(s) === slotStart
                            )
                              ? existingSlots.filter((s) => formatTimeTo24(s) !== slotStart)
                              : [...existingSlots, slotStart];

                            return {
                              ...prev,
                              [dateKey]: {
                                ...(prev[dateKey] || {}),
                                [selectedState]: updatedSlots,
                              },
                            };
                          });
                        }}
                      >
                        <span>{slot}</span>
                        {/* {isSelectedForOtherState && (
                          <span className="text-[10px] text-gray-500 mt-1">
                            {selectedStateLabel}
                          </span>
                        )} */}
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          );
        })}

        <div className="flex justify-end mt-6">
          <button
            type="submit"
            className="px-6 py-2 bg-[#034A3D] text-white rounded-md"
            disabled={isSubmitting || !isValid}
          >
            Submit
          </button>
        </div>
      </form>
    </main>
  );
}
