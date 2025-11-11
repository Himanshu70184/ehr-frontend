'use client'

import React from 'react';

const LoadingOverlay = () => {
//   if (!isLoading) return null;

  return (
    <div
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        height: '100vh',
        width: '100vw',
        backgroundColor: 'rgba(0, 0, 0, 0.2)', // darker background
        zIndex: 9999,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        pointerEvents: 'all',
      }}
    >
      <div className="flex flex-col items-center space-y-4">
        <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-[#034A3D] border-solid " />
        {/* <p className="text-white text-lg font-semibold">Loading...</p> */}
      </div>
    </div>
  );
};

export default LoadingOverlay;
