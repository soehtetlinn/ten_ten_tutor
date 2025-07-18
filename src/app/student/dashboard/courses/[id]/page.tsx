// src/app/student/dashboard/courses/[id]/page.tsx
'use client'; 

import { useState, useMemo, useEffect } from 'react';
import { useParams, notFound } from 'next/navigation';
import { getCourseById } from '@/lib/courseService';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Calendar } from '@/components/ui/calendar';
import { CheckCircle, BookOpen, Download, MessageSquare, Video, Clock, ArrowRight, ChevronLeft, ChevronRight, Link as LinkIcon, NotebookPen, Loader2, Pencil } from 'lucide-react';
import { format, startOfDay, getDay, addDays, startOfWeek, setHours, setMinutes, isEqual, addMinutes, startOfHour, parse, parseISO } from 'date-fns';
import { format as formatTz, toZonedTime } from 'date-fns-tz';
import { useToast } from '@/hooks/use-toast';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogTrigger } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import Link from 'next/link';
import type { Course, TimeRange } from '@/lib/types';
import { onAuthStateChanged, type User } from "firebase/auth";
import { auth } from "@/lib/firebase";


type SessionBooking = {
    [sessionId: number]: {
        date: Date;
        time: string;
        status: 'pending' | 'confirmed';
    }
}

type Appointment = {
    id: number;
    courseId: string;
    courseTitle: string;
    studentName: string;
    studentAvatar: string;
    date: string;
    time: string;
    status: 'pending' | 'confirmed' | 'declined';
}


const timezones = [
    { value: 'Etc/GMT+12', label: '(GMT-12:00) International Date Line West' },
    { value: 'Etc/GMT+11', label: '(GMT-11:00) Coordinated Universal Time-11' },
    { value: 'Pacific/Honolulu', label: '(GMT-10:00) Hawaii' },
    { value: 'America/Anchorage', label: '(GMT-09:00) Alaska' },
    { value: 'America/Los_Angeles', label: '(GMT-08:00) Pacific Time (US & Canada)' },
    { value: 'America/Denver', label: '(GMT-07:00) Mountain Time (US & Canada)' },
    { value: 'America/Chicago', label: '(GMT-06:00) Central Time (US & Canada)' },
    { value: 'America/New_York', label: '(GMT-05:00) Eastern Time (US & Canada)' },
    { value: 'America/Halifax', label: '(GMT-04:00) Atlantic Time (Canada)' },
    { value: 'America/Buenos_Aires', label: '(GMT-03:00) Buenos Aires' },
    { value: 'Etc/GMT+2', label: '(GMT-02:00) Coordinated Universal Time-02' },
    { value: 'Atlantic/Azores', label: '(GMT-01:00) Azores' },
    { value: 'Europe/London', label: '(GMT+00:00) London, Dublin' },
    { value: 'Europe/Paris', label: '(GMT+01:00) Paris, Berlin, Rome' },
    { value: 'Europe/Athens', label: '(GMT+02:00) Athens, Cairo' },
    { value: 'Europe/Moscow', label: '(GMT+03:00) Moscow, Istanbul' },
    { value: 'Asia/Dubai', label: '(GMT+04:00) Dubai' },
    { value: 'Asia/Karachi', label: '(GMT+05:00) Islamabad, Karachi' },
    { value: 'Asia/Kolkata', label: '(GMT+05:30) Mumbai, New Delhi' },
    { value: 'Asia/Dhaka', label: '(GMT+06:00) Dhaka' },
    { value: 'Asia/Yangon', label: '(GMT+06:30) Yangon' },
    { value: 'Asia/Bangkok', label: '(GMT+07:00) Bangkok, Jakarta' },
    { value: 'Asia/Singapore', label: '(GMT+08:00) Singapore, Hong Kong, Beijing' },
    { value: 'Asia/Tokyo', label: '(GMT+09:00) Tokyo, Seoul' },
    { value: 'Australia/Sydney', label: '(GMT+10:00) Sydney, Guam' },
    { value: 'Pacific/Guadalcanal', label: '(GMT+11:00) Solomon Islands' },
    { value: 'Pacific/Auckland', label: '(GMT+12:00) Auckland, Fiji' },
];

