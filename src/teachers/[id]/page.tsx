// src/app/teachers/[id]/page.tsx
'use client';
import { useState, useMemo, useEffect } from 'react';
import { notFound, useParams, useRouter } from 'next/navigation';
import Image from 'next/image';
import { getInstructorById, updateInstructorProfile } from '@/lib/instructorService';
import { getCoursesByInstructor } from '@/lib/courseService';
import { Instructor, Course, Student } from '@/lib/types';
import CourseCard from '@/components/course-card';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Star, Award, BookOpen, MessageSquare, CheckCircle, Video, Languages, Sparkles, Bell, BellRing } from 'lucide-react';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { cn } from '@/lib/utils';
import { onAuthStateChanged, type User } from "firebase/auth";
import { auth } from "@/lib/firebase";
import { useToast } from '@/hooks/use-toast';
import { getStudentById } from '@/lib/studentService';
import { arrayRemove, arrayUnion } from 'firebase/firestore';


const CalendlyEmbed = () => {
  useEffect(() => {
    const script = document.createElement('script');
    script.src = 'https://assets.calendly.com/assets/external/widget.js';
    script.async = true;
    document.body.appendChild(script);

    return () => {
      // Clean up the script when the component unmounts
      document.body.removeChild(script);
    };
  }, []);

  return (
    <div
      className="calendly-inline-widget"
      data-url="https://calendly.com/happyvirusandbacteria/30min?hide_event_type_details=1&hide_gdpr_banner=1&background_color=221f26&text_color=e8e0eb&primary_color=6e44c5"
      style={{ minWidth: '320px', height: '700px' }}
    ></div>
  );
};


