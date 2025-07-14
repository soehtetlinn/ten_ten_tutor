// src/app/instructor/dashboard/page.tsx
"use client";

import * as React from 'react';
import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { User, BookCopy, Calendar, ArrowRight, FileText, UserCheck, Video, Rocket, Loader2 } from "lucide-react";
import { useToast } from '@/hooks/use-toast';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';

const steps = [
    { id: 'application', title: 'Application', icon: FileText },
    { id: 'approval', title: 'Approval', icon: UserCheck },
    { id: 'training', title: 'Training', icon: Video },
    { id: 'create-course', title: 'First Course', icon: Rocket },
];

const OnboardingFlow = ({ onOnboardingComplete }: { onOnboardingComplete: () => void }) => {
    const [currentStep, setCurrentStep] = useState('application');
    const [applicationStatus, setApplicationStatus] = useState<'pending' | 'approved'>('pending');
    const [isLoading, setIsLoading] = useState(false);
    const { toast } = useToast();

    const handleApplicationSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        await new Promise(resolve => setTimeout(resolve, 1500));
        setIsLoading(false);
        setCurrentStep('approval');
        toast({ title: 'Application Submitted!', description: 'We will review your application and get back to you.' });
    };
    
    const handleSimulateApproval = () => {
        setApplicationStatus('approved');
        toast({ title: 'Congratulations!', description: 'Your application has been approved.' });
    };

    const handleGoToDashboard = () => {
      onOnboardingComplete();
    }

    const renderStepContent = () => {
        switch (currentStep) {
            case 'application':
                return (
                    <form onSubmit={handleApplicationSubmit} className="space-y-6">
                        <div className="space-y-2">
                            <Label htmlFor="experience">Why do you want to be a tutor at Ten-Ten Tutor?</Label>
                            <Textarea id="experience" placeholder="Share your motivation and teaching philosophy..." required className="min-h-32" />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="subjects">What subjects are you most qualified to teach?</Label>
                            <Input id="subjects" placeholder="e.g., SAT Math, IELTS Writing, HSK Level 4" required />
                        </div>
                        <div className="space-y-2">
                            <Label htmlFor="linkedin">Link to your LinkedIn profile or resume (optional)</Label>
                            <Input id="linkedin" placeholder="https://linkedin.com/in/your-profile" />
                        </div>
                        <Button type="submit" className="w-full" disabled={isLoading}>
                            {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                            Submit Application
                        </Button>
                    </form>
                );
            case 'approval':
                return (
                    <div className="text-center">
                        {applicationStatus === 'pending' ? (
                            <>
                                <p className="text-muted-foreground mb-4">Your application is under review. This usually takes 2-3 business days. We'll notify you via email once a decision has been made.</p>
                                <Button onClick={handleSimulateApproval}>Simulate Approval (For Demo)</Button>
                            </>
                        ) : (
                            <>
                                <p className="text-green-600 dark:text-green-400 font-semibold mb-4">You're approved! Welcome to the team.</p>
                                <Button onClick={() => setCurrentStep('training')}>Start Onboarding Training</Button>
                            </>
                        )}
                    </div>
                );
            case 'training':
                return (
                    <div className="space-y-6">
                        <p className="text-muted-foreground">Please watch these short videos to understand our platform, teaching standards, and payment process.</p>
                        <div className="aspect-video bg-muted rounded-lg flex items-center justify-center">
                            <p className="text-muted-foreground">[Training Video 1: Platform Overview]</p>
                        </div>
                        <div className="aspect-video bg-muted rounded-lg flex items-center justify-center">
                             <p className="text-muted-foreground">[Training Video 2: Best Practices]</p>
                        </div>
                        <Button className="w-full" onClick={() => setCurrentStep('create-course')}>I've Completed the Training</Button>
                    </div>
                );
            case 'create-course':
                 return (
                    <div className="text-center">
                        <p className="text-muted-foreground mb-4">You're all set! The final step is to create your first course offering. This will make your profile visible to students.</p>
                        <Button onClick={handleGoToDashboard}>Create Your First Course</Button>
                    </div>
                );
            default:
                return null;
        }
    };

    const currentStepIndex = steps.findIndex(s => s.id === currentStep);

    return (
        <div className="max-w-3xl mx-auto">
            <div className="mb-12">
                <h1 className="text-center text-3xl font-bold font-headline mb-2">Instructor Onboarding</h1>
                <p className="text-center text-muted-foreground">Follow these steps to get your instructor profile live.</p>
            </div>

            <div className="flex items-center justify-center mb-12">
                {steps.map((step, index) => (
                    <React.Fragment key={step.id}>
                        <div className="flex flex-col items-center">
                            <div className={`flex items-center justify-center w-12 h-12 rounded-full border-2 ${index <= currentStepIndex ? 'bg-primary border-primary text-primary-foreground' : 'bg-muted border-border'}`}>
                                <step.icon className="w-6 h-6" />
                            </div>
                            <p className={`mt-2 text-sm font-semibold ${index <= currentStepIndex ? 'text-primary' : 'text-muted-foreground'}`}>{step.title}</p>
                        </div>
                        {index < steps.length - 1 && (
                            <div className={`flex-1 h-1 mx-4 rounded ${index < currentStepIndex ? 'bg-primary' : 'bg-border'}`}></div>
                        )}
                    </React.Fragment>
                ))}
            </div>

            <Card>
                <CardHeader>
                    <CardTitle className="font-headline text-2xl">{steps[currentStepIndex].title}</CardTitle>
                    <CardDescription>
                        {
                            {
                                'application': 'Tell us a bit about yourself and your qualifications.',
                                'approval': 'We need to verify your application before you can proceed.',
                                'training': 'Learn how to succeed on the Ten-Ten Tutor platform.',
                                'create-course': "Let's get your first course set up and ready for students."
                            }[currentStep]
                        }
                    </CardDescription>
                </CardHeader>
                <CardContent>
                    {renderStepContent()}
                </CardContent>
            </Card>
        </div>
    );
};


