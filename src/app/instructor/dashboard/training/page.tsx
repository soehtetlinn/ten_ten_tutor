// src/app/instructor/dashboard/training/page.tsx
"use client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { CheckCircle, PlayCircle } from 'lucide-react';

const trainingModules = [
  {
    title: "Platform Overview",
    description: "Learn how to navigate your dashboard, manage courses, and schedule sessions.",
    duration: "8 minutes",
    completed: true,
  },
  {
    title: "Best Practices for Online Teaching",
    description: "Tips and tricks for engaging students in a virtual environment.",
    duration: "15 minutes",
    completed: true,
  },
  {
    title: "Understanding the Payout System",
    description: "A detailed walkthrough of how earnings are calculated and paid out.",
    duration: "5 minutes",
    completed: false,
  },
  {
    title: "Using AI Tools to Build Your Course",
    description: "Learn how to leverage AI to generate descriptions and suggest tags.",
    duration: "7 minutes",
    completed: false,
  }
];

export default function TrainingPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold font-headline">My Training</h1>
        <p className="text-muted-foreground mt-1">Get up to speed with these resources to help you succeed on the platform.</p>
      </div>
      
      <Card>
        <CardHeader>
            <CardTitle>Onboarding Modules</CardTitle>
            <CardDescription>Complete these modules to unlock all platform features.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {trainingModules.map((module, index) => (
            <div key={index} className="flex flex-col sm:flex-row items-start gap-4 p-4 border rounded-lg bg-card hover:bg-secondary/50">
                <div className="flex-grow">
                    <h3 className="font-semibold">{module.title}</h3>
                    <p className="text-sm text-muted-foreground mt-1">{module.description}</p>
                    <p className="text-xs text-muted-foreground mt-2">{module.duration}</p>
                </div>
                <div className="w-full sm:w-auto flex-shrink-0">
                    {module.completed ? (
                        <div className="flex items-center justify-center gap-2 text-green-500 font-semibold p-2 rounded-md bg-green-500/10">
                            <CheckCircle size={16} />
                            <span>Completed</span>
                        </div>
                    ) : (
                        <Button className="w-full">
                            <PlayCircle size={16} className="mr-2" />
                            Watch Video
                        </Button>
                    )}
                </div>
            </div>
          ))}
        </CardContent>
      </Card>
    </div>
  );
}
