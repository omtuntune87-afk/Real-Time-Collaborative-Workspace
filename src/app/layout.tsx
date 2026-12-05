import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Collaborative Workspace",
  description: "Real-time notes and whiteboard with live multiplayer cursors.",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="bg-white text-gray-900 antialiased dark:bg-neutral-900 dark:text-neutral-100">
        {children}
      </body>
    </html>
  );
}
