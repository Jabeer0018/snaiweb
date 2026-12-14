"use client";
import dynamic from "next/dynamic";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
const labs = [
  [
    "studio",
    "Model studio",
    "Model Studio is a guided introduction to how AI learns, makes predictions and improves with feedback.",
    dynamic(() => import("./ModelStudio")),
  ],
  [
    "permissions",
    "Permissions",
    "Predict who can edit a file before you change its mode.",
    dynamic(() =>
      import("./PermissionsVisualizer").then((m) => m.PermissionsVisualizer),
    ),
  ],
  [
    "numbers",
    "Number bases",
    "Convert a number to binary and check each place value.",
    dynamic(() =>
      import("./NumberSystemConverter").then((m) => m.NumberSystemConverter),
    ),
  ],
  [
    "git",
    "Git branches",
    "Predict where the next commit will land when you switch branches.",
    dynamic(() =>
      import("./GitWorkflowVisualizer").then((m) => m.GitWorkflowVisualizer),
    ),
  ],
  [
    "files",
    "Files and paths",
    "Follow a path from the root and then try it from a different folder.",
    dynamic(() =>
      import("./FilesystemExplorer").then((m) => m.FilesystemExplorer),
    ),
  ],
  [
    "cpu",
    "CPU scheduling",
    "Compare the waiting times when jobs share a processor.",
    dynamic(() =>
      import("./CpuSchedulingVisualizer").then(
        (m) => m.CpuSchedulingVisualizer,
      ),
    ),
  ],
  [
    "memory",
    "Storage",
    "Estimate the size of an image before calculating it.",
    dynamic(() =>
      import("./MemoryStorageCalculator").then(
        (m) => m.MemoryStorageCalculator,
      ),
    ),
  ],
  [
    "network",
    "Networks",
    "Trace the route a packet takes between devices.",
    dynamic(() =>
      import("./NetworkPacketVisualizer").then(
        (m) => m.NetworkPacketVisualizer,
      ),
    ),
  ],
  [
    "ai",
    "AI models",
    "Follow the transformation from input text to model output.",
    dynamic(() => import("./AiLlmVisualizer").then((m) => m.AiLlmVisualizer)),
  ],
  [
    "pipes",
    "Linux pipes",
    "Trace the output of sort and uniq one step at a time.",
    dynamic(() => import("./Pipeline")),
  ],
] as const;
export function VisualizersHub() {
  const params = useSearchParams();
  const [choice, choose] = useState(params.get("lab") || "permissions");
  const [key, , prompt, Lab] = labs.find((x) => x[0] === choice) ?? labs[0];
  return (
    <div className="space-y-5">
      <div className="lab-index grid grid-cols-2 gap-2 sm:grid-cols-3">
        {labs.map(([id, label], i) => (
          <button
            type="button"
            key={id}
            aria-pressed={key === id}
            className="rounded-xl border border-border px-3 py-3 text-left text-sm hover:border-foreground aria-pressed:bg-foreground aria-pressed:text-background"
            onClick={() => {
              choose(id);
              const url = new URL(location.href);
              url.searchParams.set("tab", "visualizers");
              url.searchParams.set("lab", id);
              window.history.replaceState(null, "", url);
            }}
          >
            <span className="mr-2 font-mono text-xs opacity-70">
              {String(i + 1).padStart(2, "0")}
            </span>
            {label}
          </button>
        ))}
      </div>
      {key !== "studio" && (
        <p
          className="border-l-2 border-foreground pl-4 text-sm"
          aria-live="polite"
        >
          {prompt}
        </p>
      )}
      <Lab />
    </div>
  );
}
