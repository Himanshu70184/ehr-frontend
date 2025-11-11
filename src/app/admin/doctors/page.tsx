'use client'

import Link from "next/link";
import { useEffect, useState } from "react";
import { deleteDoctor } from "../../service/config.service";
import { toast } from "react-toastify";
import { useAppSelector, useAppDispatch } from "@/src/hooks/hooks";
import { fetchDoctors } from "@/src/store/doctorSlice";
import {fetchDoctorsAppointment} from '@/src/store/docAllappointments';
import Cookies from 'js-cookie';
import { useRef } from "react";
import { useRouter } from "next/navigation";
import { fetchStaffPermissions } from "@/src/store/staffpermissions";
type PaginationProps = {
  page: number;
  totalPages: number;
  onPageChange: (newPage: number) => void;
};

export default function Doctors() {
  const [openDropdownIndex, setOpenDropdownIndex] = useState<number | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [query, setQuery] = useState<any>('');
  const [selectedDoctor, setSelectedDoctor] = useState<any>(null);
  const [count, setCount] = useState<number>(0);
  const[isAdmin,setIsAdmin]=useState<any>(null);
  const dispatch = useAppDispatch();
  const { docAppointment,status,error }: any = useAppSelector((state) => state.docAllAppointment);
  console.log(status)
  if(status=='succeeded'){
  console.log(docAppointment)
  }

  const [currentPage, setCurrentPage] = useState<number>(docAppointment?.page || 1);  // Default to page 1
  const [totalPages, setTotalPages] = useState<number>(docAppointment?.totalPages || 1); // Default to 1 page

  const dropdownRef = useRef<HTMLDivElement | null>(null);
 const router = useRouter();
  // Handle click outside dropdown to close it
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setOpenDropdownIndex(null);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  // Fetch doctors whenever the page changes or search query is updated
  useEffect(() => {
    dispatch(fetchDoctorsAppointment({ search: query, page: currentPage }));
    dispatch(fetchStaffPermissions());
  }, [dispatch]);

  // Delete doctor
  const DeleteDoctor = async (id: string) => {
    try {
      const response = await deleteDoctor(id);
      if (response.success) {
        toast.success(response.message);
        dispatch(fetchDoctorsAppointment({ search: query, page: currentPage }));  // Re-fetch doctors
        setCount(count + 1);  // Trigger rerender
      } else {
        toast.error(response.message);
      }
    } catch (error) {
      toast.error("Server error!");
    }
  };
  useEffect(()=>{
    const isAdminCookie = Cookies.get("Admin");
setIsAdmin(isAdminCookie);
  },[])

  // Dropdown toggle for options
  const toggleDropdown = (index: number) => {
    setOpenDropdownIndex((prev) => (prev === index ? null : index));
  };

  // View doctor details in modal
  const handleView = (doctor: any) => {
    setSelectedDoctor(doctor);
    setIsModalOpen(true);
  };

  // Handle form submit for search
  const handleSubmit = (e: any) => {
    e.preventDefault();
    console.log(query);
    dispatch(fetchDoctorsAppointment({ search: query, page: 1 }));  // Reset to page 1 on search
  };

  // Clear search
  const handleClear = () => {
    setQuery('');
    dispatch(fetchDoctorsAppointment({ search: '', page: 1 }));  // Reset to page 1 and empty search
  };

  // Pagination component
 const generatePagination = ({ page, totalPages, onPageChange }: PaginationProps) => {
  const pagesToShow = 5; // Number of pages to show at a time
  const pageNumbers = [];

  let startPage = Math.max(page - Math.floor(pagesToShow / 2), 1);
  let endPage = Math.min(startPage + pagesToShow - 1, totalPages);

  if (endPage - startPage < pagesToShow - 1) {
    startPage = Math.max(endPage - pagesToShow + 1, 1);
  }

  for (let i = startPage; i <= endPage; i++) {
    pageNumbers.push(i);
  }




  return (
    <div className="flex justify-end py-4">
      <div className="flex gap-2 items-center">
        {/* Previous Arrow */}
        <button
          onClick={() => page > 1 && onPageChange(page - 1)}
          disabled={page === 1}
          className={`border border-[#DFEAF2] p-3 rounded bg-white flex items-center justify-center ${
            page === 1 ? 'opacity-50 cursor-not-allowed' : 'hover:bg-gray-100'
          }`}
        >
          <img src="/img/Frame 5055 (1).png" alt="left" />
        </button>

        {/* Page Numbers */}
        {pageNumbers.map((pageNumber) => (
          <button
            key={pageNumber}
            onClick={() => onPageChange(pageNumber)}
            className={`border border-[#DFEAF2] p-3 rounded w-10 h-10 flex items-center justify-center ${
              pageNumber === page ? 'bg-[#034A3D] text-white' : 'bg-white text-black hover:bg-gray-100'
            }`}
          >
            {pageNumber}
          </button>
        ))}

        {/* Ellipsis & Last Page */}
        {totalPages > pageNumbers[pageNumbers.length - 1] && (
          <>
            <span className="px-2 text-gray-500">...</span>
            <button
              onClick={() => onPageChange(totalPages)}
              className="border border-[#DFEAF2] p-3 rounded w-10 h-10 bg-white hover:bg-gray-100"
            >
              {totalPages}
            </button>
          </>
        )}

        {/* Next Arrow */}
        <button
          onClick={() => page < totalPages && onPageChange(page + 1)}
          disabled={page === totalPages}
          className={`border border-[#DFEAF2] p-3 rounded bg-white flex items-center justify-center ${
            page === totalPages ? 'opacity-50 cursor-not-allowed' : 'hover:bg-gray-100'
          }`}
        >
          <img src="/img/Frame 5055.png" alt="right" />
        </button>
      </div>
    </div>
  );
};

const handlePageChange = (newPage: number) => {
  setCurrentPage(newPage);
    dispatch(fetchDoctorsAppointment({ search: query, page: newPage }));  // Reset to page 1 on search
};
const {permissions,status:statuspermssion,error:errorpermission} = useAppSelector((state:any) => state.staffpermissions);
console.log(permissions)
 function toTitleCase(str:any) {
  return str
    .toLowerCase()
    .split(' ')
    .map((word:any) => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}

  return (
    <>
      {/* Header */}
      <div className="flex justify-between items-center py-6 border-b border-b-[#D9D9D9] border-solid px-7">
        <div>
          <h1 className="text-2xl text-[#034A3D]">Doctors</h1>
          <p className="text-sm pt-2">
            <span className="text-[#034A3D] cursor-pointer hover:underline"><Link href="/">Dashboard</Link></span> &gt; Doctors
          </p>
        </div>
        {(permissions?.doctor?.create || isAdmin) && (
       <Link
          href="/create-doctor"
          className="px-5 py-2 border-3 rounded rounded bg-[#034A3D] text-white"
        >
          Create New Doctor
        </Link>
      )}
      {/* }  */}
      </div>

      {/* Table */}
      <main className="flex-1 p-6">
        <div className="flex justify-start mb-3">
          <form onSubmit={handleSubmit} className="flex space-x-4">
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search..."
              className="px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
            <button
              type="submit"
              className="px-4 py-2 bg-[#034A3D] text-white rounded  hover:bg-bg-[#034A3D]-600"
            >
              Submit
            </button>
            <button
              type="button"
              onClick={handleClear}
              className="px-5 py-2 bg-gray-300 text-gray-700 rounded   hover:bg-gray-400"
            >
              Clear
            </button>
          </form>
        </div>

        <div className="bg-white border border-[#E0E0E0]">
          <table className="w-full border-collapse  border">
            <thead className="border">
              <tr className="bg-gray-100">
                <th className="p-3 text-left text-sm font-semibold text-[#555555]">Sr.No.</th>
                <th className="p-3 text-left text-sm font-semibold text-[#555555]">Name</th>
                <th className="p-3 text-left text-sm font-semibold text-[#555555]">Email</th>
                <th className="p-3 text-left text-sm font-semibold text-[#555555]">Phone</th>
                 <th className="p-3 text-left text-sm font-semibold text-[#555555]">Price</th>
                <th className="p-3 text-left text-sm font-semibold text-[#555555]">Status</th>
                <th className="p-3 text-left text-sm font-semibold text-[#555555]">Action</th>
              </tr>
            </thead>
            <tbody>
              {docAppointment?.data && docAppointment?.data.length > 0 ? (
              docAppointment?.data?.map((val: any, index: number) => {
                console.log(docAppointment)
                return (
                  <tr className="border-b" key={index}>
                    <td className="p-3 text-sm font-medium text-dark hover:underline hover:text-[#034A3D] cursor-pointer" onClick={() => router.push(`/doctor-view/${val._id}`)}>
                      {(index + 1) < 10 ? `0${index + 1}` : index + 1}
                    </td>
                    <td className="p-3 text-sm font-medium text-[#333333] hover:text-[#034A3D] cursor-pointer" onClick={() => router.push(`/doctor-view/${val._id}`)}>
                      {val?.name?.charAt(0).toUpperCase() + val?.name?.slice(1)}
                    </td>
                    <td className="p-3 text-sm font-medium text-[#333333]">{val.email}</td>
                     <td className="p-3 text-sm font-medium text-[#333333]">{val.phone}</td>
                     <td className="p-3 text-sm font-medium text-[#333333]">${val.price}</td>
                    <td className="p-3 text-sm font-medium text-[#333333] "><span className=" text-green-600">{toTitleCase(val.status)}</span></td>
                    <td className="p-3 relative">
                      <button
                        onClick={() => toggleDropdown(index)}
                        className="text-[#000000] text-2xl focus:outline-none"
                      >
                        &#x22EE;
                      </button>
                      {openDropdownIndex === index && (
                        <div ref={dropdownRef} className="absolute right-0 mt-2 w-32 bg-white border border-gray-200 rounded shadow z-10">
                          <Link
                            // onClick={() => handleView(val)}
                             href={`/doctor-view/${val._id}`} 
                            className="block px-4 py-2 text-sm text-dark hover:text-[#034A3D] w-full text-left"
                          >
                            View
                          </Link>
                            {(permissions?.doctor?.update || isAdmin) && (
                          <Link
                            href={`/edit-doctor/${val._id}`}
                            className="block px-4 py-2 text-sm text-dark hover:text-[#034A3D] w-full text-left"
                          >
                            Edit
                          </Link>
                            )}
                             {(permissions?.doctor?.addSlots || isAdmin) && (
                          <Link
                            href={`/edit-availability/${val._id}`}
                            className="block px-4 py-2 text-sm text-dark hover:text-[#034A3D] w-full text-left"
                          >
                            Add/Edit Slots
                          </Link>
                             )}
                               {(permissions?.doctor?.delete || isAdmin) && (
                          <button
                            onClick={() => {
                              if (confirm('Are you sure you want to delete this doctor?')) {
                                DeleteDoctor(val._id);
                              }
                            }}
                            className="block px-4 py-2 text-sm text-dark hover:text-[#034A3D] w-full text-left"
                          >
                            Delete
                          </button>
                               )}
                        </div>
                      )}
                    </td>
                  </tr>
                );
              })
            ) : (
  <tr>
    <td colSpan={5} className="text-center py-6 text-gray-500">
      No Doctors found
    </td>
  </tr>
)}
            
            </tbody>
          </table>
        </div>
 <div className="flex justify-end ">
    {generatePagination({
          page: docAppointment?.page,
          totalPages: docAppointment?.totalPages,
          onPageChange: handlePageChange,
        })}
</div>
        {/* Pagination */}
      </main>

      {/* Modal */}
      {isModalOpen && selectedDoctor && (
        <div className="fixed inset-0 bg-black bg-opacity-30 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-lg shadow-lg w-full max-w-md relative">
            <h2 className="text-xl font-semibold mb-4 text-[#034A3D]">Doctor Details</h2>
            <p><strong>ID:</strong> {selectedDoctor._id}</p>
            <p><strong>Name:</strong> {selectedDoctor.name}</p>
            <p><strong>Email:</strong> {selectedDoctor.email}</p>
            <p><strong>Phone:</strong> {selectedDoctor.phone}</p>
            <p><strong>State:</strong> {selectedDoctor.State}</p>
            <button
              onClick={() => setIsModalOpen(false)}
              className="absolute top-2 right-3 text-gray-600 hover:text-black text-xl"
            >
              ×
            </button>
          </div>
        </div>
      )}
    </>
  );
}
