// src/app/admin/dashboard/page.tsx
"use client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { Users, BookCopy, ArrowRight, CalendarCheck, Layers } from "lucide-react";

export default function AdminDashboardPage() {
  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-3xl font-bold font-headline">Admin Dashboard</h1>
        <p className="text-muted-foreground mt-1">Manage your platform's content and users.</p>
      </div>

      <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="font-headline">Manage Instructors</CardTitle>
              <Users className="h-6 w-6 text-muted-foreground" />
            </div>
            <CardDescription>Add, view, and edit instructor profiles.</CardDescription>
          </CardHeader>
          <CardContent>
            <Button asChild>
              <Link href="/admin/dashboard/instructors">Go to Instructors <ArrowRight className="ml-2" /></Link>
            </Button>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="font-headline">Manage Courses</CardTitle>
              <BookCopy className="h-6 w-6 text-muted-foreground" />
            </div>
            <CardDescription>Create, edit, and manage all courses on the platform.</CardDescription>
          </CardHeader>
          <CardContent>
            <Button asChild>
              <Link href="/admin/dashboard/courses">Go to Courses <ArrowRight className="ml-2" /></Link>
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="font-headline">Manage Events</CardTitle>
              <CalendarCheck className="h-6 w-6 text-muted-foreground" />
            </div>
            <CardDescription>Create, edit, and manage all community events.</CardDescription>
          </CardHeader>
          <CardContent>
            <Button asChild>
              <Link href="/admin/dashboard/events">Go to Events <ArrowRight className="ml-2" /></Link>
            </Button>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle className="font-headline">Manage Taxonomy</CardTitle>
              <Layers className="h-6 w-6 text-muted-foreground" />
            </div>
            <CardDescription>Manage course categories, departments, and subjects.</CardDescription>
          </CardHeader>
          <CardContent>
            <Button asChild>
              <Link href="/admin/dashboard/taxonomy">Go to Taxonomy <ArrowRight className="ml-2" /></Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
