import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Pohjoinen AI Creative Testing Assistant",
  description: "Generate paid social ad creative testing ideas for Pohjoinen Oy",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
