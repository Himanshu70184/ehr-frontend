import { NextResponse } from 'next/server';
import { parse } from 'cookie';
import { match } from 'path-to-regexp';

//const apiURL = 'https://releaf-specialists-nodejs.vercel.app/api';
const apiURL = 'https://admin.mmj-docs.com/api';


async function getRoleData(): Promise<any> {
  try {
    const response = await fetch(`${apiURL}/misc/roles`);
    const roleData = await response.json();
    return roleData.data;
  } catch (error) {
    console.error('Error fetching role data:', error);
    return [];
  }
}

async function getStaffPermissions(): Promise<any> {
  try {
    const response = await fetch(`${apiURL}/staff/get-permissions`);
    const permissionData = await response.json();
    return permissionData.data;
  } catch (error) {
    console.error('Error fetching permission data:', error);
    return [];
  }
}

export default async function middleware(req: any) {
  const cookies = parse(req.headers.get('cookie') || '');
  const token = cookies.token;
  const role_id: any = cookies.role_id;
  const formCompleted = cookies.appointment;
  const url = req.nextUrl.pathname;

  const loginPath = '/login';
  const formPage = '/medical-info'; 
  const bookingPath = '/booking';

  const roles = await getRoleData();
const permissions = await getStaffPermissions();
const permission = Array.isArray(permissions) ? permissions[0] : permissions;
  // Define roles by IDs
  const ROLES = {
    ADMIN: roles?.find((r: any) => r.role === 'admin')?._id,
    USER: roles?.find((r: any) => r.role === 'user')?._id,
    STAFF: roles?.find((r: any) => r.role === 'staff')?._id,
    DOCTOR: roles?.find((r: any) => r.role === 'doctor')?._id,
  };
  
 

  // Role-based routes
  const roleProtectedRoutes = {
    [ROLES.USER]: [
      '/refer-earn', '/profile', '/my-appointments/:id',"/my-appointments","/upload-document/:id",
    ],
    [ROLES.DOCTOR]: [
      '/availability', '/myappointments', '/my-profile','/doctor/appointment', '/doctor/appointment:id'  ,
    ]
  };

  const allProtectedRoutes = [
    '/appointments', '/staff', '/edit-staff/:id', '/edit-doctor/:id', '/edit-patient/:id',
    '/states', '/coupon', '/create-doctor', '/create-patient', '/create-staff',
    '/doctor-view', '/patient-view/:id', '/doctors', '/patients', '/tasks','/appointments/:id','reschedule/:id',
    '/change-date-time/:id','/leads'
  ];

  
const allProtected = Object.values(roleProtectedRoutes).flat();
const allAllowedRoutes = [...allProtected, ...allProtectedRoutes];

  // Only users can access /booking
// Only allow /booking for USER, ADMIN, or unauthenticated users
if (url.startsWith('/booking')) {
  if (!token) {
   const loginUrl = new URL(loginPath, req.url);
loginUrl.searchParams.set('callbackUrl', req.nextUrl.pathname + req.nextUrl.search);
return NextResponse.redirect(loginUrl);

  }

  // Block access for doctors or other roles if needed
  const isDoctor = role_id === ROLES.DOCTOR;
  if (isDoctor) {
    return NextResponse.redirect(new URL('/', req.url));
  }

  // Allow logged-in users (e.g. USER, ADMIN)
  return NextResponse.next();
}



  // If not logged in, redirect to login
  if (!token && (url === '/' || (url !== loginPath &&  allAllowedRoutes.some(route => url.startsWith(route))))) {
   const loginUrl = new URL(loginPath, req.url);
loginUrl.searchParams.set('callbackUrl', req.nextUrl.pathname + req.nextUrl.search);
return NextResponse.redirect(loginUrl);

  }
  

  // If already logged in, prevent access to login
  if (token && url === loginPath) {
    return NextResponse.redirect(new URL('/', req.url));
  }


  
  // Force form completion for users
  const isUser = role_id === ROLES.USER;
  const needsForm = isUser && !formCompleted;
 

  // Only users can access the medical info form
  if (url === formPage && role_id !== ROLES.USER) {
    return NextResponse.redirect(new URL('/', req.url));
  }


  // Role-based access restriction
 //const allowedRoutes = roleProtectedRoutes[role_id] || [];
// Only check roleProtectedRoutes for routes NOT in allProtectedRoutes
const isRoleProtected = allProtected.some(route => {
  const matcher = match(route, { decode: decodeURIComponent });
  return matcher(url);
});

if (token && isRoleProtected) {
  const allowedRoutes = roleProtectedRoutes[role_id] || [];
  const isAllowed = allowedRoutes.some(routePattern => {
    const matcher = match(routePattern, { decode: decodeURIComponent });
    return matcher(url);
  });

  if (!isAllowed) {
    return NextResponse.redirect(new URL('/', req.url));
  }
}





// Check allProtectedRoutes access with admin/staff permission logic
const isAllProtected = allProtectedRoutes.some(route => {
  const matcher = match(route, { decode: decodeURIComponent });
  return matcher(url);
});

if (token && isAllProtected) {
  if (role_id === ROLES.ADMIN) {
    // Admin always allowed on these routes
  } else if (role_id === ROLES.STAFF) {
    // Staff must have permission
    const permissionRouteMap: Record<string, (p: any) => boolean> = {
      '/doctors': p => p.doctor?.read,
      '/edit-doctor/:id': p => p.doctor?.update,
      '/create-doctor': p => p.doctor?.create,
      

      '/staff': () => false, // Staff not allowed
      '/appointments': (p:any) => p.appointment?.view ,
      '/appointments/:id':(p:any)=>p.appointment?.view ,
      '/appointment':(p:any) =>  p.appointment?.approve ,
      '/patients': p => p.user?.read,
      '/patient-view/:id': p => p.user?.read,
      '/leads': p => p.user?.read,
      '/edit-patient/:id':p=>p.user?.update,
      '/create-patient':p=>p.user?.create,
      '/tasks': p => p.notes?.read,
      '/change-date-time/:id':(p:any) => p.appointment?.reschedule ,
    };

    let hasPermission = false;
    for (const routePattern in permissionRouteMap) {
      const matcher = match(routePattern, { decode: decodeURIComponent });
      if (matcher(url)) {
        hasPermission = permissionRouteMap[routePattern](permission);
        break;
      }
    }
    if (!hasPermission) {
      return NextResponse.redirect(new URL('/', req.url));
    }
  } else {
    // All others blocked
    return NextResponse.redirect(new URL('/', req.url));
  }
}





  return NextResponse.next();
}
