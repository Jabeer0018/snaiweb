import type { Config } from "tailwindcss";

const config: Config = {
  darkMode: "class",
  content: [
    "./app/**/*.{js,ts,jsx,tsx,mdx}",
    "./components/**/*.{js,ts,jsx,tsx,mdx}",
    "./lib/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      fontFamily: {
        display: ["var(--font-sans)", "system-ui", "-apple-system", "sans-serif"],
        sans: ["var(--font-sans)", "system-ui", "-apple-system", "sans-serif"],
        mono: ["var(--font-mono)", "ui-monospace", "SFMono-Regular", "monospace"],
      },
      boxShadow: {
        card: "none",
        "card-hover": "0 4px 20px -4px rgba(0, 0, 0, 0.06)",
      },
      colors: {
        background: "var(--bg-primary)",
        surface: "var(--bg-surface)",
        elevated: "var(--bg-elevated)",
        border: "var(--border-subtle)",
        "border-strong": "var(--border-strong)",
        foreground: "var(--text-primary)",
        muted: "var(--text-secondary)",
        subtle: "var(--text-tertiary)",
        "emerald-accent": "var(--emerald-accent)",
        "emerald-muted": "var(--emerald-muted)",
        "status-success": "var(--status-success)",
        "status-error": "var(--status-error)",
        "status-warning": "var(--status-warning)",
        accent: {
          DEFAULT: "var(--accent)",
          hover: "var(--accent-hover)",
          muted: "var(--accent-muted)",
          fg: "var(--accent-fg)",
        },
        "code-bg": "var(--code-bg)",
        "code-fg": "var(--code-fg)",
        "code-header": "var(--code-header-bg)",
        "code-border": "var(--code-border)",
        "inline-code-bg": "var(--inline-code-bg)",
        "inline-code-fg": "var(--inline-code-fg)",
        "terminal-bg": "var(--terminal-bg)",
        "terminal-fg": "var(--terminal-fg)",
      },
    },
  },
  plugins: [require("@tailwindcss/typography")],
};

export default config;
