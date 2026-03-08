import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Command Center | Kişisel Power Dashboard",
  description:
    "Hayatınızı düzene sokan kişisel komuta merkezi. Haberler, hava durumu, finans, projeler, görevler ve alışkanlıklar tek bir yerden.",
  keywords: [
    "dashboard",
    "verimlilik",
    "command center",
    "haberler",
    "hava durumu",
    "finans",
    "görev yönetimi",
    "alışkanlık takibi",
  ],
};

export const viewport: Viewport = {
  themeColor: "#0a0a0f",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="tr" className="dark" suppressHydrationWarning>
      <head>
        <meta charSet="utf-8" />
        <link
          href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800&display=swap"
          rel="stylesheet"
        />
      </head>
      <body className="min-h-screen antialiased">
        {children}
      </body>
    </html>
  );
}
