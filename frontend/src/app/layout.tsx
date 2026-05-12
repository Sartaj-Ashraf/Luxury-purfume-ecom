import type { Metadata } from "next";
import { Playfair_Display, Inter, Cormorant_Garamond } from "next/font/google";
import "./globals.css";
import QueryProvider from "@/components/QueryProvider";
import ReduxProvider from "@/components/ReduxProvider";
import { Toaster } from "react-hot-toast";

const playfair = Playfair_Display({
  subsets: ["latin"],
  variable: "--font-playfair",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600", "700"],
  variable: "--font-cormorant",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: "Heaven's Aroma | Exquisite Fragrances",
    template: "%s | Heaven's Aroma",
  },
  description: "Discover our exclusive collection of Heaven's Aromas, attars, and fragrances. Handcrafted with the finest ingredients from around the world.",
  keywords: ["Heaven's Aroma", "oud", "attar", "fragrance", "premium scents", "designer perfume"],
  authors: [{ name: "Heaven's Aroma" }],
  openGraph: {
    type: "website",
    locale: "en_IN",
    siteName: "Heaven's Aroma",
    images: [{
      url: "/images/og-image.jpg",
      width: 1200,
      height: 630,
      alt: "Heaven's Aroma Collection",
    }],
  },
  twitter: {
    card: "summary_large_image",
    site: "@luxuryperfume",
  },
  robots: {
    index: true,
    follow: true,
  },
  icons: {
    icon: "/favicon.ico",
    apple: "/apple-touch-icon.png",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${playfair.variable} ${inter.variable} ${cormorant.variable}`}>
      <body className="antialiased bg-black text-cream min-h-screen">
        <ReduxProvider>
          <QueryProvider>
            {children}
            <Toaster
              position="top-right"
              toastOptions={{
                style: {
                  background: "#1a1a1a",
                  color: "#f5f0e8",
                  border: "1px solid rgba(212, 175, 55, 0.3)",
                },
                success: {
                  iconTheme: {
                    primary: "#d4af37",
                    secondary: "#0a0a0a",
                  },
                },
              }}
            />
          </QueryProvider>
        </ReduxProvider>
      </body>
    </html>
  );
}
