'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { toast } from 'react-toastify';
import Aside from '../../components/admin/aside';
import Header from '../../components/admin/header';
import { getSingleStaff, updatestaff } from '../../service/config.service';

export default function EditStaff() {
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
  });
  const [passwords, setPasswords] = useState({ password: '', confirmPassword: '' });

  const router = useRouter();
  const params = useParams();
  const staffId = params?.id as string;

  useEffect(() => {
    const fetchStaff = async () => {
      try {
        const res = await getSingleStaff(staffId);
        if (res.success) {
          setFormData(res.data);
        } else {
          toast.error(res.message);
        }
      } catch (err) {
        console.error(err);
        toast.error('Failed to fetch staff details.');
      }
    };

    if (staffId) fetchStaff();
  }, [staffId]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;

    // For phone, allow only digits
    if (name === 'phone') {
      // const numericValue = value.replace(/\D/g, '');
      const numericValue = value.replace(/\D/g, '').slice(0, 10);
      setFormData((prev) => ({ ...prev, [name]: numericValue }));
    } else {
      setFormData((prev) => ({ ...prev, [name]: value }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting) return;

    if (passwords.password && passwords.password !== passwords.confirmPassword) {
      toast.error('Passwords do not match!');
      return;
    }
 const phone = formData.phone?.toString().trim() || '';
    if (phone && phone.length !== 10) {
      toast.error('Phone number must be exactly 10 digits.');
      return;
    }

    setIsSubmitting(true);

    try {
      const updatedData = {
        ...formData,
        ...(passwords.password && { password: passwords.password }),
      };
      const res = await updatestaff(staffId, updatedData);
      if (res.success) {
        toast.success(res.message);
        router.back();
      } else {
        toast.error(res.message);
        setIsSubmitting(false);
      }
    } catch (error) {
      console.error('Error:', error);
      toast.error('Error updating staff.');
      setIsSubmitting(false);
    }
  };

  const toggleSidebar = () => {
    setIsSidebarOpen(!isSidebarOpen);
  };

  return (
    <div className="flex h-screen">
      <Aside isOpen={isSidebarOpen} />
      <div
        className={`flex-1 flex flex-col h-[100vh] transition-all duration-300 ${
          isSidebarOpen ? 'ml-64' : 'ml-16'
        }`}
      >
        <Header toggleSidebar={toggleSidebar} />
        <main className="flex-1 p-6">
          <h1 className="text-2xl font-bold mb-6">Edit Staff</h1>
          <form
            onSubmit={handleSubmit}
            className="max-w-2xl space-y-6 bg-white rounded shadow-md p-7"
          >
            {['name', 'email', 'phone'].map((field) => (
              <div key={field}>
                <label className="block text-sm font-medium text-gray-600 capitalize">
                  {field}
                </label>
                <input
                  type={field === 'email' ? 'email' : 'text'}
                  name={field}
                  value={formData[field as keyof typeof formData] || ''}
                  onChange={handleChange}
                  readOnly={field === 'email'}
                  className={`mt-1 block w-full px-4 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 ${
                    field === 'email' ? 'bg-gray-100 cursor-not-allowed' : ''
                  }`}
                />
              </div>
            ))}

            <hr className="border-t-2 border-gray-500 my-6" />

            <h2 className="text-2xl font-bold mb-4">Update Password</h2>

            <div>
              <label className="block text-sm font-medium text-gray-600 capitalize">
                Password
              </label>
              <input
                type="password"
                name="password"
                value={passwords.password}
                onChange={(e) =>
                  setPasswords({ ...passwords, password: e.target.value })
                }
                className="mt-1 block w-full px-4 py-2 border border-gray-300 rounded-md shadow-sm"
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-600 capitalize">
                Confirm Password
              </label>
              <input
                type="password"
                name="confirmPassword"
                value={passwords.confirmPassword}
                onChange={(e) =>
                  setPasswords({ ...passwords, confirmPassword: e.target.value })
                }
                className="mt-1 block w-full px-4 py-2 border border-gray-300 rounded-md shadow-sm"
              />
            </div>

            <div className="flex justify-end mt-4">
              <button
                type="submit"
                disabled={isSubmitting}
                className={`flex items-center px-7 py-2 border-2 border-[#E0E0E0] rounded text-white transition duration-200 ${
                  isSubmitting
                    ? 'bg-gray-400 cursor-not-allowed'
                    : 'bg-[#034A3D] hover:bg-green-900'
                }`}
              >
                {isSubmitting ? 'Updating...' : 'Update Staff'}
              </button>
            </div>
          </form>
        </main>
      </div>
    </div>
  );
}
