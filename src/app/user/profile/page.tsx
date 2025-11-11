"use client";

import Link from "next/link";
import { useState, useEffect } from "react";
import { toast } from "react-toastify";
import "react-datepicker/dist/react-datepicker.css";
import DatePicker from "react-datepicker";
import { format, parseISO } from "date-fns";
import { updateProfile, updatePassword,fetchUserProfile } from "../../service/config.service";
import { capitalizeFirstLetter } from "@/src/utils/capitalize";
import {formatToUS} from '@/src/utils/dateHelpers';
export default function Profile() {
  const [userDetails, setUserDetails] = useState<any>(null);
  const [formattedDOB, setFormattedDOB] = useState<string | null>(null);
  const [isEditing, setIsEditing] = useState<boolean>(false);
  const [updatedUserDetails, setUpdatedUserDetails] = useState<any>(null);
  const [isSaving, setIsSaving] = useState<boolean>(false);
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isUpdatingPassword, setIsUpdatingPassword] = useState(false);
function parseDateOnly(isoString: string): Date {
  const [year, month, day] = isoString.split("T")[0].split("-").map(Number);
  return new Date(year, month - 1, day); // month is 0-based
}

  // Load user data from localStorage on mount
  useEffect(() => {
  const fetchUser = async () => {
    const stored = localStorage.getItem("data");
    const parsed = stored ? JSON.parse(stored) : null;

    if (!parsed?._id) return;

    const response = await fetchUserProfile(parsed._id);

    if (response.success) {
      setUserDetails(response.data);
      setUpdatedUserDetails(response.data);

      if (response?.data?.DOB) {
        const date = parseDateOnly(response.data.DOB);
        setFormattedDOB(format(date, "MM-dd-yyyy"));
      }
    } else {
      toast.error(response.message || "Failed to fetch user profile");
    }
  };

  fetchUser();
}, []);

//     if (data) {
//       const profileData = JSON.parse(data);
//       setUserDetails(profileData);
//       setUpdatedUserDetails(profileData);

