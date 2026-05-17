import type { Metadata } from "next";
import { Toaster } from "@/components/ui/sonner";
import BottomNav from "@/components/nav/BottomNav";
import IdleSessionManager from "@/components/system/IdleSessionManager";
import ThemeManager from "@/components/system/ThemeManager";
import "./globals.css";

export const metadata: Metadata = {
  title: "Streak - AI 맞춤 학습 계획",
  description: "AI가 학습 수준을 파악하고 나만의 맞춤 학습 계획을 만들어드립니다.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ko" className="dark">
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `try{var t=localStorage.getItem("streak-ui-theme")||"modern";if(!/^(trendy|modern|classic)$/.test(t))t="modern";document.documentElement.dataset.appTheme=t;}catch(e){document.documentElement.dataset.appTheme="modern";}`,
          }}
        />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <link
          href="https://fonts.googleapis.com/css2?family=Noto+Sans+KR:wght@300;400;500;700&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-screen bg-background antialiased">
        <ThemeManager />
        {children}
        <IdleSessionManager />
        <BottomNav />
        <Toaster richColors position="top-center" />
      </body>
    </html>
  );
}
