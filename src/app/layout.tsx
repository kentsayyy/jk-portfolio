import type { Metadata, Viewport } from "next";
import { DM_Mono, Figtree, Fraunces } from "next/font/google";
import "./globals.css";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { GrassField } from "@/components/GrassField";
import { MotionProvider } from "@/components/MotionProvider";
import { site } from "@/lib/site";

// Display: soft, warm serif with real personality (fits the painted meadow). Body: friendly geometric sans.
// Mono: small labels and numbers.
const fraunces = Fraunces({
  variable: "--font-fraunces",
  subsets: ["latin"],
  axes: ["opsz", "SOFT"],
  display: "swap",
});

const figtree = Figtree({
  variable: "--font-figtree",
  subsets: ["latin"],
  display: "swap",
});

const dmMono = DM_Mono({
  variable: "--font-dm-mono",
  subsets: ["latin"],
  weight: ["400", "500"],
  display: "swap",
});

export const viewport: Viewport = {
  themeColor: "#2b8cb8",
};

export const metadata: Metadata = {
  metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000"),
  title: "Kenneth Aguilar — Full-stack developer",
  description: site.tagline,
  openGraph: {
    title: "Kenneth Aguilar — Full-stack developer",
    description: site.tagline,
    type: "website",
    locale: "en_PH",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${figtree.variable} ${fraunces.variable} ${dmMono.variable} h-full scroll-smooth`}>
      <body className="min-h-full text-ink antialiased">
        <a href="#main" className="skip-link">
          Skip to content
        </a>
        <GrassField />
        <MotionProvider>
          <Navbar />
          <main id="main">{children}</main>
          <Footer />
        </MotionProvider>
      </body>
    </html>
  );
}
