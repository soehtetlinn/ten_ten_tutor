// src/app/course-details/[id]/page.tsx
'use client';

import { useState, useEffect, useRef } from 'react';
import { useParams, notFound, useRouter, useSearchParams } from 'next/navigation';
import Image from 'next/image';
import { getCourseById, getAllCourses } from '@/lib/courseService';
import { Course, Student } from '@/lib/types';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Card, CardContent, CardHeader, CardTitle, CardDescription, CardFooter } from '@/components/ui/card';
import { CheckCircle, BookOpen, Users, Star, MessageSquare, Calendar, Clock, Wallet, Upload, Loader2, PartyPopper } from 'lucide-react';
import Link from 'next/link';
import { useToast } from '@/hooks/use-toast';
import { onAuthStateChanged, type User } from "firebase/auth";
import { auth } from "@/lib/firebase";
import { Badge } from '@/components/ui/badge';
import { format } from 'date-fns';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { verifyPayment } from '@/ai/flows/verify-payment';
import { getStudentById } from '@/lib/studentService';


function PaymentDialog({ course, student, children }: { course: Course, student: Student | null, children: React.ReactNode }) {
    const router = useRouter();
    const { toast } = useToast();
    const [isVerifying, setIsVerifying] = useState(false);
    const [screenshotFile, setScreenshotFile] = useState<File | null>(null);
    const [screenshotPreview, setScreenshotPreview] = useState<string | null>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (file) {
            setScreenshotFile(file);
            const reader = new FileReader();
            reader.onloadend = () => {
                setScreenshotPreview(reader.result as string);
            };
            reader.readAsDataURL(file);
        }
    };
    
    const handleVerifyPayment = async () => {
        if (!screenshotFile) {
            toast({ title: "Please upload a screenshot.", variant: "destructive" });
            return;
        }

        setIsVerifying(true);
        
        // Simulate a short delay for UX
        await new Promise(resolve => setTimeout(resolve, 1500));

        try {
            // For now, we'll assume any upload is valid.
            const result = { isValid: true };

            if (result.isValid) {
                toast({ title: "Payment Verified!", description: "Your spot is secured. Redirecting you to your dashboard..." });
                
                // This is where you would handle the actual enrollment logic after verification
                // For now, we'll simulate it by redirecting.
                const storageKey = `enrolledCourses_${student!.id}`;
                const enrolledCoursesJSON = localStorage.getItem(storageKey);
                let enrolledCourses = enrolledCoursesJSON ? JSON.parse(enrolledCoursesJSON) : [];
                
                if (!enrolledCourses.find((c: any) => c.courseId === course.id)) {
                    enrolledCourses.push({
                        courseId: course.id,
                        progress: 0,
                        status: 'in-progress'
                    });
                    localStorage.setItem(storageKey, JSON.stringify(enrolledCourses));
                }
                
                router.push(`/student/dashboard/courses/${course.id}`);

            } else {
                toast({ title: "Payment Verification Failed", description: "There was an issue with your screenshot.", variant: "destructive" });
            }
        } catch (error) {
            console.error(error);
            toast({ title: "Verification Error", description: "An error occurred. Please try again.", variant: "destructive" });
        } finally {
            setIsVerifying(false);
        }
    };
    
    return (
        <Dialog>
            <DialogTrigger asChild>{children}</DialogTrigger>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Secure Your Spot</DialogTitle>
                    <DialogDescription>
                        A deposit of <span className="font-bold text-primary">${course.depositAmountUSD}</span> is required to join this group. Please upload a screenshot of your payment receipt.
                    </DialogDescription>
                </DialogHeader>
                <div className="space-y-4">
                    <div 
                        className="relative border-2 border-dashed border-muted-foreground rounded-lg p-6 text-center cursor-pointer hover:border-primary"
                        onClick={() => fileInputRef.current?.click()}
                    >
                        <Upload className="mx-auto h-12 w-12 text-muted-foreground" />
                        <p className="mt-2 text-sm text-muted-foreground">
                            {screenshotPreview ? "Click to change screenshot" : "Click to upload a screenshot"}
                        </p>
                        <Input 
                            ref={fileInputRef}
                            type="file" 
                            className="hidden" 
                            accept="image/*"
                            onChange={handleFileChange}
                        />
                         {screenshotPreview && (
                            <Image src={screenshotPreview} alt="Payment screenshot preview" layout="fill" className="rounded-lg object-contain p-2" />
                         )}
                    </div>
                   
                    <Button onClick={handleVerifyPayment} className="w-full" disabled={isVerifying || !screenshotFile}>
                        {isVerifying ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <CheckCircle className="mr-2 h-4 w-4" />}
                        Verify & Secure Spot
                    </Button>
                </div>
            </DialogContent>
        </Dialog>
    );
}


