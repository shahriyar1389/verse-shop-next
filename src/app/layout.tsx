import type { Metadata } from "next";
import { Inter, Vazirmatn } from "next/font/google";
import "./globals.css";

const fa = Vazirmatn({ variable: "--font-fa", subsets: ["arabic"] });
const en = Inter({ variable: "--font-en", subsets: ["latin"] });

export const metadata: Metadata = {
  title: "VERSE SHOP | فروشگاه تکنولوژی",
  description: "گوشی، هدفون، ساعت هوشمند و تجهیزات گیمینگ (فروشگاه نمایشی)",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fa" dir="rtl" className={`${fa.variable} ${en.variable}`}>
      <body className="font-sans antialiased">{children}</body>
    </html>
  );
}
