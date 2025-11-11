'use client'
import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { viewIntakeForm } from '@/src/app/service/config.service';
import { toast } from 'react-toastify';
import { environment } from '@/src/app/environment/environment';

export default function AddtionalDocument({ appointmentId }: { appointmentId: string }) {
const [formData, setFormData] = useState<any>({

  // is18OrOlder: "",
  // guardianDetails: { name: "", email: "", phone: "" }
});
  const [loading, setLoading] = useState<boolean>(true); // Track loading state
  const [image, setImage] = useState<string>('');
  const router = useRouter();
  const params = useParams();
  const AppointmentId = params?.id as string;

 useEffect(() => {
  const fetchDoctor = async () => {
    try {
      const res = await viewIntakeForm(appointmentId);
      if (res.success) {
       // let data: any = JSON.parse(res.appointment.);
        setImage(res?.appointment?.addtional_document);
        
      } else {
        toast.error(res.message);
      }
    } catch (err) {
      console.error(err);
      toast.error('Failed to fetch doctor details.');
    } finally {
      setLoading(false);
    }
  };

  if (appointmentId) {
    fetchDoctor();
  }
}, [appointmentId]);


  
  return (
    <>
        

                <h1 className="text-4xl text-[#034A3D] pl-10 py-6 border-b border-b-[#D9D9D9] border-solid text-center">Addtional Document</h1>

                {/* Form Section */}
                <main className="flex-1 p-10 shadow-lg">
                    <form className="bg-gray-50 p-5 md:pb-20 rounded-lg shadow-lg" id="intakeForm"  >


                        {/* Age Verification */}
                        {/* <div className="mt-6">
                            <label className="block font-medium text-xl text-[#333333] mb-4">Are you 18 or older?</label>
                            <div className="flex gap-4 border border-[#E0E0E0] rounded-md py-4 px-5">
                                <label className="flex items-center">
                                    <input
                                        type="radio"
                                        name="is18OrOlder"
                                        value="yes"
                                        className="mr-2"
                                        checked={formData.is18OrOlder === "yes"}
                                        onChange={handleChange}
                                    /> Yes
                                </label>
                                <label className="flex items-center"></label>
                                    <input
                                        type="radio"
                                        name="is18OrOlder"
                                        value="no"
                                        className="mr-2"
                                        checked={formData.is18OrOlder === "no"}
                                        onChange={handleChange}
                                    /> No
                                </div>
                        </div> */}

                        {/* Guardian Details (Only show if under 18) */}
                        {/* {formData.is18OrOlder === "no" && ( */}
                            {/* <div className="mt-6">
                                <label className="block font-medium text-xl text-[#333333] mb-4">Guardian Details</label>
                                <div className="space-y-4">
                                    <div>
                                        <label className="block text-[#333333]">Guardian Name</label>
                                        <input
                                            type="text"
                                            name="guardianName"
                                            className="w-full p-3 border border-[#E0E0E0] rounded-md"
                                            value={formData.guardianDetails.name}
                                            onChange={handleChange}
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-[#333333]">Guardian Email</label>
                                        <input
                                            type="email"
                                            name="guardianEmail"
                                            className="w-full p-3 border border-[#E0E0E0] rounded-md"
                                            value={formData.guardianDetails.email}
                                            onChange={handleChange}
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-[#333333]">Guardian Phone</label>
                                        <input
                                            type="tel"
                                            name="guardianPhone"
                                            className="w-full p-3 border border-[#E0E0E0] rounded-md"
                                            value={formData.guardianDetails.phone}
                                            onChange={handleChange}
                                        />
                                    </div>
                                </div>
                            </div> */}
                        {/* )} */}

                        {/* File Upload */}
                       {/* File Upload */}
<div className="mt-6 border-2 border-dashed border-[#E0E0E0] rounded-md bg-[#F4F4F4] p-2 flex flex-col items-center justify-center">
  {image ? (
    <a href={`${environment.backendUrl}${image}`} target="_blank" rel="noopener noreferrer" className="cursor-pointer flex flex-col items-center">
      <span className="text-blue-500 underline ">Click here to view document</span>
    </a>
  ) : (
    <p className="text-gray-600 mt-2">No image uploaded</p>
  )}
</div>

                    </form>
                </main>
        
              
        
    </>
);
}
