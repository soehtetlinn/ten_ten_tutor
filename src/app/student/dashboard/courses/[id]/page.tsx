// src/app/student/dashboard/courses/[id]/page.tsx
'use client'; 

import { useState, useMemo, useEffect } from 'react';
import { useParams, notFound, useRouter } from 'next/navigation';
import { getCourseById, addReviewToCourse } from '@/lib/courseService';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Calendar } from '@/components/ui/calendar';
import { CheckCircle, BookOpen, Download, MessageSquare, Video, Clock, ArrowRight, ChevronLeft, ChevronRight, Link as LinkIcon, NotebookPen, Loader2, Pencil, Star, Users, ExternalLink, Share2, Copy } from 'lucide-react';
import { format, startOfDay, getDay, addDays, startOfWeek, setHours, setMinutes, isEqual, addMinutes, startOfHour, parse, parseISO, isBefore, add, sub, compareAsc } from 'date-fns';
import { format as formatTz, toZonedTime, fromZonedTime } from 'date-fns-tz';
import { useToast } from '@/hooks/use-toast';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogTrigger, DialogFooter } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import Link from 'next/link';
import type { Course, TimeRange, Student, Instructor, Review, SessionBooking, RawAppointment } from '@/lib/types';
import { onAuthStateChanged, type User } from "firebase/auth";
import { auth } from "@/lib/firebase";
import { getStudentById } from '@/lib/studentService';
import { Textarea } from '@/components/ui/textarea';
import { cn } from '@/lib/utils';
import { arrayUnion } from 'firebase/firestore';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Input } from '@/components/ui/input';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip"


const timezones = [
    { value: 'Etc/GMT+12', label: '(GMT-12:00) International Date Line West' },
    { value: 'Pacific/Honolulu', label: '(GMT-10:00) Hawaii' },
    { value: 'America/Anchorage', label: '(GMT-09:00) Alaska' },
    { value: 'America/Los_Angeles', label: '(GMT-08:00) Pacific Time (US & Canada)' },
    { value: 'America/Denver', label: '(GMT-07:00) Mountain Time (US & Canada)' },
    { value: 'America/Chicago', label: '(GMT-06:00) Central Time (US & Canada)' },
    { value: 'America/New_York', label: '(GMT-05:00) Eastern Time (US & Canada)' },
    { value: 'America/Buenos_Aires', label: '(GMT-03:00) Buenos Aires' },
    { value: 'Europe/London', label: '(GMT+00:00) London, Dublin' },
    { value: 'Europe/Paris', label: '(GMT+01:00) Paris, Berlin, Rome' },
    { value: 'Asia/Kolkata', label: '(GMT+05:30) Mumbai, New Delhi' },
    { value: 'Asia/Yangon', label: '(GMT+06:30) Yangon' },
    { value: 'Asia/Bangkok', label: '(GMT+07:00) Bangkok, Jakarta' },
    { value: 'Asia/Singapore', label: '(GMT+08:00) Singapore, Hong Kong' },
    { value: 'Asia/Tokyo', label: '(GMT+09:00) Tokyo, Seoul' },
    { value: 'Australia/Sydney', label: '(GMT+10:00) Sydney' },
    { value: 'Pacific/Auckland', label: '(GMT+12:00) Auckland, Fiji' },
];

const daysOfWeek = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

