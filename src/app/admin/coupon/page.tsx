"use client"

import { useEffect, useState,useRef } from "react";
import { AllCouponDetail, CreateCoupon } from "../../service/config.service";
import { toast } from "react-toastify";
import { useForm } from "react-hook-form";
import { environment } from "../../environment/environment";
import { env } from "node:process";
import Link from "next/link";


const formatDate = (dateString: string) => {
    const date = new Date(dateString); // Convert string to Date object
    const day = String(date.getDate()).padStart(2, '0'); // Get day and pad single digits with leading zero
    const month = String(date.getMonth() + 1).padStart(2, '0'); // Get month (0-based, so add 1) and pad it
    const year = date.getFullYear(); // Get the year
  
    return `${month}-${day}-${year}`; // Return the formatted date in dd-mm-yyyy
  };

export default function Coupon() {
   const apiurl=`${environment.apiURL}`;
    const [openDropdownId, setOpenDropdownId] = useState<string | null>(null);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isCopiedCode,setIsCopiedCode]=useState(false);
    const [coupons, setCoupons] = useState([]);
    const [isModalOpenEdit, setIsModalOpenEdit] = useState(false);
    const [selectedCoupon, setSelectedCoupon] = useState<any>(null);
    const [count,setCount]=useState(0)
    const {
        register,
        handleSubmit,
        reset,
        setValue,
        formState: { errors },
      }:any = useForm();
       const dropdownRef = useRef<HTMLDivElement | null>(null);
      const handleCodeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const upper = e.target.value.toUpperCase();
        setValue("coupon_code", upper);
      };

      const handlePercentageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        // Remove any non-numeric characters except for the decimal point
        let value = e.target.value.replace(/[^0-9.]/g, "");
        
        // If value is valid, set it back with the percentage symbol
        if (value && !isNaN(parseFloat(value))) {
          value = value.replace(/(\.\d{2}).*/, "$1"); // Limit to 2 decimals
          setValue("percentage", value);  // Update the form state with the percentage value
        }
      };


      const fetchCouponData = async () => {
        const res = await AllCouponDetail();
        setCoupons(res.data);
      };
      const deleteCoupon=async(id:any)=>{

        const del = await fetch(`${apiurl}admin/delete-coupon/${id}`)
        const response = await del.json()
        if(response.success){
          setCount(count+1)
          toast.success('deleted successfully.')
        }else{
          toast.error('something went wrong.')
        }
      }
      useEffect(() => {
        fetchCouponData();

      }, [count]);
useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setOpenDropdownId(null);
      }
    }
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);


      const transformCouponData=(data:any)=> {
  return {
    coupon_code: data.coupon_code,
    discount_type: data.discount_type,
    end_date: data.end_date,
    start_date: data.start_date,
    status: data.status,
    card_new: {
      discount_rate: data.new_rate
    },
    card_renewal: {
      discount_rate: data.renewal_rate
    }
  };
}





      const onSubmit = async (data: any) => {
      

      //   return
        const newData = transformCouponData(data);
        const response = await CreateCoupon(newData);
        if (response.success) {
          toast.success(response.message);
          fetchCouponData();
          setIsModalOpen(false);
          reset();
        } else {
          toast.error(response.error);
        }
      };
      
      const handleCopy2=(coupon:any)=>{
        const textToCopy =`${environment.discountCouponUrl}${coupon}`  ;
        navigator.clipboard.writeText(textToCopy).then(() => {

          setIsCopiedCode(true);  
          if(isCopiedCode ){
            toast.success("LINK COPIED");
          }
         
        //   setTimeout(() => setIsCopiedCode(false), 2000);  
        }).catch((err) => {
          console.error("Failed to copy text: ", err);
        });
      }

      const handleSave = (e: React.FormEvent,data:any) => {
        e.preventDefault
        console.log('Saved Coupon:', data);
        setCount(count+1)
        // Add your API call or state update logic here
      };
      const handleEditClick = (coupon: any) => {
        setSelectedCoupon(coupon); // set the data for the modal
        setIsModalOpenEdit(true);
      };

    

    return (
        <>

<div className="py-4 border-b border-b-[#D9D9D9] border-solid px-7">
        <h1 className="text-2xl text-[#034A3D]">Coupons</h1>
        <div className="justify-between flex">
        <p className="text-sm pt-2">
          <span className="text-[#034A3D]"><Link href="/" className="hover:underline">Dashboard</Link></span> &gt; Coupons
        </p>
        <button
    onClick={() => setIsModalOpen(true)}
    className="mb-4 bg-[#034A3D] text-white px-4 py-2 rounded "
  >
    Add Coupon
  </button>
        </div>
      </div>

        <main className="flex-1 p-6">
           <div className="flex justify-end">
 
</div>

      {/* {
  "coupon_code": "SAVE20",  
  "start_date": "2025-05-01",
  "end_date": "2025-05-31",
  "percentage": "20",
  "status": "active"
} */}


{isModalOpen && (
      <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-50">
  <div className="bg-white p-6 rounded-lg shadow-lg w-full max-w-md">
    <h2 className="text-lg font-semibold mb-4">Add New Coupon</h2>

    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">

      {/* Coupon Code */}
      <div>
        <label htmlFor="coupon_code" className="block text-sm font-medium text-gray-700 mb-1">
          Coupon Code
        </label>
        <input
          id="coupon_code"
          type="text"
          placeholder="Coupon Code"
          {...register("coupon_code", { required: "Coupon code is required" })}
          onChange={handleCodeChange}
          className="w-full p-2 border rounded"
        />
        {errors.coupon_code && (
          <p className="text-red-500 text-sm">{errors.coupon_code.message}</p>
        )}
      </div>

      {/* Start Date */}
      <div>
        <label htmlFor="start_date" className="block text-sm font-medium text-gray-700 mb-1">
          Start Date
        </label>
        <input
          id="start_date"
          type="date"
          {...register("start_date", { required: "Start date is required" })}
          className="w-full p-2 border rounded"
        />
        {errors.start_date && (
          <p className="text-red-500 text-sm">{errors.start_date.message}</p>
        )}
      </div>

      {/* End Date */}
      <div>
        <label htmlFor="end_date" className="block text-sm font-medium text-gray-700 mb-1">
          End Date
        </label>
        <input
          id="end_date"
          type="date"
          {...register("end_date", { required: "End date is required" })}
          className="w-full p-2 border rounded"
        />
        {errors.end_date && (
          <p className="text-red-500 text-sm">{errors.end_date.message}</p>
        )}
      </div>

      {/* Discount Type */}
<div>
  <label htmlFor="discount_type" className="block text-sm font-medium text-gray-700 mb-1">
    Discount Type
  </label>
  <select
    id="discount_type"
    {...register("discount_type", { required: "Discount type is required" })}
    className="w-full p-2 border rounded"
  >
    <option value="">Select type</option>
    <option value="percentage">Percentage</option>
    <option value="amount">Amount</option>
  </select>
  {errors.discount_type && (
    <p className="text-red-500 text-sm">{errors.discount_type.message}</p>
  )}
</div>

{/* Discount Rate */}
<div style={{display:'flex',justifyContent:'space-between'}}>
  <div>
  <label htmlFor="new_rate" className="block text-sm font-medium text-gray-700 mb-1">
    New Card
  </label>
  <input type="number" defaultValue={0} min="0"
    onChange={(e) => {
      const value = e.target.value.replace(/[^0-9.]/g, "").replace(/(\.\d{2}).*/, "$1");
      setValue("new_rate", value);
    }}
    id="new_rate"
    {...register("new_rate", { required: "Discount type is required" })}
    className="w-full p-2 border rounded"
  />
    {/* <option value="">Select type</option>
    <option value="percentage">Percentage</option>
    <option value="amount">Amount</option>
  </input> */}
  {errors.discount_type && (
    <p className="text-red-500 text-sm">{errors.new_rate.message}</p>
  )}
  </div>
  <div>
  <label htmlFor="renewal_rate" className="block text-sm font-medium text-gray-700 mb-1">
    Renew Card
  </label>
  <input type="number" defaultValue={0} min="0"   onChange={(e) => {
      const value = e.target.value.replace(/[^0-9.]/g, "").replace(/(\.\d{2}).*/, "$1");
      setValue("renewal_rate", value);
    }}
    id="renewal_rate"
    {...register("renewal_rate", { required: "Discount type is required" })}
    className="w-full p-2 border rounded"
  />
    {/* <input type="number" defaultValue={0} /> */}
 
  {errors.discount_type && (
    <p className="text-red-500 text-sm">{errors.renewal_rate.message}</p>
  )}
  </div>
</div>


      {/* Status */}
      <div>
        <label htmlFor="status" className="block text-sm font-medium text-gray-700 mb-1">
          Status
        </label>
        <select
          id="status"
          {...register("status", { required: "Status is required" })}
          className="w-full p-2 border rounded"
        >
          <option value="">Select status</option>
          <option value="active">Active</option>
          <option value="inactive">Inactive</option>
        </select>
        {errors.status && (
          <p className="text-red-500 text-sm">{errors.status.message}</p>
        )}
      </div>

      {/* Actions */}
      <div className="flex justify-end gap-2">
        <button
          type="button"
          onClick={() => {
            setIsModalOpen(false);
            reset();
          }}
          className="px-4 py-2 bg-gray-200 rounded hover:bg-gray-300"
        >
          Cancel
        </button>
        <button
          type="submit"
          className="px-4 py-2 bg-[#034A3D] text-white rounded"
        >
          Save
        </button>
      </div>
    </form>
  </div>
</div>

      )}

<div className="bg-white  border border-[#E0E0E0] mt-5">
          <table className="w-full border-collapse ">
            <thead>
              <tr className="bg-gray-100">
                <th className="text-left p-3 text-sm text-[#555555] font-semibold">Sr.No.</th>
                <th className="text-left p-3 text-sm text-[#555555] font-semibold">Coupon Code</th>
                <th className="text-left p-3 text-sm text-[#555555] font-semibold">Start Date</th>
                <th className="text-left p-3 text-sm text-[#555555] font-semibold">End Date</th>
{/* <th className="text-left p-3 text-sm text-[#555555] font-semibold">New Card Discount</th>
<th className="text-left p-3 text-sm text-[#555555] font-semibold">Renew Card Discount</th> */}
<th className="text-left p-3 text-sm text-[#555555] font-semibold">Discount Type</th>
<th className="text-left p-3 text-sm text-[#555555] font-semibold">Coupon Usage</th>
                <th className="text-left p-3 text-sm text-[#555555] font-semibold">Status</th>
                <th className="text-left p-3 text-sm text-[#555555] font-semibold">Action</th>
              </tr>
            </thead>
            <tbody>
                {coupons.length > 0 ? (
                coupons.map((val:any,index:any)=>{
                    console.log(val)
                    return(
                        <tr key={index}>
                        <td className="p-3">{(index + 1) < 10 ? `0${index + 1}` : index + 1}</td>
                        <td className="p-3" onClick={() => handleCopy2(val.coupon_code)}>
  <div className="flex items-center gap-2">
    <img src="/img/copy 1.png" alt="copy" className="w-4 h-4 cursor-pointer" />
  
    {val.coupon_code}
  </div>
</td>

                        <td className="p-3">{formatDate(val.start_date)}</td>
                        <td className="p-3">{formatDate(val.end_date)}</td>
{/* <td className="p-3">{val.card_new.discount_rate}</td>
<td className="p-3">{val.card_renewal.discount_rate}</td> */}
<td className="p-3">{val.discount_type}</td>
<td className="p-3">{val.usageCount}

</td>
                        <td className={`p-3 text-sm ${
            val.status === 'active' ? 'text-green-600 font-medium' : 'text-gray-500'
          }`}>{val.status.charAt(0).toUpperCase() + val.status.slice(1)}</td>

  <td className="p-3 relative">
                            <button
                              onClick={() =>
                                setOpenDropdownId(prev => prev === `${index}` ? null : `${index}`)
                              }
                              className="text-2xl"
                            >
                              &#x22EE;
                            </button>
                        
                            
                           {openDropdownId === `${index}` && (
  <div
    ref={dropdownRef}
    className="absolute right-0 mt-2 w-40 bg-white border border-gray-200 rounded shadow z-10"
  >
    <Link href={`/coupon/${val._id}`}  className="block px-4 py-2 text-dark hover:text-[#034A3D]">
     Coupon Claims
    </Link>

    <button
      onClick={() => handleEditClick(val)}
      className="w-full text-left px-4 py-2 text-dark hover:text-[#034A3D]"
    >
      Edit
    </button>

    <button
      onClick={() => {
        const confirmed = window.confirm('Are you sure you want to delete this coupon?');
        if (confirmed) {
          deleteCoupon(val._id);
        }
      }}
      className="w-full text-left px-4 py-2 text-dark hover:text-[#034A3D]"
    >
      Delete
    </button>
  </div>
)}

                          </td>







                        </tr> 

                )})
               ) : (
    <tr>
      <td colSpan={8} className="text-center py-6 text-gray-500">
        No coupons available
      </td>
    </tr>
              
             ) }
         
            </tbody>
          </table>
        </div>


        <EditCouponModal
        
        isOpen={isModalOpenEdit}
        onClose={() => setIsModalOpenEdit(false)}
        onSave={()=>setCount(count+1)}
        initialData={selectedCoupon}
      />
              

        </main>

        </>
    );
}

