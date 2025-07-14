// src/app/instructor/dashboard/profile/page.tsx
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
import { instructors } from "@/lib/mock-data";
import { Loader2 } from "lucide-react";
import { useState } from "react";

const profileFormSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters."),
  bio: z.string().min(20, "Bio must be at least 20 characters."),
  subjects: z.string().min(3, "Enter at least one subject."),
  qualifications: z.string().min(5, "Enter at least one qualification."),
});

type ProfileFormValues = z.infer<typeof profileFormSchema>;

// For demonstration, we'll manage the profile of the first instructor.
const instructorToEdit = instructors[0];

export default function ProfilePage() {
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();
  
  const form = useForm<ProfileFormValues>({
    resolver: zodResolver(profileFormSchema),
    defaultValues: {
      name: instructorToEdit.name,
      bio: instructorToEdit.bio,
      subjects: instructorToEdit.subjects.join(", "),
      qualifications: instructorToEdit.qualifications.join(", "),
    },
  });

  const onSubmit: SubmitHandler<ProfileFormValues> = async (data) => {
    setIsLoading(true);
    // In a real app, you'd send this data to your backend.
    console.log("Updating profile:", data);
    
    // Simulate API call
    await new Promise(resolve => setTimeout(resolve, 1000));

    // Update mock data for this session
    instructorToEdit.name = data.name;
    instructorToEdit.bio = data.bio;
    instructorToEdit.subjects = data.subjects.split(",").map(s => s.trim());
    instructorToEdit.qualifications = data.qualifications.split(",").map(q => q.trim());
    
    setIsLoading(false);
    toast({
      title: "Profile Updated!",
      description: "Your changes have been saved successfully.",
    });
  };

  return (
    <div className="space-y-6 max-w-2xl mx-auto">
      <div>
        <h1 className="text-3xl font-bold font-headline">My Profile</h1>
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
              <Button type="submit" disabled={isLoading}>
                {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Save Changes
              </Button>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  );
}
