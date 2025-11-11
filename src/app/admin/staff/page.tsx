'use client';
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { toast } from "react-toastify";
import { deleteStaff } from "../../service/config.service";
import { useAppSelector, useAppDispatch } from "@/src/hooks/hooks";
import { fetchStaff } from "@/src/store/staffSlice";
type PaginationProps = {
  page: number;
  totalPages: number;
  onPageChange: (newPage: number) => void;
};
export default function Staff() {
  const [openDropdownIndex, setOpenDropdownIndex] = useState<number | null>(null);
  const [selectedStaff, setSelectedStaff] = useState<any>(null);
    const [query, setQuery] = useState<any>('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const dropdownRef = useRef<HTMLDivElement | null>(null);
  const modalRef = useRef<HTMLDivElement | null>(null);
  const dispatch = useAppDispatch();
  const { staffs }: any = useAppSelector((state) => state.staffs);
  const [currentPage, setCurrentPage] = useState<number>(staffs?.page || 1);  // Default to page 1
  const [count, setCount] = useState<number>(0);

  useEffect(() => {
    dispatch(fetchStaff({ search: query, page: currentPage }));
  }, [dispatch]);

  const DeleteStaff = async (id: string) => {
    try {
      const response = await deleteStaff(id);
      if (response.success) {
        toast.success(response.message);
        dispatch(fetchStaff({ search: query, page: currentPage }));
      } else {
        toast.error(response.message);
      }
    } catch (error) {
      toast.error("Server error!");
    }
  };

  const toggleDropdown = (index: number) => {
    setOpenDropdownIndex(prev => (prev === index ? null : index));
  };

  const openModal = (staff: any) => {
    setSelectedStaff(staff);
    setIsModalOpen(true);
  };

  const closeModal = () => {
    setIsModalOpen(false);
    setSelectedStaff(null);
  };

  // Close dropdown on outside click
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
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  // Close modal on outside click or Escape
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (
        isModalOpen &&
        modalRef.current &&
        !modalRef.current.contains(event.target as Node)
      ) {
        closeModal();
      }
    };
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') closeModal();
    };

    document.addEventListener("mousedown", handleClickOutside);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("mousedown", handleClickOutside);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isModalOpen]);


