'use client';

import { useForm } from 'react-hook-form';
import { toast } from 'react-toastify';
import { useRouter } from 'next/navigation';
import { SignUp } from '@/src/app/service/config.service';

export default function CreateStaff() {
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting, isValid }
  }:any = useForm({
    mode: 'onChange'
  });

  const router = useRouter();

  const onSubmit = async (data: any) => {
    try {
      const res = await SignUp({ data });
      if (res.success) {
        toast.success(res.message);
        router.push('/patients');
      } else {
        toast.error(res.message);
      }
    } catch (error) {
      console.error('Error:', error);
      toast.error('Error creating patient.');
    }
  };

  return (
    <main className="flex-1 p-6">
      <h1 className="text-2xl font-bold mb-6">Create Patient</h1>
      <form
        onSubmit={handleSubmit(onSubmit)}
        className="max-w-2xl space-y-6 bg-white p-6 rounded shadow-md"
      >
        {/* Name */}
        <div>
          <label className="block text-sm font-medium text-gray-600">First Name</label>
          <input
            type="text"
            {...register('first_name', { required: 'First Name is required' })}
            className="mt-1 block w-full px-4 py-2 border border-gray-300 rounded-md"
          />
          {errors.first_name && <p className="text-red-500 text-xs mt-1">{errors.first_name.message}</p>}
        </div>

         <div>
          <label className="block text-sm font-medium text-gray-600">Last Name</label>
          <input
            type="text"
            {...register('last_name', { required: 'Last Name is required' })}
            className="mt-1 block w-full px-4 py-2 border border-gray-300 rounded-md"
          />
          {errors.last_name && <p className="text-red-500 text-xs mt-1">{errors.last_name.message}</p>}
        </div>

        {/* Email */}
        <div>
          <label className="block text-sm font-medium text-gray-600">Email</label>
          <input
            type="email"
            {...register('email', {
              required: 'Email is required',
              pattern: {
                value: /^\S+@\S+\.\S+$/,
                message: 'Invalid email address'
              }
            })}
            className="mt-1 block w-full px-4 py-2 border border-gray-300 rounded-md"
          />
          {errors.email && <p className="text-red-500 text-xs mt-1">{errors.email.message}</p>}
        </div>

        {/* Phone */}
        <div>
          <label className="block text-sm font-medium text-gray-600">Phone</label>
          <input
            type="text"
            {...register('phone', { required: 'Phone number is required' })}
            className="mt-1 block w-full px-4 py-2 border border-gray-300 rounded-md"
          />
          {errors.phone && <p className="text-red-500 text-xs mt-1">{errors.phone.message}</p>}
        </div>

        {/* Password */}
        <div>
          <label className="block text-sm font-medium text-gray-600">Password</label>
          <input
            type="password"
            {...register('password', {
              required: 'Password is required',
              minLength: {
                value: 6,
                message: 'Password must be at least 6 characters'
              }
            })}
            className="mt-1 block w-full px-4 py-2 border border-gray-300 rounded-md"
          />
          {errors.password && <p className="text-red-500 text-xs mt-1">{errors.password.message}</p>}
        </div>
          <div>
    <label className="block text-sm font-medium text-gray-600">Date of Birth</label>
    <input
      type="date"
      {...register('DOB', {
        required: 'Date of Birth is required',
      })}
      className="mt-1 block w-full px-4 py-2 border border-gray-300 rounded-md"
    />
    {errors.DOB && <p className="text-red-500 text-xs mt-1">{errors.DOB.message}</p>}
  </div>

        {/* Submit Button */}
        <div className="flex justify-end">
        <button
  type="submit"
  disabled={!isValid || isSubmitting}
  className="flex items-center px-7 py-3 border-2 border-[#E0E0E0] rounded bg-[#034A3D] text-white transition duration-200 disabled:bg-gray-400"
>
  {isSubmitting ? 'Creating Patient...' : 'Create Patient'}
</button>

        </div>
      </form>
    </main>
  );
}
