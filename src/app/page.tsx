import { Suspense } from "react";
import { connection } from "next/server";
import { AddForm } from "./add-form";
import { DeleteButton } from "./delete-button";
import { CATEGORIES, GUESTS, PRESET_ITEMS, type CategoryId, type Entry } from "@/lib/categories";
import { listEntries } from "@/lib/store";

export default function Home() {
  return (
    <main className="mx-auto w-full max-w-2xl flex-1 px-5 py-16 sm:py-24">
      <header className="mb-10 text-center">
        <h1 className="text-3xl font-semibold tracking-tight">Nouvel An Macabre</h1>
        <p className="mt-2 text-zinc-500">Inscris-toi et dis ce que tu ramènes.</p>
      </header>

      <Suspense
        fallback={
          <>
            <AddForm names={GUESTS} items={PRESET_ITEMS} />
            <p className="mt-10 text-sm text-zinc-400">Chargement…</p>
          </>
        }
      >
        <Party />
      </Suspense>
    </main>
  );
}

async function Party() {
  await connection();
  const entries = await listEntries();
  return (
    <>
      <AddForm {...suggestions(entries)} />
      <Contributions entries={entries} />
    </>
  );
}

// The preset lists, plus every name and item already added (case-insensitive, presets win).
function suggestions(entries: Entry[]) {
  const names = new Map(GUESTS.map((n) => [n.toLowerCase(), n]));
  const items = new Map<string, { label: string; category: CategoryId }>(
    PRESET_ITEMS.map((i) => [i.label.toLowerCase(), i])
  );
  for (const e of entries) {
    if (!names.has(e.name.toLowerCase())) names.set(e.name.toLowerCase(), e.name);
    if (!items.has(e.item.toLowerCase())) items.set(e.item.toLowerCase(), { label: e.item, category: e.category });
  }
  const byLabel = (a: string, b: string) => a.localeCompare(b, "fr");
  return {
    names: [...names.values()].sort(byLabel),
    items: [...items.values()],
  };
}

function Contributions({ entries }: { entries: Entry[] }) {
  const guests = new Set(entries.map((e) => e.name.toLowerCase())).size;

  if (entries.length === 0) {
    return <p className="mt-10 text-sm text-zinc-400">Personne ne s&apos;est encore inscrit.</p>;
  }

  return (
    <section className="mt-10">
      <p className="mb-6 text-sm text-zinc-500">
        {guests} {guests > 1 ? "personnes" : "personne"} · {entries.length}{" "}
        {entries.length > 1 ? "contributions" : "contribution"}
      </p>

      <div className="space-y-8">
        {CATEGORIES.map((c) => {
          const items = entries.filter((e) => e.category === c.id);
          return (
            <div key={c.id}>
              <h2 className="mb-2 flex items-baseline justify-between border-b border-zinc-200 pb-2 text-sm font-medium dark:border-zinc-800">
                {c.label}
                <span className="font-normal text-zinc-400">{items.length}</span>
              </h2>
              {items.length === 0 ? (
                <p className="py-2 text-sm text-zinc-400">—</p>
              ) : (
                <ul>
                  {items.map((e) => (
                    <li key={e.id} className="group flex items-center justify-between gap-4 py-2">
                      <span className="min-w-0 truncate">
                        {(e.quantity ?? 1) > 1 && <span className="tabular-nums text-zinc-500">{e.quantity} × </span>}
                        {e.item}
                      </span>
                      <span className="flex shrink-0 items-center gap-2 text-sm text-zinc-500">
                        {e.name}
                        <DeleteButton id={e.id} label={e.item} />
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
