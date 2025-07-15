// src/app/courses/[id]/page.tsx
'use client'; 

import { useState, useMemo } from 'react';
import { useParams, notFound } from 'next/navigation';
import { courses } from '@/lib/mock-data';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Calendar } from '@/components/ui/calendar';
import { CheckCircle, BookOpen, Download, MessageSquare, Video, Clock, ArrowRight } from 'lucide-react';
import { format, startOfDay } from 'date-fns';
import { Progress } from '@/components/ui/progress';
import { useToast } from '@/hooks/use-toast';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogTrigger } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';

type SessionBooking = {
    [sessionId: number]: {
        date: Date;
        time: string;
    }
}

export default function EnrolledCoursePage() {
  const params = useParams();
  const id = params.id as string;
  const course = courses.find((c) => c.id === id);
  const { toast } = useToast();

  if (!course) {
    notFound();
  }
  
  // State for the calendar
  const today = startOfDay(new Date());
  const [date, setDate] = useState<Date | undefined>(new Date());
  const [selectedTime, setSelectedTime] = useState<string | null>(null);

  // State for session bookings
  const [bookedSessions, setBookedSessions] = useState<SessionBooking>({
      0: { date: new Date(), time: "14:00" } // Pre-book the first session for demo
  });
  
  // Keep track of which dialog is open
  const [openDialog, setOpenDialog] = useState<number | null>(null);

  const { instructor } = course;
  const availableSlots = date && instructor.availability ? instructor.availability[format(date, 'yyyy-MM-dd')] || [] : [];
  const availableDays = instructor.availability ? Object.keys(instructor.availability).map(d => new Date(d)) : [];
  
  const handleDateSelect = (selectedDate: Date | undefined) => {
    setDate(selectedDate);
    setSelectedTime(null); // Reset time when date changes
  };

  const handleBookSession = (sessionId: number) => {
      if (date && selectedTime) {
          setBookedSessions(prev => ({
              ...prev,
              [sessionId]: { date, time: selectedTime }
          }));
          toast({ title: "Session Booked!", description: `Session ${sessionId + 1} has been scheduled.`});
          setOpenDialog(null); // Close the dialog
          setDate(new Date()); // Reset calendar for next booking
          setSelectedTime(null);
      }
  }

  const handleReschedule = (sessionId: number) => {
      setBookedSessions(prev => {
          const newBookings = {...prev};
          delete newBookings[sessionId];
          return newBookings;
      });
  }
  
  const progress = useMemo(() => {
    const totalSessions = course.sessionPlan.length;
    const completedSessions = Object.keys(bookedSessions).length;
    return Math.round((completedSessions / totalSessions) * 100);
  }, [bookedSessions, course.sessionPlan.length]);
  
  const upcomingAppointments = Object.entries(bookedSessions)
    .map(([sessionId, booking]) => ({
      sessionId: parseInt(sessionId, 10),
      sessionTitle: course.sessionPlan[parseInt(sessionId, 10)].title,
      ...booking
    }))
    .sort((a,b) => a.date.getTime() - b.date.getTime());


  return (
    <div className="bg-secondary/20">
      <div className="container max-w-screen-xl py-12">
        <div className="mb-8">
            <h1 className="text-3xl md:text-4xl font-bold font-headline tracking-tight">{course.title}</h1>
            <p className="mt-2 text-lg text-muted-foreground">Welcome to your classroom portal.</p>
        </div>

        <div className="grid lg:grid-cols-3 gap-8 lg:gap-12">
          {/* Left Column */}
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
                                        <div className="flex items-center justify-center sm:justify-end gap-2 text-green-500 font-semibold text-sm p-2 rounded-md bg-green-500/10">
                                            <CheckCircle size={16}/>
                                            <span>Booked for {format(booking.date, 'MMM d')}, {booking.time}</span>
                                        </div>
                                        <div className="flex gap-2">
                                            <Button size="sm" variant="outline" className="w-full"><Video size={16} className="mr-2"/> Join Call</Button>
                                            <Button size="sm" variant="secondary" onClick={() => handleReschedule(index)} className="w-full">Reschedule</Button>
                                        </div>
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
                                                Confirm Booking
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
          </div>

          {/* Right Column (Sticky) */}
          <div className="lg:col-span-1">
            <div className="sticky top-24 space-y-6">
              <Card className="shadow-lg">
                  <CardHeader>
                      <CardTitle className="font-headline">Student Hub</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                     <div>
                        <div className="flex justify-between items-center mb-1">
                            <p className="text-sm text-muted-foreground">Course Progress</p>
                            <p className="text-sm font-semibold">{progress}%</p>
                        </div>
                        <Progress value={progress} className="h-2" />
                    </div>
                    <Button variant="outline" className="w-full">
                        <MessageSquare className="mr-2 h-4 w-4" /> Message Instructor
                    </Button>
                  </CardContent>
              </Card>

              <Card>
                <CardHeader>
                    <CardTitle className="font-headline flex items-center gap-2">
                       <Clock size={20} /> Upcoming Appointments
                    </CardTitle>
                    <CardDescription>Your confirmed class schedule.</CardDescription>
                </CardHeader>
                <CardContent>
                  {upcomingAppointments.length > 0 ? (
                    <div className="space-y-3">
                      {upcomingAppointments.map(appt => (
                        <div key={appt.sessionId} className="flex items-center justify-between p-3 rounded-lg bg-secondary">
                          <div>
                            <p className="font-semibold text-sm">{appt.sessionTitle}</p>
                            <p className="text-xs text-muted-foreground">{format(appt.date, 'EEEE, MMM d')}</p>
                          </div>
                          <Badge variant="outline">{appt.time}</Badge>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-sm text-muted-foreground text-center py-4">No sessions booked yet.</p>
                  )}
                </CardContent>
             </Card>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
