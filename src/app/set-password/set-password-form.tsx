"use client";
import { useSearchParams, useRouter } from 'next/navigation';
import { useState, useEffect } from 'react';

import { toast, ToastContainer } from 'react-toastify';
import Cookies from 'js-cookie';
import { environment } from '../environment/environment';
import 'react-toastify/dist/ReactToastify.css';
import Link from 'next/link';

export default function SetPasswordForm() {
  const apiurl = `${environment.apiURL}auth/set-password`;
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams.get('token');

  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);

  // Show toast on mount if token exists
  useEffect(() => {
    if (token) {
      toast.success(
        "🎉 Your email has been successfully verified! Please set your  password to complete the registration"
      );
    }
  }, [token]);

const handleSubmit = async (e: React.FormEvent) => {
  e.preventDefault();

  if (!token) {
    toast.error('Token is missing.');
    return;
  }

  if (password !== confirmPassword) {
    toast.error('Passwords do not match.');
    return;
  }

  setLoading(true);
  try {
    const res = await fetch(`${apiurl}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ token, password }),
    });

    const result = await res.json();

    if (!res.ok) {
      // Handle server errors
      toast.error(result.message || 'Failed to set password.');
      return;
    }

    console.log("Set Password Response:", result);

    const userData = result?.data;

    if (userData?.role_id) {
      Cookies.set("role_id", userData.role_id, {
        secure: true,
        sameSite: 'Strict',
        expires: 1,
      });
    }

    if (result?.token) {
      Cookies.set("token", result.token, {
        secure: true,
        sameSite: 'Strict',
        expires: 1,
      });
    }

    // Store user data (optional)
    if (userData) {
      localStorage.setItem("data", JSON.stringify(userData));
    }

    toast.success('Password successfully set!');
  router.push('/booking');
  } catch (err: any) {
    console.error("Set password error:", err);
    toast.error(err?.message || 'Something went wrong.');
  } finally {
    setLoading(false);
  }
};

const [isMounted, setIsMounted] = useState(false);
useEffect(() => {
  setIsMounted(true);
}, []);
  return (
    <>

      {/* <div className="flex items-center justify-center bg-[#F8F8F8] min-h-[100vh] bg-cover bg-center"
      style={{ backgroundImage: "url('/img/BG.png')" , visibility: isMounted ? 'visible' : 'hidden' }}> */}

      <div className="flex items-center justify-center bg-[#F8F8F8] min-h-[100vh] bg-cover bg-center"
       style={{ backgroundImage: "url('/img/BG.png')" }}>

        <div className="flex flex-col md:flex-row bg-white items-center shadow-lg rounded-3xl overflow-hidden max-w-[1200px] md:mx-4">
          {/* <img className="md:w-1/2 hidden md:block" src="/img/LoginImage.png" alt="Set Password"  loading="eager" /> */}
{/* <img className="md:w-1/2" src="https://ppcaerlhhj5onn9r.public.blob.vercel-storage.com/logo-img/Image.png" alt="" /> */}

          <div className="p-10 md:p-20   ms-auto">
           <div className="mt-0 mb-10 flex justify-center">
        <Link href="https://mmj-docs.com/" target="_blank" rel="noopener noreferrer">
 <img
    src="/img/mmjlogo.png"
    alt="MMJ Docs Logo"
    className="h-[50px]"
  />
</Link>
        </div>
            <h2 className="text-4xl mb-12">Create Your Password</h2>

            <form onSubmit={handleSubmit} className="space-y-6" autoComplete="off">
              <div>
                <label htmlFor="password" className="block text-gray-700 mb-2">
                  Password
                </label>
                <input
                  id="password"
                  type="password"
                  placeholder="Enter password"
                  className="w-full px-4 py-2 border border-gray-300 shadow-md shadow-black/10 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                />
              </div>

              <div>
                <label htmlFor="confirmPassword" className="block text-gray-700 mb-2">
                  Confirm Password
                </label>
                <input
                  id="confirmPassword"
                  type="password"
                  placeholder="Re-enter your password"
                  className="w-full px-4 py-2 border border-gray-300 shadow-md shadow-black/10 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  required
                />
              </div>

              <button
                type="submit"
                disabled={loading}
                className={`w-full flex mt-5 items-center justify-center gap-2 bg-[#034A3D] text-white py-2 rounded-lg hover:bg-green-700 ${
                  loading && 'opacity-70 cursor-not-allowed'
                }`}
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
                {loading ? 'Submitting...' : 'Create Password'}
              </button>
            </form>

            <p className="text-xs text-gray-500 text-center mx-auto mt-10 w-80">
              <span className="text-[#034A3D]">THIS SITE IS PROTECTED BY RECAPTCHA AND THE</span> Google Privacy Policy and Terms of Service apply
            </p>
          </div>
        </div>
      </div>
    </>
  );
}
