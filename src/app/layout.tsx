import type { Metadata, Viewport } from "next";
import { Bricolage_Grotesque, Hind, Noto_Sans_Devanagari } from "next/font/google";
import "./globals.css";
import Navbar from "@/components/Navbar";
import BottomNav from "@/components/BottomNav";
import Footer from "@/components/Footer";
import { Toaster } from "react-hot-toast";
import { LanguageProvider } from "@/context/LanguageContext";
import ScrollRevealObserver from "@/components/ScrollRevealObserver";
import PWARegister from "@/components/PWARegister";
import { Analytics } from "@vercel/analytics/next";

const bricolage = Bricolage_Grotesque({
  variable: "--font-bricolage",
  subsets: ["latin"],
  weight: ["500", "600", "700", "800"],
  display: "swap",
});

const hind = Hind({
  variable: "--font-hind",
  subsets: ["latin", "devanagari"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

const notoDevanagari = Noto_Sans_Devanagari({
  variable: "--font-noto-deva",
  subsets: ["devanagari"],
  weight: ["500", "600", "700", "800"],
  display: "swap",
});

const SITE_URL = "https://njpskhabharabhar.vercel.app";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  manifest: "/manifest.json",
  title: {
    default:
      "Nav Jeevan Public School Khabharabhar – NJPS Khabharabhar, Kushinagar",
    template: "%s | Nav Jeevan Public School",
  },
  description:
    "Welcome to Nav Jeevan Public School Khabharabhar, Kaptanganj. Experience premier UP education at NJPS Kushinagar with smart classrooms, advanced computer IT labs, and holistic student guidance.",
  keywords: [
    "Nav Jeevan Public School",
    "Nav Jeevan Public School Khabharabhar",
    "NJPS Khabharabhar",
    "NJPS",
    "Nav Jeevan School Kushinagar",
    "Best UP school Kushinagar",
    "Best school in Kushinagar",
    "English medium school Kaptanganj",
    "School in Khabharabhar",
    "Schools in Kaptanganj",
    "Admissions open Kushinagar",
    "Top school Kaptanganj Kushinagar",
    "Rural schools Uttar Pradesh",
    "UP school Kaptanganj",
    "Primary school Kushinagar",
    "Nav Jeevan Vidyalaya",
    "नव जीवन पब्लिक स्कूल",
    "नव जीवन पब्लिक स्कूल खभरबहार",
  ],
  authors: [{ name: "Nav Jeevan Public School" }],
  creator: "Nav Jeevan Public School",
  publisher: "Nav Jeevan Public School",
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  alternates: {
    canonical: "/",
  },
  verification: {
    google: "googlee07843d3e8ac66fc",
  },
  openGraph: {
    title:
      "Nav Jeevan Public School – NJPS Khabharabhar | Best School in Kushinagar, UP",
    description:
      "Empowering students with modern IT literacy, smart classrooms, and excellent UP-pattern academics in Khabharabhar, Kaptanganj, Kushinagar.",
    url: SITE_URL,
    siteName: "Nav Jeevan Public School",
    type: "website",
    locale: "en_IN",
  },
  twitter: {
    card: "summary_large_image",
    title: "Nav Jeevan Public School – NJPS Khabharabhar",
    description:
      "Best UP-pattern school in Khabharabhar, Kaptanganj, Kushinagar, UP. Smart classrooms, computer labs & holistic education.",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#B34B0E",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      className={`${bricolage.variable} ${hind.variable} ${notoDevanagari.variable} h-full`}
      data-scroll-behavior="smooth"
    >
      <body className="min-h-full flex flex-col bg-background text-foreground font-sans antialiased select-text">
        <LanguageProvider>
          <PWARegister />
          <ScrollRevealObserver />
          <Toaster
            position="top-center"
            reverseOrder={false}
            toastOptions={{
              style: {
                fontFamily: "var(--font-sans)",
                fontSize: "14px",
                fontWeight: "600",
                borderRadius: "10px",
                border: "1px solid var(--border)",
                color: "var(--ink)",
                background: "var(--surface)",
              },
            }}
          />
          <Navbar />
          <main className="flex-1 flex flex-col">{children}</main>
          <Footer />

          <BottomNav />
          <Analytics />
        </LanguageProvider>
      </body>
    </html>
  );
}
