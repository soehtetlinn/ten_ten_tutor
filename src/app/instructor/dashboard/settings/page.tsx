// src/app/instructor/dashboard/settings/page.tsx
"use client";

import { useForm, SubmitHandler } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { useToast } from "@/hooks/use-toast";
import { getInstructorById, updateInstructorProfile } from "@/lib/instructorService";
import { Loader2 } from "lucide-react";
import { useState, useEffect } from "react";
import type { Instructor } from "@/lib/types";
import { onAuthStateChanged, type User } from "firebase/auth";
import { auth } from "@/lib/firebase";
import Link from 'next/link';

const profileFormSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters."),
  bio: z.string().min(20, "Bio must be at least 20 characters."),
  subjects: z.string().min(3, "Enter at least one subject."),
  qualifications: z.string().min(5, "Enter at least one qualification."),
});

type ProfileFormValues = z.infer<typeof profileFormSchema>;

export default function SettingsPage() {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isFetchingProfile, setIsFetchingProfile] = useState(true);
  const [instructor, setInstructor] = useState<Instructor | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const { toast } = useToast();
  
  const form = useForm<ProfileFormValues>({
    resolver: zodResolver(profileFormSchema),
    defaultValues: {
      name: "",
      bio: "",
      subjects: "",
      qualifications: "",
    },
  });

  const fetchProfile = async (user: User) => {
    try {
      const fetchedInstructor = await getInstructorById(user.uid);
      if (fetchedInstructor) {
        setInstructor(fetchedInstructor);
        form.reset({
          name: fetchedInstructor.name,
          bio: fetchedInstructor.bio,
          subjects: fetchedInstructor.subjects.join(", "),
          qualifications: fetchedInstructor.qualifications.join(", "),
        });
      } else {
        setInstructor(null);
      }
    } catch (error) {
      console.error("Failed to fetch instructor", error);
      toast({ title: "Error", description: "Could not load instructor profile.", variant: "destructive" });
    }
  };

  useEffect(() => {
    const processUser = async (currentUser: User | null) => {
      setIsFetchingProfile(true);
      if (currentUser) {
        setUser(currentUser);
        await fetchProfile(currentUser);
      } else {
        setUser(null);
        setInstructor(null);
      }
      setIsFetchingProfile(false);
    };

    // First, check for an existing user synchronously
    if (auth.currentUser) {
      processUser(auth.currentUser);
    } else {
       setIsFetchingProfile(true); // Explicitly set loading to true while listener runs
    }

    // Then, set up the listener for auth state changes
    const unsubscribe = onAuthStateChanged(auth, processUser);
    
    return () => unsubscribe();
  }, [form, toast]);


  const onSubmit: SubmitHandler<ProfileFormValues> = async (data) => {
    if (!user) {
        toast({ title: "Not Authenticated", description: "You must be logged in to update your profile.", variant: "destructive" });
        return;
    }
    setIsSubmitting(true);
    
    try {
        const updatedData = {
            ...data,
            subjects: data.subjects.split(",").map(s => s.trim()),
            qualifications: data.qualifications.split(",").map(q => q.trim()),
        };
        await updateInstructorProfile(user.uid, updatedData);
        toast({
          title: "Profile Updated!",
          description: "Your changes have been saved successfully.",
        });
    } catch (error) {
        console.error("Failed to update profile", error);
        toast({ title: "Update Failed", description: "Could not save your changes.", variant: "destructive" });
    } finally {
        setIsSubmitting(false);
    }
  };

  if (isFetchingProfile) {
    return (
        <div className="flex justify-center items-center h-[calc(100vh-10rem)]">
            <Loader2 className="h-8 w-8 animate-spin" />
        </div>
    );
  }

  if (!user) {
    return (
      <div className="text-center py-20">
        <h2 className="text-2xl font-semibold">Please Log In</h2>
        <p className="mt-2 text-muted-foreground">You need to be logged in to view your profile.</p>
        <Button asChild className="mt-4">
            <Link href="/instructor/login">Go to Login</Link>
        </Button>
      </div>
    );
  }
  
  if (!instructor) {
     return (
        <div className="text-center py-20">
            <h2 className="text-2xl font-semibold">Profile Not Found</h2>
            <p className="mt-2 text-muted-foreground">We couldn't find your instructor profile. This may be because it's still being created. Please refresh in a moment.</p>
        </div>
    );
  }

  return (
    <div className="space-y-6 max-w-2xl mx-auto py-8">
      <div>
        <h1 className="text-3xl font-bold font-headline">Profile & Settings</h1>
        <p className="text-muted-foreground mt-1">This information will be displayed on your public instructor page.</p>
      </div>
      <Card>
        <CardContent className="pt-6">
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
              <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Full Name</FormLabel>
                    <FormControl><Input placeholder="Your full name" {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="bio"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>About Me</FormLabel>
                    <FormControl><Textarea placeholder="Tell students a little about yourself, your teaching style, and your experience." className="min-h-32" {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="subjects"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Subjects Taught</FormLabel>
                    <FormControl><Input placeholder="e.g., SAT Math, IGCSE Physics, Calculus" {...field} /></FormControl>
                    <FormDescription>Separate subjects with a comma.</FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="qualifications"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Qualifications</FormLabel>
                    <FormControl><Input placeholder="e.g., PhD in Physics, 10+ years of tutoring experience" {...field} /></FormControl>
                    <FormDescription>Separate qualifications with a comma.</FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <div className="flex justify-end">
                <Button type="submit" disabled={isSubmitting}>
                  {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  Save Changes
                </Button>
              </div>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  );
}
