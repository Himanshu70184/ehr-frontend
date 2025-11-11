'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { editPatient,updatePatient } from '../../service/config.service';
import { toast } from 'react-toastify';
import Aside from '../../components/admin/aside';
import Header from '../../components/admin/header';

export default function EditPatient() {
  const [formData, setFormData] = useState<any>({
    first_name: '',
    last_name: '',
    email: '',
    phone: '',
    // state: '',
  });
  const [isSidebarOpen, setIsSidebarOpen] = useState<any>(true);
 const [isSubmitting, setIsSubmitting] = useState(false);
  const [passwords, setPasswords] = useState({ password: '', confirmPassword: '' });
  const router = useRouter();
  const params = useParams();
  const PatientId = params?.id as string;

  useEffect(() => {
    const fetchDoctor = async () => {
      try {
        const res = await editPatient(PatientId);
        if (res.success) {
          console.log(res)
          setFormData(res.data);
        } else {
          toast.error(res.message);
        }
      } catch (err) {
        console.error(err);
        toast.error('Failed to fetch doctor details.');
      }
    };

    if (PatientId) {
      fetchDoctor();
    }
  }, [PatientId]);

  const handleChange = (e: any) => {
    const { name, value } = e.target;
    setFormData((prev: any) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e: any) => {
    e.preventDefault();
     if (isSubmitting) return;
    if (passwords.password && passwords.password !== passwords.confirmPassword) {
      toast.error("Passwords do not match!");
      return;
    }
    try {
      const updatedData = {
        ...formData,
        ...(passwords.password && { password: passwords.password })
      };
      const res = await updatePatient(PatientId, updatedData);
      if (res.success) {
        toast.success(res.message);
         router.back();
        // router.push('/doctors');
      } else {
        toast.error(res.message);
        setIsSubmitting(false);
      }
    } catch (error) {
      console.error('Error:', error);
      toast.error('Error updating patient.');
      setIsSubmitting(false);
    }
  };
  const toggleSidebar = () => {
    // setIsSidebarOpen(!isSidebarOpen);
  };


  return (
    <div className="flex h-screen">
    <Aside isOpen={isSidebarOpen} />
            <div className={`flex-1 flex flex-col h-[100vh] transition-all duration-300 ${isSidebarOpen ? 'ml-64' : 'ml-16'}`}>
            <Header toggleSidebar={toggleSidebar} />
        <main className="flex-1 p-6">
          <h1 className="text-2xl font-bold mb-6">Edit Patient</h1>
          <form
            onSubmit={handleSubmit}
            className="max-w-2xl space-y-6 bg-white p-6  rounded shadow-md"
          >
            {['first_name','last_name',  'email', 'phone'].map((field) => (
               <div key={field}>
    <label className="block text-sm font-medium text-gray-600 capitalize">
      {field.replace(/_/g, ' ').replace(/\b\w/g, (char) => char.toUpperCase())}
    </label>
    <input
      type={field === 'email' ? 'email' : 'text'}
      name={field}
      value={formData[field] || ''}
      onChange={handleChange}
      className={`mt-1 block w-full px-4 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 ${
        field === 'email' ? 'bg-gray-100 cursor-not-allowed' : ''
      }`}
      readOnly={field === 'email'} // ✅ prevents editing but allows selection
    />
  </div>
            ))}

            <div className="flex justify-end">
              <button
                type="submit"
                className="flex items-center px-4 py-2 border-2 border-[#E0E0E0] rounded bg-[#034A3D] text-white transition duration-200"
              >
                Update Patient Details
              </button>
            </div>
          
<hr className="border-t-2 border-gray-300" />
          
            <h1 className="text-2xl font-bold mb-6 mt-10">Update Password</h1>
            <label className="block text-sm font-medium text-gray-600 capitalize">
  Password
</label>
<input
  type="password"
  name="password"
  value={passwords.password}
  onChange={(e) => setPasswords({ ...passwords, password: e.target.value })}
  className="mt-1 block w-full px-4 py-2 border border-gray-300 rounded-md shadow-sm"
/>

{/* // Confirm Password field */}
<label className="block text-sm font-medium text-gray-600 capitalize">
  Confirm Password
</label>
<input
  type="password"
  name="confirmPassword"
  value={passwords.confirmPassword}
  onChange={(e) => setPasswords({ ...passwords, confirmPassword: e.target.value })}
  className="mt-1 block w-full px-4 py-2 border border-gray-300 rounded-md shadow-sm"
/>
<div className="flex justify-end">
              {/* <button
                type="submit"
                className="flex items-center px-7 py-2 border-2 border-[#E0E0E0] rounded bg-[#034A3D] text-white transition duration-200"
              >
                Update Password
              </button> */}
              <button
                type="submit"
                disabled={isSubmitting}
                className={`flex items-center px-7 py-2 border-2 border-[#E0E0E0] rounded text-white transition duration-200 ${
                  isSubmitting ? 'bg-gray-400 cursor-not-allowed' : 'bg-[#034A3D] hover:bg-green-900'
                }`}
              >
                {isSubmitting ? 'Updating...' : 'Update Password'}
              </button>
            </div>


            
          </form>
        </main>
      </div>
    </div>
  );
}
