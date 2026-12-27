// What GET /api/hw returns; null means the host could not report it.
export type Hw = {
  platform: string;
  chip: string | null;
  cores: number;
  ramBytes: number;
  load1: number | null;
  memFreePct: number | null;
  swapUsedBytes: number | null;
  gpu: { name: string | null; cores: number | null; utilPct: number | null; memUsedBytes: number | null; memTotalBytes: number | null; tempC: number | null; powerW: number | null };
  server: { local: boolean; pid: number | null; memBytes: number | null };
};

/** The CPU's name: the processor's own when it reports one, else the machine's product name. ARM Linux reports
 * "unknown" (no model name in /proc/cpuinfo); the DMI product name (e.g. "Vendor_Server_Name") names the machine. */
export function chipName(model: string | null | undefined, product: string | null | undefined): string | null {
  const m = model?.trim();
  if (m && m.toLowerCase() !== "unknown") return m;
  const p = product?.trim().replace(/_/g, " ");
  return p || null;
}

/** The GPU part of a stats service's answer (HW_STATS_URL): {"gpu": {"name", "utilPct", "memUsedBytes", "memTotalBytes",
 * "tempC", "powerW"}}. Only these fields are taken, each only as the type the page shows; null when there is no GPU part. */
export function statsGpu(answer: unknown): Hw["gpu"] | null {
  const g = (answer as { gpu?: unknown } | null)?.gpu as Record<string, unknown> | null | undefined;
  if (!g || typeof g !== "object") return null;
  const n = (key: string) => (typeof g[key] === "number" && Number.isFinite(g[key]) ? g[key] : null);
  return {
    name: typeof g.name === "string" && g.name.trim() ? g.name.trim().slice(0, 80) : null, cores: null, utilPct: n("utilPct"),
    memUsedBytes: n("memUsedBytes"), memTotalBytes: n("memTotalBytes"), tempC: n("tempC"), powerW: n("powerW"),
  };
}

/** Memory in use on the machine that runs this app, from its total and free share. */
export function hostMemUsedBytes(hw: Pick<Hw, "ramBytes" | "memFreePct">): number | null {
  return hw.memFreePct == null ? null : Math.round(hw.ramBytes * (1 - hw.memFreePct / 100));
}
