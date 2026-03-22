import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "actuallydo \u2014 A Physical Kanban Board",
  description: "A Kanban board that feels like a living surface. No account. No cloud. Your board, your file.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="h-full antialiased dark">
      <body className="h-full bg-[#0a0a0b] text-[#e8e6e0]">{children}</body>
    </html>
  );
}
