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
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Menu, GraduationCap, LayoutDashboard, User, LogOut, ChevronDown, BookCopy, Calendar, MessageSquare, Award, Video, DollarSign, Settings, Loader2, PartyPopper, Bell, CheckCircle } from "lucide-react";
import { onAuthStateChanged, signOut, type User as FirebaseUser } from "firebase/auth";
import { auth } from "@/lib/firebase";
import { cn } from "@/lib/utils";
import { Avatar, AvatarFallback, AvatarImage } from "./ui/avatar";
import { ScrollArea } from "./ui/scroll-area";

const navLinks = [
  { href: "/", label: "Home" },
  { href: "/courses", label: "Browse Courses" },
  { href: "/teachers", label: "Find a Teacher" },
  { href: "/events", label: "Discover Events" },
];

const studentDashboardLinks = [
    { href: "/student/dashboard", label: "Dashboard", icon: LayoutDashboard },
    { href: "/student/dashboard/my-courses", label: "My Courses", icon: BookCopy },
    { href: "/student/dashboard/calendar", label: "My Calendar", icon: Calendar },
    { href: "/student/dashboard/chat", label: "Chat", icon: MessageSquare },
    { href: "/student/dashboard/rewards", label: "Rewards", icon: Award, disabled: true },
    { href: "/student/dashboard/profile", label: "My Profile", icon: User },
];

const instructorDashboardLinks = [
    { href: "/instructor/dashboard", label: "Dashboard", icon: LayoutDashboard },
    { href: "/instructor/dashboard/courses", label: "My Courses", icon: BookCopy },
    { href: "/instructor/dashboard/training", label: "My Training", icon: Video },
    { href: "/instructor/dashboard/availability", label: "My Availability", icon: Calendar },
    { href: "/instructor/dashboard/earnings", label: "My Earnings", icon: DollarSign },
    { href: "/instructor/dashboard/settings", label: "Settings", icon: Settings },
];

const mockNotifications = [
    {
        id: 1,
        avatar: "https://placehold.co/100x100.png",
        title: "Booking confirmed!",
        description: "Your session with Dr. Aung Kyaw for SAT Math is confirmed for tomorrow at 10 AM.",
        time: "5m ago",
        read: false,
    },
    {
        id: 2,
        avatar: "https://placehold.co/100x100.png",
        title: "New course available",
        description: "Ma Thida just published a new course: 'Advanced IELTS Speaking'.",
        time: "2h ago",
        read: false,
    },
    {
        id: 3,
        avatar: "https://placehold.co/100x100.png",
        title: "Welcome to Ten-Ten Tutor!",
        description: "Complete your profile to get personalized course recommendations.",
        time: "1d ago",
        read: true,
    }
];

