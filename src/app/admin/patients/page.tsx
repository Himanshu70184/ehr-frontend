"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { deletePatient,downloadUserList } from "../../service/config.service";
import { useAppSelector, useAppDispatch } from "@/src/hooks/hooks";
import { fetchPatients } from "@/src/store/patientSlice";
import { fetchStaffPermissions } from "@/src/store/staffpermissions";
import Cookies from 'js-cookie';
import { toast } from "react-toastify";
import { useRef } from "react";
import { useRouter } from "next/navigation";
type PaginationProps = {
  page: number;
  totalPages: number;
  onPageChange: (newPage: number) => void;
};
// Modal Component
const Modal = ({ isOpen, onClose, patient }: any) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-30 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-lg shadow-lg w-full max-w-md relative">
            <h2 className="text-xl font-semibold mb-4 text-[#034A3D]">Patient Details</h2>
            <p><strong>ID:</strong> {patient._id}</p>
            <p>  <strong>Name:</strong> {patient.name}</p>
            <p><strong>Email:</strong> {patient.email}</p>
            {/* <p> <strong>State:</strong> {patient.State}</p> */}
            <p> <strong>Status:</strong> Active</p>

            <button
               onClick={onClose}
              className="absolute top-2 right-3 text-gray-600 hover:text-black text-3xl "
            >
              ×
            </button>
          </div>
        </div>
  );
};

export default function Patients() {
  const [openDropdownIndex, setOpenDropdownIndex] = useState<number | null>(null);
      const [query, setQuery] = useState<any>('');
      
  const [count, setCount] = useState<number>(0);
  const [isModalOpen, setIsModalOpen] = useState<boolean>(false);
  const [selectedPatient, setSelectedPatient] = useState<any>(null);
    const[isAdmin,setIsAdmin]=useState<any>(null);
    const router = useRouter();
  const dropdownRef = useRef<HTMLDivElement | null>(null);
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        dropdownRef.current &&
        !dropdownRef.current.contains(event.target as Node)
      ) {
        setOpenDropdownIndex(null);
      }
    };
  
    document.addEventListener("mousedown", handleClickOutside);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);
  const dispatch = useAppDispatch();
  const { patients }:any = useAppSelector((state) => state.patients);
  const {permissions,status:statuspermssion,error:errorpermission} = useAppSelector((state:any) => state.staffpermissions);

    const [currentPage, setCurrentPage] = useState<number>(patients?.page || 1);  // Default to page 1
console.log(patients);
  useEffect(() => {
    dispatch(fetchPatients({ search: query, page: currentPage }));
        dispatch(fetchStaffPermissions());
    
  }, [dispatch]);

  const DeletePatient = async (id: string) => {
    try {
      const response: any = await deletePatient(id);
      if (response.success) {
        toast.success(response.message);
        dispatch(fetchPatients({ search: query, page: currentPage }));
        setCount(count + 1);
      } else {
        toast.error(response.message);
      }
    } catch (error) {
      toast.error("Server error!");
    }
  };

  const toggleDropdown = (index: number) => {
    setOpenDropdownIndex((prev) => (prev === index ? null : index));
  };

  const handleViewClick = (patient: any) => {
    setSelectedPatient(patient);
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setSelectedPatient(null);
  };

