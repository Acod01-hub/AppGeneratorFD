import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Metadata App Runtime",
  description: "A metadata-driven application runtime: JSON in, working app out.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className="dark">
      <body className="font-sans antialiased">{children}</body>
    </html>
  );
}
