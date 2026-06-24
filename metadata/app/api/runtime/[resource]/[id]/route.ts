import { NextResponse } from "next/server";
import { updateRecord, deleteRecord } from "../../../../../lib/runtime/db";

async function parseBody(req: Request) {
  try {
    return await req.json();
  } catch {
    return null;
  }
}

export async function PUT(req: Request, { params }: { params: { resource: string; id: string } }) {
  const body = await parseBody(req);
  if (!body || typeof body !== "object") return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  const record = updateRecord(decodeURIComponent(params.resource), params.id, body);
  if (!record) return NextResponse.json({ error: "Record not found." }, { status: 404 });
  return NextResponse.json({ data: record });
}

export async function PATCH(req: Request, { params }: { params: { resource: string; id: string } }) {
  const body = await parseBody(req);
  if (!body || typeof body !== "object") return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  const record = updateRecord(decodeURIComponent(params.resource), params.id, body);
  if (!record) return NextResponse.json({ error: "Record not found." }, { status: 404 });
  return NextResponse.json({ data: record });
}

export async function DELETE(_req: Request, { params }: { params: { resource: string; id: string } }) {
  const ok = deleteRecord(decodeURIComponent(params.resource), params.id);
  if (!ok) return NextResponse.json({ error: "Record not found." }, { status: 404 });
  return NextResponse.json({ ok: true });
}
