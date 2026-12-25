import type { Metadata } from "next";
import { Inter, JetBrains_Mono } from "next/font/google";
import { Toaster } from "@/components/ui/toaster";
import { getPortfolio } from "@/lib/portfolio";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-inter",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-jetbrains-mono",
});

export async function generateMetadata(): Promise<Metadata> {
  const { content: { seo } } = await getPortfolio();
  return { icons: { icon: seo.icon || "/icon.svg", apple: seo.appleIcon || undefined } };
}

// Default to dark mode matching the portfolio palette; respect user preference if toggled.
const themeScript = `try{var t=localStorage.getItem("theme");if(t==="light"){document.documentElement.classList.remove("dark")}else{document.documentElement.classList.add("dark")}}catch(e){document.documentElement.classList.add("dark")}`;

export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { content } = await getPortfolio();
  return (
    <html
      lang={content.seo.language}
      className={`dark ${inter.variable} ${jetbrainsMono.variable}`}
      suppressHydrationWarning
    >
      <head>
        {content.seo.googleVerification && (
          <meta name="google-site-verification" content={content.seo.googleVerification} />
        )}
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="min-h-screen overflow-x-hidden bg-background text-foreground">
        <Toaster />
        {children}
      </body>
    </html>
  );
}
