import { useId, useRef, useState, type RefObject } from "react";
import { Search, SearchX, X } from "lucide-react";

export function matchesSearch(query: string, ...fields: string[]) {
  const text = fields.join(" ").toLowerCase();
  return query.trim().toLowerCase().split(/\s+/).every(word => text.includes(word));
}

type Props = {
  label: string;
  hint: string;
  input: RefObject<HTMLInputElement>;
  value: string;
  onChange: (value: string) => void;
};

export default function SectionSearch({ label, hint, value, onChange, input }: Props) {
  const id = useId();
  const [open, setOpen] = useState(false);
  const trigger = useRef<HTMLButtonElement>(null);

  function close() {
    onChange("");
    setOpen(false);
    trigger.current?.focus({ preventScroll: true });
  }

  return (
    <div
      role="search"
      aria-label={label}
      className="section-search"
      data-open={open}
      onBlur={event => {
        if (!value.trim() && !event.currentTarget.contains(event.relatedTarget)) {
          setOpen(false);
          onChange("");
        }
      }}
      onKeyDown={event => {
        if (open && event.key === "Escape" && !event.nativeEvent.isComposing) {
          event.preventDefault();
          close();
        }
      }}
    >
      <button
        type="button"
        ref={trigger}
        aria-label={label}
        aria-controls={id}
        aria-expanded={open}
        onMouseDown={event => event.preventDefault()}
        onClick={() => {
          setOpen(true);
          input.current?.focus({ preventScroll: true });
        }}
      >
        <Search size={19} aria-hidden="true" />
      </button>
      <input
        id={id}
        ref={input}
        type="search"
        placeholder={hint}
        aria-label={label}
        autoComplete="off"
        tabIndex={open ? 0 : -1}
        aria-hidden={!open}
        value={value}
        onChange={event => onChange(event.target.value)}
      />
      <button
        type="button"
        aria-label={value ? "Clear search" : "Close search"}
        tabIndex={open ? 0 : -1}
        aria-hidden={!open}
        onMouseDown={event => event.preventDefault()}
        onClick={() => {
          if (!value) return close();
          onChange("");
          input.current?.focus({ preventScroll: true });
        }}
      >
        <X size={17} aria-hidden="true" />
      </button>
    </div>
  );
}

export function NoMatches({ section, suggestion, reset }: {
  section: string;
  suggestion: string;
  reset: () => void;
}) {
  return (
    <div className="no-matches">
      <SearchX size={30} strokeWidth={1.6} className="text-accent" aria-hidden="true" />
      <div role="status">
        <h3 className="mb-1 text-2xl">No {section} found</h3>
        <p className="text-base text-silver">{suggestion}</p>
      </div>
      <button
        type="button"
        className="min-h-11 rounded-full border border-accent/40 px-5 text-base font-semibold text-accent hover:bg-accent/10"
        onClick={reset}
      >
        Show all {section}
      </button>
    </div>
  );
}
