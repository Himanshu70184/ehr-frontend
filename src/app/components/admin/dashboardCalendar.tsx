'use client';

import React, { useState, useEffect } from 'react';
import { Calendar } from '@fullcalendar/core';
import dayGridPlugin from '@fullcalendar/daygrid';
import timeGridPlugin from '@fullcalendar/timegrid';
import interactionPlugin from '@fullcalendar/interaction';
import { useAppSelector, useAppDispatch } from '@/src/hooks/hooks';
import Cookies from 'js-cookie';
import  {fetchAdminAppointment} from "@/src/store/admindashboardSlice";

import { useRouter } from 'next/navigation';

export default function CalendarPage() {
  const [calendar, setCalendar] = useState<Calendar | null>(null);
  const [appointments, setAppointments] = useState<any[]>([]);
  const [isAdmin, setIsAdmin] = useState<boolean>(false);
const {dashboardAppointment}:any=useAppSelector((state)=>state.adminAppointmentReducer);
console.log(dashboardAppointment);
  const dispatch = useAppDispatch();
  const router = useRouter();

  // Load user appointments
  useEffect(() => {
   
      dispatch(fetchAdminAppointment());

    
  }, [dispatch]);

  // Convert 12-hour time to 24-hour format
  const convertTo24Hour = (timeStr: string) => {
    const [time, modifier] = timeStr.trim().split(' ');
    let [hours, minutes] = time.split(':').map(Number);

    if (modifier === 'PM' && hours < 12) hours += 12;
    if (modifier === 'AM' && hours === 12) hours = 0;

    return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}:00`;
  };





  // Format appointments
  useEffect(() => {
  
      const parsedAppointments =  dashboardAppointment?.data?.map((item: any) => {
   
          try {
            const id = item?._id;
            console.log("itemsss",item);
            const parsed = JSON.parse(item.appointment);
            console.log("parsed",parsed);
            const [day, month, year] = parsed.date.split('-');
            const isoDate = `${year}-${month}-${day}`;
            const isoTime = convertTo24Hour(parsed.time);
            const dateTimeString = `${isoDate}T${isoTime}`;
            const Status =item?.status;
              const patientName = (item?.user?.first_name + ' ' + item?.user?.last_name);
             const doctor = (item?.doctor?.name); 
             const startTime12h = parsed.time;
const [timePart, modifier] = startTime12h.trim().split(' ');
let [hours, minutes] = timePart.split(':').map(Number);

// Add 15 minutes
minutes += 15;
if (minutes >= 60) {
  minutes -= 60;
  hours += 1;
}
if (hours > 12) hours -= 12;
if (hours === 0) hours = 12;

const endTime12h = `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')} ${modifier}`;
const timeRange = `${startTime12h} - ${endTime12h}`;
  const date=parsed.date;
//  console.log(parsed.time)
            return {
              id,
              title: parsed.cardName,
              start: dateTimeString,
              time: parsed.time,
              description: parsed.cardDescription,
              status: Status,
              color: '#034A3D',
              patientName:patientName,
               doctor:doctor,
               timeRange:timeRange,
               dates:date,
            };
           
          } catch (err) {
            console.error('Failed to parse appointment:', err);
            return null;
          }
        })
        .filter(Boolean);

      setAppointments(parsedAppointments);
    
  }, [dashboardAppointment]);

  // Initialize FullCalendar
   useEffect(() => {
    const calendarEl = document.getElementById('calendar');

    if (calendarEl) {
     
        const newCalendar = new Calendar(calendarEl as HTMLElement, {
          plugins: [dayGridPlugin, timeGridPlugin, interactionPlugin],
          initialView: 'dayGridMonth',
          headerToolbar: {
            left: 'prev,next today',
            center: 'title',
            right: 'dayGridMonth,timeGridWeek,timeGridDay',
          },
          events: appointments?.map((appt) => ({
            ...appt,
            extendedProps: {
              time: appt.time,
              description: appt.description,
              status: appt.status,
              patientName: appt.patientName,
              doctor: appt.doctor,
              dates: appt.dates,
              timeRange: appt.timeRange,
            },
          })),
          eventContent: function (arg) {
            const title = arg.event.title;
            const time = arg.event.extendedProps.time || '';
            const description = arg.event.extendedProps.description || '';
            const status = arg.event.extendedProps.status || '';

            return {
            html: `
              <div style="
                background-color: #034A3D;
                color: white;
                padding: 6px;
                border-radius: 4px;
                font-size: 0.75rem;
                line-height: 1.3;
                margin-bottom: 4px;
                box-shadow: 0 1px 3px rgba(0,0,0,0.1);
                overflow: hidden;
              ">
                <strong style="display:block; font-size: 0.8rem;">${title}</strong>
                <div>${time}</div>
                <div style="font-size: 0.7rem; color: #e0e0e0;">${description}</div>
            <div style="font-size: 0.7rem; color: #e0e0e0;">Status: ${status}</div>

              </div>
            `
          };
          },
          eventClick: function (info) {
          console.log("hell",info.event.extendedProps._id)
              const modal = document.getElementById('event-hover-modal');
  if (modal) modal.remove();
          info.jsEvent.preventDefault(); // Optional: prevents page refresh
          const id = info.event.id;
          if (id) {
            router.push(`/appointments/${id}`);
          }
        },
          eventMouseEnter: function (info) {
            info.el.style.cursor = 'pointer';
            const existing = document.getElementById('event-hover-modal');
            if (existing) existing.remove();

            const modal = document.createElement('div');
            modal.id = 'event-hover-modal';
            modal.innerHTML = `
              <div style="background-color: rgba(255, 255, 255, 0.95);"
                   class="border border-gray-300 rounded-lg shadow-xl p-2 text-sm text-black z-50">
                <h3 class="text-base mb-2"><span class="font-bold">Card:</span> ${info.event.title}</h3>
                <p class="text-base mb-2"><span class="font-bold">Patient Name:</span> ${info.event.extendedProps.patientName}</p>
                <p class="text-base mb-2"><span class="font-bold">Doctor Name:</span> ${info.event.extendedProps.doctor}</p>
               <h5 class="text-base mb-2">
  <span class="font-bold">Date:</span>
  <span class="text-sm ms-2">
    ${
      info.event.extendedProps.dates
        ? (() => {
            const parts = info.event.extendedProps.dates.split('-'); // ["DD", "MM", "YYYY"]
            const dd = parts[0];
            const mm = parts[1];
            const yyyy = parts[2];
            return `${mm}-${dd}-${yyyy}`; // MM-DD-YYYY
          })()
        : "N/A"
    }
  </span>
</h5>

                <h5 class="text-base mb-2"><span class="font-bold">Time:</span> ${info.event.extendedProps.timeRange}</h5>
                <p class="text-base mb-2"><span class="font-bold">Status:</span> ${info.event.extendedProps.status}</p>
              </div>
            `;
            modal.style.position = 'fixed';
            modal.style.zIndex = '100';
            const rect = info.el.getBoundingClientRect();
            modal.style.top = `${rect.bottom + 10}px`;
            modal.style.left = `${rect.right + 10}px`;
            document.body.appendChild(modal);
          },
          eventMouseLeave: function () {
            const modal = document.getElementById('event-hover-modal');
            if (modal) modal.remove();
          },
          height: 'auto',
        });

        newCalendar.render();
        setCalendar(newCalendar);
      }

    return () => {
      if (calendar) {
        calendar.destroy();
        setCalendar(null);
      }
    };
  }, [appointments]);

  return (
 <div className="min-h-screen bg-gray-100 p-6">
      <div className="max-w-7xl mx-auto bg-white shadow-md rounded-lg p-6">
        <div id="calendar" className="calendar-custom-style custom-style-calender" />
      </div>
    </div>

  );
}
