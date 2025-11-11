"use client";
import { useState, useRef, useEffect } from "react";
import { getStates,updateStates,deleteStates,createState } from "../../service/config.service";
import { capitalizeFirstLetter } from '@/src/utils/capitalize';
import { toast } from "react-toastify";
export default function States() {
  const [openDropdownIndex, setOpenDropdownIndex] = useState<number | null>(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [confirmDelete, setConfirmDelete] = useState<{ index: number; state: any } | null>(null);
  const [editingState, setEditingState] = useState<{ name: string; index: number | null }>({
    name: "",
    index: null,
  });

  const dropdownRef = useRef<HTMLDivElement | null>(null);

  const [stateList, setStateList] = useState<any>([]);

useEffect(()=>{
    const fetchStates =async()=>{
        const response =await getStates();
        console.log(response.data[0]);
        if(response.success){
            setStateList(response?.data[0]);
        }
        else{
              toast.error(response.message);
        }
    }
    fetchStates();
},[])


  const toggleDropdown = (index: number) => {
    setOpenDropdownIndex(prev => (prev === index ? null : index));
  };

  const openEditModal = (name: string, index: number) => {
    setEditingState({ name, index });
    setModalOpen(true);
    setOpenDropdownIndex(null);
  };

  const openCreateModal = async() => {
    setEditingState({ name: "", index: null });
    // const response=await createState({id:"67ee50c0d394103e7b7abe2f",state:"virginiajyukyukuy"});
    // console.log(response)
    setModalOpen(true);
  };

 const handleModalSave = async (index:any,name:any) => {
  if (editingState.name.trim() === "") {
    toast.error("State name cannot be empty");
    return;
  }

  if (editingState.index !== null) {
    // Update existing state
    setStateList( stateList.states[index]=name);
    console.log(stateList)
    // console.log(originalState)
     
    const  changedState = stateList.states.toLowerCase();
      const response = await updateStates({id:stateList._id,states:changedState});
     if (response.success) {
      toast.success("State updated");
        setStateList(response.data);
    } else {
      toast.error(response.message);
    }
  } else {
    // Create new state
    const changedState2=editingState.name.toLowerCase();
    const response = await createState({id:stateList._id, state: changedState2});
    if (response.success) {
        console.log(response)
      setStateList(response.data);
      toast.success("State created");
    } else {
      toast.error(response.message);
    }
  }

  setModalOpen(false);
};


  const handleDelete = async(id:any,state:any) => {
const response=await deleteStates({id:id,state:state});
if(response.success){
    console.log(response)
    setStateList(response.data)
        toast.success(response.message);

}
else{
    toast.error(response.message);
}
  };

  // Close dropdown when clicking outside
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

  return (
    <div className="container mx-auto px-4 py-6">
      <div className="flex items-center mb-6">
        <h1 className="text-2xl font-semibold">States Management</h1>
        <button
          onClick={openCreateModal}
          className="ms-10 rounded px-4 py-2 bg-[#034A3D] text-white  shadow  transition duration-300"
        >
          Add State
        </button>
      </div>

      <div className=" bg-white rounded-lg  p-4">
  <div className="flex">
    <table className="table-auto border-collapse w-auto">
      <thead className="bg-gray-100">
        <tr>
          <th className="w-16 px-2 py-2 text-left text-sm font-medium text-gray-700">Sr.No.</th>
          <th className="w-48 px-4 py-2 text-left text-sm font-medium text-gray-700">State Name</th>
          <th className="w-32 px-2 py-2 text-left text-sm font-medium text-gray-700">Actions</th>
        </tr>
      </thead>
      <tbody className="bg-white divide-y divide-gray-200">
        {stateList?.states?.map((state:any, index:any) => (
          <tr key={index} className="hover:bg-gray-50">
            <td className="px-2 py-2 text-sm text-gray-900">{index + 1}</td>
            <td className="px-4 py-2 text-sm text-gray-900">{capitalizeFirstLetter(state)}</td>
            <td className="relative px-2 py-2 text-sm text-gray-900">
              <button
                onClick={() => toggleDropdown(index)}
                className="text-xl focus:outline-none"
              >
                &#x22EE;
              </button>
              {openDropdownIndex === index && (
                <div
                  ref={dropdownRef}
                  className="absolute right-0 mt-2 w-28 bg-white border border-gray-200 rounded shadow z-10"
                >
                  <button
                    onClick={() => openEditModal(state, index)}
                    className="block px-3 py-1 text-sm text-gray-700 hover:bg-gray-100 w-full text-left"
                  >
                    Edit
                  </button>
                <button
  onClick={() => {
    if (window.confirm("Are you sure you want to delete this state? Please make sure there are no appointments booked in this state before proceeding.")) {
      handleDelete(stateList._id, state);
    }
  }}
  className="block px-3 py-1 text-sm text-red-600 hover:bg-gray-100 w-full text-left"
>
  Delete
</button>

                </div>
              )}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  </div>
</div>

      {/* Modal */}
      {modalOpen && (
        <div className="fixed inset-0 flex items-center justify-center z-50 bg-black bg-opacity-30">
          <div className="bg-white rounded-lg shadow-lg p-6 w-96 relative">
            <h2 className="text-lg font-semibold mb-4">
              {editingState.index !== null ? "Edit State" : "Add State"}
            </h2>
            <input
              type="text"
              value={editingState.name}
              onChange={(e) => setEditingState({ ...editingState, name: e.target.value })}
              className="w-full px-4 py-2 border border-gray-300 rounded mb-4"
              placeholder="Enter state name"
            />
            <div className="flex justify-end space-x-2">
              <button
                onClick={() => setModalOpen(false)}
                className="px-4 py-2 bg-gray-300 rounded hover:bg-gray-400"
              >
                Cancel
              </button>
              <button
                onClick={()=>{handleModalSave(editingState.index,editingState.name)}}
                className="px-4 py-2 bg-[#034A3D] text-white rounded hover:bg-green-900"
              >
                Save
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
