'use client';
import moment from 'moment';
import { useEffect, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { toast } from 'react-toastify';
import { format, isAfter, parse, eachDayOfInterval } from 'date-fns';
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';
import {
  AddDoctorSlots,
  getStates,
  GetdoctorAvailability,
  SlotsDays
} from '@/src/app/service/config.service';

export default function EditAvailabilityDoctor() {
  const { id }: any = useParams();
  const [loading, setLoading] = useState(false);
  const router = useRouter();
  const [weekDayTimes, setWeekDayTimes] = useState<Map<string, [string, string]>>(new Map());
  const [openDay, setOpenDay] = useState<string | null>(null);
  const [location, setLocation] = useState<string[]>([]);
  const [startDate, setStartDate] = useState<Date | null>(null);
  const [endDate, setEndDate] = useState<Date | null>(null);
  const [selectedStates, setSelectedStates] = useState<string[]>([]);
  const [allDates, setAllDates] = useState<string[]>([]);
  const [holidayTimes, setHolidayTimes] = useState<Map<string, [string, string]>>(new Map());
const [weekdayTimesChanged, setWeekdayTimesChanged] = useState(false);
const [weekDayBreaks, setWeekDayBreaks] = useState<Map<string, [string, string]>>(new Map());


  const isWeekday = (date: Date) => {
    const day = date.getDay();
    return day !== 0 && day !== 6;
  };
const isDayOff = (date: Date): boolean => {
  const dayAbbr = format(date, 'eee'); // e.g., 'Mon'
  const time = weekDayTimes.get(dayAbbr);
  return !time || (!time[0] && !time[1]); // it's off if no time set
};


  const getTomorrow = () => {
    const today = new Date();
    return new Date(today.getFullYear(), today.getMonth(), today.getDate() + 1);
  };

  const timeStringToMinutes = (timeStr: string) => {
    if (!timeStr) return 0;
    const [time, modifier] = timeStr.split(' ');
    let [hours, minutes] = time.split(':').map(Number);

    if (modifier === 'PM' && hours !== 12) hours += 12;
    if (modifier === 'AM' && hours === 12) hours = 0;

    return hours * 60 + minutes;
  };

  const minutesToTimeString = (totalMins: number) => {
    let hours = Math.floor(totalMins / 60);
    let minutes = totalMins % 60;
    const ampm = hours >= 12 ? 'PM' : 'AM';
    hours = hours % 12;
    if (hours === 0) hours = 12;
    return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')} ${ampm}`;
  };

  const generateStartTimeOptions = () => {
    const times: string[] = [];
    const start = 8 * 60;
    const end = 16 * 60 + 45;
    for (let mins = start; mins <= end; mins += 15) {
      times.push(minutesToTimeString(mins));
    }
    return times;
  };

  const generateEndTimeOptions = (startTime: string) => {
    const times: string[] = [];
    if (!startTime) return times;
    let startMins = timeStringToMinutes(startTime) + 15;
    const end = 17 * 60;
    for (let mins = startMins; mins <= end; mins += 15) {
      times.push(minutesToTimeString(mins));
    }
    return times;
  };
const handleHolidayToggle:any = (date: Date) => {
  const formatted = format(date, 'dd-MM-yyyy');
  const updatedMap = new Map(holidayTimes);

  if (updatedMap.has(formatted)) {
    updatedMap.delete(formatted);  // Remove holiday if already present
  } else {
    const dayAbbr = format(date, 'eee');  // e.g. 'Mon'
    const weekdayTime = weekDayTimes.get(dayAbbr) || ['08:00 AM', '08:00 PM'];
    // Set holiday time exactly equal to weekday time to mark full day
    updatedMap.set(formatted, [...weekdayTime]);
  }

  setHolidayTimes(updatedMap);
};

useEffect(() => {
  const allDays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  const updatedMap = new Map(weekDayTimes);

  allDays.forEach(day => {
    if (!updatedMap.has(day)) {
      updatedMap.set(day, ['08:00 AM', '08:00 PM']); // Or ['', ''] if you prefer empty by default
    }
  });

  setWeekDayTimes(updatedMap);
}, []);


useEffect(() => {
  const fetchData = async () => {
    try {
     const statesRes = await getStates();
const statesLowercase = statesRes.data[0].states.map((state: string) =>
  state.toLowerCase()
);
setLocation(statesLowercase);
console.log('Available States:', statesLowercase);

      const availabilityRes = await GetdoctorAvailability(id);
      const existing = availabilityRes.data;
      console.log('Existing Availability:', existing.days.map((d: any) => d.day));
    console.log('Existing Availability time', existing.days.map((d: any) => d.off ? 'Off' : d.time.join(' - ')));
      if (existing) {

        const backendStates = Array.isArray(existing.states)
          ? existing.states.map((s: string) => s.trim().toLowerCase())
          : [existing.states.trim().toLowerCase()];
          //console.log('Backend States:', backendStates);

        setSelectedStates(prev => {
  const backendStates = Array.isArray(existing.states)
    ? existing.states.map((s: string) => s.trim().toLowerCase())
    : [existing.states.trim().toLowerCase()];
  // Merge backend states with what the user already selected
  return Array.from(new Set([...prev, ...backendStates]));
});

        // const parsedStart = parse(existing.start_date, 'dd-MM-yyyy', new Date());
        // const parsedEnd = parse(existing.end_date, 'dd-MM-yyyy', new Date());
        // setStartDate(parsedStart);
        // setEndDate(parsedEnd);
        
       setStartDate(prev=> prev ||  parse(existing.start_date, 'dd-MM-yyyy', new Date()));
        setEndDate(prev=> prev ||  parse(existing.end_date, 'dd-MM-yyyy', new Date()));
        // Set weekday times first
      // Set weekday times first
// Set weekday times and break times
const weekDayMap = new Map<string, [string, string]>();
const breakTimeMap = new Map<string, [string, string]>();

if (Array.isArray(existing.days)) {
  existing.days.forEach((day: any) => {
    const isOff = day.off || !day.time || day.time.length !== 2;
    weekDayMap.set(day.day, isOff ? ['', ''] : [day.time[0], day.time[1]]);

    // Include break times if present
    if (day.break_start_time && day.break_end_time) {
      breakTimeMap.set(day.day, [day.break_start_time, day.break_end_time]);
    } else {
      breakTimeMap.set(day.day, ['', '']);
    }
  });
}

setWeekDayTimes(weekDayMap);
setWeekDayBreaks(breakTimeMap);



        // Now set holiday times *after* weekDayTimes is set
        if (Array.isArray(existing.holidays)) {
          const holidayMap = new Map<string, [string, string]>();
          existing.holidays.forEach((holiday: any) => {
            // Use the holiday time if provided, else fallback to weekday time
            if (holiday.time && holiday.time.length === 2) {
              holidayMap.set(holiday.date, [holiday.time[0], holiday.time[1]]);
            } else {
              const dayAbbr = format(parse(holiday.date, 'dd-MM-yyyy', new Date()), 'eee');
              
              const fallback = weekDayMap.get(dayAbbr) || ['08:00 AM', '08:00 PM'];
              holidayMap.set(holiday.date, [...fallback]);
            }
          });
          setHolidayTimes(holidayMap);
        }
      }
    } catch (error) {
      console.error('Error fetching data:', error);
    }
  };

  fetchData();
}, [id]);


function filterTimesExcludeBreak(times: string[], breakStart: string, breakEnd: string): string[] {
  if (!breakStart || !breakEnd) return times;

  const breakStartMins = timeStringToMinutes(breakStart);
  const breakEndMins = timeStringToMinutes(breakEnd);

  return times.filter(time => {
    const mins = timeStringToMinutes(time);
    // exclude times that fall inside the break interval (inclusive)
    return mins < breakStartMins || mins >= breakEndMins;
  });
}


  useEffect(() => {
    if (startDate && endDate && !isAfter(startDate, endDate)) {
      const dates = eachDayOfInterval({ start: startDate, end: endDate }).map(date =>
        format(date, 'dd-MM-yyyy')
      );
      setAllDates(dates);
    } else {
      setAllDates([]);
    }
  }, [startDate, endDate]);

// useEffect(() => {
//   if (location.length > 0) {
//     setSelectedStates(location);
//   }
// }, [location]);


  const handleSubmit = async () => {
    if (!startDate || !endDate) {
      toast.error('Please select start and end dates.');
      return;
    }

   const validSelectedStates = selectedStates.filter(
  (state) => state && location.includes(state)
);

if (validSelectedStates.length === 0) {
  toast.error('Please select at least one valid state.');
  return;
}

    if (isAfter(startDate, endDate)) {
      toast.error('Start date cannot be after end date.');
      return;
    }

// Prepare default weekday data
const slotsDaysPayload = {
  doc_id: id,
  days: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => {
    const time = weekDayTimes.get(day) || ['08:00 AM', '08:00 PM'];
    const breakTime = weekDayBreaks.get(day) || ['', ''];
    const isOff = !time[0] || !time[1];

    return {
      day,
      time: isOff ? [] : time,
      ...(isOff && { off: true }),
      break_start_time: breakTime[0],
      break_end_time: breakTime[1]
    };
  }),
};


const break_times = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => {
  const breakTime = weekDayBreaks.get(day) || ['', ''];
  return {
    day,
    break_start_time: breakTime[0],
    break_end_time: breakTime[1],
  };
});


    // for (const [day, [start, end]] of weekDayTimes.entries()) {
    //   if (!start || !end) {
    //     toast.error(`Please select start and end time for ${day}.`);
    //     return;
    //   }
    //   if (timeStringToMinutes(end) <= timeStringToMinutes(start)) {
    //     toast.error(`End time must be after start time for ${day}.`);
    //     return;
    //   }
    // }

    // for (const [date, [start, end]] of holidayTimes.entries()) {
    //   if (!start || !end) {
    //     toast.error(`Please select start and end time for holiday: ${date}`);
    //     return;
    //   }
    //   if (timeStringToMinutes(end) <= timeStringToMinutes(start)) {
    //     toast.error(`Holiday end time must be after start time for ${date}`);
    //     return;
    //   }
    // }

 const holidayAvailability = Array.from(holidayTimes.entries())
  .filter(([_, [start, end]]) => start && end)
  .map(([date, [start, end]]) => {
    const dayAbbr = format(parse(date, 'dd-MM-yyyy', new Date()), 'eee');
    const weekdayRange = weekDayTimes.get(dayAbbr) || ['08:00 AM', '08:00 PM'];
    const isFullDay = start === weekdayRange[0] && end === weekdayRange[1];

    return {
      date,
      time: [start, end],
      ...(isFullDay && { full_day: true }),
    };
  });



const availability = selectedStates.map(state => {
  const entry: any = {
    start_date: format(startDate, 'dd-MM-yyyy'),
    end_date: format(endDate, 'dd-MM-yyyy'),
    state,
    days: ['Sun','Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => {
      const time = weekDayTimes.get(day) || ['08:00 AM', '08:00 PM'];
      const start = time[0] || '08:00 AM';
      const end = time[1] || '08:00 PM';
      return { day, time: [start, end] };
    }),
  };

  if (holidayAvailability.length > 0) {
    entry.holidays = holidayAvailability;
  }

  return entry;
});



    try {
       setLoading(true);
       console.log('Submitting Availability:', availability);
        await SlotsDays(slotsDaysPayload);
   await AddDoctorSlots({
  doc_id: id,
  availability,
  days: slotsDaysPayload.days,
  break_times, // 👈 Include break times as separate key
});

      toast.success('Availability updated successfully');
      router.push('/doctors');
    } catch (error) {
      setLoading(false);
      console.error('Error updating availability:', error);
      toast.error('Failed to update availability.');
    }
   
  };

  const generateTimeOptions = (startMins: number, endMins: number, step: number = 15): string[] => {
  const times: string[] = [];
  for (let mins = startMins; mins <= endMins; mins += step) {
    times.push(minutesToTimeString(mins));
  }
  return times;
};


  return (
    <main className="flex-1 w-full p-6">
      <h1 className="text-2xl font-bold mb-6">Update Doctor Availability</h1>
      <div className="max-w-full bg-white p-6 rounded shadow-md space-y-6">

        {/* Weekday availability */}
   {/* Weekday availability */}
{/* Weekday availability */}


<div className="grid grid-cols-7 gap-4 w-full">
  {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((day, index) => {
    const defaultTime: [string, string] = ['08:00 AM', '08:00 PM'];
    const timeSlot = weekDayTimes.get(day) || defaultTime;
    const isDayOff = !timeSlot[0] && !timeSlot[1]; // Check if it's off (no start and end time)

    const handleTimeChange = (type: 'start' | 'end', value: string) => {
      const updatedMap = new Map(weekDayTimes);
      const current = updatedMap.get(day) || ['08:00 AM', '08:00 PM'];

      if (type === 'start') {
        updatedMap.set(day, [value, current[1]]);
        if (current[1] && timeStringToMinutes(current[1]) <= timeStringToMinutes(value)) {
          updatedMap.set(day, [value, '']);
        }
      } else {
        updatedMap.set(day, [current[0], value]);
      }

      setWeekDayTimes(updatedMap);
      setWeekdayTimesChanged(true); // Mark the times as changed
    };

const preparePayload:any= (
  map: Map<string, [string, string]>,
  breakMap: Map<string, [string, string]>
) => {
  const allDays = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

  const days = allDays.map(day => {
    const time = map.get(day) || ['08:00 AM', '08:00 PM'];
    const breakTime = breakMap?.get(day) || ['', ''];
    const isOff = !time[0] || !time[1];

   return {
    day,
    time: isOff ? [] : time,
    ...(isOff && { off: true }),
    break_start_time: isOff ? '' : breakTime[0] || '',
    break_end_time: isOff ? '' : breakTime[1] || ''
  };
  });

  return { days, doc_id: id };
};


const handleToggleDay = async (day: string, turnOn: boolean) => {
  const updatedTimes = new Map(weekDayTimes);
  const updatedBreaks = new Map(weekDayBreaks);

  if (turnOn) {
    // Turn ON: Set default working hours and reset break time
    updatedTimes.set(day, ['08:00 AM', '08:00 PM']);
    updatedBreaks.set(day, ['12:00 PM', '01:00 PM']); // optional: set default break
  } else {
    // Turn OFF: Clear working hours and break times
    updatedTimes.set(day, ['', '']);
    updatedBreaks.set(day, ['', '']);
  }

  setWeekDayTimes(updatedTimes);
  setWeekDayBreaks(updatedBreaks);
  setWeekdayTimesChanged(true);

  // Prepare payload
  const slotsDaysPayload = {
    doc_id: id,
    days: ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(d => {
      const time = updatedTimes.get(d) || ['08:00 AM', '08:00 PM'];
      const breakTime = updatedBreaks.get(d) || ['', ''];
      const isOff = !time[0] || !time[1];

      return {
        day: d,
        time: isOff ? [] : time,
        ...(isOff && { off: true }),
        break_start_time: isOff ? '' : breakTime[0],
        break_end_time: isOff ? '' : breakTime[1]
      };
    }),
  };

  await SlotsDays(slotsDaysPayload);
};






    return (
      <div key={index} className="border border-[#034A3D] bg-[#034A3D] text-white rounded text-center p-2">
        <p className="text-2xl mt-2">{day}</p>

        {/* Time slots */}
        <div className="mt-3 space-y-2">
          <div>
            <label className="block text-sm">Start Time</label>
            <select
              className="w-full border rounded px-2 py-1 bg-[#034A3D] text-white"
              value={timeSlot[0]}
              onChange={(e) => handleTimeChange('start', e.target.value)}
              disabled={isDayOff}
            >
              <option value="">Select</option>
              {generateTimeOptions(8 * 60, 19 * 60 + 45).map((time) => (
                <option key={time} value={time}>{time}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm">End Time</label>
            <select
              className="w-full border rounded px-2 py-1 bg-[#034A3D] text-white"
              value={timeSlot[1]}
              onChange={(e) => handleTimeChange('end', e.target.value)}
              disabled={isDayOff || !timeSlot[0]}
            >
              <option value="">Select</option>
              {generateTimeOptions(timeStringToMinutes(timeSlot[0]) + 15, 20 * 60).map((time) => (
                <option key={time} value={time}>{time}</option>
              ))}
            </select>
          </div>
        </div>
{/* Break Time */}
<div className="mt-3 space-y-2">
  <div>
    <label className="block text-sm">Break Start</label>
    <select
      className="w-full border rounded px-2 py-1 bg-[#034A3D] text-white"
      value={weekDayBreaks.get(day)?.[0] || ''}
      onChange={(e) => {
        const updatedBreaks = new Map(weekDayBreaks);
        const current = updatedBreaks.get(day) || ['', ''];
        updatedBreaks.set(day, [e.target.value, current[1]]);
        setWeekDayBreaks(updatedBreaks);
        setWeekdayTimesChanged(true);
      }}
      disabled={isDayOff}
    >
      <option value="">Select</option>
      {generateTimeOptions(8 * 60, 19 * 60).map((time) => (
        <option key={time} value={time}>{time}</option>
      ))}
    </select>
  </div>
  <div>
    <label className="block text-sm">Break End</label>
    <select
      className="w-full border rounded px-2 py-1 bg-[#034A3D] text-white"
      value={weekDayBreaks.get(day)?.[1] || ''}
      onChange={(e) => {
        const updatedBreaks = new Map(weekDayBreaks);
        const current = updatedBreaks.get(day) || ['', ''];
        updatedBreaks.set(day, [current[0], e.target.value]);
        setWeekDayBreaks(updatedBreaks);
        setWeekdayTimesChanged(true);
      }}
      disabled={isDayOff || !weekDayBreaks.get(day)?.[0]}
    >
      <option value="">Select</option>
      {generateTimeOptions(
        weekDayBreaks.get(day)?.[0]
          ? timeStringToMinutes(weekDayBreaks.get(day)![0]) + 15
          : 8 * 60,
        20 * 60
      ).map((time) => (
        <option key={time} value={time}>{time}</option>
      ))}
    </select>
  </div>
</div>

     {/* Toggle Button */}
<div className="mt-4 flex items-center justify-center">
  <span className="mr-3 text-sm font-medium">
    {isDayOff ? 'Off' : ' On'}
  </span>
  <button
    onClick={() => handleToggleDay(day, isDayOff)}
    type="button"
    className={`relative inline-flex items-center h-6 rounded-full w-11 transition-colors duration-300 ease-in-out
      ${isDayOff ? 'bg-red-500' : 'bg-green-500'}
    `}
  >
    <span
      className={`inline-block w-4 h-4 transform bg-white rounded-full transition-transform duration-300 ease-in-out
        ${isDayOff ? 'translate-x-1' : 'translate-x-6'}
      `}
    />
  </button>
</div>




      </div>
    );
  })}
</div>



        {/* Date pickers */}
        <div className="flex space-x-4">
          <div className="flex-1">
            <label className="block text-sm font-medium text-gray-600">Start Date</label>
            <DatePicker
              selected={startDate}
              onChange={(date: any) => setStartDate(date)}
              // minDate={getTomorrow()}
               minDate={new Date()} 
            //  filterDate={(date: Date) => {
            //  const day = date.getDay();
            // return   !isDayOff(date); 
            //     }}
              className="w-full py-2 px-3 border rounded-md"
              dateFormat="MM/dd/yyyy"
              placeholderText="mm-dd-yyyy"
            />
          </div>
          <div className="flex-1">
            <label className="block text-sm font-medium text-gray-600">End Date</label>
            <DatePicker
              selected={endDate}
              onChange={(date: any) => setEndDate(date)}
              // minDate={getTomorrow()}
              minDate={new Date()}
            //   filterDate={(date: Date) => {
            //  const day = date.getDay();
            // return   !isDayOff(date); 
            //     }}
              className="w-full py-2 px-3 border rounded-md"
             dateFormat="MM/dd/yyyy"
              placeholderText="mm-dd-yyyy"
              
            />
          </div>
        </div>

        {/* State selector */}
        <div>
          <label className="block text-sm font-medium text-gray-600">State</label>
          <div className="flex flex-col max-h-40 overflow-y-auto border rounded p-2">
            {location.map((state) => (
              <label key={state} className="inline-flex items-center mb-1">
                <input
                  type="checkbox"
                  value={state}
                  checked={selectedStates.includes(state)}
                 onChange={(e) => {
    const checked = e.target.checked;
    setSelectedStates((prev) =>
      checked ? [...prev, state] : prev.filter((s) => s !== state)
    );
  }}
                  className="mr-2"
                />
                {state.charAt(0).toUpperCase() + state.slice(1).toLowerCase()}
              </label>
            ))}
          </div>
        </div>

        {/* Holiday date and time picker */}
       {startDate && endDate &&  (
          <div>
            <label className="block text-sm font-medium text-gray-600 mb-1">Select Holidays</label>
           <DatePicker
  inline
  minDate={startDate}
  maxDate={endDate}
 filterDate={(date: Date) => {
             const day = date.getDay();
            return   !isDayOff(date); 
                }}
  onChange={handleHolidayToggle}
  dayClassName={(date: Date) => {
    const formatted = format(date, 'dd-MM-yyyy');
    return holidayTimes.has(formatted)
      ? 'bg-green-500 text-white rounded-full'
      : '';
  }}
/>

{Array.from(holidayTimes.entries()).map(([date, [startTime, endTime]]) => {
  const dayAbbr = format(parse(date, 'dd-MM-yyyy', new Date()), 'eee');
  const weekdayRange = weekDayTimes.get(dayAbbr) || ['08:00 AM', '08:00 PM'];
  const breakTimes = weekDayBreaks.get(dayAbbr) || ['', ''];
  const breakStart = breakTimes[0];
  const breakEnd = breakTimes[1];

  const isFullDay = startTime === weekdayRange[0] && endTime === weekdayRange[1];

  const handleTimeChange = (type: 'start' | 'end', value: string) => {
    const updatedMap = new Map(holidayTimes);
    const current = updatedMap.get(date) || ['', ''];

    if (type === 'start') {
      updatedMap.set(date, [value, current[1]]);
      if (current[1] && timeStringToMinutes(current[1]) <= timeStringToMinutes(value)) {
        updatedMap.set(date, [value, '']);
      }
    } else {
      updatedMap.set(date, [current[0], value]);
    }

    setHolidayTimes(updatedMap);
  };

  const handleFullDayToggle = (checked: boolean) => {
    const updatedMap = new Map(holidayTimes);
    if (checked) {
      updatedMap.set(date, [...weekdayRange]);
    } else {
      updatedMap.set(date, ['', '']);
    }
    setHolidayTimes(updatedMap);
  };

  const minTime = timeStringToMinutes('08:00 AM');  // fixed start of day
  const maxTime = timeStringToMinutes('08:00 PM');  // fixed end of day

  // Generate start options and filter break times out
  const rawStartOptions = generateTimeOptions(minTime, maxTime - 15);
  const filteredStartOptions = filterTimesExcludeBreak(rawStartOptions, breakStart, breakEnd);

  // Generate end options based on start time and filter break times out
  const startMinutes = timeStringToMinutes(startTime);
  let rawEndOptions = generateTimeOptions(startMinutes, maxTime);

  if (endTime && !rawEndOptions.includes(endTime)) {
    rawEndOptions = [...rawEndOptions, endTime];
    rawEndOptions.sort((a, b) => timeStringToMinutes(a) - timeStringToMinutes(b));
  }
  const filteredEndOptions = filterTimesExcludeBreak(rawEndOptions, breakStart, breakEnd);
const inputDate = date; 
const [dd, mm, yyyy] = inputDate.split("-");
const converted = `${mm}-${dd}-${yyyy}`;

console.log(converted); 

  return (
    <div key={date} className="mb-4">
      <div className="flex items-center justify-between">
        <span className="font-medium text-gray-700">{converted}</span>
        <label className="flex items-center gap-2 text-sm text-gray-600">
          <input
            type="checkbox"
            checked={isFullDay}
            onChange={(e) => handleFullDayToggle(e.target.checked)}
          />
          Full Day
        </label>
      </div>

      {!isFullDay && (
        <div className="flex flex-col sm:flex-row gap-4 mt-2">
          <div>
            <label className="block text-sm text-gray-600 mb-1">Start Time</label>
            <select
              value={startTime}
              onChange={(e) => handleTimeChange('start', e.target.value)}
              className="border px-3 py-1 rounded-md"
            >
              <option value="">Select start time</option>
              {filteredStartOptions.map((time) => (
                <option key={time} value={time}>{time}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm text-gray-600 mb-1">End Time</label>
            {(() => {
  // Get break times for this day abbreviation
  const breakTimes = weekDayBreaks.get(dayAbbr) || ['', ''];
  const breakStart = breakTimes[0];
  const breakEnd = breakTimes[1];

  // Calculate min end time = startTime + 15 min
  const startMinutes = timeStringToMinutes(startTime);
  const minEndMinutes = startMinutes + 15;

  // Generate raw end time options from minEndMinutes to maxTime
  let rawEndOptions = generateTimeOptions(minEndMinutes, maxTime);

  // Add current endTime if missing and not empty (for controlled component consistency)
  if (endTime && !rawEndOptions.includes(endTime)) {
    rawEndOptions = [...rawEndOptions, endTime];
    rawEndOptions.sort((a, b) => timeStringToMinutes(a) - timeStringToMinutes(b));
  }

  // Filter out break times
  const filteredEndOptions = filterTimesExcludeBreak(rawEndOptions, breakStart, breakEnd);

  return (
    <select
      value={endTime}
      onChange={(e) => handleTimeChange('end', e.target.value)}
      className="border px-3 py-1 rounded-md"
      disabled={!startTime}
    >
      <option value="">Select end time</option>
      {filteredEndOptions.map((time) => (
        <option key={time} value={time}>{time}</option>
      ))}
    </select>
  );
})()}
          </div>
        </div>
      )}
    </div>
  );
})}



          </div>
        )}

        {/* Submit button */}
        <div className="flex justify-end">
          <button
  onClick={handleSubmit}
  className="px-6 py-2 bg-[#034A3D] text-white rounded-md flex items-center justify-center min-w-[180px]"
  disabled={loading}
>
  {loading ? (
    <span className="flex items-center">
      <svg className="animate-spin h-5 w-5 mr-2 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.372 0 0 5.373 0 12h4z" />
      </svg>
      Updating...
    </span>
  ) : (
    'Update Availability'
  )}
</button>

        </div>
      </div>
    </main>
  );
}