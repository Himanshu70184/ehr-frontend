"use client";
import {userCouponDetails} from "@/src/app/service/config.service"
import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";

export default function CouponAppliedUserDetails() {
const [couponDetails, setCouponDetails] = useState<any>(null);
const {id} = useParams();
useEffect(() => {
  const fetchCouponDetails = async () => {
    try {
      const response = await userCouponDetails(id);
      if (response.success) {
        console.log("Coupon details fetched successfully:", response.data);
        setCouponDetails(response.data);
      } else {
        console.error("No coupon details found in the response");
      }
    } catch (error) {
      console.error("Error fetching coupon details:", error);
    }
  };
  fetchCouponDetails();
}, []);

  return (


   <>
   <main className="flex-1 p-6">
   <div className="flex justify-between items-center py-6 border-b border-b-[#D9D9D9]">
  <div>
    <h1 className="text-2xl text-[#034A3D]">User Details</h1>
    <p className="text-sm pt-2">
      <span className="text-[#034A3D] cursor-pointer hover:underline">
        Coupon
      </span>{" "}
      &gt; Patients
    </p>
  </div>
</div>

  <div className="bg-white  border border-[#E0E0E0] mt-5">
          <table className="w-full border-collapse border">
            <thead className="border">
              <tr className="bg-gray-100">
                {/* <th className="p-3 text-sm text-[#555555] font-semibold text-left">
                  <input type="checkbox" />
                </th> */}
                <th className="p-3 text-sm text-[#555555] font-semibold text-left">PRN</th>
                <th className="p-3 text-sm text-[#555555] font-semibold text-left">Name</th>
                <th className="p-3 text-sm text-[#555555] font-semibold text-left">Email</th>
                {/* <th className="p-3 text-sm text-[#555555] font-semibold text-left">State</th> */}
                <th className="p-3 text-sm text-[#555555] font-semibold text-left">Status</th>
                {/* <th className="p-3 text-sm text-[#555555] font-semibold text-left">Action</th> */}
              </tr>
            </thead>
            <tbody>

                {couponDetails && couponDetails.length > 0 ? (
  couponDetails.map((user: any, index: number) => (
    <tr key={user._id} className="border-b">
      <td className="p-3 text-sm">{user.prn}</td>
      <td className="p-3 text-sm text-[#555555]">
        {user.first_name.charAt(0).toUpperCase() + user.first_name.slice(1)}{" "}
        {user.last_name.charAt(0).toUpperCase() + user.last_name.slice(1)}
      </td>
      <td className="p-3 text-sm text-[#555555]">{user.email}</td>
      <td
        className={`p-3 text-sm font-medium ${
          user.status === "active"
            ? "text-green-600"
            : user.status === "inactive"
            ? "text-red-500"
            : "text-gray-500"
        }`}
      >
        {user.status.charAt(0).toUpperCase() + user.status.slice(1)}
      </td>
    </tr>
  ))
) : (
  <tr>
    <td
      colSpan={4} // 👈 update this number based on your total columns
      className="p-3 text-center text-gray-500"
    >
      No users have claimed this coupon
    </td>
  </tr>
)}

        


            </tbody>
            </table>
            </div>
</main>

   </>
  );
}