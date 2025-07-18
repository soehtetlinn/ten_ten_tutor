// src/app/student/dashboard/calendar/page.tsx
'use client';

import { useState, useEffect, useMemo } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { format, startOfDay, addDays, startOfWeek, setHours, setMinutes, isEqual, addMinutes, startOfHour, parse, compareAsc, parseISO } from 'date-fns';
import { format as formatTz, toZonedTime, fromZonedTime } from 'date-fns-tz';
import { Clock, BookOpen, ChevronLeft, ChevronRight, Video, Loader2 } from 'lucide-react';
import Link from 'next/link';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { getCourseById } from '@/lib/courseService';
import type { Course } from '@/lib/types';
import { onAuthStateChanged, type User } from "firebase/auth";
import { auth } from "@/lib/firebase";

type RawAppointment = {
    id: number;
    courseId: string;
    courseTitle: string;
    studentId: string;
    studentName: string;
    studentAvatar: string;
    date: string;
    time: string;
    status: 'pending' | 'confirmed' | 'declined';
}

type Appointment = {
    id: number;
    course: Course;
    date: string;
    time: string;
    status: string;
    dateTime: Date;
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

export default function CalendarPage() {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [displayTimezone, setDisplayTimezone] = useState<string>('Asia/Yangon');
  const [isClient, setIsClient] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [appointments, setAppointments] = useState<Appointment[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, currentUser => {
        setUser(currentUser);
        if (!currentUser) {
            setIsLoading(false);
        }
    });
    return () => unsubscribe();
  }, []);

  useEffect(() => {
    setIsClient(true);
    async function fetchAppointments() {
        if (typeof window === 'undefined' || !user) return;

        setIsLoading(true);
        const rawAppointments: RawAppointment[] = JSON.parse(localStorage.getItem('appointments') || '[]' );
        
        // Filter appointments for the current user and where status is confirmed
        const myConfirmedAppointments = rawAppointments.filter(a => a.studentId === user.uid && a.status === 'confirmed');

        const detailedAppointments = await Promise.all(
            myConfirmedAppointments.map(async (appt) => {
                const course = await getCourseById(appt.courseId);
                if (!course) return null;
                return {
                    ...appt,
                    course: course,
                    dateTime: parse(`${appt.date} ${appt.time}`, 'yyyy-MM-dd HH:mm', new Date()),
                }
            })
        );
        setAppointments(detailedAppointments.filter((a): a is Appointment => a !== null));
        setIsLoading(false);
    }
    
    if (user) {
        fetchAppointments();
        window.addEventListener('focus', fetchAppointments);
    }

    return () => {
        if (user) {
            window.removeEventListener('focus', fetchAppointments);
        }
    }
  }, [user]);

  const weekStart = startOfWeek(currentDate);
  const weekDays = Array.from({ length: 7 }, (_, i) => addDays(weekStart, i));

  const displayTimeSlots = useMemo(() => {
    if (!isClient) return [];
    const baseDate = startOfHour(new Date()); 
    const start = toZonedTime(baseDate, displayTimezone);
    start.setHours(0, 0, 0, 0);
    return Array.from({ length: 48 }, (_, i) => addMinutes(start, i * 30));
  }, [displayTimezone, isClient]);

  const upcomingAppointments = useMemo(() => {
    const now = new Date();
    return appointments
      .filter(appt => compareAsc(appt.dateTime, now) >= 0)
      .sort((a, b) => compareAsc(a.dateTime, b.dateTime));
  }, [appointments]);

  const getAppointmentForSlot = (slotDateTime: Date) => {
    return appointments.find(appt => {
      const apptDateTimeAsDate = parse(`${appt.date} ${appt.time}`, 'yyyy-MM-dd HH:mm', new Date());
      // Instructor saves in their timezone, so we assume it's Yangon for now.
      const apptDateTimeInSystemTz = fromZonedTime(apptDateTimeAsDate, 'Asia/Yangon');
      return isEqual(apptDateTimeInSystemTz, slotDateTime);
    });
  }

  if (!isClient || isLoading) {
    return (
      <div className="flex justify-center items-center h-[calc(100vh-10rem)]"><Loader2 className="h-8 w-8 animate-spin" /></div>
    );
  }
  
  if (!user) {
    return (
      <div className="text-center py-20">
        <h2 className="text-2xl font-semibold">Please Log In</h2>
        <p className="mt-2 text-muted-foreground">You need to be logged in to view your calendar.</p>
        <Button asChild className="mt-4"><Link href="/student/login">Go to Login</Link></Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold font-headline">My Calendar</h1>
        <p className="text-muted-foreground mt-1">Here are your upcoming classes.</p>
      </div>

       <Card>
        <CardHeader>
          <CardTitle>Upcoming Appointments</CardTitle>
          <CardDescription>Your next scheduled classes. All times are shown in your local timezone.</CardDescription>
        </CardHeader>
        <CardContent>
          {upcomingAppointments.length > 0 ? (
            <div className="space-y-4">
              {upcomingAppointments.slice(0, 3).map(appt => (
                <div key={appt.id} className="flex flex-col sm:flex-row items-start sm:items-center gap-4 p-3 rounded-lg bg-secondary/50">
                  <Avatar className="h-12 w-12">
                     <AvatarImage src={appt.course.instructor.avatarUrl} data-ai-hint="person" />
                    <AvatarFallback>{appt.course.instructor.name.charAt(0)}</AvatarFallback>
                  </Avatar>
                  <div className="flex-1">
                    <Link href={`/student/dashboard/courses/${appt.course.id}`} className="font-semibold hover:underline">{appt.course.title}</Link>
                    <p className="text-sm text-muted-foreground">with {appt.course.instructor.name}</p>
                  </div>
                  <div className="flex-1 text-left sm:text-center">
                    <p className="font-medium">{format(appt.dateTime, 'eeee, MMM d')}</p>
                    <p className="text-sm text-muted-foreground">{formatTz(appt.dateTime, 'p', { timeZone: displayTimezone })}</p>
                  </div>
                  <Button size="sm" className="w-full sm:w-auto"><Video size={16} className="mr-2"/>Join Call</Button>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-muted-foreground text-center py-4">You have no upcoming appointments.</p>
          )}
        </CardContent>
      </Card>
      
      {/*
      <Card>
        <CardHeader>
          <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
            <div>
              <CardTitle>My Weekly Calendar</CardTitle>
              <CardDescription>A view of your scheduled classes for the week.</CardDescription>
            </div>
            <div className="flex items-center gap-4">
              <div className="w-full sm:w-64">
                <Label>Display Timezone</Label>
                <Select value={displayTimezone} onValueChange={setDisplayTimezone}>
                  <SelectTrigger><SelectValue/></SelectTrigger>
                  <SelectContent>
                    {timezones.map(tz => <SelectItem key={tz.value} value={tz.value}>{tz.label}</SelectItem>)}
                  </SelectContent>
                </Select>
              </div>
              <div className="flex items-center gap-2 self-end">
                <Button variant="outline" size="icon" onClick={() => setCurrentDate(addDays(currentDate, -7))}><ChevronLeft /></Button>
                <Button variant="outline" size="icon" onClick={() => setCurrentDate(addDays(currentDate, 7))}><ChevronRight /></Button>
                <Button variant="outline" onClick={() => setCurrentDate(new Date())}>Today</Button>
              </div>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="overflow-x-auto">
            <div className="grid grid-cols-[auto_repeat(7,1fr)] min-w-[800px] border-l border-t">
              <div className="sticky left-0 bg-background z-10">&nbsp;</div>
              {weekDays.map(day => (
                <div key={day.toString()} className="text-center font-semibold p-2 border-b border-r">
                  <p className="text-sm text-muted-foreground">{format(day, 'EEE')}</p>
                  <p className="text-xl">{format(day, 'd')}</p>
                </div>
              ))}

              {displayTimeSlots.map((slot, slotIndex) => {
                const isHour = slot.getMinutes() === 0;
                const displayedTime = formatTz(slot, 'HH:mm', { timeZone: displayTimezone });

                return (
                  <div key={slotIndex} className="grid grid-cols-[auto_repeat(7,1fr)] contents">
                    <div className="text-xs text-muted-foreground text-right pr-2 -mt-2.5 sticky left-0 bg-background z-10 h-0 flex items-end justify-end">
                      {isHour && <span className="relative -top-2">{displayedTime}</span>}
                    </div>
                    {weekDays.map((day, dayIndex) => {
                      const currentSlotDateTime = toZonedTime(setHours(setMinutes(day, slot.getMinutes()), slot.getHours()), displayTimezone);
                      
                      const appointmentInSlot = getAppointmentForSlot(currentSlotDateTime);
                      
                      const cellClasses = `relative flex flex-col border-r border-b`;
                      const timeSlotClasses = `h-10 flex-grow`;
                      
                      if (appointmentInSlot) {
                        return (
                          <div key={`${dayIndex}-${slotIndex}`} className={cellClasses}>
                            <div className={`${timeSlotClasses} p-1 text-xs bg-primary/20 text-primary-foreground overflow-hidden`}>
                              <Link href={`/student/dashboard/courses/${appointmentInSlot.course.id}`} className="font-semibold hover:underline">{appointmentInSlot.course.title}</Link>
                              <p className="text-primary-foreground/80">w/ {appointmentInSlot.course.instructor.name}</p>
                            </div>
                          </div>
                        )
                      }
                      return (
                        <div key={`${dayIndex}-${slotIndex}`} className={cellClasses}>
                          <div className={`${timeSlotClasses}`}>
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
          <div className="flex items-center gap-4 mt-4 text-sm">
            <div className="flex items-center gap-2"><div className="w-4 h-4 rounded-sm bg-primary/20 border"/> Booked Session</div>
          </div>
        </CardContent>
      </Card>
      */}
    </div>
  );
}
