// src/app/instructor/dashboard/layout.tsx
import { SidebarProvider, Sidebar, SidebarMenu, SidebarMenuItem, SidebarMenuButton, SidebarInset, SidebarTrigger, SidebarHeader } from "@/components/ui/sidebar";
import { Home, User, BookCopy, Calendar, GraduationCap } from "lucide-react";
import Link from "next/link";

export default function InstructorDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <SidebarProvider>
      <div className="flex min-h-[calc(100vh_-_3.5rem)]">
        <Sidebar collapsible="icon" className="hidden md:block">
          <SidebarHeader>
             <Link href="/" className="flex items-center space-x-2">
                <GraduationCap className="h-6 w-6 text-primary" />
             </Link>
          </SidebarHeader>
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton asChild tooltip="Dashboard">
                <Link href="/instructor/dashboard"><Home /></Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
            <SidebarMenuItem>
              <SidebarMenuButton asChild tooltip="My Profile">
                <Link href="/instructor/dashboard/profile"><User /></Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
            <SidebarMenuItem>
              <SidebarMenuButton asChild tooltip="My Courses">
                <Link href="/instructor/dashboard/courses"><BookCopy /></Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
            <SidebarMenuItem>
              <SidebarMenuButton asChild tooltip="My Availability">
                <Link href="/instructor/dashboard/availability"><Calendar /></Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </Sidebar>
        <SidebarInset className="w-full">
            <header className="flex items-center gap-4 border-b p-4 h-14 md:hidden">
              <SidebarTrigger />
              <Link href="/instructor/dashboard" className="font-headline font-bold">Instructor Dashboard</Link>
            </header>
            <div className="p-4 md:p-8">
              {children}
            </div>
        </SidebarInset>
      </div>
    </SidebarProvider>
  );
}