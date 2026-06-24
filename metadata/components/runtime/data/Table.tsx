"use client";

import * as React from "react";
import { z } from "zod";
import { field, normalizeProps } from "../../../lib/config/safe";
import { pushDiag } from "../../../lib/config/types";
import { ComponentDefinition, RuntimeComponentProps } from "../../../lib/runtime/registry";
import { useDataSource } from "../../../lib/hooks/useDataSource";

const columnSchema = z.object({
  field: z.string().min(1),
  header: z.string().optional(),
  type: z.enum(["text", "number", "date", "badge"]).optional(),
});

const shape = {
  title: field(z.string(), ""),
  dataSource: field(z.string(), ""),
  pageSize: field(z.number().int().min(1).max(100), 10),
  searchable: field(z.boolean(), true),
  emptyMessage: field(z.string(), "No records yet."),
};

function formatCell(value: any, type?: string) {
  if (value === null || value === undefined || value === "") return <span className="text-slate-500">—</span>;
  if (type === "badge") {
    return <span className="rounded-full bg-signal/15 px-2 py-0.5 text-xs font-medium text-signal-soft">{String(value)}</span>;
  }
  if (type === "date") {
    const d = new Date(value);
    return <span>{isNaN(d.getTime()) ? String(value) : d.toLocaleDateString()}</span>;
  }
  return <span>{String(value)}</span>;
}

function TableComponent({ node }: RuntimeComponentProps) {
  const { title, dataSource, pageSize, searchable, emptyMessage } = node.props;
  const columns: { field: string; header?: string; type?: string }[] = node.props.__columns ?? [];
  const { data, loading, error, refresh } = useDataSource(dataSource || undefined);

  const [query, setQuery] = React.useState("");
  const [sortField, setSortField] = React.useState<string | null>(null);
  const [sortDir, setSortDir] = React.useState<"asc" | "desc">("asc");
  const [page, setPage] = React.useState(1);

  const effectiveColumns: { field: string; header?: string; type?: string }[] =
    columns.length > 0 ? columns : Object.keys(data[0] ?? {}).map((f) => ({ field: f }));

  const filtered = React.useMemo(() => {
    if (!query.trim()) return data;
    const q = query.toLowerCase();
    return data.filter((row) => effectiveColumns.some((c) => String(row[c.field] ?? "").toLowerCase().includes(q)));
  }, [data, query, effectiveColumns]);

  const sorted = React.useMemo(() => {
    if (!sortField) return filtered;
    const copy = [...filtered];
    copy.sort((a, b) => {
      const av = a[sortField];
      const bv = b[sortField];
      if (av === bv) return 0;
      const cmp = av > bv ? 1 : -1;
      return sortDir === "asc" ? cmp : -cmp;
    });
    return copy;
  }, [filtered, sortField, sortDir]);

  const totalPages = Math.max(1, Math.ceil(sorted.length / pageSize));
  const clampedPage = Math.min(page, totalPages);
  const pageRows = sorted.slice((clampedPage - 1) * pageSize, clampedPage * pageSize);

  if (!dataSource) {
    return (
      <div className="rounded-md border border-dashed border-ink-line p-4 text-sm text-slate-500">
        This table has no <code className="font-mono text-xs">dataSource</code> configured.
      </div>
    );
  }

  return (
    <div className="rounded-lg border border-ink-line bg-ink-soft shadow-panel">
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-ink-line px-4 py-3">
        <h3 className="font-sans text-sm font-semibold text-paper">{title || dataSource}</h3>
        <div className="flex items-center gap-2">
          {searchable ? (
            <input
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setPage(1);
              }}
              placeholder="Search…"
              className="rounded-md border border-ink-line bg-ink px-2.5 py-1.5 text-xs text-paper placeholder:text-slate-500 focus:border-signal"
            />
          ) : null}
          <button
            type="button"
            onClick={() => refresh()}
            className="rounded-md border border-ink-line px-2.5 py-1.5 text-xs text-slate-300 hover:bg-ink-line"
          >
            Refresh
          </button>
        </div>
      </div>

      {loading ? (
        <div className="space-y-2 p-4">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="h-4 animate-pulse rounded bg-ink-line" />
          ))}
        </div>
      ) : error ? (
        <div className="flex flex-col items-start gap-2 p-4 text-sm text-coral">
          <p>Couldn&apos;t load &quot;{dataSource}&quot;: {error}</p>
          <button onClick={() => refresh()} className="rounded-md border border-coral/40 px-2.5 py-1 text-xs hover:bg-coral/10">
            Try again
          </button>
        </div>
      ) : pageRows.length === 0 ? (
        <div className="p-6 text-center text-sm text-slate-500">{emptyMessage}</div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-ink-line text-xs uppercase tracking-wide text-slate-400">
                {effectiveColumns.map((c) => (
                  <th
                    key={c.field}
                    onClick={() => {
                      if (sortField === c.field) setSortDir(sortDir === "asc" ? "desc" : "asc");
                      else {
                        setSortField(c.field);
                        setSortDir("asc");
                      }
                    }}
                    className="cursor-pointer select-none px-4 py-2 hover:text-paper"
                  >
                    {c.header || c.field}
                    {sortField === c.field ? (sortDir === "asc" ? " ↑" : " ↓") : ""}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {pageRows.map((row, i) => (
                <tr key={row.id ?? i} className="border-b border-ink-line/60 last:border-0">
                  {effectiveColumns.map((c) => (
                    <td key={c.field} className="px-4 py-2 text-paper/90">
                      {formatCell(row[c.field], c.type)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {!loading && !error && sorted.length > pageSize ? (
        <div className="flex items-center justify-between border-t border-ink-line px-4 py-2 text-xs text-slate-400">
          <span>
            Page {clampedPage} of {totalPages} · {sorted.length} rows
          </span>
          <div className="flex gap-1">
            <button
              disabled={clampedPage <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              className="rounded-md border border-ink-line px-2 py-1 disabled:opacity-40"
            >
              Prev
            </button>
            <button
              disabled={clampedPage >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              className="rounded-md border border-ink-line px-2 py-1 disabled:opacity-40"
            >
              Next
            </button>
          </div>
        </div>
      ) : null}
    </div>
  );
}

export const tableDefinition: ComponentDefinition = {
  type: "table",
  category: "data",
  label: "Table",
  acceptsChildren: false,
  normalizeProps: (raw, ctx, path) => {
    const props = normalizeProps(shape, raw, ctx, path);
    const rawColumns = Array.isArray(raw?.columns) ? raw.columns : [];
    const cleaned: { field: string; header?: string; type?: string }[] = [];
    rawColumns.forEach((c: any) => {
      const r = columnSchema.safeParse(c);
      if (r.success) cleaned.push(r.data);
    });
    if (rawColumns.length > 0 && cleaned.length < rawColumns.length) {
      pushDiag(ctx, "warning", `${path}.props.columns`, `Dropped ${rawColumns.length - cleaned.length} column(s) missing a "field".`);
    }
    props.__columns = cleaned;
    return props;
  },
  Component: TableComponent,
};
