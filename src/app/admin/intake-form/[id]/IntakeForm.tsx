'use client'

import { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import { viewIntakeForm } from '@/src/app/service/config.service';
import { toast } from 'react-toastify';
import { environment } from '@/src/app/environment/environment';

export default function IntakeForm({ appointmentId }: { appointmentId: string }) {
  const [formData, setFormData] = useState<any>({
     conditions: {
      anxiety: false,
      chronicPain: false,
      ptsd: false,
      als: false,
      autism: false,
      cachexia:false,
      cancer:false,
      cte:false,
     crohn:false,
     dntsc:false,
     dsmd:false,
     epilepsy:false,
     fibromyalgia:false,
     glaucoma:false,
     hepatitis:false,
     hivaids:false,
     huntington:false,
     ibd:false,
     ms:false,
     nd:false,
     neuropathies:false,
    opd:false,
    parkd:false,
    seizures:false,
    sickleca:false,
    terminalness:false,
    tourette:false,
    tbi:false,
    ulcerative:false

    },
    questions: [
      {label: "Has Medical Marijuana helped your condition if you are a patient in the program?" ,key:"mmcp", answer: null},
      { label: "Does your medical condition make you feel nervous?", key: "nervous", answer: null },
      { label: "Does your medical condition make you worry too much about different things?", key: "worryTooMuch", answer: null },
      { label: "Are you constantly worrying about your medical condition?", key: "constantWorry", answer: null },
      { label: "Is your medical condition making you so restless that it's difficult to sit still?", key: "restless", answer: null },
      { label: "Is your medical condition preventing you from being able to relax?", key: "relax", answer: null },
      { label: "Are you easily annoyed or irritable due to your medical condition?", key: "annoyed", answer: null },
      { label: "Does your medical condition make you feel afraid as if something awful might happen?", key: "afraid", answer: null },
      { label: "Did you try not to think about the event or avoid situations that reminded you of your medical condition?", key: "avoidSituations", answer: null },
      
    ],
    ssn: "",
    paAccount: null, // For extra question
    medicaldescription:null,
    appointment: [],
    userDetails: null // ✅ added this
  });

// Mapping condition keys to full names
const conditionLabels: Record<string, string> = {
  anxiety: 'Anxiety',
  chronicPain: 'Chronic Pain',
  ptsd: 'Post-Traumatic Stress Disorder (PTSD)',
  als: 'Amyotrophic Lateral Sclerosis (ALS)',
  autism: 'Autism Spectrum Disorder',
  cachexia: 'Cachexia (Wasting Syndrome)',
  cancer: 'Cancer',
  cte: 'Chronic Traumatic Encephalopathy (CTE)',
  crohn: "Crohn's Disease",
  dntsc: 'Decompensated Neurological or Terminal Spinal Condition',
  dsmd: 'Duchenne’s Muscular Dystrophy',
  epilepsy: 'Epilepsy or Seizure Disorder',
  fibromyalgia: 'Fibromyalgia',
  glaucoma: 'Glaucoma',
  hepatitis: 'Hepatitis C',
  hivaids: 'HIV / AIDS',
  huntington: 'Huntington’s Disease',
  ibd: 'Inflammatory Bowel Disease (IBD)',
  ms: 'Multiple Sclerosis (MS)',
  nd: 'Neurodegenerative Disease',
  neuropathies: 'Peripheral Neuropathies',
  opd: 'Opioid Use Disorder',
  parkd: 'Parkinson’s Disease',
  seizures: 'Seizure Disorders',
  sickleca: 'Sickle Cell Anemia',
  terminalness: 'Terminal Illness',
  tourette: 'Tourette’s Syndrome',
  tbi: 'Traumatic Brain Injury (TBI)',
  ulcerative: 'Ulcerative Colitis'
};



  const [loading, setLoading] = useState<boolean>(true);
  const [image, setImage] = useState<string>('');
  const router = useRouter();
  const params = useParams();
  const AppointmentId = params?.id as string;

  // Fetch intake form
  useEffect(() => {
    const fetchIntakeForm = async () => {
      try {
        const res = await viewIntakeForm(appointmentId);
        if (res.success) {
          const data: any = JSON.parse(res.appointment.intake_form);
          setImage(res?.appointment?.file_name || '');
          console.log("file name ", res?.appointment?.file_name);
          setFormData((prev: any) => ({
            ...prev,
            ...data,
            appointment: res?.appointment?.appointment || [],
            userDetails: res?.appointment?.userDetails || null,
          }));
        } else {
          toast.error(res.message);
        }
      } catch (err) {
        console.error(err);
        toast.error('Failed to fetch intake form.');
      } finally {
        setLoading(false);
      }
    };

    if (appointmentId) fetchIntakeForm();
  }, [appointmentId]);

  // Handle conditions checkbox change
  const handleConditionChange = (conditionKey: string) => {
    setFormData((prev: any) => ({
      ...prev,
      conditions: {
        ...prev.conditions,
        [conditionKey]: !prev.conditions[conditionKey]
      }
    }));
  };

  // Handle yes/no question change
  const handleQuestionChange = (key: string, value: 'yes' | 'no') => {
    setFormData((prev: any) => ({
      ...prev,
      questions: prev.questions.map((q: any) => q.key === key ? { ...q, answer: value } : q)
    }));
  };

  // Handle extra PA account question
  const handlePaAccountChange = (value: 'yes' | 'no') => {
    setFormData((prev: any) => ({
      ...prev,
      paAccount: value
    }));
  };

  // if (loading) return <p className="text-center py-10"></p>;

  // Check if state is West Virginia for SSN field
  const isWestVirginia = Array.isArray(formData?.appointment) &&
    formData.appointment.length > 0 &&
    JSON.parse(formData.appointment[0])?.state?.toLowerCase() === "west virginia";

  return (
    <>
      <h1 className="text-4xl text-[#034A3D] pl-10 py-6 border-b border-b-[#D9D9D9] text-center">Intake Form</h1>

      <main className="flex-1 p-10 shadow-lg">
        <form className="bg-gray-50 p-5 md:pb-20 rounded-lg shadow-lg" id="intakeForm">
          {/* Medical Conditions */}
          <label className="block font-medium text-xl text-[#333333] mb-4">Do you suffer from any of the following conditions?</label>
          <div className="border border-[#E0E0E0] rounded-md py-8 px-5 space-y-2">
            {Object.keys(formData.conditions).map((key) => (
              <label key={key} className="flex items-center">
                <input
                  type="checkbox"
                  className="mr-2 w-4 h-4"
                  checked={formData.conditions[key]}
                 // onChange={() => handleConditionChange(key)}
                  readOnly
                />
                {conditionLabels[key] || key.charAt(0).toUpperCase() + key.slice(1).replace(/([A-Z])/g, ' $1')}
              </label>
            ))}
          </div>

          {/* Yes/No Questions */}
        {formData.questions.map(({ label, key, answer }: any) => (
  <div className="mt-6" key={key}>
    <label className="block font-medium text-xl text-[#333333] mb-4">{label}</label>
    <div className="flex gap-4 border border-[#E0E0E0] rounded-md py-4 px-5">
      <label className="flex items-center">
        <input
          type="radio"
          name={key}
          value="yes"
          className="mr-2"
          checked={answer === "yes"}
          // onChange={() => handleQuestionChange(key, "yes")}
          readOnly
        /> Yes
      </label>
      <label className="flex items-center">
        <input
          type="radio"
          name={key}
          value="no"
          className="mr-2"
          checked={answer === "no"}
          readOnly
          // onChange={() => handleQuestionChange(key, "no")}
        /> No
      </label>
    </div>
  </div>
))}

          {/* SSN field for West Virginia */}
          {isWestVirginia && (
            <>
              <label htmlFor="ssn" className="mt-3 block font-medium text-xl text-[#333333] mb-4">Social Security Number</label>
               <div className="flex gap-4 border border-[#E0E0E0] rounded-md py-2 px-3 focus-within:ring-2 focus-within:ring-[#034A3D]">
      <input
        id="ssn"
        name="ssn"
        type="text"
        placeholder="123-45-6789"
        className="flex-1 outline-none text-sm text-gray-700 mr-5"
        maxLength={11}
       value={formData.userDetails?.SSN || ''}
        onChange={(e) => setFormData({ ...formData, ssn: e.target.value })}
        readOnly={!!formData.userDetails?.SSN} // ✅ make it read-only if SSN exists
      />
    </div>
            </>
          )}
          <div className="flex flex-col gap-2 mb-4 py-4  mt-4">
  <label htmlFor="medical_condition" className="block font-medium text-xl text-[#333333]">
    Please explain your condition(s) in detail below, and your medications.
  </label>
  <div className="border border-[#E0E0E0] rounded-md py-2 px-3 focus-within:ring-2 focus-within:ring-[#034A3D]">
    <textarea
      name="medical_condition"
      id="medical_condition"
     value={formData.medicaldescription || ""}
       onChange={(e) =>
               setFormData({ ...formData, medicaldescription: e.target.value })
             }
      className="w-full border-0 outline-none focus:outline-none focus:ring-0 resize-y"
      rows={2} // optional, controls height
    readOnly
    />
  </div>
</div>

          {/* File Upload / View */}
          <div className="mt-6 border-2 border-dashed border-[#E0E0E0] rounded-md bg-[#F4F4F4] p-2 flex flex-col items-center justify-center">
            {image ? (
           
              <a  href={`${environment.backendUrl}${image}`} target="_blank" rel="noopener noreferrer" className="cursor-pointer flex flex-col items-center">
                <span className="text-blue-500 underline">Click here to view document</span>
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
