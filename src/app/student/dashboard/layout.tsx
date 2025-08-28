// src/app/student/dashboard/layout.tsx
import { SidebarProvider, Sidebar, SidebarMenu, SidebarMenuItem, SidebarMenuButton, SidebarInset, SidebarFooter } from "@/components/ui/sidebar";
import { Home, User, BookCopy, Calendar, DollarSign, Video, ArrowLeft, Settings, CalendarPlus, Bell } from "lucide-react";
import Link from "next/link";

export default function StudentDashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <SidebarProvider defaultOpen={true}>
      <div className="flex min-h-screen">
        <Sidebar collapsible="icon" className="hidden md:block pt-14">
          <div className="flex flex-col h-full">
            <SidebarMenu className="flex-grow">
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
                <SidebarMenuButton asChild tooltip="My Schedule">
                  <Link href="/student/dashboard/schedule"><Calendar /><span>My Schedule</span></Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
              <SidebarMenuItem>
                <SidebarMenuButton asChild tooltip="Notifications">
                  <Link href="/notifications"><Bell /><span>Notifications</span></Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
              <SidebarMenuItem>
                <SidebarMenuButton asChild tooltip="Settings">
                  <Link href="/student/dashboard/settings"><Settings /><span>Settings</span></Link>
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
