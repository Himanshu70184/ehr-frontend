interface ConfirmModalProps {
  isOpen: boolean;
  title: string;
  message: string;
  onClose: () => void;
  onConfirm: () => void;
  confirmButtonColor?: string; // Optional Tailwind color class
}

const ConfirmModal: React.FC<ConfirmModalProps> = ({
  isOpen,
  title,
  message,
  onClose,
  onConfirm,
  confirmButtonColor = 'bg-red-500 hover:bg-red-600', // Default red
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 flex items-center justify-center bg-black bg-opacity-50 px-4 custom-style-model" style={{ zIndex: 2}}>
      <div className="bg-white w-full max-w-md rounded-lg shadow-lg p-6 sm:p-8 md:p-10" style={{ zIndex: 2}}>
        <h2 className="text-base md:text-xl font-semibold mb-4 text-gray-800">{title}</h2>
        <p className="mb-6 text-base md:text-xl text-gray-600">{message}</p>
        <div className="flex  sm:flex-row justify-end gap-3">
          <button
            onClick={onClose}
            className="w-full text-sm md:text-lg sm:w-auto px-4 py-2 bg-gray-300 rounded hover:bg-gray-400 transition"
          >
            Cancel
          </button>
          <button
            onClick={() => {
              onConfirm();
              onClose();
            }}
            className={`w-full text-sm md:text-lg sm:w-auto px-4 py-2 text-white rounded transition ${confirmButtonColor}`}
          >
            Confirm
          </button>
        </div>
      </div>
    </div>
  );
};

export default ConfirmModal;
