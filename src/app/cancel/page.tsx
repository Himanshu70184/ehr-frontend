// pages/cancel.tsx or pages/cancel.js
"use client"
import { useEffect } from 'react';

export default function CancelPage() {
  useEffect(() => {
    if (typeof window !== 'undefined' && window.parent) {
      window.parent.location.reload();
    }
  }, []);

  return (
    <div style={{ padding: '20px', textAlign: 'center' }}>
      {/* <h3>Canceling Payment...</h3>
      <p>If this page doesn't close, please refresh the main window.</p> */}
      
    </div>
  );
}
