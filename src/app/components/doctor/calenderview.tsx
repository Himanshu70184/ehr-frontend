'use client';

import React, { useState, useEffect } from 'react';
import { Calendar } from '@fullcalendar/core';
import dayGridPlugin from '@fullcalendar/daygrid';
import timeGridPlugin from '@fullcalendar/timegrid';
import interactionPlugin from '@fullcalendar/interaction';
import { useAppDispatch } from '@/src/hooks/hooks';
import { useRouter } from 'next/navigation';

// Helper: Convert 12-hour time to 24-hour format (e.g., "02:30 PM" => "14:30:00")
function convertTo24Hour(time12h: string): string {
  const [time, modifier] = time12h.trim().split(' ');
  let [hours, minutes] = time.split(':').map(Number);

  if (modifier === 'PM' && hours < 12) hours += 12;
  if (modifier === 'AM' && hours === 12) hours = 0;

  return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:00`;
}

// Helper: Capitalize words
function toTitleCase(str: string) {
  return str
    .toLowerCase()
    .split(' ')
    .map((word) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}

export default function CalendarPage({ fillterData }: { fillterData: any }) {
  const [calendar, setCalendar] = useState<Calendar | null>(null);
  const dispatch = useAppDispatch();
  const router = useRouter();

  const appointments = JSON.parse(fillterData);

  useEffect(() => {
    if (!Array.isArray(appointments?.appointment) || appointments.appointment.length === 0) return;

    const calendarEl = document.getElementById('calendar');
    if (calendarEl && !calendar) {
      // Filter + format events
      const events = appointments?.appointment
        ?.filter((appointment: any) => {
          const status = appointment?.appointment_id?.status?.toLowerCase();
          // ❌ Skip "need admin approval"
          return status !== 'need admin approval';
        })
        ?.map((appointment: any) => {
          try {
            const parsed = JSON.parse(appointment.appointment_id.appointment);
            const id = appointment.appointment_id._id;
            const [day, month, year] = parsed.date.split('-');
            const isoDate = `${year}-${month}-${day}`;
            const time = convertTo24Hour(parsed.time);

            // Generate time range (add 15 minutes)
            const startTime12h = parsed.time;
            const [timePart, modifier] = startTime12h.trim().split(' ');
            let [hours, minutes] = timePart.split(':').map(Number);

            minutes += 15;
            if (minutes >= 60) {
              minutes -= 60;
              hours += 1;
            }
            if (hours > 12) hours -= 12;
            if (hours === 0) hours = 12;

            const endTime12h = `${String(hours).padStart(2, '0')}:${String(minutes).padStart(
              2,
              '0'
            )} ${modifier}`;
            const timeRange = `${startTime12h} - ${endTime12h}`;

            // Handle statuses
            let status = toTitleCase(appointment.appointment_id.status);
            if (status?.toLowerCase() === 'rescheduled') {
              status = 'Scheduled';
            }

            const date = parsed.date;
            const patientName = toTitleCase(
              appointment.appointment_id.user_id.first_name +
                ' ' +
                appointment.appointment_id.user_id.last_name
            );

            return {
              id,
              title: parsed.cardName,
              start: `${isoDate}T${time}`,
              description: parsed.cardDescription,
              time: parsed.time,
              color: '#034A3D',
              textColor: '#ffffff',
              status,
              patientName,
              dates: date,
              timeRange,
            };
          } catch (error) {
            console.error('Invalid appointment format:', error);
            return null;
          }
        })
        .filter(Boolean);

      // ✅ Initialize FullCalendar
      const newCalendar = new Calendar(calendarEl, {
        plugins: [dayGridPlugin, timeGridPlugin, interactionPlugin],
        initialView: 'dayGridMonth',
        timeZone: 'local',
        headerToolbar: {
          left: 'prev,next today',
          center: 'title',
          right: 'dayGridMonth,timeGridWeek,timeGridDay',
        },
        events,
        eventContent: function (arg) {
          const title = arg.event.title;
          const time = arg.event.extendedProps.time || '';
          const description = arg.event.extendedProps.description || '';
          const Status = arg.event.extendedProps.status || '';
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
                <div style="font-size: 0.7rem; color: #e0e0e0;">Status: ${Status}</div>
              </div>
            `,
          };
        },
        eventClick: function (info) {
          info.jsEvent.preventDefault();
          const id = info.event.id;
          if (id) {
            router.push(`/doctor/appointment/${id}`);
          }
        },
        eventMouseEnter: function (info) {
          info.el.style.cursor = 'pointer';
          const existing = document.getElementById('event-hover-modal');
          if (existing) existing.remove();

          const modal = document.createElement('div');
          modal.id = 'event-hover-modal';
          modal.style.position = 'fixed';
          modal.style.zIndex = '100';
          modal.style.backgroundColor = 'rgba(255, 255, 255, 0.95)';
          modal.className =
            'border border-gray-300 rounded-lg shadow-xl p-2 text-sm text-black z-50';

          modal.innerHTML = `
            <h3 class="text-base mb-2"><span class="font-bold">Card:</span><span class="text-sm ms-2">${
              info.event.title
            }</span></h3>
            <p class="text-base mb-2"><span class="font-bold">Patient Name:</span><span class="text-sm ms-2">${
              info.event.extendedProps.patientName
            }</span></p>
            <h5 class="text-base mb-2">
              <span class="font-bold">Date:</span>
              <span class="text-sm ms-2">${
                info.event.extendedProps.dates
                  ? (() => {
                      const parts = info.event.extendedProps.dates.split('-');
                      const dd = parts[0];
                      const mm = parts[1];
                      const yyyy = parts[2];
                      return `${mm}-${dd}-${yyyy}`;
                    })()
                  : 'N/A'
              }</span>
            </h5>
            <h5 class="text-base mb-2"><span class="font-bold">Time:</span><span class="text-sm ms-2">${
              info.event.extendedProps.timeRange
            }</span></h5>
            <p class="text-base mb-2"><span class="font-bold">Status:</span><span class="text-sm ms-2">${
              info.event.extendedProps.status
            }</span></p>
          `;

          const rect = info.el.getBoundingClientRect();
          document.body.appendChild(modal);

          const modalRect = modal.getBoundingClientRect();
          const left = rect.left + rect.width / 2 - modalRect.width / 2;
          const top = rect.bottom + 10;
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
