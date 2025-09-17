// src/components/header.tsx
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from 'next/navigation';
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Menu, GraduationCap, LayoutDashboard, User, LogOut, ChevronDown, BookCopy, Calendar, MessageSquare, Award, Video, DollarSign, Settings, Loader2, PartyPopper, Bell, Users2, Languages } from "lucide-react";
import { onAuthStateChanged, signOut, type User as FirebaseUser } from "firebase/auth";
import { auth } from "@/lib/firebase";
import { cn } from "@/lib/utils";
import { ScrollArea } from "./ui/scroll-area";
import Image from 'next/image';
import { useLanguage } from "@/contexts/language-context";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";


const LanguageToggle = () => {
    const { language, setLanguage } = useLanguage();

    const toggleLanguage = (checked: boolean) => {
        setLanguage(checked ? 'my' : 'en');
    };

    return (
        <div className="flex items-center space-x-2">
            <Label htmlFor="language-switch" className={cn("text-sm font-medium", language === 'en' ? 'text-primary' : 'text-muted-foreground')}>EN</Label>
            <Switch
                id="language-switch"
                checked={language === 'my'}
                onCheckedChange={toggleLanguage}
                aria-label="Language toggle"
            />
            <Label htmlFor="language-switch" className={cn("text-sm font-medium", language === 'my' ? 'text-primary' : 'text-muted-foreground')}>MY</Label>
        </div>
    );
};

const MobileNav = ({ 
  isSheetOpen, 
  setIsSheetOpen,
  isAuthLoading,
  isLoggedIn,
  user,
  handleLogout,
  t,
}: {
  isSheetOpen: boolean,
  setIsSheetOpen: (isOpen: boolean) => void,
  isAuthLoading: boolean,
  isLoggedIn: boolean,
  user: FirebaseUser | null,
  handleLogout: () => void,
  t: (key: any) => string;
}) => {
  const navLinks = [
    { href: "/", label: t('home') },
    { href: "/courses", label: t('courses') },
    { href: "/tutoring", label: t('sessions') },
  ];
  
  return (
    <Sheet open={isSheetOpen} onOpenChange={setIsSheetOpen}>
      <SheetTrigger asChild>
        <Button variant="ghost" size="icon" className="mr-2">
          <Menu className="h-5 w-5" />
          <span className="sr-only">Toggle Menu</span>
        </Button>
      </SheetTrigger>
      <SheetContent side="left" className="pr-0 flex flex-col">
        <SheetHeader className="p-6 text-left flex-shrink-0">
          <SheetTitle>
            <Link href="/" onClick={() => setIsSheetOpen(false)}>
              <Image src="https://i.postimg.cc/FsP5f81b/logo-png.png" alt="Ten-Ten Tutor Logo" width={90} height={20} />
            </Link>
          </SheetTitle>
        </SheetHeader>
        <ScrollArea className="flex-grow">
            <nav className="flex flex-col gap-1 p-4 pt-2 text-lg">
            {navLinks.map((link) => (
                <Link
                key={link.href}
                href={link.href}
                onClick={() => setIsSheetOpen(false)}
                className="p-2 rounded-md transition-colors hover:bg-secondary text-foreground/80"
                >
                {link.label}
                </Link>
            ))}
            </nav>
        </ScrollArea>
         <div className="p-4 border-t">
          {isAuthLoading ? (
            <Loader2 className="animate-spin" />
          ) : isLoggedIn ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="outline" className="w-full justify-between">
                  {t('myAccount')}
                  <ChevronDown />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent className="w-56" align="end">
                <DropdownMenuLabel>{user?.email}</DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem asChild>
                  <Link href="/instructor/dashboard/courses">
                    <BookCopy className="mr-2" />
                    <span>{t('instructorDashboard')}</span>
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                   <Link href="/instructor/dashboard/settings">
                    <User className="mr-2" />
                    <span>{t('myProfile')}</span>
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={handleLogout}>
                  <LogOut className="mr-2" />
                  <span>{t('logOut')}</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <Button asChild className="w-full">
              <Link href="/instructor/login">{t('instructorLogin')}</Link>
            </Button>
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
};


export default function Header() {
  const [user, setUser] = useState<FirebaseUser | null>(null);
  const [isAuthLoading, setIsAuthLoading] = useState(true);
  const [isSheetOpen, setIsSheetOpen] = useState(false);
  const router = useRouter();
  const { t } = useLanguage();

  const navLinks = [
    { href: "/", label: t('home') },
    { href: "/courses", label: t('courses') },
    { href: "/tutoring", label: t('sessions') },
  ];

  useEffect(() => {
    setIsAuthLoading(true);
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setIsAuthLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const handleLogout = async () => {
    try {
        await signOut(auth);
        router.push('/');
    } catch (error) {
        console.error("Logout Error:", error);
    }
  };
  
  const isLoggedIn = !!user;

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border/40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-14 max-w-screen-2xl items-center">
        {/* Desktop Nav */}
        <div className="mr-4 hidden md:flex items-center">
          <Link href="/" className="mr-6 flex items-center space-x-2">
            <Image src="https://i.postimg.cc/FsP5f81b/logo-png.png" alt="Ten-Ten Tutor Logo" width={90} height={20} />
          </Link>
          <nav className="flex items-center gap-6 text-sm">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="transition-colors hover:text-foreground/80 text-foreground/60"
              >
                {link.label}
              </Link>
            ))}
          </nav>
        </div>

        {/* Mobile Nav */}
        <div className="flex items-center md:hidden">
           <MobileNav 
              isSheetOpen={isSheetOpen}
              setIsSheetOpen={setIsSheetOpen}
              isAuthLoading={isAuthLoading}
              isLoggedIn={isLoggedIn}
              user={user}
              handleLogout={handleLogout}
              t={t}
           />
           <Link href="/" className="flex items-center space-x-2">
             <Image src="https://i.postimg.cc/FsP5f81b/logo-png.png" alt="Ten-Ten Tutor Logo" width={90} height={20} />
          </Link>
        </div>

        <div className="flex flex-1 items-center justify-end space-x-4">
          <div className="hidden md:flex items-center gap-4">
              <LanguageToggle />
              {isAuthLoading ? (
                <Loader2 className="animate-spin" />
              ) : isLoggedIn ? (
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="secondary">
                        {t('myAccount')}
                        <ChevronDown className="ml-2" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuLabel>{user?.email}</DropdownMenuLabel>
                      <DropdownMenuSeparator />
                        <DropdownMenuItem asChild>
                          <Link href="/instructor/dashboard/courses">
                            <BookCopy className="mr-2" />
                            <span>{t('instructorDashboard')}</span>
                          </Link>
                        </DropdownMenuItem>
                        <DropdownMenuItem asChild>
                          <Link href="/instructor/dashboard/settings">
                            <User className="mr-2" />
                            <span>{t('myProfile')}</span>
                          </Link>
                        </DropdownMenuItem>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem onClick={handleLogout}>
                        <LogOut className="mr-2" />
                        <span>{t('logOut')}</span>
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
              ) : (
                <Button asChild>
                  <Link href="/instructor/login">{t('instructorLogin')}</Link>
                </Button>
              )}
          </div>
        </div>
      </div>
    </header>
  );
}
