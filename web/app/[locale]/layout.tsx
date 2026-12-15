import type { Metadata } from "next";
import { Manrope, Geist_Mono, Noto_Sans_JP } from "next/font/google";
import "@/app/globals.css";

const manrope = Manrope({
  variable: "--font-manrope",
  subsets: ["latin", "cyrillic"],
  display: "swap",
});

const notoSansJp = Noto_Sans_JP({
  variable: "--font-noto-jp",
  subsets: ["latin"],
  display: "swap",
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
  display: "swap",
});

import { ThemeProvider } from "@/lib/theme";
import { LangProvider, type Lang } from "@/lib/i18n";
import { AuthProvider } from "@/lib/auth-context";
import NextTopLoader from "nextjs-toploader";

export const metadata: Metadata = {
  title: "MinnaUz | JLPT",
  description: "Yapon tilini oʻrgatuvchi platforma",
  referrer: 'no-referrer-when-downgrade',
};

const THEME_INIT_SCRIPT = `(function(){try{var t=localStorage.getItem('minna-theme');var isDark=t==='light'?false:true;document.documentElement.classList.toggle('dark',isDark);document.documentElement.style.colorScheme=isDark?'dark':'light';}catch(e){}})();`;

export default async function RootLayout({
  children,
  params,
}: Readonly<{
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}>) {
  const { locale } = await params;
  const validLocale: Lang = ['uz', 'ru', 'en', 'ja', 'jp'].includes(locale)
    ? (locale === 'jp' ? 'ja' : (locale as Lang))
    : 'uz';
  
  return (
    <html lang={validLocale} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body
        suppressHydrationWarning
        className={`${manrope.variable} ${notoSansJp.variable} ${geistMono.variable} min-h-screen flex flex-col antialiased bg-background text-foreground font-sans`}
      >
        <NextTopLoader
          color="#FF5A1F"
          initialPosition={0.08}
          crawlSpeed={200}
          height={3}
          crawl={true}
          showSpinner={false}
          easing="ease"
          speed={200}
          shadow="0 0 10px #FF5A1F,0 0 5px #FF5A1F"
          zIndex={99999}
        />
        <ThemeProvider>
          <LangProvider initialLang={validLocale}>
            <AuthProvider>
              {children}
            </AuthProvider>
          </LangProvider>
        </ThemeProvider>
      </body>
    </html>
  );
}
