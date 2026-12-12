import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono, Playfair_Display } from "next/font/google";
import { SiteFooter } from "@/components/layout/site-footer";
import { SiteHeader } from "@/components/layout/site-header";
import { ThemeProvider } from "@/components/theme/theme-provider";
import { ToastProvider } from "@/components/ui/toast";
import { EmailVerificationProvider } from "@/features/auth/email-verification/email-verification-provider";
import { SessionProvider } from "@/features/auth/session";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const playfair = Playfair_Display({
  variable: "--font-playfair",
  subsets: ["latin", "cyrillic"],
  weight: ["600", "700"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL("https://mh.khvis.dev"),
  title: { default: "M&H — одяг та аксесуари", template: "%s · M&H" },
  description: "M&H — інтернет-магазин одягу, взуття та аксесуарів: годинники, прикраси, сумки, окуляри.",
  applicationName: "M&H",
  openGraph: {
    type: "website",
    siteName: "M&H",
    title: "M&H — одяг та аксесуари",
    description: "M&H — інтернет-магазин одягу, взуття та аксесуарів: годинники, прикраси, сумки, окуляри.",
    url: "https://mh.khvis.dev",
    locale: "uk_UA",
  },
  twitter: {
    card: "summary_large_image",
    title: "M&H — одяг та аксесуари",
    description: "M&H — інтернет-магазин одягу, взуття та аксесуарів: годинники, прикраси, сумки, окуляри.",
  },
};

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#0a0a0a" },
  ],
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="uk"
      suppressHydrationWarning
      className={`${geistSans.variable} ${geistMono.variable} ${playfair.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        <ThemeProvider>
          <ToastProvider>
            <SessionProvider>
              <EmailVerificationProvider>
                <a
                  href="#main"
                  className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-control focus:bg-foreground focus:px-4 focus:py-2 focus:text-sm focus:text-background"
                >
                  Перейти до вмісту
                </a>
                <SiteHeader />
                <main
                  id="main"
                  tabIndex={-1}
                  className="mx-auto w-full max-w-5xl flex-1 px-4 py-8 focus:outline-none"
                >
                  {children}
                </main>
                <SiteFooter />
              </EmailVerificationProvider>
            </SessionProvider>
          </ToastProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