/////next component for edit coupon modal

type Props = {

  isOpen: boolean;
  onClose: () => void;
  onSave: () => void;
  initialData?: {
    _id:any,
    coupon_code: string;
    start_date: any;
  end_date: any;
    status: 'active' | 'inactive';
    discount_type:any;
    card_new:any;
    card_renewal:any;


  };
};

 function EditCouponModal({ isOpen, onClose, onSave, initialData }: Props) {
  if (!isOpen) return null;
  // const formatDate = (dateString: string) => {
  //   const date = new Date(dateString); // Convert string to Date object
  //   const day = String(date.getDate()).padStart(2, '0'); // Get day and pad single digits with leading zero
  //   const month = String(date.getMonth() + 1).padStart(2, '0'); // Get month (0-based, so add 1) and pad it
  //   const year = date.getFullYear(); // Get the year
  
  //   return `${day}-${month}-${year}`; // Return the formatted date in dd-mm-yyyy
  // };
  function formatDateToInput(dateString: string): string {
    const date = new Date(dateString);
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`; // ✅ Correct format for <input type="date" />
  }
  
  const [form, setForm] = useState<any>({
  id: initialData?._id || '',
  coupon_code: initialData?.coupon_code || '',
  start_date: initialData?.start_date ? formatDateToInput(initialData.start_date) : '',
  end_date: initialData?.end_date ? formatDateToInput(initialData.end_date) : '',
  discount_type: initialData?.discount_type || 'percentage',
  card_new:{discount_rate: initialData?.card_new?.discount_rate || 0},
  card_renewal:{discount_rate: initialData?.card_renewal.discount_rate || 0},
  
  status: initialData?.status || 'active',
});

  console.log(form)

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    if (name === 'card_new') {
    setForm((prev: any) => ({
      ...prev,
      card_new: {
        ...prev.card_new,
        discount_rate: value
      }
    }));
  } else if (name === 'card_renewal') {
    setForm((prev: any) => ({
      ...prev,
      card_renewal: {
        ...prev.card_renewal,
        discount_rate: value
      }
    }));
  } else {
    setForm((prev:any) => ({
      ...prev,
      [name]: name === 'percentage' ? parseFloat(value) : value,
    }))};
  };

  

const handleSubmit = async (e: React.FormEvent) => {
  e.preventDefault();

  try {
      
    const response = await fetch(`${environment.apiURL}admin/update-coupon`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ data: form }),
    });

    const result = await response.json();

    if (response.ok && result.success) {
      
      toast.success('Coupon updated successfully!');
      onSave()
      onClose();
    } else {
      toast.error(result.message || 'Failed to update coupon.');
    }

  } catch (error) {
    console.error('Update error:', error);
    toast.error('Something went wrong. Please try again.');
  }
};




  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
      <div className="bg-white rounded-md p-6 w-full max-w-md shadow-lg">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-semibold">Edit Coupon</h2>
          <button onClick={onClose} className="text-gray-500 hover:text-black text-2xl">&times;</button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium">Coupon Code</label>
            <input
              type="text"
              name="coupon_code"
              value={form.coupon_code}
              onChange={handleChange}
              className="w-full border rounded px-3 py-2 mt-1"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium">Start Date</label>
            <input
              type="date"
              name="start_date"
              value={form.start_date}
              onChange={handleChange}
              className="w-full border rounded px-3 py-2 mt-1"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium">End Date</label>
            <input
              type="date"
              name="end_date"
              value={form.end_date}
              onChange={handleChange}
              className="w-full border rounded px-3 py-2 mt-1"
              required
            />
          </div>

         {/* Discount Type */}
<div>
  <label className="block text-sm font-medium">Discount Type</label>
  <select
    name="discount_type"
    value={form.discount_type}
    onChange={handleChange}
    className="w-full border rounded px-3 py-2 mt-1"
    required
  >
    <option value="percentage">Percentage</option>
    <option value="amount">Amount</option>
  </select>
</div>

{/* Discount Rate */}
<div style={{display:"flex",justifyContent:"space-between"}}>
<div>
  <label className="block text-sm font-medium">New Card Discount</label>
  <input
    type="number"
    name="card_new"
    value={form.card_new.discount_rate}
    onChange={handleChange}
    className="w-full border rounded px-3 py-2 mt-1"
    min="0"
    required
  />
</div>
<div>
 <label className="block text-sm font-medium"> Renewal Discount</label>
  <input
    type="number"
    name="card_renewal"
    value={form.card_renewal.discount_rate}
    onChange={handleChange}
    className="w-full border rounded px-3 py-2 mt-1"
    min="0"
    required
  />
  </div>
</div>
{/* Coupon Type */}
<div>
  <label className="block text-sm font-medium">Applies To</label>
  <select
    name="type"
    value={form.type}
    onChange={handleChange}
    className="w-full border rounded px-3 py-2 mt-1"
    required
  >
    <option value="all">All</option>

    <option value="new">New</option>
    <option value="renewal">Renewal</option>
  </select>
</div>


          <div>
            <label className="block text-sm font-medium">Status</label>
            <select
              name="status"
              value={form.status}
              onChange={handleChange}
              className="w-full border rounded px-3 py-2 mt-1"
              required
            >
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>
          </div>

          <div className="flex justify-end gap-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 bg-gray-300 text-black rounded hover:bg-gray-400"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-6 py-2 bg-[#034A3D] text-white rounded "
            >
              Save
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
