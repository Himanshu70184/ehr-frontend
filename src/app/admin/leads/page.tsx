"use client";
import Link from "next/link";
import { useEffect, useState, useRef } from "react";
import { deletePatient, downloadUserList,changeLeadStatus } from "../../service/config.service";
import { useAppSelector, useAppDispatch } from "@/src/hooks/hooks";
import { fetchStates } from "@/src/store/stateSlice";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";
import { fetchLeads } from "@/src/store/leadSlice";
import { fetchStaffPermissions } from "@/src/store/staffpermissions";
import Cookies from "js-cookie";
import { toast } from "react-toastify";
import { format } from "date-fns";
import { useRouter } from "next/navigation";

type PaginationProps = {
  page: number;
  totalPages: number;
  onPageChange: (newPage: number) => void;
};

// -------------------- MODAL COMPONENT --------------------
const Modal = ({ isOpen, onClose, patient }: any) => {
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 bg-black bg-opacity-30 flex items-center justify-center z-50">
      <div className="bg-white p-6 rounded-lg shadow-lg w-full max-w-md relative">
        <h2 className="text-xl font-semibold mb-4 text-[#034A3D]">Patient Details</h2>
        <p><strong>ID:</strong> {patient._id}</p>
        <p><strong>Name:</strong> {patient.name}</p>
        <p><strong>Email:</strong> {patient.email}</p>
        <p><strong>Status:</strong> Active</p>
        <button
          onClick={onClose}
          className="absolute top-2 right-3 text-gray-600 hover:text-black text-3xl"
        >
          ×
        </button>
      </div>
    </div>
  );
};

// -------------------- MAIN COMPONENT --------------------
export default function Lead() {
  const [openDropdownIndex, setOpenDropdownIndex] = useState<number | null>(null);
  const [query, setQuery] = useState("");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedPatient, setSelectedPatient] = useState<any>(null);
  const [isAdmin, setIsAdmin] = useState<any>(null);
  const [selectedDate, setSelectedDate] = useState<any>(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [statusDropdownIndex, setStatusDropdownIndex] = useState<any>(false);
  const [selectedStatus, setSelectedStatus] = useState('');
  const [selectedId,setSelectedId]=useState<any>(null);
  const dispatch = useAppDispatch();
  const router = useRouter();
  const dropdownRef = useRef<HTMLDivElement | null>(null);
  const datepickerRef: any = useRef(null);

  const { patients }: any = useAppSelector((state) => state.leads);
  const { permissions } = useAppSelector((state: any) => state.staffpermissions);
    const { states, status, error }: any = useAppSelector((state) => state.states);
  const [filters, setFilters] = useState({
    state: '',
  });
  // -------------------- EFFECTS --------------------
  useEffect(() => {
    dispatch(fetchLeads({ search: query, page: currentPage }));
    dispatch(fetchStaffPermissions());
    dispatch(fetchStates());
  }, [dispatch, query, currentPage]);

  useEffect(() => {
    const isAdminCookie = Cookies.get("Admin");
    setIsAdmin(isAdminCookie);
  }, []);





  const toggleStatusDropdown = () => {
  setStatusDropdownIndex(true);
   setOpenDropdownIndex(null)
};


  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setOpenDropdownIndex(null);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // -------------------- HANDLERS --------------------
  const DeletePatient = async (id: string) => {
    try {
      const response: any = await deletePatient(id);
      if (response.success) {
        toast.success(response.message);
        dispatch(fetchLeads({ search: query, page: currentPage }));
      } else {
        toast.error(response.message);
      }
    } catch {
      toast.error("Server error!");
    }
  };

  const handleSubmit = (e: any) => {
    e.preventDefault();
    dispatch(fetchLeads({ search: query, page: 1 }));
  };

  const handleClear = () => {
    setQuery("");
    setSelectedDate(null);
    setFilters({ state: '' });
    
    dispatch(fetchLeads({ search: "", page: 1 }));
  };

  const handlePageChange = (newPage: number) => {
    setCurrentPage(newPage);
  };

  const handleDateChange = (date: any) => {
    setSelectedDate(date);
  };

  const handleIconClick = () => {
    if (datepickerRef.current) {
      datepickerRef.current.setFocus();
    }
  };

  const toggleDropdown = (index: number) => {
    setOpenDropdownIndex((prev) => (prev === index ? null : index));
  };
   
 const handleChangeStatus=async(e:any)=>{
     e.preventDefault();
   const response = await changeLeadStatus({id:selectedId,leadTypeStatus:selectedStatus});
   if(response.success){
    setStatusDropdownIndex(false);
     dispatch(fetchLeads({ search: query, page: currentPage }));
    
    toast.success(response.message);
   }
   else{
    toast.error(response.error);
   }
 }

const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFilters(prev => ({ ...prev, [name]: value }));
  };



  const closeModal = () => {
    setIsModalOpen(false);
    setSelectedPatient(null);
  };

  // -------------------- DATE FILTER --------------------
 const displayedLeads = patients?.data?.filter((lead: any) => {
  //Date filter (if selected)
  if (selectedDate) {
    const formattedLeadDate = format(new Date(lead.createdAt), "MM-dd-yyyy");
    const formattedSelected = format(selectedDate, "MM-dd-yyyy");
    if (formattedLeadDate !== formattedSelected) return false;
  }


  

  //  State filter
  if (filters.state && lead.state !== filters.state) {
    return false;
  }

  // If all checks pass, include this lead
  return true;
});

  // -------------------- PAGINATION --------------------
  const generatePagination = ({ page, totalPages, onPageChange }: PaginationProps) => {
    const pagesToShow = 5;
    const pageNumbers = [];
    let startPage = Math.max(page - Math.floor(pagesToShow / 2), 1);
    let endPage = Math.min(startPage + pagesToShow - 1, totalPages);

    if (endPage - startPage < pagesToShow - 1) {
      startPage = Math.max(endPage - pagesToShow + 1, 1);
    }

    for (let i = startPage; i <= endPage; i++) pageNumbers.push(i);

    return (
      <div className="flex justify-end py-4">
        <div className="flex gap-2 items-center">
          {/* Previous */}
          <button
            onClick={() => page > 1 && onPageChange(page - 1)}
            disabled={page === 1}
            className={`border border-gray-300 p-3 rounded bg-white ${page === 1 ? "opacity-50 cursor-not-allowed" : "hover:bg-gray-100"
              }`}
          >
            <img src="/img/Frame 5055 (1).png" alt="left" />
          </button>

          {pageNumbers.map((num) => (
            <button
              key={num}
              onClick={() => onPageChange(num)}
              className={`border border-gray-300  rounded w-10 h-10 ${num === page ? "bg-[#034A3D] text-white" : "bg-white hover:bg-gray-100"
                }`}
            >
              {num}
            </button>
          ))}

          {/* Next */}
          <button
            onClick={() => page < totalPages && onPageChange(page + 1)}
            disabled={page === totalPages}
            className={`border border-gray-300 p-3 rounded bg-white ${page === totalPages ? "opacity-50 cursor-not-allowed" : "hover:bg-gray-100"
              }`}
          >
            <img src="/img/Frame 5055.png" alt="right" />
          </button>
        </div>
      </div>
    );
  };

