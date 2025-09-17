// src/app/instructor/add-tutoring-bundle/page.tsx
"use client";

import { useForm, SubmitHandler, useFieldArray } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage, FormDescription } from "@/components/ui/form";
import { useToast } from "@/hooks/use-toast";
import { createCourse } from "@/lib/courseService";
import { getInstructorById } from "@/lib/instructorService";
import { Loader2, PlusCircle, Trash2 } from "lucide-react";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { onAuthStateChanged, type User } from "firebase/auth";
import { auth } from "@/lib/firebase";
import type { Instructor } from "@/lib/types";
import Link from "next/link";
import { courseTagsByCategory } from "@/lib/course-categories";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Checkbox } from "@/components/ui/checkbox";
import { Switch } from "@/components/ui/switch";

const sessionPlanSchema = z.object({
  title: z.string().min(1, "Topic title is required.").max(100, "Title must be 100 characters or less."),
  description: z.string().min(1, "Topic description is required.").max(250, "Description must be 250 characters or less."),
});

const pricingTierSchema = z.object({
    sessions: z.coerce.number().min(1, "Must be at least 1 session."),
    priceUSD: z.coerce.number().min(0, "Price must be a positive number."),
    priceMMK: z.coerce.number().min(0, "Price must be a positive number."),
});

const courseFormSchema = z.object({
  title: z.string().min(5, "Title must be at least 5 characters.").max(100, "Title must be 100 characters or less."),
  subtitle: z.string().min(10, "Subtitle must be at least 10 characters.").max(150, "Subtitle must be 150 characters or less."),
  tags: z.array(z.string()).refine(value => value.some(item => item), {
    message: "You have to select at least one tag.",
  }),
  pricingTiers: z.array(pricingTierSchema).min(1, "At least one pricing tier is required."),
  description: z.string().min(50, "Description must be at least 50 characters.").max(2000, "Description must be 2000 characters or less."),
  sessionPlan: z.array(sessionPlanSchema).min(1, "At least one potential topic is required."),
  costSplitEnabled: z.boolean().default(false),
  costSplitBaseStudents: z.coerce.number().optional(),
  costSplitMaxStudents: z.coerce.number().optional(),
  costSplitExtraFeeUSD: z.coerce.number().optional(),
  costSplitExtraFeeMMK: z.coerce.number().optional(),
}).refine(data => {
    if (data.costSplitEnabled) {
        return (data.costSplitMaxStudents || 0) >= (data.costSplitBaseStudents || 0);
    }
    return true;
}, {
    message: "Max students must be greater than or equal to students in base price.",
    path: ["costSplitMaxStudents"],
});


type CourseFormValues = z.infer<typeof courseFormSchema>;

