import type { Metadata } from "next";
import { Geist_Mono } from "next/font/google";
import { InlineScript } from "@/components/inline-script";
import { RESTORE_SCRIPT } from "@/lib/preferences";
import "./globals.css";

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const TITLE = "Oh My Tree";
const DESCRIPTION = "Merry Christmas";

// The picture of the link card is opengraph-image.png, next to this file.
export const metadata: Metadata = {
  title: TITLE,
  description: DESCRIPTION,
  openGraph: {
    type: "website",
    siteName: TITLE,
    title: TITLE,
    description: DESCRIPTION,
    locale: "ko_KR",
  },
  twitter: { card: "summary_large_image" },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="ko"
      data-theme="dark"
      data-snow="on"
      data-view="classic"
      suppressHydrationWarning
      className={`${geistMono.variable} h-full antialiased`}
    >
      <head>
        <InlineScript html={RESTORE_SCRIPT} />
      </head>
      <body className="min-h-full flex flex-col">{children}</body>
    </html>
  );
}
