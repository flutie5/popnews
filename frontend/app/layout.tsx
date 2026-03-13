import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Pop News",
  description: "Your daily morning news, delivered via iMessage",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="antialiased min-h-screen bg-yellow-50 text-amber-950">
        {children}
      </body>
    </html>
  );
}
