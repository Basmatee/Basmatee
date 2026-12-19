import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";
import { CartProvider } from "@/components/CartProvider";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { getCurrentUser, isAdmin } from "@/lib/auth";

export const metadata: Metadata = {
  title: "بصمتي | طباعة الهوديات والكؤوس حسب الطلب — مطبعة الفرح",
  description:
    "صمّم هوديك وتي شيرتك وكأسك بنفسك وشاهد النتيجة بمجسّم ثلاثي الأبعاد. توصيل لكل فلسطين والدفع عند الاستلام.",
};

export default async function RootLayout({ children }: { children: ReactNode }) {
  const user = await getCurrentUser();
  return (
    <html lang="ar" dir="rtl">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="" />
        {/* eslint-disable-next-line @next/next/no-page-custom-font */}
        <link
          rel="stylesheet"
          href="https://fonts.googleapis.com/css2?family=Amiri:wght@400;700&family=Bebas+Neue&family=Cairo:wght@400;600;700;800&family=Changa:wght@400;700&family=Lalezar&family=Pacifico&family=Reem+Kufi:wght@400;700&family=Tajawal:wght@400;700&display=swap"
        />
      </head>
      <body className="min-h-screen bg-slate-50 text-slate-900 antialiased" style={{ fontFamily: "Cairo, Tajawal, system-ui, sans-serif" }}>
        <CartProvider>
          <Header user={user ? { name: user.name, isAdmin: isAdmin(user) } : null} />
          <main>{children}</main>
          <Footer />
        </CartProvider>
      </body>
    </html>
  );
}
