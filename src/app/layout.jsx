import Providers from "@/components/providers/Providers";
import "./globals.css";

export const metadata = {
  metadataBase: new URL(
    process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000"
  ),
  title: {
    default: "drifty — Thrift Different. | Curated Thrift & Vintage Fashion",
    template: "%s | drifty",
  },
  description:
    "Discover one-of-one pre-owned, vintage, Y2K, and streetwear thrift clothing curated for Gen Z in India. Once gone, gone.",
  manifest: "/manifest.webmanifest",
  openGraph: {
    title: "drifty — Thrift Different.",
    description:
      "Curated one-of-one vintage & streetwear thrift clothing across India.",
    type: "website",
    siteName: "drifty",
  },
};

export const viewport = {
  themeColor: "#D4FF3F",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }) {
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
          href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Space+Grotesk:wght@400;500;600;700&family=Space+Mono:wght@400;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="antialiased bg-[#FFFDF5] text-[#111111]">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[100] focus:px-4 focus:py-2 focus:bg-[#D4FF3F] focus:text-[#111111] focus:border-[3px] focus:border-[#111111] focus:font-bold"
        >
          Skip to main content
        </a>
        <Providers>{children}</Providers>
      </body>
    </html>
  );
}
