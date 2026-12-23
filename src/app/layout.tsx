import type { Metadata } from "next";
import { Chakra_Petch, Orbitron } from "next/font/google";
import "./globals.css";

const chakraPetch = Chakra_Petch({
  variable: "--font-app",
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
});

const orbitron = Orbitron({
  variable: "--font-orbitron",
  subsets: ["latin"],
  weight: ["700", "800", "900"],
});

export const metadata: Metadata = {
  title: "NEW YEAR'S HOUSE PARTY: LoL x GTA Gaming Theme | Hosted by Milind & Tien",
  description:
    "You're invited to Milind & Tien's New Year's house party, with a League of Legends x GTA gaming theme, on Jan 9th at 5:00 PM in Lynnwood, WA.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${chakraPetch.variable} ${orbitron.variable} h-full dark antialiased`}
    >
      <body className="min-h-full bg-[#060812] text-slate-100 font-sans selection:bg-pink-500/40 selection:text-white overflow-x-clip">
        {children}
      </body>
    </html>
  );
}

