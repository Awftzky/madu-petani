import { useId, useLayoutEffect, useRef } from "react";

interface ConfirmationDialogProps {
  title: string;
  description: string;
  actionLabel: string;
  onCancel: () => void;
  onConfirm: () => void | Promise<void>;
  pending?: boolean;
  error?: string;
}

const buttonClassName =
  "min-h-11 w-full rounded-full px-2 py-2.5 text-sm font-semibold transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-forest sm:px-4";

export default function ConfirmationDialog({
  title,
  description,
  actionLabel,
  onCancel,
  onConfirm,
  pending = false,
  error,
}: ConfirmationDialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const descriptionId = useId();

  useLayoutEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    dialog.showModal();
    return () => dialog.close();
  }, []);

  return (
    <dialog
      ref={dialogRef}
      className="fixed inset-0 m-auto max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-md overflow-y-auto rounded-3xl border border-brand-border bg-brand-white p-5 text-center text-brand-ink shadow-2xl backdrop:bg-brand-forest/60 sm:p-7"
      role="alertdialog"
      aria-modal="true"
      aria-labelledby={titleId}
      aria-describedby={descriptionId}
      onCancel={(event) => {
        event.preventDefault();
        if (!pending) onCancel();
      }}
    >
      <div className="mx-auto grid size-14 place-items-center rounded-full bg-red-100 text-red-700">
        <svg aria-hidden="true" className="size-6" viewBox="0 0 24 24" fill="none">
          <path d="M2.875 5.75h1.917m0 0h15.333m-15.333 0v13.417a1.917 1.917 0 0 0 1.916 1.916h9.584a1.917 1.917 0 0 0 1.916-1.916V5.75m-10.541 0V3.833a1.917 1.917 0 0 1 1.916-1.916h3.834a1.917 1.917 0 0 1 1.916 1.916V5.75m-5.75 4.792v5.75m3.834-5.75v5.75" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </div>
      <h2 id={titleId} className="mb-0 mt-4 font-display text-2xl font-bold">{title}</h2>
      <p id={descriptionId} className="mb-0 mt-2 wrap-anywhere text-sm leading-relaxed text-brand-muted">{description}</p>
      {error && <p role="alert" className="mb-0 mt-3 text-sm text-red-800">{error}</p>}
      <div className="mt-5 grid grid-cols-2 gap-3 sm:mx-auto sm:max-w-xs">
        <button
          type="button"
          className={`${buttonClassName} border border-brand-border bg-brand-white text-brand-ink hover:bg-brand-cream disabled:opacity-60`}
          disabled={pending}
          onClick={onCancel}
        >
          Batal
        </button>
        <button
          type="button"
          className={`${buttonClassName} bg-red-700 text-white hover:bg-red-800 aria-disabled:cursor-wait aria-disabled:bg-red-700 aria-disabled:opacity-70`}
          aria-disabled={pending}
          onClick={() => {
            if (!pending) void onConfirm();
          }}
        >
          {pending ? "Sedang menghapus…" : actionLabel}
        </button>
      </div>
      <p className="sr-only" role="status">{pending ? "Sedang menghapus…" : ""}</p>
    </dialog>
  );
}
