// The room's prices for The Office, from button 1 at arizvi.com/bucknell (the LEGO pricing class at Bucknell).
// No passcode: anyone in the room can send one price, and anyone can read the room's numbers back.
// Each phone sends a random visitor ID; a second price from the same phone replaces its first.
// Entries sit in one Netlify Blobs store under "<round>/<visitor>", so a new round on the page starts clean
// without deleting anything.
//   POST /class/bucknell/price  { round, visitor, price }   price: whole dollars, 1 to 1,000
//   GET  /class/bucknell/room?round=<round>                  every price in the round, sorted, plus a few counts
import { getStore } from "@netlify/blobs";
import type { Config, Context } from "@netlify/functions";

const STORE = "bucknell-prices";
const ID = /^[A-Za-z0-9_-]{6,40}$/;
const MAX_IN_ROUND = 400;
const LEGO = 119.99; // LEGO's price on the box
const LINEAR = 107; // linear regression, pieces only
const MLR = 134; // MLR, pieces and minifigures

function origins(): Set<string> {
  const extra = (Netlify.env.get("BUCKNELL_ORIGINS") || "").split(",").map((s) => s.trim()).filter(Boolean);
  return new Set(["https://arizvi.com", "https://www.arizvi.com", ...extra]);
}

function cors(req: Request): Record<string, string> {
  const origin = req.headers.get("origin");
  const headers: Record<string, string> = { Vary: "Origin" };
  if (origin && origins().has(origin)) {
    headers["Access-Control-Allow-Origin"] = origin;
    headers["Access-Control-Allow-Methods"] = "GET, POST, OPTIONS";
    headers["Access-Control-Allow-Headers"] = "Content-Type";
    headers["Access-Control-Max-Age"] = "86400";
  }
  return headers;
}

function reply(req: Request, body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json; charset=utf-8", "Cache-Control": "no-store", ...cors(req) },
  });
}

function median(xs: number[]): number | null {
  if (!xs.length) return null;
  const m = Math.floor(xs.length / 2);
  return xs.length % 2 ? xs[m] : (xs[m - 1] + xs[m]) / 2;
}

export default async (req: Request, _context: Context) => {
  if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: cors(req) });
  const url = new URL(req.url);
  const route = url.pathname.replace(/^\/class\/bucknell\/?/, "").replace(/\/+$/, "");
  const store = getStore({ name: STORE, consistency: "strong" });

  try {
    if (req.method === "POST" && route === "price") {
      const text = await req.text();
      if (text.length > 500) return reply(req, { error: "too large" }, 413);
      let body: any;
      try {
        body = JSON.parse(text);
      } catch {
        return reply(req, { error: "bad json" }, 400);
      }
      const round = String(body?.round || "");
      const visitor = String(body?.visitor || "");
      const price = Math.round(Number(body?.price));
      if (!ID.test(round) || !ID.test(visitor)) return reply(req, { error: "bad id" }, 400);
      if (!Number.isFinite(price) || price < 1 || price > 1000) return reply(req, { error: "price" }, 400);
      const key = `${round}/${visitor}`;
      const existing = await store.get(key);
      if (existing === null) {
        const { blobs } = await store.list({ prefix: `${round}/` });
        if (blobs.length >= MAX_IN_ROUND) return reply(req, { error: "full" }, 429);
      }
      await store.setJSON(key, { price, at: Date.now() });
      return reply(req, { ok: true, price });
    }

    if (req.method === "GET" && route === "room") {
      const round = url.searchParams.get("round") || "";
      if (!ID.test(round)) return reply(req, { error: "bad id" }, 400);
      const { blobs } = await store.list({ prefix: `${round}/` });
      const prices: number[] = [];
      for (let i = 0; i < blobs.length; i += 25) {
        const got = await Promise.all(blobs.slice(i, i + 25).map((b) => store.get(b.key, { type: "json" })));
        got.forEach((g: any) => {
          if (g && Number.isFinite(g.price)) prices.push(g.price);
        });
      }
      prices.sort((a, b) => a - b);
      return reply(req, {
        round,
        count: prices.length,
        prices,
        median: median(prices),
        within10: prices.filter((p) => Math.abs(p - LEGO) <= 10).length,
        closerToMlr: prices.filter((p) => Math.abs(p - MLR) < Math.abs(p - LINEAR)).length,
        closerToLinear: prices.filter((p) => Math.abs(p - LINEAR) < Math.abs(p - MLR)).length,
      });
    }

    return reply(req, { error: "not found" }, 404);
  } catch (err) {
    console.error(err);
    return reply(req, { error: "server" }, 500);
  }
};

export const config: Config = {
  path: "/class/bucknell/*",
  // A classroom shares one network address, so the limit is per address and generous.
  rateLimit: { windowLimit: 300, windowSize: 60, aggregateBy: ["ip", "domain"] },
};