export default function AddTutoringBundlePage() {
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [instructor, setInstructor] = useState<Instructor | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [tagSearch, setTagSearch] = useState('');

  const { toast } = useToast();
  const router = useRouter();

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      setIsLoading(true);
      if (currentUser) {
        setUser(currentUser);
        const fetchedInstructor = await getInstructorById(currentUser.uid);
        if (fetchedInstructor) {
          setInstructor(fetchedInstructor);
        } else {
          toast({ title: "Profile Not Found", description: "Please complete your instructor profile.", variant: "destructive" });
          router.push('/instructor/dashboard/settings');
        }
      } else {
        setUser(null);
        router.push('/instructor/login');
      }
      setIsLoading(false);
    });
    return () => unsubscribe();
  }, [router, toast]);

  const form = useForm<CourseFormValues>({
    resolver: zodResolver(courseFormSchema),
    defaultValues: {
      title: "", subtitle: "", tags: [],
      pricingTiers: [{ sessions: 1, priceUSD: 0, priceMMK: 0 }],
      description: "",
      sessionPlan: [{ title: "", description: "" }],
      costSplitEnabled: false,
      costSplitBaseStudents: 1,
      costSplitMaxStudents: 1,
      costSplitExtraFeeUSD: 0,
      costSplitExtraFeeMMK: 0,
    },
  });

  const { fields: sessionFields, append: appendSession, remove: removeSession } = useFieldArray({
    control: form.control,
    name: "sessionPlan",
  });
  
  const { fields: tierFields, append: appendTier, remove: removeTier } = useFieldArray({
    control: form.control,
    name: "pricingTiers",
  });
  
  const costSplitEnabled = form.watch('costSplitEnabled');

  const onSubmit: SubmitHandler<CourseFormValues> = async (data) => {
    setIsSubmitting(true);
    if (!instructor) {
        toast({ title: "Error", description: "Instructor profile not loaded.", variant: "destructive" });
        setIsSubmitting(false);
        return;
    }

    try {
        const courseDataForApi = { 
            ...data, 
            format: 'Tutoring Bundle' as const, 
            instructorId: instructor.id,
            priceUSD: data.pricingTiers[0]?.priceUSD || 0, // for backward compatibility/sorting
            priceMMK: data.pricingTiers[0]?.priceMMK || 0,
            costSplit: {
                enabled: data.costSplitEnabled,
                baseStudents: data.costSplitBaseStudents || 1,
                maxStudents: data.costSplitMaxStudents || 1,
                extraFeePerStudentUSD: data.costSplitExtraFeeUSD,
                extraFeePerStudentMMK: data.costSplitExtraFeeMMK,
            }
        };
        await createCourse(courseDataForApi, instructor);
        
        toast({ title: "Sessions Published!", description: "Your new tutoring sessions are now live." });
        router.push("/instructor/dashboard/courses");
    } catch (error) {
        console.error("Failed to create course", error);
        toast({ title: "Submission Failed", description: "Could not publish the sessions.", variant: "destructive" });
    } finally {
        setIsSubmitting(false);
    }
  };

  if (isLoading || !user) {
    return <div className="flex justify-center items-center h-screen"><Loader2 className="h-8 w-8 animate-spin" /></div>;
  }

  if (!instructor) {
     return (
        <div className="text-center py-20">
            <h2 className="text-2xl font-semibold">Profile Incomplete</h2>
            <p className="mt-2 text-muted-foreground">Please complete your instructor profile before adding a course.</p>
             <Button asChild className="mt-4"><Link href="/instructor/dashboard/settings">Go to Profile Settings</Link></Button>
        </div>
    );
  }

  const handleNumberChange = (e: React.ChangeEvent<HTMLInputElement>, field: any) => {
    const value = e.target.value;
    const numericValue = parseInt(value.replace(/,/g, ''), 10);
    if (!isNaN(numericValue)) {
      field.onChange(numericValue);
    } else {
      field.onChange(0);
    }
  };

  const formatNumber = (value: number) => {
    return new Intl.NumberFormat('en-US').format(value);
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto py-8 px-4">
      <div>
        <h1 className="text-2xl md:text-3xl font-bold font-headline">Add New Tutoring Sessions</h1>
        <p className="text-muted-foreground mt-1">Create a flexible package of tutoring sessions for students.</p>
      </div>
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
            <Card>
                <CardHeader><CardTitle>Basic Information</CardTitle></CardHeader>
                <CardContent className="space-y-6">
                    <FormField control={form.control} name="title" render={({ field }) => ( <FormItem><FormLabel>Sessions Title</FormLabel><FormControl><Input placeholder="e.g., IGCSE Physics Tutoring" {...field} maxLength={100} /></FormControl><FormMessage /></FormItem> )} />
                    <FormField control={form.control} name="subtitle" render={({ field }) => ( <FormItem><FormLabel>Sessions Subtitle</FormLabel><FormControl><Input placeholder="A short, catchy summary of your sessions" {...field} maxLength={150} /></FormControl><FormMessage /></FormItem> )} />
                    
                    <FormField
                      control={form.control}
                      name="tags"
                      render={() => (
                        <FormItem>
                          <div className="mb-4">
                            <FormLabel>Tags</FormLabel>
                            <FormDescription>
                              Select one or more tags that best describe your sessions.
                            </FormDescription>
                          </div>
                           <Input 
                            placeholder="Search for tags..."
                            value={tagSearch}
                            onChange={(e) => setTagSearch(e.target.value)}
                            className="mb-4"
                          />
                           <ScrollArea className="h-48 w-full rounded-md border p-4">
                             <div className="space-y-4">
                              {courseTagsByCategory
                                .map(category => ({
                                  ...category,
                                  tags: category.tags.filter(tag => tag.toLowerCase().includes(tagSearch.toLowerCase()))
                                }))
                                .filter(category => category.tags.length > 0)
                                .map((category) => (
                                <div key={category.category}>
                                  <h4 className="font-semibold text-sm text-muted-foreground mb-2">{category.category}</h4>
                                  <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                                      {category.tags.map((item) => (
                                      <FormField
                                          key={item}
                                          control={form.control}
                                          name="tags"
                                          render={({ field }) => {
                                          return (
                                              <FormItem
                                              key={item}
                                              className="flex flex-row items-start space-x-3 space-y-0"
                                              >
                                              <FormControl>
                                                  <Checkbox
                                                  checked={field.value?.includes(item)}
                                                  onCheckedChange={(checked) => {
                                                      return checked
                                                      ? field.onChange([...(field.value || []), item])
                                                      : field.onChange(
                                                          field.value?.filter(
                                                              (value) => value !== item
                                                          )
                                                          )
                                                  }}
                                                  />
                                              </FormControl>
                                              <FormLabel className="font-normal">
                                                  {item}
                                              </FormLabel>
                                              </FormItem>
                                          )
                                          }}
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
                </CardContent>
            </Card>

            <Card>
                <CardHeader>
                    <CardTitle>Pricing Tiers & Cost Sharing</CardTitle>
                    <CardDescription>Offer different package sizes and optional group splitting.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                    <div className="space-y-4">
                        {tierFields.map((field, index) => (
                            <div key={field.id} className="grid grid-cols-1 md:grid-cols-7 gap-4 items-end p-4 border rounded-lg">
                                <FormField control={form.control} name={`pricingTiers.${index}.sessions`} render={({ field }) => (
                                    <FormItem className="md:col-span-2">
                                        <FormLabel>Sessions</FormLabel>
                                        <FormControl><Input type="number" placeholder="e.g., 4" {...field} value={field.value || ''} /></FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )} />
                                <FormField control={form.control} name={`pricingTiers.${index}.priceUSD`} render={({ field }) => (
                                    <FormItem className="md:col-span-2">
                                        <FormLabel>Price (USD)</FormLabel>
                                        <FormControl>
                                            <Input 
                                                type="text" 
                                                placeholder="e.g., 100" 
                                                {...field}
                                                value={formatNumber(field.value || 0)}
                                                onChange={(e) => handleNumberChange(e, field)}
                                            />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )} />
                                <FormField control={form.control} name={`pricingTiers.${index}.priceMMK`} render={({ field }) => (
                                    <FormItem className="md:col-span-2">
                                        <FormLabel>Price (MMK)</FormLabel>
                                        <FormControl>
                                            <Input 
                                                type="text" 
                                                placeholder="e.g., 300000" 
                                                {...field}
                                                value={formatNumber(field.value || 0)}
                                                onChange={(e) => handleNumberChange(e, field)}
                                            />
                                        </FormControl>
                                        <FormMessage />
                                    </FormItem>
                                )} />
                                {tierFields.length > 1 && (
                                    <Button type="button" variant="ghost" size="icon" onClick={() => removeTier(index)}>
                                        <Trash2 className="h-4 w-4" />
                                        <span className="sr-only">Remove Tier</span>
                                    </Button>
                                )}
                            </div>
                        ))}
                        <Button type="button" variant="outline" onClick={() => appendTier({ sessions: 0, priceUSD: 0, priceMMK: 0 })}>
                            <PlusCircle className="mr-2 h-4 w-4" /> Add Tier
                        </Button>
                    </div>

                    <FormField
                        control={form.control}
                        name="costSplitEnabled"
                        render={({ field }) => (
                          <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                            <div className="space-y-0.5">
                              <FormLabel className="text-base">Enable Cost Sharing</FormLabel>
                              <FormDescription>Allow students to invite friends to split the cost for any tier.</FormDescription>
                            </div>
                            <FormControl>
                              <Switch
                                checked={field.value}
                                onCheckedChange={field.onChange}
                              />
                            </FormControl>
                          </FormItem>
                        )}
                      />
                      {costSplitEnabled && (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 p-4 border rounded-lg">
                            <FormField
                              control={form.control}
                              name="costSplitBaseStudents"
                              render={({ field }) => (
                                <FormItem>
                                  <FormLabel>Students in Base Price</FormLabel>
                                  <FormControl><Input type="number" placeholder="e.g., 1" {...field} value={field.value || ''} /></FormControl>
                                  <FormDescription>Students included in the tier price.</FormDescription>
                                  <FormMessage />
                                </FormItem>
                              )}
                            />
                            <FormField
                              control={form.control}
                              name="costSplitMaxStudents"
                              render={({ field }) => (
                                <FormItem>
                                  <FormLabel>Max Students in Session</FormLabel>
                                  <FormControl><Input type="number" placeholder="e.g., 3" {...field} value={field.value || ''} /></FormControl>
                                  <FormDescription>Absolute maximum students.</FormDescription>
                                  <FormMessage />
                                </FormItem>
                              )}
                            />
                             <FormField
                              control={form.control}
                              name="costSplitExtraFeeUSD"
                              render={({ field }) => (
                                <FormItem>
                                  <FormLabel>Extra Fee per Student (USD)</FormLabel>
                                  <FormControl>
                                    <Input 
                                        type="text" 
                                        placeholder="e.g., 20" 
                                        {...field}
                                        value={formatNumber(field.value || 0)}
                                        onChange={(e) => handleNumberChange(e, field)}
                                    />
                                    </FormControl>
                                  <FormDescription>Optional fee.</FormDescription>
                                  <FormMessage />
                                </FormItem>
                              )}
                            />
                             <FormField
                              control={form.control}
                              name="costSplitExtraFeeMMK"
                              render={({ field }) => (
                                <FormItem>
                                  <FormLabel>Extra Fee per Student (MMK)</FormLabel>
                                  <FormControl>
                                    <Input 
                                        type="text" 
                                        placeholder="e.g., 50000" 
                                        {...field}
                                        value={formatNumber(field.value || 0)}
                                        onChange={(e) => handleNumberChange(e, field)}
                                    />
                                    </FormControl>
                                  <FormDescription>Optional fee.</FormDescription>
                                  <FormMessage />
                                </FormItem>
                              )}
                            />
                        </div>
                      )}
                </CardContent>
            </Card>

            <Card>
                <CardHeader><CardTitle>Potential Topics</CardTitle><CardDescription>List some examples of topics students can get help with in these sessions.</CardDescription></CardHeader>
                <CardContent className="space-y-4">
                    {sessionFields.map((field, index) => (
                        <div key={field.id} className="p-4 border rounded-lg space-y-4 relative">
                             <FormField control={form.control} name={`sessionPlan.${index}.title`} render={({ field }) => ( <FormItem><FormLabel>Topic {index+1} Title</FormLabel><FormControl><Input placeholder="e.g., Kinematics" {...field} maxLength={100} /></FormControl><FormMessage /></FormItem> )} />
                             <FormField control={form.control} name={`sessionPlan.${index}.description`} render={({ field }) => ( <FormItem><FormLabel>Topic {index+1} Description</FormLabel><FormControl><Textarea placeholder="What concepts can be covered?" {...field} maxLength={250} /></FormControl><FormMessage /></FormItem> )} />
                            {sessionFields.length > 1 && ( <Button type="button" variant="ghost" size="icon" className="absolute top-2 right-2" onClick={() => removeSession(index)}><Trash2 className="h-4 w-4" /><span className="sr-only">Remove Topic</span></Button> )}
                        </div>
                    ))}
                    <Button type="button" variant="outline" onClick={() => appendSession({ title: "", description: "" })}><PlusCircle className="mr-2 h-4 w-4" /> Add Topic</Button>
                </CardContent>
            </Card>
            <Card>
                <CardHeader><CardTitle>Sessions Details</CardTitle><CardDescription>Provide a compelling description for your tutoring sessions.</CardDescription></CardHeader>
                <CardContent className="space-y-6">
                    <FormField control={form.control} name="description" render={({ field }) => ( <FormItem><FormLabel>Sessions Description</FormLabel><FormControl><Textarea placeholder="Describe your tutoring sessions in detail..." className="min-h-40" {...field} maxLength={2000} /></FormControl><FormMessage /></FormItem> )} />
                </CardContent>
            </Card>
            <div className="flex justify-end">
              <Button type="submit" disabled={isSubmitting || !instructor} size="lg">{isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}Publish Tutoring Sessions</Button>
            </div>
        </form>
      </Form>
    </div>
  );
}
