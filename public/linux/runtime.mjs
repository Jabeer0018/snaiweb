import { V86 } from "./libv86.mjs";
export async function machine(resource, notify = () => {}) {
  const file = async (n) => ({ buffer: await resource(n) });
  const [bios, vga_bios, bzimage, initrd, wasm] = await Promise.all(
    ["seabios.bin", "vgabios.bin", "kernel", "ram", "v86.wasm"].map(file),
  );
  const vm = new V86({
    wasm_fn: async (imports) =>
      (await WebAssembly.instantiate(wasm.buffer, imports)).instance.exports,
    bios,
    vga_bios,
    bzimage,
    initrd,
    cmdline:
      "console=ttyS0,115200 rdinit=/init tsc=reliable random.trust_cpu=on nokaslr noapic acpi=off pci=off quiet",
    memory_size: 128 << 20,
    autostart: false,
    disable_keyboard: true,
    disable_mouse: true,
    disable_speaker: true,
  });
  let line = "",
    onLine,
    ready = false;
  vm.add_listener("serial0-output-byte", (c) => {
    if (c === 10) {
      onLine(line.trim());
      line = "";
    } else if (line.length < 96000) line += String.fromCharCode(c);
  });
  await new Promise((resolve) => vm.add_listener("emulator-ready", resolve));
  notify("Booting Alpine Linux…");
  await new Promise((resolve) => {
    onLine = (l) => {
      if (l === "SNAI_READY") resolve();
    };
    vm.run();
  });
  await vm.stop();
  const clean = await vm.save_state();
  return async (payload) => {
    if (ready) await vm.restore_state(clean);
    ready = true;
    line = "";
    const bytes = new TextEncoder().encode(payload);
    let msg = "";
    for (const c of bytes) msg += String.fromCharCode(c);
    const chunks = btoa(msg).match(/.{1,512}/g) || [];
    chunks.push(".");
    let lines = [];
    await new Promise((resolve) => {
      const send = () => vm.serial0_send(chunks.shift() + "\n");
      onLine = (l) => {
        if (l === "ACK" && chunks.length) send();
        else if (l === "FINISHED") resolve();
        else if (lines.length < 128) lines.push(l);
      };
      awaitRun();
      async function awaitRun() {
        await vm.run();
        setTimeout(send, 20);
      }
    });
    await vm.stop();
    return lines;
  };
}
