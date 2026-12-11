import type { Metadata } from "next";
import { IBM_Plex_Mono, Noto_Sans_Bengali, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";

const plusJakarta = Plus_Jakarta_Sans({
  variable: "--font-sans",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const ibmMono = IBM_Plex_Mono({
  variable: "--font-mono",
  subsets: ["latin"],
  weight: ["400", "500"],
});

const notoBengali = Noto_Sans_Bengali({
  variable: "--font-bangla",
  subsets: ["bengali"],
  weight: ["400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: "Robo Razeen — মাধ্যমিক সাধারণ গণিত",
  description: "নবম ও দশম শ্রেণির সাধারণ গণিতের সহজ, স্পষ্ট ও আনন্দদায়ক অধ্যয়ন।",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="bn"
      className={`${plusJakarta.variable} ${ibmMono.variable} ${notoBengali.variable}`}
    >
      <body className="bg-[#FBFBFA] text-[#17152F] antialiased">{children}</body>
    </html>
  );
}
