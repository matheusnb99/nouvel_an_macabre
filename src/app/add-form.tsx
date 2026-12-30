"use client";

import { useActionState, useEffect, useState } from "react";
import { addContribution, type FormState } from "./actions";
import { PickOrType } from "./pick-or-type";
import { CATEGORIES, GUESTS, MAX_QUANTITY, PRESET_ITEMS, type CategoryId } from "@/lib/categories";

const initialState: FormState = { ok: false, message: "" };
const NAME_KEY = "nouvel-an-macabre:name";
const ITEM_LABELS = PRESET_ITEMS.map((i) => i.label);

export function AddForm() {
  const [state, formAction, pending] = useActionState(addContribution, initialState);
  // All fields are controlled so React's automatic form reset doesn't wipe them.
  const [name, setName] = useState("");
  const [item, setItem] = useState("");
  const [quantity, setQuantity] = useState(1);
  const [category, setCategory] = useState<CategoryId>(CATEGORIES[0].id);
  // Bumped after each add so the item picker goes back to the list.
  const [itemKey, setItemKey] = useState(0);

  // Remember the guest's name between visits.
  useEffect(() => {
    const saved = localStorage.getItem(NAME_KEY);
    // eslint-disable-next-line react-hooks/set-state-in-effect -- localStorage is only readable after hydration
    if (saved) setName(saved);
  }, []);

  // After a successful add, clear the item and quantity but keep the name.
  useEffect(() => {
    if (!state.ok) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect -- reacting to the server's answer
    setItem("");
    setQuantity(1);
    setItemKey((k) => k + 1);
  }, [state]);

  function chooseItem(value: string) {
    setItem(value);
    const preset = PRESET_ITEMS.find((i) => i.label === value);
    if (preset) setCategory(preset.category);
  }

  return (
    <form action={formAction} onSubmit={() => localStorage.setItem(NAME_KEY, name.trim())} className="space-y-3">
      <div className="grid gap-3 sm:grid-cols-[1fr_1.4fr_auto]">
        <PickOrType
          name="name"
          label="Ton nom"
          placeholder="Ton nom"
          options={GUESTS}
          value={name}
          onChange={setName}
          maxLength={40}
        />
        <PickOrType
          key={itemKey}
          name="item"
          label="Ce que tu ramènes"
          placeholder="Ce que tu ramènes"
          options={ITEM_LABELS}
          value={item}
          onChange={chooseItem}
          maxLength={80}
        />
        <div className="flex items-center justify-between rounded-lg border border-zinc-200 bg-white dark:border-zinc-800 dark:bg-zinc-900">
          <input type="hidden" name="quantity" value={quantity} />
          <button
            type="button"
            onClick={() => setQuantity((q) => Math.max(1, q - 1))}
            disabled={quantity <= 1}
            aria-label="Moins"
            className="h-full px-3 text-lg text-zinc-500 hover:text-zinc-900 disabled:opacity-30 dark:hover:text-zinc-100"
          >
            −
          </button>
          <span aria-live="polite" aria-label={`Quantité ${quantity}`} className="w-6 text-center tabular-nums">
            {quantity}
          </span>
          <button
            type="button"
            onClick={() => setQuantity((q) => Math.min(MAX_QUANTITY, q + 1))}
            disabled={quantity >= MAX_QUANTITY}
            aria-label="Plus"
            className="h-full px-3 text-lg text-zinc-500 hover:text-zinc-900 disabled:opacity-30 dark:hover:text-zinc-100"
          >
            +
          </button>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <fieldset className="flex flex-1 rounded-lg border border-zinc-200 bg-white p-1 dark:border-zinc-800 dark:bg-zinc-900">
          <legend className="sr-only">Catégorie</legend>
          {CATEGORIES.map((c) => (
            <label key={c.id} className="flex-1 cursor-pointer">
              <input
                type="radio"
                name="category"
                value={c.id}
                checked={category === c.id}
                onChange={() => setCategory(c.id)}
                className="peer sr-only"
              />
              <span className="block rounded-md px-3 py-1.5 text-center text-sm text-zinc-500 transition peer-checked:bg-zinc-900 peer-checked:text-white peer-focus-visible:ring-2 peer-focus-visible:ring-zinc-400 hover:text-zinc-900 dark:peer-checked:bg-zinc-100 dark:peer-checked:text-zinc-900 dark:hover:text-zinc-100">
                {c.label}
              </span>
            </label>
          ))}
        </fieldset>
        <button
          type="submit"
          disabled={pending}
          className="rounded-lg bg-zinc-900 px-5 py-2.5 text-sm font-medium text-white transition hover:bg-zinc-700 disabled:opacity-50 dark:bg-zinc-100 dark:text-zinc-900 dark:hover:bg-zinc-300"
        >
          {pending ? "Ajout…" : "Ajouter"}
        </button>
      </div>

      <p role="status" className={`h-5 text-sm ${state.ok ? "text-zinc-500" : "text-red-600"}`}>
        {state.message}
      </p>
    </form>
  );
}
