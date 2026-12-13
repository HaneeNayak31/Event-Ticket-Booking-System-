import { AlertTriangle, X } from 'lucide-react';

type Props = {
  open: boolean;
  title: string;
  description: string;
  confirmLabel: string;
  destructive?: boolean;
  loading?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
};

export default function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel,
  destructive = false,
  loading = false,
  onConfirm,
  onCancel,
}: Props) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#141f1c]/55 p-4 backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-labelledby="confirm-dialog-title"
      onMouseDown={onCancel}
    >
      <div
        className="relative w-full max-w-md rounded-xl border border-[#e4e6dc] bg-[#f8f8f4] p-6 shadow-2xl"
        onMouseDown={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onCancel}
          aria-label="Close confirmation dialog"
          className="absolute right-4 top-4 rounded-lg p-1.5 text-[#5c6965] hover:bg-[#e8eae2] hover:text-[#182522]"
        >
          <X className="h-4 w-4" />
        </button>

        <div className="flex items-start gap-3.5">
          <div
            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-lg ${
              destructive ? 'bg-[#f8e7e1] text-[#b44d2d]' : 'bg-[#e1f0eb] text-[#1b7469]'
            }`}
          >
            <AlertTriangle className="h-5 w-5" />
          </div>
          <div>
            <h3 id="confirm-dialog-title" className="text-lg font-semibold text-[#182522]">
              {title}
            </h3>
            <p className="mt-1.5 text-sm leading-relaxed text-[#5c6965]">{description}</p>
          </div>
        </div>

        <div className="mt-6 flex items-center justify-end gap-2.5">
          <button
            type="button"
            disabled={loading}
            onClick={onCancel}
            className="rounded-lg border border-[#d6d9cf] bg-white px-4 py-2 text-sm font-medium text-[#182522] hover:bg-[#f0f1eb] disabled:opacity-50"
          >
            Keep it
          </button>
          <button
            type="button"
            disabled={loading}
            onClick={onConfirm}
            className={`rounded-lg px-4 py-2 text-sm font-semibold text-white transition disabled:opacity-50 ${
              destructive
                ? 'bg-[#b44d2d] hover:bg-[#993e22]'
                : 'bg-[#182522] hover:bg-[#1b7469]'
            }`}
          >
            {loading ? 'Processing…' : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
