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
import { ScrollArea } from '@/components/ui/scroll-area';
import { courseTagsByCategory } from '@/lib/course-categories';
import { Checkbox } from '@/components/ui/checkbox';
import { createUserWithEmailAndPassword, signInWithCredential, EmailAuthProvider } from 'firebase/auth';
import { auth } from '@/lib/firebase';

const formSchema = z.object({
  name: z.string().min(2, "Please enter the instructor's name."),
  email: z.string().email("Please enter a valid email address."),
  password: z.string().min(8, "Password must be at least 8 characters long."),
  bio: z.string().min(20, "Bio must be at least 20 characters."),
  subjects: z.array(z.string()).refine(value => value.some(item => item), {
    message: "You have to select at least one subject.",
  }),
  qualifications: z.string().min(5, "Enter at least one qualification."),
});

type FormValues = z.infer<typeof formSchema>;

export default function NewInstructorPage() {
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [subjectSearch, setSubjectSearch] = useState('');
  const { toast } = useToast();
  const router = useRouter();

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: { name: "", email: "", password: "", bio: "", subjects: [], qualifications: "" },
  });

  const onSubmit: SubmitHandler<FormValues> = async (data) => {
    setIsLoading(true);

    const adminUser = auth.currentUser;
    if (!adminUser || !adminUser.email) {
        toast({ title: "Authentication Error", description: "Admin user not found. Please log in again.", variant: "destructive" });
        setIsLoading(false);
        return;
    }

    try {
      // Create the new instructor user. This will sign the admin out.
      const userCredential = await createUserWithEmailAndPassword(auth, data.email, data.password);
      const newInstructorUser = userCredential.user;

      const profileData = {
          name: data.name,
          email: data.email,
          bio: data.bio,
          subjects: data.subjects,
          qualifications: data.qualifications.split(",").map(q => q.trim()),
      };
      
      await createInstructor(newInstructorUser.uid, profileData);

      toast({
        title: "Instructor Account Created!",
        description: `An account and profile for ${data.name} has been created.`,
      });
      
      // Re-authenticate the admin user. We need a password for this, which we don't have.
      // The secure way is to use a backend function. The client-side workaround is to just navigate.
      // The user will be logged in as the new instructor, but we can send them back to the dashboard,
      // where they'll be prompted to log in as admin again. This is not ideal, but it's the
      // best we can do without a backend function for user creation.
      
      // A better UX: inform the admin what happened and provide a link to log back in.
      // For now, redirecting to the instructor list is the simplest path. The layout's auth check will handle the rest.
      router.push('/admin/dashboard/instructors');

    } catch (error: any) {
        console.error("Creation Error:", error);
        let errorMessage = "An unexpected error occurred. Please check the console.";
        if (error.code === 'auth/email-already-in-use') {
            errorMessage = "This email is already in use by another account.";
        }
        
        // If an error occurred, the admin might still be logged in. If not, re-login is needed.
        if (auth.currentUser?.email !== adminUser.email) {
            // Attempt to sign the admin back in failed or wasn't possible.
            // Best to guide them to re-login.
             router.push('/admin/login');
        }

        toast({
            title: "Creation Failed",
            description: errorMessage,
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
          <CardTitle>Instructor Profile & Account</CardTitle>
          <CardDescription>Create a new instructor profile and their login credentials.</CardDescription>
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
                    <FormLabel>Login Email Address</FormLabel>
                    <FormControl><Input type="email" placeholder="instructor@example.com" {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="password"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Temporary Password</FormLabel>
                    <FormControl><Input type="password" placeholder="••••••••" {...field} /></FormControl>
                    <FormDescription>The instructor can change this after their first login.</FormDescription>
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
                  render={() => (
                      <FormItem>
                        <div className="mb-4">
                          <FormLabel>Subjects Taught</FormLabel>
                          <FormDescription>Select all subjects this instructor is qualified to teach.</FormDescription>
                        </div>
                        <Input 
                            placeholder="Search for subjects..."
                            value={subjectSearch}
                            onChange={(e) => setSubjectSearch(e.target.value)}
                            className="mb-4"
                        />
                        <ScrollArea className="h-60 w-full rounded-md border p-4">
                          <div className="space-y-4">
                            {courseTagsByCategory
                                .map(category => ({
                                  ...category,
                                  tags: category.tags.filter(tag => tag.toLowerCase().includes(subjectSearch.toLowerCase()))
                                }))
                                .filter(category => category.tags.length > 0)
                                .map((category) => (
                              <div key={category.category}>
                                <h4 className="font-semibold text-sm text-muted-foreground mb-2">{category.category}</h4>
                                <div className="grid grid-cols-2 gap-4">
                                    {category.tags.map((item) => (
                                    <FormField
                                        key={item}
                                        control={form.control}
                                        name="subjects"
                                        render={({ field }) => (
                                            <FormItem key={item} className="flex flex-row items-start space-x-3 space-y-0">
                                                <FormControl>
                                                    <Checkbox
                                                        checked={field.value?.includes(item)}
                                                        onCheckedChange={(checked) => {
                                                            return checked
                                                                ? field.onChange([...(field.value || []), item])
                                                                : field.onChange(field.value?.filter((value) => value !== item))
                                                        }}
                                                    />
                                                </FormControl>
                                                <FormLabel className="font-normal">{item}</FormLabel>
                                            </FormItem>
                                        )}
                                    />
                                    ))}
                                </div>
                              </div>
                            ))}
                          </div>
                        </ScrollArea>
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
                    Create Instructor Account
                </Button>
              </div>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  );
}