export default function TeacherProfilePage() {
  const params = useParams();
  const id = params.id as string;
  const router = useRouter();
  const { toast } = useToast();

  const [instructor, setInstructor] = useState<Instructor | null>(null);
  const [instructorCourses, setInstructorCourses] = useState<Course[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [user, setUser] = useState<User | null>(null);
  const [student, setStudent] = useState<Student | null>(null);
  const [isSubscribed, setIsSubscribed] = useState(false);
  const [isSubscribing, setIsSubscribing] = useState(false);


  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async currentUser => {
      setUser(currentUser);
      if(currentUser) {
        const studentProfile = await getStudentById(currentUser.uid);
        setStudent(studentProfile);
      }
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (student && instructor) {
        const subscriptions = instructor.subscribers || [];
        setIsSubscribed(subscriptions.includes(student.id));
    }
  }, [student, instructor]);

  useEffect(() => {
    if (!id) return;
    async function fetchData() {
      setIsLoading(true);
      const [fetchedInstructor, fetchedCourses] = await Promise.all([
        getInstructorById(id),
        getCoursesByInstructor(id)
      ]);
      setInstructor(fetchedInstructor);
      setInstructorCourses(fetchedCourses);
      setIsLoading(false);
    }
    fetchData();
  }, [id]);

  const handleSubscription = async () => {
    if (!user || !student) {
      toast({ title: "Please Log In", description: "You need to be logged in as a student to subscribe.", variant: "destructive" });
      router.push('/student/login');
      return;
    }

    if (!student.fcmToken) {
        toast({
            title: "Enable Notifications First",
            description: "Please enable push notifications in your settings before subscribing.",
            variant: "destructive",
            action: <Button onClick={() => router.push('/notifications')}>Go to Settings</Button>
        });
        return;
    }
    
    setIsSubscribing(true);
    try {
        if (isSubscribed) {
            // Unsubscribe
            await updateInstructorProfile(id, {
                subscribers: arrayRemove(student.id)
            });
            toast({ title: "Unsubscribed", description: `You will no longer receive notifications from ${instructor?.name}.` });
        } else {
            // Subscribe
            await updateInstructorProfile(id, {
                subscribers: arrayUnion(student.id)
            });
            toast({ title: "Subscribed!", description: `You'll be notified when ${instructor?.name} publishes a new course.` });
        }
        // Refetch instructor data to update the UI state
        const updatedInstructor = await getInstructorById(id);
        setInstructor(updatedInstructor);
    } catch(error) {
        console.error("Subscription error:", error);
        toast({ title: "Error", description: "Could not update your subscription. Please try again.", variant: "destructive" });
    } finally {
        setIsSubscribing(false);
    }
  }

  
  if (isLoading) {
    return <TeacherProfileSkeleton />;
  }

  if (!instructor) {
    notFound();
  }
  
  const hasTeachingDetails = instructor.teachingStyle || (instructor.languages && instructor.languages.length > 0) || instructor.funFact;
  const hasCalendarUrl = instructor.googleCalendarUrl && instructor.googleCalendarUrl.trim() !== '';

  return (
    <div className="bg-secondary/50">
      <div className="container max-w-screen-xl py-12 md:py-20 px-4 sm:px-6 lg:px-8">
        <div className="grid lg:grid-cols-3 gap-12">
          {/* Left Column - Main Content */}
          <div className="lg:col-span-2 space-y-12">
            <Card>
              <CardContent className="pt-8">
                <div className="flex flex-col sm:flex-row items-center sm:items-start gap-6 text-center sm:text-left">
                  <Avatar className="h-24 w-24 sm:h-32 sm:w-32 shadow-lg flex-shrink-0">
                    <AvatarImage src={instructor.avatarUrl} data-ai-hint="person portrait" />
                    <AvatarFallback>{instructor.name.substring(0, 2)}</AvatarFallback>
                  </Avatar>
                  <div className="flex-1">
                    <h1 className="text-3xl md:text-4xl font-bold font-headline">{instructor.name}</h1>
                    <div className="flex items-center justify-center sm:justify-start gap-4 mt-2">
                        <div className="flex items-center gap-1 text-amber-400">
                            <Star className="w-5 h-5 fill-current" />
                            <span className="font-bold text-foreground text-lg">{instructor.rating}</span>
                            <span className="text-sm text-muted-foreground">({instructor.reviews} reviews)</span>
                        </div>
                    </div>
                    <div className="flex flex-wrap gap-2 justify-center sm:justify-start mt-4">
                      {instructor.subjects.map((subject) => (
                        <Badge key={subject} variant="secondary">{subject}</Badge>
                      ))}
                    </div>
                     <div className="flex flex-col sm:flex-row gap-4 mt-6 justify-center sm:justify-start">
                        <Dialog>
                            <DialogTrigger asChild>
                                <Button size="lg" className="w-full sm:w-auto">Book a Session</Button>
                            </DialogTrigger>
                             <DialogContent className={cn(
                                "p-0 w-full h-full max-w-full sm:w-auto sm:h-auto sm:max-w-4xl sm:rounded-lg",
                                "bg-card"
                             )}>
                                <CalendlyEmbed />
                            </DialogContent>
                        </Dialog>
                         <Button size="lg" variant="outline" className="w-full sm:w-auto" onClick={handleSubscription} disabled={isSubscribing}>
                            {isSubscribed ? <BellRing className="mr-2 h-4 w-4" /> : <Bell className="mr-2 h-4 w-4" />}
                            {isSubscribed ? "Subscribed" : "Notify Me"}
                        </Button>
                        <Button size="lg" variant="outline" className="w-full sm:w-auto">
                            <MessageSquare className="mr-2 h-4 w-4" /> Message
                        </Button>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader><CardTitle className="font-headline flex items-center gap-2"><BookOpen size={24} /> About Me</CardTitle></CardHeader>
              <CardContent>
                <p className="text-muted-foreground whitespace-pre-wrap">{instructor.bio}</p>
                <h4 className="font-semibold mt-6 mb-3 flex items-center gap-2"><Award size={20} /> Qualifications</h4>
                <ul className="list-disc list-inside text-muted-foreground space-y-1">
                  {instructor.qualifications.map(q => <li key={q}>{q}</li>)}
                </ul>
              </CardContent>
            </Card>
            
            {hasTeachingDetails && (
                 <Card>
                    <CardHeader><CardTitle className="font-headline">Teaching Details</CardTitle></CardHeader>
                    <CardContent className="space-y-6">
                        {instructor.teachingStyle && (
                            <div>
                                <h4 className="font-semibold mb-2">My Teaching Style</h4>
                                <p className="text-muted-foreground whitespace-pre-wrap">{instructor.teachingStyle}</p>
                            </div>
                        )}
                        {instructor.languages && instructor.languages.length > 0 && (
                            <div>
                                <h4 className="font-semibold mb-2 flex items-center gap-2"><Languages size={20} /> Languages</h4>
                                <div className="flex flex-wrap gap-2">
                                    {instructor.languages.map(lang => <Badge key={lang} variant="outline">{lang}</Badge>)}
                                </div>
                            </div>
                        )}
                         {instructor.funFact && (
                            <div>
                                <h4 className="font-semibold mb-2 flex items-center gap-2"><Sparkles size={20} /> Fun Fact</h4>
                                <p className="text-muted-foreground">{instructor.funFact}</p>
                            </div>
                        )}
                    </CardContent>
                 </Card>
            )}

            <Card>
                <CardHeader><CardTitle className="font-headline">Availability Preview</CardTitle></CardHeader>
                <CardContent>
                    <div className="aspect-video w-full">
                        <iframe src="https://calendar.google.com/calendar/embed?src=happyvirusandbacteria%40gmail.com&ctz=America%2FIndiana%2FIndianapolis"
                            className="w-full h-full rounded-lg"
                            style={{ border: 0 }}
                            width="800"
                            height="600"
                            frameBorder="0"
                            scrolling="no">
                        </iframe>
                    </div>
                </CardContent>
            </Card>
            
            {instructorCourses.length > 0 && (
                <Card>
                    <CardHeader><CardTitle className="font-headline">Courses by {instructor.name}</CardTitle></CardHeader>
                    <CardContent className="grid sm:grid-cols-2 gap-6">
                        {instructorCourses.map(course => (
                            <CourseCard key={course.id} course={course} />
                        ))}
                    </CardContent>
                </Card>
            )}

          </div>

          {/* Right Column - Placeholder or additional info */}
          <div className="lg:col-span-1">
            <div className="sticky top-24 space-y-6">
                {instructor.introVideoUrl && (
                  <Card>
                    <CardHeader><CardTitle className="flex items-center gap-2"><Video size={20} /> Meet {instructor.name.split(' ')[0]}</CardTitle></CardHeader>
                    <CardContent>
                        <div className="aspect-video">
                        <iframe
                            className="w-full h-full rounded-lg"
                            src={instructor.introVideoUrl.replace("watch?v=", "embed/")}
                            title="YouTube video player"
                            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                            allowFullScreen
                        ></iframe>
                        </div>
                    </CardContent>
                  </Card>  
                )}
                <Card>
                    <CardHeader>
                        <CardTitle>Why learn with {instructor.name}?</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4 text-muted-foreground">
                        <div className="flex items-start gap-3">
                            <CheckCircle className="h-5 w-5 text-green-500 mt-0.5 flex-shrink-0" />
                            <span>Personalized 1-on-1 attention to meet your learning goals.</span>
                        </div>
                         <div className="flex items-start gap-3">
                            <CheckCircle className="h-5 w-5 text-green-500 mt-0.5 flex-shrink-0" />
                            <span>Flexible scheduling to fit your busy life.</span>
                        </div>
                         <div className="flex items-start gap-3">
                            <CheckCircle className="h-5 w-5 text-green-500 mt-0.5 flex-shrink-0" />
                            <span>Expert guidance from a highly-rated and qualified instructor.</span>
                        </div>
                    </CardContent>
                </Card>
             </div>
          </div>
        </div>
      </div>
    </div>
  );
}

