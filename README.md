# Nouvel An Macabre

Who's coming to the New Year's party, and what they're bringing.
Categories: Nourriture, Alcool, Softs, Autre (edit `src/lib/categories.ts`).

## Run locally

```bash
npm install
npm run dev
```

With no Redis credentials, entries are saved to `.data/party.json`.

## Deploy on Vercel

1. Push the repo and import it in Vercel (or run `npx vercel`).
2. In the project, open **Storage** → add **Upstash Redis** (free tier) and connect it.
   That sets `KV_REST_API_URL` / `KV_REST_API_TOKEN`, which the app picks up automatically.
3. Redeploy.

Without Redis on Vercel, data goes to `/tmp` and is lost between requests, so step 2 is required.
