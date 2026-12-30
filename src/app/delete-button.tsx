"use client";

import { deleteContribution } from "./actions";

export function DeleteButton({ id, label }: { id: string; label: string }) {
  return (
    <form
      action={deleteContribution}
      onSubmit={(e) => {
        if (!confirm(`Retirer « ${label} » ?`)) e.preventDefault();
      }}
    >
      <input type="hidden" name="id" value={id} />
      <button
        type="submit"
        aria-label={`Retirer ${label}`}
        className="rounded px-1.5 text-zinc-400 opacity-0 transition group-hover:opacity-100 hover:text-red-600 focus-visible:opacity-100 max-sm:opacity-100"
      >
        ✕
      </button>
    </form>
  );
}
