// src/app/instructor/login/page.tsx
"use client";

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useForm, type SubmitHandler } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { useToast } from '@/hooks/use-toast';
import { Loader2 } from 'lucide-react';
import { auth } from '@/lib/firebase';
import { signInWithEmailAndPassword, signOut } from 'firebase/auth';
import { getInstructorById } from '@/lib/instructorService';

const formSchema = z.object({
  email: z.string().email("Please enter a valid email address."),
  password: z.string().min(1, "Password is required."),
});

type FormValues = z.infer<typeof formSchema>;

export default function InstructorLoginPage() {
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const { toast } = useToast();
  const router = useRouter();

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  const onSubmit: SubmitHandler<FormValues> = async (data) => {
    setIsLoading(true);
    
    try {
      const userCredential = await signInWithEmailAndPassword(auth, data.email, data.password);
      const user = userCredential.user;

      // Verify this is an instructor account
      const instructorProfile = await getInstructorById(user.uid);
      if (!instructorProfile) {
        await signOut(auth); // Sign out the user immediately
        toast({
          title: "Login Failed",
          description: "This appears to be a student account. Please log in through the student portal.",
          variant: "destructive",
        });
        setIsLoading(false);
        return;
      }
      
      // Set a flag in localStorage to indicate user type
      localStorage.setItem(`userType_${userCredential.user.uid}`, 'instructor');

      toast({
        title: "Login Successful!",
        description: "Welcome back to your dashboard.",
      });

      // Use window.location to force a full page reload, ensuring the header state is updated.
      window.location.href = '/instructor/dashboard';

    } catch (error: any) {
        console.error("Login Error:", error.code, error.message);
        let errorMessage = "An unexpected error occurred during login.";
        if (error.code) {
            switch (error.code) {
                case 'auth/invalid-credential':
                    errorMessage = "Invalid email or password. Please check your credentials and try again.";
                    break;
                case 'auth/user-not-found':
                    errorMessage = "No account found with this email. Please sign up first.";
                    break;
                case 'auth/wrong-password':
                    errorMessage = "Invalid password. Please try again.";
                    break;
                 case 'auth/too-many-requests':
                    errorMessage = "Access to this account has been temporarily disabled due to many failed login attempts. You can immediately restore it by resetting your password or you can try again later.";
                    break;
                default:
                    errorMessage = `An error occurred: ${error.message}`;
            }
        }
        toast({
            title: "Login Failed",
            description: errorMessage,
            variant: "destructive",
        });
    } finally {
        setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-1 items-center justify-center p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <CardTitle className="font-headline text-3xl">Instructor Login</CardTitle>
          <CardDescription>Enter your credentials to access your dashboard.</CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              <FormField
                control={form.control}
                name="email"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Email Address</FormLabel>
                    <FormControl><Input type="email" placeholder="you@example.com" {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
               <FormField
                control={form.control}
                name="password"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Password</FormLabel>
                    <FormControl><Input type="password" placeholder="••••••••" {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <Button type="submit" disabled={isLoading} className="w-full">
                {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Log In
              </Button>
            </form>
          </Form>
           <p className="mt-6 text-center text-sm text-muted-foreground">
              Don't have an account? <Link href="/instructor/signup" className="font-semibold text-primary hover:underline">Sign Up</Link>
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
