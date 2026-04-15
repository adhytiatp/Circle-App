type DeleteThreadConfirmModalProps = {
  isOpen: boolean;
  isDeleting: boolean;
  onCancel: () => void;
  onConfirm: () => void;
};

const DeleteThreadConfirmModal = ({
  isOpen,
  isDeleting,
  onCancel,
  onConfirm,
}: DeleteThreadConfirmModalProps) => {
  if (!isOpen) {
    return null;
  }

  return (
    <div
      className="fixed inset-0 z-[60] flex items-center justify-center bg-black/70 px-4"
      onClick={onCancel}>
      <div
        className="w-full max-w-md rounded-2xl border border-zinc-800 bg-[#1b1b1f] p-5 shadow-2xl"
        onClick={(event) => event.stopPropagation()}>
        <h3 className="text-lg font-bold text-zinc-100">Hapus Thread?</h3>
        <p className="mt-2 text-sm text-zinc-400">
          Tindakan ini tidak bisa dibatalkan. Thread akan dihapus permanen.
        </p>

        <div className="mt-5 flex justify-end gap-2">
          <button
            type="button"
            disabled={isDeleting}
            onClick={onCancel}
            className="rounded-full border border-zinc-700 px-4 py-1.5 text-sm text-zinc-200 transition hover:bg-zinc-800 disabled:opacity-60">
            Batal
          </button>
          <button
            type="button"
            disabled={isDeleting}
            onClick={onConfirm}
            className="rounded-full bg-red-600 px-4 py-1.5 text-sm font-semibold text-white transition hover:bg-red-500 disabled:opacity-60">
            {isDeleting ? "Menghapus..." : "Hapus"}
          </button>
        </div>
      </div>
    </div>
  );
};

export default DeleteThreadConfirmModal;
