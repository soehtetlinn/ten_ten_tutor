// src/app/instructor/dashboard/layout.tsx
import { SidebarProvider, Sidebar, SidebarMenu, SidebarMenuItem, SidebarMenuButton, SidebarInset, SidebarFooter } from "@/components/ui/sidebar";
import { Home, User, BookCopy, Calendar, DollarSign, Video, ArrowLeft, Settings, CalendarPlus } from "lucide-react";
import Link from "next/link";

export default function InstructorDashboardLayout({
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
                  <Link href="/instructor/dashboard"><Home /><span>Dashboard</span></Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
              <SidebarMenuItem>
                <SidebarMenuButton asChild tooltip="My Courses">
                  <Link href="/instructor/dashboard/courses"><BookCopy /><span>My Courses</span></Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
              <SidebarMenuItem>
                <SidebarMenuButton asChild tooltip="My Training">
                  <Link href="/instructor/dashboard/training"><Video /><span>My Training</span></Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
              <SidebarMenuItem>
                <SidebarMenuButton asChild tooltip="My Availability">
                  <Link href="/instructor/dashboard/availability"><Calendar /><span>My Availability</span></Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
              <SidebarMenuItem>
                <SidebarMenuButton asChild tooltip="My Earnings">
                  <Link href="/instructor/dashboard/earnings"><DollarSign /><span>My Earnings</span></Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
               <SidebarMenuItem>
                <SidebarMenuButton asChild tooltip="Post an Event">
                  <Link href="/events/new"><CalendarPlus /><span>Post an Event</span></Link>
                </SidebarMenuButton>
              </SidebarMenuItem>
              <SidebarMenuItem>
                <SidebarMenuButton asChild tooltip="Settings">
                  <Link href="/instructor/dashboard/settings"><Settings /><span>Settings</span></Link>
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
