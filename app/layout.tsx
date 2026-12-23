import type { Metadata, Viewport } from "next";
import { SkyClock } from "@/components/SkyClock";
import { APP_NAME } from "@/lib/app";
import { skyScript } from "@/lib/sky";
import "./globals.css";

export const metadata: Metadata = {
  title: APP_NAME,
  description: "Remember the cafes you loved, and why.",
};

export const viewport: Viewport = { viewportFit: "cover" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" data-sky="morning" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: skyScript }} />
      </head>
      <body>
        <SkyClock />
        <div className="phone">{children}</div>
      </body>
    </html>
  );
}
