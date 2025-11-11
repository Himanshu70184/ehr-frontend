"use client";

import { useState } from "react";
import { toast } from "react-toastify";
import {uploadAddtionalDocument} from "@/src/app/service/config.service";
export default function UploadDocumentPage() {
  const [formData, setFormData] = useState({
    appointment_id: "",
    file: null as File | null,
  });
  const [previewImg, setPreviewImg] = useState<string | null>(null);
  const [showAddDocumentModal, setShowAddDocumentModal] = useState(true);

  // Handle file change & preview
  const handleChangeImage = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 500 * 1024) {
      toast.error("File size must be less than 500KB");
      return;
    }

    setFormData(prev => ({ ...prev, file }));
    const reader = new FileReader();
    reader.onloadend = () => setPreviewImg(reader.result as string);
    reader.readAsDataURL(file);
  };

  // Handle form submission
const handleDocumentsubmit = async (e: React.FormEvent) => {
  e.preventDefault();

  if (!formData.file) {
    toast.error("Please select a file to upload");
    return;
  }

  try {
    const data = new FormData();
    data.append("id", formData.appointment_id);
    data.append("file", formData.file);

    // Call your API helper
    const result = await uploadAddtionalDocument(data);

    if (result.success) {
      toast.success("Document uploaded successfully");
      setShowAddDocumentModal(false);
      setFormData({ appointment_id: "", file: null });
      setPreviewImg(null);
    } else {
      toast.error(result.message || "Upload failed");
    }
  } catch (err) {
    console.error("Error uploading document:", err);
    toast.error("Something went wrong");
  }
};


  if (!showAddDocumentModal) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-30 flex items-center justify-center z-50">
      <div className="bg-white p-6 rounded shadow-md w-full max-w-md">
        <h2 className="text-xl font-semibold mb-4">Add Document</h2>
        <form onSubmit={handleDocumentsubmit}>
          <input
            type="hidden"
            name="appointment_id"
            value={formData.appointment_id}
          />

          {/* File Upload */}
          <div className="mt-6 bg-white border-2 border-dashed border-[#E0E0E0] rounded-md p-6 flex flex-col items-center justify-center">
            <label
              htmlFor="file-upload"
              className="cursor-pointer flex flex-col items-center"
            >
              {previewImg && (
                <img
                  src={previewImg}
                  alt="file preview"
                  className="w-[400px] h-[200px] object-contain mb-2"
                />
              )}
              <p className="text-gray-600 mt-2 text-center">
                Upload Your Document <br />
                <span className="text-sm text-red-600 font-medium">
                  (Image size must be less than 500KB)
                </span>
              </p>
            </label>
            <input
              id="file-upload"
              type="file"
              accept="image/*"
              className="hidden"
              onChange={handleChangeImage}
            />
          </div>

          {/* Buttons */}
          <div className="flex justify-end space-x-2 mt-4">
            <button
              type="button"
              onClick={() => setShowAddDocumentModal(false)}
              className="px-4 py-2 border border-dark text-sm text-gray-600 hover:bg-gray-200 rounded"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 bg-[#034A3D] text-white rounded"
            >
              Confirm
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
