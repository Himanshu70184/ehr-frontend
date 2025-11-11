"use client";
import { Suspense } from "react";
import { useEffect, useState } from "react";
import Cookies from 'js-cookie';
import "@/src/app/globals.css";
import { useRouter,useSearchParams } from 'next/navigation';
import { signIn } from "@/src/app/service/config.service";
import { toast } from 'react-toastify';
import ForgotPasswordModal from '../forgot-password/forgot-password';
import Image from 'next/image';
import Link from "next/link";
function CallbackHandler({ setCallbackUrl }: { setCallbackUrl: (url: string) => void }) {
  const searchParams = useSearchParams();

  useEffect(() => {
    const url = searchParams.get('callbackUrl');
    setCallbackUrl(url || '/');
  }, [searchParams]);

  return null;
}
export default function Login() {
  const [showPassword, setShowPassword] = useState(false);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [loading, setLoading] = useState(false);
const [callbackUrl, setCallbackUrl] = useState('/');
  const router:any = useRouter();

  
  const togglePasswordVisibility = () => {
    setShowPassword(prev => !prev);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    // Basic form validation
    if (!email || !password) {
      toast.error("Please enter both email and password.");
      return;
    }

    setLoading(true);

    try {
      const loginResponse = await signIn({ email, password });

      if (loginResponse?.token && loginResponse?.data?.role_id) {
        const data = JSON.stringify(loginResponse.data);

        Cookies.set("role_id", loginResponse.data.role_id,{
          secure: true,
          sameSite: 'Strict',
          expires: 1,
        });
        Cookies.set("token", loginResponse.token, {
          secure: true,
          sameSite: 'Strict',
          expires: 1,
        });

        localStorage.setItem("data", data);
          router.replace(callbackUrl || '/');


        toast.success(loginResponse.message || "Login successful!");

        // Redirect to home/dashboard
      } else {
        toast.error(loginResponse?.message || "Invalid login response.");
      }
    } catch (error) {
      console.error("Login error:", error);
      toast.error("Login failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const openModal = () => setIsModalOpen(true);
  const closeModal = () => setIsModalOpen(false);

  return (
   <div>
    <Suspense fallback={null}>
  <CallbackHandler setCallbackUrl={setCallbackUrl} />
</Suspense>

     {/* <div className="flex items-center justify-center bg-[#F8F8F8] min-h-[100vh] bg-cover bg-center"
       style={{ backgroundImage: "url('/img/BG.png')" }}> */}
<div className="flex items-center justify-center bg-[#F8F8F8] min-h-[100vh] bg-cover bg-center"
       style={{ backgroundImage: "url('/img/BG.png')" }}>




      <div className="flex flex-col md:flex-row bg-white items-center shadow-lg rounded-3xl overflow-hidden max-w-[1200px] md:mx-4">
        {/* <img className="md:w-1/2" src="/img/LoginImage.png" alt="Logo"  loading="eager" /> */}
<img className="md:w-1/2" src="/img/LoginImage.png" alt="" />
        <div className="md:w-1/2 p-4 md:pr-24 md:pl-12">
        <div className="mt-0 mb-10 flex justify-center">
        <Link href="https://mmj-docs.com/" target="_blank" rel="noopener noreferrer">
  <img
    src="/img/mmjlogo.png"
    alt="MMJ Docs Logo"
    className="h-[50px]"
  />
</Link>
        </div>
          <h2 className="text-4xl mb-12">Sign in to your account</h2>

          <form onSubmit={handleSubmit} autoComplete="off" className="space-y-6">
            <div>
              <label htmlFor="email" className="block text-gray-700 mb-2">Email</label>
              <input
                id="email"
                type="email"
                placeholder="Enter your email"
                className="w-full px-4 py-2 border border-gray-300 shadow-md shadow-black/10 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                autoComplete="off"
                required
              />
            </div>
            <div>
              <label htmlFor="password" className="block text-gray-700 mb-2">Password</label>
              <input
                id="password"
                type={showPassword ? 'text' : 'password'}
                placeholder="Enter your password"
                className="w-full px-4 py-2 border border-gray-300 shadow-md shadow-black/10 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                autoComplete="new-password"
             required
             />
            </div>
            <div className="flex justify-end items-center text-sm text-gray-600">
              <a
                href="#"
                className="hover:text-green-500 text-right"
                onClick={(e) => {
                  e.preventDefault();
                  openModal();
                }}
              >
                Forgot Password?
              </a>
            </div>

            {/* Submit Button with Spinner */}
            <button
              type="submit"
              disabled={loading}
              className={`w-full flex items-center justify-center gap-2 bg-[#034A3D] text-white py-2 rounded-lg hover:bg-green-700 ${loading && 'opacity-70 cursor-not-allowed'}`}
            >
              {loading && (
                <svg
                  className="animate-spin h-5 w-5 text-white"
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
                  />
                  <path
                    className="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
                  />
                </svg>
              )}
              {loading ? 'Signing In...' : 'Sign In'}
            </button>
          </form>

          <p className="text-xs text-gray-500 text-center mx-auto mt-10 w-80">
            <span className="text-[#034A3D]">THIS SITE IS PROTECTED BY RECAPTCHA AND THE</span> Google Privacy Policy and Terms of Service apply
          </p>
        </div>
      </div>

      {/* Forgot Password Modal */}
      {isModalOpen && <ForgotPasswordModal onClose={closeModal} />}
    </div>
    </div>
  );
}