const daysOfWeek = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

function calculateAvailableSlots(date: Date, instructor: Course['instructor']): string[] {
    if (!instructor?.weeklyAvailability) return [];
    
    const settingsTimezone = instructor.timezone || 'Asia/Yangon';
    const dateKey = format(date, 'yyyy-MM-dd');
    const dayOfWeek = daysOfWeek[getDay(date)];
    
    const override = instructor.dateOverrides?.[dateKey];

    let effectiveRanges: TimeRange[] = [];

    if (override) {
        if (override.isUnavailable) {
            return []; // Completely unavailable
        }
        if (override.timeRanges && override.timeRanges.length > 0) {
            effectiveRanges = override.timeRanges;
        } else {
            effectiveRanges = instructor.weeklyAvailability[dayOfWeek] || [];
        }
    } else {
        effectiveRanges = instructor.weeklyAvailability[dayOfWeek] || [];
    }
    
    if (effectiveRanges.length === 0) return [];
    
    const allSlots: string[] = [];
    effectiveRanges.forEach(range => {
        let currentTime = parse(range.from, 'HH:mm', date);
        const endTime = parse(range.to, 'HH:mm', date);

        while (currentTime < endTime) {
            allSlots.push(format(currentTime, 'HH:mm'));
            currentTime = addMinutes(currentTime, 30);
        }
    });
    
    return allSlots.sort();
}


