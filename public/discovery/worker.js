import { workspace, grade, attempt } from "./engine.js";
let lab;
self.onmessage = async ({ data }) => {
  try {
    const { kind, q, code } = data;
    if (kind === "preview") { self.postMessage(await attempt(q, data.sample, code, undefined, data.stdin)); return; }
    if (kind === "reset") lab = undefined;
    if (kind === "grade") {
      self.postMessage(await grade(q, code));
      return;
    }
    if (!lab) lab = workspace(q.cases[0]);
    self.postMessage(await lab.run(code));
  } catch (err) {
    self.postMessage({ failure: String(err.message || err) });
  }
};