const MobileNav = ({ 
  isSheetOpen, 
  setIsSheetOpen,
  isAuthLoading,
  isLoggedIn,
  isStudent,
  isInstructor,
  handleLogout
}: {
  isSheetOpen: boolean,
  setIsSheetOpen: (isOpen: boolean) => void,
  isAuthLoading: boolean,
  isLoggedIn: boolean,
  isStudent: boolean,
  isInstructor: boolean,
  handleLogout: () => void
}) => {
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
              <div className="flex items-center space-x-2">
                <GraduationCap className="h-6 w-6 text-primary" />
                <span className="font-bold font-headline">Ten-Ten Tutor</span>
              </div>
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
                {isInstructor ? (
                    <>
                    <p className="px-2 text-sm font-semibold text-muted-foreground">Instructor Dashboard</p>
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
                    </>
                ) : isStudent ? (
                    <>
                    <p className="px-2 text-sm font-semibold text-muted-foreground">My Dashboard</p>
                    {studentDashboardLinks.map((link) => (
                        <Link
                        key={link.href}
                        href={link.href}
                        onClick={!link.disabled ? () => setIsSheetOpen(false) : (e) => e.preventDefault()}
                        className={cn(
                            "flex items-center gap-3 p-2 rounded-md transition-colors hover:bg-secondary text-foreground/80",
                            link.disabled && "opacity-50 pointer-events-none"
                        )}
                        >
                        <link.icon className="h-5 w-5" />
                        <span>{link.label}</span>
                        </Link>
                    ))}
                    </>
                ) : null }
                <div className="my-2 border-b"></div>
                    <button
                    onClick={() => {
                        handleLogout();
                        setIsSheetOpen(false);
                    }}
                    className="flex items-center gap-3 p-2 rounded-md transition-colors hover:bg-secondary text-foreground/80 text-left"
                    >
                    <LogOut className="h-5 w-5" />
                    <span>Log Out</span>
                    </button>
                </>
            ) : (
                <>
                {/* Show login/signup if not logged in */}
                <Link href="/student/login" onClick={() => setIsSheetOpen(false)} className="p-2 rounded-md transition-colors hover:bg-secondary text-foreground/80">Log In</Link>
                <Link href="/student/signup" onClick={() => setIsSheetOpen(false)} className="p-2 rounded-md transition-colors hover:bg-secondary text-foreground/80">Sign Up</Link>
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
  const [userType, setUserType] = useState<'student' | 'instructor' | null>(null);
  const [isAuthLoading, setIsAuthLoading] = useState(true);
  const [isSheetOpen, setIsSheetOpen] = useState(false);
  const router = useRouter();

  useEffect(() => {
    setIsAuthLoading(true);
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      if (currentUser) {
        const type = localStorage.getItem(`userType_${currentUser.uid}`);
        setUserType(type === 'instructor' ? 'instructor' : 'student');
      } else {
        setUserType(null);
      }
      setIsAuthLoading(false);
    });
    return () => unsubscribe();
  }, []);

  const handleLogout = async () => {
    try {
        const uid = auth.currentUser?.uid;
        await signOut(auth);
        if (uid) {
            localStorage.removeItem(`userType_${uid}`);
        }
        router.push('/');
    } catch (error) {
        console.error("Logout Error:", error);
    }
  };
  
  const isLoggedIn = !!user;
  const isInstructor = userType === 'instructor';
  const isStudent = userType === 'student';

  const AuthContent = () => {
    if (isAuthLoading) {
        return <Loader2 className="h-5 w-5 animate-spin" />;
    }
    
    if (isLoggedIn) {
        const unreadCount = mockNotifications.filter(n => !n.read).length;
        return (
            <div className="flex items-center gap-2">
                <Popover>
                    <PopoverTrigger asChild>
                        <Button variant="ghost" size="icon" className="relative">
                            <Bell />
                            {unreadCount > 0 && (
                                <span className="absolute top-1 right-1 flex h-3 w-3">
                                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
                                    <span className="relative inline-flex rounded-full h-3 w-3 bg-primary"></span>
                                </span>
                            )}
                        </Button>
                    </PopoverTrigger>
                    <PopoverContent align="end" className="w-80 p-0">
                       <div className="p-4 border-b">
                            <h3 className="font-semibold">Notifications</h3>
                       </div>
                       <div className="divide-y">
                        {mockNotifications.map(notif => (
                            <div key={notif.id} className={cn("flex items-start gap-3 p-4", !notif.read && "bg-secondary/50")}>
                                <Avatar className="h-8 w-8 mt-1">
                                    <AvatarImage src={notif.avatar} />
                                    <AvatarFallback><CheckCircle /></AvatarFallback>
                                </Avatar>
                                <div className="flex-1">
                                    <p className="font-medium text-sm">{notif.title}</p>
                                    <p className="text-xs text-muted-foreground">{notif.description}</p>
                                </div>
                                <p className="text-xs text-muted-foreground">{notif.time}</p>
                            </div>
                        ))}
                       </div>
                       <div className="p-2 text-center border-t">
                            <Button variant="link" size="sm" asChild>
                                <Link href="#">View all notifications</Link>
                            </Button>
                       </div>
                    </PopoverContent>
                </Popover>

                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button variant="ghost">
                      My Account
                      <ChevronDown className="ml-2 h-4 w-4" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end">
                    <DropdownMenuLabel>Welcome!</DropdownMenuLabel>
                    <DropdownMenuSeparator />
                    {isInstructor && (
                      <DropdownMenuItem asChild>
                        <Link href="/instructor/dashboard">
                          <LayoutDashboard className="mr-2 h-4 w-4" />
                          <span>Instructor Dashboard</span>
                        </Link>
                      </DropdownMenuItem>
                    )}
                    {isStudent && (
                      <DropdownMenuItem asChild>
                        <Link href="/student/dashboard">
                          <LayoutDashboard className="mr-2 h-4 w-4" />
                          <span>Student Dashboard</span>
                        </Link>
                      </DropdownMenuItem>
                    )}
                    <DropdownMenuItem asChild>
                       <Link href={isInstructor ? "/instructor/dashboard/settings" : "/student/dashboard/profile"}>
                        <User className="mr-2 h-4 w-4" />
                        <span>My Profile</span>
                      </Link>
                    </DropdownMenuItem>
                     <DropdownMenuSeparator />
                     <DropdownMenuItem onClick={handleLogout}>
                        <LogOut className="mr-2 h-4 w-4" />
                        <span>Log Out</span>
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
            </div>
        );
    }

    return (
        <>
            <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <Button variant="ghost">Log In</Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
                <DropdownMenuItem asChild>
                <Link href="/student/login">Log in as Student</Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                    <Link href="/instructor/login">Log in as Instructor</Link>
                </DropdownMenuItem>
                <DropdownMenuSeparator />
                <DropdownMenuItem asChild>
                <Link href="/admin/dashboard">Admin Dashboard</Link>
                </DropdownMenuItem>
            </DropdownMenuContent>
            </DropdownMenu>

            <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <Button>Sign Up</Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
                <DropdownMenuItem asChild>
                <Link href="/student/signup">Sign up as Student</Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                <Link href="/instructor/signup">Sign up as Instructor</Link>
                </DropdownMenuItem>
            </DropdownMenuContent>
            </DropdownMenu>
        </>
    );
  };

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border/40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-14 max-w-screen-2xl items-center">
        {/* Desktop Nav */}
        <div className="mr-4 hidden md:flex">
          <Link href="/" className="mr-6 flex items-center space-x-2">
            <GraduationCap className="h-6 w-6 text-primary" />
            <span className="hidden font-bold sm:inline-block font-headline">
              Ten-Ten Tutor
            </span>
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
              isStudent={isStudent}
              isInstructor={isInstructor}
              handleLogout={handleLogout}
           />
           <Link href="/" className="flex items-center space-x-2">
            <GraduationCap className="h-6 w-6 text-primary" />
             <span className="font-bold sm:inline-block font-headline">
              Ten-Ten Tutor
            </span>
          </Link>
        </div>

        <div className="flex flex-1 items-center justify-end space-x-2">
          <AuthContent />
        </div>
      </div>
    </header>
  );
}
