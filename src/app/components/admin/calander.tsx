'use client';

import React, { useState, useEffect } from 'react';
import { Calendar } from '@fullcalendar/core';
import dayGridPlugin from '@fullcalendar/daygrid';
import timeGridPlugin from '@fullcalendar/timegrid';
import interactionPlugin from '@fullcalendar/interaction';
import { useAppSelector, useAppDispatch } from '@/src/hooks/hooks';
import { fetchAdminAppointment } from '@/src/store/admindashboardSlice';
import { fetchAppointments } from "@/src/store/appointmentSlice";
import { useRouter } from 'next/navigation';
import { stat } from 'fs';
import { date } from 'zod';
import { capitalizeFirstLetter } from '@/src/utils/capitalize';

// Helper: Convert 12-hour time to 24-hour format (e.g., "02:30 PM" => "14:30:00")
function convertTo24Hour(time12h: string): string {
  const [time, modifier] = time12h.trim().split(' ');
  let [hours, minutes] = time.split(':').map(Number);

  if (modifier === 'PM' && hours < 12) hours += 12;
  if (modifier === 'AM' && hours === 12) hours = 0;

  return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:00`;
}

export default function CalendarPage({ fillterData }: { fillterData: any}) {
  // console.log(filters);
  function toTitleCase(str:any) {
  return str
    .toLowerCase()
    .split(' ')
    .map((word:any) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}

  const [calendar, setCalendar] = useState<Calendar | null>(null);
  // const { appointments }: any = useAppSelector((state) => state.appointments);
  const dispatch = useAppDispatch();
  const router=useRouter();
  // useEffect(() => {
    
  //     dispatch(fetchAppointments({ ...filter, page: 1, limit: 100 }));
 
  // }, [dispatch]);
const appointments = JSON.parse(fillterData)
console.log(appointments);
  useEffect(() => {
    if (!Array.isArray(appointments?.data) || appointments.data.length === 0) return;

    const calendarEl = document.getElementById('calendar');
    if (calendarEl && !calendar) {
      const events = appointments.data.map((appointment: any) => {
        try {
          console.log(appointment);
          const parsed = JSON.parse(appointment.appointment);
          const id=appointment._id;
          const [day, month, year] = parsed.date.split('-');
          const isoDate = `${year}-${month}-${day}`;
          const time = convertTo24Hour(parsed.time);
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


          const start = `${isoDate}T${time}`;
          const status= appointment.status;
         const doctor =capitalizeFirstLetter(appointment?.doctor?.name) ;
         const date=parsed.date;
             console.log(date)
          const patientName = capitalizeFirstLetter(appointment.user.first_name) + ' ' + capitalizeFirstLetter(appointment.user.last_name);
          return {
            id:id,
            title: parsed.cardName,
            start,
            description: parsed.cardDescription,
            time: parsed.time,
            color: '#034A3D',
            textColor: '#ffffff',
            status: status,
            doctor:doctor,
            patientName:patientName,
            dates:date,
            timeRange:timeRange,
          };
        } catch (error) {
          console.error('Invalid appointment format:', error);
          return null;
        }
      }).filter(Boolean);
      
//  dispatch(fetchAppointments({ ...filter, page: 1, limit: 100 }));
      const newCalendar = new Calendar(calendarEl, {
        plugins: [dayGridPlugin, timeGridPlugin, interactionPlugin],
        initialView: 'dayGridMonth',
        timeZone: 'local',
        headerToolbar: {
          left: 'prev,next today',
          center: 'title',
          right: 'dayGridMonth,timeGridWeek,timeGridDay'
        },
        events,
        eventContent: function (arg) {
          const title = arg.event.title;
          const time = arg.event.extendedProps.time || '';
          const description = arg.event.extendedProps.description || '';
          const Status = arg.event.extendedProps.status || '';
          const doctor=arg.event.extendedProps.doctor || '';
          const date=arg.event.extendedProps.date || '';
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
            <div style="font-size: 0.7rem; color: #e0e0e0;">Status: ${Status}</div>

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
  modal.style.position = 'fixed';
  // modal.style.zIndex = '100';
   modal.style.zIndex = '9999';
  modal.style.backgroundColor = 'rgba(255, 255, 255, 0.95)';
  modal.className = 'border border-gray-300 rounded-lg shadow-xl p-2 text-sm text-black z-50';

  modal.innerHTML = `
    <h3 class="text-base mb-2"><span class="font-bold">Card:</span><span class="text-sm ms-2">${info.event.title || "N/A"}</span></h3>
    <p class="text-base mb-2"><span class="font-bold">Patient Name:</span><span class="text-sm ms-2">${info.event.extendedProps.patientName || "N/A"}</span></p>
          <p class="text-base mb-2"><span class="font-bold">Doctor Name:</span><span class="text-sm ms-2 ">${info.event.extendedProps.doctor || "N/A"}</span></p>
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

    <h5 class="text-base mb-2"><span class="font-bold">Time:</span><span class="text-sm ms-2">${info.event.extendedProps.timeRange || "N/A"}</span></h5>
    <p class="text-base mb-2"><span class="font-bold">Status:</span><span class="text-sm ms-2">${info.event.extendedProps.status || "N/A"}</span></p>
  `;

  const rect = info.el.getBoundingClientRect();
  document.body.appendChild(modal);

  // After appending, get modal dimensions:
  const modalRect = modal.getBoundingClientRect();

  // Center modal horizontally relative to event element:
  const left = rect.left + (rect.width / 2) - (modalRect.width / 2);
  const top = rect.bottom + 10; // 10px below the event element

  // Prevent modal from going off screen left or right:
  const clampedLeft = Math.max(10, Math.min(left, window.innerWidth - modalRect.width - 10));

  modal.style.top = `${top}px`;
  modal.style.left = `${clampedLeft}px`;
},


eventMouseLeave: function () {
  const modal = document.getElementById('event-hover-modal');
  if (modal) modal.remove();
},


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
        <div id="calendar" className="calendar-custom-style" />
      </div>
    </div>
  );
}
