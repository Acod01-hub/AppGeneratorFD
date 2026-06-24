import { NextResponse } from "next/server";
import { ensureResource } from "../../../../lib/runtime/db";

const g = globalThis as unknown as { __runtimeDb?: Map<string, any[]> };

export async function POST(req: Request) {
  let body: any;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  const dataSources = Array.isArray(body?.dataSources) ? body.dataSources : [];
  const reset = body?.reset === true;
  let seeded = 0;
  for (const ds of dataSources) {
    if (ds && typeof ds.name === "string" && ds.name.trim()) {
      const name = ds.name.trim();
      if (reset) g.__runtimeDb?.delete(name);
      ensureResource(name, Array.isArray(ds.seed) ? ds.seed : []);
      seeded += 1;
    }
  }
  return NextResponse.json({ ok: true, seeded });
}
