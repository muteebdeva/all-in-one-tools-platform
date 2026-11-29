import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import "./globals.css";
import Header from "@/components/Header";
import Footer from "@/components/Footer";

const geistSans = localFont({
  src: "./fonts/GeistVF.woff",
  variable: "--font-geist-sans",
  weight: "100 900",
});
const geistMono = localFont({
  src: "./fonts/GeistMonoVF.woff",
  variable: "--font-geist-mono",
  weight: "100 900",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://toolkit.example.com"),
  title: {
    default: "ToolKit — Every tool you need. One place.",
    template: "%s | ToolKit",
  },
  description:
    "Free PDF, image, text, developer and calculator tools that run entirely in your browser. No uploads, no accounts, no storage — your files stay on your device.",
  openGraph: {
    type: "website",
    siteName: "ToolKit",
    title: "ToolKit — Every tool you need. One place.",
    description:
      "Free online tools that process your files locally in your browser. No uploads, no accounts, no storage.",
  },
  twitter: {
    card: "summary_large_image",
    title: "ToolKit — Every tool you need. One place.",
    description:
      "Free online tools that process your files locally in your browser. No uploads, no accounts, no storage.",
  },
  manifest: "/manifest.webmanifest",
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#0b1220" },
  ],
};

// Set the saved theme before first paint, so the page never flashes the wrong theme.
const themeScript = `(function(){try{var t=localStorage.getItem('toolkit-theme');if(t==='dark'||(!t&&window.matchMedia('(prefers-color-scheme: dark)').matches)){document.documentElement.classList.add('dark')}}catch(e){}})();`;

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@type": "WebApplication",
              name: "ToolKit",
              applicationCategory: "UtilitiesApplication",
              operatingSystem: "Any",
              offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
              description:
                "Free online tools that process your files locally in your browser. No uploads, no accounts, no storage.",
            }),
          }}
        />
      </head>
      <body className={`${geistSans.variable} ${geistMono.variable} antialiased`}>
        <Header />
        <main className="min-h-[70vh]">{children}</main>
        <Footer />
      </body>
    </html>
  );
}
