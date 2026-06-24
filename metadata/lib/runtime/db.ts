// A deliberately minimal in-memory store. It exists to make the frontend's
// data-binding, forms, and workflows actually work end-to-end against real
// Next.js route handlers -- it resets whenever the server process restarts.
// Swapping this module for a real database would not require touching any
// frontend code, since everything talks to it through /api/runtime/*.

type Row = Record<string, any>;

const g = globalThis as unknown as {
  __runtimeDb?: Map<string, Row[]>;
  __runtimeIdSeq?: number;
};

if (!g.__runtimeDb) g.__runtimeDb = new Map();
if (!g.__runtimeIdSeq) g.__runtimeIdSeq = 1000;

function nextId(): string {
  g.__runtimeIdSeq = (g.__runtimeIdSeq ?? 1000) + 1;
  return String(g.__runtimeIdSeq);
}

export function ensureResource(name: string, seed?: Row[]) {
  const db = g.__runtimeDb!;
  if (!db.has(name)) {
    db.set(name, (seed ?? []).map((row) => ({ id: row?.id ?? nextId(), ...row })));
  }
}

export function listResource(name: string): Row[] {
  ensureResource(name);
  return g.__runtimeDb!.get(name) ?? [];
}

export function createRecord(name: string, data: Row): Row {
  ensureResource(name);
  const list = g.__runtimeDb!.get(name)!;
  const record: Row = { ...data, id: data?.id ?? nextId() };
  list.push(record);
  return record;
}

export function updateRecord(name: string, id: string, data: Row): Row | null {
  ensureResource(name);
  const list = g.__runtimeDb!.get(name)!;
  const idx = list.findIndex((r) => String(r.id) === String(id));
  if (idx === -1) return null;
  list[idx] = { ...list[idx], ...data, id: list[idx].id };
  return list[idx];
}

export function deleteRecord(name: string, id: string): boolean {
  ensureResource(name);
  const list = g.__runtimeDb!.get(name)!;
  const idx = list.findIndex((r) => String(r.id) === String(id));
  if (idx === -1) return false;
  list.splice(idx, 1);
  return true;
}
