import { useEffect, useRef, useState } from "react";
type Editor = {
  dispose(): void;
  getValue(): string;
  setValue(s: string): void;
  onDidChangeModelContent(f: () => void): void;
  updateOptions(x: object): void;
  addCommand(n: number, fn: () => void): void;
};
type Monaco = {
  editor: {
    create(el: HTMLElement, opts: object): Editor;
    defineTheme(id: string, data: object): void;
  };
  KeyMod: { CtrlCmd: number; Shift: number };
  KeyCode: { Enter: number };
};
type Loader = {
  config(o: object): void;
  (deps: string[], ok: () => void, fail: () => void): void;
};
let loading: Promise<Monaco> | undefined;
function load() {
  const w = window as unknown as { require: Loader; monaco: Monaco };
  return (loading ??= new Promise<Monaco>((ok, fail) => {
    const tag = document.createElement("script");
    tag.src = "/monaco/min/vs/loader.js";
    tag.onerror = fail;
    tag.onload = () => {
      w.require.config({ paths: { vs: "/monaco/min/vs" } });
      w.require(["vs/editor/editor.main"], () => ok(w.monaco), fail);
    };
    document.head.append(tag);
  }));
}
type Props = {
  value: string;
  font: number;
  locked: boolean;
  edit: (s: string) => void;
  run: () => void;
  submit: () => void;
};
export default function ScriptPad(p: Props) {
  const host = useRef<HTMLDivElement>(null),
    ed = useRef<Editor | null>(null),
    live = useRef(p);
  live.current = p;
  const [failed, setFailed] = useState(false);
  useEffect(() => {
    let dead = false;
    load()
      .then((m) => {
        if (dead || !host.current) return;
        m.editor.defineTheme("snai", {
          base: "vs-dark",
          inherit: true,
          rules: [
            { token: "comment", foreground: "90A3BD" },
            { token: "keyword", foreground: "60D9CC" },
            { token: "string", foreground: "F9BC94" },
          ],
          colors: {
            "editor.background": "#0e131c",
            "editor.lineHighlightBackground": "#161f2d",
            "editorLineNumber.foreground": "#8493a9",
            "editorCursor.foreground": "#85afff",
          },
        });
        const a = live.current;
        const e = (ed.current = m.editor.create(host.current, {
          value: a.value,
          language: "shell",
          theme: "snai",
          readOnly: a.locked,
          ariaLabel: "Script editor",
          fontSize: a.font,
          lineHeight: Math.round(a.font * 1.65),
          padding: { top: 14 },
          minimap: { enabled: false },
          lineNumbersMinChars: 3,
          automaticLayout: true,
          scrollBeyondLastLine: false,
          wordWrap: "on",
          tabSize: 2,
          quickSuggestions: false,
          contextmenu: true,
          folding: false,
          overviewRulerLanes: 0,
        }));
        e.onDidChangeModelContent(() => {
          if (e.getValue() !== live.current.value)
            live.current.edit(e.getValue());
        });
        e.addCommand(m.KeyMod.CtrlCmd | m.KeyCode.Enter, () =>
          live.current.run(),
        );
        e.addCommand(m.KeyMod.CtrlCmd | m.KeyMod.Shift | m.KeyCode.Enter, () =>
          live.current.submit(),
        );
      })
      .catch(() => {
        if (!dead) setFailed(true);
      });
    return () => {
      dead = true;
      ed.current?.dispose();
      ed.current = null;
    };
  }, []);
  useEffect(() => {
    if (ed.current && p.value !== ed.current.getValue())
      ed.current.setValue(p.value);
  }, [p.value]);
  useEffect(() => {
    ed.current?.updateOptions({
      readOnly: p.locked,
      fontSize: p.font,
      lineHeight: Math.round(p.font * 1.65),
    });
  }, [p.locked, p.font]);
  return failed ? (
    <textarea
      className="fallback"
      aria-label="Script editor"
      value={p.value}
      disabled={p.locked}
      onChange={(e) => p.edit(e.target.value)}
    />
  ) : (
    <div ref={host} className="pad" />
  );
}
