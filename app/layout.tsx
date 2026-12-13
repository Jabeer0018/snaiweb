import "@/styles/study.css";
import type { Metadata } from "next";
import localFont from "next/font/local";
import "@/styles/globals.css";
import "@/styles/interior.css";
import { getAllModules, getSearchIndex } from "@/lib/content";
import { AppShell } from "@/components/AppShell";

import "@/styles/workspace.css";
const inter = localFont({
  src: "./fonts/inter.woff2",
  weight: "100 900",
  variable: "--font-sans",
  display: "swap",
});
const jetbrainsMono = localFont({
  src: "./fonts/mono.woff2",
  weight: "100 800",
  variable: "--font-mono",
  display: "swap",
});
export const metadata: Metadata = {
  title: {
    default: "SNAI. — Systems & AI Essentials",
    template: "%s | SNAI.",
  },
  description:
    "A complete learning experience for computer systems, operating systems, command-line tools, networking and artificial intelligence.",
};

const themeInitScript = `
(function() {
  try {
    var theme = localStorage.getItem('snai-theme') || 'system';
    var isDark = theme === 'dark' || (theme === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches);
    if (isDark) {
      document.documentElement.classList.add('dark');
      document.documentElement.dataset.theme = 'dark';
    } else {
      document.documentElement.classList.remove('dark');
      document.documentElement.dataset.theme = 'light';
    }
  } catch (e) {}
})();
`;

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const modules = getAllModules();
  const searchDocuments = getSearchIndex();

  return (
    <html
      lang="en"
      className={`${inter.variable} ${jetbrainsMono.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="font-sans antialiased">
        <AppShell modules={modules} searchDocuments={searchDocuments}>
          {children}
        </AppShell>
      </body>
    </html>
  );
}
