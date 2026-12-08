import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "RRecovery Truck Control Room",
  robots: { index: false, follow: false },
  icons: { icon: "/logo.png", apple: "/apple-touch-icon.png" },
  appleWebApp: { capable: true, title: "Control Room", statusBarStyle: "black-translucent" },
};
export const viewport: Viewport = { themeColor: "#0a0a0a", width: "device-width", initialScale: 1, viewportFit: "cover" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en-IE">
      <body>{children}</body>
    </html>
  );
}