function calculateAvailableSlots(
  studentSelectedDate: Date,
  instructor: Instructor,
  studentTimezone: string
): { time: string; date: Date }[] {
  if (!instructor) return [];

  const instructorTimezone = instructor.timezone || 'Asia/Yangon';
  const allSlots: { time: string; date: Date }[] = [];

  // Consider a 3-day window for the instructor to account for timezone differences
  // The dates are in the student's timezone here.
  const dateWindowInStudentTz = [
    sub(studentSelectedDate, { days: 1 }),
    studentSelectedDate,
    add(studentSelectedDate, { days: 1 }),
  ];

  for (const dateInStudentTz of dateWindowInStudentTz) {
    // Convert the student's date to the instructor's timezone to find the correct day
    const dateInInstructorTz = toZonedTime(dateInStudentTz, instructorTimezone);
    const instructorDateKey = format(dateInInstructorTz, 'yyyy-MM-dd');
    const dayOfWeek = daysOfWeek[getDay(dateInInstructorTz)];

    const override = instructor.dateOverrides?.[instructorDateKey];
    let effectiveRanges: TimeRange[] = [];

    if (override) {
        if (override.isUnavailable) continue;
        effectiveRanges = override.timeRanges && override.timeRanges.length > 0
            ? override.timeRanges
            : instructor.weeklyAvailability?.[dayOfWeek] || [];
    } else {
        effectiveRanges = instructor.weeklyAvailability?.[dayOfWeek] || [];
    }

    if (effectiveRanges.length === 0) continue;

    effectiveRanges.forEach(range => {
        try {
            const instructorStartDateTime = fromZonedTime(`${instructorDateKey} ${range.from}`, instructorTimezone);
            const instructorEndDateTime = fromZonedTime(`${instructorDateKey} ${range.to}`, instructorTimezone);
            
            let currentSlotTime = instructorStartDateTime;

            while (isBefore(currentSlotTime, instructorEndDateTime)) {
                // Convert the absolute time of the slot back to the student's timezone
                const studentTime = toZonedTime(currentSlotTime, studentTimezone);
                
                // Only add the slot if it falls on the date the student actually selected
                if (format(studentTime, 'yyyy-MM-dd') === format(studentSelectedDate, 'yyyy-MM-dd')) {
                    allSlots.push({
                      time: format(studentTime, 'HH:mm'),
                      date: studentTime
                    });
                }
                currentSlotTime = addMinutes(currentSlotTime, 30);
            }
        } catch(e) {
            console.error("Error parsing date/time for range:", range, e);
        }
    });
  }

  // Sort and remove duplicates
  const uniqueSlots = Array.from(new Map(allSlots.map(slot => [slot.time, slot])).values());
  return uniqueSlots.sort((a,b) => a.date.getTime() - b.date.getTime());
}

