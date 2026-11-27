import type { Metadata } from "next";
import "./globals.css";
import { AppProvider } from "@/context/AppContext";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

export const metadata: Metadata = {
  title: "Halal Amanat | হালাল আমানত — দ্বীনদার পাত্র-পাত্রীর বিশ্বস্ত ম্যাট্রিমনি",
  description:
    "Halal Amanat (NikahPath) — ইসলামিক বিয়ে ও বায়োডাটা তৈরির বিশ্বস্ত প্ল্যাটফর্ম। পাত্র এবং পাত্রী উভয়ের জন্য বাংলা ও ইংরেজিতে বায়োডাটা তৈরি ও অনুসন্ধান করুন।",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="bn">
      <body className="min-h-screen flex flex-col bg-ivory text-ink antialiased">
        <AppProvider>
          <Navbar />
          <main className="flex-1">{children}</main>
          <Footer />
        </AppProvider>
      </body>
    </html>
  );
}
