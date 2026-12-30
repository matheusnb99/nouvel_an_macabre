"use client";

import { useId, useState, type KeyboardEvent, type Ref } from "react";

// Lowercase and strip accents so "biere" matches "Bière".
const normalize = (s: string) => s.normalize("NFD").replace(/\p{Diacritic}/gu, "").toLowerCase().trim();

// A text field with a list of suggestions. Anything can be typed; suggestions only help.
// Enter picks the highlighted suggestion (if any), then calls onEnter with the final value.
export function Combobox({
  name,
  label,
  placeholder,
  options,
  value,
  onChange,
  onEnter,
  maxLength,
  inputRef,
}: {
  name: string;
  label: string;
  placeholder: string;
  options: string[];
  value: string;
  onChange: (value: string) => void;
  onEnter: (value: string) => void;
  maxLength: number;
  inputRef?: Ref<HTMLInputElement>;
}) {
  const listId = useId();
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  // Show every option until the user types; then filter.
  const [typed, setTyped] = useState(false);

  const query = normalize(value);
  const matches = typed && query ? options.filter((o) => normalize(o).includes(query)) : options;
  // A suggestion matching what was typed, ignoring case and accents ("biere" → "Bière").
  const exact = query ? options.find((o) => normalize(o) === query) : undefined;
  const showList = open && matches.length > 0 && !(matches.length === 1 && matches[0] === value);

  function pick(option: string) {
    onChange(option);
    setOpen(false);
    setActive(-1);
    setTyped(false);
  }

  function onKeyDown(e: KeyboardEvent<HTMLInputElement>) {
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      if (!open) setOpen(true);
      const step = e.key === "ArrowDown" ? 1 : -1;
      setActive((i) => (matches.length ? (i + step + matches.length) % matches.length : -1));
    } else if (e.key === "Enter") {
      e.preventDefault();
      const chosen = showList && active >= 0 ? matches[active] : (exact ?? value);
      if (chosen !== value) pick(chosen);
      setOpen(false);
      onEnter(chosen);
    } else if (e.key === "Escape") {
      setOpen(false);
      setActive(-1);
    }
  }

  return (
    <div className="relative">
      <input
        ref={inputRef}
        name={name}
        value={value}
        onChange={(e) => {
          onChange(e.target.value);
          setTyped(true);
          setOpen(true);
          // Highlight the first suggestion so Enter completes it.
          setActive(e.target.value.trim() ? 0 : -1);
        }}
        onFocus={() => setOpen(true)}
        onBlur={() => setOpen(false)}
        onKeyDown={onKeyDown}
        required
        maxLength={maxLength}
        placeholder={placeholder}
        aria-label={label}
        role="combobox"
        aria-expanded={showList}
        aria-controls={listId}
        aria-autocomplete="list"
        aria-activedescendant={showList && active >= 0 ? `${listId}-${active}` : undefined}
        autoComplete="off"
        className="field"
      />
      {showList && (
        <ul
          id={listId}
          role="listbox"
          className="absolute z-10 mt-1 max-h-64 w-full overflow-auto rounded-lg border border-zinc-200 bg-white py-1 text-sm shadow-lg dark:border-zinc-800 dark:bg-zinc-900"
        >
          {matches.map((o, i) => (
            <li
              key={o}
              id={`${listId}-${i}`}
              role="option"
              aria-selected={i === active}
              // mousedown, not click, so the input doesn't blur and close the list first
              onMouseDown={(e) => {
                e.preventDefault();
                pick(o);
              }}
              onMouseEnter={() => setActive(i)}
              className={`cursor-pointer px-3 py-2 ${i === active ? "bg-zinc-100 dark:bg-zinc-800" : ""}`}
            >
              {o}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
