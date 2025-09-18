// src/app/admin/dashboard/layout.tsx
"use client";

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { onAuthStateChanged, type User } from 'firebase/auth';
import { auth } from '@/lib/firebase';
import { SidebarProvider, Sidebar, SidebarMenu, SidebarMenuItem, SidebarMenuButton, SidebarInset, SidebarFooter } from "@/components/ui/sidebar";
import { Home, Users, BookCopy, ArrowLeft, CalendarCheck, Loader2 } from "lucide-react";
import Link from "next/link";
import { useToast } from '@/hooks/use-toast';

// In a production app, you'd want a more robust way to manage admin roles,
// like Firebase custom claims. For this prototype, we'll use an env variable.
const ADMIN_EMAILS = (process.env.NEXT_PUBLIC_ADMIN_EMAILS || 'admin@example.com').split(',');

export default function AdminDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isAuthorized, setIsAuthorized] = useState(false);
  const router = useRouter();
  const { toast } = useToast();

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      if (currentUser) {
        setUser(currentUser);
        // Check if the logged-in user is an admin
        if (ADMIN_EMAILS.includes(currentUser.email || '')) {
          setIsAuthorized(true);
        } else {
          setIsAuthorized(false);
          toast({
            title: "Access Denied",
            description: "You do not have permission to access the admin dashboard.",
            variant: "destructive",
          });
          router.replace('/'); // Redirect non-admins to the homepage
        }
      } else {
        // No user is logged in, redirect to admin login
        router.replace('/admin/login');
      }
      setIsLoading(false);
    });

    return () => unsubscribe();
  }, [router, toast]);

  if (isLoading || !isAuthorized) {
    return (
      <div className="flex h-screen w-full items-center justify-center">
        {isLoading ? <Loader2 className="h-8 w-8 animate-spin" /> : <p>Redirecting...</p>}
      </div>
    );
  }

  return (
    <SidebarProvider defaultOpen={true}>
      <div className="flex min-h-screen">
        <Sidebar collapsible="icon" className="hidden md:block pt-14">
          <div className="flex flex-col h-full">
            <SidebarMenu className="flex-grow">
              <SidebarMenuItem>
                <SidebarMenuButton asChild tooltip="Dashboard">
                  <Link href="/admin/dashboard"><Home /><span>Dashboard</span></Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
              <SidebarMenuItem>
                <SidebarMenuButton asChild tooltip="Manage Instructors">
                  <Link href="/admin/dashboard/instructors"><Users /><span>Instructors</span></Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
              <SidebarMenuItem>
                <SidebarMenuButton asChild tooltip="Manage Courses">
                  <Link href="/admin/dashboard/courses"><BookCopy /><span>Courses</span></Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
              <SidebarMenuItem>
                <SidebarMenuButton asChild tooltip="Manage Events">
                  <Link href="/admin/dashboard/events"><CalendarCheck /><span>Events</span></Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
            </SidebarMenu>
            <SidebarFooter>
              <SidebarMenu>
                  <SidebarMenuItem>
                      <SidebarMenuButton asChild tooltip="Back to Site">
                          <Link href="/"><ArrowLeft /><span>Back to Site</span></Link>
                      </SidebarMenuButton>
                  </SidebarMenuItem>
              </SidebarMenu>
            </SidebarFooter>
          </div>
        </Sidebar>
        <SidebarInset className="w-full">
            <div className="p-4 sm:p-6 md:p-8">
              {children}
            </div>
        </SidebarInset>
      </div>
    </SidebarProvider>
  );
}
