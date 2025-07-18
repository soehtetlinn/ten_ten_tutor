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
import { Menu, GraduationCap, LayoutDashboard, User, LogOut, ChevronDown, BookCopy, Calendar, MessageSquare, Award, Video, DollarSign, Settings } from "lucide-react";
import { onAuthStateChanged, signOut, type User as FirebaseUser } from "firebase/auth";
import { auth } from "@/lib/firebase";

const navLinks = [
  { href: "/", label: "Home" },
  { href: "/courses", label: "Browse Courses" },
  { href: "/teachers", label: "Find a Teacher" },
];

const studentDashboardLinks = [
    { href: "/student/dashboard", label: "Dashboard", icon: LayoutDashboard },
    { href: "/student/dashboard/my-courses", label: "My Courses", icon: BookCopy },
    { href: "/student/dashboard/calendar", label: "My Calendar", icon: Calendar },
    { href: "/student/dashboard/chat", label: "Chat", icon: MessageSquare },
    { href: "/student/dashboard/rewards", label: "Rewards", icon: Award },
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

// A simple (and not very secure) way to guess the user type from email.
// In a real app, this would be a custom claim in the Firebase token.
function getUserTypeFromEmail(email: string | null): 'student' | 'instructor' | null {
    if (!email) return null;
    // For this app, we'll assume instructor emails are from a specific domain
    // or we can use another heuristic. A simple placeholder logic:
    if (email.includes('instructor')) { // This is just a demo placeholder
        return 'instructor';
    }
    return 'student';
}


export default function Header() {
  const [user, setUser] = useState<FirebaseUser | null>(null);
  const [userType, setUserType] = useState<'student' | 'instructor' | null>(null);
  const [isSheetOpen, setIsSheetOpen] = useState(false);
  const router = useRouter();

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      if (currentUser) {
        // This is a temporary way to distinguish user types for the UI.
        // A robust solution uses Firebase Custom Claims.
        const type = localStorage.getItem(`userType_${currentUser.uid}`);
        if(type === 'instructor') {
          setUserType('instructor');
        } else {
          setUserType('student');
        }
      } else {
        setUserType(null);
      }
    });

    // Cleanup subscription on unmount
    return () => unsubscribe();
  }, []);

  const handleLogout = async () => {
    try {
        await signOut(auth);
        // Clear any user-specific local storage if needed
        if (user) {
            localStorage.removeItem(`userType_${user.uid}`);
        }
        router.push('/');
        router.refresh();
    } catch (error) {
        console.error("Logout Error:", error);
    }
  };
  
  const isLoggedIn = !!user;
  const isInstructor = userType === 'instructor';
  const isStudent = userType === 'student';

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border/40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container flex h-14 max-w-screen-2xl items-center">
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

        <div className="flex items-center md:hidden">
           <Sheet open={isSheetOpen} onOpenChange={setIsSheetOpen}>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" className="mr-2">
                <Menu className="h-5 w-5" />
                <span className="sr-only">Toggle Menu</span>
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="pr-0">
              <SheetHeader className="p-6 text-left">
                  <SheetTitle>
                    <Link href="/" onClick={() => setIsSheetOpen(false)}>
                      <div className="flex items-center space-x-2">
                        <GraduationCap className="h-6 w-6 text-primary" />
                        <span className="font-bold font-headline">Ten-Ten Tutor</span>
                      </div>
                    </Link>
                  </SheetTitle>
              </SheetHeader>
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
                
                {isLoggedIn && isStudent && (
                    <>
                        <div className="my-2 border-b"></div>
                        <p className="px-2 text-sm font-semibold text-muted-foreground">My Dashboard</p>
                        {studentDashboardLinks.map((link) => (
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
                )}
                 {isLoggedIn && isInstructor && (
                    <>
                        <div className="my-2 border-b"></div>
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
                )}
              </nav>
            </SheetContent>
          </Sheet>
           <Link href="/" className="flex items-center space-x-2">
            <GraduationCap className="h-6 w-6 text-primary" />
             <span className="font-bold sm:inline-block font-headline">
              Ten-Ten Tutor
            </span>
          </Link>
        </div>

        <div className="flex flex-1 items-center justify-end space-x-2">
          {isLoggedIn ? (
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
          ) : (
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
          )}
        </div>
      </div>
    </header>
  );
}
