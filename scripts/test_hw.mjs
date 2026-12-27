// The hardware monitor's fallbacks for hosts that report less (src/lib/hw.ts): an ARM Linux CPU without a model name, and a model server whose own process
// the app cannot see.
import assert from "node:assert/strict";
import { test } from "node:test";
import { chipName, hostMemUsedBytes, statsGpu } from "../src/lib/hw.ts";

test("the CPU's own name wins; an unknown one falls back to the machine's product name", () => {
  assert.equal(chipName("Apple M4", "Some Desktop"), "Apple M4");
  assert.equal(chipName("unknown", "Example_GPU_Server\n"), "Example GPU Server");
  assert.equal(chipName("", null), null);
  assert.equal(chipName("unknown", ""), null);
});

test("memory in use on the machine comes from its total and free share", () => {
  assert.equal(hostMemUsedBytes({ ramBytes: 100, memFreePct: 32 }), 68);
  assert.equal(hostMemUsedBytes({ ramBytes: 100, memFreePct: null }), null);
});

test("a stats service's GPU part: only the fields the page shows, each as the type it needs", () => {
  const gpu = { name: " Example GPU ", utilPct: 12, tempC: 52, powerW: 11.7, memClockMHz: 1, apps: [{ pid: 1, name: "private" }] };
  assert.deepEqual(statsGpu({ host: "private", gpu }), { name: "Example GPU", cores: null, utilPct: 12, memUsedBytes: null, memTotalBytes: null, tempC: 52, powerW: 11.7 });
  assert.equal(statsGpu({ gpu: { name: 5, utilPct: "12" } }).utilPct, null);
  for (const answer of [null, "text", {}, { gpu: null }, { gpu: "x" }]) assert.equal(statsGpu(answer), null);
});
