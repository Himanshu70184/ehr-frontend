"use client";

import Aside from '@/src/app/components/client/aside';
import Header from '@/src/app/components/client/header';
import DashboardGuard from '../components/client/dashboardgard';
import useAutoLogout from '@/src/hooks/useAutoLogout'; // <-- Import the hook
import { useState, useEffect } from 'react';

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  useAutoLogout(); // <-- Enable auto logout
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [width, setWidth] = useState<number | null>(null);

  const toggleSidebar = () => {
    setIsSidebarOpen(!isSidebarOpen);
  };

  useEffect(() => {
    const handleResize = () => setWidth(window.innerWidth);

    // Set initial width on mount
    handleResize();

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  // While width is null (SSR or initial load), render a loader or minimal UI to avoid mismatch
  if (width === null) return null;

  return (
    <DashboardGuard>
      <div className="">
        {width > 768 ? (
          <>
            <Aside isOpen={isSidebarOpen} />
            <div
              className={`flex-1 flex flex-col h-[100vh] transition-all duration-300 ${
                isSidebarOpen ? 'ml-64' : 'ml-16'
              }`}
            >
              <Header toggleSidebar={toggleSidebar} />
              {children}
            </div>
          </>
        ) : (
          <>
            <Header toggleSidebar={toggleSidebar} />
            {children}
          </>
        )}
      </div>
    </DashboardGuard>
  );
}
