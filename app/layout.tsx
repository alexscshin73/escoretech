import type { Metadata } from "next";
import { Geist } from "next/font/google";
import "./globals.css";
import { LanguageProvider } from "./i18n/LanguageContext";
import Header from "./components/Header";
import Footer from "./components/Footer";
import LinkTooltip from "./components/LinkTooltip";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "S.CoreTech — Automatización para tu negocio en México",
  description:
    "Empresa de tecnología con base en Monterrey, México. Soluciones de automatización y autoservicio para simplificar la operación y acompañar el crecimiento de tu negocio.",
  keywords: "KIWI, automatización, México, Monterrey, América Latina",
  openGraph: {
    title: "S.CoreTech — Automatización para tu negocio en México",
    description:
      "Desde México, soluciones de automatización y autoservicio para empresas y comercios.",
    url: "https://escoretech.com.mx",
    siteName: "S.CoreTech",
    locale: "es_MX",
    type: "website",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="es" className={`${geistSans.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col">
        <LanguageProvider>
          <Header />
          <main className="flex-1 pt-[76px]">{children}</main>
          <Footer />
          <LinkTooltip />
        </LanguageProvider>
      </body>
    </html>
  );
}
