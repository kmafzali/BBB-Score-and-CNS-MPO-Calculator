import type { Config } from "@netlify/functions";
import { getStore } from "@netlify/blobs";

export default async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, {
      status: 204,
      headers: corsHeaders(),
    });
  }

  if (req.method !== "GET" && req.method !== "POST") {
    return json({ error: "Method not allowed" }, 405);
  }

  const store = getStore({ name: "bbb-cns-mpo-calculator", consistency: "strong" });
  const saved = await store.get("visit-count");
  const current = Number.parseInt(saved || "0", 10) || 0;
  const visits = req.method === "POST" ? current + 1 : current;

  if (req.method === "POST") {
    await store.set("visit-count", String(visits));
  }

  return json({ visits, scope: "global" });
};

export const config: Config = {
  path: "/api/visit",
  method: ["GET", "POST", "OPTIONS"],
};

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      ...corsHeaders(),
      "Content-Type": "application/json",
      "Cache-Control": "no-store",
    },
  });
}

function corsHeaders() {
  return {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
    "Access-Control-Allow-Headers": "Content-Type",
  };
}