export default function EnrolledCoursePage() {
  const params = useParams();
  const id = params.id as string;
  const router = useRouter();
  const { toast } = useToast();
  
  const [course, setCourse] = useState<Course | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [student, setStudent] = useState<Student | null>(null);
  const [isClient, setIsClient] = useState(false);

  // State for the calendar in the dialog
  const today = startOfDay(new Date());
  const [date, setDate] = useState<Date | undefined>(new Date());
  const [selectedTime, setSelectedTime] = useState<{ time: string; date: Date } | null>(null);


  // State for session bookings
  const [bookedSessions, setBookedSessions] = useState<SessionBooking>({});
  const [allAppointments, setAllAppointments] = useState<RawAppointment[]>([]);
  
  // State for weekly calendar view
  const [currentDate, setCurrentDate] = useState(new Date());
  const [displayTimezone, setDisplayTimezone] = useState<string>('Asia/Yangon');

  // Keep track of which dialog is open
  const [openDialog, setOpenDialog] = useState<number | null>(null);
  
  // State for review form
  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);
  const [reviewComment, setReviewComment] = useState('');
  const [isSubmittingReview, setIsSubmittingReview] = useState(false);
  const [isReviewDialogOpen, setIsReviewDialogOpen] = useState(false);


  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      if (currentUser) {
          const fetchedStudent = await getStudentById(currentUser.uid);
          setStudent(fetchedStudent);
          if (fetchedStudent?.timezone) {
            setDisplayTimezone(fetchedStudent.timezone);
          }
      }
    });
    return () => unsubscribe();
  }, []);

  const availableDays = useMemo(() => {
    if (!course?.instructor) return [];
    const days = new Set<string>();

    // Add days from weekly availability
    if (course.instructor.weeklyAvailability) {
        for (const day in course.instructor.weeklyAvailability) {
            const dayIndex = daysOfWeek.indexOf(day);
            if (dayIndex !== -1) {
                // Add a few upcoming weeks for this day
                for (let i=0; i<4; i++) {
                    let d = startOfWeek(addDays(today, i * 7));
                    d = addDays(d, dayIndex);
                    if (d >= today) {
                        days.add(format(d, 'yyyy-MM-dd'));
                    }
                }
            }
        }
    }
    
    // Process overrides
    if (course.instructor.dateOverrides) {
        for (const dateKey in course.instructor.dateOverrides) {
            const overrideDate = parseISO(dateKey);
            if (overrideDate >= today) {
                if (course.instructor.dateOverrides[dateKey].isUnavailable) {
                    days.delete(dateKey); // Remove if marked unavailable
                } else {
                    days.add(dateKey); // Add if has specific availability
                }
            }
        }
    }
    return Array.from(days).map(d => parseISO(d));
  }, [course, today]);
  
  const displayTimeSlots = useMemo(() => {
    if (!isClient) return [];
    const baseDate = startOfHour(new Date()); 
    const start = toZonedTime(baseDate, displayTimezone);
    start.setHours(0, 0, 0, 0);
    return Array.from({ length: 48 }, (_, i) => addMinutes(start, i * 30));
  }, [displayTimezone, isClient]);

  const availableSlots = useMemo(() => {
    if (!date || !course?.instructor) return [];
    return calculateAvailableSlots(date, course.instructor, displayTimezone);
  }, [date, course?.instructor, displayTimezone]);

  const courseAppointments = useMemo(() => {
    if (!course) return [];
    return allAppointments.filter(appt => appt.courseId === course.id);
  }, [allAppointments, course]);
  
  const hostStudentAppointment = useMemo(() => {
    if (courseAppointments.length === 0) return null;
    return courseAppointments.sort((a,b) => a.id - b.id)[0];
  }, [courseAppointments]);

  const groupMembers = useMemo(() => {
    if (!course || !hostStudentAppointment) return [];

    const memberMap = new Map<string, { id: string, name: string, avatarUrl: string }>();

    // Add host first
    memberMap.set(hostStudentAppointment.studentId, {
      id: hostStudentAppointment.studentId,
      name: hostStudentAppointment.studentName,
      avatarUrl: hostStudentAppointment.studentAvatar
    });
    
    // Add other members
    courseAppointments.forEach(appt => {
        if (!memberMap.has(appt.studentId)) {
            memberMap.set(appt.studentId, {
                id: appt.studentId,
                name: appt.studentName,
                avatarUrl: appt.studentAvatar
            });
        }
    });
    
    return Array.from(memberMap.values());
  }, [course, courseAppointments, hostStudentAppointment]);

  useEffect(() => {
    const checkAppointments = () => {
      if (!course || !user) return;

      const rawAppointments: RawAppointment[] = JSON.parse(localStorage.getItem('appointments') || '[]' );
      setAllAppointments(rawAppointments);

      const courseAppointments = rawAppointments.filter(a => a.courseId === course.id && a.studentId === user.uid);
      
      const newBookings: SessionBooking = {};

      const storageKey = `bookings_${user.uid}_${course.id}`;
      const storedBookings = JSON.parse(localStorage.getItem(storageKey) || '{}');
      
      courseAppointments.forEach(appt => {
        Object.keys(storedBookings).forEach(sessionId => {
          const booking = storedBookings[sessionId];
          // Use fromZonedTime to correctly parse the date and time in the appointment's original timezone
          const apptDateTime = fromZonedTime(`${appt.date} ${appt.time}`, appt.studentTimezone);
          if (format(apptDateTime, 'yyyy-MM-dd') === format(parseISO(booking.date), 'yyyy-MM-dd') && format(apptDateTime, 'HH:mm') === booking.time) {
            newBookings[parseInt(sessionId)] = {
              date: apptDateTime,
              time: booking.time,
              status: appt.status as 'pending' | 'confirmed'
            };
          }
        });
      });
      
      // Also add any local bookings that might not have a corresponding global appointment yet
      Object.keys(storedBookings).forEach(sessionId => {
        if (!newBookings[parseInt(sessionId)]) {
          newBookings[parseInt(sessionId)] = {
            ...storedBookings[sessionId],
            date: parseISO(storedBookings[sessionId].date)
          };
        }
      });

      setBookedSessions(newBookings);
    };

    if (course && user) {
      checkAppointments();
      window.addEventListener('focus', checkAppointments);
    }
    
    return () => {
      if (course && user) {
        window.removeEventListener('focus', checkAppointments);
      }
    };
  }, [course, user]);

  useEffect(() => {
    setIsClient(true);
    async function fetchCourse() {
        if (id) {
            const fetchedCourse = await getCourseById(id);
            if (fetchedCourse) {
                setCourse(fetchedCourse);
            } else {
                notFound();
            }
        }
    }
    fetchCourse();
  }, [id]);

  
  const handleDateSelect = (selectedDate: Date | undefined) => {
    setDate(selectedDate);
    setSelectedTime(null); // Reset time when date changes
  };

  const handleBookSession = (sessionId: number) => {
      if (selectedTime && course && user && student) {
          
          const studentDateTime = selectedTime.date;
          
          // Use ISO string for storing to preserve timezone info implicitly
          const newBooking = { date: studentDateTime.toISOString(), time: selectedTime.time, status: 'pending' as const };
          const existingBookings = JSON.parse(localStorage.getItem(`bookings_${user.uid}_${id}`) || '{}');
          const newBookedSessions = { ...existingBookings, [sessionId]: newBooking };
          
          localStorage.setItem(`bookings_${user.uid}_${id}`, JSON.stringify(newBookedSessions));

          const allCurrentAppointments: RawAppointment[] = JSON.parse(localStorage.getItem('appointments') || '[]' );
          
          const newAppointment: RawAppointment = {
            id: Date.now(),
            courseId: course.id,
            courseTitle: course.title,
            studentId: user.uid,
            studentName: student.name, 
            studentAvatar: student.avatarUrl || 'https://placehold.co/100x100.png',
            date: format(studentDateTime, 'yyyy-MM-dd'),
            time: selectedTime.time,
            status: 'pending',
            studentTimezone: displayTimezone,
          };
          allCurrentAppointments.push(newAppointment);
          localStorage.setItem('appointments', JSON.stringify(allCurrentAppointments));
          
          // Re-trigger a check to update the UI
          const checkEvent = new Event('focus');
          window.dispatchEvent(checkEvent);

          toast({ 
              title: "Request Sent!", 
              description: `Your request for Session ${sessionId + 1} has been sent to the instructor for approval.`
          });
          setOpenDialog(null);
          setDate(new Date());
          setSelectedTime(null);
      }
  }

  const handleCancelRequest = (sessionId: number) => {
      if (!user) return;
      const bookingToCancel = bookedSessions[sessionId];
      if (!bookingToCancel) return;

      const newBookings = {...bookedSessions};
      delete newBookings[sessionId];
      setBookedSessions(newBookings);
      
      const storageKey = `bookings_${user.uid}_${id}`;
      localStorage.setItem(storageKey, JSON.stringify(newBookings));

      // Remove from global appointments list
      let allCurrentAppointments: RawAppointment[] = JSON.parse(localStorage.getItem('appointments') || '[]' );
      allCurrentAppointments = allCurrentAppointments.filter(appt => 
          !(appt.courseId === id && format(bookingToCancel.date, 'yyyy-MM-dd') === appt.date && bookingToCancel.time === appt.time && appt.studentId === user.uid)
      );
      localStorage.setItem('appointments', JSON.stringify(allCurrentAppointments));

      toast({
          title: "Booking Request Cancelled",
          description: "Your request has been successfully cancelled."
      })
  }

  const handlePublishGroup = () => {
    if (!course || !student || !hostStudentAppointment) return;

    const recruitingGroups = JSON.parse(localStorage.getItem('recruitingGroups') || '[]');
    
    // Avoid duplicate entries
    if (recruitingGroups.some((g: any) => g.courseId === course.id && g.hostStudentId === hostStudentAppointment.studentId)) {
        toast({ title: "Already Published", description: "This group is already listed." });
        return;
    }

    const newRecruitingGroup = {
      id: `group-${course.id}-${hostStudentAppointment.studentId}`,
      courseId: course.id,
      courseTitle: course.title,
      department: course.department,
      hostStudentName: hostStudentAppointment.studentName,
      hostStudentId: hostStudentAppointment.studentId,
      spotsFilled: groupMembers.length,
      spotsTotal: course.costSplit?.maxStudents || 1,
    };
    
    recruitingGroups.push(newRecruitingGroup);
    localStorage.setItem('recruitingGroups', JSON.stringify(recruitingGroups));

    toast({ title: "Group Published!", description: "Your group is now listed on the 'Join a Group' page." });
    router.push('/courses');
  };

  const handleSubmitReview = async () => {
    if (!user || !student || !course) return;

    if (rating === 0) {
        toast({ title: "Please select a rating", variant: "destructive"});
        return;
    }
     if (!reviewComment) {
        toast({ title: "Please write a comment", variant: "destructive"});
        return;
    }

    setIsSubmittingReview(true);
    
    const newReview: Review = {
        studentId: user.uid,
        studentName: student.name,
        studentAvatar: student.avatarUrl || 'https://placehold.co/100x100.png',
        rating: rating,
        comment: reviewComment,
        createdAt: new Date().toISOString(),
    };

    try {
        await addReviewToCourse(course.id, newReview);
        
        setIsSubmittingReview(false);
        setIsReviewDialogOpen(false);
        toast({
            title: "Review Submitted!",
            description: "Thank you for your feedback."
        });
        setRating(0);
        setReviewComment('');
        // Optionally, refetch course data here to update UI instantly
        const updatedCourse = await getCourseById(id);
        setCourse(updatedCourse);

    } catch (error) {
        console.error("Failed to submit review", error);
        setIsSubmittingReview(false);
        toast({ title: "Submission Failed", description: "Could not submit your review.", variant: "destructive" });
    }
  }

  const handleCopy = () => {
    navigator.clipboard.writeText(`https://ten-ten/join/${course?.id}`);
    toast({ title: "Link Copied!", description: "The invite link has been copied to your clipboard."});
  }
  
  if (!isClient) {
    return (
        <div className="flex justify-center items-center h-screen">
            <Loader2 className="h-8 w-8 animate-spin" />
        </div>
    );
  }
  
  if (!course) {
     return (
        <div className="flex justify-center items-center h-screen">
            <Loader2 className="h-8 w-8 animate-spin" />
        </div>
    );
  }

  const { instructor } = course;
  const isHost = user && hostStudentAppointment?.studentId === user.uid;


  return (
    <div className="bg-secondary/20">
      <div className="container max-w-screen-xl py-8 md:py-12 px-4 sm:px-6 lg:px-8">
        <div className="mb-8">
            <h1 className="text-2xl md:text-3xl font-bold font-headline tracking-tight">{course.title}</h1>
            <p className="mt-2 text-lg text-muted-foreground">Welcome to your classroom portal.</p>
        </div>

        <div className="grid lg:grid-cols-3 gap-8 lg:gap-12">
          {/* Main Column */}
          <div className="lg:col-span-2 space-y-8">
            <Card>
                <CardHeader>
                    <CardTitle className="font-headline flex items-center gap-2">
                        <BookOpen/> Session Plan & Scheduling
                    </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                    {course.sessionPlan.map((session, index) => {
                        const booking = bookedSessions[index];
                        return (
                           <div key={index} className="flex flex-col sm:flex-row items-start sm:items-center p-4 border rounded-lg bg-card hover:bg-secondary/50 transition-colors gap-4">
                               <div className="font-bold text-primary text-lg sm:text-xl flex-shrink-0 w-full sm:w-8 text-left sm:text-center">{`S${index+1}`}</div>
                               <div className="flex-grow w-full">
                                   <h3 className="font-semibold">{session.title}</h3>
                                   <p className="text-sm text-muted-foreground mt-1">{session.description}</p>
                               </div>
                               <div className="w-full sm:w-auto flex-shrink-0 sm:ml-4">
                                {booking ? (
                                    <div className="space-y-2 text-center sm:text-right">
                                        {booking.status === 'confirmed' ? (
                                            <div className="flex flex-col gap-2 items-center sm:items-end">
                                                <div className="flex items-center justify-center sm:justify-end gap-2 text-green-500 font-semibold text-sm p-2 rounded-md bg-green-500/10">
                                                    <CheckCircle size={16}/>
                                                    <span>Booked: {formatTz(booking.date, 'MMM d, p', { timeZone: displayTimezone })}</span>
                                                </div>
                                                <Button size="sm" variant="default" className="w-full"><Video size={16} className="mr-2"/> Join Call</Button>
                                            </div>
                                        ) : (
                                            <div className="flex flex-col gap-2 items-center sm:items-end">
                                                <div className="flex items-center justify-center sm:justify-end gap-2 text-amber-500 font-semibold text-sm p-2 rounded-md bg-amber-500/10">
                                                    <Clock size={16}/>
                                                    <span>Pending: {formatTz(booking.date, 'MMM d, p', { timeZone: displayTimezone })}</span>
                                                </div>
                                                 <div className="flex gap-2 w-full">
                                                    <Button size="sm" variant="destructive" onClick={() => handleCancelRequest(index)} className="w-full">Cancel</Button>
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                ) : (
                                    <Dialog open={openDialog === index} onOpenChange={(isOpen) => setOpenDialog(isOpen ? index : null)}>
                                        <DialogTrigger asChild>
                                            <Button className="w-full" disabled={!isHost}>
                                                {isHost ? "Book Session" : "Awaiting Host"}
                                            </Button>
                                        </DialogTrigger>
                                        <DialogContent className="sm:max-w-md">
                                            <DialogHeader>
                                                <DialogTitle>Book: {session.title}</DialogTitle>
                                                <DialogDescription>Select a date and time with {instructor.name}.</DialogDescription>
                                            </DialogHeader>
                                            <div className="space-y-4">
                                                <div>
                                                    <Label>Your Timezone</Label>
                                                    <Select value={displayTimezone} onValueChange={setDisplayTimezone}>
                                                        <SelectTrigger><SelectValue/></SelectTrigger>
                                                        <SelectContent>
                                                            {timezones.map(tz => <SelectItem key={tz.value} value={tz.value}>{tz.label}</SelectItem>)}
                                                        </SelectContent>
                                                    </Select>
                                                </div>
                                                <div className="flex flex-col items-center">
                                                    <Calendar
                                                        mode="single"
                                                        selected={date}
                                                        onSelect={handleDateSelect}
                                                        disabled={(d) => d < today}
                                                        modifiers={{ available: availableDays }}
                                                        modifiersStyles={{ available: { border: "2px solid hsl(var(--primary))", borderRadius: 'var(--radius)' } }}
                                                        className="rounded-md border p-0"
                                                    />
                                                    {date && (
                                                    <div className="mt-4 w-full">
                                                        <h4 className="text-center font-semibold mb-3">Available times on {format(date, 'PPP')}</h4>
                                                        {availableSlots.length > 0 ? (
                                                        <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
                                                            {availableSlots.map(slot => (
                                                            <Button 
                                                                key={slot.time} 
                                                                variant={selectedTime?.time === slot.time ? "default" : "outline"}
                                                                onClick={() => setSelectedTime(slot)}
                                                            >
                                                                {slot.time}
                                                            </Button>
                                                            ))}
                                                        </div>
                                                        ) : (
                                                        <p className="text-center text-sm text-muted-foreground py-2">No available slots.</p>
                                                        )}
                                                    </div>
                                                    )}
                                                </div>
                                            </div>
                                            <Button onClick={() => handleBookSession(index)} disabled={!date || !selectedTime} className="w-full mt-4">
                                                Request Booking
                                            </Button>
                                        </DialogContent>
                                    </Dialog>
                                )}
                               </div>
                            </div>
                        )
                    })}
                </CardContent>
            </Card>

            <div className="lg:hidden space-y-8">
                {course.costSplit?.enabled && (
                    <Card>
                       <CardHeader>
                           <CardTitle className="font-headline flex items-center gap-2"><Users /> Group Details</CardTitle>
                       </CardHeader>
                       <CardContent className="space-y-4">
                           <div>
                                <Label>Payment Deadline</Label>
                                <p className="font-semibold">{format(addDays(new Date(), 7), 'PPP')}</p>
                                <p className="text-xs text-muted-foreground">Final payment is due on this date.</p>
                           </div>
                           <div>
                               <Label>Who's In</Label>
                                <div className="space-y-2 mt-2">
                                    {groupMembers.map((member) => (
                                        <div key={member.id} className="flex items-center gap-2 text-sm">
                                           <Avatar className="h-6 w-6">
                                               <AvatarImage src={member.avatarUrl} data-ai-hint="person" />
                                               <AvatarFallback>{member.name?.charAt(0)}</AvatarFallback>
                                           </Avatar>
                                           <span>{member.name.toLowerCase()} {member.id === hostStudentAppointment?.studentId && '(host)'}</span>
                                        </div>
                                    ))}
                               </div>
                           </div>
                           <div>
                               <Label>Invite Friends</Label>
                               <div className="flex items-center gap-2 mt-2">
                                    <Input value={`https://ten-ten/join/${course.id}`} readOnly />
                                    <Button variant="outline" size="icon" onClick={handleCopy}><Copy className="h-4 w-4"/></Button>
                               </div>
                           </div>
                            {isHost && (
                                <Button className="w-full !mt-6" onClick={handlePublishGroup}><ExternalLink className="mr-2 h-4 w-4"/> Publish to Join a Group page</Button>
                            )}
                       </CardContent>
                    </Card>
                   )}
                  <Card>
                      <CardHeader>
                          <CardTitle className="font-headline">Student Hub</CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-4">
                         <Button variant="outline" className="w-full justify-start" asChild>
                           <Link href="https://classroom.google.com/" target="_blank">
                             <LinkIcon className="mr-2 h-4 w-4" /> Google Classroom
                           </Link>
                         </Button>
                         <Button variant="outline" className="w-full justify-start" asChild>
                           <Link href="https://zoom.us/" target="_blank">
                             <Video className="mr-2 h-4 w-4" /> Zoom Meeting Info
                           </Link>
                         </Button>
                         <div className="space-y-2 pt-2">
                            <h4 className="font-semibold flex items-center gap-2 text-sm"><NotebookPen size={16}/> Teacher's Note</h4>
                            <p className="text-sm text-muted-foreground p-3 bg-secondary rounded-md">
                                Welcome, class! Please remember to complete the readings for Session 1 before our first meeting. I'm excited to get started!
                            </p>
                         </div>
                      </CardContent>
                  </Card>
                 <Card>
                    <CardHeader>
                        <CardTitle className="font-headline flex items-center gap-2"><Star/> Leave a Review</CardTitle>
                        <CardDescription>Share your experience to help other students.</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <Dialog open={isReviewDialogOpen} onOpenChange={setIsReviewDialogOpen}>
                            <DialogTrigger asChild>
                                <Button variant="outline">
                                    <Pencil className="mr-2 h-4 w-4" />
                                    Write a Review
                                </Button>
                            </DialogTrigger>
                            <DialogContent>
                                <DialogHeader>
                                    <DialogTitle>Review: {course.title}</DialogTitle>
                                    <DialogDescription>Share your experience to help other students.</DialogDescription>
                                </DialogHeader>
                                <div className="space-y-4 py-4">
                                    <div>
                                        <Label>Your Rating</Label>
                                        <div className="flex items-center gap-1 mt-2 text-amber-400">
                                            {[...Array(5)].map((_, index) => {
                                                const ratingValue = index + 1;
                                                return (
                                                    <button 
                                                        key={ratingValue}
                                                        type="button"
                                                        onClick={() => setRating(ratingValue)}
                                                        onMouseEnter={() => setHoverRating(ratingValue)}
                                                        onMouseLeave={() => setHoverRating(0)}
                                                    >
                                                        <Star className={cn(
                                                            "h-7 w-7 transition-colors",
                                                            ratingValue <= (hoverRating || rating) ? 'fill-current' : 'fill-transparent stroke-current'
                                                        )} />
                                                    </button>
                                                );
                                            })}
                                        </div>
                                    </div>
                                    <div>
                                        <Label htmlFor="review-comment-dialog">Your Comment</Label>
                                        <Textarea 
                                            id="review-comment-dialog" 
                                            placeholder="What did you like or dislike about this course?" 
                                            className="mt-2 min-h-28"
                                            value={reviewComment}
                                            onChange={(e) => setReviewComment(e.target.value)}
                                        />
                                    </div>
                                </div>
                                <DialogFooter>
                                    <Button onClick={handleSubmitReview} disabled={isSubmittingReview}>
                                        {isSubmittingReview && <Loader2 className="mr-2 h-4 w-4 animate-spin"/>}
                                        Submit Review
                                    </Button>
                                </DialogFooter>
                            </DialogContent>
                        </Dialog>
                    </CardContent>
                </Card>
            </div>

          </div>

          {/* Right Column (Sticky) */}
          <div className="lg:col-span-1 hidden lg:block">
            <div className="sticky top-24 space-y-6">
               {course.costSplit?.enabled && (
                <Card>
                   <CardHeader>
                       <CardTitle className="font-headline flex items-center gap-2"><Users /> Group Details</CardTitle>
                   </CardHeader>
                   <CardContent className="space-y-4">
                       <div>
                            <Label>Payment Deadline</Label>
                            <p className="font-semibold">{format(addDays(new Date(), 7), 'PPP')}</p>
                            <p className="text-xs text-muted-foreground">Final payment is due on this date.</p>
                       </div>
                       <div>
                           <Label>Who's In</Label>
                            <div className="space-y-2 mt-2">
                                {groupMembers.map((member) => (
                                    <div key={member.id} className="flex items-center gap-2 text-sm">
                                       <Avatar className="h-6 w-6">
                                           <AvatarImage src={member.avatarUrl} data-ai-hint="person" />
                                           <AvatarFallback>{member.name?.charAt(0)}</AvatarFallback>
                                       </Avatar>
                                       <span>{member.name.toLowerCase()} {member.id === hostStudentAppointment?.studentId && '(host)'}</span>
                                    </div>
                                ))}
                           </div>
                       </div>
                       <div>
                           <Label>Invite Friends</Label>
                           <div className="flex items-center gap-2 mt-2">
                                <Input value={`https://ten-ten/join/${course.id}`} readOnly />
                                <Button variant="outline" size="icon" onClick={handleCopy}><Copy className="h-4 w-4"/></Button>
                           </div>
                       </div>
                        {isHost && (
                            <Button className="w-full !mt-6" onClick={handlePublishGroup}><ExternalLink className="mr-2 h-4 w-4"/> Publish to Join a Group page</Button>
                        )}
                   </CardContent>
                </Card>
               )}
              <Card className="shadow-lg">
                  <CardHeader>
                      <CardTitle className="font-headline">Student Hub</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                     <Button variant="outline" className="w-full justify-start" asChild>
                       <Link href="https://classroom.google.com/" target="_blank">
                         <LinkIcon className="mr-2 h-4 w-4" /> Google Classroom
                       </Link>
                     </Button>
                     <Button variant="outline" className="w-full justify-start" asChild>
                       <Link href="https://zoom.us/" target="_blank">
                         <Video className="mr-2 h-4 w-4" /> Zoom Meeting Info
                       </Link>
                     </Button>
                     <div className="space-y-2 pt-2">
                        <h4 className="font-semibold flex items-center gap-2 text-sm"><NotebookPen size={16}/> Teacher's Note</h4>
                        <p className="text-sm text-muted-foreground p-3 bg-secondary rounded-md">
                            Welcome, class! Please remember to complete the readings for Session 1 before our first meeting. I'm excited to get started!
                        </p>
                     </div>
                  </CardContent>
              </Card>
               <Card>
                  <CardHeader>
                      <CardTitle className="font-headline flex items-center gap-2"><Star/> Leave a Review</CardTitle>
                      <CardDescription>Share your experience to help other students.</CardDescription>
                  </CardHeader>
                  <CardContent>
                      <Dialog open={isReviewDialogOpen} onOpenChange={setIsReviewDialogOpen}>
                          <DialogTrigger asChild>
                              <Button variant="outline">
                                  <Pencil className="mr-2 h-4 w-4" />
                                  Write a Review
                              </Button>
                          </DialogTrigger>
                          <DialogContent>
                              <DialogHeader>
                                  <DialogTitle>Review: {course.title}</DialogTitle>
                                  <DialogDescription>Share your experience to help other students.</DialogDescription>
                              </DialogHeader>
                              <div className="space-y-4 py-4">
                                  <div>
                                      <Label>Your Rating</Label>
                                      <div className="flex items-center gap-1 mt-2 text-amber-400">
                                          {[...Array(5)].map((_, index) => {
                                              const ratingValue = index + 1;
                                              return (
                                                  <button 
                                                      key={ratingValue}
                                                      type="button"
                                                      onClick={() => setRating(ratingValue)}
                                                      onMouseEnter={() => setHoverRating(ratingValue)}
                                                      onMouseLeave={() => setHoverRating(0)}
                                                  >
                                                      <Star className={cn(
                                                          "h-7 w-7 transition-colors",
                                                          ratingValue <= (hoverRating || rating) ? 'fill-current' : 'fill-transparent stroke-current'
                                                      )} />
                                                  </button>
                                              );
                                          })}
                                      </div>
                                  </div>
                                  <div>
                                      <Label htmlFor="review-comment-dialog">Your Comment</Label>
                                      <Textarea 
                                          id="review-comment-dialog" 
                                          placeholder="What did you like or dislike about this course?" 
                                          className="mt-2 min-h-28"
                                          value={reviewComment}
                                          onChange={(e) => setReviewComment(e.target.value)}
                                      />
                                  </div>
                              </div>
                              <DialogFooter>
                                  <Button onClick={handleSubmitReview} disabled={isSubmittingReview}>
                                      {isSubmittingReview && <Loader2 className="mr-2 h-4 w-4 animate-spin"/>}
                                      Submit Review
                                  </Button>
                              </DialogFooter>
                          </DialogContent>
                      </Dialog>
                  </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
