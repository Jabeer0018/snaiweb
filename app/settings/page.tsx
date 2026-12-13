"use client";
import { Profile } from "@/components/StudyProfile";
import { useEffect, useState } from "react";
import { get, put } from "@/lib/learning";
export default function Settings() {
  const [prefs, set] = useState({ name: "", date: "" });
  const [msg, status] = useState("");
  useEffect(() => set(get("snai-desk", { name: "", date: "" })), []);
  return (
    <div className="desk stack">
      <h1>Settings</h1>
      <form
        className="paper stack"
        onSubmit={(e) => {
          e.preventDefault();
          status(
            put("snai-desk", prefs)
              ? "Saved on this browser."
              : "Unable to save.",
          );
        }}
      >
        <h2>Personalise your dashboard</h2>
        <label>
          Display name
          <input
            maxLength={35}
            value={prefs.name}
            onChange={(e) => set({ ...prefs, name: e.target.value })}
          />
        </label>
        <label>
          Exam date
          <input
            type="date"
            value={prefs.date}
            onChange={(e) => set({ ...prefs, date: e.target.value })}
          />
        </label>
        <div>
          <button className="go">Save changes</button>{" "}
          <span role="status">{msg}</span>
        </div>
        <p>
          Use the sun, moon or monitor at the top to select light, dark or
          system appearance.
        </p>
      </form>
      <Profile />
    </div>
  );
}
