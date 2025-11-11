'use client';

import { useForm } from 'react-hook-form';
import { toast } from 'react-toastify';
import { useRouter } from 'next/navigation';
import { createStaff } from '../../service/config.service';

export default function CreateStaff() {
  const {
    register,
    handleSubmit,
    formState: { errors, isValid, isSubmitting },
  } = useForm({
    mode: 'onChange', // makes isValid update as the user types
  });

  const router = useRouter();

  const onSubmit = async (data: any) => {
    try {
      const res = await createStaff(data);
      if (res.success) {
        toast.success(res.message);
        router.push('/staff');
      } else {
        toast.error(res.message);
      }
    } catch (error) {
      console.error('Error:', error);
      toast.error('Error creating staff.');
    }
  };

  const fields = [
    { name: 'name', label: 'Name' },
    { name: 'email', label: 'Email', type: 'email' },
    { name: 'phone', label: 'Phone', type: 'text' },
    { name: 'password', label: 'Password', type: 'password' },
  ];

  return (
    <main className="flex-1 p-6">
      <h1 className="text-2xl font-bold mb-6">Create Staff</h1>
      <form
        onSubmit={handleSubmit(onSubmit)}
        className="max-w-2xl space-y-6 bg-white p-6 rounded shadow-md"
      >
        {fields.map(({ name, label, type = 'text' }) => (
          <div key={name}>
            <label className="block text-sm font-medium text-gray-600">
              {label}
            </label>
            <input
              type={type}
              {...register(name, {
                required: `${label} is required`,
                ...(name === 'email' && {
                  pattern: {
                    value: /^\S+@\S+\.\S+$/,
                    message: 'Invalid email address',
                  },
                }),
                ...(name === 'password' && {
                  minLength: {
                    value: 6,
                    message: 'Password must be at least 6 characters',
                  },
                }),
                ...(name === 'phone' && {
                  pattern: {
                    value: /^[0-9]+$/,
                    message: 'Phone number must contain only digits',
                  },
                   minLength: {
    value: 10,
    message: 'Phone number must be at least 10 digits',
  },
  maxLength: {
    value: 10,
    message: 'Phone number cannot exceed 10 digits',
  },
                }),
              })}
              onKeyDown={(e) => {
                if (
                  name === 'phone' &&
                  !(
                    (e.key >= '0' && e.key <= '9') ||
                    e.key === 'Backspace' ||
                    e.key === 'Delete' ||
                    e.key === 'ArrowLeft' ||
                    e.key === 'ArrowRight' ||
                    e.key === 'Tab'
                  )
                ) {
                  e.preventDefault();
                }
              }}
              className="mt-1 block w-full px-4 py-2 border border-gray-300 rounded-md shadow-sm focus:ring-indigo-500 focus:border-indigo-500"
            />
            {errors[name] && (
              <p className="text-red-500 text-xs mt-1">
                {errors[name]?.message?.toString()}
              </p>
            )}
          </div>
        ))}

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={!isValid || isSubmitting}
            className="flex items-center px-7 py-3 border-2 border-[#E0E0E0] rounded bg-[#034A3D] text-white transition duration-200 disabled:bg-gray-400"
          >
            {isSubmitting ? 'Creating Staff...' : 'Create Staff'}
          </button>
        </div>
      </form>
    </main>
  );
}
