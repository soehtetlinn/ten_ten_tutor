// src/app/instructor/signup/page.tsx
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
import { Loader2, MailCheck } from 'lucide-react';

const formSchema = z.object({
  email: z.string().email("Please enter a valid email address."),
  password: z.string().min(8, "Password must be at least 8 characters long."),
  confirmPassword: z.string(),
}).refine((data) => data.password === data.confirmPassword, {
  message: "Passwords do not match",
  path: ["confirmPassword"],
});

type FormValues = z.infer<typeof formSchema>;

export default function InstructorSignUpPage() {
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isSubmitted, setIsSubmitted] = useState<boolean>(false);
  const { toast } = useToast();
  const router = useRouter();

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      email: "",
      password: "",
      confirmPassword: "",
    },
  });

  const onSubmit: SubmitHandler<FormValues> = async (data) => {
    setIsLoading(true);
    // Simulate API call for account creation
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    console.log("Creating instructor account:", data.email);
    
    setIsLoading(false);
    setIsSubmitted(true);
    toast({
      title: "Account Created!",
      description: "Please check your email to confirm your account.",
    });

    // In a real app, you would wait for email confirmation.
    // For this demo, we'll redirect to the onboarding flow after a delay.
    setTimeout(() => {
        router.push('/instructor/onboarding');
    }, 3000)
  };

  if (isSubmitted) {
    return (
       <div className="container max-w-lg py-20 text-center">
            <Card>
                <CardHeader>
                    <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-green-100 dark:bg-green-900/50">
                        <MailCheck className="h-6 w-6 text-green-600 dark:text-green-400" />
                    </div>
                    <CardTitle className="mt-4 font-headline">Confirm Your Email</CardTitle>
                    <CardDescription>
                        We've sent a confirmation link to <span className="font-semibold text-primary">{form.getValues('email')}</span>. Please check your inbox and follow the instructions to activate your account.
                    </CardDescription>
                </CardHeader>
                <CardContent>
                   <p className="text-sm text-muted-foreground">Redirecting to onboarding...</p>
                </CardContent>
            </Card>
       </div>
    )
  }

  return (
    <div className="container max-w-lg py-20">
       <Card>
          <CardHeader className="text-center">
            <CardTitle className="font-headline text-3xl">Become an Instructor</CardTitle>
            <CardDescription>Create your account to start the application process.</CardDescription>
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
                <FormField
                  control={form.control}
                  name="confirmPassword"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Re-type Password</FormLabel>
                      <FormControl><Input type="password" placeholder="••••••••" {...field} /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <Button type="submit" disabled={isLoading} className="w-full">
                  {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  Create Account
                </Button>
              </form>
            </Form>
             <p className="mt-6 text-center text-sm text-muted-foreground">
                Already have an account? <Link href="#" className="font-semibold text-primary hover:underline">Log In</Link>
            </p>
          </CardContent>
        </Card>
    </div>
  );
}
