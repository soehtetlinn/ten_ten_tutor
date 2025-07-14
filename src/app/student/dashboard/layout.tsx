// src/app/student/dashboard/layout.tsx
import { SidebarProvider, Sidebar, SidebarMenu, SidebarMenuItem, SidebarMenuButton, SidebarInset, SidebarTrigger, SidebarHeader } from "@/components/ui/sidebar";
import { Home, User, BookCopy, MessageSquare, Award, GraduationCap, Calendar } from "lucide-react";
import Link from "next/link";

export default function StudentDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <SidebarProvider>
      <div className="flex min-h-screen">
        <Sidebar collapsible="icon" className="hidden md:block">
          <SidebarHeader>
             <Link href="/" className="flex items-center space-x-2">
                <GraduationCap className="h-6 w-6 text-primary" />
                <span className="font-bold text-lg font-headline">Ten-Ten Tutor</span>
             </Link>
          </SidebarHeader>
          <SidebarMenu>
            <SidebarMenuItem>
              <SidebarMenuButton asChild tooltip="Dashboard">
                <Link href="/student/dashboard"><Home /><span>Dashboard</span></Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
             <SidebarMenuItem>
              <SidebarMenuButton asChild tooltip="My Courses">
                <Link href="/student/dashboard/my-courses"><BookCopy /><span>My Courses</span></Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
             <SidebarMenuItem>
              <SidebarMenuButton asChild tooltip="My Calendar">
                <Link href="/student/dashboard/calendar"><Calendar /><span>My Calendar</span></Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
             <SidebarMenuItem>
              <SidebarMenuButton asChild tooltip="Chat">
                <Link href="#"><MessageSquare /><span>Chat</span></Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
            <SidebarMenuItem>
              <SidebarMenuButton asChild tooltip="Rewards">
                <Link href="#"><Award /><span>Rewards</span></Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
            <SidebarMenuItem>
              <SidebarMenuButton asChild tooltip="My Profile">
                <Link href="#"><User /><span>My Profile</span></Link>
              </SidebarMenuButton>
            </SidebarMenuItem>
          </SidebarMenu>
        </Sidebar>
        <SidebarInset className="w-full">
            <header className="flex items-center gap-4 border-b p-4 h-14">
              <SidebarTrigger />
              <Link href="/student/dashboard" className="font-headline font-bold">Student Dashboard</Link>
            </header>
            <div className="p-4 md:p-8">
              {children}
            </div>
        </SidebarInset>
      </div>
    </SidebarProvider>
  );
}
