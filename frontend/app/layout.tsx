import type { Metadata } from "next";
import { Commissioner } from "next/font/google";
import "../styles/globals.css";
import { Providers } from "./providers";

const commissioner = Commissioner({
  subsets: ["latin"],
  variable: "--font-commissioner",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Calebsons Web3 Escrow Marketplace",
  description: "Decentralized escrow marketplace for secure Web3 transactions",
};

const themeInitScript = `
  (function () {
    try {
      var t = localStorage.getItem('calebsons-theme');
      var isDark = t ? t === 'dark' : window.matchMedia('(prefers-color-scheme: dark)').matches;
      document.documentElement.classList.toggle('dark', isDark);
    } catch (e) {}
  })();
`;

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={commissioner.variable} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="font-sans antialiased selection:bg-iris-500/30 selection:text-iris-900 dark:selection:text-iris-100">
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
