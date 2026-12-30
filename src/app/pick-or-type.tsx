"use client";

import { useState } from "react";

const OTHER = "__other__";

// A dropdown of preset choices with an "Autre…" option that switches to a text field.
// The chosen or typed value is submitted under `name`.
export function PickOrType({
  name,
  label,
  placeholder,
  options,
  value,
  onChange,
  maxLength,
}: {
  name: string;
  label: string;
  placeholder: string;
  options: string[];
  value: string;
  onChange: (value: string) => void;
  maxLength: number;
}) {
  const [typing, setTyping] = useState(false);
  const isCustom = typing || (value !== "" && !options.includes(value));

  if (isCustom) {
    return (
      <div className="relative">
        <input
          name={name}
          value={value}
          onChange={(e) => onChange(e.target.value)}
          required
          maxLength={maxLength}
          placeholder={placeholder}
          aria-label={label}
          autoFocus={typing}
          className="field pr-20"
        />
        <button
          type="button"
          onClick={() => {
            setTyping(false);
            onChange("");
          }}
          className="absolute inset-y-0 right-2 my-auto h-7 rounded px-2 text-xs text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100"
        >
          Liste
        </button>
      </div>
    );
  }

  return (
    <select
      name={name}
      value={value}
      onChange={(e) => {
        if (e.target.value === OTHER) {
          setTyping(true);
          onChange("");
        } else {
          onChange(e.target.value);
        }
      }}
      required
      aria-label={label}
      className={`field select ${value === "" ? "text-zinc-400 dark:text-zinc-500" : ""}`}
    >
      <option value="" disabled>
        {placeholder}
      </option>
      {options.map((o) => (
        <option key={o} value={o}>
          {o}
        </option>
      ))}
      <option value={OTHER}>Autre…</option>
    </select>
  );
}