const DashboardContent = () => (
  <div className="space-y-8">
    <div>
      <h1 className="text-3xl font-bold font-headline">Instructor Dashboard</h1>
      <p className="text-muted-foreground mt-1">Welcome back! Here's your mission control.</p>
    </div>

    <div className="grid md:grid-cols-3 gap-6">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="font-headline">My Profile</CardTitle>
            <User className="h-6 w-6 text-muted-foreground" />
          </div>
          <CardDescription>Keep your public instructor profile up-to-date.</CardDescription>
        </CardHeader>
        <CardContent>
          <Button asChild>
            <Link href="/instructor/dashboard/profile">Edit Profile <ArrowRight className="ml-2" /></Link>
          </Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
              <CardTitle className="font-headline">My Courses</CardTitle>
              <BookCopy className="h-6 w-6 text-muted-foreground" />
          </div>
          <CardDescription>Manage your course offerings and add new ones.</CardDescription>
        </CardHeader>
        <CardContent>
          <Button asChild>
            <Link href="/instructor/dashboard/courses">Manage Courses <ArrowRight className="ml-2" /></Link>
          </Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
           <div className="flex items-center justify-between">
              <CardTitle className="font-headline">My Availability</CardTitle>
              <Calendar className="h-6 w-6 text-muted-foreground" />
          </div>
          <CardDescription>Set your teaching schedule for students to book.</CardDescription>
        </CardHeader>
        <CardContent>
          <Button asChild>
            <Link href="/instructor/dashboard/availability">Set Availability <ArrowRight className="ml-2" /></Link>
          </Button>
        </CardContent>
      </Card>
    </div>
  </div>
);

const OnboardingSkeleton = () => (
    <div className="max-w-3xl mx-auto">
        <div className="mb-12 space-y-2">
            <Skeleton className="h-8 w-1/2 mx-auto" />
            <Skeleton className="h-5 w-3/4 mx-auto" />
        </div>
        <div className="flex items-center justify-center mb-12">
            <Skeleton className="h-12 w-12 rounded-full" />
            <Skeleton className="h-1 flex-1 mx-4" />
            <Skeleton className="h-12 w-12 rounded-full" />
            <Skeleton className="h-1 flex-1 mx-4" />
            <Skeleton className="h-12 w-12 rounded-full" />
            <Skeleton className="h-1 flex-1 mx-4" />
            <Skeleton className="h-12 w-12 rounded-full" />
        </div>
        <Card>
            <CardHeader>
                <Skeleton className="h-7 w-1/4" />
                <Skeleton className="h-4 w-1/2" />
            </CardHeader>
            <CardContent>
                <Skeleton className="h-32 w-full" />
            </CardContent>
        </Card>
    </div>
);


export default function InstructorDashboardPage() {
  const [isOnboardingComplete, setIsOnboardingComplete] = useState<boolean | null>(null);

  useEffect(() => {
    // Client-side only check
    const onboardingStatus = localStorage.getItem('onboardingComplete') === 'true';
    setIsOnboardingComplete(onboardingStatus);
  }, []);

  const handleOnboardingComplete = () => {
    localStorage.setItem('onboardingComplete', 'true');
    setIsOnboardingComplete(true);
  };
  
  // Render a skeleton or loading state until the client-side check is complete
  if (isOnboardingComplete === null) {
    return <OnboardingSkeleton />;
  }

  if (!isOnboardingComplete) {
    return <OnboardingFlow onOnboardingComplete={handleOnboardingComplete} />;
  }

  return <DashboardContent />;
}
