"use client"; // Ensure this is a client-side component

import { useState } from "react";
import { forgetPassword, verifyOtpAndChangePassword, resetPassword } from "@/src/app/service/config.service";
import { toast } from 'react-toastify'; // Import toast function
import { useRouter } from "next/navigation";

interface ForgotPasswordModalProps {
  onClose: () => void; // Function to close the modal
}

export default function ForgotPasswordModal({ onClose }: ForgotPasswordModalProps) {
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState(""); // State for OTP
  const [newPassword, setNewPassword] = useState(""); // State for new password
  const [confirmPassword, setConfirmPassword] = useState(""); // State for confirm password
  const [step, setStep] = useState(1); // Step 1: Request OTP, Step 2: Enter OTP and New Password
  const [otpVerified, setOtpVerified] = useState(false); // Track OTP verification status
  const [isLoading, setIsLoading] = useState(false); // Loading state for OTP
  const router = useRouter();

  // Step 1: Request OTP
  const handleRequestOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    try {
      // Send OTP to user's email
      const response = await forgetPassword({ email });
      if (response.success) {
        toast.success(response.message);
        setStep(2); // Move to the next step (OTP input)
      } else {
        toast.error(response.message);
      }
    } catch (error) {
      console.error("Error sending OTP:", error);
      toast.error("Something went wrong. Please try again.");
    } finally {
      setIsLoading(false); // Turn off loading state
    }
  };

  // Step 2: Verify OTP
  const handleVerifyOtp = async () => {
    setIsLoading(true); // Show loading state
    try {
      // Verify OTP
      const response = await verifyOtpAndChangePassword({ email, otp });
      if (response.success) {
        toast.success(response.message);
        setOtpVerified(true); // OTP verified, show password fields
      } else {
        toast.error(response.message); // Show error if OTP is invalid
        setOtpVerified(false); // Do not proceed to next step
      }
    } catch (error) {
      console.error("Error verifying OTP:", error);
      toast.error("Something went wrong. Please try again.");
      setOtpVerified(false); // Ensure we don't move forward
    } finally {
      setIsLoading(false); // Turn off loading state
    }
  };

  // Step 3: Change Password
  const handleVerifyOtpAndChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();

    // Check if passwords match
    if (newPassword !== confirmPassword) {
      toast.error("Passwords do not match.");
      return;
    }

    try {
      // Change the password after OTP verification
      const response = await resetPassword({ email, newPassword });
      if (response.success) {
        toast.success(response.message);
        window.location.reload();
      } else {
        toast.error(response.message);
      }
    } catch (error) {
      console.error("Error changing password:", error);
      toast.error("Something went wrong. Please try again.");
    }
  };

  return (
    <>
      {/* Trigger Button */}
      <button onClick={() => setStep(1)} className="text-decoration-none">
        {/* Forgot Password? */}
      </button>

      {/* Modal Overlay */}
      <div className="fixed inset-0 bg-white bg-opacity-50 flex justify-center items-center z-50">
        {/* Modal Content */}
        <div className="bg-white rounded-lg shadow-lg w-96 p-6 transform transition-all duration-500 ease-out slide-down">
          <h2 className="text-xl font-semibold mb-4 text-center">Forgot Password</h2>

          {/* Step 1: Request OTP */}
          {step === 1 && (
            <form onSubmit={handleRequestOtp}>
              <div className="mb-4">
                <label htmlFor="email" className="block text-gray-700 mb-2">Email Address</label>
                <input
                  type="email"
                  id="email"
                  name="email"
                  className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Enter your email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  required
                />
              </div>

              <button
  type="submit"
  className="w-full py-2 bg-green-500 text-white rounded-lg hover:bg-green-500 focus:outline-none flex justify-center items-center relative"
  disabled={isLoading} // Disable button when loading
>
  {isLoading ? (
    <div className="w-6 h-full border-4 border-t-4 border-solid rounded-full animate-spin border-t-white"></div> // Height of the spinner matches the button
  ) : (
    "Send OTP"
  )}
</button>

            </form>
          )}

          {/* Step 2: Verify OTP */}
          {step === 2 && !otpVerified && (
            <div>
              <form onSubmit={(e) => e.preventDefault()}>
                <div className="mb-4">
                  <label htmlFor="otp" className="block text-gray-700">Enter OTP</label>
                  <input
                    type="text"
                    id="otp"
                    name="otp"
                    className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    placeholder="Enter the OTP"
                    value={otp}
                    onChange={(e) => setOtp(e.target.value)}
                    required
                  />
                </div>

               <button
  type="button"
  onClick={handleVerifyOtp}
  className="w-full py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 focus:outline-none flex justify-center items-center"
  disabled={isLoading}
>
  {isLoading ? (
    <div className="w-6 h-6 border-4 border-t-4 border-solid rounded-full animate-spin border-t-white"></div>
  ) : (
    "Verify OTP"
  )}
</button>

              </form>
            </div>
          )}

          {/* Step 3: Change Password (after OTP is verified) */}
          {otpVerified && (
            <form onSubmit={handleVerifyOtpAndChangePassword}>
              <div className="mb-4">
                <label htmlFor="newPassword" className="block text-gray-700">New Password</label>
                <input
                  type="password"
                  id="newPassword"
                  name="newPassword"
                  className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Enter new password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  required
                />
              </div>

              <div className="mb-4">
                <label htmlFor="confirmPassword" className="block text-gray-700">Confirm Password</label>
                <input
                  type="password"
                  id="confirmPassword"
                  name="confirmPassword"
                  className="w-full px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  placeholder="Confirm your new password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  required
                />
              </div>

              <button
                type="submit"
                className="w-full py-2 bg-green-500 text-white rounded-lg hover:bg-green-500 focus:outline-none"
              >
                Change Password
              </button>
            </form>
          )}

          {/* Cancel Button */}
          <button
            type="button"
            onClick={onClose}
            className="w-full py-2 bg-gray-500 text-white rounded-lg hover:bg-gray-600 focus:outline-none mt-4"
          >
            Cancel
          </button>
        </div>
      </div>
    </>
  );
}
