// hooks/useAutoLogout.ts
"use client";

import { useEffect, useRef } from "react";
import Cookies from "js-cookie";
import { useRouter } from "next/navigation";

const INACTIVITY_LIMIT = 10 * 60 * 1000; // 10 minutes

export default function useAutoLogout() {
  const router = useRouter();
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  const resetTimer = () => {
    if (timerRef.current) clearTimeout(timerRef.current);
    timerRef.current = setTimeout(logout, INACTIVITY_LIMIT);
  };

  const logout = () => {
    Cookies.remove("token");
    localStorage.removeItem("data");
    router.replace("/login");
  };

  useEffect(() => {
    // Events that count as user activity
    const events = ["mousemove", "keydown", "mousedown", "touchstart"];

    events.forEach((event) => {
      window.addEventListener(event, resetTimer);
    });

    resetTimer(); // Start the timer on mount

    return () => {
      // Cleanup
      if (timerRef.current) clearTimeout(timerRef.current);
      events.forEach((event) => {
        window.removeEventListener(event, resetTimer);
      });
    };
  }, []);
}
