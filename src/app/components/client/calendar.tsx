'use client';

import React, { useState, useEffect } from 'react';
import { Calendar } from '@fullcalendar/core';
import dayGridPlugin from '@fullcalendar/daygrid';
import timeGridPlugin from '@fullcalendar/timegrid';
import interactionPlugin from '@fullcalendar/interaction';
import { useAppSelector, useAppDispatch } from '@/src/hooks/hooks';
import { fetchAlluserAppoint } from '@/src/store/userAppointmentSlice';
import { useRouter } from 'next/navigation';

export default function CalendarPage({id}:any) {
  const [calendar, setCalendar] = useState<Calendar | null>(null);
  const [appointments, setAppointments] = useState<any[]>([]);
  const { user } :any= useAppSelector((state) => state.Userappointments);
  console.log(user?.data)
  const dispatch = useAppDispatch();
  const router = useRouter();

  // Load user appointments
  useEffect(() => {
   
      dispatch(fetchAlluserAppoint(id));

    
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
  
      const parsedAppointments = user?.data?.map((item: any) => {
        // const appointment = item.appointment;
          try {
            const id = item._id;
            const parsed = JSON.parse(item.appointment);
            const [day, month, year] = parsed.date.split('-');
            const isoDate = `${year}-${month}-${day}`;
            const isoTime = convertTo24Hour(parsed.time);
            const dateTimeString = `${isoDate}T${isoTime}`;
            const Status =item.status;
//  console.log(parsed.time)
            return {
              id,
              title: parsed.cardName,
              start: dateTimeString,
              time: parsed.time,
              description: parsed.cardDescription,
              status: Status,
              color: '#034A3D',
            };
           
          } catch (err) {
            console.error('Failed to parse appointment:', err);
            return null;
          }
        })
        .filter(Boolean);

      setAppointments(parsedAppointments);
    
  }, [user]);

  // Initialize FullCalendar
  useEffect(() => {
    const calendarEl = document.getElementById('calendar');

    if (calendarEl && appointments.length && !calendar) {
      const newCalendar = new Calendar(calendarEl, {
        plugins: [dayGridPlugin, timeGridPlugin, interactionPlugin],
        initialView: 'dayGridMonth',
        headerToolbar: {
          left: 'prev,next today',
          center: 'title',
          right: 'dayGridMonth,timeGridWeek,timeGridDay',
        },
        events: appointments.map((appt) => ({
          ...appt,
          extendedProps: {
            time: appt.time,
            description: appt.description,
            status: appt.status,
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
  info.jsEvent.preventDefault(); // Prevent default browser behavior
    const modal = document.getElementById('event-hover-modal');
  if (modal) modal.remove();
  const id = info.event.id;
  if (id) {
    router.push(`/my-appointments/${id}`);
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
      <h3 class="text-base mb-2"><span class="font-bold">Card:</span>
        <span class="text-sm font-hidden ms-2">${info.event.title}</span>
      </h3>
      <h5 class="text-base mb-2"><span class="font-bold">Time:</span>
        <span class="text-sm ms-2">${info.event.extendedProps.time}</span>
      </h5>
      <p class="text-base mb-2"><span class="font-bold">Status:</span>
        <span class="text-sm ms-2">${info.event.extendedProps.status}</span>
      </p>
    </div>
  `;

  modal.style.position = 'fixed';
  modal.style.zIndex = '100';

  const rect = info.el.getBoundingClientRect();
  document.body.appendChild(modal);

  // Calculate modal width after it's in the DOM
  const modalRect = modal.getBoundingClientRect();

  // Center horizontally over the event element
  const left = rect.left + (rect.width / 2) - (modalRect.width / 2);
  const top = rect.bottom + 10;

  // Prevent overflow left/right
  const clampedLeft = Math.max(10, Math.min(left, window.innerWidth - modalRect.width - 10));

  modal.style.top = `${top}px`;
  modal.style.left = `${clampedLeft}px`;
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
<div className="min-h-screen bg-gray-100 px-4 sm:px-6 py-6">
  <div className="w-full max-w-7xl mx-auto bg-white shadow-lg rounded-lg p-4 sm:p-6">
    <h2 className="text-lg sm:text-xl md:text-2xl font-bold text-[#034A3D] mb-4">
      My Appointment Calendar
    </h2>
    <div className="w-full overflow-x-auto">
      {/* Set min-w-[600px] or larger to avoid squishing */}
      <div id="calendar" className="calendar-custom-style min-w-[600px]" />
    </div>
  </div>
</div>

  );
}
