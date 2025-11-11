"use client";
import { useEffect, useState } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { isTokenExpired } from '@/src/app/service/jwtHelper'; 
import Cookies from 'js-cookie';

const INACTIVITY_LIMIT = 1 * 30 * 1000; 
const TOKEN_KEY = 'token';

// ✅ Add all routes where alert should be suppressed
const NO_ALERT_ROUTES = ['/login', '/register'];

const useAuthRedirect = () => {
  const router = useRouter();
  const pathname = usePathname();
  const [loading, setLoading] = useState(true);

  let inactivityTimeout: NodeJS.Timeout | null = null;

  const handleLogout = () => {
    if (!NO_ALERT_ROUTES.includes(pathname)) {
      window.alert("Your session has expired. Please log in again.");
    }
    Cookies.remove(TOKEN_KEY); 
    router.push('/login');
  };

  const resetInactivityTimer = () => {
    if (inactivityTimeout) {
      clearTimeout(inactivityTimeout); 
    }
    inactivityTimeout = setTimeout(() => {
      handleLogout();
    }, INACTIVITY_LIMIT);
  };

  const handleActivity = () => {
    resetInactivityTimer();
  };

  useEffect(() => {
    const token = Cookies.get(TOKEN_KEY);

    if (!token || isTokenExpired()) {
      handleLogout();
    } else {
      setLoading(false); 
    }

    window.addEventListener('mousemove', handleActivity);
    window.addEventListener('keydown', handleActivity);
    window.addEventListener('click', handleActivity);

    resetInactivityTimer();

    return () => {
      window.removeEventListener('mousemove', handleActivity);
      window.removeEventListener('keydown', handleActivity);
      window.removeEventListener('click', handleActivity);
      if (inactivityTimeout) {
        clearTimeout(inactivityTimeout); 
      }
    };
  }, [pathname]);
};

export default useAuthRedirect;