const statuses = ['New', 'Contacted', 'Converted', 'Not Interested','Follow-up Required'];

  // -------------------- RENDER --------------------
  return (
    <>
      {/* HEADER */}
      <div className="flex justify-between items-center py-6 border-b border-b-[#D9D9D9] px-7">
        <div>
          <h1 className="text-2xl text-[#034A3D]">Leads</h1>
          <p className="text-sm pt-2">
            <span className="text-[#034A3D] cursor-pointer hover:underline">
              <Link href="/">Dashboard</Link>
            </span>{" "}
            &gt; Leads
          </p>
        </div>
      </div>

      {/* MAIN CONTENT */}
      <main className="flex-1 p-6">
        {/* Search & Date Filter */}
        <div className="flex justify-between items-center flex-wrap gap-4 mb-5">
          <form onSubmit={handleSubmit} className="flex items-center gap-3 flex-wrap">
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search..."
              className="px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-[#034A3D]"
            />
            <button
              type="submit"
              className="px-4 py-2 bg-[#034A3D] text-white rounded-lg hover:bg-[#046b56] transition"
            >
              Submit
            </button>
            <button
              type="button"
              onClick={handleClear}
              className="px-6 py-2 bg-gray-300 text-gray-700 rounded-lg hover:bg-gray-400 transition"
            >
              Clear
            </button>
          </form>
          <div className="flex justify-end">
                  <select
            name="state"
            value={filters.state}
            onChange={handleInputChange}
            className="border px-8 rounded bg-white me-4"
          >
            <option value="">Select State</option>
            {
              status === 'succeeded' && states?.data[0]?.states.length > 0 &&
              states?.data[0]?.states.map((state: string, idx: number) => (
                <option key={idx} value={state}>
                  {state.charAt(0).toUpperCase() + state.slice(1)}
                </option>
              ))}
          </select>
         
          <div className="relative">
            <DatePicker
              ref={datepickerRef}
              selected={selectedDate}
              onChange={handleDateChange}
              dateFormat="MM-dd-yyyy"
              placeholderText="Select Date"
              className="px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-[#034A3D]"
            />
            <img
              src="/img/calender.svg"
              alt="Calendar Icon"
              className="absolute right-3 top-1/2 transform -translate-y-1/2 w-5 h-5 cursor-pointer"
              onClick={handleIconClick}
            />
          </div>
           </div>
        </div>

        {/* TABLE */}
        <div className="bg-white border border-[#E0E0E0] rounded-md ">
          <table className="w-full border-collapse">
            <thead className="bg-gray-100">
              <tr>
                <th className="p-3 text-sm text-[#555555] text-left">PRN</th>
                <th className="p-3 text-sm text-[#555555] text-left">Name</th>
                <th className="p-3 text-sm text-[#555555] text-left">Email</th>
                <th className="p-3 text-sm text-[#555555] text-left">Lead From</th>
                <th className="p-3 text-sm text-[#555555] text-left">Phone</th>
                <th className="p-3 text-sm text-[#555555] text-left">Date</th>
                <th className="p-3 text-sm text-[#555555] text-left">State</th>
                <th className="p-3 text-sm text-[#555555] text-left">Status</th>
                <th className="p-3 text-sm text-[#555555] text-left">Action</th>
              </tr>
            </thead>

            <tbody>
              {displayedLeads?.length > 0 ? (
                displayedLeads.map((val: any, index: number) => (
                  <tr key={index} className="border-b hover:bg-gray-50 transition">
                    <td
                      className="p-3 text-sm cursor-pointer hover:text-[#034A3D]"
                      onClick={() => router.push(`/patient-view/${val._id}`)}
                    >
                      {val?.prn}
                    </td>
                    <td className="p-3 text-sm">
                      {val.first_name?.charAt(0).toUpperCase() + val.first_name?.slice(1)}{" "}
                      {val.last_name?.charAt(0).toUpperCase() + val.last_name?.slice(1)}
                    </td>
                    <td className="p-3 text-sm">{val.email}</td>
                    <td className="p-3 text-sm">{val.leadFrom}</td>
                    <td className="p-3 text-sm">{val.phone}</td>
                    <td className="p-3 text-sm">
                      {val?.createdAt ? format(new Date(val.createdAt), "MM-dd-yyyy") : "N/A"}
                    </td>
                    <td className="p-3 text-sm">
                      {val.state
                        ? val.state
                          .toLowerCase()
                          .replace(/\b\w/g, (char: any) => char.toUpperCase()) 
                        : 'N/A'}
                    </td>

                 <td className="p-3 text-sm text-green-600 font-medium">
  {val?.leadStatus === 1
    ? val?.leadTypeStatus
      ? val.leadTypeStatus.charAt(0).toUpperCase() + val.leadTypeStatus.slice(1)
      : 'N/A'
    : 'Converted'}
</td>




                    <td className="p-3 relative">
                      <button onClick={() => toggleDropdown(index)} className="text-2xl">
                        &#x22EE;
                      </button>
                      {openDropdownIndex === index && (
                        <div
                          ref={dropdownRef}
                          className="absolute right-0 mt-2 w-32 bg-white border border-gray-200 rounded shadow z-10"
                        >
                          {(permissions?.user?.read || isAdmin) && (
                            <Link
                              href={`/patient-view/${val._id}`}
                              className="block px-4 py-2 text-sm text-dark hover:text-[#034A3D]"
                            >
                              Profile
                            </Link>
                          )}
                          {(permissions?.user?.update || isAdmin) && (
                            <>
                             <Link
                              href={`/edit-patient/${val._id}`}
                              className="block px-4 py-2 text-sm text-dark hover:text-[#034A3D]"
                            >
                              Edit
                            </Link>
                              <button
  onClick={() => {
    toggleStatusDropdown();
    setSelectedId(val._id);
    setSelectedStatus(val.leadTypeStatus);
  }}
  className="block px-4 py-2 text-sm text-dark hover:text-[#034A3D]"
>
  Update Status
</button>
</>
                           
                          )}
                          {(permissions?.user?.delete || isAdmin) && (
                            <button
                              onClick={() => {
                                if (confirm("Are you sure you want to delete this patient?")) {
                                  DeletePatient(val._id);
                                }
                              }}
                              className="block w-full text-left px-4 py-2 text-sm text-dark hover:text-[#034A3D]"
                            >
                              Delete
                            </button>
                          )}
                        </div>
                      )}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={7} className="text-center p-4 text-gray-500">
                    No patients found.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* PAGINATION */}
        {generatePagination({
          page: patients?.page || 1,
          totalPages: patients?.totalPages || 1,
          onPageChange: handlePageChange,
        })}
      </main>
      {statusDropdownIndex && (

     
 <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center">
      <div className="bg-white p-6 rounded-lg w-full max-w-md">
        <h2 className="text-lg font-semibold mb-4">Update Status</h2>
        <form onSubmit={handleChangeStatus}>
          <div className="mb-4">
          
            <label className="block text-sm mb-1">Status</label>
            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className="w-full border px-3 py-2 rounded"
              required
            >
              <option value="" disabled>
                Select status
              </option>
              {statuses.map((status) => (
                <option key={status} value={status}>
                  {status}
                </option>
              ))}
            </select>
          </div>

          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={()=>setStatusDropdownIndex(false)}
              className="px-4 py-2 border rounded"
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
      {/* MODAL */}
      <Modal isOpen={isModalOpen} onClose={closeModal} patient={selectedPatient} />
    </>
  );
}
