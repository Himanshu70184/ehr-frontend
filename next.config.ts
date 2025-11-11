import { sources } from "next/dist/compiled/webpack/webpack";

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: false,

  async rewrites() {
    return [

      {
        source: '/appointments/:id', // e.g. /appointments/123
        destination: '/admin/appointments/:id', // renders /admin/appointments/123
      },
      
      {
        source: '/tasks', 
        destination: '/admin/tasks', 
      },
      {
        source:'/coupon/:id',
        destination:'/admin/coupon/:id',
      },
      
      {
        source: '/edit-doctor/:id', // e.g. /edit-doctor/123
        destination: '/admin/edit-doctor/:id', // renders /admin/edit-doctor/123
      },
      {
        source:"/edit-availability/:id",
        destination:"/admin/edit-availability/:id"
      },
     
      {
        source: '/appointments', 
        destination: '/admin/appointments',
      },
      {
        source: '/appointment/:ids', 
        destination: '/admin/appointments/:ids',
      },
      {

        source: '/patient-view/:id', // e.g. /patient-view/123
        destination: '/admin/patient-view/:id', // renders /admin/patient-view/123
      },
      {
        source: '/patient-view',
        destination: '/admin/patient-view',
      },
      {
        source:'/create-patient/:id',
        destination:'/admin/create-patient/:id',
      },
      {
        source:'/intack-form/:id',
        destination:'/admin/intake-form/:id',
      },

      {
        source:"/coupon",
        destination:"/admin/coupon",
      },
      {
        source:"/states",
        destination:"/admin/states",
      },
      {
        source: '/doctor-view/:id',
        destination: '/admin/doctor-view/:id', // renders /admin/doctor-view/:id
      },
      
     
      {
        source: '/booking', // user sees /booking
        destination: '/user/booking', // renders /user/booking
      },
    
      {
        source: '/my-appointments/:id', // e.g. /my-appointments/123
        destination: '/user/my-appointments/:id', // renders /user/my-appointments/123
      },
      {
        source:"/doctors",
        destination:"/admin/doctors"
      },
      {
        source: '/my-appointments', // user sees /my-appointments
        destination: '/user/my-appointments', // renders /user/my-appointments
      },
      {
         source:"/create-doctor",
         destination:"/admin/create-doctor",
      },
      {
        source:"/patients",
        destination:"/admin/patients",
     },
     {
      source:"/staff",
      destination:"/admin/staff",
   },
   {
    source:"/create-staff",
    destination:"/admin/create-staff",
 },
      {
         source:"/create-patient",
         destination:"/admin/create-patient",
      },
      {

       source:"/setting",
       destination:"/admin/setting",

      },  
          {
        source: '/profile',
        destination: '/user/profile', // renders /user/profile
      },
      {
        source : '/upload-document/:id',
        destination : '/user/upload-document/:id', // renders /user/upload-document
      },
      {
           source: '/reschedule/:id', // e.g. /user/reschedule/123
           destination: '/admin/reschedule/:id', // renders /user/reschedule/123
      },
      {
       
        source:'/change-date-time/:id',
        destination:"/admin/change-date-time/:id",

      },

      {
        
        source:'/leads',
        destination:"/admin/leads",

      },

      {
        source:"/notifications",
        destination:"/user/notifications"
      },

      {
        source: '/doctors', // user sees /doctors
        destination: '/admin/doctors', // renders /admin/doctors
      },
      {
        source: '/myappointments', // user sees /doctors
        destination: '/doctor/appointment', // renders /admin/doctors
      },
      {
        source: '/myappointments/:id', // user sees /doctors
        destination: '/doctor/appointment/:id', // renders /admin/doctors
      },
      {
        source: '/my-profile', // user sees /doctors
        destination: '/doctor/profile', // renders /admin/doctors
      },
      {
       source:"/availability",
        destination:'/doctor/doctor-availabilty',
      }
    ];
  },
};

module.exports = nextConfig;
