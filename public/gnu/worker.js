// Run a single GNU utility inside a disposable worker with its own MEMFS.
self.onmessage = ({ data: { args, files, stdin } }) => {
  const bytes = new TextEncoder().encode(stdin),
    out = [],
    err = [];
  let pos = 0;
  self.Module = {
    thisProgram: args.shift(),
    stdin: () => (pos < bytes.length ? bytes[pos++] : null),
    stdout: (b) => {
      if (out.length < 65536) out.push(b);
    },
    stderr: (b) => {
      if (err.length < 4096) err.push(b);
    },
    onRuntimeInitialized() {
      FS.mkdir("/lab");
      FS.chdir("/lab");
      for (const [path, text] of Object.entries(files))
        FS.writeFile(path, text);
      Module.callMain(args);
    },
    onExit(exit) {
      const d = new TextDecoder();
      self.postMessage({
        exit,
        stdout: d.decode(new Uint8Array(out)),
        stderr: d.decode(new Uint8Array(err)),
      });
    },
  };
  importScripts("program.js");
};
