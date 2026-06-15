import { useState, type KeyboardEvent } from "react";
import { X } from "lucide-react";

// Lightweight editor for text[] columns (source_links, etc.).
export function TagInput({
  value,
  onChange,
  placeholder = "Typ en druk op Enter",
  type = "text",
}: {
  value: string[];
  onChange: (next: string[]) => void;
  placeholder?: string;
  type?: "text" | "url";
}) {
  const [draft, setDraft] = useState("");

  function commit() {
    const v = draft.trim();
    if (!v) return;
    if (!value.includes(v)) onChange([...value, v]);
    setDraft("");
  }

  function onKeyDown(e: KeyboardEvent<HTMLInputElement>) {
    if (e.key === "Enter") {
      e.preventDefault();
      commit();
    } else if (e.key === "Backspace" && !draft && value.length) {
      onChange(value.slice(0, -1));
    }
  }

  return (
    <div className="field flex flex-wrap items-center gap-1.5 py-1.5">
      {value.map((tag) => (
        <span
          key={tag}
          className="inline-flex max-w-full items-center gap-1 rounded-md border border-hairline bg-base-300 px-2 py-0.5 text-[12.5px] text-ink"
        >
          <span className="truncate">{tag}</span>
          <button
            type="button"
            className="text-ink-faint hover:text-live"
            onClick={() => onChange(value.filter((t) => t !== tag))}
            aria-label={`${tag} verwijderen`}
          >
            <X className="h-3 w-3" />
          </button>
        </span>
      ))}
      <input
        type={type}
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        onKeyDown={onKeyDown}
        onBlur={commit}
        placeholder={value.length ? "" : placeholder}
        className="min-w-[8ch] flex-1 bg-transparent text-sm text-ink placeholder:text-ink-faint focus:outline-none"
      />
    </div>
  );
}
