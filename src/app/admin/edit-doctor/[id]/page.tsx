'use client';

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { getSingleDoctor, updateDoctor } from '@/src/app/service/config.service';
import { toast } from 'react-toastify';

export default function EditDoctor() {
  const [formData, setFormData] = useState<any>({});
  const [passwords, setPasswords] = useState({ password: '', confirmPassword: '' });

  const router = useRouter();
  const params = useParams();
  const doctorId = params?.id as string;

  // Fetch doctor info
  useEffect(() => {
    const fetchDoctor = async () => {
      try {
        const res = await getSingleDoctor(doctorId);
        if (res.success) {
          setFormData({
            ...res.data,
            phone: res.data.phone?.toString() || '',  // ensure phone is string
            price: res.data.price?.toString() || ''   // ensure price is string
          });
        } else {
          toast.error(res.message);
        }
      } catch (err) {
        console.error(err);
        toast.error('Failed to fetch doctor details.');
      }
    };

    if (doctorId) fetchDoctor();
  }, [doctorId]);

  // Handle general input changes
  const handleChange = (e: any) => {
    const { name, value } = e.target;

    // Only allow digits for phone and price
    if ((name === 'phone' || name === 'price') && !/^\d*$/.test(value)) return;

    // Limit phone to 10 digits
    if (name === 'phone' && value.length > 10) return;

    setFormData((prev: any) => ({ ...prev, [name]: value }));
  };

  // Handle password input changes
  const handlePasswordChange = (e: any) => {
    const { name, value } = e.target;
    setPasswords((prev) => ({ ...prev, [name]: value }));
  };

  // Update doctor info
  const handleUpdateInfo = async () => {
    const phone = formData.phone?.toString().trim() || '';
    if (phone && phone.length !== 10) {
      toast.error('Phone number must be exactly 10 digits.');
      return;
    }

    try {
      const updatedData = {
        ...formData,
        phone, // ensure phone is string
        price: formData.price?.toString().replace('$', ''), // normalize price
      };

      const res = await updateDoctor(doctorId, updatedData);

      if (res.success) {
        toast.success('Doctor information updated successfully!');
        router.back();
      } else {
        toast.error(res.message);
      }
    } catch (err) {
      console.error(err);
      toast.error('Failed to update doctor information.');
    }
  };

  // Update doctor password
  const handleUpdatePassword = async () => {
    if (!passwords.password || !passwords.confirmPassword) {
      toast.error('Both password fields are required.');
      return;
    }

    if (passwords.password !== passwords.confirmPassword) {
      toast.error('Passwords do not match!');
      return;
    }

    try {
      const res = await updateDoctor(doctorId, { password: passwords.password });

      if (res.success) {
        toast.success('Password updated successfully!');
        router.back();
        setPasswords({ password: '', confirmPassword: '' });
      } else {
        toast.error(res.message);
      }
    } catch (err) {
      console.error(err);
      toast.error('Failed to update password.');
    }
  };

  return (
    <main className="flex-1 p-6">
      <h1 className="text-2xl font-bold mb-6">Edit Doctor</h1>
      <div className="max-w-3xl space-y-10 bg-white p-6 rounded shadow-md">

        {/* Doctor Info Form */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleUpdateInfo();
          }}
          className="space-y-6"
        >
          <h2 className="text-lg font-semibold">Doctor Information</h2>

          {['name', 'email', 'phone', 'price'].map((field) => {
            const isReadOnly = field === 'email';
            const type = 'text';

            // Price input with $ prefix
            if (field === 'price') {
              return (
                <div key={field}>
                  <label className="block text-sm font-medium text-gray-600 capitalize">Price</label>
                  <div className="relative mt-1">
                    <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-black">$</span>
                    <input
                      type="text"
                      name={field}
                      value={formData[field] || ''}
                      onChange={handleChange}
                      onKeyDown={(e) => {
                        if (!((e.key >= '0' && e.key <= '9') || ['Backspace','Delete','ArrowLeft','ArrowRight','Tab'].includes(e.key))) {
                          e.preventDefault();
                        }
                      }}
                      className="pl-7 block w-full px-4 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500"
                    />
                  </div>
                </div>
              );
            }

            // Default fields: name, email, phone
            return (
              <div key={field}>
                <label className="block text-sm font-medium text-gray-600 capitalize">
                  {field.replace(/_/g, ' ').replace(/\b\w/g, (char) => char.toUpperCase())}
                </label>
                <input
                  type={type}
                  name={field}
                  value={formData[field] || ''}
                  onChange={handleChange}
                  onKeyDown={(e) => {
                    if ((field === 'phone' || field === 'price') &&
                        !((e.key >= '0' && e.key <= '9') || ['Backspace','Delete','ArrowLeft','ArrowRight','Tab'].includes(e.key))) {
                      e.preventDefault();
                    }
                  }}
                  className={`mt-1 block w-full px-4 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500 ${isReadOnly ? 'bg-gray-100 cursor-not-allowed' : ''}`}
                  readOnly={isReadOnly}
                />
              </div>
            );
          })}

          <div className="flex justify-end">
            <button type="submit" className="px-4 py-2 bg-[#034A3D] text-white rounded hover:bg-[#026B56] transition">
              Update Doctor Info
            </button>
          </div>
        </form>

        <hr className="border-t-2 border-gray-300" />

        {/* Password Form */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleUpdatePassword();
          }}
          className="space-y-6"
        >
          <h2 className="text-lg font-semibold">Update Password</h2>

          <div>
            <label className="block text-sm font-medium text-gray-600">Password</label>
            <input
              type="password"
              name="password"
              value={passwords.password}
              onChange={handlePasswordChange}
              className="mt-1 block w-full px-4 py-2 border border-gray-300 rounded"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-600">Confirm Password</label>
            <input
              type="password"
              name="confirmPassword"
              value={passwords.confirmPassword}
              onChange={handlePasswordChange}
              className="mt-1 block w-full px-4 py-2 border border-gray-300 rounded"
            />
          </div>

          <div className="flex justify-end">
            <button type="submit" className="px-6 py-2 bg-[#034A3D] text-white rounded hover:bg-[#026B56] transition">
              Update Password
            </button>
          </div>
        </form>
      </div>
    </main>
  );
}
