import type { Metadata } from "next";
import "./globals.css";
import { Sidebar } from "@/components/layout/Sidebar";
import { Header } from "@/components/layout/Header";
import { BackToTop } from "@/components/layout/BackToTop";
import { ToastProvider } from "@/contexts/ToastContext";

export const metadata: Metadata = {
  title: "Repository Search",
  description: "GitHub リポジトリを検索・管理するダッシュボード",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ja" className="h-full">
      <body>
        <div className="blob-scene" aria-hidden="true">
          <div className="blob-scene__blob blob-scene__blob--1" />
          <div className="blob-scene__blob blob-scene__blob--2" />
          <div className="blob-scene__blob blob-scene__blob--3" />
        </div>
        <ToastProvider>
          <Sidebar />
          <div className="relative z-10 pl-12 md:pl-16 lg:pl-64">
            <Header />
            <main className="min-h-screen pt-12 md:pt-16">
              <div className="py-6 px-1.5 md:p-6">{children}</div>
            </main>
            <BackToTop />
          </div>
        </ToastProvider>
      </body>
    </html>
  );
}
