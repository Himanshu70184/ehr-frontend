"use client";

import { useParams, useRouter } from "next/navigation";
import { useState, useEffect } from "react";
import ButtonLoader from "@/src/app/components/ButtonLoader";
import { toast } from "react-toastify";
import { uploadAddtionalDocument,appointmentData } from "@/src/app/service/config.service";

export default function UploadDocumentPage() {
  const params:any = useParams(); // get URL params
  const appointmentId = params.id; // assuming your route is like /upload-document/[id]
  const router = useRouter();
  const [additionDocument, setAdditionDocument] = useState<string>("");
  const [loading,setLoading]=useState<any>(false);
  const [formData, setFormData] = useState({
    appointment_id: appointmentId || "",
    file: null as File | null,
  });
  const [previewImg, setPreviewImg] = useState<string | null>(null);
  const [showAddDocumentModal, setShowAddDocumentModal] = useState(true);

  // If params.id changes, update state
    useEffect(() => {
    if (!params?.id) return;
    const fetchApi = async () => {
      try {
        const response = await appointmentData(params.id); // <-- Access id directly
        console.log("reponse", response);
        setAdditionDocument(response.data.appointment.addtional_document);
      
      } catch (error) {
        console.error("Failed to fetch appointment details:", error);
      } finally {

      }
    };
    fetchApi();
   
  }, [params?.id]);
  useEffect(() => {
    setFormData(prev => ({ ...prev, appointment_id: appointmentId || "" }));
  }, [appointmentId]);

  // Handle file change & preview
  const handleChangeImage = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size >  5 * 1024 * 1024) {
      toast.error("File size must be less than 5 MB");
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
    setLoading(true);
    if (!formData.file) {
      toast.error("Please select a file to upload");
      setLoading(false);
      return;
    }

    try {
      const data:any = new FormData();
      data.append("id", formData.appointment_id);
      data.append("file", formData.file);

      const result = await uploadAddtionalDocument(data);

      if (result.success) {
        toast.success("Document uploaded successfully");
        router.push('/');
        setShowAddDocumentModal(false);
        setFormData({ appointment_id: appointmentId || "", file: null });
        setPreviewImg(null);
      } else {
        setLoading(false);
        toast.error(result.message || "Upload failed");
      }
    } catch (err) {
      setLoading(false);
      console.error("Error uploading document:", err);
      toast.error("Something went wrong");
    }
  };


if(additionDocument){
  setLoading(false);
  router.push('/');
  toast.info("You have already uploaded the  addtional document");
  return null;
}
else{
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
                  (Image size must be less than 5 MB)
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
              onClick={() => {
    setShowAddDocumentModal(false);
    router.back(); // 👈 Redirects to dashboard
  }}
              className="px-4 py-2 border border-dark text-sm text-gray-600 hover:bg-gray-200 rounded"
            >
              Cancel
            </button>
            <ButtonLoader loading={loading} >
               Confirm
            </ButtonLoader>
            {/* <button
              type="submit"
              className="px-4 py-2 bg-[#034A3D] text-white rounded"
            >
              Confirm
            </button> */}
          </div>
        </form>
      </div>
    </div>
  );
}
}
