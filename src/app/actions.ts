"use server";

import { refresh } from "next/cache";
import { addEntry, removeEntry } from "@/lib/store";
import { isCategoryId, MAX_QUANTITY } from "@/lib/categories";

export type FormState = { ok: boolean; message: string };

function clean(value: FormDataEntryValue | null, max: number) {
  return String(value ?? "").trim().slice(0, max);
}

export async function addContribution(_prev: FormState, formData: FormData): Promise<FormState> {
  const name = clean(formData.get("name"), 40);
  const item = clean(formData.get("item"), 80);
  const category = formData.get("category");
  const quantity = Math.min(Math.max(Math.trunc(Number(formData.get("quantity"))) || 1, 1), MAX_QUANTITY);

  if (!name) return { ok: false, message: "Indique ton nom." };
  if (!item) return { ok: false, message: "Qu'est-ce que tu ramènes ?" };
  if (!isCategoryId(category)) return { ok: false, message: "Choisis une catégorie." };

  await addEntry({
    id: crypto.randomUUID(),
    name,
    item,
    quantity,
    category,
    createdAt: Date.now(),
  });

  refresh();
  return { ok: true, message: "Ajouté." };
}

export async function deleteContribution(formData: FormData) {
  const id = clean(formData.get("id"), 64);
  if (!id) return;
  await removeEntry(id);
  refresh();
}
