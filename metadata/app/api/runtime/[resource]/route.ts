import { NextResponse } from "next/server";
import { listResource, createRecord } from "../../../../lib/runtime/db";

export async function GET(_req: Request, { params }: { params: { resource: string } }) {
  const resource = decodeURIComponent(params.resource);
  return NextResponse.json({ data: listResource(resource) });
}

export async function POST(req: Request, { params }: { params: { resource: string } }) {
  const resource = decodeURIComponent(params.resource);
  let body: any;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }
  if (body === null || typeof body !== "object" || Array.isArray(body)) {
    return NextResponse.json({ error: "Body must be a JSON object." }, { status: 400 });
  }
  const record = createRecord(resource, body);
  return NextResponse.json({ data: record }, { status: 201 });
}