//     if (profileData.DOB) {
// const date = parseDateOnly(profileData.DOB);
// setFormattedDOB(format(date, "dd-MM-yyyy"));
// }
//     }
//   }, []);

  const handleEditClick = () => setIsEditing(true);

  const handleCancelEdit = () => {
    setIsEditing(false);
    setUpdatedUserDetails(userDetails);
    setNewPassword("");
    setConfirmPassword("");
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setUpdatedUserDetails((prev: any) => ({
      ...prev,
      [name]: value,
    }));

    if (name === "DOB" && value) {
      // Update formatted DOB immediately when editing date
      const date = new Date(value);
      setFormattedDOB(
        date.toLocaleDateString("en-GB", {
          day: "2-digit",
          month: "long",
          year: "numeric",
        })
      );
    }
  };

  const handleSaveClick = async () => {
    try {
      setIsSaving(true);

      // Prepare payload with DOB converted to ISO string if exists
      const dobDate = updatedUserDetails.DOB
        ? new Date(updatedUserDetails.DOB).toISOString()
        : null;

      const payload = { ...updatedUserDetails, DOB: dobDate };

      const response = await updateProfile(payload, updatedUserDetails.email);

      if (response.success) {
        // Update states and localStorage with fresh data
        localStorage.setItem("data", JSON.stringify(response.data));
        setUserDetails(response.data);
        setUpdatedUserDetails(response.data);

        // Update formatted DOB for display outside edit mode
        if (response.data.DOB) {
          const date = new Date(response.data.DOB);
          setFormattedDOB(
  date.toLocaleDateString("en-US", {
    month: "2-digit",
    day: "2-digit",
    year: "numeric",
  })
);

        }

        toast.success(response.message || "Profile updated successfully");
        //window.location.reload();
        setIsEditing(false);
      } else {
        toast.error(response.message || "Failed to update profile");
      }
    } catch (err) {
      toast.error("An error occurred while saving.");
    } finally {
      setIsSaving(false);
    }
  };

  const handlePasswordUpdate = async () => {
    if (!newPassword || !confirmPassword) {
      toast.error("Both password fields are required.");
      return;
    }

    if (newPassword !== confirmPassword) {
      toast.error("Passwords do not match.");
      return;
    }

    try {
      setIsUpdatingPassword(true);
      const response = await updatePassword(updatedUserDetails._id, newPassword);

      if (response.success) {
        toast.success("Password updated successfully.");
        // window.location.reload();
        setIsEditing(false);
        setNewPassword("");
        setConfirmPassword("");
      } else {
        toast.error(response.message || "Failed to update password.");
      }
    } catch {
      toast.error("Something went wrong while updating password.");
    } finally {
      setIsUpdatingPassword(false);
    }
  };

  return (
    <>
      <div className="flex items-center py-6 border-b border-[#D9D9D9] px-7 justify-between">
        <div>
          <h2 className="text-2xl text-[#034A3D]">My Profile</h2>
          <p className="text-sm text-[#333333]">
            <Link href="/" className="hover:underline text-[#034A3D]">
              Dashboard
            </Link>{" "}
            &gt; My Profile
          </p>
        </div>

        {!isEditing && (
          <button
            onClick={handleEditClick}
            className="px-4 py-2 border border-[#034A3D] text-[#034A3D] rounded font-medium flex items-center gap-2"
          >
            <img src="/img/fi_10337163.png" alt="edit" className="h-4" />
            Edit
          </button>
        )}
      </div>

      <main className="flex-1 p-6 pt-12 space-y-6 pb-12">
        {userDetails && (
          <>
            {/* Profile Overview */}
            <div className="bg-white border border-[#D9D9D9] p-6 rounded">
              <div className="md:flex items-center gap-6">
                <img
                  src="/img/Group 427321056.png"
                  alt="user"
                  className="h-20 md:h-25"
                />
                <div className="space-y-2">
                  <p className="text-[#333333] text-base lg:text-xl font-normal">
                    {capitalizeFirstLetter(userDetails.first_name)} {capitalizeFirstLetter(userDetails.last_name)}
                  </p>
                  <p className="text-[#828282] text-base md:text-xl">
                    {userDetails.email}
                  </p>
                </div>
              </div>
            </div>

            {/* Personal Info */}
            <div className="bg-white border border-[#D9D9D9] p-6 rounded ">
              <h2 className="text-[#333333] font-medium text-base md:text-xl mb-6">
                Personal Information
              </h2>

              <div className="flex flex-wrap gap-x-10 gap-y-6">
                {/* First Name */}
                <div className="min-w-[200px]">
                  <p className="text-sm text-[#00000099]">First Name</p>
                  {isEditing ? (
                    <input
                      name="first_name"
                      value={capitalizeFirstLetter(updatedUserDetails.first_name) || ""}
                      onChange={handleInputChange}
                      className="w-full border border-gray-300 rounded px-2 py-1"
                    />
                  ) : (
                    <p className="text-[#000000DE]">
                      {capitalizeFirstLetter(userDetails.first_name) || "-"}
                    </p>
                  )}
                </div>

                {/* Last Name */}
                <div className="min-w-[200px]">
                  <p className="text-sm text-[#00000099]">Last Name</p>
                  {isEditing ? (
                    <input
                      name="last_name"
                      value={capitalizeFirstLetter(updatedUserDetails.last_name) || ""}
                      onChange={handleInputChange}
                      className="w-full border border-gray-300 rounded px-2 py-1"
                    />
                  ) : (
                    <p className="text-[#000000DE]">
                      {capitalizeFirstLetter(userDetails.last_name) || "-"}
                    </p>
                  )}
                </div>

               {/* Date of Birth */}
<div className="min-w-[200px]">
  <p className="text-sm text-[#00000099]">Date of Birth</p>
  {isEditing ? (
    <DatePicker
  selected={updatedUserDetails?.DOB ? new Date(updatedUserDetails.DOB) : null}
  onChange={(date: Date | null) => {
    if (date) {
      const utcDate = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()));
      setUpdatedUserDetails((prev: any) => ({
        ...prev,
        DOB: utcDate.toISOString(),
      }));
      setFormattedDOB(format(date, "MM-dd-yyyy")); // 👈 US format
    } else {
      setUpdatedUserDetails((prev: any) => ({ ...prev, DOB: null }));
      setFormattedDOB(null);
    }
  }}
  dateFormat="MM-dd-yyyy"  // 👈 US format for DatePicker input
  placeholderText="Select date of birth"
  className="w-full border border-gray-300 rounded px-2 py-1"
/>

  ) : (
    <p className="text-[#000000DE]">{formattedDOB || "-"}</p>
  )}
</div>

                {/* Email */}
                <div className="min-w-[200px]">
                  <p className="text-sm text-[#00000099]">Email</p>
                  <input
                    type="email"
                    disabled
                    value={updatedUserDetails.email || ""}
                    className="w-full rounded "
                  />
                </div>

                {/* Phone Number */}
                <div className="min-w-[200px]">
                  <p className="text-sm text-[#00000099]">Phone Number</p>
                  {isEditing ? (
                    <input
                      name="phone"
                      value={updatedUserDetails.phone || ""}
                      onChange={handleInputChange}
                      className="w-full border border-gray-300 rounded px-2 py-1"
                    />
                  ) : (
                    <p className="text-[#000000DE]">{userDetails.phone || "-"}</p>
                  )}
                </div>
              </div>

              {isEditing && (
                <div className="flex justify-end gap-4 mt-6">
                  <button
                    onClick={handleCancelEdit}
                    className="px-4 py-2 border border-gray-400 text-gray-600 rounded"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleSaveClick}
                    disabled={isSaving}
                    className="px-4 py-2 bg-[#034A3D] text-white rounded"
                  >
                    {isSaving ? "Saving..." : "Save"}
                  </button>
                </div>
              )}
            </div>

            {/* Update Password Section */}
            {isEditing && (
              <div className="bg-white border border-[#D9D9D9] p-6 rounded mt-6">
                <h2 className="text-[#333333] font-medium text-base md:text-xl mb-4">
                  Update Password
                </h2>
                <div className="flex flex-wrap gap-x-10 gap-y-6">
                  <div className="min-w-[200px]">
                    <p className="text-sm text-[#00000099]">New Password</p>
                    <input
                      type="password"
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      className="w-full border border-gray-300 rounded px-2 py-1"
                    />
                  </div>
                  <div className="min-w-[200px]">
                    <p className="text-sm text-[#00000099]">Confirm Password</p>
                    <input
                      type="password"
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      className="w-full border border-gray-300 rounded px-2 py-1"
                    />
                  </div>
                </div>

                <div className="flex justify-end gap-4 mt-6">
                  <button
                    onClick={handleCancelEdit}
                    className="px-4 py-2 border border-gray-400 text-gray-600 rounded"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handlePasswordUpdate}
                    disabled={isUpdatingPassword}
                    className="px-4 py-2 bg-[#034A3D] text-white rounded"
                  >
                    {isUpdatingPassword ? "Updating..." : "Update Password"}
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </main>
    </>
  );
}
