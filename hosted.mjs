// One public instance behind Render’s HTTPS proxy.
const origin = process.env.SNAI_ORIGIN || process.env.RENDER_EXTERNAL_URL;
if (!origin || !origin.startsWith("https://") || new URL(origin).origin !== origin)
  throw Error("Set an HTTPS origin without a trailing slash.");
process.env.SNAI_ORIGIN = origin;
process.env.SNAI_HOSTED = "1";
process.env.NO_OPEN = "1";
await import("./preview.mjs");
