"use client";

import { useState } from 'react';
import { useForm, type SubmitHandler } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { generateScriptAction } from './actions';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { useToast } from '@/hooks/use-toast';
import { Wand2, Loader2 } from 'lucide-react';

const formSchema = z.object({
  courseName: z.string().min(3, "Course name is required"),
  targetAudience: z.string().min(3, "Target audience is required"),
  courseDescription: z.string().min(20, "Please provide a more detailed description"),
  instructorName: z.string().min(2, "Instructor name is required"),
  uniqueSellingPoints: z.string().min(10, "List at least one selling point"),
  desiredTone: z.string().min(3, "Desired tone is required"),
});

type FormValues = z.infer<typeof formSchema>;

export default function InstructorSubmitPage() {
  const [generatedScript, setGeneratedScript] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const { toast } = useToast();

  const form = useForm<FormValues>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      courseName: "",
      targetAudience: "",
      courseDescription: "",
      instructorName: "",
      uniqueSellingPoints: "",
      desiredTone: "Friendly and professional",
    },
  });

  const onSubmit: SubmitHandler<FormValues> = async (data) => {
    setIsLoading(true);
    setGeneratedScript('');
    const result = await generateScriptAction(data);
    setIsLoading(false);

    if (result.error) {
      toast({
        variant: "destructive",
        title: "Error Generating Script",
        description: result.error,
      });
    } else if (result.script) {
      setGeneratedScript(result.script);
      toast({
        title: "Script Generated!",
        description: "Your promotional video script is ready.",
      });
    }
  };

  return (
    <div className="container max-w-screen-xl py-12">
      <div className="text-center mb-12">
        <h1 className="text-4xl md:text-5xl font-bold font-headline">Become an Instructor</h1>
        <p className="mt-4 text-lg text-muted-foreground">Share your knowledge and create a promo video with our AI assistant.</p>
      </div>

      <div className="grid md:grid-cols-2 gap-12">
        <Card>
          <CardHeader>
            <CardTitle className="font-headline">Course Information</CardTitle>
            <CardDescription>Fill in your course details to generate a video script.</CardDescription>
          </CardHeader>
          <CardContent>
            <Form {...form}>
              <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                <FormField
                  control={form.control}
                  name="courseName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Course Name</FormLabel>
                      <FormControl><Input placeholder="e.g., Advanced SAT Math" {...field} /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="targetAudience"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Target Audience</FormLabel>
                      <FormControl><Input placeholder="e.g., High school students applying to US colleges" {...field} /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                 <FormField
                  control={form.control}
                  name="courseDescription"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Course Description</FormLabel>
                      <FormControl><Textarea placeholder="Describe what your course is about..." {...field} /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="instructorName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Instructor Name</FormLabel>
                      <FormControl><Input placeholder="Your name" {...field} /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="uniqueSellingPoints"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Unique Selling Points</FormLabel>
                      <FormControl><Input placeholder="e.g., Personalized feedback, 10+ years experience" {...field} /></FormControl>
                      <FormDescription>Separate points with a comma.</FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="desiredTone"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Desired Video Tone</FormLabel>
                      <FormControl><Input placeholder="e.g., Energetic, Calm, Professional" {...field} /></FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <Button type="submit" disabled={isLoading} className="w-full">
                  {isLoading ? (
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  ) : (
                    <Wand2 className="mr-2 h-4 w-4" />
                  )}
                  Generate Script
                </Button>
              </form>
            </Form>
          </CardContent>
        </Card>

        <div className="space-y-4">
            <h2 className="text-2xl font-bold font-headline">AI-Generated Video Script</h2>
            <Card className="min-h-[600px] bg-secondary">
                <CardContent className="p-6">
                    {isLoading && (
                        <div className="flex flex-col items-center justify-center h-full pt-20 text-center">
                            <Loader2 className="h-12 w-12 animate-spin text-primary mb-4" />
                            <p className="text-lg font-semibold">Generating your script...</p>
                            <p className="text-muted-foreground">The AI is working its magic. This may take a moment.</p>
                        </div>
                    )}
                    {generatedScript ? (
                        <Textarea 
                            readOnly 
                            value={generatedScript}
                            className="w-full h-[540px] bg-background text-base resize-none font-code"
                        />
                    ) : !isLoading && (
                        <div className="flex flex-col items-center justify-center h-full pt-20 text-center">
                            <Wand2 className="h-12 w-12 text-muted-foreground mb-4" />
                            <p className="text-lg font-semibold">Your script will appear here</p>
                            <p className="text-muted-foreground">Fill out the form to get started.</p>
                        </div>
                    )}
                </CardContent>
            </Card>
        </div>
      </div>
    </div>
  );
}
