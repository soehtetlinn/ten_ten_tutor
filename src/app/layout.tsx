// src/app/layout.tsx
'use client';

import './globals.css';
import { Toaster } from "@/components/ui/toaster";
import Header from '@/components/header';
import Footer from './footer';
import { Inter } from 'next/font/google';
import { LanguageProvider } from '@/contexts/language-context';
import { usePathname } from 'next/navigation';
import { useEffect, useState } from 'react';

const inter = Inter({ subsets: ['latin'], variable: '--font-sans' });

// Since metadata can't be exported from a client component,
// we handle the title and meta tags directly in the head.
// In a real-world scenario with more complex metadata needs,
// you might use a different approach, but this works well here.

const AppLayout = ({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) => {
  const pathname = usePathname();
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  const hideHeaderFooter = pathname.startsWith('/admin/login');
  const showFooter = !pathname.startsWith('/instructor/dashboard') && !pathname.startsWith('/admin/dashboard') && !hideHeaderFooter;

  if (!isMounted) {
    return (
      <html lang="en" className="dark">
        <head>
          <title>Ten-Ten Tutor</title>
          <meta name="description" content="Making online academic and test prep classes more accessible to Burmese teens and working adults around the world." />
          <meta name="theme-color" content="#3E348A" />
          <link rel="icon" href="https://i.postimg.cc/Gpdmhs2Y/Icon-Color.png" />
          <link rel="manifest" href="/manifest.json" />
        </head>
        <body className={`font-body antialiased ${inter.variable}`}>
        </body>
      </html>
    );
  }

  return (
    <html lang="en" className="dark">
      <head>
        <title>Ten-Ten Tutor</title>
        <meta name="description" content="Making online academic and test prep classes more accessible to Burmese teens and working adults around the world." />
        <meta name="theme-color" content="#3E348A" />
        <link rel="icon" href="https://i.postimg.cc/Gpdmhs2Y/Icon-Color.png" />
        <link rel="manifest" href="/manifest.json" />
      </head>
      <body className={`font-body antialiased ${inter.variable}`}>
        <LanguageProvider>
          <div className="flex flex-col min-h-screen">
            {!hideHeaderFooter && <Header />}
            <main className="flex-grow">
              {children}
            </main>
            {showFooter && <Footer />}
          </div>
          <Toaster />
        </LanguageProvider>
      </body>
    </html>
  );
};

export default AppLayout;
