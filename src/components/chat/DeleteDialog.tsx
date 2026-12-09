import { useEffect } from "react";
import type { Chat } from "@/lib/types";

type DeleteDialogProps = {
  chat: Chat | null;
  onConfirm: () => void;
  onCancel: () => void;
};

export default function DeleteDialog({ chat, onConfirm, onCancel }: DeleteDialogProps) {
  // Close with Escape, like any native dialog.
  useEffect(() => {
    if (!chat) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onCancel();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [chat, onCancel]);

  if (!chat) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-ink/50 p-4" onClick={onCancel}>
      <div
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="delete-title"
        className="w-full max-w-sm rounded-xl bg-paper p-6 shadow-[0_20px_60px_-20px_rgba(20,36,48,0.5)]"
        onClick={(e) => e.stopPropagation()}
      >
        <h2 id="delete-title" className="font-display text-xl font-semibold">
          Delete this chat?
        </h2>
        <p className="mt-2 text-slate">
          &ldquo;{chat.preview}&rdquo; and its answers will be removed. You can&apos;t undo this.
        </p>
        <div className="mt-6 flex justify-end gap-2">
          <button
            onClick={onCancel}
            autoFocus
            className="rounded-lg px-4 py-2 font-medium text-ink hover:bg-fog"
          >
            Keep chat
          </button>
          <button
            onClick={onConfirm}
            className="rounded-lg bg-alert px-4 py-2 font-medium text-paper hover:brightness-110"
          >
            Delete chat
          </button>
        </div>
      </div>
    </div>
  );
}
