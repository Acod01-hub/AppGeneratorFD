"use client";

import * as React from "react";
import { normalizeConfig } from "../lib/config/normalize";
import { SAMPLES, SAMPLE_GOOD } from "../lib/config/sampleConfigs";
import { NodeRenderer } from "../lib/runtime/Renderer";
import { NavigationContext } from "../lib/runtime/NavigationContext";
import { ConfigEditor } from "../components/ui/ConfigEditor";
import { DiagnosticsPanel } from "../components/ui/DiagnosticsPanel";
import { Toaster } from "../components/ui/Toaster";
import { useUiStore } from "../lib/store/useUiStore";
import { NormalizedAppConfig } from "../lib/config/types";

function parseAndNormalize(text: string): { config: NormalizedAppConfig; diagnostics: ReturnType<typeof normalizeConfig>["diagnostics"]; parseError: string | null } {
  try {
    const obj = JSON.parse(text);
    const { config, diagnostics } = normalizeConfig(obj);
    return { config, diagnostics, parseError: null };
  } catch (err: any) {
    const { config, diagnostics } = normalizeConfig(undefined);
    return { config, diagnostics, parseError: err?.message ?? "Invalid JSON." };
  }
}

async function seedRuntime(dataSources: NormalizedAppConfig["dataSources"], reset: boolean) {
  try {
    await fetch("/api/runtime/init", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ dataSources, reset }),
    });
  } catch {
    // The preview still works without a backend; data-bound components will
    // just show their own error state instead of taking the page down.
  }
}

export default function Page() {
  const [rawText, setRawText] = React.useState(SAMPLE_GOOD);
  const [activePageId, setActivePageId] = React.useState<string | null>(null);
  const [diagOpen, setDiagOpen] = React.useState(false);

  const inspect = useUiStore((s) => s.inspect);
  const toggleInspect = useUiStore((s) => s.toggleInspect);
  const pushToast = useUiStore((s) => s.pushToast);

  const { config, diagnostics, parseError } = React.useMemo(() => parseAndNormalize(rawText), [rawText]);

  React.useEffect(() => {
    if (!config.pages.find((p) => p.id === activePageId)) {
      setActivePageId(config.pages[0]?.id ?? null);
    }
  }, [config, activePageId]);

  const dsKey = React.useMemo(() => JSON.stringify(config.dataSources), [config.dataSources]);
  const lastDsKey = React.useRef<string | null>(null);
  React.useEffect(() => {
    if (lastDsKey.current === dsKey) return;
    lastDsKey.current = dsKey;
    seedRuntime(config.dataSources, false);
  }, [dsKey, config.dataSources]);

  const activePage = config.pages.find((p) => p.id === activePageId) ?? config.pages[0];

  const navigate = React.useCallback(
    (to: string) => {
      const target = config.pages.find((p) => p.route === to);
      if (target) setActivePageId(target.id);
      else pushToast("warning", `No page with route "${to}".`);
    },
    [config.pages, pushToast]
  );

  const loadSample = async (text: string) => {
    setRawText(text);
    const { config: nextConfig } = parseAndNormalize(text);
    lastDsKey.current = JSON.stringify(nextConfig.dataSources);
    await seedRuntime(nextConfig.dataSources, true);
  };

  const resetData = async () => {
    await seedRuntime(config.dataSources, true);
    pushToast("success", "Sample data reset.");
  };

  return (
    <div className="min-h-screen bg-ink text-paper">
      <header className="border-b border-ink-line px-5 py-4">
        <div className="mx-auto flex max-w-[1400px] flex-wrap items-center justify-between gap-3">
          <div>
            <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-slate-500">json in · app out</p>
            <h1 className="font-sans text-lg font-semibold">Metadata App Runtime</h1>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <div className="flex items-center gap-1 rounded-md border border-ink-line p-1">
              {SAMPLES.map((s) => (
                <button
                  key={s.id}
                  onClick={() => loadSample(s.text)}
                  className="rounded px-2.5 py-1.5 text-xs font-medium text-slate-300 hover:bg-ink-line hover:text-paper"
                >
                  {s.label}
                </button>
              ))}
            </div>
            <button
              onClick={resetData}
              className="rounded-md border border-ink-line px-2.5 py-1.5 text-xs text-slate-300 hover:bg-ink-line"
            >
              Reset data
            </button>
            <button
              onClick={toggleInspect}
              aria-pressed={inspect}
              className={`rounded-md border px-2.5 py-1.5 text-xs font-medium transition-colors ${
                inspect ? "border-signal bg-signal/15 text-signal-soft" : "border-ink-line text-slate-300 hover:bg-ink-line"
              }`}
            >
              Inspector {inspect ? "on" : "off"}
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-[1400px] px-5 py-5">
        <div className="grid gap-4 md:grid-cols-2">
          <section className="flex flex-col gap-2">
            <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-slate-500">Configuration</p>
            <div className="h-[60vh] min-h-[420px]">
              <ConfigEditor value={rawText} onChange={setRawText} />
            </div>
          </section>

          <section className="flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-slate-500">Live preview · {config.appName}</p>
            </div>
            <div className="flex h-[60vh] min-h-[420px] flex-col rounded-lg border border-ink-line bg-ink-soft shadow-panel">
              <nav className="flex flex-wrap gap-1 border-b border-ink-line px-3 py-2">
                {config.pages.map((p) => (
                  <button
                    key={p.id}
                    onClick={() => setActivePageId(p.id)}
                    className={`rounded px-2.5 py-1.5 text-xs font-medium transition-colors ${
                      activePage?.id === p.id ? "bg-signal/15 text-signal-soft" : "text-slate-400 hover:bg-ink-line hover:text-paper"
                    }`}
                  >
                    {p.title}
                    <span className="ml-1.5 font-mono text-[10px] text-slate-500">{p.route}</span>
                  </button>
                ))}
              </nav>
              <div className="flex-1 overflow-y-auto p-4">
                <NavigationContext.Provider value={navigate}>
                  {activePage ? <NodeRenderer node={activePage.root} /> : null}
                </NavigationContext.Provider>
              </div>
            </div>
          </section>
        </div>

        <div className="mt-4 overflow-hidden rounded-lg border border-ink-line">
          <DiagnosticsPanel diagnostics={diagnostics} parseError={parseError} open={diagOpen} onToggle={() => setDiagOpen((v) => !v)} />
        </div>

        <p className="mt-4 text-xs text-slate-500">
          Edit the JSON on the left — try deleting a field, renaming a <code className="font-mono">type</code>, or breaking the syntax. The
          preview keeps rendering whatever it safely can, and every recovery shows up in Diagnostics below.
        </p>
      </main>

      <Toaster />
    </div>
  );
}
