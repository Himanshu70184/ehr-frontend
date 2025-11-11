// components/ButtonLoader.tsx
import React, { ButtonHTMLAttributes } from "react";

interface ButtonLoaderProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  loading?: boolean;
  children: React.ReactNode;
  className?: string;
}

const ButtonLoader: React.FC<ButtonLoaderProps> = ({
  loading = false,
  children,
  className = "",
  disabled,
  ...props
}) => {
  const isDisabled = loading || disabled;

  return (
    <button
      className={`
        relative flex items-center justify-center px-4 py-2 rounded font-semibold transition-all
        ${isDisabled 
          ? "bg-[#034A3D]/50 text-white/70 cursor-not-allowed " 
          : "bg-[#034A3D] text-white "
        }
        ${className}
      `}
      disabled={isDisabled}
      {...props}
    >
      {loading && (
        <svg
          className="animate-spin h-5 w-5 text-white absolute"
          xmlns="http://www.w3.org/2000/svg"
          fill="none"
          viewBox="0 0 24 24"
        >
          <circle
            className="opacity-25"
            cx="12"
            cy="12"
            r="10"
            stroke="currentColor"
            strokeWidth="4"
          ></circle>
          <path
            className="opacity-75"
            fill="currentColor"
            d="M4 12a8 8 0 018-8v4l3-3-3-3v4a8 8 0 100 16 8 8 0 01-8-8z"
          ></path>
        </svg>
      )}
      <span className={`${loading ? "opacity-0" : "opacity-100"}`}>
        {children}
      </span>
    </button>
  );
};

export default ButtonLoader;
