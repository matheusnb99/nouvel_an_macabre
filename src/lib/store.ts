import "server-only";
import { Redis } from "@upstash/redis";
import { mkdir, readFile, writeFile } from "node:fs/promises";
import path from "node:path";
import type { Entry } from "./categories";

const HASH_KEY = "nouvel-an-macabre:entries";

// On Vercel, the Upstash integration sets either KV_* or UPSTASH_* variables.
const redisUrl = process.env.KV_REST_API_URL ?? process.env.UPSTASH_REDIS_REST_URL;
const redisToken = process.env.KV_REST_API_TOKEN ?? process.env.UPSTASH_REDIS_REST_TOKEN;
const redis = redisUrl && redisToken ? new Redis({ url: redisUrl, token: redisToken }) : null;

if (!redis && process.env.VERCEL) {
  console.warn(
    "[store] No Redis credentials found: data is written to a temporary file and will be lost. Connect Upstash Redis in the Vercel dashboard."
  );
}

// Local fallback for development: a JSON file next to the project (or /tmp on Vercel).
const filePath = process.env.VERCEL
  ? "/tmp/party.json"
  : path.join(process.cwd(), ".data", "party.json");

async function readFileStore(): Promise<Record<string, Entry>> {
  try {
    return JSON.parse(await readFile(filePath, "utf8"));
  } catch {
    return {};
  }
}

async function writeFileStore(data: Record<string, Entry>) {
  await mkdir(path.dirname(filePath), { recursive: true });
  await writeFile(filePath, JSON.stringify(data, null, 2));
}

export async function listEntries(): Promise<Entry[]> {
  let entries: Entry[];
  if (redis) {
    const all = await redis.hgetall<Record<string, Entry>>(HASH_KEY);
    entries = Object.values(all ?? {});
  } else {
    entries = Object.values(await readFileStore());
  }
  return entries.sort((a, b) => a.createdAt - b.createdAt);
}

export async function addEntry(entry: Entry) {
  if (redis) {
    await redis.hset(HASH_KEY, { [entry.id]: entry });
  } else {
    const data = await readFileStore();
    data[entry.id] = entry;
    await writeFileStore(data);
  }
}

export async function removeEntry(id: string) {
  if (redis) {
    await redis.hdel(HASH_KEY, id);
  } else {
    const data = await readFileStore();
    delete data[id];
    await writeFileStore(data);
  }
}
