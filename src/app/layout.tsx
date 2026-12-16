import type { Metadata, Viewport } from "next";
import { Suspense } from "react";
import {
  Inter,
  JetBrains_Mono,
  Marck_Script,
  Old_Standard_TT,
  PT_Serif,
  Rubik_Mono_One,
  Russo_One,
  Unbounded,
} from "next/font/google";
import "./globals.css";
import { Header } from "@/widgets/header/Header";
import { ThemeBar } from "@/widgets/theme-bar/ThemeBar";
import { Footer } from "@/widgets/footer/Footer";
import { AuthModal } from "@/widgets/auth-modal/AuthModal";
import { RankFlash } from "@/widgets/rank-flash/RankFlash";
import { DemoDirector } from "@/widgets/demo-director/DemoDirector";
import { Toaster } from "@/shared/ui/toast";
import { Providers } from "./_providers/Providers";
import { themeBootScript } from "@/features/theme/model";

const unbounded = Unbounded({ subsets: ["latin", "cyrillic"], variable: "--f-unbounded", display: "swap" });
const inter = Inter({ subsets: ["latin", "cyrillic"], variable: "--f-inter", display: "swap" });
const mono = JetBrains_Mono({ subsets: ["latin", "cyrillic"], variable: "--f-mono", display: "swap", preload: false });
const russo = Russo_One({ subsets: ["latin", "cyrillic"], weight: "400", variable: "--f-russo", display: "swap", preload: false });
const oldStandard = Old_Standard_TT({ subsets: ["latin", "cyrillic"], weight: ["400", "700"], variable: "--f-oldstandard", display: "swap", preload: false });
const rubikMono = Rubik_Mono_One({ subsets: ["latin", "cyrillic"], weight: "400", variable: "--f-rubikmono", display: "swap", preload: false });
const marck = Marck_Script({ subsets: ["latin", "cyrillic"], weight: "400", variable: "--f-marck", display: "swap", preload: false });
const ptSerif = PT_Serif({ subsets: ["latin", "cyrillic"], weight: ["400", "700"], variable: "--f-ptserif", display: "swap", preload: false });

export const metadata: Metadata = {
  title: { default: "OG Buda — официальный сайт", template: "%s · OG Buda" },
  description: "Тур, премьеры, альбомы и движ для Родных. Позови Буду в свой город, слушай релизы первым, копи Авторитет.",
  // пока идёт закрытый показ — не индексировать; при запуске снять
  robots: { index: false, follow: false },
};

export const viewport: Viewport = { themeColor: "#0a0a0a", width: "device-width", initialScale: 1 };

const fontVars = [unbounded, inter, mono, russo, oldStandard, rubikMono, marck, ptSerif].map((f) => f.variable).join(" ");

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ru" data-theme="base" className={fontVars} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeBootScript }} />
      </head>
      <body className="min-h-dvh">
        <Providers />
        <Header />
        <ThemeBar />
        <main>{children}</main>
        <Footer />
        <AuthModal />
        <RankFlash />
        <Toaster />
        <Suspense>
          <DemoDirector />
        </Suspense>
      </body>
    </html>
  );
}