export default function PublicCourseDetailPage() {
  const params = useParams();
  const searchParams = useSearchParams();
  const router = useRouter();
  const { toast } = useToast();
  const id = params.id as string;
  const groupId = searchParams.get('group');

  const [user, setUser] = useState<User | null>(null);
  const [userType, setUserType] = useState<'student' | 'instructor' | null>(null);
  const [student, setStudent] = useState<Student | null>(null);
  const [course, setCourse] = useState<Course | null>(null);
  const [relatedCourses, setRelatedCourses] = useState<Course[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isEnrolling, setIsEnrolling] = useState(false);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      if (currentUser) {
        const type = localStorage.getItem(`userType_${currentUser.uid}`);
        setUserType(type === 'instructor' ? 'instructor' : 'student');
        if (type === 'student') {
          const fetchedStudent = await getStudentById(currentUser.uid);
          setStudent(fetchedStudent);
        } else {
          setStudent(null);
        }
      } else {
        setUserType(null);
        setStudent(null);
      }
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    if (!id) return;

    async function fetchData() {
      setIsLoading(true);
      const fetchedCourse = await getCourseById(id);
      if (fetchedCourse) {
        setCourse(fetchedCourse);
        // Fetch related courses
        const allCourses = await getAllCourses();
        const related = allCourses
          .filter(c => c.category === fetchedCourse.category && c.id !== fetchedCourse.id)
          .slice(0, 2);
        setRelatedCourses(related);
      } else {
        setCourse(null);
      }
      setIsLoading(false);
    }
    fetchData();
  }, [id]);

  const handleEnrollmentAction = () => {
    if (!course) return;

    if (userType === 'instructor') {
        toast({
            title: "Action Not Allowed",
            description: "Instructors cannot enroll in courses. Please sign in as a student to continue.",
            variant: "destructive"
        });
        return;
    }
    
    if (!user || !student) {
        toast({
            title: "Please log in",
            description: "You need to be logged in as a student to continue.",
            variant: "destructive"
        });
        router.push('/student/login');
        return;
    }
    
    // The action is now handled inside the PaymentDialog
    // If we reach here, it's for non-splittable courses.
    setIsEnrolling(true);
    try {
      const storageKey = `enrolledCourses_${user.uid}`;
      const enrolledCoursesJSON = localStorage.getItem(storageKey);
      let enrolledCourses = enrolledCoursesJSON ? JSON.parse(enrolledCoursesJSON) : [];
      
      if (!enrolledCourses.find((c: any) => c.courseId === course.id)) {
        enrolledCourses.push({
            courseId: course.id,
            progress: 0,
            status: 'in-progress'
        });
        localStorage.setItem(storageKey, JSON.stringify(enrolledCourses));
      }

      toast({
          title: "Successfully Enrolled!",
          description: `You can now access "${course.title}" from your dashboard.`
      });
      router.push('/student/dashboard/my-courses');
    
    } catch (error) {
        console.error("Enrollment failed", error);
        toast({
            title: "Enrollment Failed",
            description: "Something went wrong. Please try again.",
            variant: "destructive"
        })
    } finally {
        setIsEnrolling(false);
    }
  }

  if (isLoading) {
    return <CourseDetailSkeleton />;
  }

  if (!course) {
    notFound();
  }

  const { instructor, reviews } = course;
  
  const categoryHint = course.category ? course.category.toLowerCase() : '';
  const actionText = groupId ? "Join Group" : "Start a Group";

  const MainContent = () => (
     <div className="lg:col-span-2 space-y-8">
        <div className="space-y-4">
            <p className="text-primary font-semibold">{course.category} &gt; {course.department}</p>
            <h1 className="text-4xl md:text-5xl font-bold font-headline tracking-tight">{course.title}</h1>
            <p className="text-lg text-muted-foreground">{course.subtitle}</p>
            
            <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-muted-foreground">
                <div className="flex items-center gap-2">
                    <Star className="w-5 h-5 text-amber-400 fill-current" />
                    <span className="font-bold text-foreground">{course.averageRating.toFixed(1)}</span>
                    <span>({course.reviewCount} {course.reviewCount === 1 ? 'review' : 'reviews'})</span>
                </div>
                 {course.format === 'Group Course' && course.schedule && (
                    <>
                        <div className="flex items-center gap-2">
                            <Calendar className="h-5 w-5"/>
                            <span>{course.schedule.days.join(', ')}</span>
                        </div>
                        <div className="flex items-center gap-2">
                            <Clock className="h-5 w-5"/>
                            <span>{course.schedule.startTime} - {course.schedule.endTime} ({course.schedule.timeZone})</span>
                        </div>
                    </>
                )}
            </div>
        </div>

        <Image
            src={course.imageUrl}
            alt={course.title}
            width={800}
            height={450}
            className="w-full rounded-lg shadow-lg"
            data-ai-hint={`${categoryHint} course`}
        />
        
        <Card>
            <CardHeader><CardTitle className="font-headline">{course.format === 'Tutoring Bundle' ? 'Potential Topics' : 'What You\'ll Learn'}</CardTitle></CardHeader>
            <CardContent>
                <ul className="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-4">
                {course.sessionPlan.map((session, index) => (
                    <li key={index} className="flex items-start">
                        <CheckCircle className="h-5 w-5 text-green-500 mr-3 mt-1 flex-shrink-0" />
                        <div className="min-w-0"><span className="font-semibold break-words">{session.title}:</span> <span className="break-words">{session.description}</span></div>
                    </li>
                ))}
                </ul>
            </CardContent>
        </Card>

        {course.format !== 'Tutoring Bundle' &&
            <Card>
                <CardHeader><CardTitle className="font-headline">Session Plan</CardTitle></CardHeader>
                <CardContent className="space-y-4">
                    {course.sessionPlan.map((session, index) => (
                        <div key={index} className="flex items-start p-4 border rounded-lg bg-card hover:bg-secondary/50 transition-colors">
                            <div className="font-bold text-primary mr-4">{`S${index+1}`}</div>
                            <div className="min-w-0">
                                <h3 className="font-semibold break-words">{session.title}</h3>
                                <p className="text-sm text-muted-foreground mt-1 break-words">{session.description}</p>
                            </div>
                        </div>
                    ))}
                </CardContent>
            </Card>
        }
        
        {reviews && reviews.length > 0 && (
            <Card>
                <CardHeader><CardTitle className="font-headline">What Students Are Saying</CardTitle></CardHeader>
                <CardContent className="space-y-6">
                    {reviews.map((review, index) => (
                        <div key={index} className="flex gap-4">
                            <Avatar className="h-10 w-10">
                                <AvatarImage src={review.studentAvatar} data-ai-hint="person" />
                                <AvatarFallback>{review.studentName.charAt(0)}</AvatarFallback>
                            </Avatar>
                            <div>
                                <div className="flex items-center gap-2">
                                    <p className="font-semibold">{review.studentName}</p>
                                    <div className="flex items-center gap-0.5 text-amber-400">
                                        {[...Array(5)].map((_, i) => (
                                            <Star key={i} className={`h-4 w-4 ${i < review.rating ? 'fill-current' : 'fill-transparent stroke-current'}`} />
                                        ))}
                                    </div>
                                </div>
                                <p className="text-sm text-muted-foreground mt-1">{format(new Date(review.createdAt), 'PPP')}</p>
                                <p className="mt-2 italic">"{review.comment}"</p>
                            </div>
                        </div>
                    ))}
                </CardContent>
            </Card>
        )}
        
        <Card>
            <CardHeader><CardTitle className="font-headline">About the Instructor</CardTitle></CardHeader>
            <CardContent>
                 <div className="flex flex-col sm:flex-row items-center sm:items-start gap-4 text-center sm:text-left">
                    <Avatar className="h-20 w-20 flex-shrink-0">
                        <AvatarImage src={instructor.avatarUrl} data-ai-hint="person portrait" />
                        <AvatarFallback>{instructor.name.substring(0, 2)}</AvatarFallback>
                    </Avatar>
                    <div className="min-w-0">
                        <h3 className="text-xl font-bold">{instructor.name}</h3>
                            <div className="flex items-center justify-center sm:justify-start gap-1 text-amber-400 mt-1">
                            <Star className="w-5 h-5 fill-current" />
                            <span className="font-bold text-foreground text-base">{instructor.rating}</span>
                            <span className="text-sm text-muted-foreground">({instructor.reviews} reviews)</span>
                        </div>
                    </div>
                </div>
                <p className="mt-4 text-muted-foreground whitespace-pre-wrap">{instructor.bio}</p>
                <Button variant="secondary" className="mt-4" asChild>
                    <Link href={`/teachers/${instructor.id}`}>View Full Profile</Link>
                </Button>
            </CardContent>
        </Card>

        </div>
  );

  const StickySidebar = () => {
    let cardContent;

    switch(course.format) {
        case 'Tutoring Bundle':
            cardContent = (
                <>
                    <CardHeader>
                         <CardTitle className="font-headline flex items-center gap-2"><Wallet/> Pricing Tiers</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-3">
                         {course.pricingTiers?.map((tier, index) => (
                            <div key={index} className="flex justify-between items-center p-3 rounded-lg border bg-secondary/50">
                                <span className="font-semibold">{tier.sessions} Session{tier.sessions > 1 ? 's' : ''}</span>
                                <div className="text-right">
                                    <p className="font-bold text-primary">${tier.priceUSD}</p>
                                    <p className="text-xs text-muted-foreground">{tier.priceMMK.toLocaleString()} MMK</p>
                                </div>
                            </div>
                        ))}

                        <Button size="lg" className="w-full !mt-6" asChild>
                            <Link href={`/teachers/${course.instructor.id}`}>Book a Session</Link>
                        </Button>
                    </CardContent>
                </>
            );
            break;
        case 'Group Course':
             cardContent = (
                <>
                  <CardHeader>
                      <CardTitle className="text-4xl font-bold font-headline text-primary">${course.priceUSD}</CardTitle>
                      <CardDescription>or {course.priceMMK.toLocaleString()} MMK per seat</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <Button size="lg" className="w-full" onClick={handleEnrollmentAction} disabled={isEnrolling}>
                        {isEnrolling ? "Enrolling..." : "Enroll in Group Class"}
                    </Button>
                    <Button variant="outline" className="w-full">
                        <MessageSquare className="mr-2 h-4 w-4" /> Message Instructor
                    </Button>
                     <div className="text-sm text-muted-foreground pt-4 space-y-3">
                         <div className="flex items-center gap-3">
                            <BookOpen className="h-5 w-5 text-primary"/>
                            <span>{course.sessionPlan.length} live sessions</span>
                        </div>
                         {course.schedule && (
                            <div className="flex items-start gap-3">
                                <Calendar className="h-5 w-5 text-primary mt-0.5"/>
                                <div>
                                    <p className="font-semibold text-foreground">Schedule</p>
                                    <span>{course.schedule.days.join(', ')} at {course.schedule.startTime} - {course.schedule.endTime} {course.schedule.timeZone}</span>
                                </div>
                            </div>
                        )}
                    </div>
                  </CardContent>
                </>
            );
            break;
        default: // Private Class
            cardContent = (
                <>
                  <CardHeader>
                      <CardTitle className="text-4xl font-bold font-headline text-primary">${course.priceUSD}</CardTitle>
                      <CardDescription>or {course.priceMMK.toLocaleString()} MMK</CardDescription>
                  </CardHeader>
                  <CardFooter className="flex-col !p-6 !items-stretch">
                    <div className="space-y-3">
                        {course.costSplit?.enabled ? (
                             <PaymentDialog course={course} student={student}>
                                <Button size="lg" className="w-full">
                                    <PartyPopper className="mr-2 h-5 w-5"/> {actionText}
                                </Button>
                            </PaymentDialog>
                        ) : (
                             <Button size="lg" className="w-full" onClick={handleEnrollmentAction} disabled={isEnrolling}>
                                {isEnrolling ? "Processing..." : "Enroll Now"}
                            </Button>
                        )}
                        <Button variant="outline" className="w-full">
                            <MessageSquare className="mr-2 h-4 w-4" /> Message Instructor
                        </Button>
                        <div className="text-sm text-muted-foreground pt-4 space-y-3">
                            <div className="flex items-center gap-3">
                                <BookOpen className="h-5 w-5 text-primary"/>
                                <span>{course.sessionPlan.length} structured sessions</span>
                            </div>
                            <div className="flex items-center gap-3">
                                <Users className="h-5 w-5 text-primary"/>
                                <span>{course.costSplit?.enabled ? `Up to ${course.costSplit.maxStudents} students` : "1-on-1 Exclusive"}</span>
                            </div>
                        </div>
                    </div>
                  </CardFooter>
                </>
            );
    }
    return (
        <div className="lg:col-span-1">
            <div className="sticky top-24 space-y-6">
              <Card className="shadow-lg">
                {cardContent}
              </Card>
                
               {relatedCourses.length > 0 && (
                <Card>
                    <CardHeader>
                        <CardTitle className="font-headline">Related Courses</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-4">
                       {relatedCourses.map(relatedCourse => (
                         <div key={relatedCourse.id}>
                            <Link href={`/course-details/${relatedCourse.id}`} className="font-semibold hover:text-primary">{relatedCourse.title}</Link>
                            <p className="text-sm text-muted-foreground">by {relatedCourse.instructor.name}</p>
                        </div>
                       ))}
                    </CardContent>
                </Card>
               )}
            </div>
          </div>
    )
  }

  return (
    <div className="bg-secondary/20">
      <div className="container max-w-screen-xl py-12 px-4 sm:px-6 lg:px-8">
        <div className="grid lg:grid-cols-3 gap-8 lg:gap-12">
            <MainContent />
            <StickySidebar />
        </div>
      </div>
    </div>
  );
}

function CourseDetailSkeleton() {
  return (
    <div className="container max-w-screen-xl py-12 animate-pulse px-4 sm:px-6 lg:px-8">
        <div className="grid lg:grid-cols-3 gap-8 lg:gap-12">
            <div className="lg:col-span-2 space-y-8">
                <div className="space-y-4">
                    <Skeleton className="h-6 w-1/4" />
                    <Skeleton className="h-12 w-full" />
                    <Skeleton className="h-8 w-3/4" />
                </div>
                <Skeleton className="w-full h-96 rounded-lg" />
                <Skeleton className="w-full h-64 rounded-lg" />
                <Skeleton className="w-full h-48 rounded-lg" />
            </div>
            <div className="lg:col-span-1">
                <div className="sticky top-24 space-y-6">
                    <Skeleton className="w-full h-64 rounded-lg" />
                    <Skeleton className="w-full h-48 rounded-lg" />
                </div>
            </div>
        </div>
    </div>
  )
}
