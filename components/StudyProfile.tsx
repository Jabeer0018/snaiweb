"use client";
import { useState } from "react";
const optionalFields = ["snai-desk", "snai-doubts", "snai-last-lab"];
const fields = [
  ...optionalFields,
  "snai_evidence_v1",
  "snai_progress_v1",
  "snai_recall_v1",
  "snai_theory_quizzes_v2",
  "snai_discovery_1",
  "snai_levels_1",
  "snai_exam_success",
  "snai_playground_30_solved_v2",
  "snai_bookmarks_v1",
  "snai_mock_exams_v3",
];
function encode(b: ArrayBuffer) {
  return Array.from(new Uint8Array(b), (n) =>
    n.toString(16).padStart(2, "0"),
  ).join("");
}
function decode(s: string) {
  if (!/^(?:[a-f0-9]{2})+$/.test(s)) throw Error();
  return Uint8Array.from(s.match(/../g)!, (x) => parseInt(x, 16));
}
export function Profile() {
  const [name, N] = useState(""),
    [pass, P] = useState(""),
    [status, S] = useState(""),
    [busy, B] = useState(false);
  async function act(action: string, file?: File) {
    if (!name.trim() || pass.length < 12) {
      S("Enter a profile name and a passphrase of at least 12 characters.");
      return;
    }
    if (
      action === "save" &&
      !confirm("Replace the saved snapshot for this profile and passphrase?")
    )
      return;
    B(true);
    try {
      const text = new TextEncoder();
      const secret = await crypto.subtle.importKey(
        "raw",
        text.encode(pass),
        "PBKDF2",
        false,
        ["deriveBits"],
      );
      const material = await crypto.subtle.deriveBits(
        {
          name: "PBKDF2",
          hash: "SHA-256",
          iterations: 600000,
          salt: text.encode("snai-study-v1/" + name.trim()),
        },
        secret,
        512,
      );
      const id = encode(material.slice(0, 32));
      const key = await crypto.subtle.importKey(
        "raw",
        material.slice(32),
        "AES-GCM",
        false,
        ["encrypt", "decrypt"],
      );
      const url = "/api/profile/" + id;
      if (action === "save" || action === "download") {
        const data = Object.fromEntries(
          fields.map((k) => [k, localStorage.getItem(k)]),
        );
        const iv = crypto.getRandomValues(new Uint8Array(12));
        const body =
          encode(iv.buffer) +
          encode(
            await crypto.subtle.encrypt(
              { name: "AES-GCM", iv },
              key,
              text.encode(JSON.stringify(data)),
            ),
          );
        if (action === "save") {
          const r = await fetch(url, {
            method: "POST",
            headers: { "Content-Type": "application/octet-stream" },
            body,
          });
          if (!r.ok) throw Error();
          S("Saved on the local preview server. Save again after studying.");
        } else {
          const a = document.createElement("a");
          a.href = URL.createObjectURL(new Blob([body]));
          a.download = "SNAI-progress.snaiprofile";
          a.click();
          setTimeout(() => URL.revokeObjectURL(a.href), 3000);
          S(
            "Downloaded a portable snapshot. Keep your profile name and passphrase.",
          );
        }
      } else {
        if (file && file.size > 12000000) throw Error();
        const response = file ? null : await fetch(url, { cache: "no-store" });
        if (response?.status === 404) {
          S(
            "No saved profile found for this name and passphrase on this computer.",
          );
          return;
        }
        if (response && !response.ok) throw Error();
        const raw = file ? await file.text() : await response!.text();
        const data = JSON.parse(
          new TextDecoder().decode(
            await crypto.subtle.decrypt(
              { name: "AES-GCM", iv: decode(raw.slice(0, 24)) },
              key,
              decode(raw.slice(24)),
            ),
          ),
        );
        if (
          !fields.every(
            (k) =>
              (optionalFields.includes(k) && data[k] === undefined) ||
              data[k] === null ||
              typeof data[k] === "string",
          )
        )
          throw Error();
        if (
          !confirm(
            "Restore this snapshot? It replaces study history, dashboard preferences, doubt notes, bookmarks, quiz scores and mock attempts in this browser. Save current work first.",
          )
        )
          return;
        const old = fields.map((k) => localStorage.getItem(k));
        function replace(items: (string | null)[]) {
          fields.forEach((k) => localStorage.removeItem(k));
          items.forEach((v, i) => {
            if (v !== null) localStorage.setItem(fields[i], v);
          });
        }
        try {
          replace(
            fields.map((k, i) => (data[k] === undefined ? old[i] : data[k])),
          );
        } catch {
          replace(old);
          throw Error();
        }
        location.reload();
      }
    } catch {
      S(
        "Could not complete the transfer. Check your profile, passphrase and file. Server snapshots require node preview.mjs and available disk space.",
      );
    } finally {
      B(false);
    }
  }
  return (
    <details className="study-card">
      <summary className="cursor-pointer font-semibold">
        Optional encrypted study backup
      </summary>
      <p>
        Snapshots include your doubt notes and dashboard preferences. Your
        progress stays in this browser. Save an encrypted snapshot on the
        computer running the preview, or download one to transfer progress
        between devices. Restore with the same name and passphrase. There is no
        password recovery or automatic sync. Draft scripts and active custom
        exams stay here.
      </p>
      <div className="study-form">
        <label>
          Backup name
          <input
            value={name}
            onChange={(e) => N(e.target.value)}
            maxLength={80}
          />
        </label>
        <label>
          Backup passphrase
          <input
            type="password"
            value={pass}
            autoComplete="off"
            onChange={(e) => P(e.target.value)}
            maxLength={200}
          />
        </label>
      </div>
      <div className="study-switch">
        <button disabled={busy} onClick={() => act("save")}>
          Save on computer
        </button>
        <button disabled={busy} onClick={() => act("restore")}>
          Restore saved backup
        </button>
        <button disabled={busy} onClick={() => act("download")}>
          Download snapshot
        </button>
      </div>
      <label>
        Import snapshot
        <input
          type="file"
          disabled={busy}
          accept=".snaiprofile"
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (f) act("import", f);
            e.target.value = "";
          }}
        />
      </label>
      <p role="status">{busy ? "Working…" : status}</p>
    </details>
  );
}