// Handle form submit for search
  const handleSubmit = (e: any) => {
    e.preventDefault();
    console.log(query);
    dispatch(fetchPatients({ search: query, page: 1 }));  // Reset to page 1 on search
  };


  const handleExport = async () => {
   const searchTerm = query; // Replace with your dynamic search term

  downloadUserList(searchTerm)
    .then(() => {
      console.log('Download started');
    })
    .catch((err) => {
      alert('Failed to download user list: ' + err.message);
    });
  };
  useEffect(()=>{
 const isAdminCookie = Cookies.get("Admin");
setIsAdmin(isAdminCookie);
  },[])

  // Clear search
  const handleClear = () => {
    setQuery('');
    dispatch(fetchPatients({ search: '', page: 1 }));  // Reset to page 1 and empty search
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
    dispatch(fetchPatients({ search: query, page: newPage }));  // Reset to page 1 on search
};




  return (
    <>
      <div className="flex justify-between items-center py-6 border-b border-b-[#D9D9D9] px-7">
        <div>
          <h1 className="text-2xl text-[#034A3D]">Patients</h1>
          <p className="text-sm pt-2">
            <span className="text-[#034A3D] cursor-pointer hover:underline">
            <Link href="/">Dashboard</Link>
            </span>{" "}
            &gt; Patients
          </p>
        </div>
        {(permissions?.user?.create || isAdmin) && (

        <Link
          href="/booking"
          className="px-4 py-2 border-3 rounded bg-[#034A3D] text-white"
        >
          Create New Booking
        </Link>
        )}
      </div>

      <main className="flex-1 p-6">
        {/* <div className="py-8">
          <h2 className="text-2xl text-black">Patients List</h2>
        </div> */}
  <div className="flex justify-between mb-3">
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
              className="px-4 py-2 bg-[#034A3D] text-white rounded-lg hover:bg-bg-[#034A3D]-600"
            >
              Submit
            </button>
            <button
              type="button"
              onClick={handleClear}
              className="px-6 py-2 bg-gray-300 text-gray-700 rounded-lg hover:bg-gray-400"
            >
              Clear
            </button>
          </form>
           <button  onClick={handleExport} className="px-6 py-2 bg-[#034A3D] text-white rounded-lg hover:bg-bg-[#034A3D]-600"
            >Export</button>    
        </div>
        <div className="bg-white  border border-[#E0E0E0] ">
          <table className="w-full border-collapse border">
            <thead className="border">
              <tr className="bg-gray-100">
                {/* <th className="p-3 text-sm text-[#555555] font-semibold text-left">
                  <input type="checkbox" />
                </th> */}
                <th className="p-3 text-sm text-[#555555] font-semibold text-left">PRN</th>
                <th className="p-3 text-sm text-[#555555] font-semibold text-left">Name</th>
                <th className="p-3 text-sm text-[#555555] font-semibold text-left">Email</th>
                <th className="p-3 text-sm text-[#555555] font-semibold text-left">Phone</th>
                <th className="p-3 text-sm text-[#555555] font-semibold text-left">Status</th>
                <th className="p-3 text-sm text-[#555555] font-semibold text-left">Action</th>
              </tr>
            </thead>
            <tbody>
              {patients?.data?.map((val: any, index: number) => (
                <tr className="border-b" key={index}>
                  {/* <td className="p-3 text-sm">
                    <input type="checkbox" />
                  </td> */}
                  {/* <td className="p-3 text-sm">  {(patients.page - 1) * patients.limit + (index + 1) < 10
    ? `0${(patients.page - 1) * patients.limit + (index + 1)}`
    : (patients.page - 1) * patients.limit + (index + 1)}</td> */}
    <td className="p-3 text-sm cursor-pointer text-dark hover:text-[#034A3D]" onClick={() => router.push(`/patient-view/${val._id}`)}>{val?.prn}</td>
                  <td className="p-3 text-sm">{val.first_name.charAt(0).toUpperCase()+val.first_name.slice(1)} {val.last_name.charAt(0).toUpperCase()+val.last_name.slice(1)} </td>
                  <td className="p-3 text-sm">{val.email}</td>
                  <td className="p-3 text-sm">{val.phone}</td>
               <td className={`p-3 text-sm ${
                 val.status === 'active' ? 'text-green-600 font-medium' : 'text-gray-500'
                  }`}>
                 {val.status.charAt(0).toUpperCase() + val.status.slice(1)}
                 </td>
                  <td className="p-3 relative">
                    <button
                      onClick={() => toggleDropdown(index)}
                      className="text-2xl"
                    >
                      &#x22EE;
                    </button>
                    {openDropdownIndex === index && (
                      <div ref={dropdownRef} className="absolute right-0 mt-2 w-32 bg-white border border-gray-200 rounded shadow z-10">
                           {(permissions?.user?.read || isAdmin) && (
                          <Link href={`/patient-view/${val._id}`}  className="block px-4 py-2 text-sm text-dark hover:text-[#034A3D] w-full text-left"
>

                          Profile
                       </Link>
                       )}
                                                  {(permissions?.user?.update || isAdmin) && (

                        <Link
                          href={`/edit-patient/${val._id}`}
                          className="block px-4 py-2 text-sm text-dark hover:text-[#034A3D]"
                        >
                          Edit
                        </Link>
                                                  )}
                               {(permissions?.user?.delete || isAdmin) && (

                        <button
                          onClick={() => {
                            if (confirm("Are you sure you want to delete this patient?")) {
                              DeletePatient(val._id);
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
              ))}
              {patients?.length === 0 && (
                <tr>
                  <td colSpan={7} className="p-4 text-center text-gray-500">
                    No patients found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
          <div className="flex justify-end ">
    {generatePagination({
          page: patients?.page,
          totalPages: patients?.totalPages,
          onPageChange: handlePageChange,
        })}
</div>
        {/* Pagination */}
      </main>

      {/* Modal to view patient details */}
      <Modal isOpen={isModalOpen} onClose={closeModal} patient={selectedPatient} />
    </>
  );
}