function TeacherProfileSkeleton() {
  return (
    <div className="bg-secondary/50 animate-pulse">
      <div className="container max-w-screen-xl py-12 md:py-20 px-4 sm:px-6 lg:px-8">
        <div className="grid lg:grid-cols-3 gap-12">
          {/* Left Column */}
          <div className="lg:col-span-2 space-y-12">
            <Card>
              <CardContent className="pt-8">
                <div className="flex flex-col sm:flex-row items-start gap-6">
                  <Skeleton className="h-32 w-32 rounded-full" />
                  <div className="flex-1 space-y-4">
                    <Skeleton className="h-10 w-3/4" />
                    <Skeleton className="h-6 w-1/2" />
                    <div className="flex flex-wrap gap-2 mt-4">
                      <Skeleton className="h-6 w-20 rounded-full" />
                      <Skeleton className="h-6 w-24 rounded-full" />
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardHeader><Skeleton className="h-8 w-1/3" /></CardHeader>
              <CardContent className="space-y-4">
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-5/6" />
              </CardContent>
            </Card>
            <Card>
              <CardHeader><Skeleton className="h-8 w-1/4" /></CardHeader>
              <CardContent className="grid sm:grid-cols-2 gap-6">
                <div className="space-y-3"><Skeleton className="h-40 w-full rounded-lg" /><Skeleton className="h-6 w-full" /></div>
                <div className="space-y-3"><Skeleton className="h-40 w-full rounded-lg" /><Skeleton className="h-6 w-full" /></div>
              </CardContent>
            </Card>
          </div>
          {/* Right Column */}
          <div className="lg:col-span-1">
            <Card className="sticky top-24">
              <CardHeader><Skeleton className="h-8 w-1/2" /></CardHeader>
              <CardContent className="space-y-4">
                <Skeleton className="h-24 w-full" />
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  )
}
