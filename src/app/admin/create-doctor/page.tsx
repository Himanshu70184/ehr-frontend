'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { toast } from 'react-toastify';
import { useForm } from 'react-hook-form';
import { createDoctor, getStates } from '../../service/config.service';
import 'react-datepicker/dist/react-datepicker.css';

export default function CreateDoctor() {
  const {
    register,
    handleSubmit,
    formState: { errors, isValid, isSubmitting },
  } = useForm({ mode: 'onChange' });

  const [location, setLocation] = useState<string[]>([]);
  const router = useRouter();
  const [selectedState, setSelectedState] = useState<string>('');

  useEffect(() => {
    const fetchStates = async () => {
      try {
        const response = await getStates();
        const data = response.data[0].states;
        setLocation(data);
      } catch (error) {
        console.error('Failed to fetch states:', error);
      }
    };
    fetchStates();
  }, []);

  const onSubmit = async (data: any) => {
    try {
      // clean up price before sending (remove any formatting)
      data.price = data.price.toString().replace('$', '');
      const res = await createDoctor(data);
      if (res.success) {
        toast.success(res.message);
        router.push('/doctors');
      } else {
        toast.error(res.message);
      }
    } catch (error) {
      console.error('Error creating doctor:', error);
      toast.error('Error creating doctor.');
    }
  };

  return (
    <main className="flex-1 p-6">
      <h1 className="text-2xl font-bold mb-6">Create Doctor</h1>
      <form
        onSubmit={handleSubmit(onSubmit)}
        className="max-w-2xl space-y-6 bg-white p-6 rounded shadow-md"
      >
        {['name', 'email', 'phone', 'price', 'password'].map((field) => {
          const label = field.charAt(0).toUpperCase() + field.slice(1);

          //
          if (field === 'price') {
            return (
              <div key={field}>
                <label className="block text-sm font-medium text-gray-600">
                  {label}
                </label>
                <div className="relative mt-1">
                  <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-black">
                    $
                  </span>
                  <input
                    type="text"
                    {...register(field, {
                      required: `${label} is required`,
                      pattern: {
                        value: /^[0-9]+$/,
                        message: 'Price must be a number',
                      },
                    })}
                    onKeyDown={(e) => {
                      if (
                        !(
                          (e.key >= '0' && e.key <= '9') ||
                          ['Backspace', 'Delete', 'ArrowLeft', 'ArrowRight', 'Tab'].includes(e.key)
                        )
                      ) {
                        e.preventDefault();
                      }
                    }}
                    className="pl-7 block w-full px-4 py-2 border border-gray-300 rounded-md shadow-sm"
                  />
                </div>
                {errors[field] && (
                  <p className="text-red-500 text-sm">
                    {errors[field]?.message as string}
                  </p>
                )}
              </div>
            );
          }

          // ✅ Default input fields (name, email, phone, password)
          return (
            <div key={field}>
              <label className="block text-sm font-medium text-gray-600">
                {label}
              </label>
              <input
                type={
                  field === 'email'
                    ? 'email'
                    : field === 'password'
                    ? 'password'
                    : 'text'
                }
                {...register(field, {
                  required: `${label} is required`,
                  ...(field === 'email' && {
                    pattern: {
                      value: /^\S+@\S+\.\S+$/,
                      message: 'Invalid email address',
                    },
                  }),
                  ...(field === 'password' && {
                    minLength: {
                      value: 6,
                      message: 'Password must be at least 6 characters',
                    },
                  }),
                  ...(field === 'phone' && {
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
                    field === 'phone' &&
                    !(
                      (e.key >= '0' && e.key <= '9') ||
                      ['Backspace', 'Delete', 'ArrowLeft', 'ArrowRight', 'Tab'].includes(e.key)
                    )
                  ) {
                    e.preventDefault();
                  }
                }}
                className="mt-1 block w-full px-4 py-2 border border-gray-300 rounded-md shadow-sm"
              />
              {errors[field] && (
                <p className="text-red-500 text-sm">
                  {errors[field]?.message as string}
                </p>
              )}
            </div>
          );
        })}

        <div className="flex justify-end mt-6">
          <button
            type="submit"
            className="px-6 py-2 bg-[#034A3D] text-white rounded-md"
            disabled={isSubmitting || !isValid}
          >
            {isSubmitting ? 'Creating...' : 'Create Doctor'}
          </button>
        </div>
      </form>
    </main>
  );
}
