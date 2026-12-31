import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import type { ReactNode } from "react";
import "@/styles/global.css";

const vazirmatn = localFont({
  src: [
    { path: "../fonts/Vazirmatn-Regular.ttf", weight: "400" },
    { path: "../fonts/Vazirmatn-Bold.ttf", weight: "700" },
  ],
  fallback: ["Tahoma", "sans-serif"],
  display: "swap",
});

export const metadata: Metadata = {
  title: { default: "بازارچه سنتی", template: "%s | بازارچه سنتی" },
  description: "ساخته‌های دستی و خوراک خانگی، مستقیم از دست سازنده.",
};

/* `themeColor` cannot read a CSS variable, so it repeats `--main` from tokens.css. */
export const viewport: Viewport = { themeColor: "#0f6f7b", viewportFit: "cover" };

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html
      lang="fa"
      dir="rtl"
      className={vazirmatn.className}
      data-photo-frame={process.env.PHOTO_FRAME ?? "tazhib"}
    >
      <body>{children}</body>
    </html>
  );
}