// Handle form submit for search
  const handleSubmit = (e: any) => {
    e.preventDefault();
    console.log(query);
    dispatch(fetchStaff({ search: query, page: 1 }));  // Reset to page 1 on search
  };

  // Clear search
  const handleClear = () => {
    setQuery('');
    dispatch(fetchStaff({ search: '', page: 1 }));  // Reset to page 1 and empty search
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
    dispatch(fetchStaff({ search: query, page: newPage }));  // Reset to page 1 on search
};






  return (
    <>
      <div className="flex justify-between items-center py-6 border-b border-[#D9D9D9] px-7">
        <div>
          <h1 className="text-2xl text-[#034A3D]">Staff</h1>
          <p className="text-sm pt-2">
            <span className="text-[#034A3D] cursor-pointer hover:underline"><Link href="/">Dashboard</Link></span> &gt; Staff
          </p>
        </div>
        <Link
          href="/create-staff"
          className="px-5 py-2 border-3 rounded  bg-[#034A3D] text-white"
        >
          Create New Staff
        </Link>
      </div>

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
        </div>
        <div className="bg-white  border border-[#E0E0E0] ">
          <table className="w-full border-collapse rounded-2xl">
            <thead>
              <tr className="bg-gray-100">
                {/* <th className="text-left p-3 text-sm text-[#555555] font-semibold">
                  <input type="checkbox" />
                </th> */}
                <th className="text-left p-3 text-sm text-[#555555] font-semibold">Sr.No.</th>
                <th className="text-left p-3 text-sm text-[#555555] font-semibold">Name</th>
                <th className="text-left p-3 text-sm text-[#555555] font-semibold">Email</th>
                <th className="text-left p-3 text-sm text-[#555555] font-semibold">Phone</th>
                <th className="text-left p-3 text-sm text-[#555555] font-semibold">Status</th>
                <th className="text-left p-3 text-sm text-[#555555] font-semibold">Action</th>
              </tr>
            </thead>
            <tbody>
              {staffs?.data && staffs.data.length > 0 ? (
              staffs?.data?.map((val: any, index: number) => (
                <tr className="border-b" key={index}>
                  {/* <td className="p-3"><input type="checkbox" /></td> */}
                  <td className="p-3 text-sm">{(index + 1) < 10 ? `0${index + 1}` : index + 1}</td>
                  <td className="p-3 text-sm">{val.name.charAt(0).toUpperCase()+val.name.slice(1)} </td>
                  <td className="p-3 text-sm">{val.email}</td>
                   <td className="p-3 text-sm">{val.phone}</td>
                  {/* <td className="p-3 text-sm">{val.State.charAt(0).toUpperCase()+val.State.slice(1)}</td> */}
                  <td className="p-3 text-sm "><span className=" text-green-600 ">Active</span></td>
                  <td className="p-3 relative">
                    <button
                      onClick={() => toggleDropdown(index)}
                      className="text-xl focus:outline-none"
                    >
                      &#x22EE;
                    </button>

                    {openDropdownIndex === index && (
                      <div
                        ref={dropdownRef}
                        className="absolute right-0 mt-2 w-32 bg-white border border-gray-200 rounded shadow z-10"
                      >
                        <button
                          onClick={() => openModal(val)}
                          className="block px-4 py-2 text-sm text-dark hover:text-[#034A3D] w-full text-left"
                        >
                          View
                        </button>
                        <Link
                          href={`/edit-staff/${val._id}`}
                          className="block px-4 py-2 text-sm text-dark hover:text-[#034A3D]"
                        >
                          Edit
                        </Link>
                        <button
                          onClick={() => {
                            if (confirm('Are you sure you want to delete this staff?')) {
                              DeleteStaff(val._id);
                            }
                          }}
                          className="block px-4 py-2 text-sm text-dark hover:text-[#034A3D] w-full text-left"
                        >
                          Delete
                        </button>
                      </div>
                    )}
                  </td>
                </tr>
              ))
           ) : (
  <tr>
    <td colSpan={5} className="text-center p-4 text-gray-500">
      No staff found.
    </td>
  </tr>
  )}
            </tbody>
          </table>
        </div>
        <div className="flex justify-end ">
    {generatePagination({
          page: staffs?.page,
          totalPages: staffs?.totalPages,
          onPageChange: handlePageChange,
        })}
</div>
        {/* Pagination */}
      </main>

      {/* View Modal */}
      {isModalOpen && selectedStaff && (
        <div className="fixed inset-0 z-50 bg-black bg-opacity-30 flex items-center justify-center">
          <div
            ref={modalRef}
            className="bg-white w-full max-w-md rounded-lg shadow-lg p-6 relative"
          >
            <button
              onClick={closeModal}
              className="absolute top-2 right-2 text-xl font-bold text-gray-600"
            >
              &times;
            </button>
            <h2 className="text-xl font-semibold mb-4 text-[#034A3D]">Staff Details</h2>
            <div className="space-y-2 text-sm">
              <p><strong>ID:</strong> {selectedStaff._id}</p>
<p><strong>Name:</strong> {selectedStaff.name?.charAt(0).toUpperCase() + selectedStaff.name?.slice(1)}</p>
              <p><strong>Email:</strong> {selectedStaff.email}</p>
              <p><strong>Phone:</strong> {selectedStaff.phone}</p>
              {/* <p><strong>State:</strong> {selectedStaff.State}</p> */}
              {/* <p><strong>Role:</strong> {selectedStaff.role?.name || 'N/A'}</p> */}
              <p><strong>Status:</strong> Active</p>
              {/* <p><strong>Created At:</strong> {new Date(selectedStaff.createdAt).toLocaleString()}</p>
              <p><strong>Updated At:</strong> {new Date(selectedStaff.updatedAt).toLocaleString()}</p> */}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
