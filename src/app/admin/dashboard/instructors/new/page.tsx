// src/app/admin/dashboard/instructors/new/page.tsx
"use client";

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { useForm, type SubmitHandler } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { useToast } from '@/hooks/use-toast';
import { Loader2 } from 'lucide-react';
import { createInstructor } from '@/lib/instructorService';

const formSchema = z.object({
  name: z.string().min(2, "Please enter the instructor's name."),
  email: z.string().email("Please enter a valid email address."),
  bio: z.string().min(20, "Bio must be at least 20 characters."),
  subjects: z.string().min(3, "Enter at least one subject."),
  qualifications: z.string().min(5, "Enter at least one qualification."),
});

type FormValues = z.infer<typeof formSchema>;

export default function NewInstructorPage() {
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const { toast } = useToast();
  const router = useRouter();

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: { name: "", email: "", bio: "", subjects: "", qualifications: "" },
  });

  const onSubmit: SubmitHandler<FormValues> = async (data) => {
    setIsLoading(true);
    
    try {
      // In a real app, you might use a server-side function to create the auth user
      // without exposing a password flow. Here, we're just creating the profile.
      // We will use the email as a temporary UID for now, but this should be 
      // replaced with a real UID from Firebase Auth.
      const tempId = data.email.replace(/[@.]/g, '-');
      
      const profileData = {
          ...data,
          subjects: data.subjects.split(",").map(s => s.trim()),
          qualifications: data.qualifications.split(",").map(q => q.trim()),
      };
      
      await createInstructor(tempId, profileData);

      toast({
        title: "Instructor Profile Created!",
        description: `A profile for ${data.name} has been created. They will need to sign up with the email ${data.email} to claim this profile.`,
      });
      router.push('/admin/dashboard/instructors');

    } catch (error: any) {
        toast({
            title: "Creation Failed",
            description: "An unexpected error occurred.",
            variant: "destructive",
        });
    } finally {
        setIsLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto">
      <h1 className="text-3xl font-bold font-headline mb-6">Add New Instructor</h1>
      <Card>
        <CardHeader>
          <CardTitle>Instructor Profile</CardTitle>
          <CardDescription>Create a new instructor profile. The instructor will need to sign up with the same email to claim this profile and access their dashboard.</CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
               <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Full Name</FormLabel>
                    <FormControl><Input placeholder="e.g., Jane Doe" {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="email"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Email Address</FormLabel>
                    <FormControl><Input type="email" placeholder="instructor@example.com" {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
               <FormField
                control={form.control}
                name="bio"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Bio</FormLabel>
                    <FormControl><Textarea placeholder="A brief bio about the instructor..." {...field} /></FormControl>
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
                    <FormControl><Input placeholder="SAT Math, IGCSE Physics" {...field} /></FormControl>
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
                    <FormControl><Input placeholder="PhD in Physics, 10+ years tutoring" {...field} /></FormControl>
                     <FormDescription>Separate qualifications with a comma.</FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <div className="flex justify-end">
                <Button type="submit" disabled={isLoading}>
                    {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                    Create Instructor Profile
                </Button>
              </div>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  );
}
