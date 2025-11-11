"use client";

export default function WarningPage() {
  return (
    <div className="min-h-screen flex flex-col justify-center items-center bg-yellow-50 text-center p-6">
      <div className="w-full overflow-hidden whitespace-nowrap border-t border-b border-yellow-300 py-4 bg-yellow-100">
        <p className="animate-marquee text-yellow-800 font-bold text-xl">
          ⚠️ WARNING: Unauthorized access detected! Please verify your account. ⚠️
          WARNING: Unauthorized access detected! Please verify your account. ⚠️
        </p>
      </div>

      

      {/* Custom animation style */}
      <style jsx>{`
        @keyframes marquee {
          0% {
            transform: translateX(100%);
          }
          100% {
            transform: translateX(-100%);
          }
        }
        .animate-marquee {
          display: inline-block;
          min-width: 100%;
          animation: marquee 12s linear infinite;
        }
      `}</style>
    </div>
  );
}