export default function EnrolledCoursePage() {
  const params = useParams();
  const id = params.id as string;
  const { toast } = useToast();
  
  const [course, setCourse] = useState<Course | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [isClient, setIsClient] = useState(false);

  // State for the calendar in the dialog
  const today = startOfDay(new Date());
  const [date, setDate] = useState<Date | undefined>(new Date());
  const [selectedTime, setSelectedTime] = useState<string | null>(null);

  // State for session bookings
  const [bookedSessions, setBookedSessions] = useState<SessionBooking>({});
  
  // State for weekly calendar view
  const [currentDate, setCurrentDate] = useState(new Date());
  const [displayTimezone, setDisplayTimezone] = useState<string>('Asia/Yangon');

  // Keep track of which dialog is open
  const [openDialog, setOpenDialog] = useState<number | null>(null);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, currentUser => {
      setUser(currentUser);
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
    return calculateAvailableSlots(date, course.instructor);
  }, [date, course?.instructor])
  

  // Load booked sessions from localStorage on mount
  useEffect(() => {
    if (typeof window !== 'undefined' && id && user) {
        const checkAppointments = () => {
            const appointments: Appointment[] = JSON.parse(localStorage.getItem('appointments') || '[]' );
            const courseAppointments = appointments.filter(a => a.courseId === id);
            
            const newBookings: SessionBooking = {};
            
            // This is a simplification. In a real app, you would associate an appointment with a session index.
            // For now, we find the first session that matches the appointment date/time.
            courseAppointments.forEach(appt => {
                const sessionIndex = course.sessionPlan.findIndex(s => {
                    const booking = bookedSessions[course.sessionPlan.indexOf(s)];
                    if (!booking) return false;
                    return format(booking.date, 'yyyy-MM-dd') === appt.date && booking.time === appt.time;
                });

                // A bit of a hack: Since we don't store session index on appointment, we search for it.
                // A better approach would be to store sessionIndex when creating the appointment.
                // For this demo, we'll find the first unbooked session and assume it's the one.
                let targetSessionIndex = -1;
                for (let i = 0; i < course.sessionPlan.length; i++) {
                    if (!bookedSessions[i] || (format(bookedSessions[i].date, 'yyyy-MM-dd') === appt.date && bookedSessions[i].time === appt.time)) {
                       const bookingForSession = bookedSessions[i];
                       if (!bookingForSession || bookingForSession.status !== 'confirmed') {
                         targetSessionIndex = i;
                         break;
                       }
                    }
                }

                const matchedSession = Object.entries(bookedSessions).find(([_, booking]) => {
                  return format(booking.date, 'yyyy-MM-dd') === appt.date && booking.time === appt.time
                });


                if(matchedSession) {
                    const [sessionId] = matchedSession;
                    newBookings[parseInt(sessionId)] = {
                        date: parseISO(format(parse(appt.date, 'yyyy-MM-dd', new Date()), 'yyyy-MM-dd') + 'T' + appt.time),
                        time: appt.time,
                        status: appt.status as 'pending' | 'confirmed'
                    };
                }
            });

            const storedBookings = localStorage.getItem(`bookings_${id}`);
            if (storedBookings) {
                const parsedBookings = JSON.parse(storedBookings);
                // Dates need to be parsed from string
                for (const key in parsedBookings) {
                    parsedBookings[key].date = parseISO(parsedBookings[key].date);
                    if (!newBookings[key as any]) {
                       newBookings[key as any] = parsedBookings[key];
                    }
                }
            }

            setBookedSessions(newBookings);
        };
        checkAppointments();

        // Check for updates periodically, e.g., when the window is focused
        window.addEventListener('focus', checkAppointments);
        return () => window.removeEventListener('focus', checkAppointments);
    }
  }, [id, user, course?.sessionPlan]);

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
      if (date && selectedTime && course) {
          const newBooking = { date, time: selectedTime, status: 'pending' as const };
          const newBookedSessions = { ...bookedSessions, [sessionId]: newBooking };
          setBookedSessions(newBookedSessions);
          localStorage.setItem(`bookings_${id}`, JSON.stringify(newBookedSessions));

          const allAppointments: Appointment[] = JSON.parse(localStorage.getItem('appointments') || '[]' );
          const newAppointment: Appointment = {
            id: Date.now(),
            courseId: course.id,
            courseTitle: course.title,
            studentName: 'Aye Chan', 
            studentAvatar: 'https://placehold.co/100x100.png',
            date: format(date, 'yyyy-MM-dd'),
            time: selectedTime,
            status: 'pending'
          };
          allAppointments.push(newAppointment);
          localStorage.setItem('appointments', JSON.stringify(allAppointments));
          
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
      const bookingToCancel = bookedSessions[sessionId];
      if (!bookingToCancel) return;

      const newBookings = {...bookedSessions};
      delete newBookings[sessionId];
      setBookedSessions(newBookings);
      localStorage.setItem(`bookings_${id}`, JSON.stringify(newBookings));

      // Remove from global appointments list
      let allAppointments: Appointment[] = JSON.parse(localStorage.getItem('appointments') || '[]' );
      allAppointments = allAppointments.filter(appt => 
          !(appt.courseId === id && appt.date === format(bookingToCancel.date, 'yyyy-MM-dd') && appt.time === bookingToCancel.time)
      );
      localStorage.setItem('appointments', JSON.stringify(allAppointments));

      toast({
          title: "Booking Request Cancelled",
          description: "Your request has been successfully cancelled."
      })
  }
  
  const weekStart = startOfWeek(currentDate);
  const weekDays = Array.from({ length: 7 }, (_, i) => addDays(weekStart, i));

  const getBookedSessionForSlot = (slotDateTime: Date) => {
    const dateKey = format(slotDateTime, 'yyyy-MM-dd');
    const timeKey = format(slotDateTime, 'HH:mm');

    for (const sessionId in bookedSessions) {
        const booking = bookedSessions[sessionId];
        if (format(booking.date, 'yyyy-MM-dd') === dateKey && booking.time === timeKey) {
            return {
                ...booking,
                sessionTitle: course!.sessionPlan[parseInt(sessionId, 10)].title
            }
        }
    }
    return null;
  }

  const isSlotAvailable = (slotDateTime: Date) => {
    if (!course?.instructor) return false;
    const timeToCheck = formatTz(slotDateTime, 'HH:mm', { timeZone: course.instructor.timezone || 'Asia/Yangon'});
    const available = calculateAvailableSlots(slotDateTime, course.instructor);
    return available.includes(timeToCheck);
  };
  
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


  return (
    <div className="bg-secondary/20">
      <div className="container max-w-screen-xl py-8 md:py-12">
        <div className="mb-8">
            <h1 className="text-2xl md:text-3xl font-bold font-headline tracking-tight">{course.title}</h1>
            <p className="mt-2 text-lg text-muted-foreground">Welcome to your classroom portal.</p>
        </div>

        <div className="grid lg:grid-cols-3 gap-8 lg:gap-12">
          {/* Main Column */}
          <div className="lg:col-span-2 space-y-8">
            <Card>
                <CardHeader><CardTitle className="font-headline flex items-center gap-2"><BookOpen/> Session Plan & Scheduling</CardTitle></CardHeader>
                <CardContent className="space-y-4">
                    {course.sessionPlan.map((session, index) => {
                        const booking = bookedSessions[index];
                        return (
                             <div key={index} className="flex flex-col sm:flex-row items-start p-4 border rounded-lg bg-card hover:bg-secondary/50 transition-colors gap-4">
                               <div className="font-bold text-primary text-lg sm:text-xl">{`S${index+1}`}</div>
                               <div className="flex-grow">
                                 <h3 className="font-semibold">{session.title}</h3>
                                 <p className="text-sm text-muted-foreground mt-1">{session.description}</p>
                                 <div className="mt-4 space-y-3">
                                     <div className="flex items-center text-sm gap-2 text-muted-foreground">
                                         <Download size={16}/> 
                                         <span>class-materials-0{index+1}.pdf</span>
                                     </div>
                                      <div className="flex items-center text-sm gap-2 text-muted-foreground">
                                         <ArrowRight size={16}/>
                                         <span>Before class, please review the attached PDF.</span>
                                     </div>
                                 </div>
                               </div>
                               <div className="w-full sm:w-auto flex-shrink-0">
                                {booking ? (
                                    <div className="space-y-2 text-center sm:text-right">
                                        {booking.status === 'confirmed' ? (
                                            <div className="flex flex-col gap-2 items-center sm:items-end">
                                                <div className="flex items-center justify-center sm:justify-end gap-2 text-green-500 font-semibold text-sm p-2 rounded-md bg-green-500/10">
                                                    <CheckCircle size={16}/>
                                                    <span>Booked: {format(booking.date, 'MMM d')}, {booking.time}</span>
                                                </div>
                                                <Button size="sm" variant="default" className="w-full"><Video size={16} className="mr-2"/> Join Call</Button>
                                            </div>
                                        ) : (
                                            <div className="flex flex-col gap-2 items-center sm:items-end">
                                                <div className="flex items-center justify-center sm:justify-end gap-2 text-amber-500 font-semibold text-sm p-2 rounded-md bg-amber-500/10">
                                                    <Clock size={16}/>
                                                    <span>Pending: {format(booking.date, 'MMM d')}, {booking.time}</span>
                                                </div>
                                                 <div className="flex gap-2 w-full">
                                                    <Button size="sm" variant="outline" className="w-full"><Pencil size={16} className="mr-2"/>Reschedule</Button>
                                                    <Button size="sm" variant="destructive" onClick={() => handleCancelRequest(index)} className="w-full">Cancel</Button>
                                                </div>
                                            </div>
                                        )}
                                    </div>
                                ) : (
                                    <Dialog open={openDialog === index} onOpenChange={(isOpen) => setOpenDialog(isOpen ? index : null)}>
                                        <DialogTrigger asChild>
                                            <Button className="w-full">Book Session</Button>
                                        </DialogTrigger>
                                        <DialogContent className="sm:max-w-md">
                                            <DialogHeader>
                                                <DialogTitle>Book: {session.title}</DialogTitle>
                                                <DialogDescription>Select a date and time with {instructor.name}.</DialogDescription>
                                            </DialogHeader>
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
                                                    <div className="grid grid-cols-3 gap-2">
                                                        {availableSlots.map(time => (
                                                        <Button 
                                                            key={time} 
                                                            variant={selectedTime === time ? "default" : "outline"}
                                                            onClick={() => setSelectedTime(time)}
                                                        >
                                                            {time}
                                                        </Button>
                                                        ))}
                                                    </div>
                                                    ) : (
                                                    <p className="text-center text-sm text-muted-foreground py-2">No available slots.</p>
                                                    )}
                                                </div>
                                                )}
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
             <Card>
                <CardHeader>
                    <CardTitle className="font-headline flex items-center gap-2">
                       <Clock size={20} /> Tutor's Weekly Schedule
                    </CardTitle>
                    <CardDescription>View {instructor.name}'s availability.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                   <div className="flex items-center justify-between gap-4">
                        <div className="w-full sm:w-64">
                          <Label className="text-xs">Timezone</Label>
                           <Select value={displayTimezone} onValueChange={setDisplayTimezone}>
                              <SelectTrigger className="h-9"><SelectValue/></SelectTrigger>
                              <SelectContent>
                                {timezones.map(tz => <SelectItem key={tz.value} value={tz.value}>{tz.label}</SelectItem>)}
                              </SelectContent>
                          </Select>
                      </div>
                      <div className="flex items-center gap-2 self-end">
                          <Button variant="outline" size="icon" className="h-9 w-9" onClick={() => setCurrentDate(addDays(currentDate, -7))}><ChevronLeft /></Button>
                          <Button variant="outline" size="icon" className="h-9 w-9" onClick={() => setCurrentDate(addDays(currentDate, 7))}><ChevronRight /></Button>
                      </div>
                   </div>
                   <div className="overflow-x-auto">
                     <div className="grid grid-cols-[auto_repeat(7,1fr)] min-w-[500px] border-l border-t">
                      <div>&nbsp;</div>
                      {weekDays.map(day => (
                          <div key={day.toString()} className="text-center font-semibold p-2 border-b border-r">
                              <p className="text-xs text-muted-foreground">{format(day, 'EEE')}</p>
                              <p className="text-base">{format(day, 'd')}</p>
                          </div>
                      ))}

                      {displayTimeSlots.map((slot, slotIndex) => {
                          const isHour = slot.getMinutes() === 0;
                          const displayedTime = formatTz(slot, 'HH:mm', { timeZone: displayTimezone });

                          return (
                            <div key={slotIndex} className="grid grid-cols-[auto_repeat(7,1fr)] contents">
                                <div className="text-xs text-muted-foreground text-right pr-2 -mt-2.5 h-0 flex items-end justify-end">
                                    {isHour && <span className="relative -top-2">{displayedTime}</span>}
                                </div>
                                {weekDays.map((day, dayIndex) => {
                                    const currentSlotDateTime = toZonedTime(setHours(setMinutes(day, slot.getMinutes()), slot.getHours()), displayTimezone);
                                    
                                    const bookedSession = getBookedSessionForSlot(currentSlotDateTime);
                                    const available = isSlotAvailable(currentSlotDateTime) && !bookedSession;
                                    
                                    const cellClasses = `flex flex-col border-r border-b`;
                                    const timeSlotClasses = `h-6 flex-grow`;
                                    
                                    if (bookedSession) {
                                        return (
                                            <div key={`${dayIndex}-${slotIndex}`} className={cellClasses}>
                                                <div className={`${timeSlotClasses} p-1 text-xs ${bookedSession.status === 'confirmed' ? 'bg-primary/20' : 'bg-amber-500/20'} text-primary-foreground`}>
                                                    Booked
                                                </div>
                                            </div>
                                        )
                                    }
                                    return (
                                        <div key={`${dayIndex}-${slotIndex}`} className={cellClasses}>
                                            <div className={`${timeSlotClasses} ${available ? 'bg-green-500/10' : ''}`}>
                                                &nbsp;
                                            </div>
                                        </div>
                                    )
                                })}
                            </div>
                          )
                      })}
                     </div>
                   </div>
                    <div className="flex items-center gap-4 text-xs">
                      <div className="flex items-center gap-1.5"><div className="w-3 h-3 rounded-sm bg-green-500/10 border"/> Available</div>
                      <div className="flex items-center gap-1.5"><div className="w-3 h-3 rounded-sm bg-primary/20 border"/> Confirmed</div>
                      <div className="flex items-center gap-1.5"><div className="w-3 h-3 rounded-sm bg-amber-500/20 border"/> Pending</div>
                  </div>
                </CardContent>
             </Card>
          </div>

          {/* Right Column (Sticky) */}
          <div className="lg:col-span-1">
            <div className="sticky top-24 space-y-6">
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

             
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
