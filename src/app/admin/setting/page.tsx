"use client";

import { useState, useEffect } from "react";
import { MedCardData, updateMedCard,createMedCard } from "@/src/app/service/config.service";
import { toast } from "react-toastify";

export default function Setting() {
  const [meddata, setMedData] = useState<any>(null);
  const [editingCard, setEditingCard] = useState<{ itemIndex: number; cardIndex: number } | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [isCreating,setIsCreating]=useState<any>(null);
  const [formData, setFormData] = useState<any>({
    id: '',
    cardName: '',
    cardDescription: '',
    cardTimeSlot: '',
    cardPrice: '',
  });

  const fetchCardData = async () => {
    const response: any = await MedCardData();
    if (response.success) {
      setMedData(response.data);
    } else {
      toast.error("Failed to fetch card data");
    }
  };

  useEffect(() => {
    fetchCardData();
  }, []);

  const handleSave = async () => {
    if (!formData.cardName || !formData.cardDescription || !formData.cardTimeSlot || !formData.cardPrice) {
      toast.error("All fields are required.");
      return;
    }

    setIsSaving(true);
    const response = await updateMedCard({
      id: formData.id,
      updateFields: {
        cardName: formData.cardName,
        cardDescription: formData.cardDescription,
        cardTimeSlot: formData.cardTimeSlot,
        cardPrice: formData.cardPrice,
      },
    });
    setIsSaving(false);

    if (response.success) {
      setMedData((prevData: any) => {
        const newData = [...prevData];
        newData[editingCard!.itemIndex].cards[editingCard!.cardIndex] = {
          ...newData[editingCard!.itemIndex].cards[editingCard!.cardIndex],
          cardName: formData.cardName,
          cardDescription: formData.cardDescription,
          cardTimeSlot: formData.cardTimeSlot,
          cardPrice: formData.cardPrice,
        };
        return newData;
      });

      setEditingCard(null);
      toast.success("Card updated successfully");
    } else {
      toast.error("Failed to update card.");
    }
  };



const handleCreate = async () => {
  if (
    !formData.cardName ||
    !formData.cardDescription ||
    !formData.cardTimeSlot ||
    !formData.cardPrice
  ) {
    toast.error("All fields are required.");
    return;
  }

  setIsSaving(true);

  try {
    const payload = {
      cards: [
        {
          cardName: formData.cardName,
          cardDescription: formData.cardDescription,
          cardTimeSlot: formData.cardTimeSlot,
          cardPrice: formData.cardPrice,
        }
      ]
    };

    const response = await createMedCard(payload);

    if (response.success) {
      toast.success("Card created successfully!");
      setIsCreating(false);
      setFormData({
        cardName: "",
        cardDescription: "",
        cardTimeSlot: "",
        cardPrice: "",
      });

      fetchCardData(); // Refresh list after creation
    } else {
      toast.error("Failed to create card.");
    }
  } catch (error) {
    console.error("Error creating card:", error);
    toast.error("An unexpected error occurred.");
  } finally {
    setIsSaving(false);
  }
};



  return (
    <>
      <div className="py-4 border-b border-b-[#D9D9D9] px-7 flex justify-between">
        <h1 className="text-2xl text-[#034A3D]">Settings</h1>
  {/* <button
  className="px-4 py-2 bg-[#034A3D] text-white rounded"
  onClick={() => {
    setFormData({
      id: '',          // No id for new card
      cardName: '',
      cardDescription: '',
      cardTimeSlot: '',
      cardPrice: '',
    });
    setIsCreating(true);
  }}
>
  Create
</button> */}


      </div>

      <main className="flex-1 p-6">
        <div className="bg-white border border-[#E0E0E0]">
          <table className="w-full border-collapse">
            <thead>
              <tr className="bg-gray-100">
                <th className="p-3 text-sm font-semibold text-[#555555] text-left">Sr.No.</th>
                <th className="p-3 text-sm font-semibold text-[#555555] text-left">Name</th>
                <th className="p-3 text-sm font-semibold text-[#555555] text-left">Description</th>
                <th className="p-3 text-sm font-semibold text-[#555555] text-left">Time Slot</th>
                <th className="p-3 text-sm font-semibold text-[#555555] text-left">Amount</th>
                <th className="p-3 text-sm font-semibold text-[#555555] text-left">Actions</th>
              </tr>
            </thead>
            <tbody>
              {meddata?.flatMap((item: any, i: number) =>
                item.cards?.map((card: any, j: number) => {
                  const rowIndex = meddata
                    .slice(0, i)
                    .reduce((acc: number, curr: any) => acc + (curr.cards?.length || 0), 0) + j;

                  return (
                    <tr key={`${item._id}-${j}`} className="border-b">
                      <td className="p-3 text-sm text-[#333] font-medium">
                        {(rowIndex + 1).toString().padStart(2, "0")}
                      </td>
                      <td className="p-3 text-sm text-[#333]">{card.cardName}</td>
                      <td className="p-3 text-sm text-[#333]">{card.cardDescription}</td>
                      <td className="p-3 text-sm text-[#333]">{card.cardTimeSlot}</td>
                      <td className="p-3 text-sm text-[#333]">${card.cardPrice}</td>
                      <td
                        className="p-3 text-sm text-blue-600 cursor-pointer hover:underline"
                        onClick={() => {
                          setEditingCard({ itemIndex: i, cardIndex: j });
                          const cardToEdit = meddata[i].cards[j];
                          setFormData({
                            id: cardToEdit._id,
                            cardName: cardToEdit.cardName,
                            cardDescription: cardToEdit.cardDescription,
                            cardTimeSlot: cardToEdit.cardTimeSlot,
                            cardPrice: cardToEdit.cardPrice,
                          });
                        }}
                      >
                        Edit
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Edit Modal */}
        {editingCard !== null && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
            <div className="bg-white rounded p-6 w-96 shadow-lg relative">
              <h2 className="text-xl font-semibold mb-4">Edit Card</h2>

              <label className="block mb-2">
                Name:
                <input
                  type="text"
                  value={formData.cardName}
                  onChange={(e) => setFormData({ ...formData, cardName: e.target.value })}
                  className="border rounded w-full p-2 mt-1"
                />
              </label>

              <label className="block mb-2">
                Description:
                <input
                  type="text"
                  value={formData.cardDescription}
                  onChange={(e) => setFormData({ ...formData, cardDescription: e.target.value })}
                  className="border rounded w-full p-2 mt-1"
                />
              </label>

              <label className="block mb-2">
                Time Slot:
                <input
                  type="text"
                  value={formData.cardTimeSlot}
                  onChange={(e) => setFormData({ ...formData, cardTimeSlot: e.target.value })}
                  className="border rounded w-full p-2 mt-1"
                />
              </label>

              <label className="block mb-4">
                Price:
                <input
                  type="number"
                  value={formData.cardPrice}
                  onChange={(e) => setFormData({ ...formData, cardPrice: Number(e.target.value) })}
                  className="border rounded w-full p-2 mt-1"
                />
              </label>

              <div className="flex justify-end space-x-3">
                <button
                  onClick={() => setEditingCard(null)}
                  className="px-4 py-2 border rounded"
                >
                  Cancel
                </button>

                <button
                  onClick={handleSave}
                  disabled={isSaving}
                  className={`px-6 py-2 rounded text-white ${
                    isSaving ? 'bg-gray-400 cursor-not-allowed' : 'bg-[#034A3D]'
                  }`}
                >
                  {isSaving ? 'Saving...' : 'Save'}
                </button>
              </div>
            </div>
          </div>
        )}

{/* Create Modal */}
{isCreating && (
  <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
    <div className="bg-white rounded p-6 w-96 shadow-lg relative">
      <h2 className="text-xl font-semibold mb-4">Create Card</h2>

      <label className="block mb-2">
        Name:
        <input
          type="text"
          value={formData.cardName}
          onChange={(e) => setFormData({ ...formData, cardName: e.target.value })}
          className="border rounded w-full p-2 mt-1"
        />
      </label>

      <label className="block mb-2">
        Description:
        <input
          type="text"
          value={formData.cardDescription}
          onChange={(e) => setFormData({ ...formData, cardDescription: e.target.value })}
          className="border rounded w-full p-2 mt-1"
        />
      </label>

      <label className="block mb-2">
        Time Slot:
        <input
          type="text"
          value={formData.cardTimeSlot}
          onChange={(e) => setFormData({ ...formData, cardTimeSlot: e.target.value })}
          className="border rounded w-full p-2 mt-1"
        />
      </label>

      <label className="block mb-4">
        Price:
        <input
          type="number"
          value={formData.cardPrice}
          onChange={(e) => setFormData({ ...formData, cardPrice: Number(e.target.value) })}
          className="border rounded w-full p-2 mt-1"
        />
      </label>

      <div className="flex justify-end space-x-3">
        <button
          onClick={() => setIsCreating(false)}
          className="px-4 py-2 border rounded"
        >
          Cancel
        </button>

        <button
          onClick={handleCreate}
          disabled={isSaving}
          className={`px-4 py-2 rounded text-white ${
            isSaving ? 'bg-gray-400 cursor-not-allowed' : 'bg-[#034A3D]'
          }`}
        >
          {isSaving ? 'Creating...' : 'Create'}
        </button>
      </div>
    </div>
  </div>
)}


      </main>
    </>
  );
}
