import { verify } from "./verify.mjs";
import { machine } from "./runtime.mjs";
import { prepare, parse } from "./jobs.mjs";
let boot;
self.onmessage = async ({ data }) => {
  try {
    const payload = data.verify ? null : prepare(data);
    if (!boot) self.postMessage({ status: "Loading Linux · first run" });
    boot ??= machine(
      async (n) => {
        const r = await fetch(new URL(n, import.meta.url));
        if (!r.ok) throw Error("Missing Linux image.");
        return r.arrayBuffer();
      },
      (status) => self.postMessage({ status }),
    );
    const run = await boot;
    if (data.verify) {
      const report = await verify(run, data.q, data.code, (status) =>
        self.postMessage({ status }),
      );
      self.postMessage({ report });
      return;
    }
    self.postMessage({ status: "Running in Linux…" });
    self.postMessage({ result: parse(await run(payload)) });
  } catch (e) {
    self.postMessage({ failure: e.message });
  }
};
