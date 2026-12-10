import { useEffect, useRef, type FormEvent, type KeyboardEvent } from "react";
import { SendIcon } from "./Icons";

type ComposerProps = {
  value: string;
  onChange: (value: string) => void;
  onSubmit: () => void;
  isLoading: boolean;
  placeholder: string;
};

export default function Composer({ value, onChange, onSubmit, isLoading, placeholder }: ComposerProps) {
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // Grow the textarea with its content, up to ~8 lines.
  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 200)}px`;
  }, [value]);

  // Focus the box again once an answer arrives.
  useEffect(() => {
    if (!isLoading) textareaRef.current?.focus();
  }, [isLoading]);

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    onSubmit();
  };

  // Enter sends, Shift+Enter adds a new line.
  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Enter" && !e.shiftKey && !e.nativeEvent.isComposing) {
      e.preventDefault();
      onSubmit();
    }
  };

  const canSend = value.trim().length > 0 && !isLoading;

  return (
    <form onSubmit={handleSubmit} className="mx-auto w-full max-w-reading px-5 pb-5 sm:px-8 sm:pb-8">
      <div className="flex items-end gap-2 rounded-2xl border border-line bg-paper p-2 pl-4 shadow-[0_8px_30px_-12px_rgba(20,36,48,0.25)] focus-within:border-ink">
        <label htmlFor="question" className="sr-only">
          Your question
        </label>
        <textarea
          id="question"
          ref={textareaRef}
          rows={1}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          disabled={isLoading}
          className="max-h-[200px] flex-1 resize-none bg-transparent py-2 text-[1.0625rem] text-ink placeholder:text-slate/80 focus:outline-none focus-visible:outline-none disabled:opacity-60"
        />
        <button
          type="submit"
          disabled={!canSend}
          className="flex items-center gap-1.5 rounded-xl bg-ink px-4 py-2.5 text-sm font-medium text-paper hover:bg-ink-soft disabled:cursor-not-allowed disabled:opacity-40"
        >
          Ask
          <SendIcon />
        </button>
      </div>
      <p className="mt-2 hidden text-center text-xs text-slate sm:block">
        Enter to ask, Shift + Enter for a new line
      </p>
    </form>
  );
}
