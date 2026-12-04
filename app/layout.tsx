import type { Metadata, Viewport } from "next";
import { TabBar } from "@/components/TabBar";
import { DiscoverProvider } from "@/lib/discover-context";
import "./globals.css";

export const metadata: Metadata = {
  title: "Coy — Discover",
  description: "Swipe-based discovery experience for Coy",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="font-sans antialiased">
        <DiscoverProvider>
          <div className="mx-auto flex h-[100dvh] w-full max-w-[448px] flex-col overflow-hidden bg-white shadow-sm">
            <div className="relative flex-1 overflow-hidden">{children}</div>
            <TabBar />
          </div>
        </DiscoverProvider>
      </body>
    </html>
  );
}