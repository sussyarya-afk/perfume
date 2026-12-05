import type { Metadata } from "next";
import BagDrawer from "@/components/layout/BagDrawer";
import Footer from "@/components/layout/Footer";
import Navbar from "@/components/layout/Navbar";
import { StoreProvider } from "@/context/StoreContext";
import "./globals.css";

export const metadata: Metadata = {
  title: "NEXTORA PARFUMS — Luxury Fragrances, Extraits & Artisanal Attars",
  description:
    "Flagship digital boutique for Nextora Parfums. Explore 50ml luxury fragrances, 10ml travel discovery vials, concentrated 3ml/6ml/12ml attars, and bespoke gifting from Thondi & Ramanathapuram.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Cormorant+Garamond:ital,wght@0,400;0,500;0,600;0,700;1,400;1,600&family=JetBrains+Mono:wght@400;500;600&family=Plus+Jakarta+Sans:wght@400;500;600;700&display=swap"
        />
      </head>
      <body className="min-h-screen bg-[#F6F2E9] text-[#111917] antialiased">
        <StoreProvider>
          <Navbar />
          <BagDrawer />
          <main>{children}</main>
          <Footer />
        </StoreProvider>
      </body>
    </html>
  );
}

