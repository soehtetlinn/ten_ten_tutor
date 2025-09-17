// src/app/footer.tsx
"use client";

import Link from 'next/link';
import { GraduationCap, Facebook, Twitter, Instagram } from 'lucide-react';
import Image from 'next/image';
import { useLanguage } from '@/contexts/language-context';

export default function Footer() {
  const { t } = useLanguage();

  return (
    <footer className="border-t border-border/40 bg-background/95">
      <div className="container max-w-screen-2xl mx-auto py-12 px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
          <div className="col-span-2 md:col-span-1 space-y-4">
            <Link href="/" className="flex items-center space-x-2">
                <Image src="https://i.postimg.cc/FsP5f81b/logo-png.png" alt="Ten-Ten Tutor Logo" width={150} height={34} />
            </Link>
            <p className="text-sm text-muted-foreground max-w-xs">{t('footerDescription')}</p>
            <div className="flex space-x-4">
              <Link href="#" aria-label="Facebook" className="text-muted-foreground hover:text-primary"><Facebook size={20} /></Link>
              <Link href="#" aria-label="Twitter" className="text-muted-foreground hover:text-primary"><Twitter size={20} /></Link>
              <Link href="#" aria-label="Instagram" className="text-muted-foreground hover:text-primary"><Instagram size={20} /></Link>
            </div>
          </div>
          <div>
            <h3 className="font-semibold mb-4 font-headline">{t('platform')}</h3>
            <ul className="space-y-2">
              <li><Link href="/courses" className="text-sm text-muted-foreground hover:text-primary">{t('courses')}</Link></li>
              <li><Link href="/tutoring" className="text-sm text-muted-foreground hover:text-primary">{t('sessions')}</Link></li>
              <li><Link href="/teachers" className="text-sm text-muted-foreground hover:text-primary">Instructors</Link></li>
              <li><Link href="#" className="text-sm text-muted-foreground hover:text-primary">{t('aboutUs')}</Link></li>
            </ul>
          </div>
          <div>
            <h3 className="font-semibold mb-4 font-headline">{t('support')}</h3>
            <ul className="space-y-2">
              <li><Link href="#" className="text-sm text-muted-foreground hover:text-primary">{t('faq')}</Link></li>
              <li><Link href="#" className="text-sm text-muted-foreground hover:text-primary">{t('contactUs')}</Link></li>
              <li><Link href="#" className="text-sm text-muted-foreground hover:text-primary">{t('termsOfService')}</Link></li>
              <li><Link href="#" className="text-sm text-muted-foreground hover:text-primary">{t('privacyPolicy')}</Link></li>
            </ul>
          </div>
           <div>
            <h3 className="font-semibold mb-4 font-headline">For Instructors</h3>
            <ul className="space-y-2">
              <li><Link href="/instructor/login" className="text-sm text-muted-foreground hover:text-primary">{t('instructorLogin')}</Link></li>
              <li><Link href="/admin/dashboard" className="text-sm text-muted-foreground hover:text-primary">Admin Login</Link></li>
            </ul>
          </div>
        </div>
        <div className="mt-8 pt-8 border-t border-border/40 text-center text-sm text-muted-foreground">
          <p>{t('copyright').replace('{year}', new Date().getFullYear().toString())}</p>
        </div>
      </div>
    </footer>
  );
}
