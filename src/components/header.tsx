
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
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip"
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
  handleLogout,
  t,
}: {
  isSheetOpen: boolean,
  setIsSheetOpen: (isOpen: boolean) => void,
  isAuthLoading: boolean,
  isLoggedIn: boolean,
  handleLogout: () => void,
  t: (key: any) => string;
}) => {
  const navLinks = [
    { href: "/", label: t('home') },
    { href: "/courses", label: t('privateClasses') },
    { href: "/tutoring", label: t('tutoring') },
  ];
  const instructorDashboardLinks = [
      { href: "/instructor/dashboard/courses", label: t('myAccount'), icon: BookCopy },
      { href: "/instructor/dashboard/training", label: t('myProfile'), icon: Video },
      { href: "/instructor/dashboard/settings", label: t('logOut'), icon: User },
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
            
            <div className="my-2 border-b"></div>

            {isAuthLoading ? (
                <div className="flex justify-center items-center pt-8">
                <Loader2 className="h-6 w-6 animate-spin" />
                </div>
            ) : isLoggedIn ? (
                <>
                    <p className="px-2 text-sm font-semibold text-muted-foreground">{t('instructorDashboard')}</p>
                    {instructorDashboardLinks.map((link) => (
                        <Link
                        key={link.href}
                        href={link.href}
                        onClick={() => setIsSheetOpen(false)}
                        className="flex items-center gap-3 p-2 rounded-md transition-colors hover:bg-secondary text-foreground/80"
                        >
                        <link.icon className="h-5 w-5" />
                        <span>{link.label}</span>
                        </Link>
                    ))}
                    <div className="my-2 border-b"></div>
                    <button
                        onClick={() => {
                            handleLogout();
                            setIsSheetOpen(false);
                        }}
                        className="flex items-center gap-3 p-2 rounded-md transition-colors hover:bg-secondary text-foreground/80 text-left"
                    >
                        <LogOut className="h-5 w-5" />
                        <span>{t('logOut')}</span>
                    </button>
                </>
            ) : (
                <>
                {/* Show login/signup if not logged in */}
                <Link href="/instructor/login" onClick={() => setIsSheetOpen(false)} className="p-2 rounded-md transition-colors hover:bg-secondary text-foreground/80">{t('instructorLogin')}</Link>
                <Link href="/instructor/signup" onClick={() => setIsSheetOpen(false)} className="p-2 rounded-md transition-colors hover:bg-secondary text-foreground/80">{t('becomeAnInstructor')}</Link>
                </>
            )}
            </nav>
        </ScrollArea>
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
    { href: "/courses", label: t('privateClasses') },
    { href: "/tutoring", label: t('tutoring') },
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

  const AuthContent = () => {
    if (isAuthLoading) {
        return <Loader2 className="h-5 w-5 animate-spin" />;
    }
    
    if (isLoggedIn) {
        return (
            <div className="flex items-center gap-2">
                <div className="hidden md:block">
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button variant="ghost">
                        {t('myAccount')}
                        <ChevronDown className="ml-2 h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      <DropdownMenuLabel>Welcome, Instructor!</DropdownMenuLabel>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem asChild>
                          <Link href="/instructor/dashboard">
                            <LayoutDashboard className="mr-2 h-4 w-4" />
                            <span>{t('instructorDashboard')}</span>
                          </Link>
                        </DropdownMenuItem>
                      <DropdownMenuItem asChild>
                        <Link href="/instructor/dashboard/settings">
                          <User className="mr-2 h-4 w-4" />
                          <span>{t('myProfile')}</span>
                        </Link>
                      </DropdownMenuItem>
                      <DropdownMenuSeparator />
                      <DropdownMenuItem onClick={handleLogout}>
                          <LogOut className="mr-2 h-4 w-4" />
                          <span>{t('logOut')}</span>
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </div>
            </div>
        );
    }

    return (
        <>
            <div className="hidden md:flex items-center gap-2">
                <Button variant="ghost" asChild>
                    <Link href="/instructor/login">{t('instructorLogin')}</Link>
                </Button>
                <Button asChild>
                    <Link href="/instructor/signup">{t('becomeAnInstructor')}</Link>
                </Button>
            </div>
        </>
    );
  };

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
              handleLogout={handleLogout}
              t={t}
           />
           <Link href="/" className="flex items-center space-x-2">
             <Image src="https://i.postimg.cc/FsP5f81b/logo-png.png" alt="Ten-Ten Tutor Logo" width={90} height={20} />
          </Link>
        </div>

        <div className="flex flex-1 items-center justify-end space-x-4">
          {/* <LanguageToggle /> */}
          <AuthContent />
        </div>
      </div>
    </header>
  );
}
